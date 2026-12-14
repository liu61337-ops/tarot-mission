"""Synthesize Tarot Mission's sound effects (original, no samples). 22.05 kHz mono 16-bit WAV."""
import math, random, struct, sys, wave

SR = 22050
random.seed(7)
OUT = sys.argv[1]

def env_ad(i, n, attack, decay_pow=2.0):
    """attack (samples) then a curved decay to 0 at n."""
    if i < attack:
        return i / max(1, attack)
    t = (i - attack) / max(1, n - attack)
    return (1 - t) ** decay_pow

def lowpass(xs, a):
    y, out = 0.0, []
    for x in xs:
        y += a * (x - y)
        out.append(y)
    return out

def highpass(xs, a):
    lp = lowpass(xs, a)
    return [x - l for x, l in zip(xs, lp)]

def noise(n):
    return [random.uniform(-1, 1) for _ in range(n)]

def bell(freq, dur, decay=4.0, partials=((1, 1.0), (2.01, 0.35), (2.76, 0.18), (4.07, 0.08))):
    n = int(SR * dur)
    out = []
    for i in range(n):
        t = i / SR
        a = min(1.0, i / (SR * 0.004))  # 4 ms attack, no click
        s = sum(amp * math.sin(2 * math.pi * freq * mul * t) * math.exp(-decay * mul ** 0.5 * t) for mul, amp in partials)
        out.append(a * s)
    return out

def mix(*tracks, offsets=None):
    offsets = offsets or [0] * len(tracks)
    n = max(len(t) + o for t, o in zip(tracks, offsets))
    out = [0.0] * n
    for t, o in zip(tracks, offsets):
        for i, v in enumerate(t):
            out[i + o] += v
    return out

def finish(xs, peak_db=-6.0, fade_ms=8):
    fade = int(SR * fade_ms / 1000)
    for i in range(min(fade, len(xs))):
        xs[-1 - i] *= i / fade
    m = max(1e-9, max(abs(x) for x in xs))
    g = (10 ** (peak_db / 20)) / m
    return [x * g for x in xs]

# The other sounds are now real recordings (see README), so don't overwrite them.
KEEP = {"flip"}

def write(name, xs, peak_db=-6.0):
    if name not in KEEP:
        return
    xs = finish(xs, peak_db)
    with wave.open(f"{OUT}/{name}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b"".join(struct.pack("<h", int(max(-1, min(1, x)) * 32767)) for x in xs))
    print(f"{name}.wav  {len(xs)/SR:.2f}s")

# 1. shuffle: a quick, soft card riffle (filtered noise burst with a few flutters)
n = int(SR * 0.16)
raw = lowpass(highpass(noise(n), 0.05), 0.35)
write("shuffle", [v * env_ad(i, n, int(SR * 0.006), 2.5) * (0.75 + 0.25 * math.sin(i / SR * 2 * math.pi * 55)) for i, v in enumerate(raw)], -4)

# 2. pick: a card sliding out (swoosh that swells then fades, brighter in the middle)
n = int(SR * 0.32)
raw = noise(n)
out, y = [], 0.0
for i, x in enumerate(raw):
    p = i / n
    a = 0.08 + 0.5 * math.sin(math.pi * p)  # filter opens mid-swoosh
    y += a * (x - y)
    out.append(y * math.sin(math.pi * p) ** 1.5)
write("pick", highpass(out, 0.02), -3)

# 3. flip: the card snapping over (two quick paper ticks + a soft low thump)
tick = lambda d: [v * env_ad(i, int(SR * d), 20, 3) for i, v in enumerate(highpass(noise(int(SR * d)), 0.25))]
thump = [math.sin(2 * math.pi * (150 - 60 * i / (SR * 0.12)) * i / SR) * env_ad(i, int(SR * 0.12), 30, 2) for i in range(int(SR * 0.12))]
write("flip", mix(tick(0.03), tick(0.025), thump, offsets=[0, int(SR * 0.055), int(SR * 0.05)]), -2)

# 4. chime: soft two-note bell for the reveal (A5 then E6)
write("chime", mix(bell(880, 1.3, 3.2), [0.7 * v for v in bell(1318.5, 1.1, 3.6)], offsets=[0, int(SR * 0.09)]), -3)

# 5. swap: a light paper flick
n = int(SR * 0.09)
write("swap", [v * env_ad(i, n, 15, 3) for i, v in enumerate(lowpass(highpass(noise(n), 0.2), 0.6))], -4)

# 6. stamp: rubber-stamp thud (pitch-dropping body + short press noise)
n = int(SR * 0.22)
body, ph = [], 0.0
for i in range(n):
    f = 110 * (1 - 0.45 * i / n)
    ph += 2 * math.pi * f / SR
    body.append(math.sin(ph) * env_ad(i, n, 40, 2.5))
press = [v * env_ad(i, int(SR * 0.05), 10, 3) for i, v in enumerate(lowpass(noise(int(SR * 0.05)), 0.3))]
write("stamp", mix(body, [0.6 * v for v in press]), -1)

# 7. achievement: ascending bell arpeggio C6 E6 G6 C7
notes = [1046.5, 1318.5, 1568.0, 2093.0]
write("achievement", mix(*[[0.9 ** k * v for v in bell(f, 1.2 - 0.1 * k, 3.0)] for k, f in enumerate(notes)], offsets=[int(SR * 0.085 * k) for k in range(4)]), -2)
