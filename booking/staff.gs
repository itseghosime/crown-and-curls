// Deploy this bridge in the same bound project as diary.gs.
const STAFF_COLUMNS = ['Booking reference', 'Staff action'];
const STAFF_MESSAGES_TAB = 'Booking messages';
const STAFF_MESSAGE_HEADERS = ['Key', 'Booking reference', 'Recipient', 'Subject', 'Message', 'State', 'Updated'];
const STAFF_OWNERS = ['STAFF_SPREADSHEET_ID', 'STAFF_RESPONSE_TAB_ID'];

function prepareStaffPortal() {
  const message = withDiaryLock_(() => {
    const sheet = SpreadsheetApp.getActiveSpreadsheet();
    const id = PropertiesService.getDocumentProperties().getProperty('CROWN_AND_CURLS_RESPONSE_TAB');
    const tab = sheet.getSheets().find(candidate => String(candidate.getSheetId()) === id);
    if (!tab) throw new Error('Set up the Form response tab from the Salon diary menu first.');
    staffColumns_(tab);
    PropertiesService.getScriptProperties().setProperties({
      [STAFF_OWNERS[0]]: sheet.getId(),
      [STAFF_OWNERS[1]]: id
    });
    return 'The Sheet is ready for the staff portal.';
  });
  console.log(message);
}

function doPost(event) {
  const reply = value => ContentService.createTextOutput(JSON.stringify(value)).setMimeType(ContentService.MimeType.JSON);
  const request = verifyStaffRequest_(event);
  if (!request) return reply({ ok: false, message: 'Access denied.' });

  try {
    return reply(
      withDiaryLock_(() => {
        useStaffNonce_(request);
        const { sheet, tab } = staffSheets_();
        if (request.command === 'list') return { ok: true, ...staffDiary_(sheet, tab) };
        if (request.command !== 'action') throw new Error('Unknown staff command.');
        return { ok: true, ...staffAction_(sheet, tab, request.input) };
      })
    );
  } catch (error) {
    return reply({ ok: false, message: String(error.message || 'The booking action could not be completed.').slice(0, 300) });
  }
}

function verifyStaffRequest_(event) {
  const body = event?.postData?.contents;
  const key = PropertiesService.getScriptProperties().getProperty('STAFF_BRIDGE_SECRET');
  if (!key || key.length < 32 || !body || body.length > 10000) return null;
  try {
    const { payload, signature } = JSON.parse(body);
    if (typeof payload !== 'string' || typeof signature !== 'string' || !/^[0-9a-f]{64}$/.test(signature)) return null;
    const expected = staffHex_(Utilities.computeHmacSha256Signature(payload, key, Utilities.Charset.UTF_8));
    let mismatch = 0;
    for (let i = 0; i < expected.length; i++) mismatch |= expected.charCodeAt(i) ^ signature.charCodeAt(i);
    if (mismatch) return null;
    const request = JSON.parse(payload);
    if (!Number.isSafeInteger(request.time) || Math.abs(Date.now() - request.time) > 90000) return null;
    if (typeof request.nonce !== 'string' || !/^[0-9a-f-]{36}$/.test(request.nonce)) return null;
    return request;
  } catch {
    return null;
  }
}

function staffHex_(bytes) {
  return bytes.map(byte => ((byte + 256) % 256).toString(16).padStart(2, '0')).join('');
}

function useStaffNonce_(request) {
  const settings = PropertiesService.getScriptProperties();
  const now = Date.now();
  const recent = JSON.parse(settings.getProperty('STAFF_RECENT_NONCES') || '[]').filter(([, until]) => until > now);
  if (recent.some(([nonce]) => nonce === request.nonce)) throw new Error('This request has already run. Refresh the diary.');
  if (recent.length >= 120) throw new Error('The diary is busy. Try again shortly.');
  recent.push([request.nonce, request.time + 91000]);
  settings.setProperty('STAFF_RECENT_NONCES', JSON.stringify(recent));
}

function staffSheets_() {
  const properties = PropertiesService.getScriptProperties().getProperties();
  const [sheetId, tabId] = STAFF_OWNERS.map(key => properties[key]);
  if (!sheetId || !tabId) throw new Error('Set up the staff portal in the booking Sheet first.');
  const sheet = SpreadsheetApp.openById(sheetId);
  const tab = sheet.getSheets().find(candidate => String(candidate.getSheetId()) === tabId);
  if (!tab) throw new Error('The configured Form response tab is missing.');
  return { sheet, tab };
}

function staffColumns_(tab) {
  const titles = headers_(tab);
  const index = titles.indexOf(STAFF_COLUMNS[0]);
  if (index < 0 && !titles.includes(STAFF_COLUMNS[1])) {
    tab.getRange(1, titles.length + 1, 1, STAFF_COLUMNS.length).setValues([STAFF_COLUMNS]);
    return titles.length + 1;
  }
  if (index < 0 || titles[index + 1] !== STAFF_COLUMNS[1]) throw new Error('Keep the two staff columns together.');
  return index + 1;
}

function staffRecords_(tab) {
  const meta = staffColumns_(tab);
  const titles = headers_(tab);
  const first = bookingColumn_(tab);
  if (tab.getLastRow() < 2) return [];
  const values = tab.getRange(2, 1, tab.getLastRow() - 1, titles.length).getValues();
  const emailColumn = titles.indexOf('Email address');
  if (emailColumn < 0) throw new Error('The response tab has no email column.');
  const records = [];
  values.forEach((cells, index) => {
    if (!cells[emailColumn]) return;
    const rowNumber = index + 2;
    if (!cells[meta - 1]) {
      cells[meta - 1] = Utilities.getUuid();
      tab.getRange(rowNumber, meta).setValue(cells[meta - 1]);
    }
    records.push(staffRecord_(tab, rowNumber, first, meta, titles, cells));
  });
  return records;
}

function staffRecord_(tab, rowNumber, first, meta, titles, cells) {
  const row = diaryRow_(tab, rowNumber, first, titles, cells);
  row.staffMeta = meta;
  const value = name => String(cells[titles.indexOf(name)] || '');
  const date = cell => (cell instanceof Date && Number.isFinite(cell.getTime()) ? cell.toISOString() : '');
  const id = String(cells[meta - 1]);
  const revision = staffHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(cells), Utilities.Charset.UTF_8));
  const booking = {
    id,
    revision,
    received: date(cells[titles.indexOf('Timestamp')]),
    customer: value('Name'),
    email: value('Email address').trim(),
    service: value('Requested style') || 'Style to discuss',
    preferred: value('Preferred days and times'),
    details: value('Details for the stylist'),
    kind: row.action === 'Report a problem' ? 'complaint' : row.action === 'Change or cancel' ? 'change' : 'appointment',
    status: !row.status ? 'Pending' : row.status === 'Pending calendar write' ? 'Needs review' : row.status,
    stylist: String(row.stylist || ''),
    start: date(row.confirmedStart),
    end: date(row.confirmedEnd),
    proposedStart: date(row.start),
    proposedEnd: date(row.end),
    notification: '',
    hasEvent: Boolean(row.eventId),
    retryable: row.status === 'Pending calendar write'
  };
  return { row, booking };
}

function staffDiary_(sheet, tab) {
  const messages = sheet.getSheetByName(STAFF_MESSAGES_TAB);
  const states = new Map();
  if (messages?.getLastRow() > 1) {
    messages
      .getRange(2, 1, messages.getLastRow() - 1, STAFF_MESSAGE_HEADERS.length)
      .getValues()
      .forEach(cells => {
        states.set(String(cells[1]), String(cells[5]));
      });
  }
  const calendars = sheet.getSheetByName(CALENDAR_TAB);
  const stylists =
    calendars?.getLastRow() > 1
      ? calendars
          .getRange(2, 1, calendars.getLastRow() - 1, 2)
          .getDisplayValues()
          .filter(([name, id]) => name && id)
          .map(([name]) => name)
      : [];
  const bookings = staffRecords_(tab)
    .map(({ booking }) => ({ ...booking, notification: states.get(booking.id) || '' }))
    .reverse();
  return { bookings, stylists, emailEnabled: staffEmailEnabled_() };
}

function staffAction_(sheet, tab, input) {
  const record = staffRecords_(tab).find(({ booking }) => booking.id === input?.id);
  if (!record) throw new Error('This request is no longer in the diary.');
  const { row, booking } = record;
  if (booking.revision !== input.revision) throw new Error('This request has changed. Refresh the diary and review the latest details.');
  const note = typeof input.note === 'string' ? input.note.trim().slice(0, 500) : '';
  const previousStart = booking.start;
  const pending = !row.status || row.status === 'Pending';
  let message;
  let notification = '';

  switch (input.action) {
    case 'confirm': {
      if (booking.kind !== 'appointment' || !(pending || ['Confirmed', 'Pending calendar write'].includes(row.status))) {
        throw new Error('This request cannot be confirmed.');
      }
      setStaffTime_(row, input);
      message = confirmDiaryBooking_(sheet, row);
      // Read back the actual calendar state. A refresh or conflict is never an approval.
      const current = currentStaffRecord_(tab, row).booking;
      if (current.status === 'Confirmed' && current.start === row.start.toISOString() && current.end === row.end.toISOString()) {
        row.tab.getRange(row.rowNumber, row.first, 1, 3).setValues([[row.stylist, row.start, row.end]]);
        if (current.start !== previousStart || current.end !== booking.end) notification = previousStart ? 'Moved' : 'Confirmed';
        return notifyStaffAction_(sheet, current, notification, note, message, booking.revision);
      }
      return { message };
    }
    case 'offer':
      if (!pending || booking.kind !== 'appointment') throw new Error('Choose a pending appointment request.');
      if (!staffEmailEnabled_())
        throw new Error('Enable booking emails before sending a time offer. You can also email the customer directly.');
      setStaffTime_(row, input);
      if (hasCalendarConflict_(stylistCalendar_(sheet, row.stylist), row.start, row.end)) {
        throw new Error('This stylist is busy during the proposed time. Pick another time.');
      }
      row.tab.getRange(row.rowNumber, row.first, 1, 3).setValues([[row.stylist, row.start, row.end]]);
      message = 'Alternative time queued for email. The request is still pending.';
      notification = 'Time offered';
      break;
    case 'decline':
      if (!pending || booking.kind === 'complaint') throw new Error('Only a pending appointment or change can be declined.');
      row.tab.getRange(row.rowNumber, row.first + 3).setValue('Declined');
      message = 'Request declined.';
      notification = 'Declined';
      break;
    case 'cancel':
      if (!row.eventId || !['Confirmed', 'Needs review'].includes(row.status))
        throw new Error('Choose the original confirmed appointment.');
      message = cancelDiaryBooking_(row);
      notification = 'Cancelled';
      break;
    case 'refresh':
      if (!row.eventId || row.status === 'Cancelled') throw new Error('Choose an active appointment with a Calendar event.');
      return { message: refreshDiaryBooking_(row) };
    case 'resolve':
      if (!pending || booking.kind === 'appointment') throw new Error('Choose a pending change request or visit report.');
      row.tab.getRange(row.rowNumber, row.first + 3).setValue('Resolved');
      message = booking.kind === 'complaint' ? 'Visit report marked resolved.' : 'Change request marked resolved.';
      break;
    default:
      throw new Error('Unknown booking action.');
  }

  row.tab.getRange(row.rowNumber, row.staffMeta + 1).setValue(Utilities.getUuid());
  return notifyStaffAction_(sheet, currentStaffRecord_(tab, row).booking, notification, note, message, booking.revision);
}

function currentStaffRecord_(tab, row) {
  const titles = headers_(tab);
  const cells = tab.getRange(row.rowNumber, 1, 1, titles.length).getValues()[0];
  return staffRecord_(tab, row.rowNumber, row.first, row.staffMeta, titles, cells);
}

function setStaffTime_(row, { stylist, start, end }) {
  if (typeof stylist !== 'string' || !stylist.trim() || stylist.length > 100) throw new Error('Choose a stylist.');
  const from = new Date(start);
  const until = new Date(end);
  if (!(from > new Date() && until > from)) throw new Error('Enter a future start and an end after it.');
  Object.assign(row, { stylist, start: from, end: until });
}

function staffEmailEnabled_() {
  return typeof queueStaffEmail_ === 'function' && PropertiesService.getScriptProperties().getProperty('STAFF_BOOKING_EMAIL') === '1';
}

function notifyStaffAction_(sheet, booking, type, note, message, previousRevision) {
  if (!type) return { message };
  if (!staffEmailEnabled_()) return { message: message + ' Email the customer from the request details.' };
  try {
    const queued = queueStaffEmail_(sheet, booking, type, note, previousRevision);
    return { message: queued ? message + (message.includes('queued') ? '' : ' Customer email queued.') : message };
  } catch {
    return { message: message + ' Email could not be queued. Contact the customer directly.', deliveryIssue: true };
  }
}
