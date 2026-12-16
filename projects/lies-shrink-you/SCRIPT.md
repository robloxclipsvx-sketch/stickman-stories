# SCRIPT.md — ليو وكل كذبة (lies-shrink-you)

- **Mode:** `/tt` vertical 9:16, 720x1280, 24fps, target 60-70 s
- **Language:** Modern Standard Arabic (الفصحى), gripping narrator voice
- **Voice:** `ar-SA-HamedNeural`, rate `+10%` (GitHub Actions / edge-tts)
- **Source inspiration:** viral paradox format (`https://youtu.be/gFsTR2Ok7ro` style loop)
- **Word count:** ~158 words across 13 phrase lines
- **Status:** approved for autonomous production (no pauses per workflow)

## 5-beat structure

| Beat | Lines | What happens |
| :--- | :--- | :--- |
| Hook (0-5s) | 1-3 | Paradox stated; Leo drops the prized trophy, denies it, shrinks to half height |
| Escalation | 4-6 | "A stray cat ran in!" -> coffee-cup size; blames the neighbor -> ant size among giant shards |
| Mystery Question | 7 | How do you survive in a giant world when one excuse could make you vanish? |
| Explanation (`انظر يا صديقي...`) | 8-9 | Every lie carries hidden weight; bigger excuses make you smaller before the truth |
| Ironic Twist | 10-13 | Beside the giant shoe Leo confesses, pops back to full size - the truth fixed his size but not the broken trophy |

## Copyable narration (one phrase per line, no paragraph breaks, no ellipses)

```text
تخيّل أن كل كذبة تُصغّر جسدك إلى النصف! وهذا ما حدث مع ليو اليوم.
سقط كأس زميله الثمين من يده فتحطّم، فقال مسرّعًا: أنا لم ألمسه!
وفي اللحظة نفسها تقسّم جسده إلى نصفه، والزميل ينظر إليه مصدومًا.
حاول ليو التهرّب بحجة أكبر: قطة برية دخلت البيت! فصار بحجم كوب القهوة.
ثم لوّم الجار بدلًا منه، وفي نفس اللحظة صار أصغر من النملة.
على الأرض بجانب شظايا الخزف العملاقة، بدا العالم كله جبلًا ضخمًا فوقه.
كيف تنجو في عالمٍ ضخم، حين اعتذارٌ واحد قد يجعلك تختفي تمامًا؟
انظر يا صديقي، كل كذبة تحمل وزنًا خفيًا لا تراه عينك.
وكلما غطّيت خطأً صغيرًا بحجة أكبر، صرت أصغر يومًا بعد يوم أمام الحقيقة.
عند الحذاء العملاق اعترف أخيرًا بصوتٍ عالٍ: أنا من كسرته!
فارتدّ جسده إلى حجمه الطبيعي في لحظة واحدة، وامتلأ قلبه بالفرح.
لكنه نظر إلى الشظايا المتناثرة على الأرض، وفهم أن شيئًا ما لم يتغيّر.
الحقيقة أعادت له حجمه، لكنها لم تُعد الكأس المحطّم كما كان!
```

## Timing authority

- `scripts/prepare_render.py` compiles line-proportional `ALIGNMENT.json`, `TIMELINE.json`, `SHOT_PLAN.json` at 24fps (cuts every 2.5-3.5 s).
- `scripts/generate_narration.py` writes exact word timings to `SUBTITLES.json` (edge-tts `WordBoundary`) and clamps the take into 60-70 s.
- Frame counts derive from the measured narration; nothing is hard-coded to a guessed duration.
