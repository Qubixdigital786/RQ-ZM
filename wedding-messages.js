'use strict';

const DEFAULT_SHEET_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbyHWMTczPqpbYYxEsYcLBo_VfbAN7EGwXzARqweFx8fUC6LMLB_IbosJnb0_P4OmkDdkQ/exec';
const RETIRED_SHEET_ID = '1122334455_retired';

const EVENT_DETAILS = {
  couple: 'Dr. Rabab & Quaidjohar · Zainab & Mustafa',
  hosts: 'Mrs. Arwaben & Mulla Mukarrambhai Rangwala & Family',
  dateEn: 'Sunday, 17th January 2027',
  dateHijri: '10th Shaban-ul-Kareem 1448 AH',
  time: '7:30 PM',
  venue: 'SIYS Ground, Opp. T & TV School, Nanpura, Surat',
  siteUrl: 'https://rq-zm.vercel.app'
};

function cleanDisplayName(name) {
  return String(name || 'Honoured Guest').trim() || 'Honoured Guest';
}

function greeting(name) {
  const clean = cleanDisplayName(name);
  const lower = clean.toLowerCase();
  if (lower === 'honoured guest' || lower === 'family & friends' || lower === 'respected guest') {
    return 'Baad Afzalus Salam';
  }
  return `Baad Afzalus Salam ${clean}`;
}

function pickVariant(seedStr, options) {
  if (!Array.isArray(options) || !options.length) return '';
  let hash = 0;
  const s = String(seedStr || '');
  for (let i = 0; i < s.length; i++) {
    hash = ((hash * 31) + s.charCodeAt(i)) >>> 0;
  }
  return options[hash % options.length];
}

function cleanSinglePhone(value) {
  let raw = String(value ?? '').trim();
  if (!raw) return '';
  raw = raw.replace(/^'(?=\+?\d)/, '');
  if (/^\d+(?:\.\d+)?e[+-]?\d+$/i.test(raw)) {
    const num = Number(raw);
    if (Number.isFinite(num) && num > 0) raw = String(Math.round(num));
  }
  const compact = raw.replace(/[\s().-]/g, '');
  if (/^0[6-9]\d{9}$/.test(compact)) return '+91' + compact.slice(1);
  if (/^[6-9]\d{9}$/.test(compact)) return '+91' + compact;
  const withCode = compact.replace(/^00/, '+');
  const digits = withCode.replace(/[^\d]/g, '');
  if (/^91[6-9]\d{9}$/.test(digits)) return '+' + digits;
  return /^\+?[1-9]\d{7,14}$/.test(withCode) ? '+' + digits : '';
}

function parsePhones(raw) {
  if (Array.isArray(raw)) {
    const out = [];
    raw.forEach(item => {
      for (const p of parsePhones(item)) {
        if (!out.includes(p)) out.push(p);
      }
    });
    return out;
  }
  const str = String(raw ?? '').trim();
  if (!str) return [];
  const parts = str.split(/[\n,;|\/]+/).map(s => s.trim()).filter(Boolean);
  const unique = [];
  for (const part of parts) {
    const normalized = cleanSinglePhone(part);
    if (normalized && !unique.includes(normalized)) unique.push(normalized);
  }
  if (!unique.length) {
    const single = cleanSinglePhone(str);
    if (single) unique.push(single);
  }
  return unique;
}

function formatPhoneList(raw) {
  return parsePhones(raw).join(', ');
}

function weddingDetails() {
  return [
    `*${EVENT_DETAILS.couple}*`,
    '',
    `*Date:* ${EVENT_DETAILS.dateEn} (${EVENT_DETAILS.dateHijri})`,
    `*Time:* ${EVENT_DETAILS.time}`,
    `*Venue:* ${EVENT_DETAILS.venue}`
  ].join('\n');
}

function guestCounts(gents, ladies) {
  const g = Math.max(0, parseInt(gents, 10) || 0);
  const l = Math.max(0, parseInt(ladies, 10) || 0);
  if (!g && !l) return '';
  const parts = [];
  if (g > 0) parts.push(`${g} ${g === 1 ? 'Gent' : 'Gents'}`);
  if (l > 0) parts.push(`${l} ${l === 1 ? 'Lady' : 'Ladies'}`);
  return `Invited Count: ${parts.join(' & ')}`;
}

function formatEventsText(events) {
  if (!events) return '';
  if (typeof events === 'string') return events.trim();
  if (!Array.isArray(events) || !events.length) return '';
  return events
    .map(ev => {
      if (!ev || !ev.name) return '';
      const g = Math.max(0, parseInt(ev.gents ?? ev.g ?? 0, 10) || 0);
      const l = Math.max(0, parseInt(ev.ladies ?? ev.l ?? 0, 10) || 0);
      const parts = [];
      if (g > 0) parts.push(`${g} ${g === 1 ? 'Gent' : 'Gents'}`);
      if (l > 0) parts.push(`${l} ${l === 1 ? 'Lady' : 'Ladies'}`);
      return parts.length ? `• ${ev.name}: ${parts.join(' & ')}` : `• ${ev.name}`;
    })
    .filter(Boolean)
    .join('\n');
}

function formatRemarksLine(remarks) {
  const clean = String(remarks || '').trim();
  return clean ? `Note: ${clean}` : '';
}

function eventBlock(gents, ladies, events, remarks) {
  const lines = [];
  const evText = formatEventsText(events);
  if (evText) {
    lines.push('Functions Invited:');
    lines.push(evText);
  } else {
    const counts = guestCounts(gents, ladies);
    if (counts) lines.push(counts);
  }
  const rem = formatRemarksLine(remarks);
  if (rem) lines.push(rem);
  return lines.join('\n');
}

function warmupInvitationText(name, hostUrl, options = {}) {
  const cleanName = cleanDisplayName(name);
  const seed = `${cleanName}:${Date.now().toString().slice(0, 6)}`;
  const opener = pickVariant(seed, [
    `Assalamu Alaikum ${cleanName},`,
    `Baad Afzalus Salam ${cleanName},`,
    `Adaab & Salam ${cleanName},`
  ]);
  const intro = pickVariant(seed + ':intro', [
    `With the blessings of Almighty Allah, *${EVENT_DETAILS.hosts}* are pleased to share a warm Save-the-Date for the wedding celebrations of *${EVENT_DETAILS.couple}* on *${EVENT_DETAILS.dateEn}*.`,
    `*${EVENT_DETAILS.hosts}* warmly invite you and your family to keep *${EVENT_DETAILS.dateEn}* saved for the blessed wedding celebration of *${EVENT_DETAILS.couple}* in Surat.`,
    `Hoping this message finds you and your family in the best of health. We joyfully share the wedding date of *${EVENT_DETAILS.couple}* on *${EVENT_DETAILS.dateEn}* at *${EVENT_DETAILS.venue}*.`
  ]);
  const closing = pickVariant(seed + ':close', [
    'We will be sending your personal digital invitation & RSVP card shortly, InshaAllah.',
    'Kindly remember both couples in your prayers. We will share your personal RSVP card link soon.',
    'Your gracious presence and duas mean the world to our family.'
  ]);
  const extra = eventBlock(options.gents, options.ladies, options.events, options.remarks);
  const parts = [opener, '', intro];
  if (extra) parts.push('', extra);
  parts.push('', closing);
  return parts.join('\n');
}

function invitationText(name, gents, ladies, link, options = {}) {
  const cleanName = cleanDisplayName(name);
  const seed = `${cleanName}:${link || ''}`;
  const intro = pickVariant(seed + ':inv', [
    `With immense joy and gratitude, *${EVENT_DETAILS.hosts}* cordially invite you to grace the wedding ceremony of:`,
    `*${EVENT_DETAILS.hosts}* warmly request the honour of your presence and prayers at the wedding celebration of:`,
    `With joyful hearts, *${EVENT_DETAILS.hosts}* invite you and your family to celebrate the blessed union of:`
  ]);
  const cta = pickVariant(seed + ':cta', [
    'Kindly open your personal invitation card & confirm your RSVP here:',
    'Please view your personalized invitation card and let us know your attendance here:',
    'We would be grateful if you could confirm your presence via your personal card:'
  ]);
  const closing = pickVariant(seed + ':end', [
    `With warm regards & duas,\n*${EVENT_DETAILS.hosts}*`,
    `Looking forward to welcoming you,\n*${EVENT_DETAILS.hosts}*`,
    `Warmest regards,\n*${EVENT_DETAILS.hosts}*`
  ]);
  const block = eventBlock(gents, ladies, options.events, options.remarks);
  return [
    greeting(cleanName) + ',',
    '',
    intro,
    '',
    weddingDetails(),
    block ? '\n' + block : '',
    '',
    cta,
    link || EVENT_DETAILS.siteUrl,
    '',
    closing
  ].filter(Boolean).join('\n');
}

function reminderText(name, options = {}) {
  const cleanName = cleanDisplayName(name);
  const seed = `${cleanName}:${options.slot || options.requestId || 'rem'}`;
  const opener = pickVariant(seed + ':op', [
    `Assalamu Alaikum ${cleanName},`,
    `Baad Afzalus Salam ${cleanName},`,
    `Warm greetings ${cleanName},`
  ]);
  const body = pickVariant(seed + ':body', [
    `Just a gentle and affectionate reminder from our family regarding the upcoming wedding celebration of *${EVENT_DETAILS.couple}* on *${EVENT_DETAILS.dateEn}* at *${EVENT_DETAILS.time}*.`,
    `We are eagerly counting down the days to celebrate the wedding of *${EVENT_DETAILS.couple}* on *${EVENT_DETAILS.dateEn}* (${EVENT_DETAILS.time}) at *${EVENT_DETAILS.venue}*.`,
    `Writing with a warm Save-the-Date reminder for the wedding ceremony of *${EVENT_DETAILS.couple}* on *${EVENT_DETAILS.dateEn}* at *${EVENT_DETAILS.venue}*. We truly look forward to having you with us.`
  ]);
  const extra = eventBlock(options.gents, options.ladies, options.events, options.remarks);
  const linkLine = options.link ? `\nKindly confirm or view your card anytime here:\n${options.link}` : '';
  const customNote = options.customNote ? `\n${String(options.customNote).trim()}` : '';
  const closing = pickVariant(seed + ':cls', [
    `With warm regards & duas,\n*${EVENT_DETAILS.hosts}*`,
    `See you soon, InshaAllah!\n*${EVENT_DETAILS.hosts}*`,
    `Warmly,\n*${EVENT_DETAILS.hosts}*`
  ]);
  return [
    opener,
    '',
    body,
    '',
    `Venue: *${EVENT_DETAILS.venue}*`,
    extra ? '\n' + extra : '',
    customNote,
    linkLine,
    '',
    closing
  ].filter(Boolean).join('\n');
}

function thankYouText(name, attending, gents, ladies) {
  const counts = attending ? guestCounts(gents, ladies) : '';
  if (attending) {
    return [
      `${greeting(name)},`,
      '',
      'Thank you so much for confirming your presence for the wedding of *Dr. Rabab & Quaidjohar* and *Zainab & Mustafa*.',
      counts ? `${counts} confirmed.\n` : '',
      `We look forward to welcoming you on *${EVENT_DETAILS.dateEn}* at *${EVENT_DETAILS.time}* at *${EVENT_DETAILS.venue}*.`,
      '',
      `With warm regards,\n*${EVENT_DETAILS.hosts}*`
    ].filter(Boolean).join('\n');
  }
  return [
    `${greeting(name)},`,
    '',
    'Thank you for letting us know. We will sincerely miss your gracious presence at the wedding of *Dr. Rabab & Quaidjohar* and *Zainab & Mustafa*, and kindly ask you to remember both couples in your prayers.',
    '',
    `With warm regards,\n*${EVENT_DETAILS.hosts}*`
  ].join('\n');
}

function postWeddingThankYouText(name) {
  return [
    `${greeting(name)},`,
    '',
    'Thank you from the bottom of our hearts for joining us and blessing the wedding of *Dr. Rabab & Quaidjohar* and *Zainab & Mustafa* with your presence and prayers.',
    '',
    'Having you there made our celebration truly special.',
    '',
    `With heartfelt gratitude,\n*${EVENT_DETAILS.hosts}*`
  ].join('\n');
}

function publicSiteOrigin(value) {
  const text = String(value || '').trim();
  if (!text) return '';
  let parsed;
  try { parsed = new URL(text); } catch { return ''; }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
  if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/i.test(parsed.hostname)) return '';
  return parsed.origin;
}

function resolveSheetWebAppUrl(overrideUrl) {
  const candidate = String(overrideUrl || '').trim();
  if (candidate) {
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol === 'https:' && parsed.hostname === 'script.google.com') {
        return candidate;
      }
    } catch {}
  }
  const envUrl = String(process.env.SHEET_WEBAPP_URL || '').trim();
  if (envUrl) return envUrl;
  return DEFAULT_SHEET_WEBAPP_URL;
}

function getWaConfig() {
  const gatewayOrigin = (process.env.OPENWA_BASE_URL || 'http://72.60.96.183:2886').replace(/\/+$/, '');
  return {
    baseUrl: gatewayOrigin.endsWith('/api') ? gatewayOrigin : gatewayOrigin + '/api',
    apiKey: process.env.OPENWA_API_KEY || 'owa_k1_c55d4ca25c4d0166369ecd94a1b9a971248329b93fb4fbf990c2b855ba11656e',
    instanceId: process.env.OPENWA_SESSION || 'e602dbbd-ac7e-42db-81f5-0a18bd7cb75f'
  };
}

function isAuthorizedHost(req) {
  const expected = String(process.env.WEDDING_ADMIN_KEY || '').trim();
  if (!expected) return true;
  const auth = String(req.headers['authorization'] || '').replace(/^Bearer\s+/i, '').trim();
  const hostKey = String(req.headers['x-host-key'] || '').trim();
  return auth === expected || hostKey === expected;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function sendWhatsAppText(phone, text, requestKey, config = getWaConfig()) {
  if (!config.apiKey || !config.baseUrl || config.baseUrl === '/api' || !config.instanceId) {
    throw new Error('Configure OPENWA_BASE_URL, OPENWA_SESSION and OPENWA_API_KEY on the server.');
  }
  const normalized = cleanSinglePhone(phone);
  const digits = normalized.replace(/[^\d]/g, '');
  if (!digits) throw new Error('Invalid phone number');

  const res = await fetch(`${config.baseUrl}/sessions/${config.instanceId}/messages/send-text`, {
    method: 'POST',
    headers: {
      'X-API-Key': config.apiKey,
      ...(requestKey ? { 'Idempotency-Key': requestKey } : {}),
      'X-Requested-With': 'OpenWA-Dashboard',
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    },
    body: JSON.stringify({
      chatId: `${digits}@c.us`,
      text
    })
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.success === false || data.error) {
    const err = new Error(data.message || (typeof data.error === 'string' && data.error) || `WhatsApp gateway HTTP ${res.status}`);
    err.status = res.status;
    err.code = data.code || '';
    throw err;
  }
  return data;
}

async function sendToAllPhones(rawPhones, textOrBuilder, baseRequestKey, config = getWaConfig()) {
  const phones = parsePhones(rawPhones);
  if (!phones.length) {
    throw new Error('No valid WhatsApp number found for this guest.');
  }
  const results = [];
  const errors = [];
  let sentCount = 0;

  for (let i = 0; i < phones.length; i++) {
    const phone = phones[i];
    const msg = typeof textOrBuilder === 'function' ? textOrBuilder(phone, i, phones.length) : textOrBuilder;
    const key = baseRequestKey ? `${baseRequestKey}:p${i}` : undefined;
    try {
      const res = await sendWhatsAppText(phone, msg, key, config);
      results.push({ phone, ok: true, res });
      sentCount++;
    } catch (err) {
      results.push({ phone, ok: false, error: err.message, status: err.status || 502 });
      errors.push(`${phone}: ${err.message}`);
      const lower = String(err.message || '').toLowerCase();
      if (err.status === 409 || err.status === 403 || err.status === 429 || lower.includes('timelock') || lower.includes('restrict') || lower.includes('disconnected')) {
        break;
      }
    }
    if (i < phones.length - 1) {
      await sleep(2200 + Math.floor(Math.random() * 1800));
    }
  }

  return {
    sentCount,
    totalPhones: phones.length,
    phones,
    results,
    error: sentCount === 0 ? (errors[0] || 'WhatsApp delivery failed') : (errors.length ? errors.join('; ') : null)
  };
}

async function dispatchSheetInvitation(webAppUrl, payload) {
  const target = new URL(resolveSheetWebAppUrl(webAppUrl));
  for (const [k, v] of Object.entries(payload || {})) {
    if (v !== undefined && v !== null) target.searchParams.set(k, String(v));
  }
  const res = await fetch(target.toString());
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) {
    throw new Error(data.error || `Sheet WebApp returned HTTP ${res.status}`);
  }
  return data;
}

module.exports = {
  EVENT_DETAILS,
  cleanSinglePhone,
  parsePhones,
  formatPhoneList,
  pickVariant,
  formatEventsText,
  warmupInvitationText,
  dispatchSheetInvitation,
  publicSiteOrigin,
  invitationText,
  reminderText,
  thankYouText,
  postWeddingThankYouText,
  DEFAULT_SHEET_WEBAPP_URL,
  RETIRED_SHEET_ID,
  resolveSheetWebAppUrl,
  getWaConfig,
  isAuthorizedHost,
  sendWhatsAppText,
  sendToAllPhones
};
