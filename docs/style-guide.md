# Crown & Curls style guide

The public website is light, feminine and minimal: porcelain and blush surfaces, one deep rose accent, cocoa type and generous white space. References are the Perfumora product slides (one subject, large title, a quiet notes row, up/down arrows, a slim text navigation with a centred wordmark), the HushSpa hero (full-bleed footage, a social-proof chip) and Kali Haute Coiffure (arch and pill photo frames on cream). The homepage opens with a muted, looping salon video, then a scroll-lit statement, signature styles, the ritual, the service programme, a before-and-after, a pill gallery and visit details.

## References

| Reference | Principle to carry into Crown & Curls |
|---|---|
| Novara fashion screenshot | Large serif type, open space and a portrait with a clear silhouette. |
| Aurelia fragrance screenshot | A strong lead image followed by a carefully aligned collection. |
| Royal Al Oud screenshot | Natural materials, warm lighting and a single dramatic composition. |
| Noir fragrance screenshot | Change the setting and colour temperature between photographs. Use stable type and spacing to keep the page coherent. |
| [Tencourt by Rafif Fauzi](https://dribbble.com/shots/26733700-Tencourt-Tennis-Venue-Booking-Landing-Page) | Clean wayfinding, a strong activity photograph and a short path to the booking action. |
| [Awwwards’ editorial archive](https://assets.awwwards.com/awards/gallery/2023/07/HOT-RIGHT-NOW-BOOK-2023.pdf) and [Warm & Fuzzy](https://www.warmnfuzzy.tv/) | Change the pace across a long page with confident type, photographic chapters and small interactions. |
| [MONOGRID’s Velvet Collection case study](https://monogrid.com/en/project/dolce-gabbana-velvet-fragrance-collection-experience/) | Let a visitor’s choice change the editorial presentation and give them a result they can use. |

Use these as references for hierarchy and pacing. Create original compositions, copy, photography and layouts for the salon.

## Visual system

| Token | Value or rule |
|---|---|
| Canvas and ink | `#fbf6f3` porcelain and `#2b1e21` cocoa. |
| Accent and surface | `#8a4656` deep rose for primary actions, italics, eyebrows and progress (at least 5.1:1 on every light surface; white text on it is 6.8:1). `#f5ebe7` shell and `#f1dcd8` blush surfaces, `#e3b9bf` soft rose for decoration and `#f6cdd3` for rose over photographs. |
| Mood surfaces | Pale tints for the mood chooser: rose `#f8ece9`, lilac `#eeedf3`, cream `#f6f0e1` and peach `#f4e6e1`. The whole section changes with the mood. |
| Supporting colours | `#6a5654` muted text (at least 5.2:1 on every light surface), `#7a6663` placeholders, `#ead9d4` fine rules, `#f2e2de` footer. The film keeps its own photographic darkness with light text over it. |
| Display type | Instrument Serif (self-hosted with `@fontsource`), with Baskerville and Georgia fallbacks. Large, tight headings with rose italic emphasis, like film title cards. |
| Interface type | Inter Tight Variable for prose, forms and navigation. Labels, eyebrows and buttons use small uppercase with wide tracking. |
| Spacing | Responsive page gutters, a shared content width of 88rem and generous vertical gaps between photographic sections. Align section edges to the same grid. |
| Surfaces | Thin rules, rounded action buttons and lightly squared photo edges. Use one solid primary action per section and text links for supporting navigation. |

`src/lib/site.css` holds the shared design tokens and the staff diary styles. `src/routes/(public)/editorial.css` holds the homepage layouts and chapter colour. The staff sign-in pairs the salon wordmark and large serif type with an arched salon photograph. The diary uses a blush-to-lilac introduction, compact count cards and porcelain working surfaces. Show request lists and details side by side on desktop and in one column on phones. Organise the day schedule by stylist. Keep the staff workspace free of scroll effects, with clear statuses, keyboard focus and confirmation controls for declines and cancellations.

## Photography

- **Film the appointment.** The Sitting uses one stylist, one client and one salon across five frames so the story stays continuous. Follow [the image checklist](image-checklist.md) for the porcelain-and-blush setting, phone framing and current placements.
- **Flat frames only.** Do not layer cut-out subjects over their own photograph; mismatched scaling shows a doubled outline.
- **Choose the scene for the hair.** Vary camera angle, wardrobe, backdrop texture and the quality of light across the porcelain-and-blush portraits. Let pale linen, limewashed walls or a quiet salon detail support the hairstyle. On Styles, keep the four original brown-background portraits together as the Studio series. The front-facing knotless portrait also appears in the homepage gallery.
- **Show the finished style.** On service and campaign photos, keep the entire crown, silhouette and ends in the frame. Inspect the rendered crop at phone and desktop widths before publishing. A cropped detail can supplement a full shot of that same style when the image is identified as a detail.
- **Check realism at full size.** Inspect the braid path and parting, density and hairline, skin texture, anatomy and shadows. Favour plausible styling and distinct models. Discard near-duplicates and unfinished looks.
- **Use photography with a purpose.** One lead image, a small set of distinct service portraits and a quieter feature photograph. Standard category portraits are 4:5. Leave clean space where type overlays the campaign image.
- **Label generated imagery.** Use descriptive alt text and identify AI-generated salon imagery without implying it shows actual customers. Keep the prompts and filenames in [the image record](../image-prompts.md). Use a text listing until an appropriate photo is ready for a service.

## Motion and copy

The home page follows the pacing of recent Awwwards Sites of the Day: a loading moment, inertial scroll, one signature cinematic sequence and pinned chapters that move in depth.

| Moment | Rule |
|---|---|
| Navigation | An editorial bar in `src/routes/(public)/+layout.svelte`, after the Perfumora references: Styles, The ritual and Gallery on the left in small spaced capitals, the crown monogram and wordmark centred, Visit and an outlined "Book now" pill on the right. A thin underline draws under the hovered link and stays under the current page. It is transparent with white text over the hero video, becomes a slim porcelain bar with a hairline border once the page scrolls, and hides while scrolling down. On phones it shows the wordmark, "Book now" and a "Menu" text button that opens the full-screen blush menu. |
| Loader | A porcelain ring draws in rose while the hero video buffers (never longer than about four seconds), then the overlay opens like an iris. It plays once per full page load and a CSS failsafe hides it without JavaScript. |
| Hero video | `src/lib/Hero.svelte` plays `images/video/hero-desktop.mp4` (phones get `hero-mobile.mp4`): a muted, looping AI-generated film of one appointment in the blush salon. The film is ambient, with no visitor controls, by decision of 25 November 2026. It plays only while on screen, and reduced motion shows the still braiding poster instead. The layout keeps the upper frame clear for the faces: the headline and booking actions share one baseline near the bottom, above a hairline and a slim row with the location, the service-families link and the "AI-generated film" label. |
| Signature styles | `src/lib/Signature.svelte` is a magazine-cover composition pinned while scrolling through six looks (knotless braids, French curl braids, lace-front bob, glueless wig, twist-out, braided updo). The look's name runs across the stage in large serif type behind an arch photograph and turns white where it crosses the arch (a second copy clipped to the arch shape). A rose badge with slowly rotating "Book this look" text sits on the arch's edge, the mood, one line and the time sit in the lower-left corner, and a rail of small arch thumbnails jumps to any look. Photos turn in 3D between looks. |
| Statement | Words of the opening statement light up in reading order as the visitor scrolls. |
| Programme | `src/lib/Programme.svelte` lists the ten categories. On fine pointers a category photograph in an arch frame follows the cursor. |
| The ritual | `src/lib/Ritual.svelte` replaces the booking steps. It pins and moves five film frames (consultation, sections, braiding, mirror, crown) sideways as the visitor scrolls down, each photo drifting against the track, then ends on a booking card. Reduced motion gets a native horizontal scroller with snap points. On phones the frames crop to 4:5 portrait, each with its own `focus` point so the people stay in view. |
| Before & after | `src/lib/BeforeAfter.svelte`, between the service list and the gallery. Four matched pairs in `images/before-after/` (braids, glueless wig, silk press, loc retwist), each the same model with her eyes in the same place. The section pins for about five screens: each pair starts on the before photo, the divider sweeps across to reveal the after as the visitor scrolls, then the next pair fades in. The look chips are the progress: blush fill while a look is revealing, solid rose once it is done, and a click jumps to that look mid-sweep. Dragging the divider (pointer, touch or arrow keys) overrides the scroll until the visitor scrolls on. Reduced motion and screens under 560px tall get the unpinned version with chips and dragging. On phones the photo sits on top with the title, chips and booking actions below, and the intro line and look details hide. |
| Styles pages | `src/routes/(public)/styles/styles.css` with `StyleCard.svelte` and `StylePrep.svelte`. The index opens with "Find your crown" and an underlined serif search, then alternating category chapters. Category and service pages use a split hero with an arch photo, arch cards for looks, a blush three-step preparation band and a large "Next category" link. Looks without their own photograph get a typographic blush arch instead of a borrowed photo. Category portraits drift slightly against the scroll. Individual service photos keep their framing as the card lifts on hover or focus. |
| Appointments, visit and gallery | `src/routes/(public)/pages.css`. Appointments pairs a sticky arch portrait (`updo-front.webp`) with numbered choice cards and a preview of the chosen look. Visit opens on the film's mirror frame, then facts, timing arches and a plus/minus question list. The gallery is a CSS-column masonry of arches and soft rectangles with captions on hover (always shown on phones), six filter shelves and a solid cocoa full-screen viewer that returns focus to the opened photo. The navigation and footer "Gallery" links go to `/gallery`. |
| Visit | A full-bleed photo of a client beside a brass salon mirror (`images/editorial-campaign.webp`), chosen so the film frames are not shown a third time. Copy sits bottom left over a cocoa gradient. |
| Icons and sharing | `static/favicon.svg` and `static/apple-touch-icon.png` use the crown monogram in rose on blush. `static/og-crown-and-curls.jpg` is a 1200 × 630 social card with the crown, Instrument Serif wordmark, Ugbowo location and a finished braided updo framed by a rose arch. `src/app.html` declares the absolute share image URL and descriptive alt text. The homepage uses the same image in its `HairSalon` structured data. |
| Gallery | Eight blush-studio portraits (wig styling, boho braids, silk press, passion twists, bridal, curls and waves, closure wig, locs) in arch frames, four across with alternate columns dropped. A caption pill rises on hover. |
| Footer | `src/lib/Footer.svelte`: a large "Your chair is waiting." heading with a magnetic rose orb whose "Request a booking" text rotates, link columns with underlines that draw on hover, a back-to-top button whose ring fills with scroll progress, and a giant wordmark whose letters lift and turn rose as the pointer nears them under a soft rose spotlight. |
| Salon chat | A round pink bubble carries the crown monogram and opens the salon chat. Show the branded panel immediately with a short connection status while Rosie starts. After the page intro, the bubble makes two small hops with a fading rose ring, then rests. The crown tilts on hover or keyboard focus and compresses when pressed. Keep the launcher still with reduced motion. Use porcelain and blush surfaces, a deep-rose accent and visible keyboard controls. Fit the dialogue inside the phone viewport and keep the question field below the conversation. Let the conversation scroll natively, independently of the page’s smooth scroll. |
| Smaller touches | Lenis smooth scroll, a cursor ring with action labels, magnetic primary buttons, 3D tilt on portraits, rising headings, a pausable service marquee, view-transition page changes and a giant footer wordmark. |

Reduced motion turns off the loader, smooth scroll, cursor, tilt and transitions, shows the hero poster instead of the film, and shows the signature styles without pinning, with the arrows still switching looks. Text, links and captions stay readable while images move. Use `src/lib/motion.ts` for shared timing helpers. Pointer and scroll effects are Svelte attachments (`{@attach reveal}`, `{@attach magnetic()}`, `{@attach drift(6)}`), not `use:` actions. Scroll scenes run through `whileVisible`, which wakes on scroll or resize and stops when the frame function stops returning `true`, so idle scenes cost nothing on phones. Measure layout once (and on resize) rather than inside a frame, and use `pinProgress` and `scrollToPin`, which measure the sticky stage instead of `window.innerHeight` so a phone's sliding address bar does not make scenes jump. Phones get a near-solid header instead of a live blur and shorter pinned runs.

Keep copy minimal: one headline and at most one short line per section, and let large photographs carry the page. Practical detail belongs on the service pages. Give captions the service name and add practical context about choosing a finish, preparing for it or sending a clear request. Keep copy specific to the salon and use the [site plan](site-plan.md) for business rules.

## Review checklist

- Check the campaign, service grids and booking action at 390px and 1440px. Check a narrow 320px layout for overflow.
- Inspect the visible hair, image-to-label matches and composition at each crop.
- Exercise search, category and service links, appointment service handoff, keyboard focus and reduced motion.
- Confirm prices, hours, addresses, availability, staff names and booking claims against the client card or an agreed simulation decision.


Navigation: every newly opened page starts at the top. `afterNavigate` in `src/routes/(public)/+layout.svelte` resets both the window and Lenis; back and forward keep the browser's position, and links with a `#section` land on that section.
