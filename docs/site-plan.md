# Crown & Curls site plan

## Purpose

Help customers choose a hairstyle, learn what to prepare and send a useful request to Crown & Curls in Ugbowo, Benin City. Customers use the site as guests. A stylist checks the diary and confirms each appointment.

Card 02 describes roughly 45 weekly bookings, around eight no-shows and overlapping arrivals. It gives **4–6 hours for braids**, **about an hour for wash & set**, and names long Saturday styles and complaints for staff review. The expanded service list is an agreed simulation direction. Use `src/lib/catalog.ts` as its record. The project owner approved simulated opening hours of Tuesday to Saturday, 9 a.m. to 6 p.m. Lagos time, on 3 December 2026. Prices, the street address and timing for other services are pending.

## Pages

| Page | Route | Scope |
|---|---|---|
| Home | `/` | A minimal landing page with a muted AI film hero, a scroll-lit statement, six signature styles, five ritual frames that move sideways on scroll, the ten-category service list, four draggable before-and-after pairs, an eight-portrait gallery, visit details and an interactive footer. |
| Styles | `/styles` | "Find your crown": a large search across every service, category chips, then one editorial chapter per category (arch photo, number, intro, six service links). Search results show as arch cards. |
| Category | `/styles/[category]` | A split hero with the category portrait, individual service photography in arch cards, a three-step "Make it yours" preparation band and a link to the next category. |
| Service detail | `/styles/[category]/[service]` | The finished look in an arch (or a typographic arch asking for a reference), the salon's note, time and who confirms, a service-specific booking link, the preparation band and four related looks with photographed looks first. |
| Appointments | `/appointments` | "Request your chair": a sticky arch portrait beside three numbered steps (request or change, choose a look with a live preview card, open the salon’s appointment request form), then "What happens next" and what to include. A service chosen on a style page arrives preselected. Requests await staff confirmation. |
| Visit & help | `/visit` | A full-bleed salon photo, Ugbowo location, approved simulated opening hours, typical timings and five common questions. The previous-visit FAQ links to the report form. The public salon chat uses the same approved information. |
| Gallery | `/gallery` | A masonry wall of every catalogue photograph, the braided-updo angles and the five film frames, filtered into six shelves, with a full-screen viewer (arrow keys, swipe, Escape) that links to each look and its booking. |
| Staff diary | `/staff` | Private Google sign-in for approved staff. Open the request inbox, change queue, items needing review, confirmed bookings or history. Search by client, service, stylist or reference. Browse confirmed appointments by Lagos date and stylist. Open a booking to review notes, assign a stylist, confirm a free slot, reschedule, decline, cancel, link back to an original appointment or mark a change resolved. Refresh an appointment from Calendar or open a prefilled client email. Automated time proposals are available when booking emails are enabled. |
| Marker diary | `/staff/review` | A dedicated reviewer login opens a read-only view of real requests and stylist schedules. The server removes customer names, contact details and free-text notes before rendering. The reviewer cookie cannot sign in to the staff workspace. Remains disabled until a reviewer password is configured. |

All public pages use the shared SvelteKit layout and style guide. The staff workspace uses the same palette and type tokens, with an editorial sign-in, linked overview counts and separate request and schedule views. The schedule uses confirmed request records from the Sheet. Calendar holds are checked when staff confirm an appointment. The catalogue lives in `src/lib/catalog.ts` and category-specific consultation guidance lives in `src/lib/service-guides.ts`.

## Enquiry flow

1. A guest selects a service or chooses to change an appointment. The site prefills the relevant fields in the salon’s dedicated Google Form.
2. The form saves the request in the salon’s private response Sheet. **Report a problem** sends visit concerns to **Needs review** in the staff diary. Staff follow up and mark reports resolved without scheduling a calendar event.
3. A signed-in stylist uses the staff diary to confirm an agreed time. The same booking logic used by the Sheet menu checks the assigned stylist’s private Calendar, writes the event and records the outcome on the request. The staff diary can queue customer emails when the salon enables delivery. The setup and operating steps are in [Booking setup](booking-setup.md).

## Build and review sequence

1. Carry the booking settings into the deployed site and verify its guest links. Activate Google sign-in and the signed booking bridge for approved staff, then test a request through the deployed `/staff` route. The public Form and existing Sheet menu have passed live booking and conflict tests.
2. Rosie is the public Botpress salon assistant with an editable prompt and approved FAQ. The pink crown opens the chat. Keep the local FAQ available if the hosted chat is unavailable. Test five prompts, including a request to confirm a slot, and capture the replies. [Chatbot FAQ and instructions](../chatbase.md)
3. Publish and verify the live workflow on a phone. Package the imagery from the [image submission](image-submission.md).
4. Write the one-page client brief at the end and collect the client actor’s approval. Describe measured test results as tests and card figures as simulation context.

## Local preview

Use `npm run dev` for editing. Before delivery run `npm run check` (types and Svelte), `npm run lint` (Prettier and ESLint) and `npm test` (builds, then runs the Playwright smoke tests in `tests/` on desktop, phone and reduced motion). `npm run format` applies Prettier. `.github/workflows/ci.yml` runs the same checks on every push to `main` and every pull request. Internal links use `resolve()` from `$app/paths` or the typed helpers in `src/lib/links.ts`. Vercel serves the prerendered public pages and runs the staff route as a Node function. Local builds use the Node adapter. Set `STAFF_DEMO=1` for a loopback development preview with sample requests.
