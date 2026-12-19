const {
  postWeddingThankYouText,
  resolveSheetWebAppUrl,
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
  const webAppUrl = resolveSheetWebAppUrl(req.headers['x-sheet-url']);
  const includeConfirmed = body.includeConfirmed === true ? '1' : '0';

  try {
    const resp = await fetch(`${webAppUrl}?action=send_thank_yous&includeConfirmed=${includeConfirmed}`);
    const data = await resp.json().catch(() => ({}));
    if (resp.ok && data.success === true && Number.isInteger(data.sentCount)) {
      return res.status(200).json(data);
    }

    const listResp = await fetch(`${webAppUrl}?action=get_guests`);
    const listData = await listResp.json().catch(() => ({}));
    const eligible = (listData.guests || []).filter(g =>
      parsePhones(g.phone).length > 0 &&
      !g.postWeddingThankYouSent &&
      (g.attended || (body.includeConfirmed === true && (g.rsvpStatus === 'Yes' || String(g.rsvpStatus).includes('قبول'))))
    );
    let sentCount = 0;
    let failedCount = 0;
    let stoppedReason = '';
    for (const guest of eligible) {
      try {
        const r = await sendToAllPhones(guest.phone, postWeddingThankYouText(guest.name), `${guest.token || guest.id}:wedding-thanks`);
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
      total: eligible.length,
      sentCount,
      failedCount,
      stoppedReason: stoppedReason || undefined
    });
  } catch (err) {
    return res.status(502).json({ success: false, error: err.message });
  }
};
