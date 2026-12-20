#!/usr/bin/env python3
"""Asamblează articolele traduse integral din memoria de traducere (single/i18n/src/seg/<limbă>.txt) în
content/i18n/<limbă>/posts/<slug>.md. Un articol se asamblează doar dacă TOATE blocurile lui de text au traducere
(altfel rămâne în română, cu titlul și rezumatul traduse). Folosește titlurile/rezumatele din single/i18n/<limbă>.json
(rulează întâi single/make-i18n-string.py). Fișierele generate poartă «tm: seg-assemble» în antet; cele fără acest marcaj
(traduceri făcute manual) nu se ating niciodată.
Folosire: python3 single/i18n/seg-assemble.py [limbă …]    (fără argumente: toate limbile care au seg/<limbă>.txt)"""
import sys, os, re, json, glob
import importlib.util
H = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('seglib', os.path.join(H, 'seg-lib.py'))
L = importlib.util.module_from_spec(spec); spec.loader.exec_module(L)

REVISTA = re.compile(r'^Revista STRING (\d+)$')
posts = L.load_posts()
segs = L.jload(os.path.join(L.SEG, 'segments.json'), []); idx = {x: i for i, x in enumerate(segs)}
order = L.jload(os.path.join(L.SEG, 'order.json'), list(posts))
TARGET = None  # se asamblează orice articol complet acoperit, indiferent de poziția în ordine

def load_tm(lang):
    tm = {}
    f = os.path.join(L.SEG, lang + '.txt')
    if not os.path.exists(f): return tm
    for n, line in enumerate(open(f, encoding='utf-8').read().splitlines(), 1):
        if not line.strip() or line.startswith('#'): continue
        i, v = line.split('|', 1); tm[int(i)] = v
    return tm

def q(v):  # valoare de antet între ghilimele (parseFront scoate perechea exterioară)
    return '"' + v.replace('\n', ' ').strip() + '"'

def run(lang):
    tm = load_tm(lang)
    ij = L.jload(os.path.join(H, lang + '.json'))
    if not ij: print(lang, 'fără', lang + '.json'); return
    outdir = os.path.join(L.ROOT, 'content', 'i18n', lang, 'posts'); os.makedirs(outdir, exist_ok=True)
    made = 0; partial = 0; removed = 0; skipped = 0
    for slug in order:
        p = posts[slug]; f = os.path.join(outdir, slug + '.md')
        if os.path.exists(f) and 'tm: seg-assemble' not in open(f, encoding='utf-8').read().split('\n---\n', 1)[0]:
            skipped += 1; continue  # traducere manuală, nu o atingem
        t = p['title']; rv = REVISTA.match(t)
        title = (ij['ui'].get('Revista STRING {0}') or t).replace('{0}', rv.group(1)) if rv else ij['titles'].get(t)
        summ = ij.get('sum', {}).get(p['summary']) if p['summary'] else ''
        def tr_for(sk, tm=tm):
            i = idx.get(sk)
            return tm.get(i) if i is not None else None
        body = L.rebuild(p['body'], tr_for) if title and (summ is not None) else None
        if body is None:
            if os.path.exists(f): os.remove(f); removed += 1
            partial += 1; continue
        head = ['---', 'title: ' + q(title)]
        if p['summary']: head.append('summary: ' + q(summ))
        head += ['tm: seg-assemble', '---']
        open(f, 'w', encoding='utf-8').write('\n'.join(head) + '\n' + body.rstrip('\n') + '\n')
        made += 1
    print(lang, 'articole asamblate', made, '| neacoperite', partial, '| scoase', removed, '| manuale păstrate', skipped)

if __name__ == '__main__':
    langs = sys.argv[1:] or sorted(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(L.SEG, '*.txt')))
    for l in langs: run(l)
