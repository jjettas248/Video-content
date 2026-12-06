"""Difference matte: black-bg + white-bg frames -> straight RGBA on stdout (raw)."""
import sys
import numpy as np
from PIL import Image

tmp, n = sys.argv[1], int(sys.argv[2])
out = sys.stdout.buffer
for f in range(n):
    name = f"{f:05d}.png"
    b = np.asarray(Image.open(f"{tmp}/b/{name}").convert("RGB"), dtype=np.float32)
    w = np.asarray(Image.open(f"{tmp}/w/{name}").convert("RGB"), dtype=np.float32)
    a = 1.0 - (w - b).mean(axis=2) / 255.0
    a = np.clip(a, 0.0, 1.0)
    rgb = np.where(a[..., None] > 1e-3, b / np.maximum(a[..., None], 1e-3), 0.0)
    rgba = np.dstack([np.clip(rgb, 0, 255), a * 255.0]).round().astype(np.uint8)
    out.write(rgba.tobytes())
out.flush()
