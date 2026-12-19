const {
  EVENT_DETAILS,
  reminderText,
  resolveSheetWebAppUrl,
  publicSiteOrigin,
  isAuthorizedHost,
  parsePhones,
  sendToAllPhones
} = require('../wedding-messages');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, X-Host-Key');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!isAuthorizedHost(req)) return res.status(401).json({ error: 'A valid host key is required.' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const requestId = body.requestId || ('batch-rem-' + Date.now());
  const siteUrl = publicSiteOrigin(body.siteUrl) || EVENT_DETAILS.siteUrl;
  const webAppUrl = resolveSheetWebAppUrl(req.headers['x-sheet-url']);

  try {
    const resp = await fetch(`${webAppUrl}?action=remind`);
    const data = await resp.json().catch(() => ({}));
    if (resp.ok && data.success === true && Number.isInteger(data.sentCount)) {
      return res.status(200).json(data);
    }

    const listResp = await fetch(`${webAppUrl}?action=get_guests`);
    const listData = await listResp.json().catch(() => ({}));
    const confirmed = (listData.guests || []).filter(g => (g.rsvpStatus === 'Yes' || String(g.rsvpStatus).includes('قبول')) && parsePhones(g.phone).length > 0);
    let sentCount = 0;
    let failedCount = 0;
    let stoppedReason = '';

    for (const guest of confirmed) {
      try {
        const inviteUrl = `${siteUrl}/?invite=${encodeURIComponent(guest.token || guest.id)}`;
        const text = reminderText(guest.name, {
          gents: guest.gentsAllocated,
          ladies: guest.ladiesAllocated,
          events: guest.events || '',
          remarks: guest.remarks || '',
          link: inviteUrl,
          requestId
        });
        const r = await sendToAllPhones(guest.phone, text, `${guest.token || guest.id}:${requestId}`);
        if (r.sentCount > 0) sentCount++;
        else {
          failedCount++;
          const lower = String(r.error || '').toLowerCase();
          if (lower.includes('timelock') || lower.includes('restrict') || lower.includes('disconnect')) {
            stoppedReason = r.error;
            break;
          }
        }
      } catch (err) {
        failedCount++;
        const lower = String(err.message || '').toLowerCase();
        if (lower.includes('timelock') || lower.includes('restrict') || lower.includes('disconnect')) {
          stoppedReason = err.message;
          break;
        }
      }
    }
    return res.status(200).json({
      success: !stoppedReason,
      total: confirmed.length,
      sentCount,
      failedCount,
      stoppedReason: stoppedReason || undefined
    });
  } catch (err) {
    return res.status(502).json({ success: false, error: err.message });
  }
};
