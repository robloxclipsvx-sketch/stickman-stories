#!/usr/bin/env python3
"""Measure the CI-generated narration.mp3 and rebuild timing JSONs at 24fps.

Called by `.github/workflows/render.yml` right after generate_narration.py writes
`public/narration.mp3`. Rebuilds line-level provisional alignment, the ~3-second
shot grid (cuts every 2.5-3.5s), keeps exact edge-tts SUBTITLES.json when present
(otherwise refreshes the estimated placeholder), and regenerates the
music/ambience bed + final `film-audio.mp3` mix so the Remotion render always
has matching audio.
"""
from __future__ import annotations

import importlib.util
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VOICE_FILE = ROOT / "public" / "narration.mp3"


def load_contract():
    spec = importlib.util.spec_from_file_location("prepare_render", ROOT / "scripts" / "prepare_render.py")
    if spec is None or spec.loader is None:
        raise RuntimeError("Could not load narration contract module")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def main() -> None:
    if not VOICE_FILE.is_file():
        raise SystemExit(f"Missing generated narration: {VOICE_FILE}")
    contract = load_contract()
    duration = contract.measure(VOICE_FILE)
    contract.compile_timing(duration)
    for command in ([sys.executable, "audio/music.py", str(duration)],
                    [sys.executable, "audio/sfx_gen.py", str(duration)],
                    [sys.executable, "audio/mix.py"]):
        subprocess.run(command, cwd=ROOT, check=True)
    print(f"Measured narration {duration:.3f}s; timing rebuilt and audio bed mixed; line timing remains provisional.")


if __name__ == "__main__":
    main()
