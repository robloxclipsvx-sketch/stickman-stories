#!/usr/bin/env python3
"""Measure narration.mp3 and rebuild line-level provisional timeline at 30fps."""
from __future__ import annotations
import importlib.util
import json
import math
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FPS = 30
VOICE_FILE = ROOT / "public" / "narration.mp3"


def load_builder():
    spec = importlib.util.spec_from_file_location("prepare_render", ROOT / "scripts" / "prepare_render.py")
    if spec is None or spec.loader is None:
        raise RuntimeError("Could not load project timeline builder")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main():
    if not VOICE_FILE.is_file():
        raise SystemExit(f"Missing generated narration: {VOICE_FILE}")
    duration = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration", "-of",
        "default=noprint_wrappers=1:nokey=1", str(VOICE_FILE),
    ], cwd=ROOT, text=True).strip())
    if not math.isfinite(duration) or duration <= 0:
        raise SystemExit(f"Invalid narration duration {duration}")
    module = load_builder()
    lines = [line.strip() for line in (ROOT / "script_darija.txt").read_text(encoding="utf-8").splitlines() if line.strip()]
    if len(lines) != len(module.BEATS):
        raise SystemExit(f"Expected {len(module.BEATS)} script lines, received {len(lines)}")
    weights = [max(1, len(line.split())) for line in lines]
    total_weight = sum(weights)
    phrases = []
    cursor = 0.0
    for i, (text, weight) in enumerate(zip(lines, weights)):
        end = duration if i == len(lines) - 1 else cursor + duration * weight / total_weight
        phrases.append({"text": text, "s": round(cursor, 3), "e": round(end, 3), "beat": module.BEATS[i], "timing": "estimated line-level"})
        cursor = end
    frames = math.ceil(duration * FPS)
    shot_count = max(1, math.ceil(duration / 3.0))
    shots = []
    for i in range(shot_count):
        a = round(frames * i / shot_count)
        b = frames if i == shot_count - 1 else round(frames * (i + 1) / shot_count)
        mid = (a + b) / (2 * FPS)
        pi = next((j for j, phrase in enumerate(phrases) if phrase["s"] <= mid < phrase["e"]), len(phrases) - 1)
        phrase = phrases[pi]
        shots.append({"id": f"S{i + 1:02d}", "a": a, "b": b, "beat": phrase["beat"],
                      "narrationCue": phrase["text"], "visual": module.VISUALS[pi],
                      "timing": "estimated line-level",
                      "camera": {"move": "smooth eased reframe", "cutEverySecondsTarget": "2-4"}})
    alignment = {"duration": round(duration, 3), "fps": FPS, "voice": module.VOICE, "rate": module.RATE,
                 "method": "Estimated line-level alignment proportional to whitespace word counts; no ASR/word alignment.",
                 "verified": False, "phrases": phrases}
    timeline = {"revision": 3, "fps": FPS, "durationInFrames": frames,
                "estimatedAudioDurationSeconds": round(duration, 3),
                "timingStatus": "Provisional line-level alignment; audio duration measured via ffprobe.",
                "shots": shots, "events": [], "xfade": [], "planned": []}
    plan = {"revision": 3, "fps": FPS, "estimatedDurationSeconds": round(duration, 3),
            "shots": [{"id": s["id"], "start": round(s["a"] / FPS, 3), "end": round(s["b"] / FPS, 3),
                       "beat": s["beat"], "narrationCue": s["narrationCue"], "visual": s["visual"], "camera": s["camera"]}
                      for s in shots]}
    for name, data in (("ALIGNMENT.json", alignment), ("TIMELINE.json", timeline), ("SHOT_PLAN.json", plan)):
        (ROOT / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Measured narration {duration:.3f}s => {frames} frames at {FPS}fps; line timing remains provisional.")


if __name__ == "__main__":
    main()
