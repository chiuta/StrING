# string.fediverse.ro — Centrul StrING

Site static al **Centrului pentru Științe, Prospectivă, Creativitate și Ficțiune (CSPCF / StrING)**, care reunește conținutul fostelor `centrulstring.ro` și `centrulstring.com` (oglinzi ale aceluiași site) și, în curând, pe cel al paginilor și grupurilor de Facebook ale Centrului. Fără cookie-uri, fără urmărire, găzduit pe GitHub Pages. Generator propriu, fără dependențe; necesită **Node.js 24 sau mai nou**. Modelul este `cititin.fediverse.ro` (repo `chiuta/cititin`).

## Structură de conținut

- `content/posts/*.md` — toate materialele. Etichetele urmează meniul vechi: **Știri**, **Eveniment**, **Literatura** (Cărți, Reviste, Texte, Proză), **Știință**, **Arte**, **Media**, **Clubul Astrelor**, **Despre**. Etichetele *Volume* marchează cărțile-rădăcină (apar pe prima pagină).
- Doar materialele din **Știri** afișează o dată; restul sunt pagini permanente.
- `content/pages/*.md` — pagini fixe (Despre, Facebook, Contact).
- `content/media/` — imaginile (max. 1600 px); `content/media-map.json` leagă fiecare imagine de originalul de pe centrulstring.ro, folosit la rezoluție maximă.
- PDF-urile cărților și revistelor rămân pe `centrulstring.ro` (≈ 680 MB, prea mari pentru depozit).

## Limbi (30)

Sursa este româna (`ro`). Traduse: `en fr it es pt de hu uk ru bg sr mk pl cs sk hr sq el hy tr crh rmy rue yi eo la ja ko zh` (lista și ordinea sunt în `single/langs.json`).

- Se traduc interfața, meniurile, etichetele, titlurile cunoscute și textele din antet, subsol, paginile-ghid și RSS. Corpurile a **100 de articole** sunt traduse în fiecare dintre cele 29 de limbi (`content/i18n/<limbă>/posts/<slug>.md`, asamblate de `python3 single/i18n/seg-assemble.py` din segmentele `single/i18n/src/seg/<limbă>.txt`, câte o linie `ID|traducere`; `python3 single/i18n/check-seg.py <limbă>` le verifică). Pentru celelalte **134** corpul rămâne în română și e marcat `lang="ro"`; pe pagină, butonul de traducere folosește API-ul *Translator* al browserului (local, pe dispozitiv; nu se trimite nimic pe internet). Un articol primește pagină-ghid proprie într-o limbă doar dacă există `content/i18n/<limbă>/posts/<slug>.md` (sau `pages/`).
- Traducerile sunt în `single/i18n/src/<limbă>.txt` (secțiunile `@meta`, `@terms`, `@titles`; linii `index|text`, indicii trimit la `terms.json` și `titles_u.json`). `python3 single/i18n/check-src.py` verifică completitudinea, substituenții `{0}` și alfabetele amestecate; `python3 single/make-i18n-string.py` generează `single/i18n/<limbă>.json`. Textele adăugate după prima serie (titlurile și rezumatele 103–212 / 0–172 și textele simulării 3D, indicii 257–458 din `terms.json`) sunt în `single/i18n/src/x/<limbă>.txt` (secțiunile `@titles`, `@summaries`, `@terms`); un text lipsă ajunge în engleză, niciodată gol.
- Selectorul de limbă: buton cu glob în antet, panou pe desktop, foaie de jos pe telefon, rând în meniul mobil, listă în subsol. Nu există redirecționare automată, doar o bandă discretă „Vezi site-ul în limba ta”; alegerea se ține în `localStorage` (`string-lang`).
- Pagina «Calitate și securitate» are textele în `single/i18n/quality.json` (câte un bloc pe limbă: `ui`, `footer`, `titles`); `python3 single/i18n/check-quality.py` verifică blocurile (chei complete, NFC, fără litere amestecate între alfabete, alfabetul potrivit limbii, termeni tehnici păstrați, nimic rămas netradus față de engleză sau română, nici măcar fără diacritice). Ce lipsește dintr-un bloc se completează din cel englez.
- Paginile «Despre», «Contact» și «Facebook» sunt traduse integral, în toate cele 29 de limbi, în `content/i18n/<limbă>/pages/{despre,contact,facebook}.md` (front matter `title` și `summary`, apoi corpul Markdown). `python3 single/i18n/check-pages.py` le compară cu originalele românești: aceeași structură (titluri, liste, aceleași adrese), același titlu ca în meniuri, NFC, fără litere amestecate între alfabete. Pentru o pagină tradusă, pagina-ghid din `dist/<limbă>/pagina/<slug>/` primește `hreflang`, descriere proprie (`summary`) și intrare în sitemap.
- Idișul (`yi`) este singura limbă scrisă de la dreapta la stânga (`dir="rtl"`).
- **De revăzut de vorbitori nativi:** `crh`, `rmy`, `rue`, `yi`, `hy`.

## Corpurile articolelor, încărcate la cerere

Fișierele `index*.html` din rădăcină (`npm run build:single`) rămân **autonome**: ~5,8 MB fiecare, cu toate articolele înăuntru, pentru a fi deschise direct de pe disc, fără server. Site-ul publicat (`npm run build`, adică `--site dist`) are pagini mici, ~0,8 MB per limbă (de la ~4,6 MB), pentru că textul articolelor nu mai e în pagină:

- `dist/corp/<slug>.json` — corpul HTML al articolului (un șir JSON). Există **o singură copie**, comună tuturor limbilor, câtă vreme articolul e în română; `dist/corp/<limbă>/<slug>.json` apare doar pentru articolele cu traducere proprie (`content/i18n/<limbă>/posts/`).
- `dist/cautare/ro.json` (și `cautare/<limbă>.json`, doar când există articole traduse) — textul complet pentru căutare, `{slug: text}`. Se descarcă la prima apăsare în câmpul de căutare; până atunci căutarea merge pe titlu, rezumat și etichete, iar rezultatele se reiau automat când sosește indexul.
- Pagina articolului apare imediat (titlu, cuprins, imagine, metadate); textul se aduce la deschidere, iar la trecerea cu mouse-ul sau cu tasta Tab peste un link spre articol se aduce dinainte. Dacă încărcarea eșuează, apare un mesaj cu butonul «Încearcă din nou» și adresa originală. Un salt din cuprins făcut cât timp textul se încarcă se execută după sosirea lui.
- Șirurile dependente de limbă din corpuri (eticheta linkurilor externe, butonul de redare audio) sunt scrise în fișier ca `{{ext}}`, `{{play}}`, `{{playAria}}` și înlocuite în browser din `cfg.md`. Construcția verifică, pentru fiecare articol, că redarea cu marcaje, după înlocuire, e identică cu cea directă.
- `robots.txt` interzice indexarea lui `/corp/` și `/cautare/` (sunt fragmente, nu pagini); paginile-ghid rămân indexabile. Politica CSP nu s-a schimbat (`connect-src 'self'` exista deja).
- `scripts/verify-security.mjs` verifică și aceste fișiere, fiindcă ajung în pagină prin `innerHTML`: în corpuri sunt permise doar etichetele pe care le poate produce `md()`, fără handlere inline sau URL-uri `javascript:`, iar linkurile externe trebuie să aibă `rel=noopener`; în plus, fiecare corp și fiecare index cerut de o pagină trebuie să existe. Dacă ceva nu se potrivește, publicarea se oprește.
- Textele noi de interfață (indicii 254–256 din `terms.json`: „Se încarcă textul articolului…”, mesajul de eroare și „Încearcă din nou”) sunt traduse în toate cele 29 de limbi.

## Centrul StrING 3D

Simulare imersivă, în meniu ca «Centrul StrING 3D» și ca ultima intrare din dialogul „Aspect și lizibilitate” (lista temelor). Rute: `#/3d`, `#/3d/<cartier>`, `#/3d/dim/<N>`. Pornește de la sigla StrING, care se desface în particule și devine piramida 3D, în culorile siglei oficiale, cu **planul cunoașterii** la 1/3 de bază (2/3 de vârf) și cu trecere prin 4D, 5D și 6D.

- **Motor WebGL2 propriu, fără biblioteci** (`single/town/*.js`, concatenate la construire, în ordinea din `TOWN_FILES` din `scripts/build-single.mjs`): `engine.js` (geometrie, neon, particule, cer, post-procesare), `city.js` (teren, drumuri, lac, piramida), `districts1.js` / `districts2.js` (cartierele), `hyper.js` (piramida n-dimensională), `interiors.js` (interioarele), `authors.js` + `avatars.js` (personajele), `chapters-data.js` + `chapters.js` (lumile-dimensiune), `app.js` (interfața, camera, tur, hartă, sunet), `town.css`. Pe site se încarcă la cerere din `assets/town/town.js`; în `index*.html` autonom e inclus în pagină și pornește doar când se deschide simularea. Fără WebGL2 rămâne lista cartierelor.
- **Cartierele** (Cărți, Reviste, Proză, Ecoul Stringurilor, Știință, Arte, Media, Evenimente, Astro, Istoric, Știri, Facebook, Muzică, Atlantykron, Despre) se pot explora, iar clădirile au interior. Piramida are două niveluri: la parter arhiva site-ului, la planul cunoașterii tot ce vine de pe Facebook. Pe pereți sunt coperți și imagini relevante; **nu** se folosesc portrete ale persoanelor și **nu** există coduri QR.
- **Autorii** apar ca personaje fantastice (avatare procedurale, generate de `make-authors.py`), cu prenumele și inițiala numelui de familie (de pildă «Alexandru-Ionuț C.»); grupurile își păstrează numele. Nu se afișează fotografii.
- **Dimensiunile din «Ecoul Stringurilor»**: 62 de lumi (0D–60D și «Dincolo»), fiecare cu monument, decoruri, stații cu scenele capitolelor, personaje, portaluri și muzica de pe centrulstring.com; poarta e în holul «Ecoul». Datele sunt extrase din articole de `python3 single/town/make-chapters.py` (nimic inventat: personajele, epitetele și fragmentele vin din text; temele și culorile sunt calculate).
- **Resurse**: `python3 single/town/make-assets.py` generează `assets/town/atlas.webp` (miniaturi ale coperților, texturi și imagini în panouri), `atlas.json` și `logo.png`. Atlasul e fișier separat: din `file://` browserul nu-l lasă să devină textură WebGL, așa că coperțile apar ca plăci simple, iar miniaturile din panouri rămân goale (restul funcționează); pe site, prin HTTPS, apar coperțile.
- **Traduceri**: textele simulării sunt scrise în română în cod și traduse prin `host.t(text)` (căutare după textul românesc, cu revenire la română dacă lipsește). Excepție: pasajele din capitole și legendele definițiilor rămân în română și sunt marcate `lang="ro"`. Etichetele se rup pe rânduri, iar în idiș (`dir="rtl"`) aspectul se oglindește.
- **Teste automate**: cu `manual: true` în configurația gazdei bucla de desen e oprită și se redau doar cadrele cerute (util pe mașini fără GPU).

## Comenzi

```bash
npm run build:single   # regenerează index.html și index.<limbă>.html (30 de fișiere single-file)
npm run build          # site complet în dist/ (pagini-ghid, sitemap, RSS, 404)
npm run admin          # panou local de administrare → http://127.0.0.1:4321
python3 single/town/make-chapters.py   # regenerează lumile-dimensiune (single/town/chapters-data.js)
python3 single/town/make-authors.py    # regenerează personajele-autori (single/town/authors.js)
python3 single/town/make-assets.py     # atlasul coperților și sigla (assets/town/)
```

Publicare: push pe `main` → GitHub Actions construiește și publică (Pages → Source: GitHub Actions). `CNAME`: `string.fediverse.ro`. Reconstruire zilnică pentru articolele programate. Commit-urile folosesc identitatea `alexio@trom.tf`.

Licență: Apache-2.0.
