#!/usr/bin/env python3
"""Deterministic, original quiet instrumental bed; no samples or network access."""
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
    chord = (196.0, 246.94, 293.66, 392.0)  # gentle G major color
    total = round(duration * SR)
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        buf = bytearray()
        for i in range(total):
            t = i / SR
            fade = min(1.0, t / 0.8, max(0.0, (duration - t) / 0.9))
            bed = sum(math.sin(2 * math.pi * f * t) for f in chord) * 0.022
            # sparse bell-like notes, with a short soft decay; deliberately low beneath speech
            beat = int(t / 1.25)
            note_freq = (392.0, 440.0, 329.63, 293.66)[beat % 4]
            phase = t % 1.25
            pluck = math.sin(2 * math.pi * note_freq * phase) * math.exp(-phase * 3.7) * 0.055
            value = max(-0.85, min(0.85, (bed + pluck) * fade))
            buf += struct.pack("<h", int(value * 32767))
            if len(buf) >= 65536:
                w.writeframesraw(buf); buf.clear()
        if buf: w.writeframesraw(buf)
    print(f"Generated original score bed: {out} ({duration:.2f}s)")

if __name__ == "__main__": main()
