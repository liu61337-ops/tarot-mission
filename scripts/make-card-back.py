"""
Draw the card back (original design: moon phases around a star, navy and gold) as an SVG.

    python3 scripts/make-card-back.py <output.svg>

The app uses a PNG of it: assets/images/card-back.png (600 x 1032).
The design looks the same upside down, so the back never gives away a reversed card.
"""
import math
import random
import sys

W, H = 600, 1032
CX, CY = W / 2, H / 2
GOLD, PALE, DIM = '#D9B45A', '#F2DFA6', '#9A7F42'
random.seed(21)
o = []


def add(s):
    o.append(s)


def pt(r, deg):
    a = math.radians(deg - 90)
    return CX + r * math.cos(a), CY + r * math.sin(a)


def star(x, y, big, small, points, rot=0.0):
    p = []
    for i in range(points * 2):
        r = big if i % 2 == 0 else small
        a = math.radians(rot + i * 180 / points - 90)
        p.append(f'{x + r * math.cos(a):.1f},{y + r * math.sin(a):.1f}')
    return ' '.join(p)


def ring(r, w, color=GOLD, extra=''):
    add(f'<circle cx="{CX}" cy="{CY}" r="{r}" fill="none" stroke="{color}" stroke-width="{w}" {extra}/>')


def moon(x, y, r, phase, rot):
    """phase 0 = new, 0.5 = full, 1 = new again; drawn pointing outward."""
    add(f'<g transform="translate({x:.1f} {y:.1f}) rotate({rot:.1f})">')
    add(f'<circle r="{r}" fill="#15123A" stroke="{GOLD}" stroke-width="3"/>')
    if phase == 0.5:
        add(f'<circle r="{r - 1}" fill="{PALE}"/>')
    elif phase not in (0, 1):
        k = math.cos(2 * math.pi * phase)  # 1 new .. -1 full
        side = 1 if phase < 0.5 else 0
        rr = r - 1
        add(f'<path d="M0,{-rr} A{rr},{rr} 0 0 {side} 0,{rr} A{abs(k) * rr + 0.01:.2f},{rr} 0 0 {1 - side if k > 0 else side} 0,{-rr} Z" fill="{PALE}"/>')
    add('</g>')


add(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">')
add('<defs><radialGradient id="sky" cx="50%" cy="50%" r="62%"><stop offset="0" stop-color="#3B3480"/>'
    '<stop offset="0.5" stop-color="#231D55"/><stop offset="1" stop-color="#120E30"/></radialGradient></defs>')
add(f'<rect width="{W}" height="{H}" fill="url(#sky)"/>')

# frame
add(f'<rect x="26" y="26" width="{W - 52}" height="{H - 52}" rx="34" fill="none" stroke="{GOLD}" stroke-width="7"/>')
add(f'<rect x="44" y="44" width="{W - 88}" height="{H - 88}" rx="22" fill="none" stroke="{DIM}" stroke-width="2.5"/>')


def half():
    """Everything in the top half; drawn twice, the second time turned 180 degrees."""
    # corner fans
    for sx in (1, -1):
        add(f'<g transform="translate({CX} 0) scale({sx} 1) translate({-CX} 0)">')
        for r, w in ((52, 3.5), (78, 2.5), (104, 3.5)):
            add(f'<path d="M{44 + r},44 A{r},{r} 0 0 1 44,{44 + r}" fill="none" stroke="{GOLD}" stroke-width="{w}"/>')
        for k in range(1, 6):
            a = math.radians(k * 15)
            add(f'<line x1="{44 + 80 * math.cos(a):.1f}" y1="{44 + 80 * math.sin(a):.1f}" x2="{44 + 102 * math.cos(a):.1f}" y2="{44 + 102 * math.sin(a):.1f}" stroke="{GOLD}" stroke-width="3"/>')
        add(f'<polygon points="{star(72, 72, 17, 5.5, 4)}" fill="{PALE}"/>')
        add('</g>')
    # crescent holding a star, above the wheel
    add(f'<path d="M{CX - 58},138 A60,60 0 1 0 {CX + 58},138 A50,50 0 1 1 {CX - 58},138 Z" fill="{GOLD}"/>')
    add(f'<polygon points="{star(CX, 128, 34, 9, 4)}" fill="{PALE}"/>')
    add(f'<polygon points="{star(CX, 128, 17, 6, 4, 45)}" fill="{GOLD}"/>')
    # small stars in the sky
    spots = []
    while len(spots) < 24:
        x, y = random.uniform(70, W - 70), random.uniform(70, CY - 40)
        far_wheel = math.hypot(x - CX, y - CY) > 262
        far_crescent = math.hypot(x - CX, y - 150) > 92
        far_corner = math.hypot(min(x, W - x) - 44, y - 44) > 122
        if far_wheel and far_crescent and far_corner and all(math.hypot(x - a, y - b) > 30 for a, b in spots):
            spots.append((x, y))
    for i, (x, y) in enumerate(spots):
        if i % 4 == 0:
            add(f'<polygon points="{star(x, y, 13, 3.5, 4)}" fill="{PALE}"/>')
        else:
            add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{random.choice((2.2, 3, 3.8))}" fill="{GOLD}"/>')


half()
add(f'<g transform="rotate(180 {CX} {CY})">')
random.seed(21)
half()
add('</g>')

# the wheel: tick ring, moon phases, rays, star
ring(240, 5)
ring(226, 2, DIM)
for k in range(72):
    (x1, y1), (x2, y2) = pt(226, k * 5), pt(212 if k % 6 == 0 else 219, k * 5)
    add(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{GOLD}" stroke-width="{3.5 if k % 6 == 0 else 2}"/>')
# The same five phases twice around, so the ring matches itself when the card is turned round.
phases = [0.5, 0.64, 0.8, 0.2, 0.36] * 2
for i, ph in enumerate(phases):
    x, y = pt(172, i * 36)
    moon(x, y, 29, ph, i * 36)
    sx, sy = pt(172, i * 36 + 18)
    add(f'<circle cx="{sx:.1f}" cy="{sy:.1f}" r="4" fill="{GOLD}"/>')
ring(130, 3.5)
for k in range(32):
    (x1, y1), (x2, y2) = pt(96 if k % 2 else 88, k * 11.25), pt(124, k * 11.25)
    add(f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{GOLD if k % 2 else DIM}" stroke-width="3" stroke-linecap="round"/>')
add(f'<polygon points="{star(CX, CY, 70, 24, 4, 45)}" fill="{DIM}"/>')
add(f'<polygon points="{star(CX, CY, 104, 22, 4)}" fill="{GOLD}"/>')
add(f'<circle cx="{CX}" cy="{CY}" r="25" fill="#15123A" stroke="{PALE}" stroke-width="4"/>')
add(f'<polygon points="{star(CX, CY, 17, 5, 4)}" fill="{PALE}"/>')
add('</svg>')
open(sys.argv[1], 'w').write('\n'.join(o))
