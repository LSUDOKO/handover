#!/usr/bin/env python3
"""Turns art/raw/*.png (flat magenta background) into transparent WebP files in public/art."""
import pathlib
import numpy as np
from PIL import Image

RAW, OUT = pathlib.Path("raw"), pathlib.Path("../public/art")
OUT.mkdir(parents=True, exist_ok=True)


def cut(image):
    a = np.asarray(image.convert("RGB")).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    # How magenta a pixel is: red and blue both well above green, and red as strong as blue.
    key = np.clip((np.minimum(r, b) - g) / 255 * 1.15, 0, 1)
    alpha = 1 - key
    alpha[alpha < 0.08] = 0
    alpha[alpha > 0.92] = 1
    # Take the background back out of half-covered edge pixels.
    safe = np.where(alpha > 0, alpha, 1)[..., None]
    rgb = np.clip((a - (1 - alpha[..., None]) * np.array([255, 0, 255])) / safe, 0, 255)
    return Image.fromarray(np.dstack([rgb, alpha * 255]).astype("uint8"), "RGBA")


def save(image, name, height):
    image = image.crop(image.getchannel("A").point(lambda v: 255 * (v > 20)).getbbox())
    image.thumbnail((2400, height), Image.LANCZOS)
    image.save(OUT / f"{name}.webp", quality=88, method=4)
    print(name, image.size, (OUT / f"{name}.webp").stat().st_size // 1024, "KB")


HEIGHT = {"key": 420, "tortoise": 620, "desk": 1000}
for path in sorted(RAW.glob("*.png")):
    image = cut(Image.open(path))
    if path.stem != "objects":
        save(image, path.stem, HEIGHT.get(path.stem, 900))
        continue
    names = ["envelope", "hourglass", "megaphone", "padlock", "lens", "bubble", "clipboard", "mug"]
    w, h = image.width / 4, image.height / 2
    for i, name in enumerate(names):
        x, y = i % 4, i // 4
        save(image.crop((int(x * w), int(y * h), int((x + 1) * w), int((y + 1) * h))), name, 320)
