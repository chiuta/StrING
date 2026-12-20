#!/usr/bin/env python3
"""Biblioteca comună pentru memoria de traducere (TM) a articolelor: împarte corpul unui articol în blocuri,
abstractizează adresele URL (⟦n⟧), construiește „scheletul” traductibil al fiecărui bloc și îl reface după traducere.

Un bloc traductibil = un titlu (# …), un element de listă (- …, 1. …), o citare (> …) sau un paragraf.
Scheletul = textul blocului fără marcajul de început (## , - , > , indentare), cu:
  · rândurile moi (fără două spații la capăt) unite printr-un spațiu, rândurile cu două spații la capăt → «⏎» (pauză de rând);
  · adresele din ](…), din ![…](…) și adresele goale http(s)://… înlocuite prin ⟦1⟧, ⟦2⟧ … (în ordinea apariției);
  · bulina privată \\uf0b7 (Word) înlocuită prin •.
Blocurile fără cuvinte (doar imagini/adrese) nu sunt traductibile și rămân neschimbate."""
import re, os, json, glob

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')
SEG = os.path.join(SRC, 'seg')
ROOT = os.path.dirname(os.path.dirname(HERE))
POSTS = os.path.join(ROOT, 'content', 'posts')

LI = re.compile(r'^(\s*)([-*]|\d+\.)\s+(.*)$')
LINKRE = re.compile(r'\]\(([^)\s"]+)((?:\s+"[^"]*")?\))')   # ](adresă) sau ](adresă "titlu"), inclusiv la legături imbricate [![](img)](adresă)
BARE = re.compile(r'https?://[^\s()\[\]<>"⟦]+')
PH = re.compile(r'⟦(\d+)⟧')
TAG = re.compile(r'<[^>]+>')


def split_front(s):
    m = re.match(r'---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$', s)
    return (m.group(1), m.group(2)) if m else ('', s)


def front_meta(h):
    d = {}
    for line in h.split('\n'):
        i = line.find(':')
        if i < 0: continue
        k = line[:i].strip(); v = line[i + 1:].strip()
        if k != 'tags': v = re.sub(r'^["\']|["\']$', '', v)
        d[k] = v
    return d


def blocks(lines):
    """Blocuri cu intervalul de rânduri [a, b) din lista originală de rânduri."""
    out = []; i = 0; n = len(lines)
    while i < n:
        l = lines[i]
        if not l.strip(): i += 1; continue
        if l.startswith('```'):
            j = i + 1
            while j < n and not lines[j].startswith('```'): j += 1
            out.append(dict(k='code', a=i, b=min(j + 1, n))); i = j + 1; continue
        if re.match(r'^\s*<audio', l): out.append(dict(k='audio', a=i, b=i + 1)); i += 1; continue
        m = re.match(r'^(#{1,4}\s+)(.*)$', l)
        if m: out.append(dict(k='h', a=i, b=i + 1, pre=m.group(1), lines=[m.group(2)])); i += 1; continue
        if re.match(r'^(-{3,}|\*{3,})$', l.strip()): out.append(dict(k='hr', a=i, b=i + 1)); i += 1; continue
        if l.startswith('>'):
            a = i; buf = []
            while i < n and lines[i].startswith('>'): buf.append(re.sub(r'^>\s?', '', lines[i])); i += 1
            out.append(dict(k='q', a=a, b=i, pre='> ', lines=buf)); continue
        if l.lstrip().startswith('|'):  # tabel (rânduri | … |): se păstrează neschimbat, structura pe rânduri ar fi pierdută la reasamblare
            a = i
            while i < n and lines[i].lstrip().startswith('|'): i += 1
            out.append(dict(k='table', a=a, b=i)); continue
        m = LI.match(l)
        if m: out.append(dict(k='li', a=i, b=i + 1, pre=m.group(1) + m.group(2) + ' ', lines=[m.group(3)])); i += 1; continue
        a = i; buf = []
        while i < n and lines[i].strip() and not re.match(r'^(#{1,4}\s|```|>|\s*([-*]|\d+\.)\s+)', lines[i]): buf.append(lines[i]); i += 1
        ind = re.match(r'^\s*', buf[0]).group(0)
        out.append(dict(k='p', a=a, b=i, pre=ind, lines=[buf[0][len(ind):]] + buf[1:]))
    return out


def skel(text):
    urls = []
    def f(m): urls.append(m.group(1)); return '](⟦%d⟧' % len(urls) + m.group(2)
    t = LINKRE.sub(f, text)
    def g(m): urls.append(m.group(0)); return '⟦%d⟧' % len(urls)
    t = BARE.sub(g, t)
    return t, urls


def has_words(s):
    return bool(re.search(r'[^\W\d_]{2,}', PH.sub('', s)))


def block_text(bl):
    """Textul unit al unui bloc (rânduri moi → spațiu, rânduri cu 2 spații → ⏎)."""
    ls = bl['lines']; parts = []
    for i, l in enumerate(ls):
        parts.append(l.strip() if i == 0 and bl['k'] == 'p' else l.rstrip())
        if i < len(ls) - 1: parts.append('⏎' if l.endswith('  ') else ' ')
    return re.sub(r'[ \t]{2,}', ' ', ''.join(parts).strip().replace('\uf0b7', '•'))


def post_blocks(body):
    """-> (lines, [(bloc, schelet, urluri)]) doar pentru blocurile traductibile."""
    lines = body.replace('\r', '').split('\n')
    res = []
    for bl in blocks(lines):
        if bl['k'] in ('code', 'audio', 'hr', 'table'): continue
        sk, urls = skel(block_text(bl))
        if not has_words(sk): continue
        res.append((bl, sk, urls))
    return lines, res


def rebuild(body, tr_for):
    """Reface corpul articolului: tr_for(schelet) -> text tradus (cu ⟦n⟧ și ⏎) sau None. Dacă vreun bloc traductibil
    nu are traducere întoarce None. Blocurile ne-traductibile rămân neschimbate."""
    lines, res = post_blocks(body)
    out = list(lines); edits = []
    for bl, sk, urls in res:
        t = tr_for(sk)
        if t is None: return None
        if t == '=': t = sk
        def back(m, urls=urls):
            i = int(m.group(1)) - 1
            return urls[i] if 0 <= i < len(urls) else m.group(0)
        txt = PH.sub(back, t)
        parts = [x.strip() for x in txt.split('⏎')]
        pre = bl.get('pre', '')
        if bl['k'] == 'q': new = ['> ' + x for x in parts]
        elif bl['k'] == 'p': new = [pre + x + ('  ' if i < len(parts) - 1 else '') for i, x in enumerate(parts)]
        else: new = [pre + parts[0]] if len(parts) == 1 else [pre + x + ('  ' if i < len(parts) - 1 else '') for i, x in enumerate(parts)]
        edits.append((bl['a'], bl['b'], new))
    for a, b, new in sorted(edits, reverse=True): out[a:b] = new
    return '\n'.join(out)


def load_posts():
    posts = {}
    for f in sorted(glob.glob(os.path.join(POSTS, '*.md'))):
        h, b = split_front(open(f, encoding='utf-8').read())
        m = front_meta(h)
        posts[os.path.basename(f)[:-3]] = dict(meta=m, body=b, title=m.get('title', ''), summary=m.get('summary', ''))
    return posts


def jload(p, default=None):
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else default


def jsave(p, o):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, separators=(',', ':'))
    open(p, 'a', encoding='utf-8').write('\n')
