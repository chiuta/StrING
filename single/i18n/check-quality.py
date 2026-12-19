#!/usr/bin/env python3
"""Verifică single/i18n/quality.json (textele paginii «Calitate și securitate»).

Fiecare limbă din single/langs.json (în afară de ro) trebuie să aibă un bloc cu
aceleași chei ca engleza, plus footer.calitate și titles['Calitate și securitate'];
textele trebuie să fie în NFC, fără litere din alfabete amestecate în interiorul
aceluiași cuvânt și cu termenii tehnici păstrați (HTTPS, CSP, SHA-256, rel=noopener…).
Nimic netradus: în limbile cu alfabet propriu nu rămân cuvinte latine (în afara termenilor tehnici și a
împrumuturilor din ACCEPTAT); în limbile cu alfabet latin, valorile identice cu engleza sau cu româna, sau
alcătuite în cea mai mare parte din cuvinte englezești/românești, sunt erori (excepții justificate în IDENTIC_OK);
în limbile fără litere românești nu apar ă ș ț; japoneza, coreeana și chineza nu amestecă kana/hangul/han greșit.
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
       'el': {'GREEK'}, 'hy': {'ARMENIAN'}, 'yi': {'HEBREW'}, 'ja': {'CJK', 'HIRAGANA', 'KATAKANA', 'KATAKANA-HIRAGANA', 'IDEOGRAPHIC'},
       'ko': {'HANGUL', 'CJK', 'IDEOGRAPHIC'}, 'zh': {'CJK', 'IDEOGRAPHIC'}}
NO_MIX = {'ja', 'ko', 'zh'}   # în CJK cuvintele amestecă firesc scripturi
TECH = ['HTTPS', 'CSP', 'SHA-256', 'FCP', 'LCP', 'CLS', 'upgrade-insecure-requests', 'strict-origin-when-cross-origin',
        'rel=noopener', 'base-uri', 'form-action', '/.well-known/security.txt', 'security.txt', 'Node.js', 'YouTube',
        'videos.trom.tf', 'OpenStreetMap', 'Lighthouse', '12.8.2', '4G', 'CPU', '×4']

# împrumuturi tehnice care pot rămâne în litere latine în limbile cu alt alfabet
ACCEPTAT = {'cookie', 'cookies', 'iframe', 'iframes', 'referrer', 'fingerprinting', 'byte', 'cache', 'pixels', 'seo', 'lighthouse',
            'https', 'csp', 'sha', 'fcp', 'lcp', 'cls', 'tbt', 'cpu', 'esbuild', 'security', 'txt', 'well', 'known', 'base', 'uri',
            'form', 'action', 'upgrade', 'insecure', 'requests', 'strict', 'origin', 'when', 'cross', 'rel', 'noopener', 'g',
            'youtube', 'openstreetmap', 'videos', 'trom', 'tf', 'node', 'js', 'ms', 's', 'kib'}
FORBID = {'ja': {'HANGUL'}, 'ko': {'HIRAGANA', 'KATAKANA'}, 'zh': {'HIRAGANA', 'KATAKANA', 'HANGUL'}}
# valori care coincid legitim cu engleza sau româna: (limbă, cheia românească)
IDENTIC_OK = {
    ('fr', 'Performanță'), ('fr', 'pagini'), ('fr', 'articole'),                              # «Performance», «pages», «articles» sunt și franceze
    ('it', 'Politică de securitate a conținutului (CSP)'), ('de', 'Politică de securitate a conținutului (CSP)'),   # nume consacrat, păstrat și în kit
    ('it', 'Politică de referrer: strict-origin-when-cross-origin'),                           # «Referrer policy» (numele antetului)
    ('rmy', 'articole'), ('rmy', 'pagini'),                                                    # împrumuturi românești uzuale în romani
    ('es', 'Politică de referrer: strict-origin-when-cross-origin'), ('pt', 'Politică de referrer: strict-origin-when-cross-origin'),   # «Política de referrer» (rudă apropiată)
}
RO_CH = re.compile('[ăĂșȘțȚ]')
words = lambda s: [w.lower() for w in re.findall(r'[^\W\d_]{2,}', s)]
fold = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
norm = lambda s: re.sub(r'[\W_]+', ' ', fold(s)).strip()   # fără diacritice: «Incarcare completa» = «Încărcare completă»
RO_CH_RMY = re.compile('[ăĂșȘțȚîÎâÂ]')                      # romani nu folosește aceste litere: sunt rămășițe din română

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
    # nimic netradus (englezește sau românește) și sistemul de scriere potrivit
    SRC = {'footer': ('Calitate', Q['en'].get('footer', {}).get('calitate')),
           'titles': ('Calitate și securitate', Q['en'].get('titles', {}).get('Calitate și securitate'))}
    for k, v in texts:
        ro_v, en_v = SRC.get(k) or (k, Q['en']['ui'].get(k))
        letters = [c for c in v if c.isalpha()]
        scripts = {script(c) for c in letters} - {'UNK'}
        if l in FORBID and scripts & FORBID[l]:
            err(l, f'caractere din alt sistem de scriere {sorted(scripts & FORBID[l])} în {v!r}')
        if l in EXP:
            for w in re.findall(r'[A-Za-z]{2,}', v):
                if w.lower() not in ACCEPTAT and not re.fullmatch(r'[A-Z]{2,6}', w):
                    err(l, f'cuvânt latin netradus {w!r} în {v!r}')
            core = [w for w in re.findall(r'[^\W\d_]+', v) if w.lower() not in ACCEPTAT and not re.fullmatch(r'[A-Z]{2,6}', w)]
            if core and not any(script(c) in exp for c in letters):
                err(l, f'nu conține litere din alfabetul limbii: {v!r}')
            continue
        if l == 'en' or (l, ro_v) in IDENTIC_OK:
            continue
        if RO_CH.search(v) and l != 'rmy' or l == 'rmy' and RO_CH_RMY.search(v):
            err(l, f'literă specific românească (ă ș ț) în {v!r}')
        vw = [w for w in words(v) if w not in ACCEPTAT]
        if not vw:
            continue
        ew, rw = set(words(en_v or '')), set(words(ro_v))
        if en_v is not None and norm(v) == norm(en_v) and (len(vw) >= 2 or len(vw[0]) > 6):
            err(l, f'netradus (identic cu engleza): {v!r}')
        elif norm(v) == norm(ro_v) and len(vw[0]) > 3:
            err(l, f'netradus (identic cu româna): {v!r}')
        elif len(vw) >= 3 and sum(w in ew for w in vw) / len(vw) >= .8:
            err(l, f'în mare parte engleză: {v!r}')
        elif l != 'rmy' and len(vw) >= 3 and sum(w in rw for w in vw) / len(vw) >= .8:
            err(l, f'în mare parte română: {v!r}')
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
