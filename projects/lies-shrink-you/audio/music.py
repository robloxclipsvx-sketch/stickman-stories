#!/usr/bin/env python3
"""Deterministic original playful-mystery score bed; stdlib only, no samples or network access."""
import math
import struct
import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SR = 48000

def main():
    duration = float(sys.argv[1])
    out = ROOT / "public" / "music.wav"
    out.parent.mkdir(parents=True, exist_ok=True)
    # playful mystery: A minor add9 pad under light marimba-ish plucks
    chord = (110.0, 164.81, 196.0, 246.94)  # A2 E3 G3 B3 (Am7 colour)
    total = round(duration * SR)
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        buf = bytearray()
        for i in range(total):
            t = i / SR
            fade = min(1.0, t / 0.7, max(0.0, (duration - t) / 0.9))
            swell = 0.72 + 0.28 * math.sin(2 * math.pi * 0.11 * t)
            bed = sum(math.sin(2 * math.pi * f * t) for f in chord) * 0.016 * swell
            # sneaky marimba motif: short soft decay, deliberately low beneath speech
            beat = int(t / 1.35)
            note_freq = (440.0, 523.25, 392.0, 329.63, 587.33)[beat % 5]
            phase = t % 1.35
            pluck = math.sin(2 * math.pi * note_freq * phase) * math.exp(-phase * 4.2) * 0.040
            # quiet ticking pulse, like a countdown of little lies
            tick = 0.0
            tp = t % 0.675
            if tp < 0.03:
                tick = math.sin(2 * math.pi * 1760 * tp) * math.exp(-tp * 90) * 0.014
            value = max(-0.85, min(0.85, (bed + pluck + tick) * fade))
            buf += struct.pack("<h", int(value * 32767))
            if len(buf) >= 65536:
                w.writeframesraw(buf); buf.clear()
        if buf: w.writeframesraw(buf)
    print(f"Generated original mystery score bed: {out} ({duration:.2f}s)")

if __name__ == "__main__":
    main()
