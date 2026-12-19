const {
  EVENT_DETAILS,
  resolveSheetWebAppUrl,
  publicSiteOrigin,
  invitationText,
  warmupInvitationText,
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
  if (!token) return res.status(400).json({ error: 'Select a guest.' });

  const siteUrl = publicSiteOrigin(body.siteUrl) || EVENT_DETAILS.siteUrl;
  const webAppUrl = resolveSheetWebAppUrl(req.headers['x-sheet-url']);
  const isWarmup = body.warmup === true;
  const skipSheetSync = body.skipSheetSync === true;

  try {
    let guest = null;
    if (body.phone && body.name) {
      guest = {
        token,
        name: body.name,
        phone: body.phone,
        gentsAllocated: Number(body.gents ?? body.g ?? 2),
        ladiesAllocated: Number(body.ladies ?? body.l ?? 2),
        events: body.events || '',
        remarks: body.remarks || ''
      };
    } else {
      const listResp = await fetch(`${webAppUrl}?action=get_guests`);
      const listData = await listResp.json().catch(() => ({}));
      guest = (listData.guests || []).find(g => g.token === token || g.id === token);
    }

    if (!guest || !parsePhones(guest.phone).length) {
      return res.status(400).json({ error: 'Guest or valid WhatsApp number not found.' });
    }

    const inviteUrl = `${siteUrl}/?invite=${encodeURIComponent(token)}`;
    const opts = {
      gents: guest.gentsAllocated,
      ladies: guest.ladiesAllocated,
      events: guest.events || '',
      remarks: guest.remarks || ''
    };
    const msg = isWarmup
      ? warmupInvitationText(guest.name, siteUrl, opts)
      : invitationText(guest.name, guest.gentsAllocated, guest.ladiesAllocated, inviteUrl, opts);

    const reqKey = `invite:${token}:${isWarmup ? 'warm' : 'full'}:${Math.floor(Date.now() / 60000)}`;
    const sendResult = await sendToAllPhones(guest.phone, msg, reqKey);
    if (sendResult.sentCount === 0) {
      const mapped = mapDeliveryErrorStatus(sendResult.error);
      return res.status(mapped.http).json({
        success: false,
        code: mapped.code,
        error: sendResult.error,
        results: sendResult.results
      });
    }

    if (!skipSheetSync) {
      fetch(webAppUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_invite_sent', token, inviteUrl })
      }).catch(() => {});
    }

    return res.status(200).json({
      success: true,
      sentCount: sendResult.sentCount,
      totalPhones: sendResult.totalPhones,
      status: sendResult.error ? 'Partial' : 'Sent',
      warning: sendResult.error || undefined,
      url: inviteUrl,
      results: sendResult.results
    });
  } catch (err) {
    const mapped = mapDeliveryErrorStatus(err.message);
    return res.status(mapped.http).json({ success: false, code: mapped.code, error: err.message });
  }
};
