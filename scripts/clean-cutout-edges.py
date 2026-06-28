#!/usr/bin/env python3
"""
clean-cutout-edges.py — remove dirty opaque edge fringe (green/black anti-alias halo) from
cut-out PNG/webp assets, especially pixel-art sprites lifted off a dark background.

Why: cut-outs often keep edge pixels that are OPAQUE (alpha=255) but dirty in color — a grimy
green/black outline that looks filthy on a light canvas. "0% semi-transparent" != clean.

Algorithm: for each opaque pixel on the silhouette edge (8-neighborhood touches a transparent
pixel or the image border), drop it if it's dark (lum<--lum) or green-ish (G notably > R&B).
Repeat for --passes to clear multi-px rings. Body pixels are untouched.

Usage:
  python3 clean-cutout-edges.py --in 'frames/*.webp' --out cleaned/ [--passes 2] [--lum 70] [--backup]

Diagnose first: composite on magenta (255,0,255) and zoom 6-7x to see the halo.
Verify after: composite on BOTH magenta and the real bg color, zoomed, and confirm the body is intact.
"""
import os, glob, argparse, shutil
from PIL import Image

def clean(path, outp, passes, lum_th):
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    px = im.load()
    A = [[px[x, y][3] for x in range(w)] for y in range(h)]
    def is_edge(x, y):
        if A[y][x] == 0:
            return False
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h:
                    if A[ny][nx] == 0:
                        return True
                else:
                    return True  # image border counts as edge
        return False
    removed = 0
    for _ in range(passes):
        kill = []
        for y in range(h):
            for x in range(w):
                if A[y][x] == 0 or not is_edge(x, y):
                    continue
                r, g, b, _a = px[x, y]
                lum = 0.299 * r + 0.587 * g + 0.114 * b
                greenish = g > r + 18 and g > b + 18
                if lum < lum_th or greenish:
                    kill.append((x, y))
        for (x, y) in kill:
            px[x, y] = (0, 0, 0, 0); A[y][x] = 0; removed += 1
        if not kill:
            break
    im.save(outp)
    return removed

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--in", dest="inp", required=True, help="glob of input images")
    ap.add_argument("--out", required=True, help="output dir")
    ap.add_argument("--passes", type=int, default=2)
    ap.add_argument("--lum", type=int, default=70, help="dark-fringe luminance threshold")
    ap.add_argument("--backup", action="store_true", help="copy originals to <out>/_orig_backup")
    a = ap.parse_args()
    os.makedirs(a.out, exist_ok=True)
    files = sorted(glob.glob(a.inp))
    if not files:
        print("no input files matched", a.inp); return
    if a.backup:
        bdir = os.path.join(a.out, "_orig_backup"); os.makedirs(bdir, exist_ok=True)
        for f in files: shutil.copy(f, bdir)
    tot = 0
    for f in files:
        out = os.path.join(a.out, os.path.basename(f))
        r = clean(f, out, a.passes, a.lum); tot += r
        print(f"{os.path.basename(f)}  removed {r}")
    print(f"TOTAL removed {tot} fringe px across {len(files)} files -> {a.out}")

if __name__ == "__main__":
    main()
