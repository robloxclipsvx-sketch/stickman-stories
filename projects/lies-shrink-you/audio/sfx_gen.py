#!/usr/bin/env python3
"""Deterministic crash / shrink-whoosh / pop cues derived from ALIGNMENT.json (stdlib only)."""
import json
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
    rng = random.Random(77)
    alignment = json.loads((ROOT / "ALIGNMENT.json").read_text(encoding="utf-8"))
    phrases = alignment["phrases"]

    def at(index: int, frac: float) -> float:
        ph = phrases[min(index, len(phrases) - 1)]
        return ph["s"] + (ph["e"] - ph["s"]) * frac

    # story-driven cue times: trophy crash, three shrink whooshes, the regrow pop, end sparkle
    cues = [
        ("crash", at(1, 0.30)),
        ("whoosh", at(2, 0.45)),
        ("whoosh", at(3, 0.70)),
        ("whoosh", at(4, 0.55)),
        ("pop", at(9, 0.55)),
        ("sparkle", at(12, 0.25)),
    ]

    out = ROOT / "public" / "sfx.wav"
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        buf = bytearray()
        wash_lo = 0.0
        for i in range(total):
            t = i / SR
            n = rng.random() * 2 - 1
            wash_lo = 0.986 * wash_lo + 0.014 * n
            room = wash_lo * 0.006  # faint room tone
            sfx = 0.0
            for kind, cue in cues:
                d = t - cue
                if d < 0 or d > 1.2:
                    continue
                if kind == "crash":
                    if d < 0.5:
                        sfx += (rng.random() * 2 - 1) * math.exp(-d * 9.0) * 0.16
                        sfx += math.sin(2 * math.pi * 190 * d) * math.exp(-d * 14) * 0.10
                elif kind == "whoosh":
                    if d < 0.42:
                        f = 900 - 700 * (d / 0.42)
                        sfx += math.sin(2 * math.pi * f * d) * math.sin(math.pi * d / 0.42) * 0.075
                elif kind == "pop":
                    if d < 0.3:
                        sfx += math.sin(2 * math.pi * (330 + 900 * d) * d) * math.exp(-d * 16) * 0.13
                elif kind == "sparkle":
                    if d < 0.8:
                        for h, off in ((1568.0, 0.0), (2093.0, 0.09), (2637.0, 0.18)):
                            dd = d - off
                            if 0 <= dd < 0.4:
                                sfx += math.sin(2 * math.pi * h * dd) * math.exp(-dd * 12) * 0.045
            value = max(-0.6, min(0.6, room + sfx))
            buf += struct.pack("<h", int(value * 32767))
            if len(buf) >= 65536:
                w.writeframesraw(buf); buf.clear()
        if buf: w.writeframesraw(buf)
    print(f"Generated crash/shrink/pop cues at {[round(c, 2) for _, c in cues]}: {out} ({duration:.2f}s)")

if __name__ == "__main__":
    main()
