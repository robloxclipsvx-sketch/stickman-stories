# CAST_SHEET.md — lies-shrink-you

Rendered from the real SVG rigs (no AI character sheets; free, code-only).

## 1. Leo (ليو) — protagonist / the liar
- **Rig:** `src/shared/Person.tsx`, look `LEO` in `src/scenes/LiesShrink.tsx`
- **Build:** bean head, dot eyes, 3.5 head-heights, ink-dot hands, plum ink
- **Costume:** coral-red shirt `#e05a47`, cream trim `#fff3e6`, dark plum trousers/shoes `#3a2b45`
- **Scale arc (the gimmick):** 1.0 → 0.5 (half height, line 3) → 0.22 (coffee-cup, line 4) → 0.12 (ant, line 5) → overshoot 1.14 → 1.0 (confession, line 10)
- **Expression arc:** proud smile (trophy up) → wide-eyed `o` shock on every shrink → terrified crouch among shards → lidded heavy shame in the explanation → angry determined shout at the shoe → `grin` joy on regrow → sheepish `dash` shrug at the end
- **Key poses:** arms flung `armL/armR ±64` on shrink pulses; arms raised `-72` shouting the confession; helpless shrug `±48` in the final shot

## 2. Roommate — the wronged friend
- **Rig:** `Person.tsx`, look `ROOMIE`
- **Costume:** blue sweater `#4a6fd4`, navy trousers `#22303f`
- **Arc:** friendly smile → furious pointing (`eyes: angry`, `armR: -52`) after the smash → arms-akimbo looming over cup-size Leo
- Present only in the `room` and `cup` worlds; never cropped (safe-zone enforced)

## 3. Stray cat — the lie's prop
- **Rig:** custom `Cat` SVG in `LiesShrink.tsx` (same plum ink, rounded body, dot eyes, minimal stripes, stick legs)
- **Action:** dashes across the floor right-to-left during line 4 exactly while Leo blames it

## Non-speaking gags (props + sprites)
- Falling gold trophy (3D, parabolic tumble + rotation) → ceramic shards that never reassemble
- Giant coffee cup, giant sneaker, tipping balance scale
- `Burst`/`Dust`/`Sparkle`/`Question` 2D sprites from `Critters.tsx`
