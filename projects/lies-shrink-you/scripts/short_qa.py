#!/usr/bin/env python3
"""Static short QA for CI-prepared narration timing (does not render or claim video review)."""
import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
timeline = json.loads((ROOT / "TIMELINE.json").read_text(encoding="utf-8"))
alignment = json.loads((ROOT / "ALIGNMENT.json").read_text(encoding="utf-8"))
scene = json.loads((ROOT / "SCENE.json").read_text(encoding="utf-8"))
subs = json.loads((ROOT / "SUBTITLES.json").read_text(encoding="utf-8"))
errors = []
shots = timeline.get("shots", [])

if timeline.get("fps") != 24 or scene.get("fps") != 24:
    errors.append("FPS must be 24 (post-mortem fast format)")
if (scene.get("width"), scene.get("height")) != (720, 1280):
    errors.append("Expected 720x1280 vertical composition")
if scene.get("mode") != "tt":
    errors.append("Scene mode must be tt for this /tt short")

end = 0
lengths = []
for shot in shots:
    if shot.get("a") != end or not isinstance(shot.get("b"), int) or shot["b"] <= shot["a"]:
        errors.append(f"Frame gap/overlap or invalid range at {shot.get('id')}")
        break
    end = shot["b"]
    lengths.append((shot["b"] - shot["a"]) / 24)
if end != timeline.get("durationInFrames"):
    errors.append("Shot ranges do not cover total duration")
if not shots:
    errors.append("No shots in timeline")
if any(not 2.5 <= seconds <= 3.5 for seconds in lengths):
    errors.append("Camera cuts must land in the 2.5-3.5 second range")

if alignment.get("verified") is not False:
    errors.append("Estimated alignment must remain unverified")
if len(alignment.get("phrases", [])) != 13:
    errors.append("Expected all 13 approved narration line cues")

duration = float(alignment.get("duration", 0))
if not 58.0 <= duration <= 72.0:
    errors.append(f"Narration duration {duration:.1f}s should land in the 60-70s /tt window (±2s tolerance)")
expected_frames = math.ceil(duration * 24)
if abs(expected_frames - int(timeline.get("durationInFrames", 0))) > 1:
    errors.append("Timeline frame count diverges from measured/provisional alignment duration")

# --- subtitles ---
if subs.get("source") not in ("edge-tts", "estimated"):
    errors.append("SUBTITLES.json source must be edge-tts or estimated")
words = subs.get("words", [])
if len(words) < 80:
    errors.append(f"SUBTITLES.json needs >= 80 word timings, got {len(words)}")
w_end = 0.0
for i, word in enumerate(words):
    try:
        s, e = float(word["s"]), float(word["e"])
    except (KeyError, TypeError, ValueError):
        errors.append(f"Subtitle word {i} is malformed")
        break
    if not (0 <= s < e <= duration + 1.5) or s < w_end - 0.01:
        errors.append(f"Subtitle word {i} out of range or non-monotonic")
        break
    w_end = e
if words and w_end < duration - 3.0:
    errors.append("Subtitle words do not cover the narration tail")

# --- script ---
script_lines = [ln for ln in (ROOT / "script_arabic.txt").read_text(encoding="utf-8").splitlines() if ln.strip()]
if len(script_lines) != 13:
    errors.append(f"script_arabic.txt must keep 13 phrase lines, got {len(script_lines)}")
if sum(len(ln.split()) for ln in script_lines) < 120:
    errors.append("script_arabic.txt should carry at least 120 words for the 60-70s window")

# --- captions overlay contract ---
captions = (ROOT / "src" / "components" / "CaptionsOverlay.tsx").read_text(encoding="utf-8")
for marker in ("#FFD700", "22%", "text-stroke", "paint-order", "Cairo", "1.08"):
    if marker not in captions:
        errors.append(f"CaptionsOverlay.tsx missing contract marker {marker}")
if "blue" in captions.lower() and "no blue" not in captions.lower():
    errors.append("CaptionsOverlay must not draw a blue box/background card")

# --- camera safe zone: distance 5.5-8.0 units, look target near set centre ---
scene_src = (ROOT / "src" / "scenes" / "LiesShrink.tsx").read_text(encoding="utf-8")
cam_pairs = re.findall(r"pos:\s*\[([^\]]+)\],\s*look:\s*\[([^\]]+)\]", scene_src)
if len(cam_pairs) < 6:
    errors.append(f"Expected at least 6 camera definitions, found {len(cam_pairs)}")
for i, (pos_s, look_s) in enumerate(cam_pairs):
    try:
        pos = [float(x) for x in pos_s.split(",")]
        look = [float(x) for x in look_s.split(",")]
    except ValueError:
        errors.append(f"Camera {i} has unparsable coordinates")
        continue
    dist = math.sqrt(sum((a - b) ** 2 for a, b in zip(pos, look)))
    if not 5.5 <= dist <= 8.0:
        errors.append(f"Camera {i} distance {dist:.2f} outside the 5.5-8.0 unit rule")
    if not -1.3 <= look[0] <= 1.3:
        errors.append(f"Camera {i} look.x {look[0]} outside the centred safe zone")

print(f"Short QA: {len(shots)} shots; {timeline.get('durationInFrames')} frames at 24fps; "
      f"duration {alignment.get('duration')}s; {len(words)} subtitle words ({subs.get('source')}); "
      f"{len(cam_pairs)} cameras checked.")
print("Alignment status:", alignment.get("method"))
print("Scope: static timing/assets only; rendered frames, final playback and audio sync must be inspected in CI.")
if errors:
    print("\n".join("FAIL: " + e for e in errors))
    raise SystemExit(1)
print("PASS: timing metadata, caption contract, camera safe zone and shot cadence checks.")
