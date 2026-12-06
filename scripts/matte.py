"""Difference matte: reads length-prefixed PNG pairs (on black, on white) from stdin and writes
straight-alpha RGBA frames to stdout. alpha = 1 - (white - black); colour = black / alpha."""
import io
import struct
import sys

import numpy as np
from PIL import Image

w, h = int(sys.argv[1]), int(sys.argv[2])
inp, out = sys.stdin.buffer, sys.stdout.buffer


def read_png():
    head = inp.read(4)
    if len(head) < 4:
        return None
    (n,) = struct.unpack(">I", head)
    return np.asarray(Image.open(io.BytesIO(inp.read(n))).convert("RGB"), dtype=np.float32)


while True:
    b = read_png()
    if b is None:
        break
    wht = read_png()
    a = 1.0 - (wht - b).mean(axis=2) / 255.0
    a = np.clip(a, 0.0, 1.0)
    rgb = np.where(a[..., None] > 1e-3, b / np.maximum(a[..., None], 1e-3), 0.0)
    rgba = np.dstack([np.clip(rgb, 0, 255), a * 255.0]).round().astype(np.uint8)
    out.write(rgba.tobytes())
out.flush()
