"""Draws the original Islamic-geometry backgrounds (no third-party artwork)."""
import math, random, sys
from PIL import Image, ImageDraw
W, H, S = 1080, 2400, 2
out = sys.argv[1]

def gradient(top, bottom):
    col = Image.new("RGB", (1, H))
    for y in range(H):
        t = y / (H - 1)
        col.putpixel((0, y), tuple(round(a + (b - a) * t) for a, b in zip(top, bottom)))
    return col.resize((W * S, H * S)).convert("RGBA")

def star(d, cx, cy, r, color, width):
    for rot in (0, math.pi / 4):
        p = [(cx + r * math.cos(rot + i * math.pi / 2), cy + r * math.sin(rot + i * math.pi / 2)) for i in range(4)]
        d.line(p + p[:2], fill=color, width=width, joint="curve")

def lattice(d, y0, y1, step, color):
    for row, y in enumerate(range(y0, y1, step)):
        for x in range(0, W * S + step, step):
            star(d, x, y, step * 0.38, color, 2 * S)
            d.ellipse([x - 6, y - 6, x + 6, y + 6], outline=color, width=S)

def arch(d, inset, color, width):
    l, r, spring, apex = inset, W * S - inset, 560 * S, 170 * S + inset
    def bez(a, b, c, e):
        return [tuple((1-t)**3*a[i] + 3*(1-t)**2*t*b[i] + 3*(1-t)*t*t*c[i] + t**3*e[i] for i in (0, 1)) for t in [k/80 for k in range(81)]]
    mid = W * S / 2
    left = bez((l, spring), (l, spring - 220*S), (mid - 200*S, apex + 120*S), (mid, apex))
    right = [(W * S - x, y) for x, y in reversed(left)]
    d.line([(l, H*S - inset)] + left + right + [(r, H*S - inset), (l, H*S - inset)], fill=color, width=width)

def make(name, top, bottom, accent, style):
    img = gradient(top, bottom)
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    a = lambda x: accent + (x,)
    if style == "arch":
        lattice(d, 0, H*S, 180*S, a(22))
        arch(d, 40*S, a(200), 4*S); arch(d, 58*S, a(110), 2*S)
    elif style == "lattice":
        lattice(d, 0, 520*S, 180*S, a(95)); lattice(d, 1900*S, H*S + 180*S, 180*S, a(95))
        for y in (600*S, 1840*S):
            d.line([(120*S, y), (960*S, y)], fill=a(150), width=2*S)
            star(d, W*S/2, y, 24*S, a(220), 3*S)
    else:  # night sky with crescent
        rnd = random.Random(7)
        for _ in range(260):
            x, y, r = rnd.randrange(W*S), rnd.randrange(1500*S), rnd.choice([1, 2, 2, 3]) * S
            d.ellipse([x-r, y-r, x+r, y+r], fill=a(rnd.randrange(40, 160)))
        moon = Image.new("L", img.size, 0)
        md = ImageDraw.Draw(moon)
        md.ellipse([760*S, 200*S, 940*S, 380*S], fill=230)
        md.ellipse([718*S, 172*S, 898*S, 352*S], fill=0)
        layer.paste(Image.new("RGBA", img.size, a(230)), (0, 0), moon)
        # skyline of domes and minarets
        base, ink = 2400*S, (4, 9, 20, 255)
        for cx, r, h in ((200, 130, 190), (540, 210, 260), (880, 130, 190)):
            cx, r, h = cx*S, r*S, h*S
            d.rectangle([cx-r, base-h, cx+r, base], fill=ink)
            d.pieslice([cx-r, base-h-r, cx+r, base-h+r], 180, 360, fill=ink)
            d.line([(cx, base-h-r), (cx, base-h-r-50*S)], fill=ink, width=8*S)
        for x in (40, 345, 735, 1040):
            x *= S
            d.rectangle([x-16*S, base-520*S, x+16*S, base], fill=ink)
            d.polygon([(x-30*S, base-520*S), (x, base-610*S), (x+30*S, base-520*S)], fill=ink)
    Image.alpha_composite(img, layer).convert("RGB").resize((W, H), Image.LANCZOS).save(f"{out}/{name}.jpg", quality=86)

make("emerald", (6, 68, 56), (3, 30, 28), (212, 175, 90), "arch")
make("night", (10, 22, 52), (28, 44, 82), (240, 222, 170), "night")
make("maroon", (84, 24, 40), (34, 8, 18), (224, 184, 120), "lattice")
make("teal", (12, 82, 96), (5, 30, 44), (190, 226, 214), "arch")
make("charcoal", (30, 32, 36), (8, 9, 11), (200, 168, 100), "lattice")
