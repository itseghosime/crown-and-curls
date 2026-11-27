const BOOKING_ZONE = 'Africa/Lagos';
const CALENDAR_TAB = 'Stylist calendars';
const REQUEST_COLUMNS = ['What would you like to do?', 'Requested style', 'Email address'];
const BOOKING_COLUMNS = [
  'Stylist',
  'Proposed start',
  'Proposed end',
  'Booking status',
  'Calendar event ID',
  'Calendar ID',
  'Confirmed start',
  'Confirmed end'
];

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Salon diary')
    .addItem('Set up selected response tab', 'configureSalonDiary')
    .addSeparator()
    .addItem('Confirm or move selected booking', 'confirmSalonBooking')
    .addItem('Cancel selected booking', 'cancelSalonBooking')
    .addItem('Refresh selected booking from Calendar', 'refreshSalonBooking')
    .addToUi();
}

function configureSalonDiary() {
  diaryAction_(() => {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const tab = spreadsheet.getActiveSheet();
    const settings = PropertiesService.getDocumentProperties();
    const formId = settings.getProperty('CROWN_AND_CURLS_FORM_ID');
    const formUrl = tab.getFormUrl();
    if (!formId || !formUrl || FormApp.openByUrl(formUrl).getId() !== formId) {
      throw new Error('Select the response tab linked to the Crown & Curls form.');
    }

    const titles = headers_(tab);
    if (!REQUEST_COLUMNS.every(title => titles.includes(title))) {
      throw new Error('The form response headers are missing. Submit a test request and retry.');
    }
    const previousTab = settings.getProperty('CROWN_AND_CURLS_RESPONSE_TAB');
    if (previousTab && previousTab !== String(tab.getSheetId())) {
      throw new Error('A different response tab already owns this diary.');
    }
    if (!BOOKING_COLUMNS.some(title => titles.includes(title))) {
      tab.getRange(1, titles.length + 1, 1, BOOKING_COLUMNS.length).setValues([BOOKING_COLUMNS]);
    }
    const first = bookingColumn_(tab);
    for (const offset of [1, 2, 6, 7]) {
      tab.getRange(2, first + offset, tab.getMaxRows() - 1).setNumberFormat('yyyy-mm-dd hh:mm');
    }
    spreadsheet.setSpreadsheetTimeZone(BOOKING_ZONE);
    if (!spreadsheet.getSheetByName(CALENDAR_TAB)) {
      const calendars = spreadsheet.insertSheet(CALENDAR_TAB);
      calendars.getRange(1, 1, 3, 2).setValues([
        ['Stylist', 'Calendar ID'],
        ['Joy', ''],
        ['Osas', '']
      ]);
    }
    settings.setProperty('CROWN_AND_CURLS_RESPONSE_TAB', String(tab.getSheetId()));
    return 'Response tab ready. Enter the two calendar IDs in Stylist calendars.';
  });
}

function confirmSalonBooking() {
  diaryAction_(() => confirmDiaryBooking_(SpreadsheetApp.getActiveSpreadsheet(), selectedBooking_()));
}

function confirmDiaryBooking_(spreadsheet, row) {
  if (row.action !== 'Request an appointment') {
    throw new Error('Find the original appointment row to make this change.');
  }
  if (['Cancelled', 'Declined', 'Resolved', 'Needs review'].includes(row.status)) {
    throw new Error('This booking is closed or needs review. Check the diary before taking another request.');
  }
  const start = row.start;
  const end = row.end;
  if (!(start instanceof Date && end instanceof Date && end > start && start > new Date())) {
    throw new Error('Enter a future proposed start and a later proposed end as Sheet date/time values.');
  }
  const calendarId = stylistCalendar_(spreadsheet, row.stylist);
  if (row.calendarId && row.calendarId !== calendarId) {
    throw new Error(
      'This row already belongs to another calendar. To switch stylists, cancel the original booking and use a fresh request.'
    );
  }
  const current = fetchBookingEvent_(row);
  if (current?.status === 'cancelled' || (current && !current.start?.dateTime) || (!current && row.confirmedStart)) {
    writeBooking_(row, 'Needs review');
    return 'Calendar no longer has this booking. Review it before confirming another slot.';
  }
  if (current && sameTime_(current, start, end)) {
    writeBooking_(row, 'Confirmed', current);
    return 'This appointment is already on the calendar. The Sheet is up to date.';
  }
  if (current && !sameTime_(current, row.confirmedStart, row.confirmedEnd)) {
    writeBooking_(row, 'Confirmed', current);
    return 'Calendar already has different confirmed times. The Sheet now shows them. Review them before requesting a move.';
  }

  if (hasCalendarConflict_(calendarId, start, end, current?.id)) {
    throw new Error('This stylist is busy during the proposed time. Pick another time.');
  }

  // Write the event identity before the API call so retries can recover a successful insert.
  if (!row.eventId) {
    row.eventId = Utilities.getUuid().replace(/-/g, '');
    row.calendarId = calendarId;
    row.tab
      .getRange(row.rowNumber, row.first, 1, 6)
      .setValues([[row.stylist, start, end, 'Pending calendar write', row.eventId, row.calendarId]]);
    SpreadsheetApp.flush();
  }
  const times = {
    start: { dateTime: start.toISOString(), timeZone: BOOKING_ZONE },
    end: { dateTime: end.toISOString(), timeZone: BOOKING_ZONE }
  };
  const event = current
    ? Calendar.Events.patch(times, calendarId, current.id, {}, { 'If-Match': current.etag })
    : Calendar.Events.insert(
        {
          ...times,
          id: row.eventId,
          summary: String(row.style || 'Salon appointment').slice(0, 120),
          transparency: 'opaque',
          visibility: 'private'
        },
        calendarId
      );
  writeBooking_(row, 'Confirmed', event);
  return current ? 'Appointment moved in Calendar and the Sheet.' : 'Appointment confirmed in Calendar and the Sheet.';
}

function cancelSalonBooking() {
  diaryAction_(() => cancelDiaryBooking_(selectedBooking_()));
}

function cancelDiaryBooking_(row) {
  if (!row.eventId || !row.calendarId) throw new Error('Select the original row with a linked calendar booking.');
  const event = fetchBookingEvent_(row);
  if (event && event.status !== 'cancelled') {
    Calendar.Events.remove(row.calendarId, event.id, {}, { 'If-Match': event.etag });
  }
  writeBooking_(row, 'Cancelled');
  return 'Appointment cancelled in Calendar and the Sheet.';
}

function refreshSalonBooking() {
  diaryAction_(() => refreshDiaryBooking_(selectedBooking_()));
}

function refreshDiaryBooking_(row) {
  if (!row.eventId || !row.calendarId) throw new Error('This request has no linked calendar booking yet.');
  const event = fetchBookingEvent_(row);
  if (event && event.status !== 'cancelled' && event.start?.dateTime && event.end?.dateTime) {
    writeBooking_(row, 'Confirmed', event);
    return 'Confirmed times refreshed from Calendar.';
  }
  if (row.status === 'Cancelled') return 'The Calendar booking is cancelled.';
  if (!event && row.status === 'Pending calendar write') return 'No event is visible yet. Retry confirmation on this row.';
  writeBooking_(row, 'Needs review');
  return 'The calendar event is missing, cancelled or no longer a timed appointment. Review this request.';
}

function diaryAction_(callback) {
  let message;
  try {
    message = withDiaryLock_(callback);
  } catch (error) {
    message = error.message;
  }
  SpreadsheetApp.getUi().alert(message);
}

function withDiaryLock_(callback) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    return callback();
  } finally {
    try {
      SpreadsheetApp.flush();
    } finally {
      lock.releaseLock();
    }
  }
}

function headers_(tab) {
  return tab.getRange(1, 1, 1, tab.getLastColumn()).getDisplayValues()[0];
}

function bookingColumn_(tab) {
  const titles = headers_(tab);
  const first = titles.indexOf(BOOKING_COLUMNS[0]);
  if (first < 0 || !BOOKING_COLUMNS.every((title, index) => titles[first + index] === title)) {
    throw new Error('Run Salon diary setup and keep the booking columns together.');
  }
  return first + 1;
}

function selectedBooking_() {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  const range = spreadsheet.getActiveRange();
  if (!range) throw new Error('Select one request row.');
  const tab = range.getSheet();
  const allowed = PropertiesService.getDocumentProperties().getProperty('CROWN_AND_CURLS_RESPONSE_TAB');
  if (allowed !== String(tab.getSheetId()) || range.getRow() < 2 || range.getNumRows() !== 1) {
    throw new Error('Select one request row in the configured response tab.');
  }

  const titles = headers_(tab);
  const values = tab.getRange(range.getRow(), 1, 1, titles.length).getValues()[0];
  return diaryRow_(tab, range.getRow(), bookingColumn_(tab), titles, values);
}

function diaryRow_(tab, rowNumber, first, titles, values) {
  const [stylist, start, end, status, eventId, calendarId, confirmedStart, confirmedEnd] = values.slice(first - 1);
  if (!values[titles.indexOf('Email address')]) throw new Error('Select a submitted request.');
  return {
    tab,
    rowNumber,
    first,
    stylist,
    start,
    end,
    status,
    eventId,
    calendarId,
    confirmedStart,
    confirmedEnd,
    action: values[titles.indexOf(REQUEST_COLUMNS[0])],
    style: values[titles.indexOf(REQUEST_COLUMNS[1])]
  };
}

function stylistCalendar_(spreadsheet, stylist) {
  const settings = spreadsheet.getSheetByName(CALENDAR_TAB);
  const rows = settings.getRange(2, 1, settings.getLastRow() - 1, 2).getDisplayValues();
  const identity = value => String(value).trim().toLowerCase();
  const matches = rows.filter(([name]) => identity(name) === identity(stylist));
  const id = matches[0]?.[1]?.trim();
  if (!identity(stylist) || !id || id === 'primary' || matches.length !== 1) {
    throw new Error('Enter a stylist with one explicit Calendar ID in the Stylist calendars tab.');
  }
  if (rows.filter(([, calendar]) => identity(calendar) === identity(id)).length !== 1) {
    throw new Error('Each stylist needs a separate calendar.');
  }
  return id;
}

function fetchBookingEvent_(row) {
  if (!row.eventId || !row.calendarId) return null;
  try {
    return Calendar.Events.get(row.calendarId, row.eventId);
  } catch (error) {
    if (!/\b(?:not found|gone|resource has been deleted|404|410)\b/i.test(error.message)) throw error;
    // Check that the diary itself is accessible before treating a missing event as absent.
    Calendar.Events.list(row.calendarId, { maxResults: 1 });
    return null;
  }
}

function hasCalendarConflict_(calendarId, start, end, excludeId) {
  const bounds = { timeMin: start.toISOString(), timeMax: end.toISOString(), singleEvents: true, showDeleted: false };
  let pageToken;
  do {
    const page = Calendar.Events.list(calendarId, { ...bounds, pageToken });
    if ((page.items ?? []).some(event => event.id !== excludeId && event.status !== 'cancelled' && event.transparency !== 'transparent'))
      return true;
    pageToken = page.nextPageToken;
  } while (pageToken);
  return false;
}

function sameTime_(event, start, end) {
  return (
    start instanceof Date &&
    end instanceof Date &&
    Date.parse(event.start?.dateTime) === start.getTime() &&
    Date.parse(event.end?.dateTime) === end.getTime()
  );
}

function writeBooking_(row, status, event) {
  const first = row.first + 3;
  const eventIdColumn = first + 1;
  // Find the stored ID again in case a staff member sorted the Sheet while Calendar was responding.
  const matches = row.tab
    .getRange(2, eventIdColumn, row.tab.getLastRow() - 1)
    .createTextFinder(row.eventId)
    .matchEntireCell(true)
    .findAll();
  if (matches.length !== 1) throw new Error('Find the unique calendar event ID in the response tab, then refresh that row.');
  const booking = row.tab.getRange(matches[0].getRow(), first, 1, 5);
  booking.setValues([
    [status, row.eventId, row.calendarId, event ? new Date(event.start.dateTime) : '', event ? new Date(event.end.dateTime) : '']
  ]);
  for (const offset of [3, 4]) {
    booking.offset(0, offset, 1, 1).setNumberFormat('yyyy-mm-dd hh:mm');
  }
}
