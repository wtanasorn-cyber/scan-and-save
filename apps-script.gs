/**
 * Scan & Save data collector (Google Sheet + Apps Script)
 * 1) Create a Google Sheet. 2) Extensions > Apps Script, paste this file, Save.
 * 3) Deploy > New deployment > type "Web app": Execute as "Me", Who has access "Anyone".
 * 4) Copy the web app URL (ends with /exec) and paste it into SHEET_URL in index.html.
 * Each event becomes one row in the "events" tab. The dashboard reads the last 3000 rows.
 */
const TAB = 'events';
const TYPES = ['scan', 'search', 'navigate', 'compare', 'feedback'];
const HEAD = ['time', 'session', 'type', 'search text', 'found', 'category', 'zone', 'product', 'satisfaction', 'problems', 'wants', 'raw'];

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(TAB);
  if (!sh) { sh = ss.insertSheet(TAB); sh.appendRow(HEAD); sh.setFrozenRows(1); }
  return sh;
}

function doPost(e) {
  try {
    const body = (e && e.postData && e.postData.contents) || '';
    if (body.length > 4000) return out_('too big');
    const ev = JSON.parse(body);
    if (TYPES.indexOf(ev.type) < 0) return out_('bad type');
    const s = v => String(v == null ? '' : v).slice(0, 200);
    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sheet_().appendRow([
        new Date(Number(ev.t) || Date.now()), s(ev.sid), ev.type, s(ev.q),
        ev.found === undefined ? '' : !!ev.found, s(ev.cat), s(ev.zone), s(ev.pid),
        ev.sat || '', (ev.probs || []).map(s).join(', '), (ev.wants || []).map(s).join(', '),
        JSON.stringify(ev)
      ]);
    } finally { lock.releaseLock(); }
    return out_('ok');
  } catch (err) { return out_('error'); }
}

function doGet() {
  const sh = sheet_();
  const last = sh.getLastRow();
  const from = Math.max(2, last - 2999);
  const rows = last >= 2 ? sh.getRange(from, 12, last - from + 1, 1).getValues() : [];
  const events = [];
  rows.forEach(r => { try { events.push(JSON.parse(r[0])); } catch (x) {} });
  return ContentService.createTextOutput(JSON.stringify(events)).setMimeType(ContentService.MimeType.JSON);
}

function out_(t) { return ContentService.createTextOutput(t); }
