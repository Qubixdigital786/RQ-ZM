const {
  EVENT_DETAILS,
  reminderText,
  resolveSheetWebAppUrl,
  publicSiteOrigin,
  isAuthorizedHost,
  parsePhones,
  sendToAllPhones
} = require('../wedding-messages');

function mapDeliveryErrorStatus(msg) {
  const lower = String(msg || '').toLowerCase();
  if (lower.includes('not on whatsapp') || lower.includes('no lid') || lower.includes('not registered')) {
    return { http: 422, code: 'NOT_ON_WHATSAPP' };
  }
  if (lower.includes('timelock') || lower.includes('restrict') || lower.includes('disconnect') || lower.includes('not ready')) {
    return { http: 409, code: 'GATEWAY_BLOCKED' };
  }
  return { http: 502, code: 'WA_ERROR' };
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, X-Host-Key');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!isAuthorizedHost(req)) return res.status(401).json({ error: 'A valid host key is required.' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const token = body.token || body.id;
  const requestId = body.requestId || ('reminder-' + Date.now());
  if (!token) return res.status(400).json({ error: 'Select a guest.' });

  const siteUrl = publicSiteOrigin(body.siteUrl) || EVENT_DETAILS.siteUrl;
  const webAppUrl = resolveSheetWebAppUrl(req.headers['x-sheet-url']);

  try {
    let guest = null;
    if (body.phone && body.name) {
      guest = {
        token,
        name: body.name,
        phone: body.phone,
        gentsAllocated: Number(body.gents ?? body.g ?? 0),
        ladiesAllocated: Number(body.ladies ?? body.l ?? 0),
        events: body.events || '',
        remarks: body.remarks || '',
        rsvpStatus: body.rsvpStatus || ''
      };
    } else {
      const listResp = await fetch(`${webAppUrl}?action=get_guests`);
      const listData = await listResp.json().catch(() => ({}));
      guest = (listData.guests || []).find(g => g.token === token || g.id === token);
    }

    if (!guest || !parsePhones(guest.phone).length) {
      return res.status(400).json({ error: 'Guest or valid WhatsApp number not found.' });
    }
    if (guest.rsvpStatus === 'No' || String(guest.rsvpStatus).includes('معذرت')) {
      return res.status(400).json({ error: 'This guest has declined.' });
    }

    const inviteUrl = `${siteUrl}/?invite=${encodeURIComponent(token)}`;
    const text = reminderText(guest.name, {
      gents: guest.gentsAllocated,
      ladies: guest.ladiesAllocated,
      events: guest.events || '',
      remarks: guest.remarks || '',
      link: inviteUrl,
      customNote: body.customNote || '',
      requestId
    });

    const sendResult = await sendToAllPhones(guest.phone, text, `${token}:${requestId}`);
    if (sendResult.sentCount === 0) {
      const mapped = mapDeliveryErrorStatus(sendResult.error);
      return res.status(mapped.http).json({
        success: false,
        code: mapped.code,
        error: sendResult.error,
        results: sendResult.results
      });
    }

    if (body.skipSheetSync !== true) {
      fetch(webAppUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_reminded', token, requestId })
      }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      sentCount: sendResult.sentCount,
      totalPhones: sendResult.totalPhones,
      status: sendResult.error ? 'Partial' : 'Sent',
      warning: sendResult.error || undefined,
      results: sendResult.results
    });
  } catch (err) {
    const mapped = mapDeliveryErrorStatus(err.message);
    return res.status(mapped.http).json({ success: false, code: mapped.code, error: err.message });
  }
};
