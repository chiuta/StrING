#!/usr/bin/env python3
"""Generează single/i18n/<lang>.json din single/i18n/src/<lang>.txt (traduceri pe linii «index|text»).
Limbile sunt cele de pe centrulstring.ro (Transposh): ro en fr de es it pt ja ko zh la eo."""
import json, re, glob, os
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'i18n')
SRC = os.path.join(HERE, 'src')
terms = json.load(open(os.path.join(SRC, 'terms.json'), encoding='utf-8'))
titles = json.load(open(os.path.join(SRC, 'titles_u.json'), encoding='utf-8'))
ROOT = os.path.dirname(os.path.dirname(HERE))
tags = set()
for f in glob.glob(os.path.join(ROOT, 'content/posts/*.md')):
    h = open(f, encoding='utf-8').read().split('\n---\n', 1)[0]
    m = re.search(r'^tags:[ \t]*(.*)$', h, re.M)
    if m: tags |= {x.strip() for x in m.group(1).split(',') if x.strip()}
def parse(path):
    sec = None; meta = {}; tr = {}; ti = {}
    for line in open(path, encoding='utf-8').read().splitlines():
        if line.startswith('@'): sec = line[1:]; continue
        if not line.strip(): continue
        if sec == 'meta':
            k, v = line.split('=', 1); meta[k] = v
        else:
            n, v = line.split('|', 1); (tr if sec == 'terms' else ti)[int(n)] = v
    return meta, tr, ti
parsed = {}
for f in sorted(glob.glob(os.path.join(SRC, '*.txt'))):
    parsed[os.path.basename(f)[:-4]] = parse(f)
def build(l):
    meta, tr, ti = parsed[l]
    old = {}
    p = os.path.join(HERE, l + '.json')
    if os.path.exists(p): old = json.load(open(p, encoding='utf-8'))
    ui = dict(old.get('ui', {}))
    for i, t in tr.items(): ui[terms[i]] = t
    if l != 'en':
        en_ui = build_cache['en']['ui']
        for k in terms:
            if k not in ui and k in en_ui: ui[k] = en_ui[k]
    stub = {k[5:]: v for k, v in meta.items() if k.startswith('stub.')}
    footer = {k[7:]: v for k, v in meta.items() if k.startswith('footer.')}
    tg = {t: ui[t] for t in tags if t in ui and ui[t] != t}
    if 'Revista STRING' in ui: tg['Revista STRING'] = ui['Revista STRING']
    tt = {}
    for i, t in enumerate(titles):
        if i in ti: tt[t] = ti[i]
    for t in terms:
        if t in ui and t not in tt and t not in ('Revista STRING {0}',): tt[t] = ui[t]
    out = dict(name=meta['name'], tagline=meta['tagline'], description=meta['description'], footer=footer, tags=tg, stub=stub, ui=ui, titles=tt)
    json.dump(out, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return out
build_cache = {}
for l in ['en', 'fr'] + [x for x in parsed if x not in ('en', 'fr')]:
    build_cache[l] = build(l)
    o = build_cache[l]
    print(l, 'ui', len(o['ui']), 'tags', len(o['tags']), 'titles', len(o['titles']))
