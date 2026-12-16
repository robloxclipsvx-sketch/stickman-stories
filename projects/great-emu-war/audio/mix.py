#!/usr/bin/env python3
"""Mix narration-forward score and ambience; output duration follows the narration."""
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
voice = ROOT / "public" / "narration.mp3"
music = ROOT / "public" / "music.wav"
sfx = ROOT / "public" / "sfx.wav"
out = ROOT / "public" / "film-audio.mp3"
subprocess.run([
    "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(voice), "-i", str(music), "-i", str(sfx),
    "-filter_complex", "[1:a]volume=0.24[m];[2:a]volume=0.30[s];[0:a][m][s]amix=inputs=3:duration=first:dropout_transition=0,loudnorm=I=-14:TP=-1.0:LRA=7[a]",
    "-map", "[a]", "-codec:a", "libmp3lame", "-b:a", "160k", str(out),
], cwd=ROOT, check=True)
print(f"Mixed narration-forward final audio: {out}")
