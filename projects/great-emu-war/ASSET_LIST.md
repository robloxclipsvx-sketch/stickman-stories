# Asset List — no paid generation

| Asset | Use | Source / implementation |
|---|---|---|
| Outback panorama | Distant Western Australian wheat fields, sky and ridge | Generated for this short; `public/bg/outback-panorama.jpg` |
| Australian farmhouse | Far/medium farm landmark | Reused `public/models/farmhouse_au.glb` |
| Truck | Soldier transport and failed chase | Reused `public/models/truck.glb` |
| Hay bales | Wheat-field dressing | Reused `public/models/haybale.glb` |
| Gum trees | Mid-ground silhouettes | Reused `public/models/gumtree.glb` |
| Windmill | Far landmark | Reused `public/models/windmill.glb` |
| Wheat / road / fence / Lewis guns | Story-critical near props | Procedural geometry and instanced wheat in `src/scenes/GreatEmuWar.tsx` |
| Soldier, commander, emus | Animated cast | Existing SVG rigs/sprite components in `src/shared/Person.tsx` and `Critters.tsx` |
| SFX and score | Quiet ambient bed and small accents | Generated locally in Python during CI; no third-party samples |
| Narration | Moroccan Darija | GitHub Actions runs `edge-tts` with `ar-MA-JamalNeural`, `+12%`; no key or paid API |

All model/background assets are included in the supplied skill kit. No new image/model generation or paid service is used.
