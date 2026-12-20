#!/usr/bin/env python3
"""Generează single/i18n/<lang>.json din single/i18n/src/<lang>.txt (traduceri pe linii «index|text»).
Cele 30 de limbi sunt în single/langs.json: ro (sursa) + en fr it es pt de hu uk ru bg sr mk pl cs sk hr sq el hy tr crh rmy rue yi eo la ja ko zh.
Secțiunea @meta: name, tagline, description, footer.*, stub.*, md.ext/md.play/md.playAria (texte din articole) și, opțional, months=lună1|lună2|… (12 nume)
sau stub.datefmt=num (data numerică zz.ll.aaaa, pentru limbile fără date în ICU)."""
import json, re, glob, os, sys
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'i18n')
SRC = os.path.join(HERE, 'src')
terms = json.load(open(os.path.join(SRC, 'terms.json'), encoding='utf-8'))
titles = json.load(open(os.path.join(SRC, 'titles_u.json'), encoding='utf-8'))
sums_u = json.load(open(os.path.join(SRC, 'summaries_u.json'), encoding='utf-8'))
ROOT = os.path.dirname(os.path.dirname(HERE))
LANGS = {x['c']: x for x in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'langs.json'), encoding='utf-8'))}
tags = set()
for f in glob.glob(os.path.join(ROOT, 'content/posts/*.md')):
    h = open(f, encoding='utf-8').read().split('\n---\n', 1)[0]
    m = re.search(r'^tags:[ \t]*(.*)$', h, re.M)
    if m: tags |= {x.strip() for x in m.group(1).split(',') if x.strip()}
def parse(path):
    sec = None; meta = {}; tr = {}; ti = {}; sm = {}
    for line in open(path, encoding='utf-8').read().splitlines():
        if line.startswith('@'): sec = line[1:]; continue
        if not line.strip(): continue
        if sec == 'meta':
            k, v = line.split('=', 1); meta[k] = v
        else:
            n, v = line.split('|', 1); {'terms': tr, 'titles': ti, 'summaries': sm}[sec][int(n)] = v
    return meta, tr, ti, sm
parsed = {}
for f in sorted(glob.glob(os.path.join(SRC, '*.txt'))):
    m_, t_, i_, s_ = parse(f)
    xf = os.path.join(SRC, 'x', os.path.basename(f))  # titluri și rezumate adăugate ulterior (src/x/<limbă>.txt)
    if os.path.exists(xf):
        m2, t2, i2, s2 = parse(xf); m_ = {**m_, **m2}; t_ = {**t_, **t2}; i_ = {**i_, **i2}; s_ = {**s_, **s2}
    parsed[os.path.basename(f)[:-4]] = (m_, t_, i_, s_)
def build(l):
    meta, tr, ti, sm = parsed[l]
    old = {}
    p = os.path.join(HERE, l + '.json')
    if os.path.exists(p): old = json.load(open(p, encoding='utf-8'))
    ui = dict(old.get('ui', {}))
    for i, t in tr.items(): ui[terms[i]] = t
    if l != 'en':
        en_ui = build_cache['en']['ui']
        for k in terms:
            if k not in ui and k in en_ui: ui[k] = en_ui[k]
    TS = set(terms); ui = {k: v for k, v in ui.items() if k in TS}  # fără chei rămase din alte șabloane
    if l in LANGS and meta['name'] != LANGS[l]['n']: sys.exit('name != langs.json pentru ' + l + ': ' + meta['name'] + ' / ' + LANGS[l]['n'])
    stub = {k[5:]: v for k, v in meta.items() if k.startswith('stub.')}
    mdt = {k[3:]: v for k, v in meta.items() if k.startswith('md.')}
    footer = {k[7:]: v for k, v in meta.items() if k.startswith('footer.')}
    tg = {t: ui[t] for t in tags if t in ui and ui[t] != t}
    if 'Revista STRING' in ui: tg['Revista STRING'] = ui['Revista STRING']
    tt = {}
    for i, t in enumerate(titles):
        if i in ti: tt[t] = t if ti[i] == '=' else ti[i]  # «=» = rămâne neschimbat (nume proprii, titluri deja în engleză)
    for t in terms:
        if t in ui and t not in tt and t not in ('Revista STRING {0}',): tt[t] = ui[t]
    out = dict(name=meta['name'], tagline=meta['tagline'], description=meta['description'], footer=footer, tags=tg, stub=stub, ui=ui, titles=tt)
    ss = {sums_u[i]: (sums_u[i] if v == '=' else v) for i, v in sm.items() if i < len(sums_u)}
    if ss: out['sum'] = ss
    if mdt: out['md'] = mdt
    if meta.get('months'):
        mo = meta['months'].split('|')
        if len(mo) != 12: sys.exit('months trebuie să aibă 12 nume (' + l + ')')
        out['months'] = mo
    json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return out
build_cache = {}
for l in ['en', 'fr'] + [x for x in parsed if x not in ('en', 'fr')]:
    build_cache[l] = build(l)
    o = build_cache[l]
    print(l, 'ui', len(o['ui']), 'tags', len(o['tags']), 'titles', len(o['titles']), 'sum', len(o.get('sum', {})), 'md' if o.get('md') else '-', 'luni' if o.get('months') else '-')
miss = [c for c in LANGS if c != 'ro' and c not in build_cache]
if miss: print('LIPSESC fișiere src pentru:', ' '.join(miss))
