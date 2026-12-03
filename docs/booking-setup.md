# Crown & Curls booking setup

The salon uses a Google Form, a private response Sheet and two private stylist calendars. The SvelteKit site sends guests to the form with the selected service and request type filled in once the responder link is configured. A submission is a pending request. A stylist checks the diary and confirms an agreed time before creating a calendar event.

The Form and Sheet are linked. Joy and Osas each have a Lagos-time calendar, with both calendar IDs saved in **Stylist calendars**. The **Salon diary** menu is active. Two synthetic requests reached the Sheet, and the live test verified that Joy’s overlap was blocked, Osas could book the same time, and a move and cancellation synced. Both demo appointments were cancelled. Guest responder access is open, and the form loaded with **Change or cancel** selected in a signed-out browser. The editor, Sheet and calendars are private. The local site is configured with the public responder URL and prefill keys.

## Create the salon form

1. In the private `Crown & Curls Requests` Sheet, open **Extensions → Apps Script**. Paste [the setup script](../booking/setup.gs), save it and run `setupCrownAndCurls` once. Approve access when Google prompts. The script uses the existing linked Form. If Google returns a page error while multiple accounts are signed in, open the Sheet in a browser session signed in to the booking account alone. [Google Apps Script troubleshooting](https://developers.google.com/apps-script/guides/support/troubleshooting#issues-with-multiple-google-accounts)
2. Open the form editor link in the execution log. Use test submissions to verify the private Sheet and staff diary workflow before providing the responder link to guests. Keep the response Sheet and response summaries private. Verify the guest form works in a signed-out browser once it is public.
3. Copy the three values from the execution log into the site's local `.env.local` and into the deployment's build environment. Use the full responder URL for the prefill fields to work. Redeploy after setting the variables.
4. Open **Request this service** on a style page and confirm the form carries over the selected style. Open **Change or cancel** from Appointments and check that it carries the request type and clears the new-style field. Send a test request and confirm it reaches the private Sheet.

The site uses `VITE_ENQUIRY_FORM_URL` for the responder link, `VITE_ENQUIRY_SERVICE_PARAM` for the style field key and `VITE_ENQUIRY_MODE_PARAM` for the request type field key. These are public form settings. The script keeps the same form on repeat runs. If you already have your own Google Form, link it to a private response Sheet and obtain both field keys with the form editor's prefill option. [Google Forms publishing and prefill](https://support.google.com/docs/answer/2839588) · [Google Forms response destinations](https://support.google.com/docs/answer/2917686)

## Connect the staff diary

1. In Google Calendar, create two private appointment calendars, one for Joy and one for Osas. Set the time zone to `Africa/Lagos`. Copy each Calendar ID from **Settings → Integrate calendar**. Staff who run diary actions need permission to edit their assigned calendars.
2. In the same Apps Script project as the form setup, add [the diary script](../booking/diary.gs) as a second script file. Under **Services**, add **Google Calendar API**. Save and reload the Sheet. [Enable the advanced Calendar service](https://developers.google.com/apps-script/advanced/calendar)
3. Select the form response tab and choose **Salon diary → Set up selected response tab**. Enter each ID next to the appropriate name in the **Stylist calendars** tab.
4. Select a submitted request row, enter **Stylist**, **Proposed start** and **Proposed end**, then choose **Confirm or move selected booking**. Use Benin City time and the agreed duration. Enter values Sheets recognises as dates and times, such as `02/12/2026 10:00` in a UK-locale Sheet. The script checks that stylist's calendar, creates the event for a free slot and records its ID and confirmed times. A blank booking status means pending.
5. To move an appointment with the same stylist, change the proposed times on the original row and run the same action. To cancel, select the original row and choose **Cancel selected booking** after agreeing the change with the customer. A change request alone leaves the original booking in place.

The Sheet menu remains available to the salon owner. The menu and staff page use the same booking lock after the updated scripts are installed. Use those controls for appointment changes. Put breaks and absences on the assigned stylist's calendar as **Busy**. If you make an edit in Calendar, use **Refresh Calendar** in the staff page or the equivalent Sheet menu action. A missing booking is marked **Needs review**. The script saves an event ID before the first Calendar write, so a retry can recover a successful event without making another. [Calendar event IDs](https://developers.google.com/workspace/calendar/api/guides/create-events) · [Calendar overlap query](https://developers.google.com/workspace/calendar/api/v3/reference/events/list)

## Activate staff sign-in

The local `/staff` preview opens sample requests when `STAFF_DEMO=1` is set during development. Live access requires a Node deployment, a Google OAuth web client, and the updated Apps Script project. Staff accounts are allowlisted and work from `/staff`. Keep the Sheet and stylist calendars private under the salon account.

1. Open the bound project as the salon owner. Replace [the diary script](../booking/diary.gs) with this version, add [the staff script](../booking/staff.gs), and run `prepareStaffPortal` once. Keep the advanced Calendar service enabled.
2. Generate two distinct random secrets with at least 32 bytes each. Set `STAFF_BRIDGE_SECRET` in Apps Script project properties. Deploy a Web app running as the salon owner with **Anyone** as its transport access. The endpoint accepts signed server requests and keeps the shared secret in project properties. Use its `/exec` URL as `STAFF_BRIDGE_URL`. Update the same deployment when publishing script changes. [Apps Script web apps](https://developers.google.com/apps-script/guides/web)
3. Create a Google OAuth **Web application** client with the redirect URI `<site origin>/staff/callback`. Add approved staff as test users if the consent screen is in testing. [Google OpenID Connect setup](https://developers.google.com/identity/openid-connect/openid-connect)
4. Deploy to the existing Vercel project. The build selects the Vercel adapter and uses the existing `VITE_ENQUIRY_*` settings. Set the HTTPS site origin in `STAFF_ORIGIN`. Set `STAFF_GOOGLE_CLIENT_ID`, `STAFF_GOOGLE_CLIENT_SECRET`, `STAFF_BRIDGE_URL`, `STAFF_BRIDGE_SECRET`, `STAFF_SESSION_SECRET`, and the comma-separated `STAFF_ALLOWED_EMAILS` in production server-side environment variables. Test sign-in with an allowed account and a denied account. [SvelteKit’s Vercel adapter](https://svelte.dev/docs/kit/adapter-vercel)
5. After approving automatic customer notices, add [the optional notifications script](../booking/notifications.gs) to the bound project, run `installStaffBookingEmails` as the salon owner and approve the email and trigger permissions. New requests and staff actions queue messages. An owner trigger sends them in batches. Check **Latest email** in the request details and follow up on **Review delivery**. Removing the `STAFF_BOOKING_EMAIL` script property pauses sending. [Installable Apps Script triggers](https://developers.google.com/apps-script/guides/triggers/installable)

## Work in the staff diary

Use **Requests** to search and review the inbox, change requests, items needing attention or history. **Stylist schedule** groups confirmed appointments from the Sheet by stylist and Lagos date. Open a booking to see its notes and actions. Calendar holds are checked when staff confirm a time.

Visit reports use **Report a problem** on the same Google Form. They appear in **Needs review**. Follow up directly, then select **Mark resolved**. Reports have no appointment time or calendar action.

Choose the stylist and agreed time and select **Confirm booking**. When automatic email is enabled, **Offer another time** checks a slot and queues an email while the request stays pending. Use **Decline request** to close an enquiry or **Cancel booking** to remove a confirmed appointment. Review the action and confirm it. For a change request, use **Find original appointment**, make the change there and mark the request **Resolved**. **Draft client email** opens the staff member’s mail app with the booking reference and, for a confirmed appointment, its details.

## Test before opening the form

Submit two test requests with overlapping times. Confirm the first under Joy, then try the second under Joy and verify it stays pending. Assign the second to Osas and confirm while Osas is free. Try confirming the first row again and look for just one event. Move the first to a free time, then cancel it. At each step compare the response row and the calendar.
