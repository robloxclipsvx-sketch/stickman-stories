# STYLE.md — Rick's Clips hybrid aesthetic for lies-shrink-you

Derived from `3d-stickman/SKILL.md` house style + `references/STYLE_BIBLE.md` look targets.

## Characters (2D SVG rigs, bold crisp outlines)
- Bean-shaped heads (h/w ~0.93), tiny low deadpan face with dot eyes, no blush, no eye highlights.
- Limbs as single thin ink strokes (~0.055 of head width), ink-dot hands, ~3.5 head-heights tall, legs ~1.4 HH.
- Dark-plum ink `#2a1a26` outlines, flat colours, glossy vinyl shading lit from the key side, contact shadow under the feet.
- **Expressions carry the story:** `eyes: wide/angry/lidded`, `mouth: o/grin/frown/wobble/dash` — big readable reactions on every beat; exaggerated poses (arms flung up on shrink, pointing accusation, helpless shrug).
- **Dynamic scale is the gag:** Leo's `h` animates 1.0 -> 0.5 -> 0.22 -> 0.12 -> overshoot 1.14 -> 1.0 with 7-frame ease pulses plus burst sprites.

## World (3D toon, stylized)
- Chunky apartment geometry with procedural canvas textures (warm cream tile grid ~0.7 units so tiles read giant at floor level).
- Thin near-black ink lines on near/mid geometry (`InkLines`), back-face hulls on round shapes.
- Painted far backdrop (`public/bg/city-*.jpg`) wrapped on the Backdrop cylinder, visible through the window opening for parallax.
- Warm key + blue/violet shade by default; explanation beat shifts night-blue; twist beat goes golden (house rule).
- Fog matches the painted horizon colour; DOF blur 1.5-2.8px on the 3D layer for close shots.

## Camera & editing
- Hard cut every **2.5-3.5 s** (24fps shot grid from `TIMELINE.json`).
- Smooth eased reframe on each cut (12f glide) + slow push-in drift; rolls 2-3° for drama.
- **Safe zone:** every active character stays at `x ∈ [-1.1, 1.1]`; all cameras sit **5.5-8.0 units** from their look target with `look.x` centred — no cropped bodies, no empty shots (enforced by `scripts/short_qa.py`).
- 4-6 frame white flash on world changes (never on frame 0).

## Captions
- Transparent overlay at `bottom: 22%` — no box, no card, no blue background.
- Cairo 900 (Tajawal ExtraBold fallback), RTL, `-webkit-text-stroke: 6px #000000`, `paint-order: stroke fill`, hard black drop shadow.
- 2-4 words visible; the spoken word pops `1.08x` in `#FFD700` with yellow sparks; others `#FFFFFF`.

## Sound
- Fusha narration forward and clear; playful-mystery marimba bed ~14 dB under voice; story-synced crash / whoosh / pop / sparkle cues from `ALIGNMENT.json`; final mix loudnorm I=-14.
