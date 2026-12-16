#!/usr/bin/env python3
"""Deterministic, original quiet oceanic score bed; stdlib only, no samples or network access."""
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
    # gentle D minor add9 colour: slow swell like a tide under the voice
    chord = (146.83, 220.0, 261.63, 329.63)  # D3 A3 C4 E4
    total = round(duration * SR)
    with wave.open(str(out), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        buf = bytearray()
        for i in range(total):
            t = i / SR
            fade = min(1.0, t / 0.8, max(0.0, (duration - t) / 0.9))
            tide = 0.75 + 0.25 * math.sin(2 * math.pi * 0.05 * t)  # slow tidal swell
            bed = sum(math.sin(2 * math.pi * f * t) for f in chord) * 0.020 * tide
            # sparse bell-like notes (buoy bells), short soft decay, deliberately low beneath speech
            beat = int(t / 1.6)
            note_freq = (587.33, 440.0, 523.25, 392.0)[beat % 4]
            phase = t % 1.6
            pluck = math.sin(2 * math.pi * note_freq * phase) * math.exp(-phase * 3.1) * 0.045
            value = max(-0.85, min(0.85, (bed + pluck) * fade))
            buf += struct.pack("<h", int(value * 32767))
            if len(buf) >= 65536:
                w.writeframesraw(buf); buf.clear()
        if buf: w.writeframesraw(buf)
    print(f"Generated original score bed: {out} ({duration:.2f}s)")

if __name__ == "__main__":
    main()
