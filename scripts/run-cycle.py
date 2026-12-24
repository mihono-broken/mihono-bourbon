"""Draws the running chibis for the race replay from the standing ones.

Usage: python3 scripts/run-cycle.py [folder for previews]   (needs Pillow and NumPy)

The legs are cut out and swung in turn. Everything else is one picture that's bent a little:
the hair and tail trail behind, the hands swing against the legs, and the body rises and falls.
"""
import sys
from math import cos, pi, sin, tau
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ASSETS = Path(__file__).resolve().parent.parent / "assets"
FRAMES, SIZE, FINE = 12, 256, 2

# Outlines of the two legs, and (x, y, reach, how far it moves) for the soft parts.
CHARACTERS = {
    "racing": {
        "hip": 223,
        "legs": [
            [(107, 223), (119, 223), (119, 233), (115, 246), (115, 256), (94, 256), (95, 239), (100, 234), (103, 228)],
            [(120, 223), (138, 223), (138, 256), (116, 256), (116, 246), (120, 233)],
        ],
        "hands": [(157, 204, 13, -13), (104, 168, 10, 7)],
        "tail": (84, 230, 14),
        "colours": ("#8c3a42", "#6f2830", "#5d1f40"),
    },
    "rice": {
        "hip": 217,
        "legs": [
            # Along the scalloped hem, so her thighs move with her legs and not with her skirt.
            [(105, 218), (106, 220.5), (107.5, 223.5), (110, 225), (113, 225), (115.5, 223), (117.5, 219.5), (118.5, 218),
             (119.5, 219), (119.5, 229), (117.5, 238), (114, 247), (114, 256), (94, 256), (96, 241), (101, 238),
             (102, 231), (101.5, 226), (100, 222), (102.5, 220), (104, 218)],
            [(119.5, 223.5), (121, 224), (124, 226), (126, 225), (128.5, 223), (130.5, 220.5), (131.5, 218), (133, 218),
             (134, 221), (135.5, 222), (136, 225.5), (139, 226), (139, 256), (115, 256), (115, 247), (118, 238), (119.5, 229)],
        ],
        # What the skirt hides: the tops of her thighs.
        "thighs": [(102, 119.5, 1), (119.5, 138, 2)],
        "hands": [(156, 205, 12, -12), (102, 168, 10, 6)],
        "tail": (84, 228, 14),
        "colours": ("#442c36", "#311c2a", "#512542"),
    },
}


def load(name):
    """The picture with colour multiplied by alpha, so edges blend cleanly."""
    picture = np.asarray(Image.open(ASSETS / f"chibi-{name}.webp").convert("RGBA"), float) / 255
    picture[..., :3] *= picture[..., 3:]
    return picture


def mask(outline):
    drawing = Image.new("L", (SIZE * 4, SIZE * 4))
    ImageDraw.Draw(drawing).polygon([(x * 4, y * 4) for x, y in outline], fill=255)
    return np.asarray(drawing.resize((SIZE, SIZE), Image.BOX), float)[..., None] / 255


def hidden_tail(fill, shade, line):
    """The stretch of tail behind the legs, which the standing picture never shows."""
    k = 8
    drawing = Image.new("RGBA", (SIZE * k, SIZE * k))
    pen = ImageDraw.Draw(drawing)

    def curve(a, b, c, d):
        t = np.linspace(0, 1, 40)[:, None]
        a, b, c, d = (np.array(p, float) * k for p in (a, b, c, d))
        path = a * (1 - t) ** 3 + 3 * b * t * (1 - t) ** 2 + 3 * c * t**2 * (1 - t) + d * t**3
        return [tuple(p) for p in path]

    outer = curve((88, 242), (103, 245), (116, 234), (122, 212))
    middle = curve((88, 236), (100, 237), (108, 228), (113, 212))
    inner = curve((88, 229), (97, 230), (102, 222), (104, 212))
    pen.polygon(outer + inner[::-1], fill=fill)
    pen.polygon(middle + inner[::-1], fill=shade)
    for edge in (outer, inner):
        for x, y in edge:
            pen.ellipse((x - 1.3 * k, y - 1.3 * k, x + 1.3 * k, y + 1.3 * k), fill=line)
    small = np.asarray(drawing.resize((SIZE, SIZE), Image.LANCZOS), float) / 255
    small[..., :3] *= small[..., 3:]
    return small


def thigh(left, right, edge, skin="#fbeae4", line="#4d1d3b"):
    k = 8
    drawing = Image.new("RGBA", (SIZE * k, SIZE * k))
    pen = ImageDraw.Draw(drawing)
    pen.rectangle([v * k for v in (left, 204, right, 228)], fill=line)
    pen.rectangle([v * k for v in (left + 1, 204, right - edge, 228)], fill=skin)
    small = np.asarray(drawing.resize((SIZE, SIZE), Image.LANCZOS), float) / 255
    small[..., :3] *= small[..., 3:]
    return small


def sample(picture, x, y):
    inside = ((x > 0) & (x < SIZE - 1) & (y > 0) & (y < SIZE - 0.5))[..., None]
    x, y = np.clip(x, 0, SIZE - 1.001), np.clip(y, 0, SIZE - 1.001)
    i, j = x.astype(int), y.astype(int)
    u, v = (x - i)[..., None], (y - j)[..., None]
    return inside * ((picture[j, i] * (1 - u) + picture[j, i + 1] * u) * (1 - v) + (
        picture[j + 1, i] * (1 - u) + picture[j + 1, i + 1] * u) * v)


def over(top, below):
    return top + below * (1 - top[..., 3:])


def near(x, y, cx, cy, reach):
    return np.exp(-((x - cx) ** 2 + (y - cy) ** 2) / (2 * reach**2))


def frame(name, picture, phase):
    parts = CHARACTERS[name]
    hip = parts["hip"]
    swing = sin(tau * phase)
    rise = 11 + 5 * (1 + cos(2 * tau * phase))  # highest when neither foot is down
    axis = (np.arange(SIZE * FINE) + 0.5) / FINE - 0.5
    x, y = np.meshgrid(axis, axis)
    # Leave room above for the ears.
    x, y = 118 + (x - 118) / 0.88, 255 + (y - 255) / 0.88
    body = picture.copy()
    legs = []
    for side, outline in enumerate(parts["legs"]):
        cut = mask(outline)
        body *= 1 - cut
        leg = picture * cut
        if "thighs" in parts:
            leg = over(leg, thigh(*parts["thighs"][side]))
        legs.append((swing if side == 0 else -swing, side, leg))
    # The body turns about the hips and gives a little as each foot lands.
    tilt = 0.075 * swing
    squash = 1 + 0.028 * cos(2 * tau * phase)
    bx, by = x - 119 - 2.5 * swing, y - (hip - rise)
    bx, by = bx * cos(tilt) + by * sin(tilt), (-bx * sin(tilt) + by * cos(tilt)) / squash
    bx, by = bx + 119, by + hip
    trail = cos(2 * tau * phase - 1.9)
    away = np.clip((np.abs(bx - 116) - 34) / 50, 0, 1) ** 1.3 * np.clip((by - 90) / 90, 0, 1)
    away *= by < 216
    dx = np.sign(bx - 116) * away * (5 + 3 * trail)
    dy = away * (-5 + 9 * trail)
    for cx, cy, reach, move in parts["hands"]:
        pull = near(bx, by, cx, cy, reach)
        dy = dy * (1 - pull) + pull * move * swing
        dx = dx * (1 - pull) - pull * 0.35 * move * swing
    cx, cy, reach = parts["tail"]
    pull = near(bx, by, cx, cy, reach)
    dx = dx - pull * (3 - 5 * sin(tau * phase - 0.8))
    dy = dy - pull * 4 * sin(2 * tau * phase)
    canvas = sample(hidden_tail(*parts["colours"]), bx - dx, by - dy)
    # The leg in the air comes towards us, so it's drawn last.
    for lift, side, leg in sorted(legs, key=lambda item: item[0]):
        up = max(0, lift)
        tall = 1 + 12 / (SIZE - hip) - 0.62 * up
        wide = 1.08 + 0.24 * up
        centre = (108, 128)[side]
        out = (-1, 1)[side] * 4 * up - (-1, 1)[side] * 4 * max(0, -lift)
        turn = (-1, 1)[side] * -0.16 * up
        ly = (y - (hip - rise)) / tall
        lx = (x - centre - out - turn * ly) / wide
        # Carry the top of the leg up under the body, so no gap opens at the hip.
        if "thighs" not in parts:
            ly = np.where((ly < 2) & (ly > -10), 2, ly)
        canvas = over(sample(leg, lx + centre, ly + hip), canvas)
    canvas = over(sample(body, bx - dx, by - dy), canvas)
    small = canvas.reshape(SIZE, FINE, SIZE, FINE, 4).mean((1, 3))
    small[..., :3] /= np.maximum(small[..., 3:], 1e-6)
    return Image.fromarray((np.clip(small, 0, 1) * 255).round().astype("uint8"))


for name in CHARACTERS:
    picture = load(name)
    frames = [frame(name, picture, i / FRAMES) for i in range(FRAMES)]
    sheet = Image.new("RGBA", (SIZE * FRAMES, SIZE))
    for i, one in enumerate(frames):
        sheet.paste(one, (i * SIZE, 0))
    sheet.save(ASSETS / f"run-{name}.webp", quality=80, method=6)
    if len(sys.argv) > 1:
        shown = [Image.new("RGBA", one.size, "#8c5") for one in frames]
        for ground, one in zip(shown, frames):
            ground.alpha_composite(one)
        folder = Path(sys.argv[1])
        shown[0].save(folder / f"run-{name}.gif", save_all=True, append_images=shown[1:], duration=40, loop=0)
        strip = Image.new("RGB", (SIZE * 6, SIZE * 2))
        for i, one in enumerate(shown):
            strip.paste(one.convert("RGB"), (i % 6 * SIZE, i // 6 * SIZE))
        strip.save(folder / f"run-{name}.png")
