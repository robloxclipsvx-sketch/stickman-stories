# STYLE — sharks-older-than-trees

House style from `3d-stickman/SKILL.md` + `references/STYLE_BIBLE.md` + `references/visual-direction.md`.

## Characters (2D SVG rigs, flat cartoon over 3D)
- Bean head (h/w ≈ 0.93, pointier crown, narrower chin), tiny low deadpan face, dot eyes, no blush/highlights.
- Torso bean/gumdrop; arms & legs single thin ink strokes (~0.055 head width); ink-dot hands; ~3.5 head-heights tall, legs ~1.4 HH.
- Ink: dark plum `#201628`–`#2f1d28` (rig uses `#2a1a26`), flat colours, glossy vinyl gradient lit from key side, rim light, thicker outline shadow side.
- Headwear sits low on the skull; outfits ≤ ~5 simple torso details.
- **Shark** follows non-human rules: simple rounded silhouette, minimal markings, same plum ink, deadpan eye, never detailed mascot rendering.

## World (3D toon, near ink / far haze)
- Chunky geometry, procedural hand-painted canvas textures, thin near-black ink on near/mid geometry (`InkLines` ~2.6 px at 1080, creases 35–40°) + back-face hulls on round shapes; far backdrop unlined & hazy.
- Painted panoramas wrapped on a large cylinder (`Backdrop`), horizon set so real ground covers the painted foreground; fog colour = horizon colour.
- Bridge light presets applied: day key az 75/el 48 warm `#ffe2b0`, violet-blue shade, hemisphere `#bcd8ff`/`#8a6aa8`; explanation beat shifts cooler; finale golden.

## Camera & editing
- Continuous eased glides between shot cameras (smootherstep/ease-out bursts), slow push-ins on holds, low heights, 2–5° dutch roll, hard cuts only on big jumps, 6-frame white flash on section changes.
- DOF blur on close/medium shots (~2.5–3 px), wides sharp.

## Effects
- Flat 2D sprites composited in: Burst (impact), Sparkle, Dust, Question (mystery beat).

## Delivery
- 1080x1920, 30 fps; narration bed mixed to −14 LUFS; no captions (house rule).
