/* Bulk invitations. The spreadsheet is read locally; only approved KBC-DAREES / KBC-RECEPTION guests are submitted. */
(() => {
  'use strict';
  const currentSrc = typeof document !== 'undefined' && document.currentScript ? document.currentScript.src : '';
  const zipReaderUrl = currentSrc ? new URL('vendor/jszip.min.js', currentSrc).href : 'js/vendor/jszip.min.js';

  const fields = {
    sr: ['srno', 'sr', 'sno', 'serial', 'serialno'],
    name: ['name', 'guest', 'guestname', 'familyname', 'guestfamily', 'guestfamilyname'],
    phone: ['phone', 'phonenumber', 'mobile', 'mobilenumber', 'mobileno', 'whatsapp', 'whatsappnumber', 'whatsappphone', 'whatsappphonenumber'],
    event: ['event', 'function', 'functions', 'occasion'],
    gents: ['gents', 'invitedgents', 'gentsinvited', 'gentscount', 'male', 'males', 'men'],
    ladies: ['ladies', 'invitedladies', 'ladiesinvited', 'ladiescount', 'female', 'females', 'women'],
    remarks: ['remarks', 'remark', 'note', 'notes', 'comment', 'comments']
  };

  const maxFileSize = 15 * 1024 * 1024;
  const maxXmlSize = 32 * 1024 * 1024;

  function cleanSinglePhone(value) {
    let raw = String(value ?? '').trim();
    if (!raw) return '';
    raw = raw.replace(/^'(?=\+?\d)/, '');
    if (/^\d+(?:\.\d+)?e[+-]?\d+$/i.test(raw)) {
      const n = Number(raw);
      if (Number.isFinite(n) && n > 0) raw = String(Math.round(n));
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

  function parseWholeCount(val) {
    const raw = String(val ?? '').trim();
    if (!raw) return 0;
    const n = Number(raw);
    if (!Number.isFinite(n) || n < 0) return -1;
    const r = Math.round(n);
    return Math.abs(n - r) < 0.001 ? r : -1;
  }

  function normalizeKbcEvent(rawEvent) {
    const cleaned = String(rawEvent ?? '')
      .trim()
      .toUpperCase()
      .replace(/[*]+/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '');
    if (cleaned === 'KBC-DAREES') return 'KBC-DAREES';
    if (cleaned === 'KBC-RECEPTION') return 'KBC-RECEPTION';
    return '';
  }

  function parseCsv(source) {
    const text = source.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    const firstLine = text.trimStart().split('\n')[0] || '';
    const delimiter = [',', ';', '\t'].sort((a, b) => firstLine.split(b).length - firstLine.split(a).length)[0];
    const rows = [];
    let cells = [], value = '', quoted = false, closedQuote = false, line = 1, rowLine = 1;
    function endCell() { cells.push(value); value = ''; closedQuote = false; }
    function endRow() { endCell(); rows.push({ number: rowLine, cells }); cells = []; rowLine = line + 1; }
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (quoted) {
        if (c === '"' && text[i + 1] === '"') { value += '"'; i++; }
        else if (c === '"') { quoted = false; closedQuote = true; }
        else value += c;
      } else if (c === delimiter) endCell();
      else if (c === '\n') endRow();
      else if (c === '"' && !value && !closedQuote) quoted = true;
      else if (closedQuote && /\s/.test(c)) continue;
      else if (closedQuote || c === '"') throw Error('Check the quotation marks on CSV line ' + line + '.');
      else value += c;
      if (c === '\n') line++;
    }
    if (quoted) throw Error('An opening quote on CSV line ' + rowLine + ' is missing its closing quote.');
    if (cells.length || value.length || closedQuote) endRow();
    return rows;
  }

  let zipReader;
  function loadZipReader() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    if (!zipReader) zipReader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = zipReaderUrl;
      script.onload = () => resolve(window.JSZip);
      script.onerror = () => { zipReader = null; reject(Error('Could not load the Excel reader. Refresh and try again.')); };
      document.head.append(script);
    });
    return zipReader;
  }

  const nodes = (root, tag) => [...root.getElementsByTagNameNS('*', tag)];
  function partPath(parent, target) {
    const path = new URL(target, 'https://workbook.local/' + parent);
    return path.origin === 'https://workbook.local' ? decodeURIComponent(path.pathname.slice(1)) : '';
  }
  async function xml(zip, path) {
    const file = zip.file(path);
    if (!file) throw Error('The workbook is missing a required part. Save it again as an .xlsx file.');
    if (file._data?.uncompressedSize > maxXmlSize) throw Error('This worksheet is too large. Split the guest list into smaller sheets.');
    const content = await file.async('string');
    if (content.length > maxXmlSize || /<!DOCTYPE/i.test(content)) throw Error('Unsupported workbook XML.');
    const doc = new DOMParser().parseFromString(content, 'application/xml');
    if (nodes(doc, 'parsererror').length) throw Error('The workbook contains unreadable XML.');
    return doc;
  }
  function textRuns(element) {
    return nodes(element, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
  }
  async function xlsxSheets(file) {
    const Zip = await loadZipReader();
    const zip = await Zip.loadAsync(await file.arrayBuffer());
    const rootRels = nodes(await xml(zip, '_rels/.rels'), 'Relationship');
    const book = rootRels.find(r => r.getAttribute('Type').endsWith('/officeDocument'));
    if (!book) throw Error('This file is not an Excel workbook.');
    const bookPath = partPath('', book.getAttribute('Target'));
    const slash = bookPath.lastIndexOf('/') + 1;
    const relPath = bookPath.slice(0, slash) + '_rels/' + bookPath.slice(slash) + '.rels';
    const rels = nodes(await xml(zip, relPath), 'Relationship').filter(r => r.getAttribute('TargetMode') !== 'External');
    const sharedRel = rels.find(r => r.getAttribute('Type').endsWith('/sharedStrings'));
    const strings = sharedRel ? nodes(await xml(zip, partPath(bookPath, sharedRel.getAttribute('Target'))), 'si').map(textRuns) : [];
    const sheets = nodes(await xml(zip, bookPath), 'sheet');
    return sheets.flatMap(sheet => {
      const id = [...sheet.attributes].find(a => a.localName === 'id')?.value;
      const rel = rels.find(r => r.getAttribute('Id') === id && r.getAttribute('Type').endsWith('/worksheet'));
      if (!rel) return [];
      return [{ name: sheet.getAttribute('name'), rows: async () => {
        const doc = await xml(zip, partPath(bookPath, rel.getAttribute('Target')));
        return nodes(doc, 'row').map((row, i) => {
          const cells = [];
          for (const cell of nodes(row, 'c')) {
            const ref = cell.getAttribute('r')?.match(/^([A-Z]+)\d+$/);
            const column = ref ? [...ref[1]].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1 : cells.length;
            if (column < 0 || column > 16383) throw Error('Invalid column reference in workbook.');
            const t = cell.getAttribute('t');
            const v = nodes(cell, 'v')[0]?.textContent || '';
            cells[column] = t === 's' ? strings[Number(v)] || '' : t === 'inlineStr' ? textRuns(cell) : v;
          }
          return { number: Number(row.getAttribute('r')) || i + 1, cells };
        });
      }}];
    });
  }

  function detectColumns(cells) {
    const columns = {};
    (cells || []).forEach((value, i) => {
      const key = String(value ?? '').toLowerCase().replace(/[^a-z]/g, '');
      const match = Object.keys(fields).find(f => fields[f].includes(key));
      if (!match) return;
      if (!(match in columns)) columns[match] = i;
    });
    return columns;
  }

  function findHeaderRow(nonemptyRows) {
    const limit = Math.min(25, nonemptyRows.length);
    for (let i = 0; i < limit; i++) {
      const cols = detectColumns(nonemptyRows[i].cells);
      if ('name' in cols && 'phone' in cols && 'gents' in cols && 'ladies' in cols) {
        return { headerIdx: i, columns: cols };
      }
    }
    return null;
  }

  function prepare(rows, guests) {
    const nonempty = rows.filter(row => (row.cells || []).some(value => String(value ?? '').trim()));
    if (!nonempty.length) throw Error('The sheet is empty.');

    const detected = findHeaderRow(nonempty);
    if (!detected) {
      throw Error('Missing required columns (Name, Mobile/Phone, Male/Gents, Female/Ladies). Check your sheet headers.');
    }

    const { headerIdx, columns } = detected;
    const data = nonempty.slice(headerIdx + 1);
    const hasEventCol = 'event' in columns;
    const hasRemarksCol = 'remarks' in columns;
    const hasSrCol = 'sr' in columns;

    const knownPhones = new Set();
    (guests || []).forEach(g => {
      for (const p of parsePhones(g.phone)) knownPhones.add(p);
    });
    const seenPhones = new Set();

    // If multi-event format (has EVENT column), group rows into guest blocks
    if (hasEventCol) {
      const blocks = [];
      let current = null;
      for (const row of data) {
        const c = row.cells || [];
        const nameVal = String(c[columns.name] ?? '').trim();
        const srVal = hasSrCol ? String(c[columns.sr] ?? '').trim() : '';
        if (nameVal || srVal) {
          current = { number: row.number, name: nameVal, rows: [row] };
          blocks.push(current);
        } else if (current) {
          current.rows.push(row);
        }
      }

      const items = [];
      for (const block of blocks) {
        if (!block.name) continue;
        const phoneList = [];
        const eventsMap = new Map();
        const remarksList = [];
        const rawPhonesFound = [];
        let hasAnyMatchedKbc = false;

        for (const r of block.rows) {
          const c = r.cells || [];
          const rawP = String(c[columns.phone] ?? '').trim();
          if (rawP) rawPhonesFound.push(rawP);
          for (const p of parsePhones(rawP)) {
            if (!phoneList.includes(p)) phoneList.push(p);
          }

          const kbcName = normalizeKbcEvent(c[columns.event]);
          if (!kbcName) continue;

          const m = Math.max(0, parseWholeCount(c[columns.gents]));
          const f = Math.max(0, parseWholeCount(c[columns.ladies]));
          if (m + f < 1) continue;

          hasAnyMatchedKbc = true;
          const prev = eventsMap.get(kbcName);
          if (!prev || (m + f) > (prev.gents + prev.ladies)) {
            eventsMap.set(kbcName, { name: kbcName, gents: Math.min(25, m), ladies: Math.min(25, f) });
          }

          if (hasRemarksCol) {
            const rem = String(c[columns.remarks] ?? '').trim();
            if (rem && !remarksList.includes(rem)) remarksList.push(rem);
          }
        }

        if (!hasAnyMatchedKbc) {
          continue; // Only KBC-DAREES and KBC-RECEPTION guests with Male+Female > 0 are imported
        }

        // Fallback: if guest had a remark on row 1 (e.g. ALL) and none on KBC row, include row 1 remark
        if (!remarksList.length && hasRemarksCol) {
          const topRem = String((block.rows[0].cells || [])[columns.remarks] ?? '').trim();
          if (topRem && topRem.toUpperCase() !== 'FORMALITY') remarksList.push(topRem);
        }

        const eventsArr = [...eventsMap.values()];
        const maxG = Math.min(25, Math.max(0, ...eventsArr.map(e => e.gents)));
        const maxL = Math.min(25, Math.max(0, ...eventsArr.map(e => e.ladies)));
        const remarksStr = remarksList.join(', ');
        const phoneStr = phoneList.join(', ');

        let reason = '';
        if (block.name.length > 100) reason = 'Name exceeds 100 chars.';
        else if (!phoneList.length) reason = rawPhonesFound.length ? `Invalid phone (${rawPhonesFound.join('/')})` : 'No valid WhatsApp number.';
        else if (maxG + maxL < 1) reason = 'At least 1 Gent or Lady required.';
        else if (phoneList.some(p => knownPhones.has(p))) reason = 'Already in directory.';
        else if (phoneList.some(p => seenPhones.has(p))) reason = 'Duplicate phone in sheet.';

        if (!reason) {
          phoneList.forEach(p => seenPhones.add(p));
        }

        const eventsLabel = eventsArr.map(e => `${e.name} (${e.gents}M/${e.ladies}L)`).join(' · ');
        items.push({
          number: block.number,
          guest: {
            name: block.name,
            phone: phoneStr,
            gents: maxG,
            ladies: maxL,
            events: eventsArr,
            remarks: remarksStr
          },
          displayPhone: phoneStr || rawPhonesFound.join(', ') || '—',
          displayEvents: eventsLabel,
          displayRemarks: remarksStr || '—',
          ready: !reason,
          status: reason || 'Ready'
        });
      }
      return items;
    }

    // Standard flat 4-column (or 4+ col) CSV/XLSX import
    return data.map(({ number, cells }) => {
      const value = f => (f in columns) ? String(cells[columns[f]] ?? '').trim() : '';
      const phones = parsePhones(value('phone'));
      const gents = parseWholeCount(value('gents'));
      const ladies = parseWholeCount(value('ladies'));
      const remarks = value('remarks');
      const guest = {
        name: value('name'),
        phone: phones.join(', '),
        gents,
        ladies,
        events: '',
        remarks
      };
      let reason = '';
      if (!guest.name || guest.name.length > 100) reason = 'Enter a name of 1–100 characters.';
      else if (!phones.length) reason = 'Check the WhatsApp number and country code.';
      else if (gents < 0 || gents > 25 || ladies < 0 || ladies > 25) reason = 'Gents and ladies must each be 0–25.';
      else if (gents + ladies < 1) reason = 'At least 1 guest (Gents or Ladies) is required.';
      else if (phones.some(p => knownPhones.has(p))) reason = 'Already in the guest directory.';
      else if (phones.some(p => seenPhones.has(p))) reason = 'Repeated number in this file.';
      if (!reason) phones.forEach(p => seenPhones.add(p));

      return {
        number,
        guest,
        displayPhone: guest.phone || value('phone'),
        displayEvents: 'Wedding Invitation',
        displayRemarks: remarks || '—',
        ready: !reason,
        status: reason || 'Ready'
      };
    });
  }

  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }

  function isGatewayBlockedMsg(msg) {
    const lower = String(msg || '').toLowerCase();
    return lower.includes('timelock') || lower.includes('restrict') || lower.includes('blocked') || lower.includes('disconnect') || lower.includes('409');
  }

  function mount(container, { getGuests, createGuest, onComplete }) {
    container.classList.add('box-card');
    const title = el('h2', 'Import Guest List (Excel / CSV)');
    const hint = el('p', 'Supports both simple 4-column sheets and multi-event sheets (automatically filters ONLY KBC-DAREES & KBC-RECEPTION, groups multi-number guests, includes Remarks, and ignores Child counts).');
    hint.style.cssText = 'font-size:14.5px;color:#6e566c;margin-bottom:10px';
    const file = el('input'); file.type = 'file'; file.accept = '.xlsx,.csv'; file.setAttribute('aria-label', 'Guest spreadsheet');
    const template = el('a', 'Download CSV template', 'btn btn-sm');
    template.download = 'guest-import-template.csv';
    template.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent('\uFEFFName,Phone,Gents,Ladies,Remarks\r\n');
    const sheetLabel = el('label', 'Worksheet ');
    const sheet = el('select');
    sheetLabel.append(sheet); sheetLabel.hidden = true;

    const modeWrap = el('div');
    modeWrap.style.cssText = 'display:flex;flex-wrap:wrap;gap:14px;align-items:center;margin:8px 0;padding:10px 12px;background:#fffaf4;border:1px solid #e2d4c5;border-radius:10px;font-size:14px;';
    const modeLabel = el('label');
    modeLabel.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:0;text-transform:none;font-family:inherit;font-size:14px;color:#2b1828;cursor:pointer;';
    const importOnlyCb = el('input'); importOnlyCb.type = 'checkbox'; importOnlyCb.checked = true;
    modeLabel.append(importOnlyCb, document.createTextNode('Save to Directory ONLY (No immediate WhatsApp — recommended so you can send safely in 30/day batches)'));
    const warmupLabel = el('label');
    warmupLabel.style.cssText = 'display:inline-flex;align-items:center;gap:6px;margin:0;text-transform:none;font-family:inherit;font-size:14px;color:#2b1828;cursor:pointer;';
    const warmupCb = el('input'); warmupCb.type = 'checkbox'; warmupCb.checked = true;
    warmupLabel.append(warmupCb, document.createTextNode('If sending WA now: Warmup Save-the-Date (human text, no link)'));
    modeWrap.append(modeLabel, warmupLabel);

    const summary = el('p'); summary.setAttribute('role', 'status'); summary.style.margin = '8px 0';
    const wrap = el('div'); wrap.style.cssText = 'overflow:auto;max-height:20rem';
    const actionRow = el('div'); actionRow.style.cssText = 'display:flex;gap:10px;flex-wrap:wrap;margin-top:10px';
    const send = el('button', 'Import Guests', 'btn btn-send-wa'); send.type = 'button'; send.hidden = true; send.style.display = 'none';
    const stopBtn = el('button', '⏹ Stop Import', 'btn btn-cancel-edit'); stopBtn.type = 'button'; stopBtn.hidden = true; stopBtn.style.display = 'none';
    actionRow.append(send, stopBtn);

    const controls = el('div'); controls.style.cssText = 'display:flex;align-items:center;flex-wrap:wrap;gap:.75rem;margin:.75rem 0';
    controls.append(file, template, sheetLabel);
    container.replaceChildren(title, hint, controls, modeWrap, summary, wrap, actionRow);

    let sheets = [], items = [], busy = false, change = 0, stopRequested = false;
    function showBtn(b, show) { b.hidden = !show; b.style.display = show ? '' : 'none'; }

    function render() {
      const table = el('table'), head = el('thead'), row = el('tr'), body = el('tbody');
      for (const label of ['Row', 'Name', 'WhatsApp Numbers', 'Functions (No Child)', 'G/L Max', 'Remarks', 'Status']) {
        row.append(el('th', label));
      }
      head.append(row);
      for (const item of items.slice(0, 400)) {
        const tr = el('tr');
        for (const text of [
          item.number,
          item.guest.name,
          item.displayPhone,
          item.displayEvents,
          `${item.guest.gents}M / ${item.guest.ladies}L`,
          item.displayRemarks
        ]) tr.append(el('td', text));
        item.statusCell = el('td', item.status);
        item.statusCell.style.color = item.ready ? '#1e7039' : '#8a6414';
        tr.append(item.statusCell);
        body.append(tr);
      }
      if (items.length > 400) {
        const tr = el('tr');
        const td = el('td', `... plus ${items.length - 400} more guests ready to process (preview capped at 400 rows for browser speed).`);
        td.colSpan = 7;
        td.style.cssText = 'text-align:center;color:#6d546b;font-style:italic';
        tr.append(td);
        body.append(tr);
      }
      table.append(head, body);
      wrap.replaceChildren(table);
    }

    function updateSendLabel(readyCount) {
      const saveOnly = importOnlyCb.checked;
      send.textContent = saveOnly
        ? `Import ${readyCount} Guest${readyCount === 1 ? '' : 's'} to Directory (No WA Yet)`
        : `Import & Send ${readyCount} WA Invite${readyCount === 1 ? '' : 's'} (Anti-Ban Paced)`;
    }

    importOnlyCb.addEventListener('change', () => {
      warmupCb.disabled = importOnlyCb.checked;
      const readyCount = items.filter(i => i.ready).length;
      if (readyCount) updateSendLabel(readyCount);
    });
    warmupCb.disabled = importOnlyCb.checked;

    async function load(reset) {
      if (busy) return;
      const request = ++change;
      items = []; wrap.replaceChildren(); showBtn(send, false); showBtn(stopBtn, false);
      summary.textContent = 'Reading guest list…';
      try {
        if (reset) {
          sheets = []; sheetLabel.hidden = true; sheet.replaceChildren();
          const upload = file.files[0];
          if (!upload) { summary.textContent = ''; return; }
          if (upload.size > maxFileSize) throw Error('Choose a guest list smaller than 15 MB.');
          let choices;
          if (/\.xlsx$/i.test(upload.name)) choices = await xlsxSheets(upload);
          else if (/\.csv$/i.test(upload.name)) choices = [{ name: 'CSV', rows: async () => parseCsv(await upload.text()) }];
          else throw Error('Choose an .xlsx workbook or a .csv file.');
          if (request !== change) return;
          if (!choices.length) throw Error('This workbook has no worksheets.');
          sheets = choices;
          sheets.forEach((s, i) => {
            const option = el('option', s.name);
            option.value = i;
            sheet.append(option);
          });
          // Prefer INVITEES sheet by default if present
          const invIdx = sheets.findIndex(s => /invitee/i.test(s.name));
          if (invIdx >= 0) sheet.value = String(invIdx);
          sheetLabel.hidden = sheets.length < 2;
        }
        const [rows, guests] = await Promise.all([sheets[Number(sheet.value)].rows(), getGuests()]);
        if (request !== change) return;
        items = prepare(rows, guests);
        render();
        const count = items.filter(i => i.ready).length;
        const multiPhoneCount = items.filter(i => i.ready && parsePhones(i.guest.phone).length > 1).length;
        summary.textContent = `${count} KBC-DAREES / KBC-RECEPTION guest(s) ready (${multiPhoneCount} with multiple numbers) · ${items.length - count} skipped. Child counts excluded.`;
        updateSendLabel(count);
        showBtn(send, count > 0);
      } catch (e) {
        if (request === change) summary.textContent = e.message;
      }
    }

    file.addEventListener('change', () => load(true));
    sheet.addEventListener('change', () => load(false));
    stopBtn.addEventListener('click', () => {
      stopRequested = true;
      stopBtn.disabled = true;
      stopBtn.textContent = 'Stopping...';
    });

    send.addEventListener('click', async () => {
      if (busy) return;
      busy = true;
      stopRequested = false;
      file.disabled = sheet.disabled = send.disabled = importOnlyCb.disabled = warmupCb.disabled = true;
      showBtn(stopBtn, true);
      stopBtn.disabled = false;
      stopBtn.textContent = '⏹ Stop Import';

      const saveOnly = importOnlyCb.checked;
      const warmup = !saveOnly && warmupCb.checked;
      const ready = items.filter(i => i.ready);
      let completed = 0, failed = 0, skipped = 0, sentSincePause = 0;
      const sleep = ms => new Promise(r => setTimeout(r, ms));

      try {
        const existingPhones = new Set();
        (await getGuests()).forEach(g => parsePhones(g.phone).forEach(p => existingPhones.add(p)));

        for (let idx = 0; idx < ready.length; idx++) {
          if (stopRequested) {
            summary.textContent = `Import stopped after ${completed} guests.`;
            break;
          }
          const item = ready[idx];
          const itemPhones = parsePhones(item.guest.phone);
          if (itemPhones.some(p => existingPhones.has(p))) {
            if (item.statusCell) item.statusCell.textContent = 'Already in directory';
            skipped++;
            continue;
          }

          summary.textContent = saveOnly
            ? `Saving guest ${idx + 1} of ${ready.length} to directory (${item.guest.name})…`
            : `Sending WA ${idx + 1} of ${ready.length} (${item.guest.name})… Anti-ban pacing active.`;

          try {
            const payload = {
              ...item.guest,
              importOnly: true,
              skipWhatsApp: saveOnly,
              warmup
            };
            const result = await createGuest(payload);
            itemPhones.forEach(p => existingPhones.add(p));
            if (item.statusCell) {
              item.statusCell.textContent = saveOnly ? 'Saved (No WA yet)' : (result?.status || 'Sent');
            }
            completed++;
            if (!saveOnly) sentSincePause++;
          } catch (e) {
            if (item.statusCell) item.statusCell.textContent = e.message || 'Error';
            failed++;
            if (!saveOnly && isGatewayBlockedMsg(e.message)) {
              summary.textContent = `⛔ Stopped automatically to protect WhatsApp: ${e.message}`;
              break;
            }
          }

          if (idx < ready.length - 1 && !stopRequested) {
            if (saveOnly) {
              await sleep(250);
            } else {
              let delayMs = 22000 + Math.floor(Math.random() * 16000);
              if (sentSincePause > 0 && sentSincePause % 15 === 0) {
                delayMs = 180000;
                summary.textContent = `Sent ${completed} of ${ready.length} · Cooling down 3 min to protect WhatsApp…`;
              } else {
                summary.textContent = `Sent ${completed} of ${ready.length} · Waiting ${Math.round(delayMs / 1000)}s anti-ban delay…`;
              }
              await sleep(delayMs);
            }
          }
        }
        showBtn(send, false);
        if (!stopRequested) {
          summary.textContent = `Import finished: ${completed} processed, ${failed} failed, ${items.length - ready.length + skipped} skipped.`;
          file.value = '';
        }
        if (onComplete) await onComplete();
      } catch (e) {
        summary.textContent = e.message || 'Could not refresh the guest directory.';
      } finally {
        busy = false;
        showBtn(stopBtn, false);
        file.disabled = sheet.disabled = send.disabled = importOnlyCb.disabled = false;
        warmupCb.disabled = importOnlyCb.checked;
      }
    });
  }

  if (typeof window !== 'undefined') {
    window.WeddingGuestImport = { mount, prepare, parseCsv, parsePhones, normalizeKbcEvent };
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { prepare, parseCsv, parsePhones, normalizeKbcEvent };
  }
})();
