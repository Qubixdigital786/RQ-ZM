function cleanDisplayName(name) {
  return String(name || '').replace(/[\r\n\t]+/g, ' ').replace(/\*/g, '').trim() || 'Our Honoured Guest';
}

function greeting(name) {
  return `Dear *${cleanDisplayName(name)}*,`;
}

function weddingDetails() {
  return [
    '🗓️ *Date:* Sunday, 17th January 2027 (10 Shaban 1448 H)',
    '🕰️ *Time:* 7:30 PM',
    '📍 *Venue:* SIYS Ground, Opp. T & TV School, Nanpura, Surat'
  ].join('\n');
}

function guestCounts(gents, ladies) {
  return `Gents (مرد): ${gents}\nLadies (بيراو): ${ladies}`;
}

function invitationText(name, gents, ladies, link) {
  return [
    `Dear *${cleanDisplayName(name)}*`,
    '𝑳𝒊𝒌𝒆 𝒃𝒖𝒕𝒕𝒆𝒓𝒇𝒍𝒊𝒆𝒔 𝒔𝒑𝒓𝒆𝒂𝒅𝒊𝒏𝒈 𝒕𝒉𝒆𝒊𝒓 𝒘𝒊𝒏𝒈𝒔 𝒊𝒏𝒕𝒐 𝒂 𝒃𝒆𝒂𝒖𝒕𝒊𝒇𝒖𝒍 𝒏𝒆𝒘 𝒃𝒆𝒈𝒊𝒏𝒏𝒊𝒏𝒈, 𝒐𝒖𝒓 𝒉𝒆𝒂𝒓𝒕𝒔 𝒇𝒍𝒖𝒕𝒕𝒆𝒓 𝒘𝒊𝒕𝒉 𝒋𝒐𝒚 𝒂𝒔 𝒘𝒆 𝒊𝒏𝒗𝒊𝒕𝒆 𝒚𝒐𝒖 𝒕𝒐 𝒃𝒆 𝒂 𝒑𝒂𝒓𝒕 𝒐𝒇 𝒐𝒖𝒓 𝒔𝒑𝒆𝒄𝒊𝒂𝒍 𝒄𝒆𝒍𝒆𝒃𝒓𝒂𝒕𝒊𝒐𝒏. 🦋',
    '*Dr. Rabab & Quaidjohar · Zainab & Mustafa*',
    weddingDetails(),
    `*Invited guests*\n${guestCounts(gents, ladies)}`,
    `✨ *Open your personal invitation & RSVP:*\n${link}`,
    '*From Mrs. Arwaben & Mulla Mukarrambhai Rangwala & Family*✨',
    'Izan Qubool Kari Aap Zaroor Padharjo. Shukran!',
    '🪻*Kindly confirm your presence on RSVP*🪻'
  ].join('\n\n');
}

function reminderText(name) {
  return [
    greeting(name),
    'Just a gentle reminder for the wedding of *Dr. Rabab & Quaidjohar and Zainab & Mustafa* on *Sunday, 17th January 2027 at 7:30 PM* at *SIYS Ground, Opp. T & TV School, Nanpura, Surat*. ✨',
    'We look forward to celebrating with you. Aap Zaroor Padharjo!'
  ].join('\n\n');
}

function thankYouText(name, attending, gents, ladies) {
  if (attending) {
    const parts = [
      greeting(name),
      'Shukran for confirming your RSVP for the wedding of *Dr. Rabab & Quaidjohar and Zainab & Mustafa*! ✨'
    ];
    if (gents !== undefined && ladies !== undefined) {
      parts.push(`*Confirmed guests*\n${guestCounts(gents, ladies)}`);
    }
    parts.push('We look forward to welcoming you with joy.\n*Dr. Rabab & Quaidjohar and Zainab & Mustafa*');
    return parts.join('\n\n');
  }
  return [
    greeting(name),
    'Shukran for letting us know. We will miss your presence at the wedding of *Dr. Rabab & Quaidjohar and Zainab & Mustafa*.',
    'Please remember us in your duas.\n*Dr. Rabab & Quaidjohar and Zainab & Mustafa*'
  ].join('\n\n');
}

function postWeddingThankYouText(name) {
  return [
    greeting(name),
    'Shukran from the bottom of our hearts for gracing our wedding celebration with your presence and duas. ✨',
    'May Allah grant you barakah and happiness always.',
    'With love & gratitude,\n*Dr. Rabab & Quaidjohar and Zainab & Mustafa*'
  ].join('\n\n');
}

function publicSiteOrigin(value) {
  const match = /^https:\/\/([a-z0-9-]+(?:\.[a-z0-9-]+)+)\/?$/i.exec(String(value || '').trim());
  if (!match || /(?:^|\.)(?:google\.com|googleusercontent\.com|localhost|local)$/i.test(match[1]) || /^\d+(?:\.\d+){3}$/.test(match[1])) return '';
  return 'https://' + match[1].toLowerCase();
}

// Paste into Code.gs in the wedding spreadsheet. See SETUP at the end.
const WEDDING = {
  book: '1YYw743wlpqMC51LZeq349Gia0wmdMmLfJLasjW9QPI8',
  siteUrl: 'https://rq-zm.vercel.app', // Wedding Website URL
  artwork: '1Qa5k7v6zF4w87gLEiD_CVNalq_cDAj9t',
  gateway: 'http://72.60.96.183:2886',
  instance: 'e602dbbd-ac7e-42db-81f5-0a18bd7cb75f',
  tab: 'Wedding RSVPs',
  wishesTab: 'Warm Wishes',
  day: '2027-01-17',
  zone: 'Asia/Kolkata',
  event: 'Sunday, 17 January 2027 · Venue: SIYS Ground, Nanpura, Surat · Time: 7:30 PM'
};

const WISH_COLUMNS = ['Name / Family', 'Dua / Wish', 'Submitted At (IST)', 'Source'];

const COLUMNS = [
  'Family name', 'WhatsApp number', 'Invited gents', 'Invited ladies', 'RSVP',
  'Reply name', 'Attending gents', 'Attending ladies', 'Wishes', 'Last updated (IST)',
  'Invitation message', 'Latest thank-you', 'Morning reminder', 'Private invitation ID', 'Revision', 'Message queue',
  'Attended wedding', 'Post-wedding thank-you'
];

const COL = {
  name: 0, phone: 1, g: 2, l: 3, attending: 4, reply: 5, rg: 6, rl: 7, note: 8, updated: 9,
  sent: 10, thanked: 11, reminded: 12, token: 13, revision: 14, queue: 15,
  attended: 16, postThanked: 17
};

function onOpen() {
  SpreadsheetApp.getUi().createMenu('💍 Wedding')
    .addItem('⚡ Setup / Auto-Create Sheet Template', 'setupWedding')
    .addItem('✉️ Create & Send WhatsApp Invitation', 'showWeddingAdmin_')
    .addItem('☀️ Send Morning Reminders Now (Manual)', 'sendManualMorningReminders_')
    .addItem('💐 Send Post-Wedding Thank-You (Manual)', 'sendManualPostWeddingThankYous_')
    .addItem('🌐 Configure Wedding Website URL', 'setWeddingSiteUrl_')
    .addSeparator()
    .addItem('📥 Export Spreadsheet Backup (.xlsx)', 'showExcelLink_')
    .addToUi();
}

function setupWedding() {
  withLock_(() => {
    const book = SpreadsheetApp.openById(WEDDING.book);
    const tab = book.getSheetByName(WEDDING.tab) || book.insertSheet(WEDDING.tab);
    if (!tab.getLastRow()) {
      tab.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]);
      tab.getRange(1, 1, 1, COLUMNS.length)
        .setBackground('#512b48')
        .setFontColor('#ffffff')
        .setFontWeight('bold')
        .setFontSize(11);
      tab.setFrozenRows(1);
      tab.setColumnWidth(1, 180);
      tab.setColumnWidth(2, 160);
      tab.setColumnWidth(5, 120);
      tab.setColumnWidths(10, 4, 150);
      tab.hideColumns(14, 3);
    } else {
      checkHeaders_(tab);
    }

    if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'processWeddingMessages_')) {
      ScriptApp.newTrigger('processWeddingMessages_').timeBased().everyMinutes(5).create();
    }
  });

  SpreadsheetApp.getUi().alert('✓ Wedding RSVP sheet template configured successfully! 5-minute message processing trigger is active.');
}

function checkHeaders_(tab) {
  if (!tab || JSON.stringify(tab.getRange(1, 1, 1, COLUMNS.length).getValues()[0]) !== JSON.stringify(COLUMNS)) {
    tab.getRange(1, 1, 1, COLUMNS.length).setValues([COLUMNS]);
    tab.getRange(1, 1, 1, COLUMNS.length).setBackground('#512b48').setFontColor('#ffffff').setFontWeight('bold');
    tab.setFrozenRows(1);
  }
  return tab;
}

function tab_() {
  return checkHeaders_(SpreadsheetApp.openById(WEDDING.book).getSheetByName(WEDDING.tab));
}

function wishesTab_() {
  const book = SpreadsheetApp.openById(WEDDING.book);
  let tab = book.getSheetByName(WEDDING.wishesTab);
  if (!tab) tab = book.insertSheet(WEDDING.wishesTab);
  if (!tab.getLastRow() || JSON.stringify(tab.getRange(1, 1, 1, WISH_COLUMNS.length).getValues()[0]) !== JSON.stringify(WISH_COLUMNS)) {
    tab.getRange(1, 1, 1, WISH_COLUMNS.length).setValues([WISH_COLUMNS])
      .setBackground('#512b48').setFontColor('#ffffff').setFontWeight('bold').setFontSize(11);
    tab.setFrozenRows(1);
    tab.setColumnWidth(1, 210);
    tab.setColumnWidth(2, 420);
    tab.setColumnWidth(3, 170);
    tab.setColumnWidth(4, 120);
  }
  return tab;
}

function appendWishUnlocked_(rawName, rawWish, rawSource) {
  const name = text_(String(rawName || 'Well Wisher'), 80, true);
  const wish = text_(String(rawWish || ''), 500, true);
  const source = text_(String(rawSource || 'Wish Wall'), 30, false) || 'Wish Wall';
  const tab = wishesTab_();
  const rows = tab.getLastRow() > 1 ? tab.getRange(2, 1, tab.getLastRow() - 1, 2).getValues() : [];
  const key = (name + '|' + wish).toLowerCase();
  const exists = rows.some(r => (String(r[0] || '').trim() + '|' + String(r[1] || '').trim()).toLowerCase() === key);
  const createdAt = nowText_();
  if (!exists) {
    const cells = [name, wish, createdAt, source].map(v => typeof v === 'string' && /^[=+@'-]/.test(v) ? "'" + v : v);
    tab.appendRow(cells);
  }
  return { name: name, text: wish, createdAt: createdAt, source: source };
}

function addWishRecord_(rawName, rawWish, rawSource) {
  return withLock_(() => appendWishUnlocked_(rawName, rawWish, rawSource));
}

function readAllWishes_() {
  const result = [];
  const seen = {};
  const book = SpreadsheetApp.openById(WEDDING.book);
  const wTab = book.getSheetByName(WEDDING.wishesTab);
  if (wTab && wTab.getLastRow() > 1) {
    const wRows = wTab.getRange(2, 1, wTab.getLastRow() - 1, WISH_COLUMNS.length).getValues();
    for (let i = wRows.length - 1; i >= 0; i--) {
      const nm = String(wRows[i][0] || '').trim();
      const tx = String(wRows[i][1] || '').trim();
      if (!nm || !tx) continue;
      const k = (nm + '|' + tx).toLowerCase();
      if (!seen[k]) {
        seen[k] = true;
        result.push({ name: nm, text: tx, createdAt: String(wRows[i][2] || ''), source: String(wRows[i][3] || 'Wish Wall') });
      }
    }
  }
  const rTab = book.getSheetByName(WEDDING.tab);
  if (rTab && rTab.getLastRow() > 1) {
    const rRows = rTab.getRange(2, 1, rTab.getLastRow() - 1, COLUMNS.length).getValues();
    for (let i = rRows.length - 1; i >= 0; i--) {
      const tx = String(rRows[i][COL.note] || '').trim();
      if (!tx) continue;
      const nm = String(rRows[i][COL.reply] || rRows[i][COL.name] || 'Well Wisher').trim();
      const k = (nm + '|' + tx).toLowerCase();
      if (!seen[k]) {
        seen[k] = true;
        result.push({ name: nm, text: tx, createdAt: String(rRows[i][COL.updated] || ''), source: 'RSVP' });
      }
    }
  }
  return result.slice(0, 60);
}

function withLock_(work) {
  const lock = LockService.getScriptLock();
  lock.waitLock(25000);
  try {
    return work();
  } finally {
    try { SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
  }
}

function nowText_() {
  return Utilities.formatDate(new Date(), WEDDING.zone, 'yyyy-MM-dd HH:mm:ss');
}

function number_(value) {
  if (!Number.isInteger(value) || value < 0 || value > 25) throw Error('Enter whole guest counts from 0 to 25.');
  return value;
}

function text_(value, limit, required) {
  if (typeof value !== 'string' || value.length > limit || (required && !value.trim())) throw Error('Please check the name and wishes fields.');
  return value.trim();
}

function phone_(value) {
  const list = phones_(value);
  if (!list.length) throw Error('Enter at least one valid WhatsApp number with country code (e.g. +91 9876543210).');
  return list.join(', ');
}

function writeRow_(sheet, index, row) {
  const cells = row.map(v => typeof v === 'string' && /^[=+@'-]/.test(v) ? "'" + v : v);
  sheet.getRange(index, 1, 1, COLUMNS.length).setValues([cells]);
}

function locate_(sheet, token) {
  if (!/^[a-f0-9]{64}$/.test(token || '') || sheet.getLastRow() < 2) throw Error('Invalid invitation link.');
  const found = sheet.getRange(2, COL.token + 1, sheet.getLastRow() - 1, 1).createTextFinder(token).matchEntireCell(true).findNext();
  if (!found) throw Error('Invitation not found.');
  const idx = found.getRow();
  return { idx, row: sheet.getRange(idx, 1, 1, COLUMNS.length).getValues()[0] };
}

function getTargetSiteUrl_() {
  return publicSiteOrigin(PropertiesService.getScriptProperties().getProperty('WEDDING_SITE_URL')) || WEDDING.siteUrl;
}

function setWeddingSiteUrl_() {
  const current = getTargetSiteUrl_();
  const ui = SpreadsheetApp.getUi();
  const resp = ui.prompt('Configure Wedding Website URL', 'Enter your live website URL (e.g. https://your-wedding.vercel.app or http://localhost:3000):\nCurrent: ' + current, ui.ButtonSet.OK_CANCEL);
  if (resp.getSelectedButton() === ui.Button.OK) {
    const val = resp.getResponseText().trim().replace(/\/+$/, '');
    if (publicSiteOrigin(val)) {
      PropertiesService.getScriptProperties().setProperty('WEDDING_SITE_URL', val);
      ui.alert('✓ Saved! All WhatsApp invitations will now link directly to: ' + val);
    }
  }
}

function link_(token, guestName, customSiteUrl) {
  const base = publicSiteOrigin(customSiteUrl) || getTargetSiteUrl_();
  return base + '/?invite=' + encodeURIComponent(token);
}

function showExcelLink_() {
  const url = 'https://docs.google.com/spreadsheets/d/' + WEDDING.book + '/export?format=xlsx';
  SpreadsheetApp.getUi().showModalDialog(
    HtmlService.createHtmlOutput('<p style="font-family:sans-serif;font-size:15px;"><a target="_blank" href="' + url + '">📥 Click here to Download Current Excel Guest List (.xlsx)</a></p>').setHeight(80),
    'Download Excel Workbook'
  );
}

function showWeddingAdmin_() {
  const html = `
    <style>
      body { font-family: system-ui, -apple-system, sans-serif; font-size: 14px; color: #3c2438; padding: 14px; background: #fffcf8; }
      label { display: block; font-weight: 600; margin-top: 14px; margin-bottom: 4px; font-size: 13px; color: #512b48; }
      input, button { font: inherit; padding: 9px 12px; width: 100%; box-sizing: border-box; border: 1.5px solid #cbbaa8; border-radius: 8px; }
      input:focus { border-color: #512b48; outline: none; }
      .row { display: flex; gap: 10px; }
      .col { flex: 1; }
      button { color: white; background: #512b48; border: 0; font-weight: 600; margin-top: 18px; cursor: pointer; }
      button:hover { background: #3b1d34; }
      .hint { font-size: 12px; color: #7f677d; margin-top: 3px; }
      #status { margin-top: 14px; font-weight: 600; font-size: 13px; }
      a { color: #512b48; font-weight: 600; word-break: break-all; }
    </style>
    <form id="form">
      <label>Guest / Family Name</label>
      <input name="family" required maxlength="100" placeholder="e.g. Murtaza Bhai &amp; Family">
      
      <label>WhatsApp Number</label>
      <input name="phone" id="phone-input" type="tel" value="+91 " required placeholder="+91 9876543210">
      <p class="hint">Auto-prefixes +91 (India). Change prefix if international.</p>
      
      <div class="row">
        <div class="col">
          <label>Gents Invited (مرد)</label>
          <input name="g" type="number" min="0" max="25" value="2" required>
        </div>
        <div class="col">
          <label>Ladies Invited (بيراو)</label>
          <input name="l" type="number" min="0" max="25" value="2" required>
        </div>
      </div>
      
      <button id="submit-btn" type="submit">💾 Save &amp; Send WhatsApp Invitation</button>
    </form>
    <p id="status" role="status"></p>
    <p><a id="link" target="_blank"></a></p>
    <script>
      const phoneEl = document.getElementById('phone-input');
      phoneEl.addEventListener('input', function() {
        if (!this.value.startsWith('+')) {
          this.value = '+91 ' + this.value.replace(/[^0-9]/g, '');
        }
      });
      document.getElementById('form').onsubmit = function(e) {
        e.preventDefault();
        const f = this.elements;
        const b = document.getElementById('submit-btn');
        const s = document.getElementById('status');
        const a = document.getElementById('link');
        b.disabled = true;
        s.textContent = 'Saving in sheet & sending WhatsApp invitation...';
        s.style.color = '#512b48';
        a.textContent = '';
        google.script.run
          .withFailureHandler(err => {
            s.textContent = 'Error: ' + err.message;
            s.style.color = '#9c2727';
            b.disabled = false;
          })
          .withSuccessHandler(v => {
            s.textContent = '✓ Saved in Sheet! WhatsApp: ' + v.status;
            s.style.color = '#1e7039';
            a.href = v.url;
            a.textContent = '👉 Open & Preview Personal Invitation';
            b.disabled = false;
          })
          .createWeddingInviteDirect({
            name: f.family.value,
            phone: f.phone.value,
            g: +f.g.value,
            l: +f.l.value
          });
      };
    </script>
  `;
  SpreadsheetApp.getUi().showSidebar(HtmlService.createHtmlOutput(html).setTitle('Create Wedding Invitation'));
}

function addMessage_(row, type, text, suffix) {
  const queue = JSON.parse(row[COL.queue] || '[]');
  const id = row[COL.token] + '-' + suffix;
  if (queue.some(job => job.id === id)) return;
  queue.push({ id, type, text, first: 0, next: 0, tries: 0 });
  row[COL.queue] = JSON.stringify(queue);
  row[COL[type]] = 'Queued';
}

function createWeddingInviteDirect(details) {
  const name = text_(details.name, 100, true);
  const phone = phone_(details.phone);
  const phoneList = phones_(phone);
  const g = number_(details.g);
  const l = number_(details.l);
  if (!(g + l)) throw Error('Invite at least one person.');
  const eventsVal = details.events ? (typeof details.events === 'string' ? details.events : JSON.stringify(details.events)) : '';
  const remarksVal = String(details.remarks || '').trim().slice(0, 300);

  const siteUrlParam = (details.siteUrl || '').trim();
  return withLock_(() => {
    const sheet = tab_();
    ensureExtraColumns_(sheet);
    const records = sheet.getDataRange().getValues();
    const oldIndex = records.slice(1).findIndex(r => phones_(r[COL.phone]).some(p => phoneList.indexOf(p) !== -1));
    if (oldIndex !== -1) {
      if (details.importOnly) {
        const token = records[oldIndex + 1][COL.token];
        return { token, url: link_(token, name, siteUrlParam), skipped: true, status: 'Already exists' };
      }
      const idx = oldIndex + 2;
      const row = records[oldIndex + 1];
      while (row.length < 20) row.push('');
      row[COL.name] = name;
      row[COL.phone] = phone;
      row[COL.g] = g;
      row[COL.l] = l;
      if (eventsVal) row[18] = eventsVal;
      if (remarksVal) row[19] = remarksVal;
      row[COL.updated] = nowText_();
      const token = row[COL.token];
      const url = link_(token, name, siteUrlParam);
      if (details.skipWhatsApp) {
        writeExtendedRow_(sheet, idx, row);
        return { url, token, status: 'Saved', updated: true, skipWhatsAppAck: true };
      }
      const inviteMsg = humanInviteText_(row, siteUrlParam);
      try {
        const rc = sendAllPhones_(phone, inviteMsg);
        row[COL.sent] = (rc >= 200 && rc < 300) ? ('Sent (' + nowText_() + ')') : 'Failed';
      } catch (_) { row[COL.sent] = 'Failed'; }
      writeExtendedRow_(sheet, idx, row);
      return { url, token, status: row[COL.sent], updated: true };
    }

    const token = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
    const url = link_(token, name, siteUrlParam);
    const row = [name, phone, g, l, 'Pending', '', '', '', '', nowText_(), '', '', '', token, 0, '[]', '', '', eventsVal, remarksVal];

    if (details.skipWhatsApp) {
      writeExtendedRow_(sheet, sheet.getLastRow() + 1, row);
      return { url, token, status: 'Saved', skipWhatsAppAck: true };
    }

    const inviteMsg = humanInviteText_(row, siteUrlParam);

    addMessage_(row, 'sent', inviteMsg, 'invite');
    writeExtendedRow_(sheet, sheet.getLastRow() + 1, row);

    // Attempt instant dispatch across all numbers of guest
    try {
      const rc = sendAllPhones_(phone, inviteMsg);
      if (rc >= 200 && rc < 300) {
        row[COL.sent] = 'Sent (' + nowText_() + ')';
        row[COL.queue] = '[]';
        writeExtendedRow_(sheet, sheet.getLastRow(), row);
        return { url, token, status: 'Sent via WhatsApp' };
      }
      return { url, token, status: 'Queued (Trigger will send)' };
    } catch (e) {
      return { url, token, status: 'Queued (Trigger will send)' };
    }
  });
}

function readWeddingInvite(token) {
  const sheet = tab_();
  const records = sheet.getDataRange().getValues();
  for (let i = 1; i < records.length; i++) {
    const r = records[i];
    if (r[COL.token] === token) {
      return {
        name: r[COL.name],
        phone: r[COL.phone],
        g: r[COL.g],
        l: r[COL.l],
        attendance: r[COL.attending],
        reply_name: r[COL.reply],
        rg: r[COL.rg] === '' ? null : r[COL.rg],
        rl: r[COL.rl] === '' ? null : r[COL.rl],
        note: r[COL.note],
        revision: r[COL.revision]
      };
    }
  }
  throw Error('Invitation not found.');
}

function saveWeddingReply(token, data) {
  const name = text_(data.name, 100, true);
  const note = text_(data.message, 1500, false);
  const yes = data.attending === 'Yes';
  if (!yes && data.attending !== 'No') throw Error('Choose whether you will attend.');
  const g = yes ? number_(data.gents) : 0;
  const l = yes ? number_(data.ladies) : 0;

  return withLock_(() => {
    const sheet = tab_();
    const { idx, row } = locate_(sheet, token);
    // User can only decrease or keep count, not increase
    if (yes && (!(g + l) || g > row[2] || l > row[3])) {
      throw Error('Guest count cannot exceed allocated invitation (' + row[2] + ' Gents, ' + row[3] + ' Ladies).');
    }

    const fields = [data.attending, name, g, l, note];
    if (JSON.stringify(row.slice(4, 9)) === JSON.stringify(fields)) {
      return { revision: row[14], saved: true };
    }

    row.splice(4, 5, ...fields);
    row[9] = nowText_();
    row[14]++;

    const thankMsg = thankYouText(name, yes, g, l);

    addMessage_(row, 'thanked', thankMsg, 'reply-' + row[14]);
    writeRow_(sheet, idx, row);

    try {
      sendSingleMessage_(row[COL.phone], thankMsg);
      row[COL.thanked] = 'Sent';
      row[COL.queue] = JSON.stringify(JSON.parse(row[COL.queue]).filter(job => job.id !== row[COL.token] + '-reply-' + row[COL.revision]));
      writeRow_(sheet, idx, row);
    } catch (_) {}

    return { revision: row[14], saved: true };
  });
}

function gateway_() {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('OPENWA_API_KEY');
  if (!key) throw Error('Set OPENWA_API_KEY in Apps Script properties.');
  let origin = (props.getProperty('OPENWA_BASE_URL') || WEDDING.gateway).replace(/\/+$/, '');
  return { key, origin, url: origin + '/api/sessions/' + WEDDING.instance + '/messages/send-text' };
}

function sendSingleMessage_(phone, text) {
  const gateway = gateway_();
  const cleaned = String(phone).replace(/[^\d]/g, '');
  const response = UrlFetchApp.fetch(gateway.url, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: {
      'X-API-Key': gateway.key,
      'X-Requested-With': 'OpenWA-Dashboard'
    },
    payload: JSON.stringify({ chatId: cleaned + '@c.us', text: text.replace(/\\n/g, '\n') })
  });
  const code = response.getResponseCode();
  if (code < 200 || code >= 300) throw Error('WhatsApp gateway returned HTTP ' + code);
  return code;
}

function sendManualMorningReminders_(interactive = true) {
  const sheet = tab_();
  const records = sheet.getDataRange().getValues();
  let count = 0;

  for (let i = 1; i < records.length; i++) {
    const row = records[i];
    if (row[COL.attending] === 'Yes' && row[COL.phone]) {
      const reminder = reminderText(row[COL.name]);

      try {
        if (count > 0) Utilities.sleep(4500 + Math.floor(Math.random() * 3000));
        sendSingleMessage_(row[COL.phone], reminder);
        row[COL.reminded] = 'Sent (' + nowText_() + ')';
        count++;
      } catch (err) {
        row[COL.reminded] = 'Failed: ' + err.message;
      }
      writeRow_(sheet, i + 1, row);
    }
  }

  if (interactive) SpreadsheetApp.getUi().alert('Reminders sent to ' + count + ' attending guests.');
  return count;
}

function sendPostWeddingThankYous_(includeConfirmed, interactive) {
  const res = withLock_(() => {
    const sheet = tab_();
    const records = sheet.getDataRange().getValues();
    let count = 0;
    let failed = 0;
    for (let i = 1; i < records.length; i++) {
      const row = records[i];
      const alreadySent = String(row[COL.postThanked] || '').startsWith('Sent');
      const isAttended = row[COL.attended] === 'Yes' || row[COL.attended] === true;
      const isConfirmed = includeConfirmed && row[COL.attending] === 'Yes';
      if (!alreadySent && row[COL.phone] && (isAttended || isConfirmed)) {
        try {
          if (count > 0) Utilities.sleep(4500 + Math.floor(Math.random() * 3000));
          sendSingleMessage_(row[COL.phone], postWeddingThankYouText(row[COL.name]));
          row[COL.attended] = 'Yes';
          row[COL.postThanked] = 'Sent (' + nowText_() + ')';
          count++;
        } catch (err) {
          row[COL.postThanked] = 'Failed: ' + err.message;
          failed++;
        }
        writeRow_(sheet, i + 1, row);
      }
    }
    return { success: true, sentCount: count, failedCount: failed };
  });
  if (interactive) SpreadsheetApp.getUi().alert('Post-wedding thank-yous sent to ' + res.sentCount + ' guests.');
  return res;
}

function sendManualPostWeddingThankYous_() {
  return sendPostWeddingThankYous_(false, true);
}

function editGuestRecord_(data) {
  const token = data.token || data.id;
  if (!token) throw Error('Guest token is required.');
  return withLock_(() => {
    const sheet = tab_();
    ensureExtraColumns_(sheet);
    const { idx, row } = locate_(sheet, token);
    if (typeof data.name === 'string' && data.name.trim()) {
      row[COL.name] = text_(data.name, 100, true);
    }
    if (data.phone) {
      row[COL.phone] = phones_(data.phone).join(', ') || phone_(data.phone);
    }
    if (data.g !== undefined && data.g !== null && data.g !== '') {
      row[COL.g] = number_(parseInt(data.g, 10));
    }
    if (data.l !== undefined && data.l !== null && data.l !== '') {
      row[COL.l] = number_(parseInt(data.l, 10));
    }
    if (!(Number(row[COL.g]) + Number(row[COL.l]))) {
      throw Error('Invite at least one guest.');
    }
    if (typeof data.attended === 'boolean') {
      row[COL.attended] = data.attended ? 'Yes' : '';
    }
    if (data.events !== undefined) {
      row[18] = typeof data.events === 'string' ? data.events : JSON.stringify(data.events || []);
    }
    if (data.remarks !== undefined) {
      row[19] = String(data.remarks || '').trim().slice(0, 300);
    }
    row[COL.updated] = nowText_();
    writeExtendedRow_(sheet, idx, row);

    if (data.attended === true && inPostWeddingThanks_(new Date()) && !String(row[COL.postThanked] || '').startsWith('Sent') && row[COL.phone]) {
      try {
        sendAllPhones_(row[COL.phone], postWeddingThankYouText(row[COL.name]));
        row[COL.postThanked] = 'Sent (' + nowText_() + ')';
        writeExtendedRow_(sheet, idx, row);
      } catch (_) {}
    }

    return {
      success: true,
      guest: {
        id: row[COL.token],
        token: row[COL.token],
        name: row[COL.name],
        phone: row[COL.phone],
        gentsAllocated: Number(row[COL.g]) || 0,
        ladiesAllocated: Number(row[COL.l]) || 0,
        events: parseEventsCell_(row[18]),
        remarks: String(row[19] || ''),
        attended: row[COL.attended] === 'Yes',
        postWeddingThankYouSent: String(row[COL.postThanked] || '').startsWith('Sent')
      }
    };
  });
}

function phones_(value) {
  const parts = String(value || '').split(/[\n,;|\/]+/);
  const out = [];
  for (let i = 0; i < parts.length; i++) {
    let raw = String(parts[i] || '').trim().replace(/^'(?=\+?\d)/, '');
    if (!raw) continue;
    if (/^\d+(?:\.\d+)?e[+-]?\d+$/i.test(raw)) {
      const n = Number(raw);
      if (isFinite(n) && n > 0) raw = String(Math.round(n));
    }
    const compact = raw.replace(/[\s().-]/g, '');
    let normalized = '';
    if (/^0[6-9]\d{9}$/.test(compact)) normalized = '+91' + compact.slice(1);
    else if (/^[6-9]\d{9}$/.test(compact)) normalized = '+91' + compact;
    else {
      const wc = compact.replace(/^00/, '+');
      const dig = wc.replace(/[^\d]/g, '');
      if (/^91[6-9]\d{9}$/.test(dig)) normalized = '+' + dig;
      else if (/^\+?[1-9]\d{7,14}$/.test(wc)) normalized = '+' + dig;
    }
    if (normalized && out.indexOf(normalized) === -1) out.push(normalized);
  }
  return out;
}

function pickVariant_(seed, list) {
  if (!list || !list.length) return '';
  let h = 0;
  const s = String(seed || '');
  for (let i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
  return list[h % list.length];
}

function parseEventsCell_(val) {
  const s = String(val || '').trim();
  if (!s) return '';
  if (s.charAt(0) === '[') {
    try { return JSON.parse(s); } catch (_) { return s; }
  }
  return s;
}

function formatEventDetailsBlock_(gents, ladies, eventsVal, remarksVal) {
  const lines = [];
  const parsed = parseEventsCell_(eventsVal);
  if (Array.isArray(parsed) && parsed.length) {
    lines.push('Functions Invited:');
    for (let i = 0; i < parsed.length; i++) {
      const ev = parsed[i];
      if (!ev || !ev.name) continue;
      const g = Math.max(0, parseInt(ev.gents || 0, 10) || 0);
      const l = Math.max(0, parseInt(ev.ladies || 0, 10) || 0);
      const p = [];
      if (g > 0) p.push(g + (g === 1 ? ' Gent' : ' Gents'));
      if (l > 0) p.push(l + (l === 1 ? ' Lady' : ' Ladies'));
      lines.push('• ' + ev.name + (p.length ? ': ' + p.join(' & ') : ''));
    }
  } else if (typeof parsed === 'string' && parsed) {
    lines.push('Functions Invited: ' + parsed);
  } else {
    const g = Math.max(0, parseInt(gents || 0, 10) || 0);
    const l = Math.max(0, parseInt(ladies || 0, 10) || 0);
    const p = [];
    if (g > 0) p.push(g + (g === 1 ? ' Gent' : ' Gents'));
    if (l > 0) p.push(l + (l === 1 ? ' Lady' : ' Ladies'));
    if (p.length) lines.push('Invited Count: ' + p.join(' & '));
  }
  const rem = String(remarksVal || '').trim();
  if (rem) lines.push('Note: ' + rem);
  return lines.join('\n');
}

function humanReminderText_(row, slotId, customNote) {
  const name = String(row[COL.name] || 'Honoured Guest').trim();
  const seed = name + ':' + (slotId || 'rem');
  const op = pickVariant_(seed + ':op', [
    'Assalamu Alaikum ' + name + ',',
    'Baad Afzalus Salam ' + name + ',',
    'Warm greetings ' + name + ','
  ]);
  const body = pickVariant_(seed + ':body', [
    'Just a gentle and affectionate reminder from our family regarding the upcoming wedding celebration of *Dr. Rabab & Quaidjohar · Zainab & Mustafa* on *Sunday, 17th January 2027* at *7:30 PM*.',
    'We are eagerly counting down the days to celebrate the wedding of *Dr. Rabab & Quaidjohar · Zainab & Mustafa* on *Sunday, 17th January 2027* (7:30 PM) at *SIYS Ground, Opp. T & TV School, Nanpura, Surat*.',
    'Writing with a warm Save-the-Date reminder for the wedding ceremony of *Dr. Rabab & Quaidjohar · Zainab & Mustafa* on *Sunday, 17th January 2027* at *SIYS Ground, Nanpura, Surat*. We truly look forward to having you with us.'
  ]);
  const extra = formatEventDetailsBlock_(row[COL.g], row[COL.l], row[18], row[19]);
  const note = String(customNote || '').trim();
  const linkUrl = 'https://rq-zm.vercel.app/?invite=' + encodeURIComponent(row[COL.token]);
  const cls = pickVariant_(seed + ':cls', [
    'With warm regards & duas,\n*Mrs. Arwaben & Mulla Mukarrambhai Rangwala & Family*',
    'See you soon, InshaAllah!\n*Mrs. Arwaben & Mulla Mukarrambhai Rangwala & Family*',
    'Warmly,\n*Mrs. Arwaben & Mulla Mukarrambhai Rangwala & Family*'
  ]);
  return [
    op, '', body, '',
    'Venue: *SIYS Ground, Opp. T & TV School, Nanpura, Surat*',
    extra ? '\n' + extra : '',
    note ? '\n' + note : '',
    '\nKindly confirm or view your card anytime here:\n' + linkUrl,
    '', cls
  ].filter(Boolean).join('\n');
}

function humanInviteText_(row, baseUrl) {
  const name = String(row[COL.name] || 'Honoured Guest').trim();
  const site = baseUrl || 'https://rq-zm.vercel.app';
  const url = String(site).replace(/\/+$/, '') + '/?invite=' + encodeURIComponent(row[COL.token]);
  const seed = name + ':' + url;
  const intro = pickVariant_(seed + ':inv', [
    'With immense joy and gratitude, *Mrs. Arwaben & Mulla Mukarrambhai Rangwala & Family* cordially invite you to grace the wedding ceremony of:',
    '*Mrs. Arwaben & Mulla Mukarrambhai Rangwala & Family* warmly request the honour of your presence and prayers at the wedding celebration of:',
    'With joyful hearts, *Mrs. Arwaben & Mulla Mukarrambhai Rangwala & Family* invite you and your family to celebrate the blessed union of:'
  ]);
  const block = formatEventDetailsBlock_(row[COL.g], row[COL.l], row[18], row[19]);
  return [
    'Baad Afzalus Salam ' + name + ',', '',
    intro, '',
    '*Dr. Rabab & Quaidjohar · Zainab & Mustafa*\n*Date:* Sunday, 17th January 2027 (10th Shaban-ul-Kareem 1448 AH)\n*Time:* 7:30 PM\n*Venue:* SIYS Ground, Opp. T & TV School, Nanpura, Surat',
    block ? '\n' + block : '', '',
    'Kindly open your personal invitation card & confirm your RSVP here:\n' + url, '',
    'With warm regards & duas,\n*Mrs. Arwaben & Mulla Mukarrambhai Rangwala & Family*'
  ].filter(Boolean).join('\n');
}

function ensureExtraColumns_(sheet) {
  const lastCol = sheet.getLastColumn();
  if (lastCol < 20) {
    sheet.getRange(1, 19).setValue('Functions Invited').setBackground('#512b48').setFontColor('#ffffff').setFontWeight('bold');
    sheet.getRange(1, 20).setValue('Remarks').setBackground('#512b48').setFontColor('#ffffff').setFontWeight('bold');
  }
}

function writeExtendedRow_(sheet, idx, row) {
  while (row.length < 20) row.push('');
  sheet.getRange(idx, 1, 1, 20).setValues([row.slice(0, 20)]);
}

function sendAllPhones_(rawPhones, text) {
  const list = phones_(rawPhones);
  if (!list.length) return 400;
  let lastCode = 200;
  let anySent = false;
  for (let i = 0; i < list.length; i++) {
    if (i > 0) Utilities.sleep(2500 + Math.floor(Math.random() * 1800));
    lastCode = sendSingleMessage_(list[i], text);
    if (lastCode >= 200 && lastCode < 300) anySent = true;
    if (lastCode === 403 || lastCode === 409 || lastCode === 429) return lastCode;
  }
  return anySent ? 200 : lastCode;
}

function ensureReminderTrigger_() {
  try {
    const triggers = ScriptApp.getProjectTriggers();
    const exists = triggers.some(t => t.getHandlerFunction() === 'processWeddingMessages_');
    if (!exists) {
      ScriptApp.newTrigger('processWeddingMessages_').timeBased().everyMinutes(5).create();
    }
    return true;
  } catch (_) {
    return false;
  }
}

function getSchedule_() {
  const props = PropertiesService.getScriptProperties();
  const h = Number(props.getProperty('SEND_HOUR') || 10);
  const pad2 = n => (n < 10 ? '0' : '') + n;
  let hasTrigger = false;
  try { hasTrigger = ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'processWeddingMessages_'); } catch (_) {}
  return {
    weddingDate: props.getProperty('WEDDING_DATE') || WEDDING.day,
    reminder1Date: props.getProperty('REMINDER_1_DATE') || '2026-12-29',
    reminder1Time: props.getProperty('REMINDER_1_TIME') || (pad2(h) + ':30'),
    reminder1Target: props.getProperty('REMINDER_1_TARGET') || 'all',
    reminder2Date: props.getProperty('REMINDER_2_DATE') || '2027-01-10',
    reminder2Time: props.getProperty('REMINDER_2_TIME') || (pad2(h) + ':30'),
    reminder2Target: props.getProperty('REMINDER_2_TARGET') || 'pending',
    thankYouDate: props.getProperty('THANK_YOU_DATE') || '2027-01-18',
    thankYouTime: props.getProperty('THANK_YOU_TIME') || (pad2(h) + ':00'),
    sendHour: h,
    autoThankConfirmed: props.getProperty('AUTO_THANK_CONFIRMED') === 'true',
    reminderNote: props.getProperty('REMINDER_NOTE') || '',
    triggerActive: hasTrigger
  };
}

function saveSchedule_(data) {
  const props = PropertiesService.getScriptProperties();
  const isDate = s => /^\d{4}-\d{2}-\d{2}$/.test(String(s || '').trim());
  const isTime = s => /^\d{2}:\d{2}$/.test(String(s || '').trim());
  if (isDate(data.reminder1Date)) props.setProperty('REMINDER_1_DATE', String(data.reminder1Date).trim());
  if (isTime(data.reminder1Time)) props.setProperty('REMINDER_1_TIME', String(data.reminder1Time).trim());
  if (['all', 'pending', 'confirmed'].indexOf(data.reminder1Target) !== -1) props.setProperty('REMINDER_1_TARGET', data.reminder1Target);
  if (isDate(data.reminder2Date)) props.setProperty('REMINDER_2_DATE', String(data.reminder2Date).trim());
  if (isTime(data.reminder2Time)) props.setProperty('REMINDER_2_TIME', String(data.reminder2Time).trim());
  if (['all', 'pending', 'confirmed'].indexOf(data.reminder2Target) !== -1) props.setProperty('REMINDER_2_TARGET', data.reminder2Target);
  if (isDate(data.thankYouDate)) props.setProperty('THANK_YOU_DATE', String(data.thankYouDate).trim());
  if (isTime(data.thankYouTime)) props.setProperty('THANK_YOU_TIME', String(data.thankYouTime).trim());
  if (data.sendHour !== undefined && !isNaN(Number(data.sendHour))) {
    props.setProperty('SEND_HOUR', String(Math.max(0, Math.min(23, Number(data.sendHour)))));
  }
  if (typeof data.autoThankConfirmed === 'boolean' || data.autoThankConfirmed === 'true' || data.autoThankConfirmed === 'false') {
    props.setProperty('AUTO_THANK_CONFIRMED', String(data.autoThankConfirmed === true || data.autoThankConfirmed === 'true'));
  }
  if (typeof data.reminderNote === 'string') {
    props.setProperty('REMINDER_NOTE', String(data.reminderNote).trim().slice(0, 400));
  }
  ensureReminderTrigger_();
  return { success: true, schedule: getSchedule_() };
}

function inMorning_(date) {
  const sched = getSchedule_();
  const stamp = Utilities.formatDate(date, WEDDING.zone, 'yyyy-MM-dd HH:mm');
  const today = stamp.slice(0, 10);
  const hm = stamp.slice(-5);
  return (today >= sched.reminder1Date && today <= sched.weddingDate && hm >= (sched.reminder1Time || '09:00'));
}

function inPostWeddingThanks_(date) {
  const sched = getSchedule_();
  const stamp = Utilities.formatDate(date, WEDDING.zone, 'yyyy-MM-dd HH:mm');
  const today = stamp.slice(0, 10);
  const hm = stamp.slice(-5);
  return today > sched.thankYouDate || (today === sched.thankYouDate && hm >= (sched.thankYouTime || '09:00'));
}

function processWeddingMessages_() {
  withLock_(() => {
    const end = Date.now() + 220000;
    const sheet = tab_();
    ensureExtraColumns_(sheet);
    const date = new Date();
    const sched = getSchedule_();
    const stamp = Utilities.formatDate(date, WEDDING.zone, 'yyyy-MM-dd HH:mm');
    const today = stamp.slice(0, 10);
    const hm = stamp.slice(-5);

    const isR1Active = today >= sched.reminder1Date && today < sched.reminder2Date && (today > sched.reminder1Date || hm >= (sched.reminder1Time || '09:00'));
    const isR2Active = today >= sched.reminder2Date && today <= sched.weddingDate && (today > sched.reminder2Date || hm >= (sched.reminder2Time || '09:00'));
    const isPostThanks = inPostWeddingThanks_(date);

    const records = sheet.getDataRange().getValues();
    let sentThisRun = 0;
    const MAX_PER_RUN = 10; // Anti-ban cap: max 10 automated messages per 5-minute window

    for (let i = 1; i < records.length && Date.now() < end && sentThisRun < MAX_PER_RUN; i++) {
      const row = records[i];
      if (!row[COL.token]) continue;
      let dirty = false;

      let queue = [];
      try { queue = JSON.parse(row[COL.queue] || '[]'); } catch (_) { queue = []; }
      if (queue.length && String(row[COL.thanked] || '').startsWith('Sent')) {
        const filtered = queue.filter(j => !String(j.id || '').includes('-reply-'));
        if (filtered.length !== queue.length) {
          queue = filtered;
          row[COL.queue] = JSON.stringify(queue);
          dirty = true;
        }
      }

      const remStatus = String(row[COL.reminded] || '');
      const hasPhones = phones_(row[COL.phone]).length > 0;
      const isDeclined = row[COL.attending] === 'No' || String(row[COL.attending] || '').indexOf('معذرت') !== -1;
      const isConfirmed = row[COL.attending] === 'Yes' || String(row[COL.attending] || '').indexOf('قبول') !== -1;
      const isPending = !isDeclined && !isConfirmed;

      const matchesTarget = mode => (mode === 'all') || (mode === 'pending' && isPending) || (mode !== 'pending' && mode !== 'all' && isConfirmed);

      if (hasPhones && !isDeclined) {
        if (isR1Active && matchesTarget(sched.reminder1Target || 'all') && !remStatus.includes('R1') && !remStatus.startsWith('Sent')) {
          row[COL.queue] = JSON.stringify(queue);
          addMessage_(row, 'reminded', humanReminderText_(row, 'r1-' + sched.reminder1Date, sched.reminderNote), 'r1');
          queue = JSON.parse(row[COL.queue] || '[]');
          dirty = true;
        } else if (isR2Active && matchesTarget(sched.reminder2Target || 'pending') && !remStatus.includes('R2')) {
          row[COL.queue] = JSON.stringify(queue);
          addMessage_(row, 'reminded', humanReminderText_(row, 'r2-' + sched.reminder2Date, sched.reminderNote), 'r2');
          queue = JSON.parse(row[COL.queue] || '[]');
          dirty = true;
        }
      }

      const postStatus = String(row[COL.postThanked] || '');
      const eligibleThanks = (row[COL.attended] === 'Yes' || row[COL.attended] === true || (sched.autoThankConfirmed && isConfirmed));
      if (isPostThanks && eligibleThanks && !postStatus.startsWith('Sent') && hasPhones) {
        row[COL.queue] = JSON.stringify(queue);
        addMessage_(row, 'postThanked', postWeddingThankYouText(row[COL.name]), 'wedding-thanks');
        queue = JSON.parse(row[COL.queue] || '[]');
        dirty = true;
      }

      if (!queue.length) {
        if (dirty) writeExtendedRow_(sheet, i + 1, row);
        continue;
      }

      const job = queue[0];
      try {
        if (sentThisRun > 0) Utilities.sleep(5500 + Math.floor(Math.random() * 4500));
        const currentMessages = {
          sent: () => humanInviteText_(row, PropertiesService.getScriptProperties().getProperty('WEDDING_SITE_URL') || 'https://rq-zm.vercel.app'),
          thanked: () => thankYouText(row[COL.reply] || row[COL.name], isConfirmed, row[COL.rg], row[COL.rl]),
          reminded: () => humanReminderText_(row, job.id || 'rem', sched.reminderNote),
          postThanked: () => postWeddingThankYouText(row[COL.name])
        };
        const resCode = sendAllPhones_(row[COL.phone], currentMessages[job.type]());
        if (resCode >= 200 && resCode < 300) {
          queue.shift();
          sentThisRun++;
          if (job.id && job.id.endsWith('-r1')) {
            row[COL.reminded] = 'R1 Sent (' + nowText_() + ')';
          } else if (job.id && job.id.endsWith('-r2')) {
            row[COL.reminded] = (remStatus.includes('R1') ? 'R1 + ' : '') + 'R2 Sent (' + nowText_() + ')';
          } else {
            row[COL[job.type]] = 'Sent (' + nowText_() + ')';
          }
        } else if (resCode === 403 || resCode === 409 || resCode === 429) {
          row[COL[job.type]] = 'Paused (WA limit/disconnect HTTP ' + resCode + ')';
          row[COL.queue] = JSON.stringify(queue);
          writeExtendedRow_(sheet, i + 1, row);
          break;
        } else {
          job.tries = (job.tries || 0) + 1;
          row[COL[job.type]] = 'Retry pending (HTTP ' + resCode + ')';
        }
      } catch (e) {
        job.tries = (job.tries || 0) + 1;
        row[COL[job.type]] = 'Retry pending';
      }

      row[COL.queue] = JSON.stringify(queue);
      writeExtendedRow_(sheet, i + 1, row);
    }
  });
}

function doPost(e) {
  const output = data => ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
  try {
    let data = {};
    if (e.postData && e.postData.contents) {
      try { data = JSON.parse(e.postData.contents); } catch(_) { data = e.parameter || {}; }
    } else {
      data = e.parameter || {};
    }

    // Action 1: Create Invite from admin
    if (data.action === 'create_invite') {
      const result = createWeddingInviteDirect({
        name: data.name,
        phone: phones_(data.phone).join(', ') || data.phone,
        g: parseInt(data.g ?? data.gents ?? 2, 10),
        l: parseInt(data.l ?? data.ladies ?? 2, 10),
        events: data.events || '',
        remarks: data.remarks || '',
        siteUrl: data.siteUrl || data.site_url || 'https://rq-zm.vercel.app',
        importOnly: data.importOnly === true,
        skipWhatsApp: Boolean(data.skipWhatsApp)
      });
      return output({ success: true, ...result });
    }

    // Action 1b: Set website URL directly
    if (data.action === 'set_site_url') {
      const sUrl = (data.url || data.siteUrl || '').trim().replace(/\/+$/, '');
      if (publicSiteOrigin(sUrl)) {
        PropertiesService.getScriptProperties().setProperty('WEDDING_SITE_URL', sUrl);
        return output({ success: true, siteUrl: sUrl });
      }
      return output({ success: false, error: 'Invalid site URL' });
    }

    // Action 2: Delete guest
    if (data.action === 'delete_guest') {
      const token = data.token || data.id;
      const sheet = tab_();
      const records = sheet.getDataRange().getValues();
      for (let i = 1; i < records.length; i++) {
        if (records[i][COL.token] === token) {
          sheet.deleteRow(i + 1);
          return output({ success: true, deleted: true });
        }
      }
      return output({ success: false, error: 'Guest not found' });
    }

    // Action 3: Send WhatsApp invite or acknowledge
    if (data.action === 'send_invite' || data.action === 'mark_invite_sent') {
      const token = data.token || data.id;
      const sheet = tab_();
      const { idx, row } = locate_(sheet, token);
      if (data.skipWhatsApp || data.action === 'mark_invite_sent') {
        row[COL.sent] = 'Sent (' + nowText_() + ')';
        writeExtendedRow_(sheet, idx, row);
        return output({ success: true, status: 'Sent', skipWhatsAppAck: true });
      }
      const inviteMsg = humanInviteText_(row, data.siteUrl || 'https://rq-zm.vercel.app');
      try {
        const rc = sendAllPhones_(row[COL.phone], inviteMsg);
        if (rc < 200 || rc >= 300) throw Error('Gateway HTTP ' + rc);
        row[COL.sent] = 'Sent (' + nowText_() + ')';
        writeExtendedRow_(sheet, idx, row);
        return output({ success: true, status: 'Sent' });
      } catch (err) {
        return output({ success: false, error: err.message });
      }
    }

    if (data.action === 'mark_reminded') {
      const token = data.token || data.id;
      const sheet = tab_();
      const { idx, row } = locate_(sheet, token);
      row[COL.reminded] = 'Sent (' + nowText_() + ')';
      writeExtendedRow_(sheet, idx, row);
      return output({ success: true });
    }

    if (data.action === 'save_schedule') {
      return output(saveSchedule_(data));
    }

    // Action 3b: Edit guest details or attendance
    if (data.action === 'edit_guest') {
      return output(editGuestRecord_(data));
    }

    // Action 3c: Send single post-wedding thank-you
    if (data.action === 'thank_guest') {
      return output(withLock_(() => {
        const sheet = tab_();
        const { idx, row } = locate_(sheet, data.token || data.id);
        if (!row[COL.phone]) throw Error('This guest does not have a WhatsApp number.');
        if (String(row[COL.postThanked] || '').startsWith('Sent')) {
          return { success: true, sentCount: 0, status: 'Already sent' };
        }
        sendSingleMessage_(row[COL.phone], postWeddingThankYouText(row[COL.name]));
        row[COL.attended] = 'Yes';
        row[COL.postThanked] = 'Sent (' + nowText_() + ')';
        writeRow_(sheet, idx, row);
        return { success: true, sentCount: 1, status: 'Sent' };
      }));
    }

    // Action 3d: Bulk post-wedding thank-yous
    if (data.action === 'send_thank_yous') {
      return output(sendPostWeddingThankYous_(data.includeConfirmed === true, false));
    }

    // Action 3e: Save automated reminder & thank-you schedule
    if (data.action === 'save_schedule') {
      return output(saveSchedule_(data));
    }

    // Action 3f: Save Warm Wish / Dua directly into Warm Wishes sheet tab
    if (data.action === 'add_wish') {
      const wishItem = addWishRecord_(data.name, data.wish || data.text || data.message, data.source || 'Wish Wall');
      return output({ success: true, saved: true, wishesTab: true, wish: wishItem });
    }

    // Action 4: Save Guest RSVP (locked + fast indexed lookup + dedup)
    const name = text_(data.name, 100, true);
    const attending = data.attending === 'No' ? 'No' : 'Yes';
    const note = text_(data.message || '', 1500, false);
    const token = data.token || '';

    return output(withLock_(() => {
      const sheet = tab_();
      let guestFound = null;
      let targetRow = 0;

      if (token) {
        try {
          const found = locate_(sheet, token);
          guestFound = found.row;
          targetRow = found.idx;
        } catch (_) {}
      }

      if (!guestFound) {
        const records = sheet.getDataRange().getValues();
        if (data.phone) {
          const cleanP = phone_(data.phone);
          for (let i = 1; i < records.length; i++) {
            if (records[i][COL.phone] === cleanP) {
              guestFound = records[i];
              targetRow = i + 1;
              break;
            }
          }
        }
        if (!guestFound) {
          for (let i = 1; i < records.length; i++) {
            if (String(records[i][COL.name] || '').toLowerCase() === name.toLowerCase()) {
              guestFound = records[i];
              targetRow = i + 1;
              break;
            }
          }
        }
      }

      const maxG = guestFound ? guestFound[COL.g] : 25;
      const maxL = guestFound ? guestFound[COL.l] : 25;

      // Strict clamping: Can only decrease or stay same, never increase
      const g = attending === 'No' ? 0 : Math.min(maxG, Math.max(0, parseInt(data.gents || 0, 10)));
      const l = attending === 'No' ? 0 : Math.min(maxL, Math.max(0, parseInt(data.ladies || 0, 10)));

      if (guestFound && targetRow) {
        if (guestFound[COL.attending] === attending && guestFound[COL.reply] === name &&
            guestFound[COL.rg] === g && guestFound[COL.rl] === l && String(guestFound[COL.note] || '') === note) {
          return {success:true, saved:true, revision:guestFound[COL.revision], phone:guestFound[COL.phone], skipWhatsAppAck:Boolean(data.skipWhatsApp)};
        }
        guestFound[COL.attending] = attending;
        guestFound[COL.reply] = name;
        guestFound[COL.rg] = g;
        guestFound[COL.rl] = l;
        guestFound[COL.note] = note;
        guestFound[COL.updated] = nowText_();
        guestFound[COL.revision] = (guestFound[COL.revision] || 0) + 1;

        if (data.skipWhatsApp) {
          if (guestFound[COL.phone]) {
            guestFound[COL.thanked] = 'Sent (' + nowText_() + ')';
          }
          writeRow_(sheet, targetRow, guestFound);
          if (note) { try { appendWishUnlocked_(name, note, 'RSVP Form'); } catch (_) {} }
          return { success: true, saved: true, revision: guestFound[COL.revision], phone: guestFound[COL.phone], skipWhatsAppAck: true };
        }

        const thankMsg = thankYouText(name, attending === 'Yes', g, l);
        writeRow_(sheet, targetRow, guestFound);
        if (note) { try { appendWishUnlocked_(name, note, 'RSVP Form'); } catch (_) {} }

        if (guestFound[COL.phone]) {
          const cache = CacheService.getScriptCache();
          const dedupKey = 'rsvp_wa:' + (token || guestFound[COL.phone]) + ':' + attending + ':' + g + ':' + l;
          if (!cache.get(dedupKey)) {
            cache.put(dedupKey, '1', 600);
            try {
              sendSingleMessage_(guestFound[COL.phone], thankMsg);
              guestFound[COL.thanked] = 'Sent (' + nowText_() + ')';
              writeRow_(sheet, targetRow, guestFound);
            } catch(_) {}
          }
        }

        return { success: true, saved: true, revision: guestFound[COL.revision] };
      } else {
        // Create new row
        const newToken = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
        const newPhone = data.phone ? phone_(data.phone) : '';
        const newRow = [name, newPhone, g, l, attending, name, g, l, note, nowText_(), 'Direct', 'Sent', '', newToken, 1, '[]', '', ''];
        sheet.appendRow(newRow);
        if (note) { try { appendWishUnlocked_(name, note, 'RSVP Form'); } catch (_) {} }

        if (data.skipWhatsApp) {
          return { success: true, saved: true, revision: 1, phone: newPhone, skipWhatsAppAck: true };
        }

        if (newPhone) {
          const cache = CacheService.getScriptCache();
          const dedupKey = 'rsvp_wa:' + newPhone + ':' + attending + ':' + g + ':' + l;
          if (!cache.get(dedupKey)) {
            cache.put(dedupKey, '1', 600);
            const thankMsg = thankYouText(name, attending === 'Yes', g, l);
            try { sendSingleMessage_(newPhone, thankMsg); } catch(_) {}
          }
        }

        return { success: true, saved: true, revision: 1 };
      }
    }));
  } catch(err) {
    return output({ success: false, error: err.message });
  }
}

function doGet(e) {
  const p = (e && e.parameter) || {};
  const output = data => {
    if (p.callback) {
      return ContentService.createTextOutput(p.callback + '(' + JSON.stringify(data) + ');')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(JSON.stringify(data))
      .setMimeType(ContentService.MimeType.JSON);
  };

  if (p.action === 'message_format') return output({ format: 'public-invite-birao-v1' });

  // Allow setting the site URL via GET parameter
  if (p.action === 'set_site_url' && (p.url || p.siteUrl)) {
    const sUrl = (p.url || p.siteUrl).trim().replace(/\/+$/, '');
    if (publicSiteOrigin(sUrl)) {
      PropertiesService.getScriptProperties().setProperty('WEDDING_SITE_URL', sUrl);
      return output({ success: true, siteUrl: sUrl });
    }
  }

  // Auto-redirect if accessed with ?invite= from old messages
  if (p.invite) {
    const targetSite = getTargetSiteUrl_();
    const dest = targetSite + '/?invite=' + encodeURIComponent(p.invite) + (p.to ? '&to=' + encodeURIComponent(p.to) : '');
    return HtmlService.createHtmlOutput(
      '<!DOCTYPE html><html><head><meta http-equiv="refresh" content="0;url=' + dest + '">' +
      '<script>window.location.replace("' + dest + '");</script></head>' +
      '<body style="font-family:sans-serif;text-align:center;padding:50px 20px;background:#fefbf7;color:#512b48;">' +
      '<h2>🌸 Opening Wedding Invitation...</h2>' +
      '<p><a href="' + dest + '" style="color:#512b48;font-weight:bold;font-size:16px;">Click here if you are not automatically redirected</a></p>' +
      '</body></html>'
    );
  }

  // 1. WhatsApp status check
  if (p.action === 'wa_status') {
    try {
      const gateway = gateway_();
      const res = UrlFetchApp.fetch(gateway.origin + '/api/sessions/' + WEDDING.instance, {
        headers: { 'X-API-Key': gateway.key, 'X-Requested-With': 'OpenWA-Dashboard', 'Accept': 'application/json' },
        muteHttpExceptions: true
      });
      const data = JSON.parse(res.getContentText());
      const restriction = data.restriction || null;
      return output({
        connected: data.status === 'ready' && !restriction,
        status: restriction ? ('Blocked (' + (restriction.kind || 'restricted') + ')') : data.status,
        rawStatus: data.status,
        restriction,
        phone: data.phone,
        pushName: data.pushName
      });
    } catch(err) {
      return output({ connected: false, error: err.message });
    }
  }

  // 2. Get all guests and stats from Spreadsheet
  if (p.action === 'get_guests' || p.action === 'guests') {
    const sheet = tab_();
    ensureExtraColumns_(sheet);
    const records = sheet.getDataRange().getValues().slice(1);
    const guests = records.map((r, i) => ({
      id: r[COL.token] || ('g_' + (i + 1)),
      token: r[COL.token],
      name: r[COL.name],
      phone: r[COL.phone],
      gentsAllocated: Number(r[COL.g]) || 0,
      ladiesAllocated: Number(r[COL.l]) || 0,
      rsvpStatus: r[COL.attending] || 'Pending',
      replyName: r[COL.reply],
      confirmedGents: Number(r[COL.rg]) || 0,
      confirmedLadies: Number(r[COL.rl]) || 0,
      message: r[COL.note] || '',
      updatedAt: r[COL.updated] || '',
      inviteSent: String(r[COL.sent] || '').startsWith('Sent'),
      thankYouSent: String(r[COL.thanked] || '').startsWith('Sent'),
      reminderSent: String(r[COL.reminded] || '').includes('Sent'),
      attended: r[COL.attended] === 'Yes' || r[COL.attended] === true,
      postWeddingThankYouSent: String(r[COL.postThanked] || '').startsWith('Sent'),
      events: parseEventsCell_(r[18]),
      remarks: String(r[19] || ''),
      inviteUrl: link_(r[COL.token], r[COL.name])
    }));

    const stats = {
      totalGuests: guests.length,
      totalAllocated: guests.reduce((sum, g) => sum + g.gentsAllocated + g.ladiesAllocated, 0),
      invitesSent: guests.filter(g => g.inviteSent).length,
      attending: guests.filter(g => g.rsvpStatus === 'Yes').length,
      declined: guests.filter(g => g.rsvpStatus === 'No').length,
      pending: guests.filter(g => !g.rsvpStatus || g.rsvpStatus === 'Pending').length,
      confirmedGents: guests.filter(g => g.rsvpStatus === 'Yes').reduce((sum, g) => sum + g.confirmedGents, 0),
      confirmedLadies: guests.filter(g => g.rsvpStatus === 'Yes').reduce((sum, g) => sum + g.confirmedLadies, 0)
    };
    stats.totalConfirmed = stats.confirmedGents + stats.confirmedLadies;

    return output({ guests, stats, scriptVersion: 2 });
  }

  // 2b. Get & Add Warm Wishes / Duas (unified single sheet tab)
  if (p.action === 'get_wishes') {
    return output({ wishesTab: true, wishes: readAllWishes_() });
  }
  if (p.action === 'add_wish') {
    try {
      const wishItem = addWishRecord_(p.name, p.wish || p.text || p.message, p.source || 'Wish Wall');
      return output({ saved: true, wishesTab: true, wish: wishItem });
    } catch (err) {
      return output({ saved: false, error: err.message });
    }
  }

  // 3. Read single guest for index.html RSVP
  if (p.action === 'read_guest') {
    const token = p.token || '';
    try {
      const data = readWeddingInvite(token);
      return output(data);
    } catch(err) {
      return output({ error: err.message });
    }
  }

  if (p.action === 'remind_guest') {
    try {
      if (!/^[a-zA-Z0-9-]{12,80}$/.test(p.requestId || '')) throw Error('Missing reminder request ID.');
      return output(withLock_(() => {
        const { idx, row } = locate_(tab_(), p.token);
        if (!row[COL.phone] || row[COL.attending] === 'No') throw Error('This guest is not eligible for a reminder.');
        const cache = CacheService.getScriptCache();
        const key = 'reminder:' + row[COL.token] + ':' + p.requestId;
        if (!cache.get(key)) {
          sendSingleMessage_(row[COL.phone], reminderText(row[COL.name]));
          row[COL.reminded] = 'Sent (' + nowText_() + ')';
          writeRow_(tab_(), idx, row);
          cache.put(key, 'sent', 21600);
        }
        return {success: true, sentCount: 1};
      }));
    } catch (err) { return output({success: false, error: err.message}); }
  }

  if (p.action === 'thank_guest') {
    try {
      return output(withLock_(() => {
        const sheet = tab_();
        const { idx, row } = locate_(sheet, p.token);
        if (!row[COL.phone]) throw Error('This guest does not have a WhatsApp number.');
        if (String(row[COL.postThanked] || '').startsWith('Sent')) {
          return { success: true, sentCount: 0, status: 'Already sent' };
        }
        sendSingleMessage_(row[COL.phone], postWeddingThankYouText(row[COL.name]));
        row[COL.attended] = 'Yes';
        row[COL.postThanked] = 'Sent (' + nowText_() + ')';
        writeRow_(sheet, idx, row);
        return { success: true, sentCount: 1, status: 'Sent' };
      }));
    } catch (err) { return output({success: false, error: err.message}); }
  }

  // 4. Trigger manual morning reminders
  if (p.action === 'remind') {
    return output({ success: true, sentCount: sendManualMorningReminders_(false) });
  }

  if (p.action === 'send_thank_yous') {
    try {
      return output(sendPostWeddingThankYous_(p.includeConfirmed === '1', false));
    } catch (err) { return output({ success: false, error: err.message }); }
  }

  if (p.action === 'get_schedule') {
    return output({ success: true, schedule: getSchedule_() });
  }

  if (p.action === 'save_schedule') {
    return output(saveSchedule_(p));
  }

  if (p.action === 'edit_guest') {
    try {
      return output(editGuestRecord_({
        token: p.token || p.id,
        name: p.name,
        phone: p.phone,
        g: p.g,
        l: p.l,
        events: p.events,
        remarks: p.remarks,
        attended: p.attended === 'true' ? true : (p.attended === 'false' ? false : undefined)
      }));
    } catch (err) { return output({ success: false, error: err.message }); }
  }

  // 5. Create invite via GET / JSONP
  if (p.action === 'create_invite') {
    try {
      return output(createWeddingInviteDirect({
        name: p.name,
        phone: p.phone,
        g: p.g,
        l: p.l,
        events: p.events || '',
        remarks: p.remarks || '',
        importOnly: p.importOnly === 'true' || p.importOnly === '1',
        skipWhatsApp: p.skipWhatsApp === 'true' || p.skipWhatsApp === '1',
        siteUrl: p.siteUrl || ''
      }));
    } catch(err) {
      return output({ success: false, error: err.message });
    }
  }

  // 6. Delete guest via GET / JSONP
  if (p.action === 'delete_guest') {
    const token = p.token || p.id;
    const sheet = tab_();
    const records = sheet.getDataRange().getValues();
    for (let i = 1; i < records.length; i++) {
      if (records[i][COL.token] === token) {
        sheet.deleteRow(i + 1);
        return output({ success: true, deleted: true });
      }
    }
    return output({ success: false, error: 'Guest not found' });
  }

  // 7. Send single WhatsApp invite via GET / JSONP
  if (p.action === 'send_invite') {
    const token = p.token || p.id;
    const sheet = tab_();
    try {
      const { idx, row } = locate_(sheet, token);
      const url = link_(row[COL.token], row[COL.name], p.siteUrl || '');
      const g = row[COL.g];
      const l = row[COL.l];
      const inviteMsg = invitationText(row[COL.name], g, l, url);

      sendSingleMessage_(row[COL.phone], inviteMsg);
      row[COL.sent] = 'Sent';
      writeRow_(sheet, idx, row);
      return output({ success: true, status: 'Sent' });
    } catch (err) {
      return output({ success: false, error: err.message });
    }
  }

  // Default ping
  return output({ status: 'active', scriptVersion: 2, message: 'Wedding Google Spreadsheet API is ready.' });
}
