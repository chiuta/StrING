#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Generează single/town/chapters-data.js — materia lumilor-dimensiune din «Ecoul Stringurilor».

Surse (doar local, fără rețea):
  · content/posts/definirea-dimensiunilor-suplimentare.md — lista 0D–60D (nume, definiție, capitolul fiecăreia) și nivelurile de dincolo (61D…∞D);
  · content/posts/ecoul-stringurilor-*.md — capitolele: scenele (părțile), personajele numite în text, temele (după cuvinte-cheie), muzica;
  · coperțile din content/media — paleta de culori a fiecărei lumi.
Nimic nu e inventat: personajele, epitetele și fragmentele vin din text; temele și culorile sunt calculate. Rulare din rădăcina depozitului:
  python3 single/town/make-chapters.py
"""
import re, os, sys, glob, json, unicodedata, collections, colorsys, hashlib
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
POSTS = os.path.join(ROOT, 'content', 'posts')
OUT = os.path.join(ROOT, 'single', 'town', 'chapters-data.js')


def read(slug):
    t = open(os.path.join(POSTS, slug + '.md'), encoding='utf-8').read()
    _, fm, body = t.split('---', 2)
    meta = {}
    for ln in fm.strip().split('\n'):
        if ':' in ln:
            k, v = ln.split(':', 1); meta[k.strip()] = v.strip()
    return meta, body


def plain(s):
    s = re.sub(r'<audio[^>]*></audio>', '', s)
    s = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', s)
    s = re.sub(r'\[([^\]]*)\]\([^)]*\)', r'\1', s)
    s = s.replace('\\', '')
    s = re.sub(r'\*{1,3}', '', s)
    s = re.sub(r'\s+', ' ', s).strip()
    return s


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


def clip(s, n):
    s = s.strip()
    if len(s) <= n:
        return s
    cut = s[:n]
    m = list(re.finditer(r'[.!?…”"»)]\s', cut))
    if m and m[-1].end() > n * .55:
        return cut[:m[-1].end()].strip()
    cut = cut.rsplit(' ', 1)[0].rstrip(',;:–—- ')
    return cut + '…'


# ---------------------------------------------------------------------------------------------- dimensiunile 0D–60D + nivelurile de dincolo
def parse_dims():
    meta, body = read('definirea-dimensiunilor-suplimentare')
    lines = [re.sub(r'^>\s?', '', l) for l in body.split('\n')]
    dims = {}; cur = None; beyond = []; after = False
    for ln in lines:
        raw = ln.strip()
        if raw.startswith('## Autor'):
            break
        if raw == '---':
            after = True; cur = None; continue
        m = re.match(r'^(?:###\s*)?\*{0,2}(\d{1,2})D\s*=\s*(.*)$', raw)
        if m and not after:
            d = int(m.group(1)); rest = m.group(2)
            link = re.findall(r'\[([^\]]+)\]\((/articol/ecoul-stringurilor-([a-z0-9-]+)/)\)', rest)
            first = re.findall(r'\[([^\]]+)\]\(', rest)
            name = plain(re.sub(r'\(.*', '', rest)) if not first else plain(first[0])
            name = re.sub(r'^\*+|\*+$', '', name).strip()
            if d <= 5:
                # 0D–5D: numele din primul link; glosa din paranteză
                g = re.search(r'\*\*\s*\((.*)\)\s*$', rest)
                gl = plain(g.group(1)) if g else ''
                gl = re.sub(r'\)$', '', gl)
                if d == 4: name = 'Spațiu-timp'; gl = 'Continuul spațiu-timp (număr hipercomplex, cuaternion)'
                if d == 5:
                    name = 'Gravitație'
                    gl = 'în relativitatea generală, efectele gravitației sunt atribuite curburii spațiu-timp, în locul forței — reprezentarea Dimensiunii în care existăm'
                dims[d] = dict(d=d, n=name, g='', df=gl, s=link[0][2] if link else '', bl=[x.strip() for x in gl.split(',')] if d <= 3 else [])
            else:
                dims[d] = dict(d=d, n=name, g='', df='', s=link[0][2] if link else '', bl=[])
            cur = d
            continue
        if cur is not None and cur >= 6 and raw.startswith('- '):
            dims[cur]['bl'].append(plain(raw[2:]))
            continue
        if after:
            mm = re.match(r'^(.*?)\s*→\s*(.*)$', raw)
            if mm and raw:
                beyond.append([plain(mm.group(1)), plain(mm.group(2))])
            elif raw.startswith('**Absolut') or raw.startswith('**Meta') or raw.startswith('**Ultra'):
                mm = re.match(r'^\*\*(.*?)\*\*\s*→\s*(.*)$', raw)
                if mm: beyond.append([plain(mm.group(1)), plain(mm.group(2))])
            elif raw.startswith('Dincolo de Absolut') or raw.startswith('dincolo de Absolut'):
                mm = re.match(r'^(.*?)\s*→\s*(.*)$', raw)
                if mm: beyond.append([plain(mm.group(1)), plain(mm.group(2))])
    for d, x in dims.items():
        if d >= 6:
            x['df'] = clip(' '.join(x['bl'][:2]), 300)
    return dims, beyond


# ---------------------------------------------------------------------------------------------- capitole: scene, personaje, teme, muzică
THEMES = {
    'time': 'timp ceas clipa clipe secund etern trecut viitor temporal cronolog perpetu moment durat',
    'water': 'apa ape oceanul ocean rau valu valuri mare ploaie curge curgere lacrim picatur lichid',
    'fire': 'foc flacar arde ardere lava scanteie incendi cenusa vapaie jar',
    'crystal': 'cristal diamant gheata prisma sticla stralucir fatet transparen',
    'stars': 'stea stele galax cosmic nebul univers astru constela cosmos',
    'shadow': 'umbr intuneric tenebr negur obscur',
    'forest': 'padure copac frunz radacin floare gradin seva natur',
    'knot': 'nod noduri tesatur impletit coarda retea legatur',
    'fractal': 'fractal fragment fractur spirala recursiv tipar geometri ramific',
    'mirror': 'oglind reflect reflexi dublur',
    'gods': 'zei zeu creator divin sacru templu arhetip pilon titan ancestral',
    'infinity': 'infinit nemarginit eternitat nesfarsit',
    'echo': 'ecou rezonan vibra armoni canta cantec melodi simfoni sunet puls',
    'void': 'gol neant vid nimic tacere absen',
    'birds': 'pasare pasari zbor aripi vultur',
    'storm': 'furtun tunet fulger vant tornad vortex varte',
    'light': 'lumin raza soare zori rasarit aur',
}

# motivul principal al fiecărei dimensiuni (potrivit sensului ei din articolul „Definirea dimensiunilor suplimentare”)
MOTIF = {0: 'point', 1: 'line', 2: 'plane', 3: 'space', 4: 'clock', 5: 'warp', 6: 'flames', 7: 'network', 8: 'eye', 9: 'branch', 10: 'wave',
         11: 'echo', 12: 'gyro', 13: 'solids', 14: 'seed', 15: 'unity', 16: 'eye', 17: 'paradox', 18: 'seed', 19: 'mirrors', 20: 'clock', 21: 'beams',
         22: 'books', 23: 'ascend', 24: 'paradox', 25: 'light', 26: 'echo', 27: 'runes', 28: 'gyro', 29: 'gates', 30: 'seed', 31: 'pillars',
         32: 'scales', 33: 'beams', 34: 'books', 35: 'gyro', 36: 'mirrors', 37: 'eye', 38: 'network', 39: 'clock', 40: 'unity', 41: 'branch',
         42: 'topo', 43: 'network', 44: 'flow', 45: 'forest', 46: 'pillars', 47: 'crystals', 48: 'beams', 49: 'ascend', 50: 'unity', 51: 'books',
         52: 'mosaic', 53: 'echo', 54: 'glass', 55: 'void', 56: 'seed', 57: 'network', 58: 'morph', 59: 'void', 60: 'origin'}

ROMAN = {1: 'I', 2: 'II', 3: 'III', 4: 'IV', 5: 'V', 6: 'VI', 7: 'VII', 8: 'VIII'}
# dimensiunile fără capitol propriu primesc o piesă din albumul AstroFest 2025 (muzica de pe site); «Dincolo» primește «Echoes»
FALLBACK_AUDIO = {0: '/media/2026/02/AstroFest-2025-01-Astralis.mp3', 1: '/media/2026/02/AstroFest-2025-02-Celestial-Drift.mp3', 2: '/media/2026/02/AstroFest-2025-03-Cosmic.mp3', 3: '/media/2026/02/AstroFest-2025-04-Pulse.mp3',
                  55: '/media/2026/02/AstroFest-2025-10-Reflections.mp3', 56: '/media/2026/02/AstroFest-2025-09-Pulse-1.mp3', 57: '/media/2026/02/AstroFest-2025-07-CelestiaX.mp3', 58: '/media/2026/02/AstroFest-2025-08-Lumina.mp3', 59: '/media/2026/02/AstroFest-2025-06-Celestial-Farewell.mp3'}
BEYOND_AUDIO = '/media/2026/02/AstroFest-2025-12-Echoes-1.mp3'

KNOWN = ['Ananke', 'Elysia', 'Zephar', 'Eon', 'Eternium', 'Karash', 'Shalar', 'Kael', 'Kronos', 'Kairos', 'Aion', 'Kaos', 'Nemesis', 'Lyra', 'Vortexia', 'Infinitus', 'Dualis']
COLLECT = [('Gardianul', r'Gardi(?:an|en)\w*', 4, 'Gardian al Multiversului'),
           ('Vechiul Creator', r'Creator(?:i|ilor|ul)\b', 4, 'unul dintre Vechii Creatori'),
           ('Zeul Nodului', r'\bZe(?:i|ii|ilor|ul)\b', 4, 'Zeii Nodului'),
           ('Convergatorul', r'Convergator\w*', 4, 'Primul Convergator'),
           ('Arhitectul', r'Arhitect(?:ul|ului)\b', 3, 'Arhitectul Sincronicității'),
           ('Inițiatorul', r'Inițiator\w*', 3, 'Inițiatorii Planului Necreat'),
           ('Căzutul', r'Căzut\w*', 4, 'Căzutul')]
MAIN_EP = {'MaRa': 'supraviețuitoarea experimentului de călătorie temporală', 'CosTelor': 'fost coleg, părând mai mult decât uman'}


def sentences(txt):
    return [s.strip() for s in re.split(r'(?<=[.!?…”"])\s+(?=[A-ZĂÂÎȘȚ„"—-])', txt) if s.strip()]


def split_parts(body):
    body = body.split('## Autor')[0]
    parts = []; cur = None; para = []
    def flush():
        nonlocal para
        t = plain(' '.join(para))
        if t and cur is not None:
            cur['p'].append(t)
        para = []
    for raw in body.split('\n'):
        ln = re.sub(r'^[>\s]*', '', raw).rstrip()
        mh = re.match(r'^#{1,4}\s*(.*)$', ln)
        if mh:
            flush()
            lab = plain(mh.group(1))
            if re.match(r'^(Partea|Part)\b', lab, re.I) or cur is None:
                cur = dict(l=lab, p=[]); parts.append(cur)
            continue
        if not ln or re.match(r'^(\*\s*){3,}$|^-{3,}$', ln):
            flush(); continue
        if cur is None:
            cur = dict(l='', p=[]); parts.append(cur)
        para.append(ln)
    flush()
    return [p for p in parts if p['p']]


def excerpt(paras, n=300):
    out = ''
    for t in paras:
        if len(t) < 40 and out == '' and len(paras) > 1: continue
        out = (out + ' ' + t).strip()
        if len(out) >= 120: break
    return clip(out, n)


def extract_cast(slug, body, allep):
    body = re.sub(r'(?m)^[>\s]*', '', body.split('## Autor')[0].replace('\\', ''))
    txt = plain(body)
    sents = sentences(txt)
    cast = []
    def line_for(rx):
        for s in sents:
            if re.search(rx, s): return clip(s, 230)
        return ''
    # personaje cu epitet: *Nume, Epitet*
    for m in re.finditer(r'(?<![\*\w])\*{1,2}([A-ZĂÂÎȘȚ][A-Za-zăâîșțĂÂÎȘȚ]{2,16}),\s+([A-ZĂÂÎȘȚ][^*\n]{3,60}?)\*{1,2}(?![\*\w])', body):
        nm, ep = m.group(1), m.group(2).strip()
        if any(c['n'] == nm for c in cast): continue
        cast.append(dict(n=nm, e=ep, ln=line_for(r'\b' + nm + r'\b')))
    # personificări: *Nume*, personificarea …
    for m in re.finditer(r'\*{1,2}([A-ZĂÂÎȘȚ][a-zăâîșț]{3,14})\*{1,2},\s+(personificarea [^.,*]{3,70})', body):
        nm = m.group(1)
        if not any(c['n'] == nm for c in cast):
            cast.append(dict(n=nm, e=m.group(2).strip(), ln=line_for(r'\b' + nm + r'\b')))
    # nume cunoscute folosite și fără emfază (Ananke etc.), cu epitetul din altă parte a romanului
    for nm in KNOWN:
        if any(c['n'] == nm for c in cast): continue
        if len(re.findall(r'\b' + nm + r'\b', txt)) >= 2:
            cast.append(dict(n=nm, e=allep.get(nm, ''), ln=line_for(r'\b' + nm + r'\b')))
    # nume scrise cursiv, un singur cuvânt (Lyra, Harmonia, Discordia…) — doar în capitolele unde sunt personificate
    for m in re.finditer(r'(?<![\*\w])\*{1,2}([A-ZĂÂÎȘȚ][a-zăâîșț]{3,12})\*{1,2}(?![\*\w,])', body):
        nm = m.group(1)
        if nm in ('Partea', 'Ecoul') or any(c['n'] == nm for c in cast): continue
        if nm in ('Lyra', 'Harmonia', 'Discordia', 'Dualis', 'Paradox', 'Enigma', 'Inceptio', 'Equilibrium') and len(cast) < 8:
            cast.append(dict(n=nm, e=allep.get(nm, ''), ln=line_for(r'\b' + nm + r'\b')))
    for nm in ('MaRa', 'CosTelor'):
        k = len(re.findall(r'\b' + nm + r'\b', txt))
        if k:
            sl = [s for s in sents if re.search(r'\b' + nm + r'\b', s) and 60 <= len(s) <= 220]
            cast.append(dict(n=nm, e=MAIN_EP[nm], ln=clip(sl[0] if sl else line_for(r'\b' + nm + r'\b'), 230), c=k))
    for nm, rx, thr, ep in COLLECT:
        k = len(re.findall(rx, txt))
        if k >= thr and not any(c['n'] == nm for c in cast):
            cast.append(dict(n=nm, e=ep, ln=line_for(rx), c=k))
    # ordine: numiți cu epitet → MaRa → CosTelor → colectivi; cel mult 6
    pri = lambda c: (0 if c['n'] not in ('MaRa', 'CosTelor') and c['n'] not in [x[0] for x in COLLECT] else 1 if c['n'] == 'MaRa' else 2 if c['n'] == 'CosTelor' else 3)
    cast.sort(key=pri)
    return cast[:6]


def theme_scores(txt):
    t = norm(txt); n = max(1, len(t.split())); sc = {}
    for k, ws in THEMES.items():
        c = 0
        for w in ws.split():
            c += len(re.findall(r'\b' + w, t))
        sc[k] = c * 1000 / n
    return sc


def themes_rel(sc, mean):
    # distinctiv = scorul capitolului față de media romanului (temele prezente peste tot nu mai contează)
    top = sorted(((k, v / (mean[k] + 3.0)) for k, v in sc.items() if v >= 1.2), key=lambda kv: -kv[1])
    return [[k, round(v, 2)] for k, v in top[:3]]


# ---------------------------------------------------------------------------------------------- culori din copertă
def hexs(c): return '#%02x%02x%02x' % tuple(int(max(0, min(255, round(x)))) for x in c)


def palette(cover, seed):
    path = os.path.join(ROOT, 'content', cover.lstrip('/')) if cover else ''
    cols = []
    try:
        im = Image.open(path).convert('RGB'); im.thumbnail((96, 96))
        q = im.quantize(colors=7, method=Image.Quantize.MEDIANCUT)
        pal = q.getpalette(); cnt = sorted(q.getcolors(), reverse=True)
        tot = sum(c for c, _ in cnt) or 1
        for c, i in cnt:
            r, g, b = pal[i * 3:i * 3 + 3]; h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            cols.append((h, s, v, c / tot))
    except Exception:
        h0 = (int(hashlib.md5(seed.encode()).hexdigest()[:6], 16) % 360) / 360
        cols = [(h0, .7, .8, .5), ((h0 + .12) % 1, .8, .95, .3), ((h0 + .5) % 1, .5, .3, .2)]
    # principala: cea mai „plină” culoare vie; accentul: altă nuanță, strălucitoare; închisa: cea mai întunecată cu urmă de culoare
    vivid = [c for c in cols if c[1] > .22 and c[2] > .25] or cols
    main = max(vivid, key=lambda c: c[3] * (c[1] ** .8) * (c[2] ** .5))
    hd = lambda a, b: min(abs(a - b), 1 - abs(a - b))
    rest = [c for c in vivid if hd(c[0], main[0]) > .06 or abs(c[2] - main[2]) > .3]
    acc = max(rest, key=lambda c: c[1] * c[2] * (hd(c[0], main[0]) + .15)) if rest else (((main[0] + .08) % 1), main[1], min(1, main[2] + .2), 0)
    dark = min(cols, key=lambda c: c[2]); dh = dark[0] if dark[1] > .15 else main[0]
    fix = lambda c, smin, vmin: colorsys.hsv_to_rgb(c[0], max(c[1], smin), max(c[2], vmin))
    m = fix(main, .45, .72); a = fix(acc, .35, .85); k = colorsys.hsv_to_rgb(dh, max(dark[1], .35), .16)
    br = sum(c[2] * c[3] for c in cols)  # luminozitatea medie a copertei (0–1)
    return [hexs([x * 255 for x in m]), hexs([x * 255 for x in a]), hexs([x * 255 for x in k])], round(br, 2)


# ---------------------------------------------------------------------------------------------- asamblare
def main():
    dims, beyond = parse_dims()
    chapters = {}
    allep = {}
    for f in sorted(glob.glob(os.path.join(POSTS, 'ecoul-stringurilor-*.md'))):
        slug = os.path.basename(f)[:-3]
        meta, body = read(slug)
        chapters[slug] = (meta, body)
        for m in re.finditer(r'(?<![\*\w])\*{1,2}([A-ZĂÂÎȘȚ][A-Za-zăâîșțĂÂÎȘȚ]{2,16}),\s+([A-ZĂÂÎȘȚ][^*\n]{3,60}?)\*{1,2}(?![\*\w])', body):
            allep.setdefault(m.group(1), m.group(2).strip())
        for m in re.finditer(r'\*{1,2}([A-ZĂÂÎȘȚ][a-zăâîșț]{3,14})\*{1,2},\s+(personificarea [^.,*]{3,70})', body):
            allep.setdefault(m.group(1), m.group(2).strip())
    scs = {}
    for slug, (meta, body) in chapters.items():
        scs[slug] = theme_scores(plain(body.split('## Autor')[0]))
    mean = {k: sum(v[k] for v in scs.values()) / max(1, len(scs)) for k in THEMES}
    beyond = [b for b in beyond if not re.match(r'^(\d+)D', b[0]) or int(re.match(r'^(\d+)D', b[0]).group(1)) >= 61]
    beyond = [b for b in beyond if not re.match(r'^\d+D–\d+D$', b[0]) or int(re.match(r'^(\d+)D', b[0]).group(1)) >= 61]
    out = []
    for d in range(0, 61):
        x = dims.get(d)
        if not x: print('lipsește dimensiunea', d); continue
        o = dict(d=d, n=x['n'], df=x['df'], m=MOTIF[d])
        slug = 'ecoul-stringurilor-' + x['s'] if x['s'] else ''
        if slug and slug in chapters:
            meta, body = chapters[slug]
            au = re.search(r'src="(/media/[^"]+\.mp3)"', body)
            txt = plain(body.split('## Autor')[0])
            pal, br = palette(meta.get('cover', ''), slug)
            o.update(s=slug[len('ecoul-stringurilor-'):], t=meta.get('title', ''), dt=meta.get('date', ''), a=au.group(1) if au else '', p=pal, br=br, w=len(txt.split()))
            o['th'] = themes_rel(scs[slug], mean)
            parts = split_parts(body)
            if len(parts) < 3:  # fără „Partea …”: împărțim în cinci felii egale de paragrafe
                paras = [p for pt in parts for p in pt['p']]; k = max(1, len(paras) // 5); parts = [dict(l='', p=paras[i:i + k]) for i in range(0, len(paras), k)][:5]
            q = []
            for i, pt in enumerate(parts[:6]):
                lab = pt['l'] if pt['l'] else ''
                lab = re.sub(r'^Partea\s*', '', lab, flags=re.I).strip()
                q.append([lab or ROMAN.get(i + 1, str(i + 1)), excerpt(pt['p'])])
            o['q'] = q
            o['c'] = [dict(n=c['n'], e=c['e'], ln=c['ln']) for c in extract_cast(slug, body, allep)]
        else:
            pal, br = palette('', 'dim%d' % d)
            o.update(s='', t='', dt='', a=FALLBACK_AUDIO.get(d, ''), p=pal, br=br, w=0, th=[], c=[])
            bl = [b for b in x['bl'] if b]
            if d <= 3: q = [[str(i + 1), b[0].upper() + b[1:]] for i, b in enumerate(bl[:4])]
            else: q = [[str(i + 1), clip(b, 300)] for i, b in enumerate(bl[:4])]
            if not q and x['df']: q = [['1', clip(x['df'], 300)]]
            o['q'] = q
            o['c'] = [dict(n='MaRa', e=MAIN_EP['MaRa'], ln='')] if d >= 4 else []
        out.append(o)
    # aceeași dimensiune în relație cu capitolele-gemene (4D–5D folosesc și covorul 3D al orașului: nu au nevoie de altceva)
    js = '/* generat de make-chapters.py din conținutul site-ului — nu se editează manual */\nconst CH_DIMS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\nconst CH_BEYOND = ' + json.dumps(beyond, ensure_ascii=False, separators=(',', ':')) + ';\nconst CH_BEYOND_A = ' + json.dumps(BEYOND_AUDIO) + ';\n'
    open(OUT, 'w', encoding='utf-8').write(js)
    print('%d dimensiuni, %d niveluri de dincolo → %d KB (chapters-data.js)' % (len(out), len(beyond), len(js.encode('utf-8')) // 1024))
    for o in out[:12] + out[-3:]:
        print(o['d'], o['n'], '|', o.get('t', ''), '|', o['p'], o.get('br'), '|', o['m'], o['th'], '|', [c['n'] for c in o['c']], '|', len(o['q']), 'scene')


if __name__ == '__main__':
    main()
