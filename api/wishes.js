const { resolveSheetWebAppUrl } = require('../wedding-messages');

function cleanText(val, max = 160) {
  return String(val || '')
    .replace(/[\u0000-\u001F\u007F-\u009F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function normalizeGuestWishes(guests) {
  if (!Array.isArray(guests)) return [];
  return guests
    .filter((g) => g && String(g.message || '').trim())
    .map((g) => ({
      name: cleanText(g.replyName || g.name || 'Well Wisher', 60),
      text: cleanText(g.message, 160),
      createdAt: g.updatedAt || '',
      source: 'RSVP'
    }));
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const webAppUrl = resolveSheetWebAppUrl(req.headers['x-sheet-url']);

  if (req.method === 'GET') {
    if (!webAppUrl) return res.status(200).json({ wishes: [], wishesTab: false });
    try {
      const resp = await fetch(`${webAppUrl}?action=get_wishes`, { headers: { Accept: 'application/json' } });
      const data = await resp.json().catch(() => ({}));
      if (data && data.wishesTab && Array.isArray(data.wishes)) {
        return res.status(200).json({ wishes: data.wishes, wishesTab: true });
      }
      const gResp = await fetch(`${webAppUrl}?action=get_guests`, { headers: { Accept: 'application/json' } });
      const gData = await gResp.json().catch(() => ({}));
      return res.status(200).json({
        wishes: normalizeGuestWishes(gData.guests),
        wishesTab: false
      });
    } catch (err) {
      return res.status(502).json({ error: 'Could not load wishes: ' + err.message });
    }
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const name = cleanText(body.name, 60);
    const text = cleanText(body.text || body.wish || body.message, 160);
    if (!name || !text) {
      return res.status(400).json({ error: 'Please enter both your name and Dua / wish.' });
    }
    if (!webAppUrl) {
      return res.status(500).json({ error: 'Google Sheet Web App URL is not configured.' });
    }
    try {
      const saveUrl = new URL(webAppUrl);
      saveUrl.searchParams.set('action', 'add_wish');
      saveUrl.searchParams.set('name', name);
      saveUrl.searchParams.set('wish', text);
      saveUrl.searchParams.set('source', cleanText(body.source || 'Wish Wall', 30));
      const resp = await fetch(saveUrl.toString(), { headers: { Accept: 'application/json' } });
      const data = await resp.json().catch(() => ({}));
      if (data && data.saved && data.wishesTab) {
        return res.status(200).json({ saved: true, wishesTab: true, syncedToSheet: true, wish: data.wish || { name, text } });
      }
      return res.status(503).json({
        saved: false,
        needsScriptUpdate: true,
        error: 'Update Google Apps Script with the latest Wedding-RSVP.gs to save standalone wishes to the Warm Wishes tab.'
      });
    } catch (err) {
      return res.status(502).json({ error: 'Could not save wish: ' + err.message });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
};
