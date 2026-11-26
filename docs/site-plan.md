# Crown & Curls site plan

## Purpose

Help customers choose a hairstyle, learn what to prepare and send a useful request to Crown & Curls in Ugbowo, Benin City. Customers use the site as guests. A stylist checks the diary and confirms each appointment.

Card 02 describes roughly 45 weekly bookings, around eight no-shows and overlapping arrivals. It gives **4–6 hours for braids**, **about an hour for wash & set**, and names long Saturday styles and complaints for staff review. The expanded service list is an agreed simulation direction. Use `src/lib/catalog.ts` as its record. Treat prices, precise hours, street address and timing for other services as pending decisions.

## Pages

| Page | Route | Scope |
|---|---|---|
| Home | `/` | A minimal landing page with a muted AI film hero, a scroll-lit statement, six signature styles, five ritual frames that move sideways on scroll, the ten-category service list, four draggable before-and-after pairs, an eight-portrait gallery, visit details and an interactive footer. |
| Styles | `/styles` | "Find your crown": a large search across every service, category chips, then one editorial chapter per category (arch photo, number, intro, six service links). Search results show as arch cards. |
| Category | `/styles/[category]` | A split hero with the category portrait, individual service photography in arch cards, a three-step "Make it yours" preparation band and a link to the next category. |
| Service detail | `/styles/[category]/[service]` | The finished look in an arch (or a typographic arch asking for a reference), the salon's note, time and who confirms, a service-specific booking link, the preparation band and four related looks with photographed looks first. |
| Appointments | `/appointments` | "Request your chair": a sticky arch portrait beside three numbered steps (request or change, choose a look with a live preview card, open the shared enquiry form), then "What happens next" and what to include. A service chosen on a style page arrives preselected. Requests await staff confirmation. |
| Visit & help | `/visit` | A full-bleed salon photo, the confirmed facts (Ugbowo, Benin City; hours to be confirmed with the salon; stylist-confirmed bookings), typical timings in arches and five common questions. Chatbase can use the same approved information. |
| Gallery | `/gallery` | A masonry wall of every catalogue photograph, the braided-updo angles and the five film frames, filtered into six shelves, with a full-screen viewer (arrow keys, swipe, Escape) that links to each look and its booking. |
| Staff sign-in | `/admin/login` | Planned private access for staff. Settle ownership and the authentication approach with the group before implementation. |
| Admin dashboard | `/admin` | Planned single group dashboard showing totals, HOT/WARM/CHECK counts and recent enquiries with a business filter. |

All public pages use the shared SvelteKit layout and style guide. The staff interface uses the same palette and type tokens with compact controls and readable tables. The catalogue lives in `src/lib/catalog.ts` and category-specific consultation guidance lives in `src/lib/service-guides.ts`.

## Enquiry flow

1. A visitor selects a service such as glueless wig installation. Its category and service slug carry through to the appointment page.
2. The visitor opens the group form, selects Crown & Curls and enters their contact details and message. `VITE_ENQUIRY_FORM_URL` configures the shared link. Set `VITE_ENQUIRY_SERVICE_PARAM` once the form owner confirms a supported field preset so a service can prefill.
3. The group workflow labels the enquiry, saves it to Google Sheets and sends an acknowledgement. Long Saturday styles and complaints need **CHECK** and human follow-up. The dashboard shows the enquiry and label.
4. A stylist checks the salon diary and contacts the customer to confirm. A reminder would require a recorded, staff-confirmed appointment time and a way to contact the customer.

## Build and review sequence

1. **Review the visual baseline.** Compare the images and scroll timing at phone and desktop widths. Approve the photography, palette and spacing before widening the image library.
2. **Finish service content.** Review the simulated catalogue and add distinct, finished photos and preparation details to priority services. Confirm what is included, any durations or prices, and visit information.
3. **Connect the public workflow.** Add the group form URL, confirm the Crown & Curls dropdown entry and wire up the Chatbase widget using [the chatbot material](../chatbase.md). Verify the request and reschedule paths. Test the five chatbot prompts, including the slot-confirmation refusal.
4. **Complete the shared staff view.** Set up private access and connect the agreed data source. Verify counts, business filtering and recent enquiries with test data. Agree where staff record confirmed appointments.
5. **Prepare the submission and portfolio.** Capture the live public flow and dashboard, record the generated image prompts and write the one-page client brief after the implementation review. Describe measured test results as tests and card figures as simulation context.

## Local preview

Use `npm run dev` for editing. Before delivery run `npm run check` (types and Svelte), `npm run lint` (Prettier and ESLint) and `npm test` (builds, then runs the Playwright smoke tests in `tests/` on desktop, phone and reduced motion). `npm run format` applies Prettier. `.github/workflows/ci.yml` runs the same checks on every push to `main` and every pull request. Internal links use `resolve()` from `$app/paths` or the typed helpers in `src/lib/links.ts`. `npm run preview` serves the built public site. The public routes are prerendered. Choose the deployment and authentication approach before adding protected staff routes.
