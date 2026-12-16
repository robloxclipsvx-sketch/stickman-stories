#!/usr/bin/env python3
"""Static short QA for CI-prepared narration timing (does not render or claim video review)."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
timeline = json.loads((ROOT / "TIMELINE.json").read_text(encoding="utf-8"))
alignment = json.loads((ROOT / "ALIGNMENT.json").read_text(encoding="utf-8"))
scene = json.loads((ROOT / "SCENE.json").read_text(encoding="utf-8"))
errors = []
shots = timeline.get("shots", [])
if timeline.get("fps") != 30 or scene.get("fps") != 30:
    errors.append("FPS must be 30")
if (scene.get("width"), scene.get("height")) != (1080, 1920):
    errors.append("Expected 1080x1920 vertical composition")
if scene.get("mode") != "tt":
    errors.append("Scene mode must be tt for this /tt short")
end = 0
lengths = []
for shot in shots:
    if shot.get("a") != end or not isinstance(shot.get("b"), int) or shot["b"] <= shot["a"]:
        errors.append(f"Frame gap/overlap or invalid range at {shot.get('id')}")
        break
    end = shot["b"]
    lengths.append((shot["b"] - shot["a"]) / 30)
if end != timeline.get("durationInFrames"):
    errors.append("Shot ranges do not cover total duration")
if not shots:
    errors.append("No shots in timeline")
if any(not 1.9 <= seconds <= 4.1 for seconds in lengths):
    errors.append("Camera intervals should be in the 2-4 second range (±0.1s rounding tolerance)")
if alignment.get("verified") is not False:
    errors.append("Estimated alignment must remain unverified")
if len(alignment.get("phrases", [])) != 13:
    errors.append("Expected all 13 approved narration line cues")
duration = float(alignment.get("duration", 0))
if not 55.0 <= duration <= 85.0:
    errors.append(f"Narration duration {duration:.1f}s should land in the 60-80s /tt window (±5s tolerance)")
expected_frames = round(duration * 30)
if abs(expected_frames - int(timeline.get("durationInFrames", 0))) > 1:
    errors.append("Timeline frame count diverges from measured/provisional alignment duration")
print(f"Short QA: {len(shots)} shots; {timeline.get('durationInFrames')} frames at 30fps; estimated duration {alignment.get('duration')}s.")
print("Alignment status:", alignment.get("method"))
print("Scope: static timing/assets only; rendered frames, final playback and audio sync must be inspected in CI.")
if errors:
    print("\n".join("FAIL: " + e for e in errors))
    raise SystemExit(1)
print("PASS: timing metadata and shot cadence checks.")
