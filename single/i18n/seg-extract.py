#!/usr/bin/env python3
"""Pregătește sursele de traducere pentru articole (titluri, rezumate, segmente) în single/i18n/src/:
  titles_u.json        titlurile românești unice (adăugare la sfârșit; indicii existenți nu se schimbă)
  summaries_u.json     rezumatele românești unice (idem)
  seg/segments.json    scheletele unice ale blocurilor de text (idem); ID = poziția în listă
  seg/order.json       ordinea de prioritate a articolelor (cele mai ieftine primele: cost = caractere unice încă netraduse)
Folosire:
  python3 single/i18n/seg-extract.py                 actualizează fișierele de mai sus
  python3 single/i18n/seg-extract.py --show p1       afișează titlurile și rezumatele noi (pentru traducător): «index|text»
  python3 single/i18n/seg-extract.py --show seg [N]  afișează segmentele primelor N articole din ordine (implicit TARGET) «ID|schelet»
  python3 single/i18n/seg-extract.py --stats         acoperirea pe articole (câte segmente, câte caractere)"""
import sys, re, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
spec = importlib.util.spec_from_file_location('seglib', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'seg-lib.py'))
L = importlib.util.module_from_spec(spec); spec.loader.exec_module(L)

TARGET = 100  # câte articole din ordine se traduc integral în toate limbile
REVISTA = re.compile(r'^Revista STRING \d+$')

def textlen(sk):
    t = L.PH.sub('', sk)
    t = re.sub(r'!?\[([^\]]*)\]\(\s*(?:"([^"]*)")?\)', lambda m: m.group(1) + ' ' + (m.group(2) or ''), t)
    t = re.sub(r'[*_`#>⏎]+', ' ', t)
    return len(re.sub(r'\s+', ' ', t).strip())

posts = L.load_posts()
seg_of = {s: [sk for _, sk, _ in L.post_blocks(p['body'])[1]] for s, p in posts.items()}

def update():
    titles = L.jload(os.path.join(L.SRC, 'titles_u.json'), [])
    for s, p in posts.items():
        t = p['title']
        if t and not REVISTA.match(t) and t not in titles: titles.append(t)
    sums = L.jload(os.path.join(L.SRC, 'summaries_u.json'), [])
    for s, p in posts.items():
        t = p['summary']
        if t and t not in sums: sums.append(t)
    segs = L.jload(os.path.join(L.SEG, 'segments.json'), [])
    idx = {x: i for i, x in enumerate(segs)}
    order = L.jload(os.path.join(L.SEG, 'order.json'), None)
    if order is None:  # prima rulare: ordinea greedy după costul marginal
        cost = {}; done = set(); order = []; rem = set(posts)
        while rem:
            best = min(((sum(textlen(k) for k in set(seg_of[s]) if k not in done), s) for s in sorted(rem)))
            c, s = best; rem.discard(s); done |= set(seg_of[s]); order.append(s)
    else:
        for s in sorted(posts):
            if s not in order: order.append(s)
        order = [s for s in order if s in posts]
    for s in order:
        for k in seg_of[s]:
            if k not in idx: idx[k] = len(segs); segs.append(k)
    L.jsave(os.path.join(L.SRC, 'titles_u.json'), titles)
    L.jsave(os.path.join(L.SRC, 'summaries_u.json'), sums)
    L.jsave(os.path.join(L.SEG, 'segments.json'), segs)
    L.jsave(os.path.join(L.SEG, 'order.json'), order)
    print('titluri', len(titles), '| rezumate', len(sums), '| segmente', len(segs), '| articole în ordine', len(order))

def target_ids(n):
    segs = L.jload(os.path.join(L.SEG, 'segments.json'), []); idx = {x: i for i, x in enumerate(segs)}
    order = L.jload(os.path.join(L.SEG, 'order.json'), [])
    ids = set()
    for s in order[:n]:
        for k in seg_of[s]: ids.add(idx[k])
    return sorted(ids), segs

if __name__ == '__main__':
    a = sys.argv[1:]
    if not a: update()
    elif a[0] == '--stats':
        ids, segs = target_ids(TARGET)
        print('TARGET', TARGET, 'articole →', len(ids), 'segmente,', sum(textlen(segs[i]) for i in ids), 'caractere de tradus pe limbă')
    elif a[0] == '--show' and a[1] == 'p1':
        titles = L.jload(os.path.join(L.SRC, 'titles_u.json'), []); sums = L.jload(os.path.join(L.SRC, 'summaries_u.json'), [])
        lo = int(a[2]) if len(a) > 2 else 0
        print('@titles')
        for i, t in enumerate(titles):
            if i >= lo: print(f'{i}|{t}')
        print('@summaries')
        for i, t in enumerate(sums): print(f'{i}|{t}')
    elif a[0] == '--show' and a[1] == 'seg':
        n = int(a[2]) if len(a) > 2 else TARGET
        ids, segs = target_ids(n)
        for i in ids: print(f'{i}|{segs[i]}')
