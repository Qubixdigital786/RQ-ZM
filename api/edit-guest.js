const { resolveSheetWebAppUrl, isAuthorizedHost, formatPhoneList } = require('../wedding-messages');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, X-Host-Key');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!isAuthorizedHost(req)) return res.status(401).json({ error: 'A valid host key is required.' });
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (!body.token) return res.status(400).json({ error: 'Guest token is required.' });

  const webAppUrl = resolveSheetWebAppUrl(req.headers['x-sheet-url']);
  try {
    const payload = { action: 'edit_guest', token: body.token };
    if (Object.hasOwn(body, 'name')) payload.name = String(body.name || '').trim();
    if (Object.hasOwn(body, 'phone')) payload.phone = formatPhoneList(body.phone) || String(body.phone || '').trim();
    if (Object.hasOwn(body, 'gents')) payload.g = Number(body.gents);
    if (Object.hasOwn(body, 'ladies')) payload.l = Number(body.ladies);
    if (Object.hasOwn(body, 'attended')) payload.attended = body.attended;
    if (Object.hasOwn(body, 'events')) payload.events = body.events;
    if (Object.hasOwn(body, 'remarks')) payload.remarks = String(body.remarks || '').trim();

    const resp = await fetch(webAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || data.success !== true) {
      throw new Error(data.error || 'Update Google Apps Script deployment to enable editing guests.');
    }
    return res.status(200).json(data);
  } catch (err) {
    return res.status(502).json({ success: false, error: err.message });
  }
};
