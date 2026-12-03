// Install in the bound booking project when automatic customer emails are approved.
function queueStaffEmail_(sheet, booking, type, note, revision) {
  if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(booking.email)) throw new Error('Enter a valid customer email.');
  const messages = sheet.getSheetByName(STAFF_MESSAGES_TAB);
  if (!messages) throw new Error('The booking messages tab is missing.');
  const key = [booking.id, type, revision].join(':');
  if (
    messages.getLastRow() > 1 &&
    messages
      .getRange(2, 1, messages.getLastRow() - 1)
      .createTextFinder(key)
      .matchEntireCell(true)
      .findNext()
  )
    return false;

  const local = value => Utilities.formatDate(new Date(value), BOOKING_ZONE, 'EEE, d MMM yyyy, HH:mm');
  const reference = booking.id.slice(0, 8).toUpperCase();
  const plain = [
    'Hello ' + (booking.customer || 'there') + ',',
    'Your Crown & Curls request is ' + type.toLowerCase() + '.',
    (booking.kind === 'complaint' ? 'Report reference: ' : 'Booking reference: ') + reference,
    ...(booking.kind === 'complaint' ? [] : ['Service: ' + booking.service])
  ];
  if (['Confirmed', 'Moved', 'Time offered'].includes(type)) {
    const offered = type === 'Time offered';
    plain.push('Stylist: ' + booking.stylist);
    plain.push(
      local(offered ? booking.proposedStart : booking.start) + ' to ' + local(offered ? booking.proposedEnd : booking.end) + ' (Lagos time)'
    );
  }
  if (type === 'Time offered') plain.push('Please reply if this time works for you. We will confirm it after checking the diary.');
  if (type === 'Received') {
    plain.push(
      booking.kind === 'complaint'
        ? 'The salon team will review what happened and follow up.'
        : 'A stylist will contact you after checking availability.'
    );
  }
  if (note) plain.push(note);
  plain.push('Crown & Curls, Ugbowo');
  messages.appendRow([
    key,
    booking.id,
    booking.email,
    'Crown & Curls · ' + type + ' · ' + reference,
    plain.join('\n\n'),
    'Queued',
    new Date()
  ]);
  return true;
}

function installStaffBookingEmails() {
  const { sheet } = staffSheets_();
  withDiaryLock_(() => {
    if (!sheet.getSheetByName(STAFF_MESSAGES_TAB)) sheet.insertSheet(STAFF_MESSAGES_TAB).appendRow(STAFF_MESSAGE_HEADERS);
  });
  const handlers = new Set(ScriptApp.getProjectTriggers().map(trigger => trigger.getHandlerFunction()));
  if (!handlers.has('staffBookingReceived')) ScriptApp.newTrigger('staffBookingReceived').forSpreadsheet(sheet).onFormSubmit().create();
  if (!handlers.has('deliverStaffBookingEmails')) ScriptApp.newTrigger('deliverStaffBookingEmails').timeBased().everyMinutes(5).create();
  PropertiesService.getScriptProperties().setProperty('STAFF_BOOKING_EMAIL', '1');
}

function staffBookingReceived(event) {
  if (!staffEmailEnabled_()) return;
  withDiaryLock_(() => {
    const { sheet, tab } = staffSheets_();
    if (!event?.range || event.range.getSheet().getSheetId() !== tab.getSheetId()) return;
    const match = staffRecords_(tab).find(({ row }) => row.rowNumber === event.range.getRow());
    if (match) {
      if (!match.row.status) tab.getRange(match.row.rowNumber, match.row.first + 3).setValue('Pending');
      queueStaffEmail_(sheet, match.booking, 'Received', '', 'receipt');
    }
  });
}

function deliverStaffBookingEmails() {
  if (!staffEmailEnabled_()) return;
  const { sheet } = staffSheets_();
  const tab = sheet.getSheetByName(STAFF_MESSAGES_TAB);
  if (!tab || tab.getLastRow() < 2) return;
  const jobs = withDiaryLock_(() => {
    const queued = [];
    const cells = tab.getRange(2, 1, tab.getLastRow() - 1, STAFF_MESSAGE_HEADERS.length).getValues();
    const capacity = Math.min(10, MailApp.getRemainingDailyQuota());
    cells.forEach((values, i) => {
      if (values[5] === 'Sending' && Date.now() - Number(values[6]) > 30 * 60 * 1000) {
        tab.getRange(i + 2, 6, 1, 2).setValues([['Review delivery', new Date()]]);
      }
      if (values[5] !== 'Queued' || queued.length >= capacity) return;
      tab.getRange(i + 2, 6, 1, 2).setValues([['Sending', new Date()]]);
      queued.push({ key: String(values[0]), to: String(values[2]), subject: String(values[3]), body: String(values[4]) });
    });
    return queued;
  });
  for (const job of jobs) {
    let state = 'Sent';
    try {
      MailApp.sendEmail({ to: job.to, subject: job.subject, body: job.body, name: 'Crown & Curls' });
    } catch {
      state = 'Review delivery';
    }
    withDiaryLock_(() => {
      const key = tab
        .getRange(2, 1, tab.getLastRow() - 1)
        .createTextFinder(job.key)
        .matchEntireCell(true)
        .findNext();
      if (key) tab.getRange(key.getRow(), 6, 1, 2).setValues([[state, new Date()]]);
    });
  }
}
