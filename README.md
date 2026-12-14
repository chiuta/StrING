# string.fediverse.ro — Centrul StrING

Site static al **Centrului pentru Științe, Prospectivă, Creativitate și Ficțiune (CSPCF / StrING)**, care reunește conținutul fostelor `centrulstring.ro` și `centrulstring.com` (oglinzi ale aceluiași site) și, în curând, pe cel al paginilor și grupurilor de Facebook ale Centrului. Fără cookie-uri, fără urmărire, găzduit pe GitHub Pages. Generator propriu, fără dependențe; necesită **Node.js 24 sau mai nou**. Modelul este `cititin.fediverse.ro` (repo `chiuta/cititin`).

## Structură de conținut

- `content/posts/*.md` — toate materialele. Etichetele urmează meniul vechi: **Știri**, **Eveniment**, **Literatura** (Cărți, Reviste, Texte, Proză), **Știință**, **Arte**, **Media**, **Clubul Astrelor**, **Despre**. Etichetele *Volume* marchează cărțile-rădăcină (apar pe prima pagină).
- Doar materialele din **Știri** afișează o dată; restul sunt pagini permanente.
- `content/pages/*.md` — pagini fixe (Despre, Facebook, Contact).
- `content/media/` — imaginile (max. 1600 px); `content/media-map.json` leagă fiecare imagine de originalul de pe centrulstring.ro, folosit la rezoluție maximă.
- PDF-urile cărților și revistelor rămân pe `centrulstring.ro` (≈ 680 MB, prea mari pentru depozit).

## Comenzi

```bash
npm run build:single   # regenerează index.html (single-file)
npm run build          # site complet în dist/ (pagini-ghid, sitemap, RSS, 404)
npm run admin          # panou local de administrare → http://127.0.0.1:4321
```

Publicare: push pe `main` → GitHub Actions construiește și publică (Pages → Source: GitHub Actions). `CNAME`: `string.fediverse.ro`. Reconstruire zilnică pentru articolele programate. Commit-urile folosesc identitatea `alexio@trom.tf`.

Licență: Apache-2.0.
