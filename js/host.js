(() => {
  'use strict';

  const DEFAULT_SHEET_WEBAPP_URL = 'https://script.google.com/macros/s/AKfycbyHWMTczPqpbYYxEsYcLBo_VfbAN7EGwXzARqweFx8fUC6LMLB_IbosJnb0_P4OmkDdkQ/exec';
  const DEFAULT_SITE_URL = 'https://rq-zm.vercel.app';
  const DAILY_SAFE_LIMIT = 30;
  const BATCH_DELAY_MIN_MS = 40000;
  const BATCH_DELAY_MAX_MS = 70000;
  const BATCH_COOLDOWN_EVERY = 10;
  const BATCH_COOLDOWN_MS = 5 * 60 * 1000;

  const byId = id => document.getElementById(id);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const WA_ICON = '📲 ';

  let allGuests = [];
  let editingToken = '';
  let useSheetFallback = false;
  let gatewayState = { connected: false, status: 'Checking...' };
  let batchRunning = false;
  let stopBatchRequested = false;
  let lastCheckedVisibleIdx = null;
  const selectedTokens = new Set();

  // Element references
  const waBadge = byId('wa-badge');
  const waText = byId('wa-text');
  const sheetBadge = byId('sheet-badge');
  const sheetText = byId('sheet-text');
  const tbody = byId('guest-tbody');
  const form = byId('invite-form');
  const formTitle = byId('form-title');
  const nameInp = byId('f-name');
  const phoneInp = byId('f-phone');
  const gentsInp = byId('f-gents');
  const ladiesInp = byId('f-ladies');
  const evDareeshCb = byId('f-ev-dareesh');
  const evReceptionCb = byId('f-ev-reception');
  const remarksInp = byId('f-remarks');
  const btnSubmit = byId('btn-submit');
  const btnCancelEdit = byId('btn-cancel-edit');
  const btnResetForm = byId('btn-reset-form');
  const alertBox = byId('form-alert');
  const actionStatus = byId('action-status');
  const resBox = byId('invite-result');
  const resUrl = byId('res-url');
  const resPreview = byId('res-preview');
  const btnCopy = byId('btn-copy');
  const btnRefreshDir = byId('btn-refresh-directory');
  const btnExportExcel = byId('btn-export-excel');
  const btnExportCsv = byId('btn-export-csv');
  const btnResendPending = byId('btn-resend-pending-invites');
  const btnSendReminders = byId('btn-send-reminders');
  const btnSendThankYous = byId('btn-send-thankyous');
  const btnToggleSchedule = byId('btn-toggle-schedule');
  const batchStartInp = byId('batch-start');
  const batchEndInp = byId('batch-end');
  const inviteSendModeSel = byId('invite-send-mode');
  const dailySentBadge = byId('daily-sent-badge');
  const btnStopBatch = byId('btn-stop-batch');
  const batchRangePreview = byId('batch-range-preview');
  const scheduleCard = byId('schedule-card');
  const schedR1Inp = byId('sched-r1');
  const schedR1TimeInp = byId('sched-r1-time');
  const schedR1TargetSel = byId('sched-r1-target');
  const schedR2Inp = byId('sched-r2');
  const schedR2TimeInp = byId('sched-r2-time');
  const schedR2TargetSel = byId('sched-r2-target');
  const schedTyInp = byId('sched-ty');
  const schedTyTimeInp = byId('sched-ty-time');
  const schedThankConfirmedCb = byId('sched-thank-confirmed');
  const schedNoteInp = byId('sched-note');
  const schedTriggerStatus = byId('sched-trigger-status');
  const btnSaveSched = byId('btn-save-sched');
  const btnCloseSched = byId('btn-close-sched');
  const guestSearch = byId('guest-search');
  const guestFilter = byId('guest-filter');
  const selectAllCb = byId('select-all-cb');
  const floatingDock = byId('floating-action-dock');
  const floatSelectedCount = byId('float-selected-count');
  const floatSendRsvp = byId('float-send-rsvp');
  const floatSendReminder = byId('float-send-reminder');
  const floatSelectVisible = byId('float-select-visible');
  const floatClearSelection = byId('float-clear-selection');
  const siteUrlInp = byId('site-url-input');
  const btnSaveSiteUrl = byId('btn-save-site-url');
  const sheetUrlInp = byId('sheet-url-input');
  const btnSaveSheet = byId('btn-save-sheet');
  const toastEl = byId('toast');

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, ms = 3200) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(() => toastEl.classList.remove('show'), ms);
  }

  function showAlert(el, msg, type = 'success') {
    if (!el) return;
    if (!msg) {
      el.textContent = '';
      el.className = 'alert';
      return;
    }
    el.textContent = msg;
    el.className = `alert show ${type === 'error' ? 'alert-err' : 'alert-ok'}`;
  }

  function isLocalServer() {
    return /^(localhost|127\.0\.0\.1)$/i.test(window.location.hostname);
  }

  function getSheetUrl() {
    return (localStorage.getItem('wedding_sheet_url') || DEFAULT_SHEET_WEBAPP_URL).trim();
  }

  function getSiteBaseUrl() {
    const saved = (localStorage.getItem('wedding_site_url') || '').trim().replace(/\/+$/, '');
    if (saved) return saved;
    if (window.location.protocol.startsWith('http') && !isLocalServer()) {
      return window.location.origin;
    }
    return DEFAULT_SITE_URL;
  }

  function getCleanInviteUrl(token) {
    return `${getSiteBaseUrl()}/?invite=${encodeURIComponent(token)}`;
  }

  function parsePhonesClient(raw) {
    if (Array.isArray(raw)) {
      const out = [];
      raw.forEach(item => parsePhonesClient(item).forEach(p => { if (!out.includes(p)) out.push(p); }));
      return out;
    }
    const str = String(raw || '').trim();
    if (!str) return [];
    const parts = str.split(/[\n,;|\/]+/).map(s => s.trim()).filter(Boolean);
    const out = [];
    for (const part of parts) {
      const compact = part.replace(/^'(?=\+?\d)/, '').replace(/[\s().-]/g, '');
      let normalized = '';
      if (/^0[6-9]\d{9}$/.test(compact)) normalized = '+91' + compact.slice(1);
      else if (/^[6-9]\d{9}$/.test(compact)) normalized = '+91' + compact;
      else {
        const wc = compact.replace(/^00/, '+');
        const dig = wc.replace(/[^\d]/g, '');
        if (/^91[6-9]\d{9}$/.test(dig)) normalized = '+' + dig;
        else if (/^\+?[1-9]\d{7,14}$/.test(wc)) normalized = '+' + dig;
      }
      if (normalized && !out.includes(normalized)) out.push(normalized);
    }
    return out;
  }

  function formatPhoneInput(raw) {
    const list = parsePhonesClient(raw);
    return list.length ? list.join(', ') : String(raw || '');
  }

  function formatEventsBadgeList(events) {
    if (!events) return [];
    if (Array.isArray(events)) {
      return events.map(ev => `${ev.name} (${ev.gents || 0}M/${ev.ladies || 0}L)`);
    }
    return String(events).split(/[·|,\n]+/).map(s => s.trim()).filter(Boolean);
  }

  function buildEventsFromForm(gents, ladies) {
    const out = [];
    if (evDareeshCb?.checked) out.push({ name: 'KBC-DAREES', gents, ladies });
    if (evReceptionCb?.checked) out.push({ name: 'KBC-RECEPTION', gents, ladies });
    return out;
  }

  async function hostRequest(endpoint, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    const sheetUrl = getSheetUrl();
    if (sheetUrl) headers['x-sheet-url'] = sheetUrl;
    const hostKey = localStorage.getItem('wedding_host_key');
    if (hostKey) headers['x-host-key'] = hostKey;

    const resp = await fetch(`/api/${endpoint}`, { ...options, headers });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || data.error) {
      const err = new Error(data.error || `Request failed (${resp.status})`);
      err.status = resp.status;
      err.code = data.code || '';
      throw err;
    }
    return data;
  }

  async function callSheetApi(webAppUrl, params = {}, method = 'GET') {
    const target = new URL(webAppUrl || getSheetUrl());
    if (method === 'POST') {
      const resp = await fetch(target.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params)
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok || data.error) throw new Error(data.error || `Sheet error (${resp.status})`);
      return data;
    }
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null) target.searchParams.set(k, String(v));
    });
    const resp = await fetch(target.toString());
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || data.error) throw new Error(data.error || `Sheet error (${resp.status})`);
    return data;
  }

  // Daily 30-safe counter
  function todayKey() {
    const now = new Date();
    const ist = new Date(now.getTime() + 330 * 60000);
    return 'wa_daily_sent_' + ist.toISOString().slice(0, 10);
  }
  function getDailySentCount() {
    return Number(localStorage.getItem(todayKey()) || '0') || 0;
  }
  function bumpDailySentCount(delta = 1) {
    const next = getDailySentCount() + delta;
    localStorage.setItem(todayKey(), String(next));
    updateDailyBadge();
    return next;
  }
  function updateDailyBadge() {
    if (!dailySentBadge) return;
    const count = getDailySentCount();
    dailySentBadge.textContent = `${count} / ${DAILY_SAFE_LIMIT} Today`;
    dailySentBadge.className = 'daily-badge' + (count >= DAILY_SAFE_LIMIT ? ' cap' : (count >= 22 ? ' warn' : ''));
  }

  function isWarmupMode() {
    return (inviteSendModeSel?.value || 'full') === 'warmup';
  }

  function getPendingPool() {
    return allGuests.filter(g => !g.inviteSent && parsePhonesClient(g.phone).length > 0);
  }

  function updateRangePreview() {
    if (!batchRangePreview) return;
    const pool = getPendingPool();
    const start = Math.max(1, parseInt(batchStartInp?.value || '1', 10) || 1);
    const end = Math.max(start, parseInt(batchEndInp?.value || '30', 10) || 30);
    const slice = pool.slice(start - 1, end);
    batchRangePreview.textContent = `${slice.length} pending in batch (${pool.length} total pending w/ WA)`;
  }

  if (batchStartInp) batchStartInp.addEventListener('input', updateRangePreview);
  if (batchEndInp) batchEndInp.addEventListener('input', updateRangePreview);

  function setCreateMode() {
    editingToken = '';
    if (form) form.reset();
    if (gentsInp) gentsInp.value = 2;
    if (ladiesInp) ladiesInp.value = 2;
    if (evDareeshCb) evDareeshCb.checked = true;
    if (evReceptionCb) evReceptionCb.checked = true;
    if (remarksInp) remarksInp.value = '';
    if (formTitle) formTitle.textContent = 'Create Guest Invitation';
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Save & Send WhatsApp Invite';
    }
    if (btnCancelEdit) btnCancelEdit.style.display = 'none';
    if (btnResetForm) btnResetForm.style.display = 'none';
  }

  function setEditMode(guest) {
    editingToken = guest.token || guest.id;
    if (formTitle) formTitle.textContent = `Edit Guest: ${guest.name}`;
    if (nameInp) nameInp.value = guest.name || '';
    if (phoneInp) phoneInp.value = formatPhoneInput(guest.phone);
    if (gentsInp) gentsInp.value = guest.gentsAllocated ?? 0;
    if (ladiesInp) ladiesInp.value = guest.ladiesAllocated ?? 0;
    if (remarksInp) remarksInp.value = guest.remarks || '';
    const evList = formatEventsBadgeList(guest.events);
    if (evDareeshCb && evReceptionCb) {
      if (evList.length) {
        evDareeshCb.checked = evList.some(x => x.includes('DAREES'));
        evReceptionCb.checked = evList.some(x => x.includes('RECEPTION'));
      } else {
        evDareeshCb.checked = true;
        evReceptionCb.checked = true;
      }
    }
    if (btnSubmit) {
      btnSubmit.disabled = false;
      btnSubmit.textContent = '💾 Save Updated Guest';
    }
    if (btnCancelEdit) btnCancelEdit.style.display = 'block';
    if (btnResetForm) btnResetForm.style.display = 'inline-flex';
    form?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  if (btnResetForm) btnResetForm.addEventListener('click', () => { setCreateMode(); showAlert(alertBox, ''); });
  if (btnCancelEdit) btnCancelEdit.addEventListener('click', () => { setCreateMode(); showAlert(alertBox, ''); });

  async function checkGateway() {
    try {
      const data = await hostRequest('wa-status', { method: 'GET' });
      if (data.connected) {
        gatewayState = { connected: true, status: 'Ready', phone: data.phone };
        waBadge.className = 'status-badge';
        waBadge.querySelector('.dot').className = 'dot';
        waBadge.querySelector('.dot').style.background = '#28a745';
        waText.textContent = `WhatsApp Connected (${data.phone || 'Ready'})`;
      } else {
        gatewayState = { connected: false, status: data.error || data.status || 'Offline', restriction: data.restriction || null };
        waBadge.className = 'status-badge err';
        waBadge.querySelector('.dot').className = 'dot err';
        waText.textContent = `WhatsApp Gateway: ${data.error || data.status || 'Offline'}`;
      }
      return gatewayState;
    } catch (e) {
      gatewayState = { connected: false, status: 'Unavailable' };
      waBadge.className = 'status-badge err';
      waBadge.querySelector('.dot').className = 'dot err';
      waText.textContent = 'WhatsApp Gateway: Unavailable';
      return gatewayState;
    }
  }

  function setSheetBadge(text, mode) {
    if (!sheetBadge || !sheetText) return;
    const dot = sheetBadge.querySelector('.dot');
    if (mode === 'local') {
      sheetBadge.style.background = '#e3f5e9';
      sheetBadge.style.borderColor = '#b7dfc8';
      sheetBadge.style.color = '#1e7039';
      if (dot) dot.style.background = '#28a745';
    } else if (mode === 'sheet') {
      sheetBadge.style.background = '#eef3f7';
      sheetBadge.style.borderColor = '#bcd4e6';
      sheetBadge.style.color = '#1e4b6b';
      if (dot) dot.style.background = '#1e70ba';
    } else {
      sheetBadge.style.background = '#fdf5e2';
      sheetBadge.style.borderColor = '#e8d2a0';
      sheetBadge.style.color = '#8a6414';
      if (dot) dot.style.background = '#c28c19';
    }
    sheetText.textContent = text;
  }

  function computeStats(guests, serverStats) {
    if (serverStats && typeof serverStats.totalGuests === 'number') return serverStats;
    const attending = guests.filter(g => g.rsvpStatus === 'Yes' || String(g.rsvpStatus).includes('قبول'));
    return {
      totalGuests: guests.length,
      totalAllocated: guests.reduce((s, g) => s + (Number(g.gentsAllocated) || 0) + (Number(g.ladiesAllocated) || 0), 0),
      invitesSent: guests.filter(g => g.inviteSent).length,
      attending: attending.length,
      declined: guests.filter(g => g.rsvpStatus === 'No' || String(g.rsvpStatus).includes('معذرت')).length,
      totalConfirmed: attending.reduce((s, g) => s + (Number(g.confirmedGents) || 0) + (Number(g.confirmedLadies) || 0), 0)
    };
  }

  async function fetchGuests() {
    if (isLocalServer() && window.location.protocol !== 'file:') {
      useSheetFallback = false;
      return await hostRequest('guests', { method: 'GET' });
    }
    useSheetFallback = false;
    return await callSheetApi(getSheetUrl(), { action: 'get_guests' });
  }

  function applyDirectoryData(data) {
    allGuests = Array.isArray(data.guests) ? data.guests : [];
    const s = computeStats(allGuests, data.stats);

    byId('m-total-guests').textContent = s.totalGuests ?? allGuests.length;
    byId('m-total-invited').textContent = s.totalAllocated ?? 0;
    byId('m-sent-wa').textContent = s.invitesSent ?? 0;
    byId('m-attending').textContent = s.attending ?? 0;
    byId('m-confirmed-heads').textContent = s.totalConfirmed ?? 0;
    byId('m-declined').textContent = s.declined ?? 0;
    byId('guest-count-tag').textContent = `${allGuests.length} Guest${allGuests.length === 1 ? '' : 's'} Recorded`;

    if (isLocalServer()) setSheetBadge('Database: Local Excel & JSON', 'local');
    else if (data.scriptVersion >= 2) setSheetBadge('Database: Google Spreadsheet (Live)', 'local');
    else setSheetBadge('⚠️ Apps Script Needs Redeploy', 'warn');

    updateRangePreview();
    renderTable(getFilteredGuests());
  }

  function getFilteredGuests() {
    const q = (guestSearch?.value || '').trim().toLowerCase();
    const filterVal = guestFilter?.value || 'all';
    return allGuests
      .map((g, idx) => ({ ...g, _rowNum: idx + 1 }))
      .filter(g => {
        const status = String(g.rsvpStatus || '').trim();
        const isAttending = status === 'Yes' || status.includes('قبول');
        const isDeclined = status === 'No' || status.includes('معذرت');
        if (filterVal === 'pending' && (isAttending || isDeclined)) return false;
        if (filterVal === 'attending' && !isAttending) return false;
        if (filterVal === 'declined' && !isDeclined) return false;
        if (q) {
          const evText = formatEventsBadgeList(g.events).join(' ');
          const hay = `${g.name || ''} ${g.phone || ''} ${g.message || ''} ${g.remarks || ''} ${evText}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
  }

  function updateSelectionUi() {
    const visible = getFilteredGuests();
    const visibleTokens = visible.map(g => g.token || g.id).filter(Boolean);
    const checkedVisibleCount = visibleTokens.filter(t => selectedTokens.has(t)).length;

    if (selectAllCb) {
      selectAllCb.checked = visibleTokens.length > 0 && checkedVisibleCount === visibleTokens.length;
      selectAllCb.indeterminate = checkedVisibleCount > 0 && checkedVisibleCount < visibleTokens.length;
    }

    const selectedWithPhone = allGuests.filter(g => selectedTokens.has(g.token || g.id) && parsePhonesClient(g.phone).length > 0);
    const totalSelected = selectedTokens.size;
    if (floatingDock) floatingDock.classList.toggle('show', totalSelected > 0);
    if (floatSelectedCount) {
      floatSelectedCount.textContent = `☑ ${totalSelected} Selected` + (selectedWithPhone.length !== totalSelected ? ` (${selectedWithPhone.length} w/ WA)` : '');
    }
    if (floatSendRsvp) floatSendRsvp.disabled = batchRunning || selectedWithPhone.length === 0;
    if (floatSendReminder) floatSendReminder.disabled = batchRunning || selectedWithPhone.length === 0;
  }

  if (guestSearch) guestSearch.addEventListener('input', () => { lastCheckedVisibleIdx = null; renderTable(getFilteredGuests()); });
  if (guestFilter) guestFilter.addEventListener('change', () => { lastCheckedVisibleIdx = null; renderTable(getFilteredGuests()); });

  if (selectAllCb) {
    selectAllCb.addEventListener('change', () => {
      const visible = getFilteredGuests();
      visible.forEach(g => {
        const t = g.token || g.id;
        if (!t) return;
        if (selectAllCb.checked) selectedTokens.add(t);
        else selectedTokens.delete(t);
      });
      renderTable(visible);
    });
  }
  if (floatSelectVisible) {
    floatSelectVisible.addEventListener('click', () => {
      const visible = getFilteredGuests();
      visible.forEach(g => { const t = g.token || g.id; if (t) selectedTokens.add(t); });
      renderTable(visible);
      showToast(`Selected ${visible.length} visible guest(s)`);
    });
  }
  if (floatClearSelection) {
    floatClearSelection.addEventListener('click', () => {
      selectedTokens.clear();
      lastCheckedVisibleIdx = null;
      renderTable(getFilteredGuests());
    });
  }

  function buildDirectWhatsAppUrl(g, token) {
    const phones = parsePhonesClient(g.phone);
    if (!phones.length) return '';
    const primaryDigits = phones[0].replace(/[^\d]/g, '');
    const link = getCleanInviteUrl(token);
    const evList = formatEventsBadgeList(g.events);
    const fnLine = evList.length
      ? `Functions Invited:\n${evList.map(x => '• ' + x).join('\n')}`
      : `Invited: ${g.gentsAllocated || 0} Gents & ${g.ladiesAllocated || 0} Ladies`;
    const remLine = g.remarks ? `\nNote: ${g.remarks}` : '';
    const text = [
      `Baad Afzalus Salam ${g.name || 'Honoured Guest'},`,
      '',
      'With immense joy, *Mrs. Arwaben & Mulla Mukarrambhai Rangwala & Family* invite you to celebrate the wedding ceremony of:',
      '*Dr. Rabab & Quaidjohar · Zainab & Mustafa*',
      '',
      '*Date:* Sunday, 17th January 2027 (10th Shaban-ul-Kareem 1448 AH)',
      '*Time:* 7:30 PM',
      '*Venue:* SIYS Ground, Opp. T & TV School, Nanpura, Surat',
      '',
      fnLine + remLine,
      '',
      'Kindly open your personal invitation & confirm RSVP here:',
      link
    ].join('\n');
    return `https://wa.me/${primaryDigits}?text=${encodeURIComponent(text)}`;
  }

  function renderTable(list) {
    if (!list.length) {
      const emptyMsg = allGuests.length
        ? 'No guests match your search/filter.'
        : 'No guests added yet. Create an invitation on the left or upload an Excel/CSV sheet above!';
      tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;color:#826a7e;padding:24px;">${emptyMsg}</td></tr>`;
      updateSelectionUi();
      return;
    }

    tbody.innerHTML = list.map((g, i) => {
      const rowNum = g._rowNum || (i + 1);
      const token = g.token || g.id;
      const isChecked = selectedTokens.has(token);
      const phones = parsePhonesClient(g.phone);
      const hasWa = phones.length > 0;
      const isAttending = g.rsvpStatus === 'Yes' || String(g.rsvpStatus).includes('قبول');
      const isDeclined = g.rsvpStatus === 'No' || String(g.rsvpStatus).includes('معذرت');
      let rsvpClass = 'tag-pending', rsvpText = 'Pending ⏳';
      if (isAttending) { rsvpClass = 'tag-attending'; rsvpText = 'Attending ✓'; }
      else if (isDeclined) { rsvpClass = 'tag-declined'; rsvpText = 'Declined ✕'; }

      const waSentBadge = g.inviteSent
        ? '<span style="color:#1e7039;font-weight:600;">✓ Sent</span>'
        : '<span style="color:#826a7e;">Not Sent</span>';

      const confirmedTxt = isAttending
        ? `<strong>${(Number(g.confirmedGents) || 0) + (Number(g.confirmedLadies) || 0)}</strong> (${g.confirmedGents || 0}M / ${g.confirmedLadies || 0}L)`
        : '—';

      const evBadges = formatEventsBadgeList(g.events).map(x => `<span class="tag-fn">${escapeHtml(x)}</span>`).join('');
      const remBadge = g.remarks ? `<span class="tag-rem">Note: ${escapeHtml(g.remarks)}</span>` : '';
      const phoneHtml = phones.length
        ? phones.map(p => `<div><code>${escapeHtml(p)}</code></div>`).join('')
        : `<code>${escapeHtml(g.phone || '—')}</code>`;

      const attendedBtn = `<button type="button" class="btn-mini ${g.attended ? 'btn-mini-attended' : ''}" data-toggle-attended="${escapeHtml(token)}">${g.attended ? '✓ Attended' : 'Mark Came'}</button>`;
      const thankLabel = g.postWeddingThankYouSent ? '✓ Thanked' : '💐 Thank You';
      const thankBtn = `<button type="button" class="btn-mini ${g.postWeddingThankYouSent ? 'btn-mini-thanked' : ''}" data-thank-guest="${escapeHtml(token)}" ${!hasWa || g.postWeddingThankYouSent ? 'disabled' : ''}>${thankLabel}</button>`;
      const inviteUrl = getCleanInviteUrl(token);
      const waDirectUrl = buildDirectWhatsAppUrl(g, token);
      const waDirectBtn = waDirectUrl
        ? `<a href="${escapeHtml(waDirectUrl)}" target="_blank" rel="noopener noreferrer" class="btn-mini" style="background:#e9f6ec;border-color:#9bd1a7;color:#165e2d;" title="Open WhatsApp chat manually">💬 Chat</a>`
        : `<button type="button" class="btn-mini" disabled>💬 Chat</button>`;

      return `
        <tr class="${isChecked ? 'is-selected' : ''}">
          <td style="text-align:center;"><input type="checkbox" class="guest-cb row-select-cb" data-token="${escapeHtml(token)}" data-vidx="${i}" ${isChecked ? 'checked' : ''} aria-label="Select ${escapeHtml(g.name)}"></td>
          <td style="color:#7f677d;font-size:12.5px;">${rowNum}</td>
          <td>
            <strong>${escapeHtml(g.name)}</strong>
            <div>${evBadges}${remBadge}</div>
            ${g.message ? `<div style="font-size:12px;color:#6d546b;font-style:italic;margin-top:2px;">💬 "${escapeHtml(g.message)}"</div>` : ''}
          </td>
          <td>${phoneHtml}</td>
          <td>${g.gentsAllocated || 0}M / ${g.ladiesAllocated || 0}L</td>
          <td>${waSentBadge}</td>
          <td><span class="tag-status ${rsvpClass}">${rsvpText}</span></td>
          <td>${confirmedTxt}</td>
          <td>${attendedBtn}</td>
          <td>
            <div class="action-icons">
              ${waDirectBtn}
              <button type="button" class="btn-mini" data-invite-guest="${escapeHtml(token)}" ${!hasWa ? 'disabled' : ''}>📲 Invite</button>
              <button type="button" class="btn-mini" data-remind-guest="${escapeHtml(token)}" ${!hasWa || isDeclined ? 'disabled' : ''}>☀️ Remind</button>
              ${thankBtn}
              <button type="button" class="btn-mini" data-edit-guest="${escapeHtml(token)}">✏️ Edit</button>
              <button type="button" class="btn-mini" data-copy-link="${escapeHtml(inviteUrl)}">🔗 Copy</button>
              <a href="${escapeHtml(inviteUrl)}" target="_blank" class="btn-mini">↗</a>
              <button type="button" class="btn-mini btn-mini-del" data-delete-guest="${escapeHtml(token)}">✕</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
    updateSelectionUi();
  }

  async function loadDirectory(manualRefresh = false) {
    if (btnRefreshDir && manualRefresh) {
      btnRefreshDir.disabled = true;
      btnRefreshDir.textContent = 'Refreshing...';
    }
    if (!allGuests.length) {
      try {
        const cached = JSON.parse(localStorage.getItem('wedding_guests_cache') || 'null');
        if (cached && Array.isArray(cached.guests) && cached.guests.length) applyDirectoryData(cached);
      } catch (_) {}
    }
    try {
      const data = await fetchGuests();
      try { localStorage.setItem('wedding_guests_cache', JSON.stringify(data)); } catch (_) {}
      applyDirectoryData(data);
      if (manualRefresh) showToast(`✓ Refreshed (${data.guests?.length || 0} guests)`);
    } catch (err) {
      if (!allGuests.length) {
        setSheetBadge('Connection Needed', 'warn');
        tbody.innerHTML = `<tr><td colspan="10" style="text-align:center;padding:28px 16px;color:#9c2727;">Could not load guest list: ${escapeHtml(err.message)}</td></tr>`;
      } else {
        setSheetBadge('⚠️ Cached Data', 'warn');
      }
    } finally {
      if (btnRefreshDir) {
        btnRefreshDir.disabled = false;
        btnRefreshDir.textContent = '🔄 Refresh';
      }
    }
  }

  if (btnRefreshDir) btnRefreshDir.addEventListener('click', () => loadDirectory(true));

  async function createOrUpdateGuest(payload, isEdit) {
    if (isEdit) {
      if (isLocalServer()) {
        return await hostRequest('edit-guest', { method: 'POST', body: JSON.stringify({ ...payload, siteUrl: getSiteBaseUrl() }) });
      }
      return await hostRequest('edit-guest', { method: 'POST', body: JSON.stringify({ ...payload, siteUrl: getSiteBaseUrl() }) });
    }
    return await hostRequest('guests', { method: 'POST', body: JSON.stringify({ ...payload, siteUrl: getSiteBaseUrl() }) });
  }

  if (form) {
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const name = (nameInp?.value || '').trim();
      const phones = parsePhonesClient(phoneInp?.value || '');
      const gents = parseInt(gentsInp?.value || '0', 10);
      const ladies = parseInt(ladiesInp?.value || '0', 10);
      const events = buildEventsFromForm(gents, ladies);
      const remarks = (remarksInp?.value || '').trim();

      if (!name || !phones.length) {
        showAlert(alertBox, 'Please enter Guest Name and at least one valid WhatsApp Number.', 'error');
        return;
      }
      if (gents + ladies < 1) {
        showAlert(alertBox, 'Invite at least 1 guest (Gents or Ladies).', 'error');
        return;
      }

      const formattedPhones = phones.join(', ');
      const wasEditing = editingToken;
      btnSubmit.disabled = true;
      btnSubmit.textContent = wasEditing ? 'Saving Changes...' : 'Saving & Sending WhatsApp...';
      showAlert(alertBox, '');

      try {
        const res = await createOrUpdateGuest(
          wasEditing
            ? { token: wasEditing, name, phone: formattedPhones, gents, ladies, events, remarks }
            : { name, phone: formattedPhones, gents, ladies, events, remarks },
          Boolean(wasEditing)
        );
        await loadDirectory();
        const savedToken = wasEditing || res.guest?.token || res.token || '';
        const inviteLink = savedToken ? getCleanInviteUrl(savedToken) : (res.url || '');
        if (wasEditing) {
          showAlert(alertBox, `✓ Updated "${name}".`, 'success');
          showToast(`✓ Updated ${name}`);
        } else {
          const waStatus = res.status || 'Sent';
          showAlert(
            alertBox,
            waStatus === 'Failed'
              ? `Saved "${name}", but WhatsApp delivery failed (${res.waResult?.error || 'check gateway'}).`
              : `✓ Saved "${name}" & sent WhatsApp invitation to ${phones.length} number(s)!`,
            waStatus === 'Failed' ? 'error' : 'success'
          );
          if (waStatus !== 'Failed') bumpDailySentCount(phones.length);
          showToast(`✓ Invitation saved for ${name}`);
        }
        setCreateMode();
        if (inviteLink && resBox && resUrl && resPreview) {
          resUrl.value = inviteLink;
          resPreview.href = inviteLink;
          resBox.classList.add('show');
        }
      } catch (err) {
        showAlert(alertBox, err.message || 'Could not save guest.', 'error');
        btnSubmit.disabled = false;
        btnSubmit.textContent = wasEditing ? '💾 Save Updated Guest' : 'Save & Send WhatsApp Invite';
      }
    });
  }

  if (btnCopy) {
    btnCopy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(resUrl.value);
        showToast('✓ Copied link');
      } catch (_) {
        prompt('Personalized Invitation Link:', resUrl.value);
      }
    });
  }

  function isGatewayBlockedError(err) {
    const msg = String(err?.message || '').toLowerCase();
    return err?.status === 409 || err?.code === 'GATEWAY_BLOCKED' || msg.includes('timelock') || msg.includes('restrict') || msg.includes('blocked') || msg.includes('disconnect');
  }

  async function runPacedWaBatch(guestsList, modeLabel, sendOneFn) {
    if (batchRunning || !guestsList.length) return;
    batchRunning = true;
    stopBatchRequested = false;
    if (btnStopBatch) {
      btnStopBatch.style.display = 'inline-flex';
      btnStopBatch.disabled = false;
      btnStopBatch.textContent = '⏹ Stop Batch';
    }
    updateSelectionUi();

    let sent = 0, failed = 0;
    try {
      for (let i = 0; i < guestsList.length; i++) {
        if (stopBatchRequested) {
          showAlert(actionStatus, `⏹ Stopped ${modeLabel} batch after sending ${sent} of ${guestsList.length}.`, 'error');
          break;
        }
        const g = guestsList[i];
        showAlert(actionStatus, `${modeLabel}: Sending ${i + 1} of ${guestsList.length} (${g.name})... Keep this page open.`);
        try {
          const r = await sendOneFn(g);
          sent++;
          bumpDailySentCount(r?.sentCount || parsePhonesClient(g.phone).length || 1);
        } catch (err) {
          failed++;
          if (isGatewayBlockedError(err)) {
            showAlert(actionStatus, `⛔ Stopped automatically to protect WhatsApp: ${err.message}`, 'error');
            checkGateway();
            break;
          }
        }
        if (i < guestsList.length - 1 && !stopBatchRequested) {
          const needCooldown = (sent > 0 && sent % BATCH_COOLDOWN_EVERY === 0);
          const waitMs = needCooldown
            ? BATCH_COOLDOWN_MS
            : (BATCH_DELAY_MIN_MS + Math.floor(Math.random() * (BATCH_DELAY_MAX_MS - BATCH_DELAY_MIN_MS)));
          showAlert(
            actionStatus,
            needCooldown
              ? `Sent ${sent}/${guestsList.length}. Anti-ban 5-min cooldown active...`
              : `Sent ${sent}/${guestsList.length}. Waiting ${Math.round(waitMs / 1000)}s human-like interval...`
          );
          await sleep(waitMs);
        }
      }
      if (!stopBatchRequested) {
        showAlert(actionStatus, `✓ ${modeLabel} finished: ${sent} sent, ${failed} failed.`);
      }
    } finally {
      batchRunning = false;
      if (btnStopBatch) btnStopBatch.style.display = 'none';
      await loadDirectory();
      updateSelectionUi();
    }
  }

  if (btnStopBatch) {
    btnStopBatch.addEventListener('click', () => {
      stopBatchRequested = true;
      btnStopBatch.disabled = true;
      btnStopBatch.textContent = 'Stopping...';
    });
  }

  if (btnResendPending) {
    btnResendPending.addEventListener('click', async () => {
      const pool = getPendingPool();
      const start = Math.max(1, parseInt(batchStartInp?.value || '1', 10) || 1);
      const end = Math.max(start, parseInt(batchEndInp?.value || '30', 10) || 30);
      const slice = pool.slice(start - 1, end);
      if (!slice.length) {
        showToast('No pending guests with WhatsApp numbers in that row range.');
        return;
      }
      const warmup = isWarmupMode();
      await runPacedWaBatch(slice, warmup ? 'Warmup Save-the-Date' : 'Invitations', async g => {
        const res = await hostRequest('send-invite', {
          method: 'POST',
          body: JSON.stringify({
            token: g.token || g.id,
            name: g.name,
            phone: g.phone,
            gents: g.gentsAllocated,
            ladies: g.ladiesAllocated,
            events: g.events || '',
            remarks: g.remarks || '',
            warmup,
            siteUrl: getSiteBaseUrl()
          })
        });
        g.inviteSent = true;
        return res;
      });
    });
  }

  if (floatSendRsvp) {
    floatSendRsvp.addEventListener('click', async () => {
      const targets = allGuests.filter(g => selectedTokens.has(g.token || g.id) && parsePhonesClient(g.phone).length > 0);
      if (!targets.length) return;
      const warmup = isWarmupMode();
      await runPacedWaBatch(targets, warmup ? 'Selected Warmup' : 'Selected Invites', async g => {
        return await hostRequest('send-invite', {
          method: 'POST',
          body: JSON.stringify({
            token: g.token || g.id,
            name: g.name,
            phone: g.phone,
            gents: g.gentsAllocated,
            ladies: g.ladiesAllocated,
            events: g.events || '',
            remarks: g.remarks || '',
            warmup,
            siteUrl: getSiteBaseUrl()
          })
        });
      });
    });
  }

  if (floatSendReminder) {
    floatSendReminder.addEventListener('click', async () => {
      const targets = allGuests.filter(g =>
        selectedTokens.has(g.token || g.id) &&
        parsePhonesClient(g.phone).length > 0 &&
        g.rsvpStatus !== 'No'
      );
      if (!targets.length) return;
      const note = (schedNoteInp?.value || '').trim();
      await runPacedWaBatch(targets, 'Selected Reminders', async g => {
        return await hostRequest('remind-guest', {
          method: 'POST',
          body: JSON.stringify({
            token: g.token || g.id,
            name: g.name,
            phone: g.phone,
            gents: g.gentsAllocated,
            ladies: g.ladiesAllocated,
            events: g.events || '',
            remarks: g.remarks || '',
            rsvpStatus: g.rsvpStatus,
            customNote: note,
            siteUrl: getSiteBaseUrl()
          })
        });
      });
    });
  }

  if (btnSendReminders) {
    btnSendReminders.addEventListener('click', async () => {
      const targets = allGuests.filter(g => (g.rsvpStatus === 'Yes' || String(g.rsvpStatus).includes('قبول')) && parsePhonesClient(g.phone).length > 0);
      if (!targets.length) {
        showToast('No confirmed attending guests with WhatsApp numbers yet.');
        return;
      }
      const note = (schedNoteInp?.value || '').trim();
      await runPacedWaBatch(targets, 'Attending Reminders', async g => {
        return await hostRequest('remind-guest', {
          method: 'POST',
          body: JSON.stringify({
            token: g.token || g.id,
            name: g.name,
            phone: g.phone,
            gents: g.gentsAllocated,
            ladies: g.ladiesAllocated,
            events: g.events || '',
            remarks: g.remarks || '',
            rsvpStatus: g.rsvpStatus,
            customNote: note,
            siteUrl: getSiteBaseUrl()
          })
        });
      });
    });
  }

  if (btnSendThankYous) {
    btnSendThankYous.addEventListener('click', async () => {
      const targets = allGuests.filter(g => !g.postWeddingThankYouSent && parsePhonesClient(g.phone).length > 0 && (g.attended || g.rsvpStatus === 'Yes'));
      if (!targets.length) {
        showToast('No eligible guests for post-wedding thank-you.');
        return;
      }
      await runPacedWaBatch(targets, 'Post-Wedding Thank-Yous', async g => {
        return await hostRequest('thank-guest', {
          method: 'POST',
          body: JSON.stringify({ token: g.token || g.id, name: g.name, phone: g.phone })
        });
      });
    });
  }

  // Row Actions & Shift-Click Selection
  if (tbody) {
    tbody.addEventListener('click', async event => {
      const cb = event.target.closest('.row-select-cb');
      if (cb) {
        const tok = cb.dataset.token;
        const vidx = parseInt(cb.dataset.vidx || '-1', 10);
        if (event.shiftKey && lastCheckedVisibleIdx !== null && vidx >= 0) {
          const visible = getFilteredGuests();
          const [lo, hi] = lastCheckedVisibleIdx <= vidx ? [lastCheckedVisibleIdx, vidx] : [vidx, lastCheckedVisibleIdx];
          for (let k = lo; k <= hi; k++) {
            const t = visible[k] && (visible[k].token || visible[k].id);
            if (t) {
              if (cb.checked) selectedTokens.add(t);
              else selectedTokens.delete(t);
            }
          }
          lastCheckedVisibleIdx = vidx;
          renderTable(visible);
        } else {
          if (cb.checked) selectedTokens.add(tok);
          else selectedTokens.delete(tok);
          lastCheckedVisibleIdx = vidx >= 0 ? vidx : null;
          cb.closest('tr')?.classList.toggle('is-selected', cb.checked);
          updateSelectionUi();
        }
        return;
      }

      const inviteBtn = event.target.closest('[data-invite-guest]');
      if (inviteBtn) {
        const tok = inviteBtn.dataset.inviteGuest;
        const g = allGuests.find(x => (x.token || x.id) === tok);
        if (!g) return;
        inviteBtn.disabled = true;
        try {
          const warmup = isWarmupMode();
          const res = await hostRequest('send-invite', {
            method: 'POST',
            body: JSON.stringify({
              token: tok,
              name: g.name,
              phone: g.phone,
              gents: g.gentsAllocated,
              ladies: g.ladiesAllocated,
              events: g.events || '',
              remarks: g.remarks || '',
              warmup,
              siteUrl: getSiteBaseUrl()
            })
          });
          bumpDailySentCount(res.sentCount || 1);
          showToast(`✓ Sent invite to ${g.name} (${res.sentCount} number(s))`);
          await loadDirectory();
        } catch (err) {
          showToast(err.message, 4500);
          inviteBtn.disabled = false;
        }
        return;
      }

      const remindBtn = event.target.closest('[data-remind-guest]');
      if (remindBtn) {
        const tok = remindBtn.dataset.remindGuest;
        const g = allGuests.find(x => (x.token || x.id) === tok);
        if (!g) return;
        remindBtn.disabled = true;
        try {
          const res = await hostRequest('remind-guest', {
            method: 'POST',
            body: JSON.stringify({
              token: tok,
              name: g.name,
              phone: g.phone,
              gents: g.gentsAllocated,
              ladies: g.ladiesAllocated,
              events: g.events || '',
              remarks: g.remarks || '',
              rsvpStatus: g.rsvpStatus,
              customNote: (schedNoteInp?.value || '').trim(),
              siteUrl: getSiteBaseUrl()
            })
          });
          bumpDailySentCount(res.sentCount || 1);
          showToast(`✓ Reminder sent to ${g.name}`);
        } catch (err) {
          showToast(err.message, 4500);
        } finally {
          remindBtn.disabled = false;
        }
        return;
      }

      const thankBtn = event.target.closest('[data-thank-guest]');
      if (thankBtn) {
        const tok = thankBtn.dataset.thankGuest;
        const g = allGuests.find(x => (x.token || x.id) === tok);
        if (!g) return;
        thankBtn.disabled = true;
        try {
          const res = await hostRequest('thank-guest', {
            method: 'POST',
            body: JSON.stringify({ token: tok, name: g.name, phone: g.phone })
          });
          bumpDailySentCount(res.sentCount || 1);
          showToast(`✓ Thank-you sent to ${g.name}`);
          await loadDirectory();
        } catch (err) {
          showToast(err.message, 4500);
          thankBtn.disabled = false;
        }
        return;
      }

      const attendBtn = event.target.closest('[data-toggle-attended]');
      if (attendBtn) {
        const tok = attendBtn.dataset.toggleAttended;
        const g = allGuests.find(x => (x.token || x.id) === tok);
        if (!g) return;
        attendBtn.disabled = true;
        try {
          await createOrUpdateGuest({ token: tok, attended: !g.attended }, true);
          await loadDirectory();
        } catch (err) {
          showToast(err.message, 4000);
          attendBtn.disabled = false;
        }
        return;
      }

      const editBtn = event.target.closest('[data-edit-guest]');
      if (editBtn) {
        const tok = editBtn.dataset.editGuest;
        const g = allGuests.find(x => (x.token || x.id) === tok);
        if (g) setEditMode(g);
        return;
      }

      const copyBtn = event.target.closest('[data-copy-link]');
      if (copyBtn) {
        try {
          await navigator.clipboard.writeText(copyBtn.dataset.copyLink);
          showToast('✓ Copied invite link');
        } catch (_) {
          prompt('Copy link:', copyBtn.dataset.copyLink);
        }
        return;
      }

      const delBtn = event.target.closest('[data-delete-guest]');
      if (delBtn) {
        const tok = delBtn.dataset.deleteGuest;
        if (!confirm('Remove this guest from the directory?')) return;
        delBtn.disabled = true;
        try {
          if (isLocalServer()) {
            await fetch(`/api/guests/${encodeURIComponent(tok)}`, { method: 'DELETE' });
          } else {
            await callSheetApi(getSheetUrl(), { action: 'delete_guest', token: tok });
          }
          selectedTokens.delete(tok);
          await loadDirectory();
          showToast('Guest removed');
        } catch (err) {
          showToast(err.message, 4000);
          delBtn.disabled = false;
        }
      }
    });
  }

  // Schedule Management (Date + Exact HH:MM IST + Targets)
  async function loadSchedule() {
    try {
      const data = isLocalServer()
        ? await fetch('/api/schedule').then(r => r.json())
        : await callSheetApi(getSheetUrl(), { action: 'get_schedule' });
      const s = data.schedule || {};
      if (s.reminder1Date && schedR1Inp) schedR1Inp.value = s.reminder1Date;
      if (s.reminder1Time && schedR1TimeInp) schedR1TimeInp.value = s.reminder1Time;
      if (s.reminder1Target && schedR1TargetSel) schedR1TargetSel.value = s.reminder1Target;
      if (s.reminder2Date && schedR2Inp) schedR2Inp.value = s.reminder2Date;
      if (s.reminder2Time && schedR2TimeInp) schedR2TimeInp.value = s.reminder2Time;
      if (s.reminder2Target && schedR2TargetSel) schedR2TargetSel.value = s.reminder2Target;
      if (s.thankYouDate && schedTyInp) schedTyInp.value = s.thankYouDate;
      if (s.thankYouTime && schedTyTimeInp) schedTyTimeInp.value = s.thankYouTime;
      if (schedThankConfirmedCb) schedThankConfirmedCb.checked = Boolean(s.autoThankConfirmed);
      if (schedNoteInp && s.reminderNote !== undefined) schedNoteInp.value = s.reminderNote;
      if (schedTriggerStatus) {
        schedTriggerStatus.textContent = isLocalServer()
          ? 'Local Node 1-min Auto-Scheduler Active'
          : (s.triggerActive ? 'Google Apps Script 5-min Cloud Trigger Active' : 'Run setup() once in Google Apps Script to activate 5-min cloud trigger');
      }
    } catch (_) {}
  }

  if (btnToggleSchedule && scheduleCard) {
    btnToggleSchedule.addEventListener('click', () => {
      scheduleCard.classList.toggle('show');
      if (scheduleCard.classList.contains('show')) loadSchedule();
    });
  }
  if (btnCloseSched && scheduleCard) {
    btnCloseSched.addEventListener('click', () => scheduleCard.classList.remove('show'));
  }

  if (btnSaveSched) {
    btnSaveSched.addEventListener('click', async () => {
      const payload = {
        action: 'save_schedule',
        reminder1Date: schedR1Inp?.value || '2026-12-29',
        reminder1Time: schedR1TimeInp?.value || '10:30',
        reminder1Target: schedR1TargetSel?.value || 'all',
        reminder2Date: schedR2Inp?.value || '2027-01-10',
        reminder2Time: schedR2TimeInp?.value || '10:30',
        reminder2Target: schedR2TargetSel?.value || 'pending',
        thankYouDate: schedTyInp?.value || '2027-01-18',
        thankYouTime: schedTyTimeInp?.value || '10:00',
        autoThankConfirmed: Boolean(schedThankConfirmedCb?.checked),
        reminderNote: (schedNoteInp?.value || '').trim()
      };
      btnSaveSched.disabled = true;
      btnSaveSched.textContent = 'Saving...';
      try {
        if (isLocalServer()) {
          await fetch('/api/schedule', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });
        }
        await callSheetApi(getSheetUrl(), payload, 'POST').catch(() => callSheetApi(getSheetUrl(), payload, 'GET'));
        showToast('✓ Automated Date & Exact Time Schedule Saved!');
        await loadSchedule();
      } catch (err) {
        showToast(err.message, 4500);
      } finally {
        btnSaveSched.disabled = false;
        btnSaveSched.textContent = '💾 Save Exact Schedule & Enable Auto-Send';
      }
    });
  }

  // Settings Footer
  if (siteUrlInp) siteUrlInp.value = getSiteBaseUrl();
  if (sheetUrlInp) sheetUrlInp.value = getSheetUrl();

  if (btnSaveSiteUrl) {
    btnSaveSiteUrl.addEventListener('click', async () => {
      const url = (siteUrlInp?.value || '').trim().replace(/\/+$/, '');
      if (!url) return;
      localStorage.setItem('wedding_site_url', url);
      try { await callSheetApi(getSheetUrl(), { action: 'set_site_url', url }, 'POST'); } catch (_) {}
      showToast('✓ Invitation URL updated');
      renderTable(getFilteredGuests());
    });
  }
  if (btnSaveSheet) {
    btnSaveSheet.addEventListener('click', () => {
      const url = (sheetUrlInp?.value || '').trim();
      if (!url) return;
      localStorage.setItem('wedding_sheet_url', url);
      showToast('✓ Sheet URL saved — refreshing...');
      loadDirectory(true);
    });
  }

  // Bulk Excel/CSV Importer Mount
  function initBulkImporter() {
    const mountEl = byId('guest-import');
    if (!mountEl || !window.WeddingGuestImport) return;
    window.WeddingGuestImport.mount(mountEl, {
      getGuests: () => allGuests,
      createGuest: async guest => createOrUpdateGuest(guest, false),
      onComplete: () => loadDirectory()
    });
  }

  // Initial Boot
  updateDailyBadge();
  initBulkImporter();
  checkGateway();
  loadDirectory();
  loadSchedule();
})();
