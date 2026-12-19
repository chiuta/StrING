#!/usr/bin/env python3
"""Verifică single/i18n/quality.json (textele paginii «Calitate și securitate»).

Fiecare limbă din single/langs.json (în afară de ro) trebuie să aibă un bloc cu
aceleași chei ca engleza, plus footer.calitate și titles['Calitate și securitate'];
textele trebuie să fie în NFC, fără litere din alfabete amestecate în interiorul
aceluiași cuvânt și cu termenii tehnici păstrați (HTTPS, CSP, SHA-256, rel=noopener…).
Ieșire: cod 0 dacă totul e în regulă, 1 altfel.   Rulare: python3 single/i18n/check-quality.py
"""
import json, os, re, sys, unicodedata

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
read = lambda p: json.load(open(os.path.join(ROOT, p), encoding='utf-8'))
Q = read('single/i18n/quality.json')
LANGS = [x['c'] for x in read('single/langs.json')]
SECURITY = read('content/quality.json').get('security', [])
TERMS = set(read('single/i18n/src/terms.json'))
TOOL = read('content/quality.json').get('audit', {}).get('tool', '')
LEGACY = {'articole'}   # vine din termenii generali, nu din acest fișier

# cheile cerute = tot ce pagina traduce prin _('…') + textele din lista de securitate + unealta Lighthouse
tpl = open(os.path.join(ROOT, 'single/template.html'), encoding='utf-8').read()
a, b_ = tpl.index('const qualityView'), tpl.index('const views')
LITS = set(re.findall(r"_\('((?:[^'\\]|\\.)*)'\)", tpl[a:b_]))
REQUIRED = sorted((LITS | set(SECURITY) | ({TOOL} if TOOL else set())) - TERMS - LEGACY)

# scripturile permise per limbă (latina pentru termeni tehnici întregi e permisă peste tot)
EXP = {'ru': {'CYRILLIC'}, 'uk': {'CYRILLIC'}, 'bg': {'CYRILLIC'}, 'sr': {'CYRILLIC'}, 'mk': {'CYRILLIC'}, 'rue': {'CYRILLIC'},
       'el': {'GREEK'}, 'hy': {'ARMENIAN'}, 'yi': {'HEBREW'}, 'ja': {'CJK', 'HIRAGANA', 'KATAKANA', 'KATAKANA-HIRAGANA'},
       'ko': {'HANGUL', 'CJK'}, 'zh': {'CJK'}}
NO_MIX = {'ja', 'ko', 'zh'}   # în CJK cuvintele amestecă firesc scripturi
TECH = ['HTTPS', 'CSP', 'SHA-256', 'FCP', 'LCP', 'CLS', 'upgrade-insecure-requests', 'strict-origin-when-cross-origin',
        'rel=noopener', 'base-uri', 'form-action', '/.well-known/security.txt', 'security.txt', 'Node.js', 'YouTube',
        'videos.trom.tf', 'OpenStreetMap', 'Lighthouse', '12.8.2', '4G', 'CPU', '×4']

def script(ch):
    try:
        return unicodedata.name(ch).split()[0]
    except ValueError:
        return 'UNK'

errs = []
err = lambda l, m: errs.append(f'{l}: {m}')
ref = REQUIRED

for l in LANGS:
    if l == 'ro':
        continue
    b = Q.get(l)
    if not b:
        err(l, 'nu are bloc în quality.json')
        continue
    ui = b.get('ui', {})
    for k in ref:
        if k not in ui:
            err(l, f'lipsește cheia {k!r}')
    if 'calitate' not in b.get('footer', {}):
        err(l, 'lipsește footer.calitate')
    if 'Calitate și securitate' not in b.get('titles', {}):
        err(l, "lipsește titles['Calitate și securitate']")
    texts = [(k, v) for k, v in ui.items() if k in REQUIRED or k == 'Calitate'] + [('footer', b.get('footer', {}).get('calitate', ''))] \
        + [('titles', b.get('titles', {}).get('Calitate și securitate', ''))]
    exp = EXP.get(l, set())
    for k, v in texts:
        if not v.strip() or v != v.strip():
            err(l, f'text gol sau cu spații la margini pentru {k!r}')
        if unicodedata.normalize('NFC', v) != v:
            err(l, f'nu e în NFC: {v!r}')
        for w in re.findall(r'\w+', v):
            sc = {script(c) for c in w if c.isalpha()} - {'UNK'}
            if l not in NO_MIX and len(sc) > 1:
                err(l, f'cuvânt cu alfabete amestecate {w!r} {sorted(sc)} în {v!r}')
            elif sc - {'LATIN'} - exp and (l in NO_MIX or sc != {'LATIN'}):
                err(l, f'alfabet neașteptat în {w!r} {sorted(sc - {"LATIN"} - exp)}')
        if k in ui:
            for t in TECH:
                if t in k and t not in v:
                    err(l, f'termenul tehnic {t!r} lipsește din {v!r}')
    if l not in EXP:   # limbile cu alfabet latin: nicio literă din alt alfabet
        for k, v in texts:
            odd = {script(c) for c in v if c.isalpha()} - {'LATIN'}
            if odd:
                err(l, f'litere din alt alfabet {sorted(odd)} în {v!r}')

extra = [l for l in Q if l not in LANGS]
if extra:
    err('-', f'blocuri pentru limbi necunoscute: {extra}')
print('quality.json:', len([l for l in LANGS if l != 'ro' and l in Q]), 'limbi,', len(REQUIRED), 'chei cerute,', len(errs), 'probleme')
for e in errs[:60]:
    print(' ', e)
sys.exit(1 if errs else 0)
