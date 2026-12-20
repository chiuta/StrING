#!/usr/bin/env python3
"""Generează single/town/authors.js: autorii din conținut (legăturile /author/<cheie>/ din articole) cu articolele lor, cartierul de origine
și «avatarul fantastic» (specia, epitetul și înfățișarea) cu care apar în simularea Centrul StrING 3D.
Fotografiile autorilor NU se folosesc în simulare: autorii apar ca personaje fantastice, ale căror trăsături vin din tema lucrărilor lor.
Folosire: python3 single/town/make-authors.py"""
import glob, json, os, re, collections
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
# cartier -> etichete (la fel ca DEF din city.js)
DIST = {'carti': ['carti', 'volume', 'antologie', 'printre-inteligente'], 'reviste': ['reviste', 'revista-string'], 'proza': ['proza', 'poezie', 'fantastic', 'sf', 'science-fiction', 'sci-fi', 'fantasy', 'texte'],
        'ecoul': ['ecoul-stringurilor'], 'stiinta': ['infinit', 'stiinta', 'eseuri', 'dincolo-de-orizont', 'teoria-coardelor'], 'arte': ['arte', 'pictura', 'arte-vizuale'],
        'media': ['media', 'video', 'film'], 'istoric': ['istoric', 'generatia-string', 'generatia-urmatoare', 'membrii', 'membrii-fondatori', 'cenaclul-string'],
        'muzica': ['muzica', 'audio'], 'atlantykron': ['atlantykron']}
# înfățișare: h=înălțime (m), legs, torso, head, hat, wings, held, halo, tail, cape, arms, aura, fx, pal(skin,cloth,trim,glow,hair)
L = lambda **k: k
LOOK = {
 'alexio':   ('Țesătorul de Stringuri', 'țese corzile dintre dimensiuni; un halou de inele și o liră de coarde vii îl urmează', 'carti',
              L(h=2.0, legs='robe', torso='tunic', head='hood', hat=None, held='lyre', halo=3, cape=True, aura='stars', pal=dict(skin='#e9c9a8', cloth='#15151f', trim='#ff1a1a', glow='#ffffff', hair='#1a1a1a'))),
 'eugenc':   ('Cartograful Minților', 'desenează hărți ale pluralului de minți; o carte-atlas plutește lângă el', 'stiinta',
              L(h=1.85, legs='robe', torso='tunic', head='hood', hat='wide', held='book', halo=1, cape=True, aura='runes', pal=dict(skin='#e2bf9a', cloth='#23407a', trim='#ffd36b', glow='#9fd8ff', hair='#d8d8e0'))),
 'mihaela':  ('Regina Fenomenelor', 'păsară-foc a fenomenelor neobișnuite; creativitatea îi arde în aripi', 'stiinta',
              L(h=1.8, legs='robe', torso='tunic', head='round', hat='crown', wings='flame', held=None, halo=1, aura='embers', pal=dict(skin='#f0cfae', cloth='#8a1d2c', trim='#ffb547', glow='#ff7a2a', hair='#e86a2a'))),
 'kety':     ('Doamna Verdelui', 'driadă: părul de frunze, rochia de viță, florile care îi înconjoară pașii', 'stiinta',
              L(h=1.8, legs='robe', torso='tunic', head='round', hat='leaf', held='rose', aura='leaves', pal=dict(skin='#d7e3b4', cloth='#2f6b3a', trim='#f4a6c8', glow='#9dff9a', hair='#3f8a3a'))),
 'mishyuno': ('Sinteticul', 'androidul care explorează universul prin inteligența artificială', 'carti',
              L(h=1.9, legs='biped', torso='metal', head='visor', hat=None, held=None, arms=2, aura='dots', fx='glitch', pal=dict(skin='#aab4c8', cloth='#39445c', trim='#5ad7ff', glow='#38d9ff'))),
 'liviu':    ('Cavalerul Trandafirului', 'adună foamea lumii într-un trandafir; poartă o pelerină purpurie', 'proza',
              L(h=1.9, legs='biped', torso='armor', head='helm', hat='plume', held='rose', cape=True, pal=dict(skin='#e0b896', cloth='#6a1230', trim='#ff6a88', glow='#ff4d6d'))),
 'amalia':   ('Ființa Elicoidală', 'devenirea umană, scrisă într-o dublă spirală care se rotește în jurul ei', 'stiinta',
              L(h=1.8, legs='robe', torso='tunic', head='round', hat=None, held=None, halo=0, aura='dna', pal=dict(skin='#f1d6c0', cloth='#e8eefc', trim='#7ad7ff', glow='#b6ff9a', hair='#2c2540'))),
 'pierry':   ('Spiritul Apelor', 'naiadă cu coadă de pește, urmată de bulbucii lumii acvatice', 'stiinta',
              L(h=1.8, legs='tail', torso='tunic', head='round', hat=None, held=None, halo=0, aura='bubbles', pal=dict(skin='#bfe6e8', cloth='#1f8aa8', trim='#7fffe0', glow='#5ae0ff', hair='#2a6aa8'))),
 'adrianu':  ('Gnomul de Cristal', 'locuitorul lumii subterane; cristale vii îi cresc pe spate', 'stiinta',
              L(h=1.35, w=1.25, legs='stub', torso='crystal', head='round', hat='cone', held='lantern', aura='sparks', pal=dict(skin='#c9a98a', cloth='#4a3d63', trim='#c8a2ff', glow='#c084fc', hair='#8a8a99'))),
 'elena':    ('Poeta Pământului', 'zâna mușchiului, cu un nimb de flori de câmp și poezia lui Eminescu în buzunar', 'stiinta',
              L(h=1.75, legs='robe', torso='tunic', head='round', hat='antlers', held='book', aura='leaves', pal=dict(skin='#e6c9a4', cloth='#6b5a36', trim='#c8e06a', glow='#d6ff7a', hair='#5a3a22'))),
 'aa2':      ('Străvechiul', 'ființă veche, cu craniu alungit, trei ochi și robă cu glife; vorbește despre zeii extratereștri', 'despre',
              L(h=2.4, w=.85, legs='robe', torso='tunic', head='three-eyed', hat=None, held='artifact', halo=1, aura='runes', pal=dict(skin='#a9c9b8', cloth='#2b2f46', trim='#ffd36b', glow='#7affc8'))),
 'ddf':      ('Copacul Rădăcinilor', 'arbore bătrân care își caută rădăcinile; ramurile îi sunt brațe', 'stiinta',
              L(h=2.3, w=1.2, legs='stub', torso='bark', head='round', hat='leaf', held=None, aura='leaves', pal=dict(skin='#8a6a46', cloth='#5a4028', trim='#6bbf59', glow='#9dff9a', hair='#3f8a3a'))),
 'cipchisega': ('Navigatorul Stelelor', 'trup translucid cu stele pe orbite; explorează spațiul', 'stiinta',
              L(h=1.95, legs='hover', torso='tunic', head='visor', hat=None, held='orb', halo=2, aura='stars', translucent=True, pal=dict(skin='#9ec5ff', cloth='#3b52c8', trim='#cfe0ff', glow='#8fb4ff'))),
 'ariadna':  ('Oracolul Mitului', 'poartă o mască de aur și un văl lung; aripi de aur citesc mitologia', 'stiinta',
              L(h=1.85, legs='robe', torso='tunic', head='mask', hat='crown', wings='feather', halo=1, aura='runes', pal=dict(skin='#f4dfc0', cloth='#e8dcc0', trim='#f2b84b', glow='#ffd36b'))),
 'florin':   ('Fractalul Viu', 'trup alcătuit din romburi care se rotesc; dincolo de complexitate', 'stiinta',
              L(h=1.9, legs='hover', torso='diamond', head='diamond', aura='dots', pal=dict(skin='#c9b6ff', cloth='#6a4ad8', trim='#ff7ad9', glow='#b08cff'))),
 'ovidiub':  ('Cavalerul lui Moreaugarin', 'armură grea, penaj și sabie; pornește în cruciadă', 'proza',
              L(h=2.0, w=1.15, legs='biped', torso='armor', head='helm', hat='plume', held='sword', cape=True, pal=dict(skin='#d8b08c', cloth='#59627a', trim='#e8c75c', glow='#ffd9a0'))),
 'costi':    ('Paznicul Farului', 'impermeabil galben și un felinar al cărui fascicul străbate marea de la capătul lumii', 'proza',
              L(h=1.8, legs='biped', torso='tunic', head='round', hat='wide', held='lantern', aura='sparks', pal=dict(skin='#d9b08a', cloth='#d9a21f', trim='#ffe08a', glow='#fff2c0', hair='#c9c9c9'))),
 'aurel':    ('Mânia Zeilor', 'cuceritor cu coif de aur și un disc solar; aleargă după El Dorado', 'proza',
              L(h=2.0, legs='biped', torso='armor', head='helm', hat='crown', held='sword', cape=True, aura='embers', pal=dict(skin='#d9ab82', cloth='#8a5a1e', trim='#ffd24a', glow='#ffb547'))),
 'cristian': ('Anomalia', 'robot cu piese nepotrivite; imaginea lui tremură ca o eroare', 'proza',
              L(h=1.8, legs='biped', torso='metal', head='visor', fx='glitch', aura='dots', pal=dict(skin='#9aa3b5', cloth='#4a5163', trim='#ff6a88', glow='#ff4d6d'))),
 'cotizo':   ('Arheologul Artefactului', 'explorator cu pălărie lată; un artefact străin îi plutește în mână', 'proza',
              L(h=1.8, legs='biped', torso='tunic', head='round', hat='wide', held='artifact', aura='runes', pal=dict(skin='#d6aa84', cloth='#6b5a3a', trim='#e8c75c', glow='#7affc8'))),
 'jeanlorin': ('Ispititorul', 'o umbră cu glugă și un felinar roșu pe calea ispitei', 'proza',
              L(h=1.9, legs='hover', torso='tunic', head='hood', held='lantern', fx='shadow', aura='embers', pal=dict(skin='#3a2a3a', cloth='#2a1230', trim='#ff4d6d', glow='#ff2a55'))),
 'mihail':   ('Cântărețul Libelungilor', 'bard cu aripi de libelulă; cântă cu o lăută de lumină', 'proza',
              L(h=1.75, legs='robe', torso='tunic', head='round', hat='plume', wings='insect', held='lyre', aura='sparks', pal=dict(skin='#ecd0b0', cloth='#2c8a7a', trim='#c8ffe0', glow='#7affd6'))),
 'eleodor':  ('Stăpânul Animalelor', 'jumătate om, jumătate vulpe: urechi, coadă și coarne de cerb', 'stiinta',
              L(h=1.85, legs='biped', torso='tunic', head='ears', hat='antlers', tail='fox', aura='leaves', pal=dict(skin='#e0a066', cloth='#6a4a2a', trim='#f4c27a', glow='#ffd49a', hair='#c8702a'))),
 'cristina': ('Țesătoarea de Vise', 'fustă de nori, coroană de semilună și vise care plutesc în jurul ei', 'stiinta',
              L(h=1.8, legs='hover', torso='cloud', head='round', hat='moon', halo=0, aura='stars', pal=dict(skin='#f3e2d6', cloth='#cfd8ff', trim='#f4e08a', glow='#b6c4ff', hair='#5a4a8a'))),
 'simona':   ('Cuceritoarea Infinitului', 'un inel ∞ îi plutește deasupra capului', 'stiinta',
              L(h=1.75, legs='biped', torso='tunic', head='round', hat=None, halo=0, aura='infinity', pal=dict(skin='#eed2b6', cloth='#c8431f', trim='#ffd36b', glow='#ffe08a', hair='#3a2418'))),
 'daria':    ('Unda-Particulă', 'trupul ei e și undă, și particulă: puncte orbitează într-o sinusoidă', 'stiinta',
              L(h=1.8, legs='hover', torso='water', head='round', aura='dots', translucent=True, pal=dict(skin='#bde6ff', cloth='#4fa8ff', trim='#e8f6ff', glow='#7ad7ff'))),
 'sasha':    ('Păstrătorul Timpului', 'un ceas cu nisip în loc de piept; un cadran de ceas ca halou', 'stiinta',
              L(h=1.85, legs='biped', torso='hourglass', head='round', hat=None, halo=1, aura='clock', pal=dict(skin='#e8c8a8', cloth='#7a5a2a', trim='#ffd36b', glow='#ffe9a8'))),
 'patricia': ('Alchimista Hermetică', 'caduceu, balon cu elixir și semne hermetice', 'stiinta',
              L(h=1.8, legs='robe', torso='tunic', head='hood', held='caduceus', cape=True, aura='runes', pal=dict(skin='#e8d0b8', cloth='#5a2a6a', trim='#ffd36b', glow='#e0a2ff'))),
 'valentin': ('Umbra Imensă', 'un concept intimidant: siluetă înaltă, cu ochii aprinși', 'stiinta',
              L(h=3.0, w=1.1, legs='robe', torso='tunic', head='hood', fx='shadow', aura='embers', pal=dict(skin='#14141c', cloth='#0b0b12', trim='#5a5a7a', glow='#8fb4ff'))),
 'bogdan':   ('Jucătorul cu Infinitul', 'măscărici care jonglează cu bile pe orbite în formă de 8', 'stiinta',
              L(h=1.7, legs='biped', torso='tunic', head='round', hat='plume', aura='infinity', pal=dict(skin='#f0d0b0', cloth='#8a2a8a', trim='#4cd7c4', glow='#ffd36b'))),
 'mihai':    ('Rombul', 'un cristal romboidal; nimic întâmplător, nimic finit', 'stiinta',
              L(h=1.9, legs='hover', torso='diamond', head='diamond', aura='sparks', pal=dict(skin='#aef0ff', cloth='#2ab8e0', trim='#ffffff', glow='#7aeaff'))),
 'ovidiu':   ('Cutremurarea', 'gigant de piatră cu crăpături de lavă', 'proza',
              L(h=2.6, w=1.4, legs='stub', torso='crystal', head='round', aura='embers', pal=dict(skin='#7a6a5a', cloth='#4a4038', trim='#ff7a2a', glow='#ff5a1a'))),
 'anamaria': ('Crainica', 'vestește începutul cu o trâmbiță și un sul', 'proza',
              L(h=1.8, legs='robe', torso='tunic', head='round', hat='plume', held='trumpet', cape=True, pal=dict(skin='#efd2b6', cloth='#2a6a8a', trim='#ffd36b', glow='#ffe9a8'))),
 'teodora':  ('Doamna Miezului de Noapte', 'umbră cu aripi de liliac și un cadran care bate miezul nopții', 'proza',
              L(h=1.9, legs='hover', torso='tunic', head='hood', wings='bat', fx='shadow', aura='clock', pal=dict(skin='#30203a', cloth='#150c20', trim='#c084fc', glow='#c084fc'))),
 'allex':    ('Cel din Oglindă', 'trup de oglindă, cu un geamăn plutitor care îl privește', 'proza',
              L(h=1.85, legs='biped', torso='metal', head='mask', fx='mirror', aura='sparks', pal=dict(skin='#e0e8f0', cloth='#b8c6dc', trim='#ffffff', glow='#d8f0ff'))),
 'alexandra': ('Făptura Nopții', 'locuitoarea peșterii, cu urechi mari și ochi luminoși', 'proza',
              L(h=1.6, legs='stub', torso='tunic', head='ears', wings='bat', aura='sparks', pal=dict(skin='#8a7a9a', cloth='#2a2038', trim='#ffd36b', glow='#ffe066', hair='#3a2a4a'))),
 'adrian':   ('Magul Prafului de Stele', 'mantie înstelată; praf de stele curge în urma lui', 'proza',
              L(h=1.9, legs='robe', torso='tunic', head='hood', hat='cone', held='staff', cape=True, aura='stars', pal=dict(skin='#e6c9a8', cloth='#1c2a6a', trim='#ffd36b', glow='#fff2c0', hair='#d8d8e0'))),
 'croco':    ('Crainicul Sunetului', 'muzician cu difuzoare plutitoare și căști luminoase', 'media',
              L(h=1.8, legs='biped', torso='tunic', head='round', hat='gears', held='orb', aura='dots', pal=dict(skin='#e8c8a8', cloth='#1f3a7a', trim='#5b8cff', glow='#7aa8ff'))),
 'costin':   ('Integratorul', 'înțelept cibernetic: un inel de roți dințate se rotește în jurul lui', 'despre',
              L(h=1.85, legs='biped', torso='metal', head='round', hat='gears', halo=1, held='orb', aura='dots', pal=dict(skin='#e0c0a0', cloth='#44546a', trim='#ffb547', glow='#ffd36b'))),
 'claudiu':  ('Limbajul Apei', 'spirit de apă transparent, care vorbește în valuri', 'proza',
              L(h=1.9, legs='hover', torso='water', head='round', aura='bubbles', translucent=True, pal=dict(skin='#9fe0ff', cloth='#3a9ae0', trim='#d8f6ff', glow='#66d8ff'))),
 'robert':   ('Turnurile Gemene', 'golem cu două capete, turnuri gemene pe umeri', 'proza',
              L(h=2.3, w=1.3, legs='stub', torso='armor', head='twin', aura='sparks', pal=dict(skin='#8a96a8', cloth='#586178', trim='#7ad7ff', glow='#9fd8ff'))),
}
TAGMAP = {t: d for d, ts in DIST.items() for t in ts}
GRUPURI = {'pierry'}  # nu sunt persoane: numele rămâne întreg


def short(name):
    """La persoane: doar prenumele (toate prenumele) + inițiala numelui de familie, de ex. «Alexandru-Ionuț C.»."""
    t = name.split()
    if len(t) < 2 or name.startswith('Grupul '):
        return name
    return ' '.join(t[:-1]) + ' ' + t[-1][0] + '.'


def slugify(s): return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
def main():
    auth = collections.OrderedDict()
    for f in sorted(glob.glob(os.path.join(ROOT, 'content/posts/*.md'))):
        t = open(f, encoding='utf-8').read(); parts = t.split('---\n', 2)
        if len(parts) < 3: continue
        fm, body = parts[1], parts[2]; slug = os.path.basename(f)[:-3]
        dr = re.search(r'^draft:\s*true', fm, re.M)
        if dr: continue
        tg = re.search(r'^tags:\s*(.*)$', fm, re.M); tags = [slugify(x) for x in (tg.group(1).split(',') if tg else [])]
        for m in re.finditer(r'\[([^\]]+)\]\(https://centrulstring\.(?:com|ro)/author/([^/)\s]+)/?\s*"[^"]*"\)', body):
            name, key = m.groups()
            if name == 'View all posts': continue
            a = auth.setdefault(key, dict(k=key, n=name, p=[], dc=collections.Counter()))
            a['n'] = name
            if slug not in a['p']:
                a['p'].append(slug)
                for x in tags:
                    if x in TAGMAP: a['dc'][TAGMAP[x]] += 1
    out = []
    for key, a in sorted(auth.items(), key=lambda kv: -len(kv[1]['p'])):
        if key not in LOOK: print('LIPSEȘTE înfățișarea pentru', key, a['n']); continue
        ep, desc, home, look = LOOK[key]
        # cartierul de origine: cel din tabel, cu excepția autorilor cu multe articole (cartierul etichetelor dominante)
        hm = home
        out.append(dict(k=key, n=short(a['n']), e=ep, d=desc, h=hm, dc=[d for d, _ in a['dc'].most_common(3)], c=len(a['p']), p=a['p'][:60], l=look))
    missing = [k for k in LOOK if k not in auth]
    if missing: print('în tabel dar fără articole:', missing)
    # authors.js face parte din pachetul 3D (concatenat în același scope); fără fotografii: doar date despre avatarele fantastice
    js = '/* ===== Autorii StrING ca personaje fantastice (generat de make-authors.py; nu edita) ===== */\nconst AUTHORS = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'single/town/authors.js'), 'w', encoding='utf-8').write(js)
    print(len(out), 'autori →', len(js.encode('utf-8')) // 1024, 'KB (authors.js)')
main()
