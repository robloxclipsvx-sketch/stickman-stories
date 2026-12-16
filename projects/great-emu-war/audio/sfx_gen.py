#!/usr/bin/env python3
"""Deterministic soft outback air and tiny dry cue accents, synthesized from scratch."""
import math
import random
import struct
import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SR = 48000

def main():
    duration = float(sys.argv[1]); total = round(duration * SR)
    rng = random.Random(1932)
    out = ROOT / "public" / "sfx.wav"
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        buf = bytearray()
        for i in range(total):
            t = i / SR
            wind = (rng.random() * 2 - 1) * (0.0035 + 0.0015 * math.sin(2 * math.pi * 0.07 * t))
            # One very quiet, brief dry tick at selected visual punctuation points.
            tick = 0.0
            for cue in (7.0, 19.0, 31.0, 43.0, 54.0):
                d = t - cue
                if 0 <= d < 0.09:
                    tick += math.sin(2 * math.pi * (900 - 600 * d) * d) * math.exp(-d * 42) * 0.028
            value = max(-0.5, min(0.5, wind + tick))
            buf += struct.pack("<h", int(value * 32767))
            if len(buf) >= 65536:
                w.writeframesraw(buf); buf.clear()
        if buf: w.writeframesraw(buf)
    print(f"Generated soft ambience and accent cues: {out} ({duration:.2f}s)")

if __name__ == "__main__": main()
