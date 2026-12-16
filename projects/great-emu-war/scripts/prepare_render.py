#!/usr/bin/env python3
"""Generate the approved Darija narration in CI and compile estimated line-level timing."""
from __future__ import annotations

import json
import math
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FPS = 30
VOICE = "ar-MA-JamalNeural"
RATE = "+12%"
BEATS = [
    "hook", "setup", "setup", "escalation", "escalation", "escalation", "escalation",
    "mystery", "explanation", "explanation", "twist", "twist", "twist",
]
VISUALS = [
    "Paradox hook: an emu faces a startled soldier; establish the odd matchup.",
    "Outback wheat field; emus move into the crop and a damaged fence is visible.",
    "Three soldiers unload two Lewis guns and ammunition from a truck.",
    "A soldier sights a flock across the field; slow push-in.",
    "The emus split into small groups and run in different directions.",
    "Ambush beside a water trough; a gun jams and the birds scatter.",
    "A truck-mounted gun bumps along a rough track while emus outrun it.",
    "Question beat: soldiers look from their equipment to the elusive flock.",
    "Cooler explanatory light; show the scattered flock from a high, wide angle.",
    "A gust-like sweep of dust separates the birds; the gun has no clear target.",
    "The first withdrawal, then a visual return to the field.",
    "A report sheet shows the claimed count as a simple prop, not a title card.",
    "Final pullback to the fence line; ironic focus on the practical barrier.",
]


def run(args: list[str]) -> str:
    return subprocess.check_output(args, cwd=ROOT, text=True).strip()


def main() -> None:
    lines = [line.strip() for line in (ROOT / "script_darija.txt").read_text(encoding="utf-8").splitlines() if line.strip()]
    if len(lines) != len(BEATS):
        raise SystemExit(f"Expected {len(BEATS)} narration lines, got {len(lines)}")
    narration = " ".join(lines).replace("…", "،").replace("...", "،")
    raw = ROOT / "public" / "narration-source.mp3"
    final = ROOT / "public" / "narration.mp3"
    subprocess.run([
        "edge-tts", "--voice", VOICE, "--rate=+12%",
        "--text", narration, "--write-media", str(raw),
    ], cwd=ROOT, check=True)
    subprocess.run([
        "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(raw),
        "-af", "silenceremove=start_periods=1:start_duration=0.08:start_threshold=-48dB:stop_periods=1:stop_duration=0.12:stop_threshold=-48dB",
        "-codec:a", "libmp3lame", "-b:a", "128k", str(final),
    ], cwd=ROOT, check=True)
    raw.unlink(missing_ok=True)
    duration = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(final)]))
    if not math.isfinite(duration) or duration <= 0:
        raise SystemExit(f"Invalid narration duration: {duration}")
    frame_count = math.ceil(duration * FPS)

    # Line timings are proportional estimates, not word-level ASR. CI uses the real clip duration.
    weights = [max(1, len(line.split())) for line in lines]
    total_weight = sum(weights)
    cursor = 0.0
    phrases = []
    for i, (text, weight) in enumerate(zip(lines, weights)):
        end = duration if i == len(lines) - 1 else cursor + duration * weight / total_weight
        phrases.append({"text": text, "s": round(cursor, 3), "e": round(end, 3), "beat": BEATS[i], "timing": "estimated line-level"})
        cursor = end

    # A continuous 3-second cut grid ensures 2-4 second camera reframes, while each cut inherits
    # the line cue active at its midpoint. Phrase times remain estimates, never word-level claims.
    shots = []
    shot_count = max(1, math.ceil(duration / 3.0))
    for shot_index in range(shot_count):
        a = round(frame_count * shot_index / shot_count)
        b = frame_count if shot_index == shot_count - 1 else round(frame_count * (shot_index + 1) / shot_count)
        mid = (a + b) / 2 / FPS
        phrase_index = next((i for i, phrase in enumerate(phrases) if phrase["s"] <= mid < phrase["e"]), len(phrases) - 1)
        phrase = phrases[phrase_index]
        shots.append({
            "id": f"S{shot_index + 1:02d}", "a": a, "b": b, "beat": phrase["beat"],
            "narrationCue": phrase["text"], "visual": VISUALS[phrase_index], "timing": "estimated line-level",
            "camera": {"move": "smooth eased reframe", "cutEverySecondsTarget": "2-4"},
        })

    (ROOT / "ALIGNMENT.json").write_text(json.dumps({
        "duration": round(duration, 3), "fps": FPS, "voice": VOICE, "rate": RATE,
        "method": "Estimated line-level alignment proportional to whitespace word counts; no ASR/word alignment.",
        "verified": False, "phrases": phrases,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "TIMELINE.json").write_text(json.dumps({
        "revision": 2, "fps": FPS, "durationInFrames": frame_count, "estimatedAudioDurationSeconds": round(duration, 3),
        "timingStatus": "Estimated line-level; frame count derived from CI narration duration.",
        "shots": shots, "events": [], "xfade": [], "planned": [],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "SHOT_PLAN.json").write_text(json.dumps({
        "revision": 2, "fps": FPS, "estimatedDurationSeconds": round(duration, 3),
        "shots": [{"id": s["id"], "start": round(s["a"] / FPS, 3), "end": round(s["b"] / FPS, 3),
                   "beat": s["beat"], "narrationCue": s["narrationCue"], "visual": s["visual"], "camera": s["camera"]}
                  for s in shots],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    for command in ([sys.executable, "audio/music.py", str(duration)], [sys.executable, "audio/sfx_gen.py", str(duration)], [sys.executable, "audio/mix.py"]):
        subprocess.run(command, cwd=ROOT, check=True)
    print(f"Voice: {VOICE} at {RATE}; duration {duration:.3f}s; {frame_count} frames at {FPS} fps; {len(shots)} estimated shots.")


if __name__ == "__main__":
    main()
