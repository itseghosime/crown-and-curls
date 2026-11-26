# Hero video prompt for Codex

Create the homepage hero video for Crown & Curls from the five film frames in `images/film/`. Done on 25 November 2026 as `images/video/hero-film.mp4`; the site plays silent encodes of it (`hero-desktop.mp4`, `hero-mobile.mp4`, `hero-poster.webp`). Use this brief again to make a longer or better take, then overwrite `hero-film.mp4` and re-encode. Read `AGENTS.md`, `docs/style-guide.md` and `docs/image-checklist.md` first.

## The story (one continuous loop, 16–20 seconds)

One appointment in a light, minimal salon in Benin City: the stylist parts the client's natural hair, sections it, braids by hand, and the client sees her finished knotless braids in the mirror. Every shot uses the matching frame below as its **start image**, so the stylist, client, wardrobe and room stay identical.

| Shot | Start image | Length | Motion (one continuous action per shot) |
|---|---|---|---|
| 1 Arrival and parting | `film-01-parting-2400.webp` | 4 s | Slow dolly-in from medium-wide. The stylist draws the rat-tail comb from the hairline to the crown to make a clean centre part; the client breathes and blinks naturally; the sheer curtain drifts slightly. |
| 2 Sectioning | `film-02-sections-2400.webp` | 3.5 s | Gentle push-in over the stylist's shoulder. She lifts a fresh square section with the comb tail and clips the rest aside. Finished braids at the back sway a little. |
| 3 Braiding (hero moment) | `film-03-hands-2400.webp` | 4.5 s | Macro, almost still camera with a slow drift. Her fingers cross three strands over and over, plaiting a knotless braid downward; natural hair visibly feeds into the extension. Rack focus from the fingers to the client's eye in the last second. |
| 4 The mirror | `film-04-mirror-2400.webp` | 3.5 s | Slow arc toward the mirror. The client lifts her chin and smiles at her reflection; the stylist rests both hands on her shoulders. The reflection must mirror the real people exactly. |
| 5 The crown | `film-05-crown-2400.webp` | 3.5 s | Slow pull-back. The client turns her head slightly toward camera with a calm smile and her braids swing softly; the curtain moves in the window light. Hold the last frame. |

Join shots with soft 0.6–0.8 second cross-dissolves. Fade the last second back toward the opening frame, or dissolve shot 5 into shot 1, so the loop has no visible jump.

## Prompt to give the video model (per shot)

Use image-to-video with the start image attached. Fill in `[MOTION]` from the table above.

> Animate the attached image as a photorealistic, cinematic 16:9 shot. Keep the exact same people, faces, skin, wardrobe, hairstyle, room, colours and lighting as the reference: no drift, no deformation, consistent character throughout. [MOTION]. Natural, unhurried human movement, realistic hands with five fingers, realistic individual hair strands and braids, fabric and curtain moving softly. Soft daylight from the window with a warm brass pendant glow; light, minimal blush-pink salon; porcelain, blush, rose and cocoa colour grade; gentle film grain; shallow depth of field. Smooth, stable camera. No text, no logos, no extra people, no flicker, no morphing, no warped fingers, no duplicated people, no new objects appearing.

Model guidance:

- Use a strong image-to-video model such as Seedance 2.5, Kling 3 Pro or Veo 3.1.
- Generate silent clips at 1080p, 24 or 25 fps.
- Describe the motion only; do not re-describe the image.
- Keep each clip to one action, because multi-beat prompts drift.
- Generate two takes per shot if the budget allows, and keep the steadier one.

## Fix these continuity details while animating

- [ ] Braid length must match between shots 4 and 5. Use the waist length from frame 05, or regenerate frame 04 with waist-length braids before animating.
- [ ] Shot 4: the mirror reflection must show the same stylist and client, mirrored correctly, with no extra person.
- [ ] The client's gold stud earrings, ivory camisole and the stylist's rose head wrap and pink linen apron stay identical in every shot.
- [ ] No light stands, cameras or salon equipment that isn't in the start frames.

## Edit and export

1. Cut the clips in order with ffmpeg using `xfade=transition=fade`. Apply one gentle shared grade if the clips differ: slightly lifted shadows, warm-pink highlights, saturation around 0.92.
2. Export three files, overwriting the current ones:
   - `images/video/hero-desktop.mp4`: 1280 × 720 or 1920 × 1080, H.264, `-crf 23–26 -preset slow -movflags +faststart -an`, under 3.5 MB.
   - `images/video/hero-mobile.mp4`: 854 × 480, same settings at `-crf 26`, under 1 MB. Phones crop this to portrait around the centre, so keep faces and hands inside the middle 50% of the width.
   - `images/video/hero-poster.webp`: one frame from shot 3 (the braiding hands), quality 74.
3. No audio track. The video is muted and loops.

## Wire-up and review

- [ ] No code changes are needed if the file names stay the same; `src/lib/Hero.svelte` already plays these files.
- [x] The hero credit already reads `AI-generated film`.
- [ ] Update the "Hero video" entry in `image-prompts.md` with the model, prompts, date and any rejected takes.
- [ ] Watch the loop in the browser at 1440px and 390px: faces and hands stay in frame, the headline stays readable over the footage, there is no visible jump at the loop point, and the pause button works.
- [ ] Run `npm run check` and `npm run build`.
