/**
 * Wedding RSVP backend — Google Apps Script bound to a Google Sheet.
 *
 * Each RSVP becomes one row in the "RSVPs" tab. Aadhaar files are saved to a
 * private Drive folder as <ID>_1.jpg, <ID>_2.pdf, ... where ID is the number in
 * the sheet's first column. The ID is assigned once and never changes, so
 * sorting/filtering/deleting rows never breaks the link between a row and its files.
 *
 * Setup: see SETUP.md in this folder.
 */

// Optional: the ID of an existing Google Sheet to write to (the long part of its address,
// /spreadsheets/d/<ID>/edit). Leave '' and `setup` creates a "Wedding RSVPs" Sheet in your Drive
// (or uses the Sheet the script was opened from) and remembers it.
const SHEET_ID = '';
const SHEET_TITLE = 'Wedding RSVPs';
const SHEET_NAME = 'RSVPs';
const FOLDER_NAME = 'Wedding RSVP – Aadhaar (private)';
const MAX_GUESTS = 5;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'application/pdf': 'pdf' };
const HEADERS = [
  'ID', 'Submitted', 'Name', 'Phone', 'Attendance', 'Guests',
  'Driver accommodation', 'Message', 'Aadhaar files', 'Invite',
];

function doPost(e) {
  try {
    const data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const rsvp = validate(data);

    // Hand out the next ID under a lock so two guests submitting at once never share one
    const lock = LockService.getScriptLock();
    lock.waitLock(30000);
    let id;
    try {
      const props = PropertiesService.getScriptProperties();
      id = Number(props.getProperty('nextId') || '1');
      props.setProperty('nextId', String(id + 1));
    } finally {
      lock.releaseLock();
    }

    const folder = getFolder();
    const links = rsvp.files.map(function (f, i) {
      const blob = Utilities.newBlob(f.bytes, f.type, id + '_' + (i + 1) + '.' + ALLOWED_TYPES[f.type]);
      return folder.createFile(blob).getUrl();
    });

    getSheet().appendRow([
      id, new Date(), rsvp.name, "'" + rsvp.phone, rsvp.attending, rsvp.guests,
      rsvp.driverAccommodation, rsvp.message, links.join('\n'), rsvp.invite,
    ]);

    return json({ ok: true, id: id });
  } catch (err) {
    return json({ ok: false, error: err && err.userMessage ? err.message : 'Your RSVP could not be saved. Please try again.' });
  }
}

// Visiting the URL in a browser just confirms the script is live (shares nothing).
function doGet() {
  return json({ ok: true, status: 'RSVP endpoint is running' });
}

function validate(d) {
  const fail = function (msg) { const e = new Error(msg); e.userMessage = true; throw e; };
  const name = String(d.name || '').trim();
  const attending = String(d.attending || '').trim();
  const message = String(d.message || '').trim().slice(0, 1000);

  // Valid Indian mobile: 10 digits starting 6–9 (a leading +91 / 91 / 0 is accepted and dropped)
  let phone = String(d.phone || '').replace(/[\s-]/g, '');
  if (/^\+?\d+$/.test(phone)) {
    phone = phone.replace(/^\+/, '');
    if (phone.length === 12 && phone.indexOf('91') === 0) phone = phone.slice(2);
    else if (phone.length === 11 && phone.charAt(0) === '0') phone = phone.slice(1);
  }

  if (!name || name.length > 120) fail('Please enter your name.');
  if (!/^[6-9]\d{9}$/.test(phone)) fail('Please enter a valid 10-digit mobile number.');
  if (attending !== 'Joyfully attending' && attending !== 'Unable to attend') fail('Please choose your attendance.');

  const isAttending = attending === 'Joyfully attending';
  const guests = isAttending ? Number(d.guests) : 0;
  if (isAttending && (!Number.isInteger(guests) || guests < 1 || guests > MAX_GUESTS)) {
    fail('Guests attending must be between 1 and ' + MAX_GUESTS + '.');
  }

  const raw = isAttending && Array.isArray(d.aadhaar) ? d.aadhaar : [];
  if (isAttending && raw.length !== guests) fail('Aadhaar details are missing for some guests.');
  const files = raw.map(function (f) {
    if (!f || !ALLOWED_TYPES[f.type] || typeof f.data !== 'string') fail('Aadhaar files must be JPG, PNG or PDF.');
    const bytes = Utilities.base64Decode(f.data);
    if (bytes.length > MAX_FILE_BYTES) fail('Each Aadhaar file must be under 5 MB.');
    return { type: f.type, bytes: bytes };
  });

  return {
    name: name,
    phone: phone,
    attending: attending,
    guests: guests,
    driverAccommodation: isAttending && d.driverAccommodation === 'Yes' ? 'Yes' : 'No',
    message: message,
    files: files,
    // which invite link was used (bride's or groom's); both share this one sheet
    invite: d.invite === 'Groom' ? 'Groom' : 'Bride',
  };
}

function getSheet() {
  const ss = getSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

// The RSVP spreadsheet: SHEET_ID if set, else the one remembered from setup, else the Sheet this
// script is attached to, else a new private "Wedding RSVPs" Sheet in your Drive (created once).
function getSpreadsheet() {
  if (SHEET_ID) return SpreadsheetApp.openById(SHEET_ID);
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('sheetId');
  if (savedId) {
    try { return SpreadsheetApp.openById(savedId); } catch (e) { /* deleted — make a new one */ }
  }
  const ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.create(SHEET_TITLE);
  props.setProperty('sheetId', ss.getId());
  return ss;
}

// Private folder in the owner's Drive, created on first use. Never shared.
function getFolder() {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty('folderId');
  if (savedId) {
    try { return DriveApp.getFolderById(savedId); } catch (e) { /* deleted — make a new one */ }
  }
  const folder = DriveApp.createFolder(FOLDER_NAME);
  props.setProperty('folderId', folder.getId());
  return folder;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/**
 * ⚠ Deletes ALL RSVPs: every row under the header, and every file in the Aadhaar folder (moved to
 * Drive's Bin, recoverable for 30 days). Then numbering restarts at 1. For clearing test data before
 * the invites go out. Do NOT run once real RSVPs have arrived.
 * Run from the editor: ▶ Run → clearAllRsvps
 */
function clearAllRsvps() {
  const sheet = getSheet();
  const rows = sheet.getLastRow() - 1;
  if (rows > 0) {
    // Sheets won't delete every non-frozen row, so add one blank row to keep first
    sheet.insertRowAfter(sheet.getLastRow());
    sheet.deleteRows(2, rows);
  }

  const files = getFolder().getFiles();
  let n = 0;
  while (files.hasNext()) {
    files.next().setTrashed(true);
    n++;
  }

  PropertiesService.getScriptProperties().setProperty('nextId', '1');
  Logger.log('Deleted ' + rows + ' RSVP row(s) and ' + n + ' file(s). Next RSVP will get ID 1.');
}

/**
 * Reset the RSVP numbering (run from the editor: ▶ Run → resetIds).
 * The next ID becomes one more than the highest ID still in the sheet, so if you've deleted all
 * the test rows, numbering starts again at 1. Delete the test Aadhaar files from the Drive folder
 * too, so new files (1_1.jpg …) don't share names with old ones.
 */
function resetIds() {
  const sheet = getSheet();
  const rows = sheet.getLastRow() - 1; // minus the header row
  let maxId = 0;
  if (rows > 0) {
    sheet.getRange(2, 1, rows, 1).getValues().forEach(function (r) {
      const n = Number(r[0]);
      if (n > maxId) maxId = n;
    });
  }
  PropertiesService.getScriptProperties().setProperty('nextId', String(maxId + 1));
  Logger.log('Next RSVP will get ID ' + (maxId + 1));
}

/** Run once from the editor (▶ Run → setup) to create the sheet tab and Drive folder and grant permissions. */
function setup() {
  getSheet();
  const folder = getFolder();
  Logger.log('Ready. Sheet: ' + getSheet().getParent().getUrl());
  Logger.log('Ready. Aadhaar folder: ' + folder.getUrl());
}
