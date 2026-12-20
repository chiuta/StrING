#!/usr/bin/env python3
"""Generează resursele orașului 3D (assets/town/):
  atlas.webp  — miniaturi (96×128) ale copertelor tuturor articolelor, într-o singură imagine (texturi pentru cărțile și ramele din oraș + miniaturi în panou)
  atlas.json  — {tw, th, cols, rows, w, h, t: {slug: index}}
  logo.png    — sigla Centrului (piramida cu planul cunoașterii și cuvântul String) decupată de fundal, PNG pe 8 biți: din ea se fac particulele din introducere
Folosire: python3 single/town/make-assets.py   (rulează o singură dată; fișierele rezultate se versionează)"""
import glob, json, math, os, re, subprocess, sys, tempfile
from collections import deque
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, 'assets', 'town'); os.makedirs(OUT, exist_ok=True)
TW, TH, COLS = 96, 128, 21

# ---------- atlasul de coperți ----------
# Regulă (Dec 2026): în simulare NU apar portrete/poze de persoane și nici coduri QR. Imaginile interzise sunt în tiles-exclude.json (clasificare automată cu OpenCV,
# vezi classify-media.py, apoi verificare vizuală). Articolul al cărui cover e interzis primește, în ordine: (1) o imagine specială din REGULI/SPECIAL de mai jos
# (copertă de volum sau de capitol, artă a albumului, copertă Colaterale), (2) o placă tipografică (titlu + rubrică) în stilul site-ului.
HERE = os.path.dirname(os.path.abspath(__file__))
EXC = json.load(open(os.path.join(HERE, 'tiles-exclude.json'), encoding='utf-8'))
BAD = set(EXC['person']) | set(EXC['qr'])
INFINIT = '/media/2025/06/INFINIT-coperta.jpg'          # copertă dublă (verso + față): față = jumătatea dreaptă
GENRE_ART = {  # articolele de gen muzical (coperta lor era un cod QR) → artă din albumul «Ecoul Stringurilor» + numele genului
    'abyssal': '426dacfd-29c4-41fa-ab80-050ea872e41b', 'classical': '1d5a5749-6d48-441a-b1af-74cdabca060e', 'country': '9676a494-597b-4eee-88d7-d6ba9ecfa4ea',
    'edm': 'feda6868-fa59-4a05-813a-a5d67e2e237c', 'hip-hop': '89340588-0188-4901-8fab-7cc17eb0c636', 'jazz': '62e005c0-8ccb-4c8c-ab94-b21ec9dd2ad4-1',
    'latin': '6b259d8e-a600-4e9f-85ad-863c51449f71', 'pop': 'ca5def7c-8f2a-4249-804e-2fde0615a47e', 'rb': '0a60018e-73b7-49fb-8d00-94a88986bd61',
    'reggae': 'f3a2db88-492d-45e8-b903-cfd9b69e3159', 'rock': '1ce0a9d4-3d9c-45cf-bd29-f2591fd0958b'}
GENRE_NAME = {'rb': 'R&B', 'hip-hop': 'HIP HOP', 'edm': 'EDM'}
SPECIAL = {  # slug -> ('file', fișier din single/town/tiles/) | ('img', cale /media/…) | ('art', cale /media/…, etichetă)
    'colaterale': ('file', 'colaterale-21.jpg'), 'between-intelligences': ('file', 'colaterale-22.jpg'), 'inteligente': ('file', 'colaterale-22.jpg'),
    'definirea-dimensiunilor-suplimentare': ('img', '/media/2024/10/c12c272e-336b-4094-a0bf-f3a6736e3516.jpg'),
    'ecoul-stringurilor-nodurile-eternitatii': ('img', '/media/2024/10/1eed67e0-d6e9-448b-94ed-78d4327dd482.jpg'),
    'astrofest-2025': ('art', '/media/2024/07/10659237_10152701358287860_4094604302558762347_n.jpg', 'ASTROFEST 2025'),
    'centrul-string-la-astrofest-2025': ('art', '/media/2024/07/10659237_10152701358287860_4094604302558762347_n.jpg', 'ASTROFEST 2025'),
    'fb-centrul-string-la-astrofest-2023': ('art', '/media/2024/07/10659237_10152701358287860_4094604302558762347_n.jpg', 'ASTROFEST 2023'),
    'conferinta-schimburile-culturale-dintre-romania-si-coreea': ('img', '/media/2024/07/whatsapp-image-2024-07-23-at-20.25.28-1.jpeg'),
    'spatiu-timp-string-37': ('art', '/media/2024/07/explorarea-spatiului.jpg', 'STRING 37'),
    'realizarea-volumului-aniversar-spatiu-timp-string-37': ('art', '/media/2024/07/explorarea-spatiului.jpg', 'STRING 37'),
}
def special_for(slug):
    if slug in SPECIAL: return SPECIAL[slug]
    if slug in GENRE_ART: return ('art', f'/media/2024/10/{GENRE_ART[slug]}.jpg', GENRE_NAME.get(slug, slug.upper()))
    if slug.startswith('carti-dincolo-de-orizont-'):  # fiecare capitol al volumului are propria copertă
        rest = slug[len('carti-dincolo-de-orizont-'):]
        for c in (f'/media/2024/07/{rest}.jpg', f'/media/2024/07/{rest}-5.jpg'):
            if os.path.exists(os.path.join(ROOT, 'content', c.lstrip('/'))): return ('img', c)
    if slug.startswith('carti-infinit') or slug in ('fb-autorii-volumului-infinit', 'o-noapte-fantastica-pentru-pentru-infinit'): return ('infinit',)
    return None

try: FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; ImageFont.truetype(FONT, 10)
except Exception: FONT = None
def wrap(d, text, font, width):
    out, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width or not cur: cur = t
        else: out.append(cur); cur = w
    if cur: out.append(cur)
    return out
def card(title, kicker):
    """Placă tipografică în stilul site-ului: fundal întunecat cu lumină caldă, «corzi», triunghiul din siglă, rubrică + titlu."""
    S = 3; W3, H3 = TW * S, TH * S
    yy, xx = np.mgrid[0:H3, 0:W3].astype(np.float32); g = np.exp(-(((xx - W3 * .72) / (W3 * .8)) ** 2 + ((yy - H3 * .26) / (H3 * .6)) ** 2) * 1.6)
    base = np.zeros((H3, W3, 3), np.float32); base[...] = (5, 5, 10); base += g[..., None] * np.array((52, 20, 16), np.float32)
    im = Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im, 'RGBA')
    for k, a in enumerate((70, 50, 36)):
        pts = [(x, H3 * (.2 + .05 * k) + math.sin(x / 38 + k * 1.7) * 14 + math.sin(x / 15 + k) * 4) for x in range(0, W3 + 6, 6)]
        d.line(pts, fill=(255, 112, 67, a), width=2)
    cx, cy, r = W3 / 2, H3 * .33, W3 * .17
    d.polygon([(cx, cy - r), (cx + r * .95, cy + r * .72), (cx - r * .95, cy + r * .72)], outline=(255, 112, 67, 170), width=3)
    d.ellipse((cx - r * .2, cy + r * .02, cx + r * .2, cy + r * .42), outline=(255, 160, 110, 190), width=3)
    if FONT:
        fk = ImageFont.truetype(FONT, 21); ft = ImageFont.truetype(FONT, 36 if len(title) < 26 else 30)
        d.text((W3 / 2, H3 * .58), kicker.upper()[:22], font=fk, fill=(255, 154, 107, 230), anchor='mm')
        lines = wrap(d, title, ft, W3 - 36)[:4]; y = H3 * .66
        for ln in lines: d.text((W3 / 2, y), ln, font=ft, fill=(240, 240, 250, 255), anchor='ma'); y += ft.size * 1.18
    return im.resize((TW, TH), Image.LANCZOS)
def label_art(im, label):
    S = 3; big = ImageOps.fit(im, (TW * S, TH * S), method=Image.LANCZOS, centering=(0.5, 0.5)).convert('RGB'); d = ImageDraw.Draw(big, 'RGBA')
    d.rectangle((0, TH * S * .78, TW * S, TH * S), fill=(0, 0, 0, 150))
    if FONT:
        f = ImageFont.truetype(FONT, 38 if len(label) < 10 else 28); d.text((TW * S / 2, TH * S * .89), label, font=f, fill=(255, 255, 255, 255), anchor='mm')
    return big.resize((TW, TH), Image.LANCZOS)
def load_img(c):
    src = os.path.join(ROOT, 'content', c.lstrip('/'))
    if src.endswith('.svg'):
        tmp = tempfile.NamedTemporaryFile(suffix='.png', delete=False); tmp.close()
        subprocess.run(['rsvg-convert', '-w', '384', '-o', tmp.name, src], check=True)
        im = Image.open(tmp.name); im.load(); os.unlink(tmp.name)
    else:
        im = Image.open(src); im.draft('RGB', (TW * 3, TH * 3)); im.load()
    return ImageOps.exif_transpose(im).convert('RGB')

slugs = {}    # slug -> index
tiles = []
keys = {}     # cheie unică a plăcii -> index
stat = {'copertă': 0, 'special': 0, 'placă': 0}
def put(key, make):
    if key not in keys:
        tiles.append(make()); keys[key] = len(tiles) - 1
    return keys[key]
for f in sorted(glob.glob(os.path.join(ROOT, 'content/posts/*.md'))):
    t = open(f, encoding='utf-8').read(); m = re.match(r'---\n(.*?)\n---\n', t, re.S)
    if not m: continue
    fm = m.group(1); slug = os.path.basename(f)[:-3]
    c = re.search(r'^cover:[ \t]*(\S+)', fm, re.M); c = c.group(1) if c else None
    ti = re.search(r'^title:[ \t]*(.*)$', fm, re.M); title = (ti.group(1).strip().strip('"\'') if ti else slug)
    tg = re.search(r'^tags:[ \t]*(.*)$', fm, re.M); kick = (tg.group(1).split(',')[0].strip() if tg else '') or 'StrING'
    sp = special_for(slug); idx = None
    try:
        if sp and sp[0] == 'file': idx = put(sp, lambda: ImageOps.fit(Image.open(os.path.join(HERE, 'tiles', sp[1])).convert('RGB'), (TW, TH), method=Image.LANCZOS)); stat['special'] += 1
        elif sp and sp[0] == 'infinit':
            def mk():
                im = load_img(INFINIT); w, h = im.size; return ImageOps.fit(im.crop((w // 2, 0, w, h)), (TW, TH), method=Image.LANCZOS, centering=(0.5, 0.4))
            idx = put(sp, mk); stat['special'] += 1
        elif sp and sp[0] == 'img':
            assert sp[1] not in BAD, sp
            idx = put(sp, lambda: ImageOps.fit(load_img(sp[1]), (TW, TH), method=Image.LANCZOS, centering=(0.5, 0.3))); stat['special'] += 1
        elif sp and sp[0] == 'art':
            assert sp[1] not in BAD, sp
            idx = put(sp, lambda: label_art(load_img(sp[1]), sp[2])); stat['special'] += 1
        elif c and c not in BAD and os.path.exists(os.path.join(ROOT, 'content', c.lstrip('/'))):
            idx = put(('c', c), lambda: ImageOps.fit(load_img(c), (TW, TH), method=Image.LANCZOS, centering=(0.5, 0.3))); stat['copertă'] += 1
    except Exception as e:
        print('sar peste', slug, e); idx = None
    if idx is None:
        idx = put(('card', title, kick), lambda: card(title, kick)); stat['placă'] += 1
    slugs[slug] = idx
rows = -(-len(tiles) // COLS)
W, H = COLS * TW, rows * TH
atlas = Image.new('RGB', (W, H), (8, 8, 24))
for i, im in enumerate(tiles): atlas.paste(im, ((i % COLS) * TW, (i // COLS) * TH))
for q in (64, 58, 52, 46):
    atlas.save(os.path.join(OUT, 'atlas.webp'), quality=q, method=6)
    sz = os.path.getsize(os.path.join(OUT, 'atlas.webp'))
    if sz < 440000: break
json.dump(dict(tw=TW, th=TH, cols=COLS, rows=rows, w=W, h=H, t=slugs), open(os.path.join(OUT, 'atlas.json'), 'w'), separators=(',', ':'))
print(f'atlas: {len(tiles)} miniaturi unice, {len(slugs)} articole ({stat["copertă"]} coperți proprii, {stat["special"]} înlocuiri speciale, {stat["placă"]} plăci tipografice), {W}×{H}, {sz // 1024} KB (q={q})')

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
