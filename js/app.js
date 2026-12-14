/**
 * Main Application Script · Qusai & Zainab Wedding Invitation
 * URL personalization, RSVP with Strict Invitation Clamping, Calendar, Countdown
 */

const WEDDING_DATE = new Date('2027-01-17T19:30:00+05:30'); // 17 Jan 2027, 7:30 PM IST

// --- 1. Parameter Extraction ---
function cleanText(str, max = 100) {
  if (!str) return '';
  return str.replace(/[\u0000-\u001F\u007F-\u009F\u200B-\u200F\uFEFF]/g, ' ')
            .replace(/\s+/g, ' ')
            .trim()
            .slice(0, max);
}

function getParams() {
  const q = new URLSearchParams(window.location.search);
  const hashQ = new URLSearchParams(window.location.hash.slice(1));
  
  const to = cleanText(q.get('to') || q.get('guest') || hashQ.get('to') || '');
  const id = cleanText(q.get('id') || hashQ.get('id') || '');
  const token = window.weddingAppsScriptInvite || hashQ.get('invite') || q.get('invite') || '';
  const g = parseInt(q.get('g') || q.get('gents') || hashQ.get('g') || '2', 10);
  const l = parseInt(q.get('l') || q.get('ladies') || hashQ.get('l') || '2', 10);
  const isAdmin = q.get('admin') === '1' || hashQ.get('admin') === '1';

  return {
    to: to || 'Our Honoured Guest',
    id,
    token,
    isPersonalized: !!to || !!token,
    gents: isNaN(g) ? 2 : Math.max(0, g),
    ladies: isNaN(l) ? 2 : Math.max(0, l),
    isAdmin
  };
}

const params = getParams();

// Secret host shortcut: ?admin=1 or Ctrl+Shift+A opens admin.html
if (params.isAdmin) {
  window.location.href = 'admin.html';
}
window.addEventListener('keydown', (e) => {
  if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
    window.location.href = 'admin.html';
  }
});

// Resolve strict upper limit without treating 0 as falsy
function getMaxLimit(input, targetId) {
  const attrMax = input ? parseInt(input.max, 10) : NaN;
  if (!isNaN(attrMax)) return Math.max(0, attrMax);
  const paramVal = targetId === 'rsvp-gents' ? params.gents : params.ladies;
  return Number.isFinite(paramVal) ? Math.max(0, paramVal) : 25;
}

// Update stepper '+' and '-' buttons when value hits 0 or max limit
function updateStepperButtons() {
  document.querySelectorAll('.step-btn').forEach(btn => {
    const targetId = btn.dataset.target;
    const step = parseInt(btn.dataset.step, 10);
    const input = document.getElementById(targetId);
    if (input) {
      const maxVal = getMaxLimit(input, targetId);
      const val = parseInt(input.value, 10) || 0;
      const disabled = step > 0 ? val >= maxVal : val <= 0;
      btn.disabled = disabled;
      btn.style.opacity = disabled ? '0.35' : '1';
      btn.style.cursor = disabled ? 'not-allowed' : 'pointer';
    }
  });
}

const DEFAULT_SHEET_URL = 'https://script.google.com/macros/s/AKfycbyHWMTczPqpbYYxEsYcLBo_VfbAN7EGwXzARqweFx8fUC6LMLB_IbosJnb0_P4OmkDdkQ/exec';
const RETIRED_SHEET_ID = 'AKfycbxB5hj_rf5szxfrH1rSFV01JlMqOA1V9pr_reDMX90h77gZVrc61B-RFGSMYlzSg4COHQ';

function getSheetWebAppUrl() {
  for (const key of ['wedding_sheet_webapp_url', 'wedding_sheet_url']) {
    const val = (localStorage.getItem(key) || '').trim();
    if (!val) continue;
    if (val.includes(RETIRED_SHEET_ID)) {
      localStorage.removeItem(key);
      continue;
    }
    return val;
  }
  return DEFAULT_SHEET_URL;
}

// --- 2. Personalize Page ---
function personalize() {
  const storyGuest = document.getElementById('story-guest-name');
  const envGuest = document.getElementById('env-guest-name');
  const cardGents = document.getElementById('card-gents-count');
  const cardLadies = document.getElementById('card-ladies-count');
  const rsvpName = document.getElementById('rsvp-name');
  const wishName = document.getElementById('wish-name-input');
  const rsvpGents = document.getElementById('rsvp-gents');
  const rsvpLadies = document.getElementById('rsvp-ladies');

  if (storyGuest) storyGuest.textContent = params.to;
  if (envGuest) envGuest.textContent = params.isPersonalized ? params.to : 'family & friends';
  if (cardGents) cardGents.textContent = params.gents;
  if (cardLadies) cardLadies.textContent = params.ladies;

  if (rsvpName && params.isPersonalized) rsvpName.value = params.to;
  if (wishName && params.isPersonalized && !wishName.value) wishName.value = params.to;

  // STRICT REQUIREMENT: Users can ONLY decrease or keep the count, NEVER increase beyond invited allocation!
  if (rsvpGents) {
    rsvpGents.max = params.gents;
    rsvpGents.value = params.gents;
    rsvpGents.readOnly = params.gents === 0;
  }
  if (rsvpLadies) {
    rsvpLadies.max = params.ladies;
    rsvpLadies.value = params.ladies;
    rsvpLadies.readOnly = params.ladies === 0;
  }

  updateStepperButtons();
}

// --- 3. Live Flip-Digit Countdown Timer ---
function initCountdown() {
  const dEl = document.getElementById('cd-days');
  const hEl = document.getElementById('cd-hours');
  const mEl = document.getElementById('cd-mins');
  const sEl = document.getElementById('cd-secs');
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let initialized = false;

  function setDigit(el, value) {
    if (!el) return;
    if (el.textContent === value) return;
    el.textContent = value;
    if (initialized && !reducedMotion && typeof el.animate === 'function') {
      el.animate(
        [
          { transform: 'rotateX(68deg) translateY(-5px)', opacity: 0.42 },
          { transform: 'rotateX(0deg) translateY(0)', opacity: 1 }
        ],
        { duration: 360, easing: 'cubic-bezier(.22, .8, .24, 1)' }
      );
    }
  }

  function tick() {
    const now = new Date().getTime();
    const diff = WEDDING_DATE.getTime() - now;

    if (diff <= 0) {
      setDigit(dEl, '00');
      setDigit(hEl, '00');
      setDigit(mEl, '00');
      setDigit(sEl, '00');
      initialized = true;
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    setDigit(dEl, String(d).padStart(2, '0'));
    setDigit(hEl, String(h).padStart(2, '0'));
    setDigit(mEl, String(m).padStart(2, '0'));
    setDigit(sEl, String(s).padStart(2, '0'));
    initialized = true;
  }

  tick();
  setInterval(tick, 1000);
}

// --- 4. Calendar File (.ICS) Download ---
function initCalendar() {
  const icsBtn = document.getElementById('btn-ics');
  if (!icsBtn) return;

  icsBtn.addEventListener('click', () => {
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Dr. Rabab & Quaidjohar and Zainab & Mustafa//Wedding Invitation//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      'UID:20270117-wedding-rq-zm@invitation',
      'DTSTAMP:20261118T120000Z',
      'DTSTART:20270117T140000Z',
      'DTEND:20270117T174500Z',
      'SUMMARY:Wedding Celebration of Dr. Rabab & Quaidjohar and Zainab & Mustafa',
      'DESCRIPTION:Wedding Celebration of Dr. Rabab & Quaidjohar and Zainab & Mustafa at SIYS Ground, Opp. T & TV School, Nanpura, Surat. Time: 7:30 PM.',
      'LOCATION:SIYS Ground\\, Opp. T & TV School\\, Nanpura\\, Surat',
      'STATUS:CONFIRMED',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      'TRIGGER:-P1D',
      'DESCRIPTION:Reminder: Wedding Celebration of Dr. Rabab & Quaidjohar and Zainab & Mustafa tomorrow',
      'END:VALARM',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'wedding-rq-zm-17-jan-2027.ics';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
}

// --- 5. RSVP Handling & Backend Auto-Save ---
function initRSVP() {
  const form = document.getElementById('rsvp-form');
  const statusEl = document.getElementById('rsvp-status');
  const countersRow = document.getElementById('counters-row');
  const submitBtn = document.getElementById('rsvp-submit-btn');

  // Attendance radio toggle
  document.querySelectorAll('input[name="attending"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (countersRow) {
        countersRow.style.display = e.target.value === 'No' ? 'none' : 'flex';
      }
    });
  });

  // Stepper buttons with STRICT UPPER CLAMP
  document.querySelectorAll('.step-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.target;
      const step = parseInt(btn.dataset.step, 10);
      const input = document.getElementById(targetId);
      if (input) {
        const maxLimit = getMaxLimit(input, targetId);
        let val = parseInt(input.value, 10) || 0;
        // User can only decrease down to 0, NEVER exceed maxLimit!
        val = Math.max(0, Math.min(maxLimit, val + step));
        input.value = val;
        updateStepperButtons();
      }
    });
  });

  // Clamp manual keyboard input
  ['rsvp-gents', 'rsvp-ladies'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => {
        const maxLimit = getMaxLimit(el, id);
        let val = parseInt(el.value, 10);
        if (isNaN(val) || val < 0) el.value = 0;
        else if (val > maxLimit) el.value = maxLimit;
        updateStepperButtons();
      });
    }
  });

  function showStatus(text, isSuccess, isLoading = false) {
    if (!statusEl) return;
    statusEl.hidden = false;
    if (isLoading) {
      statusEl.className = 'rsvp-status loading';
    } else {
      statusEl.className = isSuccess ? 'rsvp-status success' : 'rsvp-status';
    }
    statusEl.textContent = text;
  }

  // Token-based guest data fetch (if invitation token present)
  let inviteToken = params.token;
  let inviteRevision = null;
  let isSubmitting = false;
  let lastSavedSignature = '';

  function buildConfirmSignature(attendingVal, gVal, lVal, nameVal) {
    const idPart = inviteToken || (params.phone || '').replace(/[^\d]/g, '');
    return `${idPart}:${attendingVal}:${gVal}:${lVal}:${nameVal}`;
  }

  async function fetchGuestData() {
    if (!inviteToken) return;
    if (window.weddingAppsScriptInvite && window.google?.script?.run) {
      return new Promise((resolve, reject) => {
        google.script.run
          .withSuccessHandler(resolve)
          .withFailureHandler(reject)
          .readWeddingInvite(inviteToken);
      });
    }

    // 1. Try backend server / Vercel API first if on http/https
    if (window.location.protocol.startsWith('http')) {
      try {
        const res = await fetch('/api/guest', {
          headers: { 'Authorization': 'Bearer ' + inviteToken, 'Content-Type': 'application/json' }
        });
        if (res.ok) return await res.json();
      } catch (_) {}
    }

    // 2. Direct Google Spreadsheet Web App query (works across all browsers, protocols, and file:///)
    const sUrl = getSheetWebAppUrl();
    if (sUrl) {
      try {
        const resp = await fetch(`${sUrl}?action=read_guest&token=${encodeURIComponent(inviteToken)}`);
        if (resp.ok) {
          const data = await resp.json();
          if (data && data.name) return data;
        }
      } catch (_) {}
    }

    throw new Error('Could not load invitation');
  }

  if (inviteToken) {
    fetchGuestData().then(guest => {
      if (guest) {
        params.to = guest.name || params.to;
        params.phone = guest.phone || params.phone || '';
        params.gents = guest.g ?? params.gents;
        params.ladies = guest.l ?? params.ladies;
        inviteRevision = guest.revision;
        personalize();

        if (form.elements.name) form.elements.name.value = guest.reply_name || guest.name;
        if (form.elements.message) form.elements.message.value = guest.note || '';
        if (guest.attendance) {
          form.elements.attending.value = guest.attendance;
          if (countersRow) countersRow.style.display = guest.attendance === 'No' ? 'none' : 'flex';
        }
        if (guest.rg !== null && guest.rg !== undefined && guest.rg !== '' && form.elements.gents) {
          form.elements.gents.value = Math.min(params.gents, Number(guest.rg) || 0);
        }
        if (guest.rl !== null && guest.rl !== undefined && guest.rl !== '' && form.elements.ladies) {
          form.elements.ladies.value = Math.min(params.ladies, Number(guest.rl) || 0);
        }
        updateStepperButtons();
        if (guest.attendance) {
          const loadedG = guest.attendance === 'No' ? 0 : Math.min(params.gents, Number(guest.rg) || 0);
          const loadedL = guest.attendance === 'No' ? 0 : Math.min(params.ladies, Number(guest.rl) || 0);
          const loadedName = (guest.reply_name || guest.name || '').trim();
          lastSavedSignature = buildConfirmSignature(guest.attendance, loadedG, loadedL, loadedName);
          showStatus('Your previous RSVP is recorded below. You can update it anytime.', true);
        }
      }
    }).catch(() => {});
  }

  // Submit RSVP Handler
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isSubmitting) return;
      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.style.opacity = '0.75';
      }
      showStatus('Saving your RSVP…', false, true);

      const f = form.elements;
      const attending = f.attending.value;
      const gentsVal = attending === 'No' ? 0 : Math.min(params.gents, parseInt(f.gents.value || 0, 10));
      const ladiesVal = attending === 'No' ? 0 : Math.min(params.ladies, parseInt(f.ladies.value || 0, 10));
      const cleanName = (f.name.value || params.to).trim();
      const currentSig = buildConfirmSignature(attending, gentsVal, ladiesVal, cleanName);
      const payload = {
        name: cleanName,
        attending: attending,
        gents: gentsVal,
        ladies: ladiesVal,
        message: (f.message.value || '').trim(),
        revision: inviteRevision || 0,
        id: params.id,
        token: inviteToken,
        phone: params.phone || '',
        lastSavedSignature: lastSavedSignature
      };

      const sheetWebapp = getSheetWebAppUrl();

      try {
        let savedViaApi = false;
        // 1. Local / Vercel API backend sync first (if hosted on http/https)
        if (window.location.protocol.startsWith('http')) {
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), 9000);
          try {
            const endpoint = inviteToken ? '/api/guest' : '/api/rsvp';
            const headers = { 'Content-Type': 'application/json' };
            if (inviteToken) headers['Authorization'] = 'Bearer ' + inviteToken;
            const apiResp = await fetch(endpoint, {
              method: 'POST',
              headers: headers,
              signal: controller.signal,
              body: JSON.stringify(payload)
            });
            const apiData = await apiResp.json().catch(() => ({}));
            if (apiResp.ok && apiData.saved !== false) savedViaApi = true;
          } catch (apiErr) {
            console.warn('API sync note:', apiErr);
          } finally {
            clearTimeout(timeoutId);
          }
        }

        if (!savedViaApi) throw new Error('Your RSVP could not be confirmed. Please try again or contact the hosts.');
        lastSavedSignature = currentSig;
        if (payload.message && typeof window.addInvitationWish === 'function') {
          window.addInvitationWish(cleanName, payload.message);
        }
        showStatus('✓ Shukran! Your RSVP has been recorded.', true);
      } catch (err) {
        showStatus(err.message || 'Your RSVP could not be confirmed. Please try again or contact the hosts.', false);
      } finally {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.style.opacity = '1';
        }
      }
    });
  }
}

// --- 6. Personalized Canvas Invitation E-Pass (file:/// safe, zero tainted images) ---
function drawEPassCornerVine(ctx, x, y, sx, sy) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sx, sy);
  ctx.strokeStyle = 'rgba(167, 108, 126, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 120);
  ctx.quadraticCurveTo(18, 22, 120, 0);
  ctx.stroke();
  const petals = [[36, 48, -0.5], [64, 24, 0.2], [22, 78, -0.9]];
  ctx.fillStyle = 'rgba(216, 134, 156, 0.36)';
  petals.forEach(([px, py, rot]) => {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}

function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  const lines = [];
  let current = '';
  words.forEach((word) => {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  });
  if (current) lines.push(current);
  lines.forEach((line, idx) => ctx.fillText(line, x, y + idx * lineHeight));
  return lines.length;
}

async function generateInvitePass() {
  if (document.fonts?.ready) {
    try { await document.fonts.ready; } catch (_) {}
  }
  const W = 1080;
  const H = 1520;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Soft dusty-rose silk gradient backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#fffafb');
  bg.addColorStop(0.5, '#fdf1f4');
  bg.addColorStop(1, '#f7e1e7');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glow = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.42, 560);
  glow.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
  glow.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  // Double hairline stationery frame & floral corners
  ctx.strokeStyle = '#c58e9b';
  ctx.lineWidth = 3;
  ctx.strokeRect(42, 42, W - 84, H - 84);
  ctx.strokeStyle = 'rgba(197, 142, 155, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(56, 56, W - 112, H - 112);

  drawEPassCornerVine(ctx, 58, 58, 1, 1);
  drawEPassCornerVine(ctx, W - 58, 58, -1, 1);
  drawEPassCornerVine(ctx, 58, H - 58, 1, -1);
  drawEPassCornerVine(ctx, W - 58, H - 58, -1, -1);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#9d6875';
  ctx.font = '600 22px Cinzel, Georgia, serif';
  ctx.fillText('WEDDING INVITATION E-PASS', W / 2, 162);

  // Monogrammed emblem circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(W / 2, 274, 62, 0, Math.PI * 2);
  ctx.fillStyle = '#8b324e';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#e7c1a5';
  ctx.stroke();
  ctx.fillStyle = '#fae3cc';
  ctx.font = '600 28px Cinzel, Georgia, serif';
  ctx.fillText('RQ · ZM', W / 2, 284);
  ctx.restore();

  const typedName = cleanText(document.getElementById('rsvp-name')?.value || '');
  const guestName = typedName || params.to || 'Our Honoured Guest';
  const liveG = parseInt(document.getElementById('rsvp-gents')?.value ?? params.gents, 10);
  const liveL = parseInt(document.getElementById('rsvp-ladies')?.value ?? params.ladies, 10);
  const gCount = Number.isFinite(liveG) ? Math.max(0, liveG) : params.gents;
  const lCount = Number.isFinite(liveL) ? Math.max(0, liveL) : params.ladies;

  ctx.fillStyle = '#8d626e';
  ctx.font = 'italic 34px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Cordially welcoming', W / 2, 412);

  ctx.fillStyle = '#753349';
  ctx.font = '600 58px "Cormorant Garamond", Georgia, serif';
  const nameLines = wrapCanvasText(ctx, guestName, W / 2, 488, 760, 68);
  const afterNameY = 488 + (nameLines - 1) * 68;

  // Hairline ornament
  ctx.strokeStyle = '#d3a3ad';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 220, afterNameY + 46);
  ctx.lineTo(W / 2 - 28, afterNameY + 46);
  ctx.moveTo(W / 2 + 28, afterNameY + 46);
  ctx.lineTo(W / 2 + 220, afterNameY + 46);
  ctx.stroke();
  ctx.fillStyle = '#c07a8f';
  ctx.font = '26px Georgia, serif';
  ctx.fillText('✿', W / 2, afterNameY + 55);

  ctx.fillStyle = '#994b64';
  ctx.font = 'italic 600 50px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Dr. Rabab & Quaidjohar', W / 2, afterNameY + 144);
  ctx.fillStyle = '#9d6875';
  ctx.font = 'italic 32px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('along with', W / 2, afterNameY + 198);
  ctx.fillStyle = '#994b64';
  ctx.font = 'italic 600 50px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Zainab & Mustafa', W / 2, afterNameY + 258);

  // Date & Venue box
  const cardY = afterNameY + 324;
  ctx.fillStyle = 'rgba(255, 250, 251, 0.86)';
  ctx.strokeStyle = '#d7adb5';
  ctx.lineWidth = 2;
  ctx.fillRect(140, cardY, W - 280, 260);
  ctx.strokeRect(140, cardY, W - 280, 260);

  ctx.fillStyle = '#753349';
  ctx.font = '600 32px Cinzel, Georgia, serif';
  ctx.fillText('SUNDAY, 17TH JANUARY 2027', W / 2, cardY + 72);
  ctx.fillStyle = '#8b4d60';
  ctx.font = '500 30px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('7:30 PM Onwards · Khushi nu Jaman', W / 2, cardY + 124);
  ctx.fillStyle = '#6d4651';
  ctx.font = '500 26px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('SIYS Ground, Opp. T & TV School', W / 2, cardY + 182);
  ctx.fillText('Nanpura, Surat', W / 2, cardY + 220);

  // Seat Allocation Pill
  const badgeY = Math.min(H - 180, cardY + 318);
  ctx.fillStyle = '#8b3953';
  ctx.fillRect(230, badgeY, W - 460, 74);
  ctx.fillStyle = '#fff8f9';
  ctx.font = '600 25px Cinzel, Georgia, serif';
  ctx.fillText(`INVITED SEATS: ${gCount} GENTS  ·  ${lCount} LADIES`, W / 2, badgeY + 46);

  ctx.fillStyle = '#9d6875';
  ctx.font = '500 18px Cinzel, Georgia, serif';
  ctx.fillText('PASS · RQZM-2027 · PRESENT AT ENTRANCE', W / 2, H - 92);

  const safeSlug = guestName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'guest';
  const link = document.createElement('a');
  link.download = `wedding-invite-pass-${safeSlug}.png`;
  link.href = canvas.toDataURL('image/png');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function initEPass() {
  const btn = document.getElementById('btn-epass');
  if (!btn) return;
  const label = btn.querySelector('span');
  const origText = label ? label.textContent : 'SAVE MY INVITE CARD';
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      await generateInvitePass();
      if (label) label.textContent = 'INVITE CARD SAVED ✓';
    } finally {
      setTimeout(() => {
        if (label) label.textContent = origText;
        btn.disabled = false;
      }, 2200);
    }
  });
}

// --- 7. Live Dua & Wishes Wall (Shared Google Sheet + Local Cache) ---
function initWishesWall() {
  const track = document.getElementById('wishes-track');
  const quickForm = document.getElementById('wish-quick-form');
  const nameInput = document.getElementById('wish-name-input');
  const quickInput = document.getElementById('wish-quick-input');
  const submitBtn = document.getElementById('wish-submit-btn');
  const statusEl = document.getElementById('wish-status');
  if (!track) return;

  const STORAGE_KEY = 'rqzm_guest_wishes_v1';
  const defaultWishes = [
    { name: 'Rangwala Family', text: 'May Allah shower endless barakat, love, and harmony upon both homes.' },
    { name: 'Janodwala Elders', text: 'Wishing Dr. Rabab & Quaidjohar and Zainab & Mustafa a lifetime of joy.' },
    { name: 'Kagdi & Kubbawala', text: 'Dua Mubarak for a luminous, blessed journey together in Iman and peace.' },
    { name: 'Surat Friends', text: 'Heartfelt congratulations on this double celebration of two cherished unions.' }
  ];

  let remoteWishes = [];

  function loadStored() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((w) => w && w.text) : [];
    } catch (_) {
      return [];
    }
  }

  function saveStored(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (_) {}
  }

  function showWishStatus(msg) {
    if (!statusEl) return;
    statusEl.hidden = !msg;
    statusEl.textContent = msg;
  }

  function mergeUniqueWishes(lists) {
    const out = [];
    const seen = new Set();
    lists.flat().forEach((item) => {
      if (!item || !item.text) return;
      const nm = cleanText(item.name || 'Well Wisher', 60);
      const tx = cleanText(item.text, 160);
      if (!nm || !tx) return;
      const key = `${nm}|${tx}`.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        out.push({ name: nm, text: tx, highlight: Boolean(item.highlight) });
      }
    });
    return out;
  }

  function buildChip(wish, isClone) {
    const card = document.createElement('div');
    card.className = 'wish-chip' + (wish.highlight ? ' wish-chip--highlight' : '') + (isClone ? ' wish-chip--clone' : '');
    if (isClone) card.setAttribute('aria-hidden', 'true');
    const p = document.createElement('p');
    p.className = 'wish-chip__text';
    p.textContent = `“${wish.text}”`;
    const by = document.createElement('span');
    by.className = 'wish-chip__by';
    by.textContent = `— ${wish.name || 'Well Wisher'}`;
    card.append(p, by);
    return card;
  }

  function render() {
    const combined = mergeUniqueWishes([loadStored(), remoteWishes, defaultWishes]);
    track.replaceChildren();
    combined.forEach((w) => track.appendChild(buildChip(w, false)));
    combined.forEach((w) => track.appendChild(buildChip(w, true)));
  }

  async function loadSharedWishes() {
    if (window.location.protocol.startsWith('http')) {
      try {
        const res = await fetch('/api/wishes');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.wishes)) {
            remoteWishes = data.wishes;
            render();
            return;
          }
        }
      } catch (_) {}
    }

    const sUrl = getSheetWebAppUrl();
    if (!sUrl) return;
    try {
      const resp = await fetch(`${sUrl}?action=get_wishes`);
      const data = await resp.json().catch(() => ({}));
      if (data && data.wishesTab && Array.isArray(data.wishes)) {
        remoteWishes = data.wishes;
        render();
        return;
      }
      const gResp = await fetch(`${sUrl}?action=get_guests`);
      const gData = await gResp.json().catch(() => ({}));
      if (Array.isArray(gData.guests)) {
        remoteWishes = gData.guests
          .filter((g) => g && String(g.message || '').trim())
          .map((g) => ({ name: g.replyName || g.name || 'Well Wisher', text: String(g.message).trim() }));
        render();
      }
    } catch (_) {}
  }

  async function persistSharedWish(name, text) {
    if (window.location.protocol.startsWith('http')) {
      try {
        const resp = await fetch('/api/wishes', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, text, source: 'Wish Wall' })
        });
        const data = await resp.json().catch(() => ({}));
        if (resp.ok && data.saved) return { ok: true, syncedToSheet: Boolean(data.syncedToSheet || data.wishesTab) };
      } catch (_) {}
    }

    const sUrl = getSheetWebAppUrl();
    if (sUrl) {
      try {
        const saveUrl = new URL(sUrl);
        saveUrl.searchParams.set('action', 'add_wish');
        saveUrl.searchParams.set('name', name);
        saveUrl.searchParams.set('wish', text);
        saveUrl.searchParams.set('source', 'Wish Wall');
        const resp = await fetch(saveUrl.toString());
        const data = await resp.json().catch(() => ({}));
        if (data && data.saved && data.wishesTab) return { ok: true, syncedToSheet: true };
      } catch (_) {}
    }
    return { ok: false, syncedToSheet: false };
  }

  window.addInvitationWish = function (name, text) {
    const cleanWish = cleanText(text, 160);
    if (!cleanWish) return;
    const author = cleanText(name || params.to, 60) || 'Well Wisher';
    const existing = loadStored().filter((w) => `${w.name}|${w.text}`.toLowerCase() !== `${author}|${cleanWish}`.toLowerCase());
    saveStored([{ name: author, text: cleanWish, highlight: true }, ...existing]);
    render();
  };

  quickForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const author = cleanText(nameInput?.value || '', 60);
    const msg = cleanText(quickInput?.value || '', 160);
    if (!author || !msg) {
      showWishStatus('Please enter both your name and your Dua / wish.');
      return;
    }

    if (submitBtn) submitBtn.disabled = true;
    showWishStatus('Saving your Dua…');
    window.addInvitationWish(author, msg);
    if (quickInput) quickInput.value = '';

    const result = await persistSharedWish(author, msg);
    if (result.syncedToSheet) {
      showWishStatus('✓ Shukran! Saved & synced to your Wedding Google Sheet ✨');
    } else if (result.ok) {
      showWishStatus('✓ Saved! Deploy latest Wedding-RSVP.gs in Apps Script to sync to Google Sheet.');
    } else {
      showWishStatus('✓ Added on this browser! Deploy latest Wedding-RSVP.gs or use RSVP form to sync to Sheet.');
    }

    if (submitBtn) submitBtn.disabled = false;
  });

  render();
  loadSharedWishes();
}

// DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  personalize();
  initCountdown();
  initCalendar();
  initEPass();
  initWishesWall();
  initRSVP();
});
