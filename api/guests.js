const crypto = require('crypto');
const {
  EVENT_DETAILS,
  resolveSheetWebAppUrl,
  publicSiteOrigin,
  invitationText,
  warmupInvitationText,
  isAuthorizedHost,
  parsePhones,
  formatPhoneList,
  sendToAllPhones
} = require('../wedding-messages');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With, X-Host-Key');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (!isAuthorizedHost(req)) return res.status(401).json({ error: 'A valid host key is required.' });

  const webAppUrl = resolveSheetWebAppUrl(req.headers['x-sheet-url']);

  if (req.method === 'GET') {
    try {
      const resp = await fetch(`${webAppUrl}?action=get_guests`);
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || data.error) throw new Error(data.error || `Sheet WebApp returned HTTP ${resp.status}`);
      return res.status(200).json(data);
    } catch (err) {
      return res.status(502).json({ error: err.message });
    }
  }

  if (req.method === 'DELETE') {
    const id = (req.query && (req.query.id || req.query.token)) || '';
    if (!id) return res.status(400).json({ error: 'Guest token is required.' });
    try {
      const resp = await fetch(`${webAppUrl}?action=delete_guest&token=${encodeURIComponent(id)}`);
      const data = await resp.json().catch(() => ({}));
      return res.status(200).json(data);
    } catch (err) {
      return res.status(502).json({ error: err.message });
    }
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed.' });

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const name = String(body.name || '').trim();
  const phones = parsePhones(body.phone);
  const gents = Number(body.gents ?? body.g ?? 2);
  const ladies = Number(body.ladies ?? body.l ?? 2);
  const events = body.events || '';
  const remarks = String(body.remarks || '').trim();

  if (!name || name.length > 100 || !phones.length) {
    return res.status(400).json({ error: 'Guest name and at least one valid WhatsApp number are required.' });
  }
  if (!Number.isInteger(gents) || !Number.isInteger(ladies) || gents < 0 || ladies < 0 || gents > 25 || ladies > 25 || (gents + ladies) < 1) {
    return res.status(400).json({ error: 'Enter guest counts from 0 to 25 with at least 1 invited guest.' });
  }

  const siteUrl = publicSiteOrigin(body.siteUrl) || EVENT_DETAILS.siteUrl;
  const formattedPhones = formatPhoneList(phones);
  const isWarmup = body.warmup === true;
  const skipWhatsApp = body.skipWhatsApp === true;

  try {
    const sheetResp = await fetch(webAppUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_invite',
        name,
        phone: formattedPhones,
        g: gents,
        l: ladies,
        events,
        remarks,
        importOnly: body.importOnly === true,
        skipWhatsApp: true,
        siteUrl
      })
    });
    const sheetData = await sheetResp.json().catch(() => ({}));
    if (!sheetResp.ok || sheetData.error) {
      throw new Error(sheetData.error || `Sheet WebApp returned HTTP ${sheetResp.status}`);
    }

    if (sheetData.skipped) {
      return res.status(200).json(sheetData);
    }

    const token = sheetData.token || sheetData.guest?.token || crypto.randomBytes(16).toString('hex');
    const inviteUrl = sheetData.url || `${siteUrl}/?invite=${encodeURIComponent(token)}`;

    let waResult = null;
    if (!skipWhatsApp) {
      const opts = { gents, ladies, events, remarks };
      const msg = isWarmup
        ? warmupInvitationText(name, siteUrl, opts)
        : invitationText(name, gents, ladies, inviteUrl, opts);
      try {
        waResult = await sendToAllPhones(phones, msg, `invite:${token}:${isWarmup ? 'warm' : 'full'}`);
        if (waResult.sentCount > 0) {
          fetch(webAppUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'mark_invite_sent', token, inviteUrl })
          }).catch(() => {});
        }
      } catch (err) {
        waResult = { sentCount: 0, error: err.message };
      }
    }

    return res.status(200).json({
      success: true,
      token,
      url: inviteUrl,
      status: skipWhatsApp ? 'Saved' : (waResult?.sentCount > 0 ? 'Sent' : 'Failed'),
      messageStatus: skipWhatsApp ? 'Saved' : (waResult?.sentCount > 0 ? 'Sent' : 'Failed'),
      guest: sheetData.guest || { token, name, phone: formattedPhones, gentsAllocated: gents, ladiesAllocated: ladies, events, remarks, inviteUrl },
      waResult
    });
  } catch (err) {
    return res.status(502).json({ success: false, error: err.message });
  }
};
