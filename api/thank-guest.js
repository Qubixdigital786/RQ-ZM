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
  const token = body.token || body.id;
  const requestId = body.requestId || 'wedding-thanks';
  if (!token) return res.status(400).json({ error: 'Select a guest.' });

  const webAppUrl = resolveSheetWebAppUrl(req.headers['x-sheet-url']);
  try {
    if (body.phone && body.name && parsePhones(body.phone).length) {
      const r = await sendToAllPhones(body.phone, postWeddingThankYouText(body.name), `${token}:wedding-thanks`);
      if (r.sentCount === 0) return res.status(502).json({ success: false, error: r.error });
      return res.status(200).json({ success: true, sentCount: r.sentCount, totalPhones: r.totalPhones, status: 'Sent' });
    }

    const url = new URL(webAppUrl);
    url.search = new URLSearchParams({ action: 'thank_guest', token, requestId });
    const response = await fetch(url);
    const data = await response.json().catch(() => ({}));
    if (response.ok && data.success === true && Number.isInteger(data.sentCount)) {
      return res.status(200).json(data);
    }
    if (data.error) throw new Error(data.error);

    const listResp = await fetch(`${webAppUrl}?action=get_guests`);
    const listData = await listResp.json().catch(() => ({}));
    const guest = (listData.guests || []).find(g => g.token === token || g.id === token);
    if (!guest || !parsePhones(guest.phone).length) throw new Error('Guest or WhatsApp number not found.');
    if (guest.postWeddingThankYouSent) return res.status(200).json({ success: true, sentCount: 0, status: 'Already sent' });

    const r = await sendToAllPhones(guest.phone, postWeddingThankYouText(guest.name), `${token}:wedding-thanks`);
    if (r.sentCount === 0) throw new Error(r.error);
    return res.status(200).json({ success: true, sentCount: r.sentCount, totalPhones: r.totalPhones, status: 'Sent' });
  } catch (err) {
    return res.status(502).json({ success: false, error: err.message });
  }
};
