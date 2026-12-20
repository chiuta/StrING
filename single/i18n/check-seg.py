#!/usr/bin/env python3
"""Verifică memoria de traducere a articolelor: single/i18n/src/seg/<limbă>.txt («ID|traducere»).
Controale: ID valid și unic, text ne-gol, NFC, aceleași ⟦n⟧ ca în sursă, același număr de ⏎, același marcaj (**, `, ![, ](⟦, <taguri>),
alfabete amestecate (limbile cu scriere ne-latină), rânduri rămase probabil netraduse (prea multe cuvinte identice cu sursa).
Folosire: python3 single/i18n/check-seg.py [limbă …] [--target N]   (implicit: toate limbile cu fișier; acoperirea se raportează față de primele N articole din ordine)"""
import sys, os, re, json, glob, unicodedata, collections
import importlib.util
H = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('seglib', os.path.join(H, 'seg-lib.py'))
L = importlib.util.module_from_spec(spec); spec.loader.exec_module(L)
spec2 = importlib.util.spec_from_file_location('segx', os.path.join(H, 'seg-extract.py'))
X = importlib.util.module_from_spec(spec2); spec2.loader.exec_module(X)

args = [a for a in sys.argv[1:]]
target = X.TARGET
if '--target' in args: i = args.index('--target'); target = int(args[i + 1]); del args[i:i + 2]
segs = L.jload(os.path.join(L.SEG, 'segments.json'), [])
OKSAME = set(L.jload(os.path.join(L.SEG, 'ok-same.json'), []))  # ID-uri care pot rămâne în mare parte identice cu sursa (liste de nume proprii)
ids_t, _ = X.target_ids(target)
NONLAT = ('ru', 'uk', 'bg', 'sr', 'mk', 'el', 'hy', 'yi', 'rue', 'ja', 'ko', 'zh')
def scr(c):
    if not c.isalpha(): return None
    o = ord(c)
    if 0x0400 <= o <= 0x052F: return 'cyr'
    if 0x0370 <= o <= 0x03FF or 0x1F00 <= o <= 0x1FFF: return 'grk'
    if 0x0530 <= o <= 0x058F: return 'arm'
    if 0x0590 <= o <= 0x05FF: return 'heb'
    if o < 0x250 or 0x1E00 <= o <= 0x1EFF: return 'lat'
    return None
def marks(s):
    return (sorted(L.PH.findall(s)), s.count('⏎'), s.count('**'), s.count('`'), s.count('!['), s.count('](⟦'), sorted(L.TAG.findall(s)))
WORD = re.compile(r"[^\W\d_]+", re.U)
bad = 0
langs = args or sorted(os.path.basename(f)[:-4] for f in glob.glob(os.path.join(L.SEG, '*.txt')))
for lang in langs:
    f = os.path.join(L.SEG, lang + '.txt')
    if not os.path.exists(f): print(lang, 'LIPSEȘTE'); bad += 1; continue
    tm = {}; probs = []; nsame = 0
    for n, line in enumerate(open(f, encoding='utf-8').read().splitlines(), 1):
        if not line.strip() or line.startswith('#'): continue
        if '|' not in line: probs.append(f'{n}: fără |'); continue
        i, v = line.split('|', 1)
        try: i = int(i)
        except: probs.append(f'{n}: ID {i!r}'); continue
        if i >= len(segs): probs.append(f'{n}: ID {i} în afara listei'); continue
        if i in tm: probs.append(f'{n}: ID {i} dublat')
        tm[i] = v
    for i, v in tm.items():
        src = segs[i]
        if v == '=': nsame += 1; continue
        if not v.strip(): probs.append(f'ID {i}: gol'); continue
        if unicodedata.normalize('NFC', v) != v: probs.append(f'ID {i}: nu e NFC')
        if v != v.strip(): probs.append(f'ID {i}: spații la capete')
        if marks(v) != marks(src):
            a, b = marks(v), marks(src); names = ['⟦n⟧', '⏎', '**', '`', '![', '](⟦', 'taguri']
            probs.append(f'ID {i}: marcaj diferit (' + ', '.join(nm for nm, x, y in zip(names, a, b) if x != y) + ')')
        if lang in NONLAT:
            seen = set()
            for w in re.split(r"[\s,;:()«»„“”‘’\"'.…→←↗·—/\-–+!?\[\]⟦⟧⏎*`]+", v):
                sc = {scr(c) for c in w} - {None}
                if len(sc) > 1 and w not in seen: seen.add(w); probs.append(f'ID {i}: alfabete amestecate: {w}')
        sw = [w for w in WORD.findall(L.PH.sub('', src)) if len(w) > 2]; tw = [w for w in WORD.findall(L.PH.sub('', v)) if len(w) > 2]
        if len(sw) >= 7 and tw and lang not in ('la',):
            same = sum(1 for w in tw if w in set(sw)) / len(tw)
            if same > 0.6 and i not in OKSAME: probs.append(f'ID {i}: probabil netradus ({same:.0%} cuvinte identice cu sursa)')
    miss = [i for i in ids_t if i not in tm]
    print(f'{lang}: {"OK" if not probs else "PROBLEME"} — {len(tm)} segmente, {nsame} «=», acoperire țintă {len(ids_t) - len(miss)}/{len(ids_t)}')
    for p in probs[:14]: print('   -', p)
    if len(probs) > 14: print(f'   … încă {len(probs) - 14}')
    if miss and len(miss) <= 12: print('   lipsesc ID:', miss)
    elif miss: print(f'   lipsesc {len(miss)} ID (primele: {miss[:10]})')
    bad += bool(probs)
sys.exit(1 if bad else 0)
