"""
Turn a quiet phone recording of cards being shuffled into the looping shuffle sound (macOS).

    python3 scripts/clean-recording.py <recording> [output.wav]

Default output: assets/sounds/shuffle.wav (mono 44.1 kHz 16-bit). The steps:
  1. cut low rumble (below 250 Hz)
  2. EQ: add warmth around 1 kHz, soften the harsh 4 kHz range and the top-end hiss
  3. even out the volume (compressor), then raise it to a normal level
  4. blend the end into the start so it can loop without a click or gap
"""
import array
import math
import os
import subprocess
import sys
import tempfile
import wave

SR = 44100
PEAK = 10 ** (-3 / 20)
CROSSFADE_S = 0.15

src = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out_path = sys.argv[2] if len(sys.argv) > 2 else os.path.join(root, 'assets', 'sounds', 'shuffle.wav')

with tempfile.TemporaryDirectory() as tmp:
    raw = os.path.join(tmp, 'raw.wav')
    subprocess.run(['afconvert', '-f', 'WAVE', '-d', f'LEI16@{SR}', '-c', '1', src, raw], check=True)
    with wave.open(raw) as w:
        xs = [s / 32768 for s in array.array('h', w.readframes(w.getnframes()))]


def biquad(xs, kind, freq, q=0.707, gain_db=0.0):
    """Standard audio-EQ-cookbook filters."""
    w0 = 2 * math.pi * freq / SR
    c, al, A = math.cos(w0), math.sin(w0) / (2 * q), 10 ** (gain_db / 40)
    if kind == 'highpass':
        b, a = ((1 + c) / 2, -(1 + c), (1 + c) / 2), (1 + al, -2 * c, 1 - al)
    elif kind == 'peak':
        b, a = (1 + al * A, -2 * c, 1 - al * A), (1 + al / A, -2 * c, 1 - al / A)
    else:  # highshelf
        s = 2 * math.sqrt(A) * al
        b = (A * (A + 1 + (A - 1) * c + s), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - s))
        a = (A + 1 - (A - 1) * c + s, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - s)
    b0, b1, b2, a1, a2 = b[0] / a[0], b[1] / a[0], b[2] / a[0], a[1] / a[0], a[2] / a[0]
    x1 = x2 = y1 = y2 = 0.0
    out = []
    for x in xs:
        y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2
        x2, x1, y2, y1 = x1, x, y1, y
        out.append(y)
    return out


xs = biquad(xs, 'highpass', 250)
xs = biquad(xs, 'peak', 1100, 0.8, 6)
xs = biquad(xs, 'peak', 4000, 1.0, -5)
xs = biquad(xs, 'highshelf', 9000, 0.707, -6)

# compressor: 3:1 above a threshold set from the recording's own level
rms = math.sqrt(sum(x * x for x in xs) / len(xs))
attack, release = math.exp(-1 / (SR * 0.002)), math.exp(-1 / (SR * 0.08))
env = rms
out = []
for x in xs:
    level = abs(x)
    k = attack if level > env else release
    env = k * env + (1 - k) * level
    out.append(x * (env / rms) ** (1 / 3 - 1) if env > rms else x)
xs = out

# loop: equal-power blend of the tail into the head
n = min(len(xs) // 4, int(SR * CROSSFADE_S))
tail = xs[-n:]
xs = xs[:-n]
for i in range(n):
    t = i / n * math.pi / 2
    xs[i] = xs[i] * math.sin(t) + tail[i] * math.cos(t)

# raise the level; tanh rounds off the few tallest peaks instead of letting them hold the volume down
rms = math.sqrt(sum(x * x for x in xs) / len(xs))
drive = 10 ** (-17 / 20) / rms
xs = [PEAK * math.tanh(x * drive / PEAK) for x in xs]

with wave.open(out_path, 'wb') as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(array.array('h', (int(x * 32767) for x in xs)).tobytes())
rms = math.sqrt(sum(x * x for x in xs) / len(xs))
print(f'{out_path}: {len(xs) / SR:.2f}s, level {20 * math.log10(rms):.1f} dB, peak {20 * math.log10(max(map(abs, xs))):.1f} dB, loop jump {abs(xs[0] - xs[-1]):.3f}, gain {20 * math.log10(drive):.0f} dB')
