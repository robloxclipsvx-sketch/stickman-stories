#!/usr/bin/env python3
"""Darija narration contract for sharks-older-than-trees: beats, visuals, voice settings.

CI does not call this file: `.github/workflows/render.yml` generates the voice with
edge-tts and then runs `scripts/sync_audio.py`, which imports BEATS/VISUALS/VOICE/RATE
from here to compile line-level timing. Running this file directly performs the full
local generation (requires the optional `edge-tts` package).
"""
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
    "hook", "setup", "setup", "escalation", "escalation", "escalation",
    "mystery", "explanation", "explanation", "explanation", "explanation",
    "twist", "twist",
]
VISUALS = [
    "Paradox hook: a shark fin slices a prehistoric sea while barren rock islets sit behind - nothing green anywhere.",
    "Primordial ocean wide shot: sharks patrol teal water under a hazy volcanic sky.",
    "Barren rock shore: hot stone, sand and heat shimmer; no plants anywhere, the sun beats down.",
    "First sapling sprouts from a crack in the rock while a grey ancient shark glides past in the tide.",
    "Timeline gag: the tiny young tree stands beside the old shark; the presenter compares their heights.",
    "Five extinction meteors streak and splash; the shark swims on unbothered through darkening water.",
    "Mystery beat: presenter on the shore with a big question mark, looking from the sea to the empty land.",
    "Explanation beat, cooler light: dive below the surface, life teeming in the sea before the land.",
    "Bare rock cross-section: no soil yet, the seed lands and nothing grows; soil layers build later.",
    "Analogy: a backyard pool before the garden - water first, then grass, then a sapling.",
    "Deep blue: the shark glides alone, no shade needed, just open water.",
    "Ancient forest wide in golden light; the forest looks old but small next to the shark.",
    "Final ironic hold: shark as landlord in front, forest behind; the presenter shrugs.",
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
        import shutil as _sh
        exe = _sh.which("ffmpeg")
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


def compile_timing(duration: float) -> None:
    """Line-proportional timing estimates (never word-level claims) + 3-second shot grid."""
    lines = [ln.strip() for ln in (ROOT / "script_darija.txt").read_text(encoding="utf-8").splitlines() if ln.strip()]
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
            "camera": {"move": "smooth eased reframe", "cutEverySecondsTarget": "2-4"},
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
    print(f"Compiled {len(shots)} shots for {duration:.3f}s ({frame_count} frames at {FPS} fps).")


def main() -> None:
    lines = [ln.strip() for ln in (ROOT / "script_darija.txt").read_text(encoding="utf-8").splitlines() if ln.strip()]
    narration = " ".join(lines).replace("…", "،")
    raw = ROOT / "public" / "narration-source.mp3"
    final = ROOT / "public" / "narration.mp3"
    subprocess.run(["edge-tts", "--voice", VOICE, f"--rate={RATE}", "--text", narration,
                    "--write-media", str(raw)], cwd=ROOT, check=True)
    import shutil
    exe = shutil.which("ffmpeg") or __import__("imageio_ffmpeg").get_ffmpeg_exe()
    subprocess.run([exe, "-hide_banner", "-loglevel", "error", "-y", "-i", str(raw),
                    "-af", "silenceremove=start_periods=1:start_duration=0.08:start_threshold=-48dB:stop_periods=1:stop_duration=0.12:stop_threshold=-48dB",
                    "-codec:a", "libmp3lame", "-b:a", "128k", str(final)], cwd=ROOT, check=True)
    raw.unlink(missing_ok=True)
    duration = measure(final)
    compile_timing(duration)
    for command in ([sys.executable, "audio/music.py", str(duration)],
                    [sys.executable, "audio/sfx_gen.py", str(duration)],
                    [sys.executable, "audio/mix.py"]):
        subprocess.run(command, cwd=ROOT, check=True)
    print(f"Voice: {VOICE} at {RATE}; duration {duration:.3f}s; audio bed mixed.")


if __name__ == "__main__":
    main()
