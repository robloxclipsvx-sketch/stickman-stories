#!/usr/bin/env python3
"""Deterministic soft sea ambience and tiny watery cue accents, synthesized from scratch (stdlib only)."""
import math
import random
import struct
import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SR = 48000

def main():
    duration = float(sys.argv[1])
    total = round(duration * SR)
    rng = random.Random(450)
    out = ROOT / "public" / "sfx.wav"
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        buf = bytearray()
        # low surf wash: slow band-limited noise swell
        wash_lo = 0.0
        for i in range(total):
            t = i / SR
            n = rng.random() * 2 - 1
            wash_lo = 0.985 * wash_lo + 0.015 * n  # strong low-pass -> soft rumble
            swell = 0.5 + 0.5 * math.sin(2 * math.pi * 0.06 * t)
            surf = wash_lo * 0.010 * swell
            # very quiet, brief sonar-style pings at selected visual punctuation points
            ping = 0.0
            for cue in (6.0, 18.0, 30.0, 42.0, 54.0, 66.0):
                d = t - cue
                if 0 <= d < 0.14:
                    ping += math.sin(2 * math.pi * (660 - 240 * d) * d) * math.exp(-d * 26) * 0.022
            value = max(-0.5, min(0.5, surf + ping))
            buf += struct.pack("<h", int(value * 32767))
            if len(buf) >= 65536:
                w.writeframesraw(buf); buf.clear()
        if buf: w.writeframesraw(buf)
    print(f"Generated soft sea ambience and accent cues: {out} ({duration:.2f}s)")

if __name__ == "__main__":
    main()
