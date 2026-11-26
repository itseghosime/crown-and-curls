# Image replacement checklist

A working brief for generating better photography for the Crown & Curls site. It is written so an image agent such as Codex can follow it step by step. Read `AGENTS.md`, [the style guide](style-guide.md) and [the image record](../image-prompts.md) first. Then work through the shots below in order, ticking each box only when its acceptance checks pass.

The salon is a simulation in Ugbowo, Benin City. Label generated photographs as AI imagery on the site. No photograph may suggest it shows a real customer, a real staff member or a real address. The hero film carries its own AI credit.

## 1. Rules for every image

### Look and palette

- [ ] **Light, feminine and minimal.** Porcelain, blush and soft rose surroundings: ivory plaster, pale pink linen, rose-beige walls, soft daylight with a warm tungsten accent. Avoid saturated blue, green or red backdrops; the site palette is `#fbf6f3` porcelain, `#f1dcd8` blush, `#9c5664` rose and `#2b1e21` cocoa.
- [ ] **One salon, one grade.** All salon shots share the same interior: limewashed blush walls, a cognac leather chair, an antique brass mirror, a walnut side table, a brass pendant lamp and sheer linen at the window. Keep the same colour grade from shot to shot.
- [ ] **Realism first.** Photographic, 35mm or 85mm look, natural skin texture, believable hands with five fingers, realistic individual hair strands, consistent light direction and soft shadows.

### Hair and framing

- [ ] **Show the finished style.** On finished-style shots, the crown, parting, silhouette and ends sit fully inside the frame with clear space on all sides. Plan for the phone crop as well as the desktop crop.
- [ ] **Hair must be correct for the service.** Knotless braids start flat at the root with no knot, have consistent sizes and neat square or triangle parts, and taper to sealed ends. Cornrows follow the scalp. Wigs show a natural hairline. Twist-outs show defined coils.
- [ ] **Photo stays tied to its service.** Each file below names the service it depicts. Do not reuse one service's photo for another.

### People

- [ ] **Distinct, fictional people.** Adult Nigerian women with deep brown skin. The film uses one client and one stylist throughout. Service portraits use different models from each other.
- [ ] **Reject on sight:** extra or fused fingers, duplicated people or limbs, reflections that don't match the people, melted jewellery, braids passing through skin or clothing, text, logos, watermarks, collages.

### Process

- [ ] **Keep a record.** Add every accepted prompt, model and date to `image-prompts.md` and note anything you rejected and why.
- [ ] **No layered cut-outs.** Deliver single flat photographs. The film moves whole frames; separate subject layers created doubled outlines and were removed.

## 2. Export and wire-up

1. Save the master PNG outside `src/`, for example in `/tmp/crown-images/`.
2. Export WebP at quality 76–80, stripping metadata. Film frames need two widths, `1280` and `2400`. Portraits need one file at `860 × 1075` (4:5), or `1240 × 1550` where the layout allows.
3. Use the exact file names below so imports keep working. If a name must change, update the import listed in the **Used by** column.
4. Run `npm run check` and `npm run build`, then review each changed section at 1440px and 390px in the browser, with reduced motion as well.

The 24 November 2026 film masters are 1671–1672 × 941 and the main portrait masters are 1122 × 1402. The 2400-pixel film exports were resampled from the source masters. The original master dimensions are recorded in [the image record](../image-prompts.md).

## 3. The Sitting (homepage film)

Landscape 16:9 with a 2400 × 1350 export. These five stills tell the story of one appointment. All five frames appear in the homepage Ritual and in the gallery. The consultation and crown frames also form the knotless-braid comparison. Keep the central action narrow so a portrait crop can show the faces and hands. Frame 05 has its own right-aligned composition.

| ✓ | Frame | File (`images/film/`) | Used by | What it must show |
|---|---|---|---|---|
| [x] | 01 The consultation | `film-01-parting-{1280,2400}.webp` | Homepage Ritual and comparison, Gallery | Wide-medium. Client seated facing the mirror with loose, stretched natural 4C hair. Stylist behind her drawing the first clean centre parting with a rat-tail comb. Both faces visible. |
| [x] | 02 Sectioning | `film-02-sections-{1280,2400}.webp` | Homepage Ritual, Gallery | Same people and room. Square sections across the back, the first few small knotless braids hanging finished, the front still loose and clipped. Comb lifting a fresh section. |
| [x] | 03 The braiding | `film-03-hands-{1280,2400}.webp` | Homepage Ritual, Gallery | Macro close-up of the stylist's hands plaiting one knotless braid. Natural hair visibly blends into the extension. Client's cheek and earring soft in the foreground. Hands are the sharpest thing in frame. |
| [x] | 04 The mirror | `film-04-mirror-{1280,2400}.webp` | Homepage Ritual, Gallery, Visit page | Finished long small knotless braids. Client smiling at her reflection, stylist's hands on her shoulders. The reflection must match the people exactly, with no extra person. |
| [x] | 05 The crown | `film-05-crown-{1280,2400}.webp` | Homepage Ritual and comparison, Gallery | Client standing by the window, direct gaze, braids over one shoulder. Subject on the right third with soft empty space on the left for titles. Braid ends stay above the bottom 15% of the frame so phones show them. |

Review checks for the replacement set:

- [x] Remove the light-stand-like object behind the chair in frames 01, 02 and 04.
- [x] Use the porcelain-and-blush salon in all five replacement stills.
- [x] Frame 05: pull the camera back so the braid ends are visible on a phone.
- [x] Keep the client's earrings, camisole and the stylist's head wrap consistent across the five-frame set.

Prompt skeleton (fill in the bracketed action per frame, and use frame 01 as the reference image for frames 02–05):

> Photorealistic 16:9 film still in a light, minimal, upscale hair salon in Benin City, Nigeria. Limewashed blush-pink plaster walls, sheer linen at a window with soft daylight, a brass pendant lamp, an antique brass mirror, a cognac leather salon chair, a walnut side table with a wooden comb and bundles of black braiding hair. A Nigerian client in her twenties, deep brown skin, small gold stud earrings, ivory silk camisole. A Nigerian stylist in her forties in a blush linen apron and a dusty-rose silk head wrap. [Frame action]. Same people, wardrobe and room as the reference image. 35mm lens, shallow depth of field, soft natural light with a warm accent, gentle film grain, porcelain, blush, rose and cocoa colour grade. Realistic hands and hair strands. No text, no logos, no duplicated people, no extra equipment in the background.

Optional, if a video model is available: animate each frame into a 4–6 second clip with one continuous action (the comb drawing the parting, fingers plaiting, the client turning to the mirror) and a slow camera push. Name them `film-0N-*.mp4` (H.264, 1920 × 1080, no audio, under 4 MB each) and list them here. `Film.svelte` would then need a `<video>` source for each shot.

## 3b. Hero video

Full brief and per-shot prompts: [the hero video prompt](hero-video-prompt.md).

The homepage hero plays `images/video/hero-desktop.mp4` and `hero-mobile.mp4` (phones, below 900px), with `hero-poster.webp` as the still. Both are silent encodes of the AI-generated master `hero-film.mp4`. To replace it, overwrite `hero-film.mp4` and re-encode the desktop, mobile and poster files the same way (see `image-prompts.md`).

- [ ] If you can generate or source better footage: one continuous 12–16 second silent loop of an aesthetic, light salon (establishing shot), a stylist's hands braiding a client's hair, and the finished style. 16:9, at least 1920 × 1080, subject kept inside the centre 50% so the portrait phone crop still works.
- [ ] Export H.264 MP4 with `-movflags +faststart`, no audio track, under 3 MB at 1080p and under 1.2 MB at 720p. Make the first and last frames match or fade so the loop is seamless.
- [ ] Update the poster from a frame in the braiding shot and record the source in `image-prompts.md`.

## 4. Service portraits

Portrait 4:5. Aim for a native master of at least 1240 × 1550. Finished style only, no hands at work. Use the porcelain-and-blush studio or salon so the portraits sit together on the light site.

| ✓ | Service | File (`images/`) | Used by | Brief |
|---|---|---|---|---|
| [x] | Knotless braids (category) | `editorial-braids.webp` | Catalogue, homepage gallery | Three-quarter back view, mid-back-length small knotless braids, ends fully visible, neat parts. |
| [x] | Knotless braids (mood) | `knotless-braids.webp` | Homepage Signature | Side profile, long knotless braids falling over the shoulder, soft daylight. |
| [x] | Lace-front wig installation | `editorial-wigs.webp` | Catalogue, homepage Signature | Front three-quarter, shoulder-length wavy bob with an undetectable lace hairline and centre part. Use a soft blush backdrop. |
| [x] | Twist-out | `editorial-natural.webp` | Catalogue, homepage Signature | Rounded twist-out with defined coils, the whole silhouette inside the frame in a soft pink-ivory setting. |
| [x] | Wash & set | `wash-and-set.webp` | Catalogue, homepage gallery | Chin-length soft set curls with volume and shine. |
| [x] | Braided updo (service) | `editorial-finish.webp` | Braided updo service page | Cornrows swept into a high sculpted bun, profile, the whole bun visible. Landscape 3:2 is acceptable here. |
| [x] | Braided updo (mood) | `braided-updo.webp` | Homepage Signature | The same style from a three-quarter back angle. |

Additional category portraits. Add each accepted image to its category in `src/lib/catalog.ts`:

- [x] Twists & crochet: `twists-and-crochet.webp`, passion twists, mid-length.
- [x] Locs: `locs.webp`, neat shoulder-length locs styled half-up.
- [x] Weaves & extensions: `weaves-and-extensions.webp`, a sleek straight leave-out sew-in.
- [x] Cuts, colour & relaxers: `cuts-colour-and-relaxers.webp`, a short tapered cut with soft honey highlights.
- [x] Children's styling: `children.webp`, neat school-friendly cornrows with beads, demonstrated by a fictional adult model in an ivory linen studio.
- [x] Bridal & occasion styling: `bridal-and-occasion.webp`, a sleek low bun with a delicate pearl pin.

## 4b. Curls and wig installations

Portrait 4:5, at least 1240 × 1550, in the porcelain-and-blush studio. Finished styles only. Each file belongs to one service in `src/lib/catalog.ts`. When you add an image, attach it to that service with an alt text, and add it to `Signature.svelte` only where noted.

Curly styles:

| ✓ | Service (category) | File (`images/`) | Used by | Brief |
|---|---|---|---|---|
| [x] | French curl braids (Braids) | `french-curl-braids.webp` | `catalog.ts`, `Signature.svelte` | Replace the quick version. Small knotless braids at the root opening into long, loose, glossy spiral curls from mid-length; waist length; curly ends fully in frame. |
| [x] | Boho braids (Braids) | `boho-braids.webp` | `catalog.ts` | Knotless braids with loose curly strands left out along the length for a soft, undone look. |
| [x] | Curls & waves (Wash, sets & heat styling) | `curls-and-waves.webp` | `catalog.ts` | Shoulder-length relaxed or pressed hair styled into big, bouncy curls with volume and shine. |
| [x] | Roller set (Wash, sets & heat styling) | `roller-set.webp` | `catalog.ts` | Smooth, rounded roller-set curls, chin to shoulder length, with lift at the crown. |
| [x] | Rod set (Wash, sets & heat styling) | `rod-set.webp` | `catalog.ts` | Tight, springy uniform spiral curls from a rod set on natural hair. |
| [x] | Silk press (Wash, sets & heat styling) | `silk-press.webp` | `catalog.ts` | Natural hair pressed bone straight with movement and soft ends, showing shine. |
| [x] | Crochet braids (Twists & crochet) | `crochet-curls.webp` | `catalog.ts` | Full crochet curls with a defined curly texture, shoulder length, natural-looking root. |
| [x] | Passion twists (Twists & crochet) | `passion-twists.webp` | `catalog.ts` | Boho passion twists with a slightly curly, textured finish, mid-back length. |

Wig installations (show the hairline clearly: no visible lace edge, glue or tape):

| ✓ | Service (category) | File (`images/`) | Used by | Brief |
|---|---|---|---|---|
| [x] | Glueless wig installation (Wigs) | `glueless-wig-installation.webp` | `catalog.ts`, `Signature.svelte` | Replace the quick version. Long sleek unit with face-framing layers, melted lace hairline, middle part, full length visible. |
| [x] | Lace-front wig installation (Wigs) | `editorial-wigs.webp` | `catalog.ts`, `Signature.svelte` | Shoulder-length wavy bob with an undetectable lace hairline, on a blush backdrop. |
| [x] | Closure wig installation (Wigs) | `closure-wig-installation.webp` | `catalog.ts` | Body-wave unit with a neat 5 × 5 closure and a natural middle part. |
| [x] | Full-lace wig installation (Wigs) | `full-lace-wig-installation.webp` | `catalog.ts` | Unit styled in a high ponytail to show the full-lace hairline all the way round. |
| [x] | Wig customisation (Wigs) | `wig-customisation.webp` | `catalog.ts` | Close detail of a plucked hairline and bleached knots on a unit, identified on the site as a detail. |
| [x] | Wig styling (Wigs) | `wig-styling.webp` | `catalog.ts` | A unit styled into soft Hollywood waves with a deep side part. |
| [x] | Frontal sew-in (Weaves & extensions) | `frontal-sew-in.webp` | `catalog.ts` | Long straight sew-in with a lace frontal, laid edges and a slick middle part. |

Optional process shots for the gallery (hands at work are fine here): a stylist plucking a lace hairline on a mannequin head, and a stylist placing a glueless unit on a client in the blush salon. Name them `gallery-wig-install.webp` and `gallery-lace-detail.webp`.

## 4c. Remaining service photos

These 48 photographs complete the service catalogue. Each one appears on its service page and category card. The first six services in each category also appear as links on the `/styles` index.

Three shot types:

- **Finished**: the 4:5 portrait rules from section 4. Finished style only, no hands at work, the whole style in frame.
- **Process**: the blush salon from section 1 with hands at work. Faces may be partly out of frame. Keep tools away from the eyes and show calm, careful handling.
- **Detail**: a close-up of the hair, scalp, hands or a styling mannequin head. No face needed.

Use a different fictional model for each finished portrait. Children's services use a styling mannequin head or hands only, never a child.

Wire-up for each accepted image:

1. Export `images/<file>` at `860 × 1075` (4:5) WebP, quality 76–80, metadata stripped.
2. In `src/lib/catalog.ts`, import it and add `image: { src, alt }` to that service's `service(...)` call. Write the alt text as what the photo shows.
3. Process and detail shots also get a `caption`, for example `'In the chair · AI-generated imagery'` or `'Detail · AI-generated imagery'`. The service page shows it under the photo.
4. Record the prompt in `image-prompts.md`, then check the service page and its category grid at 1440px and 390px.


### Braids & cornrows (`/styles/braids`)

| ✓ | Service | Type | File (`images/`) | Brief |
|---|---|---|---|---|
| [x] | Box braids | Finished | `box-braids.webp` | Classic box braids with a small knot at the root, even square parts and a uniform medium size, mid-back length, ends sealed and fully in frame. Three-quarter back view. |
| [x] | Ghana braids | Finished | `ghana-braids.webp` | Cornrows that start fine at the hairline and thicken as hair is fed in, in a curved design pattern of 8–10 rows, ending in long hanging braids. Three-quarter view so the pattern reads. |
| [x] | Stitch braids | Finished | `stitch-braids.webp` | 6–8 straight-back cornrows with crisp horizontal "stitch" ridges along each row and sharp, clean parts, ending in braids past the shoulders. Back view. |
| [x] | Feed-in cornrows | Finished | `feed-in-cornrows.webp` | 4–5 bold straight-back feed-in cornrows that start seamlessly at the hairline and grow thicker to the nape, ends hanging. Fewer, larger rows than Ghana braids. Back three-quarter view. |
| [x] | Fulani braids | Finished | `fulani-braids.webp` | One centre cornrow from forehead to nape, side cornrows angled toward the face, and long single braids at the back, with a few gold cuffs and wooden beads. Front three-quarter view. |
| [x] | Lemonade braids | Finished | `lemonade-braids.webp` | Long cornrows all swept to one side of the head, falling together over one shoulder. Side view so the sweep is clear. |
| [x] | Braided ponytail | Finished | `braided-ponytail.webp` | Long braids gathered into a sleek high ponytail, edges smooth and laid, the base wrapped with a braid, full length of the ponytail in frame. |

### Wigs & installations (`/styles/wigs`)

| ✓ | Service | Type | File (`images/`) | Brief |
|---|---|---|---|---|
| [x] | Wig removal | Process | `wig-removal.webp` | The stylist gently lifts a lace-front edge at the temple with care while the client sits calmly in the chair; the client's own flat cornrows show just beneath. No solvents being sprayed near the face. |
| [x] | Wig wash & revamp | Detail | `wig-wash-and-revamp.webp` | A freshly revamped wig on a mannequin head on the walnut side table, glossy and freshly styled, in the blush salon light. No person in the frame. |

### Natural hair & treatments (`/styles/natural-hair`)

| ✓ | Service | Type | File (`images/`) | Brief |
|---|---|---|---|---|
| [x] | Wash & detangle | Process | `wash-and-detangle.webp` | At a cream backwash basin, the stylist's hands work a wide-tooth comb through one sectioned, conditioned length of natural coils, from the ends up. Client's face partly in frame, relaxed. |
| [x] | Deep conditioning | Process | `deep-conditioning.webp` | The stylist smooths a creamy conditioner through a section of natural hair with gloved fingertips, the rest of the hair clipped in neat sections. |
| [x] | Steam treatment | Process | `steam-treatment.webp` | The client sits under a tabletop hair steamer with a light mist around a clear processing cap, eyes closed and relaxed, in the blush salon. |
| [x] | Scalp cleansing | Detail | `scalp-cleansing.webp` | Macro of the stylist's fingertips applying a scalp treatment from an applicator bottle along one clean parting in natural hair. |
| [x] | Braid-out | Finished | `braid-out.webp` | A voluminous shoulder-length braid-out on natural hair with a defined, crimped wave pattern and soft shine, the whole silhouette in frame. |
| [x] | Natural-hair updo | Finished | `natural-hair-updo.webp` | Natural hair smoothed back and sculpted into a large, rounded high puff with defined, neat edges. Profile or three-quarter view so the shape reads. |

### Twists & crochet (`/styles/twists-and-crochet`)

| ✓ | Service | Type | File (`images/`) | Brief |
|---|---|---|---|---|
| [x] | Two-strand twists | Finished | `two-strand-twists.webp` | Two-strand twists on the client's own natural hair, shoulder length, even parts, slightly matte natural texture. |
| [x] | Senegalese twists | Finished | `senegalese-twists.webp` | Smooth, sleek rope twists, small to medium, mid-back length, glossy, with neat square parts. |
| [x] | Marley twists | Finished | `marley-twists.webp` | Thicker twists with a kinky, matte texture, shoulder to bra-strap length, full and natural-looking. |
| [x] | Flat twists | Finished | `flat-twists.webp` | Flat twists running straight back along the scalp, ends left in soft twist-out curls at the nape. Back three-quarter view. |

### Locs (`/styles/locs`)

| ✓ | Service | Type | File (`images/`) | Brief |
|---|---|---|---|---|
| [x] | Starter locs | Finished | `starter-locs.webp` | Short coil-started locs about 5–8 cm long, uniform size, neat square parts, on a smiling client. Front three-quarter view. |
| [x] | Loc retwist | Detail | `loc-retwist.webp` | Back view of shoulder-length locs with freshly retwisted, clean roots and crisp parts, clips holding a few sections. |
| [x] | Interlocking | Detail | `interlocking.webp` | Macro of interlocked roots on mature locs, a neat grid of parts, clean scalp. |
| [x] | Faux locs | Finished | `faux-locs.webp` | Long, smooth wrapped faux locs to the waist, uniform size, ends fully in frame. |
| [x] | Butterfly locs | Finished | `butterfly-locs.webp` | Distressed, looped butterfly locs with a soft boho texture, shoulder length. |

### Weaves & extensions (`/styles/weaves-and-extensions`)

| ✓ | Service | Type | File (`images/`) | Brief |
|---|---|---|---|---|
| [x] | Closure sew-in | Finished | `closure-sew-in.webp` | Body-wave sew-in finished with a closure and a natural side part, shoulder to mid-back length, no visible tracks. |
| [x] | Quick weave | Finished | `quick-weave.webp` | A glossy, sleek short bob quick weave with a soft side-swept fringe and a clean hairline. |
| [x] | Ponytail extensions | Finished | `ponytail-extensions.webp` | A long, sleek straight high ponytail extension with a wrapped base and smooth laid edges, full length in frame. |
| [x] | Clip-in styling | Finished | `clip-in-styling.webp` | Natural hair blended with curly clip-in extensions for extra volume and length; no clips or wefts visible. |
| [x] | Extension removal | Process | `extension-removal.webp` | The stylist carefully cuts a sewing thread with small scissors at the back of the head as a weft lifts away, the client's neat cornrows visible beneath. |

### Wash, sets & heat styling (`/styles/wash-and-styling`)

| ✓ | Service | Type | File (`images/`) | Brief |
|---|---|---|---|---|
| [x] | Blow-dry | Finished | `blow-dry.webp` | Natural hair freshly blow-dried and stretched into a full, soft, voluminous shape, shoulder length. |
| [x] | Blowout | Finished | `blowout.webp` | A smooth, bouncy blowout on pressed hair with big volume at the crown and ends curved under, shoulder length. |

### Cuts, colour & relaxers (`/styles/cuts-colour-and-relaxers`)

| ✓ | Service | Type | File (`images/`) | Brief |
|---|---|---|---|---|
| [x] | Trim | Process | `trim.webp` | Close view of the stylist trimming the ends of one stretched section of natural hair with shears, the cut ends falling. |
| [x] | Shape-up | Finished | `shape-up.webp` | A short tapered natural cut with a crisp, clean line-up at the hairline and temples, side profile. |
| [x] | Bob cut | Finished | `bob-cut.webp` | A chin-length blunt bob on silky straight hair with a centre part and a sharp, even line. |
| [x] | Pixie cut | Finished | `pixie-cut.webp` | A short, sleek pixie cut with soft volume on top and tapered sides, front three-quarter view. |
| [x] | Single-process colour | Finished | `single-process-colour.webp` | Shoulder-length curls coloured one rich, even copper-auburn shade from root to tip, in daylight so the tone reads true. |
| [x] | Colour consultation | Process | `colour-consultation.webp` | At the brass mirror, the stylist holds a ring of colour swatches beside the client's hair while they talk; both faces visible in the reflection, reflection matching the people. |
| [x] | Relaxer application | Process | `relaxer-application.webp` | Gloved hands apply cream to new growth along one clean parting with a tint brush, the rest of the hair sectioned and clipped. |
| [x] | Relaxer touch-up | Finished | `relaxer-touch-up.webp` | Silky, straight relaxed hair with movement and shine, shoulder length, healthy ends. |

### Children’s styling (`/styles/children`)

| ✓ | Service | Type | File (`images/`) | Brief |
|---|---|---|---|---|
| [x] | School cornrows | Detail | `school-cornrows.webp` | Neat straight-back school cornrows with small clear bobbles, shown on a styling mannequin head on the walnut table. No child in the frame. |
| [x] | Children’s twists | Detail | `children-s-twists.webp` | Short two-strand twists with colourful bobbles, shown on a styling mannequin head. No child in the frame. |
| [x] | Children’s braids | Detail | `children-s-braids.webp` | Short knotless braids with a few pastel beads at the ends, shown on a styling mannequin head. No child in the frame. |
| [x] | Children’s wash & detangle | Detail | `children-s-wash-and-detangle.webp` | Hands only: the stylist works a wide-tooth comb through a short section of soft, damp coils at the basin. No face in the frame. |

### Bridal & occasion styling (`/styles/bridal-and-occasion`)

| ✓ | Service | Type | File (`images/`) | Brief |
|---|---|---|---|---|
| [x] | Bridal trial | Process | `bridal-trial.webp` | At the brass mirror, the stylist pins a test veil above a soft updo while the bride-to-be smiles; a small printed reference photo on the side table. Reflection must match the people. |
| [x] | Bridal updo | Finished | `bridal-updo.webp` | An elegant low chignon with soft twisted curls and a pearl comb, back three-quarter view so the whole updo shows. |
| [x] | Sculpted ponytail | Finished | `sculpted-ponytail.webp` | A sculpted, glossy high ponytail with a smooth wrapped base and sleek edges, profile view. |
| [x] | Bridesmaid styling | Finished | `bridesmaid-styling.webp` | Soft half-up curls with a small floral pin, shoulder length, romantic and simple. |
| [x] | Event wig styling | Finished | `event-wig-styling.webp` | A wig styled into glamorous vintage finger waves with a deep side part, red-carpet finish. |

## 5. Braided updo turntable

Portrait, matching `591 × 741` framing. The three angles and the detail appear on the Gallery page. Use the same model, bun, blush backdrop, camera height and distance for all three angles.

- [x] `updo-back.webp`: three-quarter rear view showing the parting climbing to the bun.
- [x] `updo-side.webp`: clean profile showing the bun's height.
- [x] `updo-front.webp`: three-quarter front portrait.
- [x] `updo-detail.webp` (`720 × 640`): close detail of the cornrow parting leading into the bun, labelled as a detail in the gallery.

## 5b. Before and after pairs

`src/lib/BeforeAfter.svelte` compares two square photos with a draggable divider. The first pair is cut from film frames 01 and 05. Each new pair must be the same fictional client, same top, same blush wall, same camera height and distance, with her eyes at the same place in both frames (about 31% from the top, centred), so only the hair changes.

- [x] `before-after/braids-before.webp` and `braids-after.webp` (`860 × 860`): natural hair at the consultation, then waist-length knotless braids.
- [x] `before-after/wig-before.webp` and `wig-after.webp`: hair cornrowed flat under a wig cap, then a finished glueless wig with a natural lace hairline.
- [x] `before-after/silk-press-before.webp` and `silk-press-after.webp`: shrunken natural coils, then a straight silk press with movement.
- [x] `before-after/locs-before.webp` and `locs-after.webp`: grown-out loc roots, then a fresh retwist styled half-up.

## 6. Final review

- [ ] Every replaced image reviewed full size for the defects in section 1.
- [ ] Desktop 1440px and phone 390px checked for each section that uses the image, with the finished style fully visible.
- [ ] Alt text in the component or `catalog.ts` updated if the picture changed.
- [ ] `image-prompts.md` updated with prompts, model and date.
- [ ] `npm run check` and `npm run build` pass.
