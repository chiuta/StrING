#!/usr/bin/env python3
"""Verifică single/i18n/src/<limbă>.txt: indici complet, substituenți {0}/{1} identici cu sursa românească, chei @meta, nume = langs.json.
Folosire: python3 single/i18n/check-src.py [limbă …]"""
import json, re, sys, os, glob
H = os.path.dirname(os.path.abspath(__file__)); S = os.path.join(H, 'src')
terms = json.load(open(os.path.join(S, 'terms.json'), encoding='utf-8'))
titles = json.load(open(os.path.join(S, 'titles_u.json'), encoding='utf-8'))
sums = json.load(open(os.path.join(S, 'summaries_u.json'), encoding='utf-8'))
langs = {x['c']: x for x in json.load(open(os.path.join(H, '..', 'langs.json'), encoding='utf-8'))}
SAME = {35, 36, 74}  # nume proprii: nu se traduc
META = ['name','tagline','description','footer.despre','footer.facebook','footer.contact','stub.open','stub.foot','stub.noscript','stub.pages','stub.nf','stub.nfp','stub.back','stub.cardfoot','stub.locale','stub.loc','stub.rss','stub.date','md.ext','md.play','md.playAria']
ph = lambda s: sorted(re.findall(r'\{\d\}', s))
bad = 0
want = sys.argv[1:] or [c for c in langs if c != 'ro']
for l in want:
    f = os.path.join(S, l + '.txt')
    if not os.path.exists(f): print(l, 'LIPSEȘTE'); bad += 1; continue
    sec = None; meta = {}; tr = {}; ti = {}; sm = {}; probs = []
    for fx in [f] + ([os.path.join(S, 'x', l + '.txt')] if os.path.exists(os.path.join(S, 'x', l + '.txt')) else []):
        sec = None
        for n, line in enumerate(open(fx, encoding='utf-8').read().splitlines(), 1):
            if line.startswith('@'): sec = line[1:]; continue
            if not line.strip(): continue
            if sec == 'meta':
                if '=' not in line: probs.append(f'{n}: meta fără =')
                else: k, v = line.split('=', 1); meta[k] = v
            else:
                if '|' not in line: probs.append(f'{n}: fără |'); continue
                i, v = line.split('|', 1)
                try: i = int(i)
                except: probs.append(f'{n}: index {i}'); continue
                {'terms': tr, 'titles': ti, 'summaries': sm}[sec][i] = v
    for k in META:
        if k not in meta and not (l in ('en', 'fr') and k.startswith('md.')): probs.append('meta lipsă: ' + k)
    if l in langs and meta.get('name') != langs[l]['n']: probs.append(f"name={meta.get('name')} != {langs[l]['n']}")
    if l in ('en', 'fr'):
        pass
    else:
        miss = [i for i in range(len(terms)) if i not in tr and i not in SAME]
        if miss: probs.append('termeni lipsă (%d): %s' % (len(miss), miss[:30]))
    for i, v in tr.items():
        if i >= len(terms): probs.append(f'term {i} în afara listei'); continue
        if ph(v) != ph(terms[i]): probs.append(f'term {i}: substituenți {ph(v)} != {ph(terms[i])}')
        if not v.strip(): probs.append(f'term {i} gol')
    missT = [i for i in range(len(titles)) if i not in ti]
    if missT: probs.append('titluri lipsă (%d): %s' % (len(missT), missT[:30]))
    for i, v in ti.items():
        if i >= len(titles): probs.append(f'titlu {i} în afara listei')
        elif not v.strip(): probs.append(f'titlu {i} gol')
    missS = [i for i in range(len(sums)) if i not in sm]
    if missS: probs.append('rezumate lipsă (%d): %s' % (len(missS), missS[:30]))
    for i, v in sm.items():
        if i >= len(sums): probs.append(f'rezumat {i} în afara listei')
        elif not v.strip(): probs.append(f'rezumat {i} gol')
        elif len(v) > 400: probs.append(f'rezumat {i} prea lung ({len(v)})')
    # cuvinte cu litere din două alfabete (ex. chirilice + latine) = scăpări de scris
    if l in ('ru','uk','bg','sr','mk','el','hy','yi','rue'):
        def scr(c):
            if not c.isalpha(): return None
            o = ord(c)
            if 0x0400 <= o <= 0x052F: return 'cyr'
            if 0x0370 <= o <= 0x03FF or 0x1F00 <= o <= 0x1FFF: return 'grk'
            if 0x0530 <= o <= 0x058F: return 'arm'
            if 0x0590 <= o <= 0x05FF: return 'heb'
            if c.isalpha() and o < 0x250: return 'lat'
            if 0x1E00 <= o <= 0x1EFF: return 'lat'
            return None
        allv = list(meta.values()) + list(tr.values()) + list(ti.values()) + list(sm.values())
        seen = set()
        for v in allv:
            for w in re.split(r"[\s,;:()«»„“”‘’\"'.…→←↗·—/\-–+]+", v):
                sc = {scr(c) for c in w} - {None}
                if len(sc) > 1 and w not in seen:
                    seen.add(w); probs.append('alfabete amestecate: ' + w)
    print(l, 'OK' if not probs else 'PROBLEME', len(tr), 'termeni', len(ti), 'titluri', len(sm), 'rezumate')
    for p in probs[:12]: print('   -', p)
    bad += bool(probs)
sys.exit(1 if bad else 0)
