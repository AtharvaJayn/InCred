/**
 * Audit form -> Google Sheet receiver.
 *
 * Paste this whole file into the sheet's Apps Script editor (Extensions > Apps Script), save, then
 * Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone. Copy the Web app URL
 * (ends in /exec) into react-app/src/config.js as SHEET_ENDPOINT and rebuild.
 *
 * Each submission becomes one row. Values are matched to columns by header name, so you can reorder
 * or add columns in the sheet freely; a column whose header isn't listed below just stays empty.
 */

// Header in the sheet -> field name sent by the website.
const COLUMNS = {
  'Submitted at': '_time',
  'Name': 'name',
  'Email': 'email',
  'LinkedIn': 'linkedin',
  'Role': 'role',
  'Firm type': 'firm',
  'Primary market': 'market',
  'Posting frequency': 'freq',
  'Monthly budget': 'budget',
  'Time per month': 'time',
  'What I want LinkedIn to produce': 'goal',
  'Worth it in six months': 'six',
  'Next step shown': 'route',
  'Page': 'page',
};

// Optional: put an email address here to get an email for every new request (Google asks for one
// extra permission the first time). Leave empty for no emails.
const NOTIFY_EMAIL = '';

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.website) return json_({ ok: true });                 // hidden spam-trap field was filled: a bot
  if (!p.name || !p.email || !p.linkedin) return json_({ ok: false, error: 'missing fields' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = sheet_();
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const row = headers.map((h) => {
      const key = COLUMNS[String(h).trim()];
      if (!key) return '';
      return key === '_time' ? new Date() : clean_(p[key]);
    });
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }

  if (NOTIFY_EMAIL) {
    MailApp.sendEmail(NOTIFY_EMAIL, 'New audit request: ' + clean_(p.name),
      Object.keys(COLUMNS).filter((h) => COLUMNS[h] !== '_time')
        .map((h) => h + ': ' + clean_(p[COLUMNS[h]])).join('\n'));
  }
  return json_({ ok: true });
}

// Opening the /exec URL in a browser shows this, so you can check the deployment is live.
function doGet() {
  return json_({ ok: true, message: 'Audit form endpoint is live.' });
}

// The first tab. While it has no answers yet, its header row is (re)written from COLUMNS; after that,
// any header listed in COLUMNS but missing from the sheet is added as a new column at the end.
function sheet_() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  const wanted = Object.keys(COLUMNS);
  if (sheet.getLastRow() <= 1) {
    sheet.getRange(1, 1, 1, wanted.length).setValues([wanted]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    return sheet;
  }
  const have = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map((h) => String(h).trim());
  wanted.filter((h) => have.indexOf(h) === -1).forEach((h) => {
    sheet.getRange(1, sheet.getLastColumn() + 1).setValue(h).setFontWeight('bold');
  });
  return sheet;
}

// Trim, cap the length, and stop text that starts with = + - @ being run as a spreadsheet formula.
function clean_(v) {
  const s = String(v == null ? '' : v).trim().slice(0, 2000);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
