const {
  thankYouText,
  resolveSheetWebAppUrl,
  parsePhones,
  formatPhoneList,
  sendToAllPhones
} = require('../wedding-messages');

const sentConfirmations = new Map();
const DEDUP_WINDOW_MS = 10 * 60 * 1000;

function wasRecentlyConfirmed(sig) {
  const ts = sentConfirmations.get(sig);
  if (!ts) return false;
  if (Date.now() - ts < DEDUP_WINDOW_MS) return true;
  sentConfirmations.delete(sig);
  return false;
}

function markConfirmed(sig) {
  sentConfirmations.set(sig, Date.now());
  if (sentConfirmations.size > 500) {
    const cutoff = Date.now() - DEDUP_WINDOW_MS;
    for (const [k, v] of sentConfirmations.entries()) {
      if (v < cutoff) sentConfirmations.delete(k);
    }
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const webAppUrl = resolveSheetWebAppUrl(req.headers['x-sheet-url']);
  const authHeader = req.headers['authorization'] || '';
  const token = body.token || authHeader.replace(/^Bearer\s+/i, '').trim() || (req.query && req.query.token) || '';

  const name = (body.name || 'Honoured Guest').trim();
  const attending = body.attending === 'No' ? 'No' : 'Yes';
  const gents = attending === 'No' ? 0 : Math.max(0, parseInt(body.gents || 0, 10));
  const ladies = attending === 'No' ? 0 : Math.max(0, parseInt(body.ladies || 0, 10));
  const message = (body.message || '').trim();

  let rawPhone = formatPhoneList(body.phone);
  if (!rawPhone && token) {
    try {
      const guestModule = require('./guest.js');
      if (guestModule?.tokenPhoneMap?.has(token)) {
        rawPhone = formatPhoneList(guestModule.tokenPhoneMap.get(token));
      }
    } catch (_) {}
  }

  const thankMsg = thankYouText(name, attending === 'Yes', gents, ladies);
  const confirmSig = `${token || rawPhone}:${attending}:${gents}:${ladies}:${name}`;
  const unchangedSubmission = Boolean(body.lastSavedSignature && body.lastSavedSignature === confirmSig);
  const alreadySentRecently = wasRecentlyConfirmed(confirmSig);
  const shouldSendWhatsApp = !unchangedSubmission && !alreadySentRecently;
  const idempotencyKey = `rsvp-${token || rawPhone || name}-${attending}-${gents}-${ladies}-${Math.floor(Date.now() / DEDUP_WINDOW_MS)}`;

  let waPromise = null;
  if (parsePhones(rawPhone).length && shouldSendWhatsApp) {
    markConfirmed(confirmSig);
    waPromise = sendToAllPhones(rawPhone, thankMsg, idempotencyKey).catch(err => {
      sentConfirmations.delete(confirmSig);
      return { error: err.message };
    });
  } else if (!shouldSendWhatsApp) {
    waPromise = Promise.resolve({ skipped: true, reason: 'already-confirmed' });
  }

  let sheetPromise = null;
  if (webAppUrl) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    sheetPromise = fetch(webAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        action: 'rsvp',
        token,
        name,
        attending,
        gents,
        ladies,
        message,
        phone: rawPhone,
        skipWhatsApp: true
      })
    })
      .then(r => r.json())
      .catch(e => {
        if (e.name === 'AbortError') return { error: 'The RSVP save timed out; please check with the host before retrying.' };
        return { error: e.message };
      })
      .finally(() => clearTimeout(timer));
  }

  let [waResult, sheetResult] = await Promise.all([
    waPromise || Promise.resolve(null),
    sheetPromise || Promise.resolve({ saved: true })
  ]);

  if (webAppUrl && sheetResult && !sheetResult?.saved) {
    return res.status(502).json({ error: sheetResult?.error || 'RSVP could not be confirmed.' });
  }

  if (!waResult && shouldSendWhatsApp && sheetResult?.phone) {
    const fallbackPhones = formatPhoneList(sheetResult.phone);
    const fallbackSig = `${token || fallbackPhones}:${attending}:${gents}:${ladies}:${name}`;
    if (parsePhones(fallbackPhones).length && !wasRecentlyConfirmed(fallbackSig)) {
      markConfirmed(fallbackSig);
      try {
        waResult = await sendToAllPhones(fallbackPhones, thankMsg, `rsvp-${token || fallbackPhones}-${attending}-${gents}-${ladies}-${Math.floor(Date.now() / DEDUP_WINDOW_MS)}`);
      } catch (e) {
        sentConfirmations.delete(fallbackSig);
        waResult = { error: e.message };
      }
    }
  }

  return res.status(200).json({ saved: true, sheetResult, waResult });
};
