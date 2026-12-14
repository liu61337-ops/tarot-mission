"""
Prepare a downloaded sound effect for the app (macOS).

    python3 scripts/prepare-sound.py <input audio file> <slot> [max_seconds]

slot = shuffle | pick | flip | chime
Writes assets/sounds/<slot>.wav: mono 44.1 kHz 16-bit, silence trimmed from both ends,
a short fade-out, and the peak normalized to -2 dB so every sound plays at a similar level.
Uses macOS `afconvert` to decode mp3/m4a/wav/aiff/caf.
"""
import os
import struct
import subprocess
import sys
import tempfile
import wave

SLOTS = {'shuffle', 'pick', 'flip', 'chime'}
SR = 44100
START_DB = -45  # before the sound: anything quieter than this counts as silence
END_DB = -60    # after it: quieter still, so a chime's ring-out isn't cut short
PEAK = 10 ** (-2 / 20)

src, slot = sys.argv[1], sys.argv[2]
max_s = float(sys.argv[3]) if len(sys.argv) > 3 else None
if slot not in SLOTS:
    sys.exit(f'slot must be one of {sorted(SLOTS)}')

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out_path = os.path.join(root, 'assets', 'sounds', f'{slot}.wav')

with tempfile.TemporaryDirectory() as tmp:
    raw = os.path.join(tmp, 'raw.wav')
    subprocess.run(['afconvert', '-f', 'WAVE', '-d', f'LEI16@{SR}', '-c', '1', src, raw], check=True)
    with wave.open(raw) as w:
        data = w.readframes(w.getnframes())
xs = [s / 32768 for s in struct.unpack(f'<{len(data) // 2}h', data)]

# trim silence (keep 5 ms before the first sound so the attack isn't clipped)
loud = [i for i, x in enumerate(xs) if abs(x) > 10 ** (START_DB / 20)]
if not loud:
    sys.exit('The file seems to be silent.')
start = max(0, loud[0] - int(SR * 0.005))
end = max(i for i, x in enumerate(xs) if abs(x) > 10 ** (END_DB / 20)) + 1
xs = xs[start:end]
if max_s and len(xs) > SR * max_s:
    xs = xs[: int(SR * max_s)]

if slot == 'shuffle':
    # The shuffle rustle loops while the phone shakes: blend the last 40 ms into the start
    # so the loop point has no click or gap.
    n = min(len(xs) // 4, int(SR * 0.04))
    for i in range(n):
        a = i / n
        xs[i] = xs[i] * a + xs[len(xs) - n + i] * (1 - a)
    xs = xs[: len(xs) - n]
else:
    # fade out the last 15 ms (no click at the end)
    fade = min(len(xs), int(SR * 0.015))
    for i in range(fade):
        xs[-1 - i] *= i / fade

gain = PEAK / max(abs(x) for x in xs)
xs = [max(-1.0, min(1.0, x * gain)) for x in xs]

with wave.open(out_path, 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<h', int(x * 32767)) for x in xs))
print(f'{slot}.wav  {len(xs) / SR:.2f}s  (trimmed {start / SR * 1000:.0f} ms of leading silence, gain {gain:.2f}x)')
