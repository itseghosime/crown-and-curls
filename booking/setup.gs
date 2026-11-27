// Run from Extensions → Apps Script in the salon's private Google Sheet.
function setupCrownAndCurls() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!sheet) throw new Error('Open Extensions → Apps Script from your private requests spreadsheet.');

  const lock = LockService.getDocumentLock();
  lock.waitLock(10000);
  try {
    const settings = PropertiesService.getDocumentProperties();
    const storedId = settings.getProperty('CROWN_AND_CURLS_FORM_ID');
    const linkedUrl = sheet.getFormUrl();
    let form;
    if (storedId) form = FormApp.openById(storedId);
    else if (linkedUrl) form = FormApp.openByUrl(linkedUrl);
    else form = FormApp.create('Crown & Curls appointment requests', false);
    if (!storedId) settings.setProperty('CROWN_AND_CURLS_FORM_ID', form.getId());

    form
      .setDescription(
        'Request a visit to Crown & Curls in Ugbowo, Benin City, or ask us to change an existing appointment. A stylist checks the diary and contacts you to confirm.'
      )
      .setConfirmationMessage(
        'Your request has been received. A stylist will check the diary and contact you. Please wait for their confirmation before coming in.'
      )
      .setCollectEmail(false)
      .setLimitOneResponsePerUser(false)
      .setPublishingSummary(false)
      .setAllowResponseEdits(false);

    const existing = new Map(form.getItems().map(item => [item.getTitle(), item]));
    const actionTitle = 'What would you like to do?';
    const request = 'Request an appointment';
    const action = (existing.get(actionTitle)?.asMultipleChoiceItem() ?? form.addMultipleChoiceItem())
      .setTitle(actionTitle)
      .setChoiceValues([request, 'Change or cancel'])
      .setRequired(true);

    const nameTitle = 'Name';
    (existing.get(nameTitle)?.asTextItem() ?? form.addTextItem()).setTitle(nameTitle).setRequired(true);

    const emailTitle = 'Email address';
    (existing.get(emailTitle)?.asTextItem() ?? form.addTextItem())
      .setTitle(emailTitle)
      .setValidation(FormApp.createTextValidation().requireTextIsEmail().build())
      .setRequired(true);

    const serviceTitle = 'Requested style';
    const service = (existing.get(serviceTitle)?.asTextItem() ?? form.addTextItem())
      .setTitle(serviceTitle)
      .setHelpText('Use the service name or describe the look you want. Leave this blank if it does not apply.');

    const timingTitle = 'Preferred days and times';
    (existing.get(timingTitle)?.asTextItem() ?? form.addTextItem())
      .setTitle(timingTitle)
      .setHelpText('For a new request, give a couple of options in Benin City time.');

    const detailsTitle = 'Details for the stylist';
    (existing.get(detailsTitle)?.asParagraphTextItem() ?? form.addParagraphTextItem())
      .setTitle(detailsTitle)
      .setHelpText(
        'For a change or cancellation, include the existing date, time and service and what you want changed. For a new style, tell us about your current hair or anything we should know.'
      );

    if (form.getDestinationId() !== sheet.getId()) {
      form.setDestination(FormApp.DestinationType.SPREADSHEET, sheet.getId());
    }

    const fieldKey = (item, value) =>
      form
        .createResponse()
        .withItemResponse(item.createResponse(value))
        .toPrefilledUrl()
        .match(/[?&](entry\.\d+)=/)?.[1];

    const serviceKey = fieldKey(service, 'Knotless braids');
    const modeKey = fieldKey(action, request);
    if (!serviceKey || !modeKey) throw new Error('Use the form editor’s pre-fill option to obtain the two entry keys.');
    console.log('Form editor: ' + form.getEditUrl());
    console.log('Publish the form from the editor, then use the responder URL below.');
    console.log('VITE_ENQUIRY_FORM_URL=' + form.getPublishedUrl());
    console.log('VITE_ENQUIRY_SERVICE_PARAM=' + serviceKey);
    console.log('VITE_ENQUIRY_MODE_PARAM=' + modeKey);
  } finally {
    lock.releaseLock();
  }
}
