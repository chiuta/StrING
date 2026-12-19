#!/usr/bin/env python3
"""Verifică paginile traduse din content/i18n/<limbă>/pages/*.md față de originalele românești din content/pages.

Pentru fiecare limbă din single/langs.json (în afară de ro) și pentru fiecare pagină tradusă:
  - front matter cu title și summary, corp nevid, text în NFC;
  - aceeași structură ca originalul (număr de titluri «##», de elemente de listă, aceleași adrese în aceeași ordine);
  - titlul este cel din tabelele de traduceri (meniuri/titluri), ca să nu difere de ce se vede în navigare;
  - fără litere din alfabete amestecate în interiorul unui cuvânt.
Ieșire: cod 0 dacă totul e în regulă, 1 altfel.   Rulare: python3 single/i18n/check-pages.py [limbă…]
"""
import json, os, re, sys, unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
read = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
LANGS = [x['c'] for x in read('single/langs.json') if x['c'] != 'ro']
if len(sys.argv) > 1:
    LANGS = [l for l in LANGS if l in sys.argv[1:]]
TERMS = read('single/i18n/src/terms.json')
TITLES = read('single/i18n/src/titles_u.json')
# cheia din tabelele de traduceri care dă titlul fiecărei pagini
TITLE_KEY = {'despre': ('ui', 'Despre Centrul StrING'), 'contact': ('ui', 'Contact'), 'facebook': ('titles', 'Facebook — pagini și grupuri')}
EXP = {'ru': 'CYRILLIC', 'uk': 'CYRILLIC', 'bg': 'CYRILLIC', 'sr': 'CYRILLIC', 'mk': 'CYRILLIC', 'rue': 'CYRILLIC',
       'el': 'GREEK', 'hy': 'ARMENIAN', 'yi': 'HEBREW'}
CJK = {'ja', 'ko', 'zh'}


def front(raw):
    m = re.match(r'^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$', raw)
    if not m:
        return {}, raw
    meta = {}
    for line in m.group(1).splitlines():
        i = line.find(':')
        if i > 0:
            meta[line[:i].strip()] = line[i + 1:].strip()
    return meta, m.group(2)


def shape(body):
    return {
        'h2': len(re.findall(r'^##\s', body, re.M)),
        'li': len(re.findall(r'^- ', body, re.M)),
        'links': re.findall(r'\]\(([^)\s]+)\)', body),
        'bold': len(re.findall(r'\*\*[^*]+\*\*', body)),
    }


def script(ch):
    try:
        return unicodedata.name(ch).split()[0]
    except ValueError:
        return 'UNK'


errs = []
pages = sorted(f[:-3] for f in os.listdir(os.path.join(ROOT, 'content/pages')) if f.endswith('.md'))
ref = {}
for p in pages:
    meta, body = front(open(os.path.join(ROOT, 'content/pages', p + '.md'), encoding='utf-8').read())
    ref[p] = (meta, shape(body))

n = 0
for l in LANGS:
    d = os.path.join(ROOT, 'content/i18n', l, 'pages')
    have = sorted(f[:-3] for f in os.listdir(d)) if os.path.isdir(d) else []
    for p in TITLE_KEY:
        if p not in have:
            errs.append(f'{l}/{p}: lipsește pagina tradusă')
    J = read(f'single/i18n/{l}.json')
    for p in have:
        if p not in ref:
            errs.append(f'{l}/{p}: nu există originalul în content/pages')
            continue
        n += 1
        raw = open(os.path.join(d, p + '.md'), encoding='utf-8').read()
        meta, body = front(raw)
        for k in ('title', 'summary'):
            if not meta.get(k):
                errs.append(f'{l}/{p}: lipsește {k} din front matter')
        if not body.strip():
            errs.append(f'{l}/{p}: corp gol')
        if unicodedata.normalize('NFC', raw) != raw:
            errs.append(f'{l}/{p}: nu e în NFC')
        s, r = shape(body), ref[p][1]
        for k in ('h2', 'li', 'bold'):
            if s[k] != r[k]:
                errs.append(f'{l}/{p}: {k} = {s[k]}, în original {r[k]}')
        if s['links'] != r['links']:
            errs.append(f'{l}/{p}: adresele diferă de original: {set(s["links"]) ^ set(r["links"])}')
        if p in TITLE_KEY:
            tab, key = TITLE_KEY[p]
            exp = J[tab].get(key)
            if exp and meta.get('title') != exp:
                errs.append(f'{l}/{p}: titlul {meta.get("title")!r} diferă de cel din tabel {exp!r}')
        for w in re.findall(r'\w+', raw):
            sc = {script(c) for c in w if c.isalpha()} - {'UNK'}
            if l not in CJK and len(sc) > 1:
                errs.append(f'{l}/{p}: cuvânt cu alfabete amestecate {w!r} {sorted(sc)}')
            elif l not in CJK and sc and l in EXP and sc != {'LATIN'} and sc != {EXP[l]}:
                errs.append(f'{l}/{p}: alfabet neașteptat în {w!r} {sorted(sc)}')
            elif l not in CJK and l not in EXP and sc and sc != {'LATIN'}:
                errs.append(f'{l}/{p}: literă din alt alfabet în {w!r} {sorted(sc)}')
print(f'pagini traduse: {n} în {len(LANGS)} limbi, {len(errs)} probleme')
for e in errs[:80]:
    print(' ', e)
sys.exit(1 if errs else 0)
