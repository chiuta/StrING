#!/usr/bin/env python3
"""Generează resursele orașului 3D (assets/town/):
  atlas.webp  — miniaturi (96×128) ale copertelor tuturor articolelor, într-o singură imagine (texturi pentru cărțile și ramele din oraș + miniaturi în panou)
  atlas.json  — {tw, th, cols, rows, w, h, t: {slug: index}}
  logo.png    — sigla Centrului (piramida cu planul cunoașterii și cuvântul String) decupată de fundal, PNG pe 8 biți: din ea se fac particulele din introducere
Folosire: python3 single/town/make-assets.py   (rulează o singură dată; fișierele rezultate se versionează)"""
import glob, json, os, re, subprocess, sys, tempfile
from collections import deque
import numpy as np
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets', 'town'); os.makedirs(OUT, exist_ok=True)
TW, TH, COLS = 96, 128, 21

# ---------- atlasul de coperți ----------
covers = {}   # cale copertă -> index
slugs = {}    # slug -> index
tiles = []
for f in sorted(glob.glob(os.path.join(ROOT, 'content/posts/*.md'))):
    t = open(f, encoding='utf-8').read(); m = re.match(r'---\n(.*?)\n---\n', t, re.S)
    if not m: continue
    c = re.search(r'^cover:[ \t]*(\S+)', m.group(1), re.M)
    if not c: continue
    c = c.group(1); slug = os.path.basename(f)[:-3]
    if c not in covers:
        src = os.path.join(ROOT, 'content', c.lstrip('/'))
        if not os.path.exists(src): continue
        try:
            if src.endswith('.svg'):
                tmp = tempfile.NamedTemporaryFile(suffix='.png', delete=False); tmp.close()
                subprocess.run(['rsvg-convert', '-w', '384', '-o', tmp.name, src], check=True)
                im = Image.open(tmp.name); im.load(); os.unlink(tmp.name)
            else:
                im = Image.open(src); im.draft('RGB', (TW * 3, TH * 3)); im.load()
            im = ImageOps.exif_transpose(im).convert('RGB')
        except Exception as e:
            print('sar peste', c, e); continue
        tiles.append(ImageOps.fit(im, (TW, TH), method=Image.LANCZOS, centering=(0.5, 0.3)))
        covers[c] = len(tiles) - 1
    slugs[slug] = covers[c]
rows = -(-len(tiles) // COLS)
W, H = COLS * TW, rows * TH
atlas = Image.new('RGB', (W, H), (8, 8, 24))
for i, im in enumerate(tiles): atlas.paste(im, ((i % COLS) * TW, (i // COLS) * TH))
for q in (64, 58, 52):
    atlas.save(os.path.join(OUT, 'atlas.webp'), quality=q, method=6)
    sz = os.path.getsize(os.path.join(OUT, 'atlas.webp'))
    if sz < 420000: break
json.dump(dict(tw=TW, th=TH, cols=COLS, rows=rows, w=W, h=H, t=slugs), open(os.path.join(OUT, 'atlas.json'), 'w'), separators=(',', ':'))
print(f'atlas: {len(tiles)} miniaturi unice, {len(slugs)} articole, {W}×{H}, {sz // 1024} KB (q={q})')

# ---------- sigla ----------
im = Image.open(os.path.join(ROOT, 'content/media/2023/10/cropped-logo_string_white_small.png')).convert('RGBA')
bg = Image.new('RGBA', im.size, (255, 255, 255, 255)); bg.alpha_composite(im); rgb = np.array(bg.convert('RGB'))
h, w, _ = rgb.shape; white = rgb.min(axis=2) >= 238
mask = np.zeros((h, w), bool); dq = deque()
for x in range(w):
    for y in (0, h - 1):
        if white[y, x] and not mask[y, x]: mask[y, x] = True; dq.append((y, x))
for y in range(h):
    for x in (0, w - 1):
        if white[y, x] and not mask[y, x]: mask[y, x] = True; dq.append((y, x))
while dq:  # fundalul = albul legat de margine; fețele albe ale piramidei rămân (sunt închise de contur)
    y, x = dq.popleft()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        ny, nx = y + dy, x + dx
        if 0 <= ny < h and 0 <= nx < w and white[ny, nx] and not mask[ny, nx]: mask[ny, nx] = True; dq.append((ny, nx))
fg = ~mask
ys, xs = np.where(fg)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
out = np.zeros((h, w, 4), np.uint8); out[..., :3] = rgb; out[..., 3] = np.where(fg, 255, 0)
logo = Image.fromarray(out).crop((x0, y0, x1, y1))
lw = 300; logo = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
logo = logo.quantize(colors=10, method=Image.FASTOCTREE, dither=Image.NONE)
logo.save(os.path.join(OUT, 'logo.png'), optimize=True)
print('logo:', logo.size, os.path.getsize(os.path.join(OUT, 'logo.png')), 'B')
