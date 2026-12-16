#!/usr/bin/env python3
"""Fusha narration contract for lies-shrink-you: beats, visuals, voice settings.

CI does not call this file directly: `.github/workflows/render.yml` runs
`scripts/generate_narration.py` (edge-tts + WordBoundary -> SUBTITLES.json) and
then `scripts/sync_audio.py`, which imports BEATS/VISUALS/VOICE/RATE/FPS/SCRIPT
from here to compile line-level timing at 24fps.
"""
from __future__ import annotations

import json
import math
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FPS = 24
VOICE = "ar-SA-HamedNeural"
RATE = "+10%"
SCRIPT = "script_arabic.txt"
# /tt fit window: generate_narration.py clamps the real take into 60-70s.
FIT_RANGE = (60.0, 70.0)
BEATS = [
    "hook", "hook", "hook", "escalation", "escalation", "escalation",
    "mystery", "explanation", "explanation", "twist", "twist", "twist", "twist",
]
VISUALS = [
    "Bright apartment: Leo proudly holds the golden trophy, roommate's shelf behind him.",
    "The trophy slips, tumbles and shatters on the floor; Leo frozen mid-grab with wide eyes.",
    "First lie: Leo throws his arms up shouting not-me and pulses down to half height with a shock burst.",
    "Roommate looms angry while a stray cat dashes across; Leo shrinks to coffee-cup size beside the giant cup.",
    "Leo points at the neighbor's door blaming him and shrinks to ant size on the floor tiles.",
    "Macro floor: tiny Leo among giant ceramic shards, the whole room towering over him.",
    "Mystery beat: tiny Leo on the vast floor with a big question mark floating above him.",
    "Explanation beat, cooler light: spotlight on tiny Leo as the hidden weight of the lie appears.",
    "A balance scale tips toward the dark lump of the bigger excuse while Leo feels heavier and smaller.",
    "Giant sneaker close-up: Leo confesses with arms raised and pops back to full height with a burst.",
    "Full-height Leo laughing with joy, arms thrown out, the giant shoe beside him.",
    "Leo looks down at the shattered pieces spread across the floor, his smile fading.",
    "Final ironic wide: full-size Leo next to the broken trophy in a helpless shrug.",
]


def run(args: list[str]) -> str:
    return subprocess.check_output(args, cwd=ROOT, text=True).strip()


def measure(path: Path) -> float:
    """Narration duration in seconds: ffprobe when available, ffmpeg stderr as fallback."""
    import shutil
    if shutil.which("ffprobe"):
        out = run([
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ])
        duration = float(out)
    else:
        exe = shutil.which("ffmpeg")
        if exe is None:
            import imageio_ffmpeg
            exe = imageio_ffmpeg.get_ffmpeg_exe()
        err = subprocess.run([exe, "-hide_banner", "-i", str(path)], cwd=ROOT,
                             capture_output=True, text=True).stderr
        marker = [ln for ln in err.splitlines() if "Duration:" in ln]
        if not marker:
            raise SystemExit(f"Could not measure duration of {path}")
        hhmmss = marker[0].split("Duration:")[1].split(",")[0].strip()
        h, m, s = (float(x) for x in hhmmss.split(":"))
        duration = h * 3600 + m * 60 + s
    if not math.isfinite(duration) or duration <= 0:
        raise SystemExit(f"Invalid narration duration {duration}")
    return duration


def load_lines() -> list[str]:
    return [ln.strip() for ln in (ROOT / SCRIPT).read_text(encoding="utf-8").splitlines() if ln.strip()]


def estimate_subtitles(phrases: list[dict]) -> dict:
    """Line-proportional placeholder word timings (never claimed as verified)."""
    words: list[dict] = []
    for ph in phrases:
        parts = ph["text"].split()
        weights = [max(1, len(w)) for w in parts]
        total = sum(weights)
        cursor = ph["s"]
        span = ph["e"] - ph["s"]
        for w, wt in zip(parts, weights):
            end = ph["e"] if w is parts[-1] else cursor + span * wt / total
            words.append({"w": w, "s": round(cursor, 3), "e": round(end, 3)})
            cursor = end
    return {
        "source": "estimated",
        "fps": FPS,
        "note": "Placeholder line-proportional word timings for local QA; GitHub Actions replaces this with exact edge-tts WordBoundary timestamps.",
        "words": words,
    }


def keep_real_subtitles(duration: float) -> bool:
    """True when generate_narration.py already wrote exact edge-tts timings that fit the take."""
    path = ROOT / "SUBTITLES.json"
    if not path.is_file():
        return False
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return False
    words = data.get("words") or []
    if data.get("source") != "edge-tts" or not words:
        return False
    try:
        return all(0 <= float(w["s"]) < float(w["e"]) for w in words) and words[-1]["e"] <= duration + 1.5
    except (KeyError, TypeError, ValueError):
        return False


def compile_timing(duration: float) -> None:
    """Line-proportional timing estimates (never word-level claims) + 3-second shot grid at 24fps."""
    lines = load_lines()
    if len(lines) != len(BEATS):
        raise SystemExit(f"Expected {len(BEATS)} narration lines, got {len(lines)}")
    frame_count = math.ceil(duration * FPS)
    weights = [max(1, len(ln.split())) for ln in lines]
    total_weight = sum(weights)
    cursor = 0.0
    phrases = []
    for i, (text, weight) in enumerate(zip(lines, weights)):
        end = duration if i == len(lines) - 1 else cursor + duration * weight / total_weight
        phrases.append({"text": text, "s": round(cursor, 3), "e": round(end, 3),
                        "beat": BEATS[i], "visual": VISUALS[i], "timing": "estimated line-level"})
        cursor = end

    if not keep_real_subtitles(duration):
        (ROOT / "SUBTITLES.json").write_text(
            json.dumps(estimate_subtitles(phrases), ensure_ascii=False, indent=2) + "\n",
            encoding="utf-8")

    # cuts every 2.5-3.5s: target 3.0s grid
    shot_count = max(1, math.ceil(duration / 3.0))
    shots = []
    for si in range(shot_count):
        a = round(frame_count * si / shot_count)
        b = frame_count if si == shot_count - 1 else round(frame_count * (si + 1) / shot_count)
        mid = (a + b) / 2 / FPS
        pi = next((i for i, ph in enumerate(phrases) if ph["s"] <= mid < ph["e"]), len(phrases) - 1)
        ph = phrases[pi]
        shots.append({
            "id": f"S{si + 1:02d}", "a": a, "b": b, "beat": ph["beat"],
            "narrationCue": ph["text"], "visual": ph["visual"], "timing": "estimated line-level",
            "camera": {"move": "smooth eased reframe", "cutEverySecondsTarget": "2.5-3.5"},
        })
    (ROOT / "ALIGNMENT.json").write_text(json.dumps({
        "duration": round(duration, 3), "fps": FPS, "voice": VOICE, "rate": RATE,
        "method": "Estimated line-level alignment proportional to whitespace word counts; no ASR/word alignment.",
        "verified": False, "phrases": phrases,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "TIMELINE.json").write_text(json.dumps({
        "revision": 1, "fps": FPS, "durationInFrames": frame_count,
        "estimatedAudioDurationSeconds": round(duration, 3),
        "timingStatus": "Estimated line-level; frame count derived from narration duration.",
        "shots": shots, "events": [], "xfade": [], "planned": [],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (ROOT / "SHOT_PLAN.json").write_text(json.dumps({
        "revision": 1, "fps": FPS, "estimatedDurationSeconds": round(duration, 3),
        "shots": [{"id": s["id"], "start": round(s["a"] / FPS, 3), "end": round(s["b"] / FPS, 3),
                   "beat": s["beat"], "narrationCue": s["narrationCue"], "visual": s["visual"],
                   "camera": s["camera"]} for s in shots],
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    subs = json.loads((ROOT / "SUBTITLES.json").read_text(encoding="utf-8"))
    print(f"Compiled {len(shots)} shots for {duration:.3f}s ({frame_count} frames at {FPS} fps); "
          f"subtitles source={subs.get('source')} words={len(subs.get('words', []))}.")
