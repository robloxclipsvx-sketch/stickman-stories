#!/usr/bin/env python3
"""Generate the Fusha voiceover with edge-tts and capture exact WordBoundary timings.

Called by `.github/workflows/render.yml` right after edge-tts is pip-installed:
    python3 scripts/generate_narration.py --rate "+10%"

Writes:
  public/narration.mp3       - the voice take (clamped to the 60-70s /tt window)
  SUBTITLES.json             - {"source": "edge-tts", "words": [{"w","s","e"}...]}
                               timestamps scaled by the same atempo factor as the audio.

Requires network access to the edge-tts service (GitHub Actions has it; the
Arena sandbox does not - locally a silent placeholder + estimated SUBTITLES.json
are committed instead and refreshed by scripts/sync_audio.py).
"""
from __future__ import annotations

import argparse
import asyncio
import importlib.util
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load_contract():
    spec = importlib.util.spec_from_file_location("prepare_render", ROOT / "scripts" / "prepare_render.py")
    if spec is None or spec.loader is None:
        raise RuntimeError("Could not load narration contract module")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def ffmpeg_exe() -> str:
    found = shutil.which("ffmpeg")
    if found:
        return found
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def measure(path: Path, contract) -> float:
    return contract.measure(path)


async def synth(text: str, voice: str, rate: str, media: Path) -> list[dict]:
    import edge_tts
    words: list[dict] = []
    # edge-tts >=7 defaults boundary="SentenceBoundary" - word timings need WordBoundary explicitly
    communicate = edge_tts.Communicate(text, voice=voice, rate=rate, boundary="WordBoundary")
    with media.open("wb") as fh:
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                fh.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                # offsets are 100-nanosecond ticks (int or float after compensation)
                start = float(chunk["offset"]) / 1e7
                end = float(chunk["offset"] + chunk["duration"]) / 1e7
                words.append({"w": chunk["text"], "s": round(start, 3), "e": round(end, 3)})
    if not words:
        raise SystemExit("edge-tts returned no WordBoundary events (check boundary= parameter)")
    return words


def clamp_window(duration: float, lo: float, hi: float) -> tuple[float, float]:
    """Return (atempo, scale): atempo filter value and the matching time-scale factor."""
    if duration < lo:
        target = lo
    elif duration > hi:
        target = hi
    else:
        return 1.0, 1.0
    atempo = duration / target  # output = input / atempo
    return atempo, 1.0 / atempo


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--rate", default=None, help="edge-tts rate, e.g. +10%")
    args = parser.parse_args()

    contract = load_contract()
    voice = contract.VOICE
    rate = args.rate or contract.RATE
    lines = contract.load_lines()
    text = " ".join(lines).replace("…", "،")

    raw = ROOT / "public" / "narration-raw.mp3"
    final = ROOT / "public" / "narration.mp3"
    words = asyncio.run(synth(text, voice, rate, raw))

    duration = measure(raw, contract)
    scene = json.loads((ROOT / "SCENE.json").read_text(encoding="utf-8"))
    atempo, scale = 1.0, 1.0
    if scene.get("mode") == "tt":
        lo, hi = contract.FIT_RANGE
        atempo, scale = clamp_window(duration, lo, hi)

    if abs(atempo - 1.0) < 1e-3:
        shutil.move(str(raw), str(final))
    else:
        subprocess.run([ffmpeg_exe(), "-hide_banner", "-loglevel", "error", "-y",
                        "-i", str(raw), "-af", f"atempo={atempo:.5f}",
                        "-codec:a", "libmp3lame", "-b:a", "128k", str(final)],
                       cwd=ROOT, check=True)
        raw.unlink(missing_ok=True)
        duration = measure(final, contract)
        words = [{"w": w["w"], "s": round(w["s"] * scale, 3), "e": round(w["e"] * scale, 3)} for w in words]

    if words:
        # keep the last word end inside the measured take
        drift = duration - words[-1]["e"]
        if -0.05 < drift < 0.6:
            words[-1]["e"] = round(duration, 3)

    (ROOT / "SUBTITLES.json").write_text(json.dumps({
        "source": "edge-tts",
        "voice": voice,
        "rate": rate,
        "fps": contract.FPS,
        "atempo": round(atempo, 5),
        "words": words,
    }, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Generated {voice} @ {rate}: {len(words)} word boundaries, "
          f"duration {duration:.3f}s (atempo={atempo:.3f}).")


if __name__ == "__main__":
    main()
