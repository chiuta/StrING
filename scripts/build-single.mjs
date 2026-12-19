// Generează index.html: tot conținutul (text, pagini, teme, QR) într-un singur fișier HTML.
// Imaginile rămân EXTERNE, la rezoluție maximă (originalele de pe WordPress), cu copii de rezervă în repo.
// Folosire: node scripts/build-single.mjs [fișier-ieșire]
import { readdir, readFile, writeFile, mkdir, cp, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const seal = h => { // CSP: scripturile inline sunt permise doar prin hash SHA-256 (fără 'unsafe-inline' pentru scripturi)
  const hs = [...h.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].filter(m => !/type="application\/(ld\+)?json"/.test(m[0].slice(0, m[0].indexOf('>') + 1)) && m[1].trim()).map(m => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`);
  return h.replace(/(Content-Security-Policy" content=")([^"]*)"/, (a, pre, v) => pre + v.replace("script-src 'self' 'unsafe-inline'", `script-src 'self' ${[...new Set(hs)].join(' ')}`).replace("base-uri 'self'", "base-uri 'none'").replace("form-action 'self'", "form-action 'none'") + '; upgrade-insecure-requests"');
};

import { parseFront, md, mdStrings, slugify } from '../lib.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DRAFTS = process.argv.includes('--drafts');
const ARGS = process.argv.slice(2).filter(a => a !== '--drafts');
const SITE_DIR = ARGS[0] === '--site' ? resolve(process.cwd(), ARGS[1] || 'dist') : null;
const OUT0 = SITE_DIR ? join(SITE_DIR, 'index.html') : (ARGS[0] ? resolve(process.cwd(), ARGS[0]) : join(ROOT, 'index.html'));
const site = JSON.parse(await readFile(join(ROOT, 'site.config.json'), 'utf8'));
try { const cn = (await readFile(join(ROOT, 'CNAME'), 'utf8')).trim().split(/\s+/)[0]; if (cn) site.singleUrl = 'https://' + cn; } catch { }
const IM = JSON.parse(await readFile(join(ROOT, 'content/media-map.json'), 'utf8'));
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const repoPath = site.repo.replace('https://github.com/', '');

async function load_unused(dir) {
  const out = [];
  for (const f of (await readdir(join(ROOT, dir))).filter(f => f.endsWith('.md'))) {
    const { meta, body } = parseFront(await readFile(join(ROOT, dir, f), 'utf8'));
    out.push({ meta, body, slug: meta.slug || f.replace(/\.md$/, '') });
  }
  return out;
}

// Cele 30 de limbi: cele 27 din hubul chiuta.ro (ro en fr it es pt de hu uk ru bg sr mk pl cs sk hr sq el hy tr crh rmy rue yi eo la) + ja ko zh (de pe centrulstring.ro). Lista, endonimele și direcția sunt în single/langs.json.
const LANGDEF = JSON.parse(await readFile(join(ROOT, 'single/langs.json'), 'utf8'));
const LANGS = LANGDEF.map(l => l.c);
const LDEF = Object.fromEntries(LANGDEF.map(l => [l.c, l]));
const I18N = { ro: null };
for (const l of LANGS.slice(1)) I18N[l] = JSON.parse(await readFile(join(ROOT, `single/i18n/${l}.json`), 'utf8'));
// „Calitate și securitate”: textele suplimentare (en/fr și engleza ca rezervă) completează doar ce lipsește din dicționarele limbilor (traducerile din single/i18n/src au prioritate)
const QX = JSON.parse(await readFile(join(ROOT, 'single/i18n/quality.json'), 'utf8').catch(() => '{}'));
const fillMissing = (dst, src) => { for (const [k, v] of Object.entries(src || {})) if (dst[k] == null) dst[k] = v; };
for (const l of LANGS.slice(1)) { const q = QX[l] || QX.en; if (q) { fillMissing(I18N[l].ui, q.ui); fillMissing(I18N[l].footer, q.footer); fillMissing(I18N[l].titles, q.titles); } }
const LNAME = Object.fromEntries(LANGDEF.map(l => [l.c, l.n]));
const BASE = Object.fromEntries(LANGS.map(l => [l, l === 'ro' ? '' : '/' + l]));
// ce articole și pagini au corpul tradus (content/i18n/<lang>/{posts,pages}/<slug>.md); doar pentru ele se fac pagini-ghid și hreflang
const TR = {};
for (const l of LANGS) {
  TR[l] = { posts: new Set(), pages: new Set() };
  if (l === 'ro') continue;
  for (const k of ['posts', 'pages']) { const d = join(ROOT, 'content/i18n', l, k); if (existsSync(d)) for (const f of await readdir(d)) if (f.endsWith('.md')) TR[l][k].add(f.replace(/\.md$/, '')); }
}
const has = (l, kind, slug) => l === 'ro' || TR[l][kind === 'articol' || kind === 'posts' ? 'posts' : 'pages'].has(slug);
const availLangs = (kind, slug) => LANGS.filter(l => has(l, kind, slug));
// textul bannerului „Vezi site-ul în limba ta”, în fiecare limbă (afișat în limba țintă)
const SUG = Object.fromEntries(LANGS.map(c => [c, c === 'ro' ? 'Vezi site-ul în limba ta' : (I18N[c].ui['Vezi site-ul în limba ta'] || 'Vezi site-ul în limba ta')]));
const slugifyL = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const now = new Date();

async function loadAll(dir, lang) {
  const out = [];
  for (const f of (await readdir(join(ROOT, dir))).filter(f => f.endsWith('.md'))) {
    let { meta, body } = parseFront(await readFile(join(ROOT, dir, f), 'utf8'));
    const slug = meta.slug || f.replace(/\.md$/, '');
    let rl = false;
    if (lang !== 'ro') {
      const tf = join(ROOT, 'content/i18n', lang, dir.split('/').pop(), slug + '.md');
      const L = I18N[lang];
      if (existsSync(tf)) {
        const t = parseFront(await readFile(tf, 'utf8'));
        meta = { ...meta, title: t.meta.title || meta.title, summary: t.meta.summary ?? meta.summary }; body = t.body;
      } else {
        rl = true; // corpul rămâne în română; titlul se traduce din tabelul de titluri
        const tt = String(meta.title || ''), rv = tt.match(/^Revista STRING (\d+)$/);
        meta = { ...meta, title: rv ? (L.ui['Revista STRING {0}'] || tt).replace('{0}', rv[1]) : (L.titles[tt] || tt) };
      }
    }
    out.push({ meta, body, slug, rl });
  }
  return out;
}
const SITE_NAME = 'Centrul StrING';
const e = x => String(x ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const URL_ = (site.singleUrl || site.url).replace(/\/$/, '');
const minCss = x => x.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*([{};,>])\s*/g, '$1').replace(/:\s+/g, ':').replace(/\s{2,}/g, ' ').replace(/;}/g, '}').trim();
const css0 = (await readFile(join(ROOT, 'assets/style.css'), 'utf8')) + '\n' + (await readFile(join(ROOT, 'single/extra.css'), 'utf8'));
const bgNames = ['home', 'articole', 'etichete', 'laborator', 'media', 'afise', 'qr', 'contact', 'articol'];
const qr = (await readFile(join(ROOT, 'vendor/qrcode.js'), 'utf8')).replace(/<\/script/gi, '<\\/script');
const tpl = await readFile(join(ROOT, 'single/template.html'), 'utf8');
const bgB64 = {};
if (!SITE_DIR) for (const n of bgNames) bgB64[n] = (await readFile(join(ROOT, 'single/fractals', n + '.webp'))).toString('base64');
const DEFAULT_IMG = `${URL_}/og-default.jpg`;
const ogDir = l => l === 'ro' ? '' : l + '/';
const outFile = l => SITE_DIR ? join(SITE_DIR, l === 'ro' ? '' : l, 'index.html') : (l === 'ro' ? OUT0 : OUT0.replace(/\.html$/, `.${l}.html`));
const langLinks = () => LANGS.map(c => ({ c, n: LNAME[c], e: LDEF[c].e, ...(LDEF[c].rtl ? { r: 1 } : {}), u: SITE_DIR ? (BASE[c] || '') + '/' : (c === 'ro' ? 'index.html' : `index.${c}.html`) }));
const put = async (rel, txt) => { if (rel.endsWith('.html')) txt = seal(txt); const f = join(SITE_DIR, rel); await mkdir(dirname(f), { recursive: true }); await writeFile(f, txt); };
const LOGO_B64 = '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';
const STUB_CSS = `.logo{height:34px;width:auto;vertical-align:middle;margin-right:.5rem;border-radius:4px}:root{color-scheme:dark light}body{margin:0;font:18px/1.7 system-ui,sans-serif;background:#06060f;color:#e9e8f7}a{color:#9be7ff}main,header,footer{max-width:760px;margin:0 auto;padding:1rem 1.2rem}img{max-width:100%;height:auto;border-radius:10px}h1{line-height:1.2}.m{color:#b9b7d3;font-size:.9rem}blockquote{border-left:3px solid #c18bff;margin:1rem 0;padding:.1rem 1rem;color:#c9c7e0}.video a{display:inline-block}.video img{display:none}@media(prefers-color-scheme:light){body{background:#f6f1e7;color:#1d1a16}a{color:#8c2f6b}.m{color:#6b6256}}`;
const STR_RO = { open: 'Deschide în aplicația StrING', foot: 'Centrul StrING — fără cookie-uri, fără urmărire.', noscript: 'Site-ul funcționează cel mai bine cu JavaScript activat. Fără el, poți citi articolele direct:', pages: 'Pagini', nf: 'Pagina nu a fost găsită', nfp: 'Pagina căutată nu există.', back: 'Înapoi la', locale: 'ro_RO', loc: 'ro-RO', rss: site.description };
const SUM = { posts: 0, pages: 0, im: 0, bodies: 0 };
const allUrls = []; // pentru sitemap: {lang, path, lastmod}

for (const lang of LANGS) {
  const I = I18N[lang], ST = I ? I.stub : STR_RO, base = BASE[lang];
  const LAZY = !!SITE_DIR; // site multipagină: corpurile articolelor și textul de căutare se încarcă la cerere (fișiere separate, comune tuturor limbilor când textul e în română)
  const MDS = mdStrings(lang, I && I.md);
  const MK = { ext: '{{ext}}', play: '{{play}}', playAria: '{{playAria}}' }; // markere în locul textelor traduse din interiorul corpului; se înlocuiesc în browser cu textele limbii interfeței
  const unmark = h => h.replace(/\{\{(ext|play|playAria)\}\}/g, (m, k) => MDS[k]);
  const posts = (await loadAll('content/posts', lang)).filter(p => (DRAFTS || (!p.meta.draft && new Date(p.meta.date || now) <= now)))
    .map(({ meta, body, slug, rl }) => {
      const h = md(body, lang, I && I.md), cover = meta.cover || '';
      const full = norm([meta.title, meta.summary, (meta.tags || []).join(' '), body.replace(/[#*>`\[\]()!_]/g, ' ')].join(' ')).replace(/\s+/g, ' ').slice(0, 9000);
      const head = norm([meta.title, meta.summary, (meta.tags || []).join(' ')].join(' ')).replace(/\s+/g, ' '); // titlu + rezumat + etichete (în limba interfeței); restul textului e indexul de căutare încărcat la cerere
      const k = full.startsWith(head) ? head.length : full.length;
      const toc = [...h.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map(m => [m[1], m[2]]);
      const hm = LAZY && (lang === 'ro' || !rl) ? md(body, lang, MK) : '';
      if (hm && unmark(hm) !== h) throw new Error(`Corp randat diferit după înlocuirea markerelor: ${lang}/${slug}`);
      return {
        s: slug, t: meta.title || slug, d: meta.date || now.toISOString().slice(0, 10), g: meta.tags || [],
        u: meta.summary || '', c: cover, h, m: Math.max(1, Math.round(body.split(/\s+/).length / 200)),
        x: full, _xh: full.slice(0, k), _xb: full.slice(k), _hm: hm,
        ...(toc.length > 2 ? { o: toc } : {}), ...(cover && h.includes(cover) ? { nc: 1 } : {}), // cuprinsul și „imaginea de copertă e deja în text” se știu de la construire, ca pagina să se deseneze înainte să sosească corpul
        src: meta.source || '', ...(rl ? { rl: 1 } : {})
      };
    }).sort((a, b) => new Date(b.d) - new Date(a.d));
  const ownBody = p => lang === 'ro' || !p.rl; // corpul tradus (sau cel românesc, în varianta ro) are fișier propriu; restul folosesc fișierul românesc comun
  const slim = p => { const { _hm, _xb, _xh, ...r } = p; if (!LAZY) return r; const { h, x, ...q } = r; return { ...q, x: _xh }; };
  const pages = (await loadAll('content/pages', lang)).map(({ meta, body, slug, rl }) => ({ s: slug, t: meta.title || slug, ...(meta.summary && !rl ? { u: meta.summary } : {}), h: md(body, lang, I && I.md), ...(rl ? { rl: 1 } : {}) }));
  const used = new Set();
  for (const p of [...posts, ...pages]) for (const m of (p.h + ' ' + (p.c || '')).matchAll(/\/media\/[A-Za-z0-9._\/-]+/g)) used.add(m[0]);
  const im = Object.fromEntries(Object.entries(IM).filter(([k]) => used.has(k)));
  const ogOk = p => existsSync(join(ROOT, 'content/og', ogDir(lang), p.s + '.jpg'));
  const evTag = 'eveniment'; // etichetele rămân în română (slug stabil); doar afișarea se traduce
  const data = {
    cfg: {
      title: site.title, tagline: I ? I.tagline : site.tagline, description: I ? I.description : site.description, url: URL_, blog: 'https://centrulstring.ro',
      email: site.email, support: site.support, postsOnHome: site.postsOnHome,
      footerPages: (site.footerNav || []).map(n => { const sl = n.href.replace(/\//g, ''); return [sl, I ? (I.footer[sl] || n.label) : n.label]; }),
      localBase: SITE_DIR ? (process.env.LOCAL_BASE || '') : 'content',
      fallbackBase: `https://raw.githubusercontent.com/${repoPath}/main/content`,
      quality: { ...JSON.parse(await readFile(join(ROOT, 'content/quality.json'), 'utf8').catch(() => '{}')), built: new Date().toISOString().slice(0, 10), posts: posts.length, pages: pages.length },
      lang, loc: ST.loc, base, ogdir: ogDir(lang), langs: langLinks(), eventTag: slugifyL(evTag),
      ...(LAZY ? { lazy: 1, md: MDS, xs: ['/cautare/ro.json', ...(lang !== 'ro' && posts.some(ownBody) ? [`/cautare/${lang}.json`] : [])] } : {}),
      ...(LDEF[lang].rtl ? { dir: 'rtl' } : {}), ...(I && I.months ? { months: I.months } : {}), ...(I && I.stub.datefmt === 'num' ? { num: 1 } : {}), sug: SUG
    },
    T: I ? I.ui : {},
    posts: posts.map(slim), pages, IM: im, OG: posts.filter(ogOk).map(p => p.s)
  };
  const json = JSON.stringify(data).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, '');
  const up = lang === 'ro' || !SITE_DIR ? '' : '../';
  let bgCss = '';
  for (const n of bgNames) bgCss += SITE_DIR ? `.bgi-${n}{--bgi:url("${up}bg/${n}.webp")}\n` : `.bgi-${n}{--bgi:url("data:image/webp;base64,${bgB64[n]}")}\n`;
  const css = minCss(css0) + '\n' + bgCss;
  const desc = data.cfg.description;
  const alts = (path, av = LANGS) => av.map(c => `<link rel="alternate" hreflang="${c}" href="${URL_}${BASE[c]}${path}">`).join('\n') + `\n<link rel="alternate" hreflang="x-default" href="${URL_}${path}">`;
  const metaTags = ({ title, desc, url, image, type = 'website', extra = '', altPath = null, altLangs = LANGS }) => `<meta name="description" content="${e(desc)}">
<link rel="canonical" href="${e(url)}">
${SITE_DIR && altPath !== null && altLangs.length > 1 ? alts(altPath, altLangs) + '\n' : ''}<link rel="alternate" type="application/rss+xml" title="${e(SITE_NAME)}" href="${URL_}${base}/rss.xml">
<meta property="og:site_name" content="${e(SITE_NAME)}">
<meta property="og:locale" content="${ST.locale}">
<meta property="og:type" content="${type}">
<meta property="og:title" content="${e(title)}">
<meta property="og:description" content="${e(desc)}">
<meta property="og:url" content="${e(url)}">
<meta property="og:image" content="${e(image)}">
<meta property="og:image:alt" content="${e(title)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="theme-color" content="#06060f">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${e(title)}">
<meta name="twitter:description" content="${e(desc)}">
<meta name="twitter:image" content="${e(image)}">
${extra}`;
  const indexMeta = (SITE_DIR ? `<link rel="preload" as="image" href="${up}bg/home.webp" type="image/webp">\n<link rel="preconnect" href="https://centrulstring.ro">\n` : '') + `<link rel="icon" href="${up}icon-512.png" type="image/png">\n<link rel="apple-touch-icon" href="${up}apple-touch-icon.png">\n` + metaTags({
    title: SITE_NAME, desc, url: URL_ + base + '/', image: DEFAULT_IMG, altPath: '/',
    extra: ld({ '@context': 'https://schema.org', '@type': 'Blog', name: SITE_NAME, url: URL_ + base + '/', inLanguage: lang, description: desc, publisher: { '@type': 'Organization', name: 'Centrul StrING', url: 'https://centrulstring.ro' } })
  });
  const noscript = `<noscript><div class="noscript-box"><h1>${e(SITE_NAME)}</h1><p>${e(ST.noscript)}</p>
<ul>${posts.map(p => `<li><a href="${SITE_DIR && p.rl ? '../' : ''}articol/${p.s}/">${e(p.t)}</a> <small>(${p.d})</small></li>`).join('')}</ul>
<p>${e(ST.pages)}: ${pages.map(p => `<a href="${SITE_DIR && p.rl ? '../' : ''}pagina/${p.s}/">${e(p.t)}</a>`).join(' · ')}</p></div></noscript>`;
  const html = tpl.replace('<html lang="ro"', `<html lang="${lang}"${LDEF[lang].rtl ? ' dir="rtl"' : ''}`)
    .replace('/*@STYLE*/', () => css).replace('/*@QR*/', () => qr).replace('/*@DATA*/', () => json)
    .replace('<!--@META-->', () => indexMeta).replace('<!--@NOSCRIPT-->', () => noscript);
  await mkdir(dirname(outFile(lang)), { recursive: true });
  await writeFile(outFile(lang), seal(html));
  console.log(`${outFile(lang)}: ${(html.length / 1e6).toFixed(2)} MB · ${posts.length} articole, ${pages.length} pagini, ${Object.keys(im).length} imagini externe`);
  if (!SITE_DIR) continue;
  { // corpurile articolelor și indicele de căutare, în fișiere separate (JSON), citite de pagină doar când e nevoie
    const own = posts.filter(ownBody);
    for (const p of own) await put(`corp/${lang === 'ro' ? '' : lang + '/'}${p.s}.json`, JSON.stringify(p._hm));
    if (own.length) await put(`cautare/${lang}.json`, JSON.stringify(Object.fromEntries(own.map(p => [p.s, p._xb]))));
    SUM.bodies += own.length;
  }

  /* ---------- varianta de site: pagini-ghid pentru partajare (OG/Twitter), SEO și fără JavaScript ---------- */
  const pageSlugs = new Set(pages.map(p => p.s));
  const fixHtml = h => h
    .replace(/<img src="(\/media\/[^"]+)"([^>]*)>/g, (m, p, r) => `<img src="${e(p)}" data-fb="${e(IM[p] || data.cfg.fallbackBase + p)}"${r}>`)
    .replace(/<audio controls preload="none" src="(\/media\/[^"]+)"><\/audio>/g, (m, p) => `<audio controls preload="none" src="${p}" data-fb="${e(IM[p] || data.cfg.fallbackBase + p)}"></audio>`)
    .replace(/href="\/articol\/([^"\/]+)\/"/g, (m, sl) => `href="${URL_}${has(lang, 'posts', sl) ? base : ''}/articol/${sl}/"`)
    .replace(/href="\/eticheta\/([^"\/]+)\/"/g, `href="${URL_}${base}/#/eticheta/$1"`)
    .replace(/href="\/([a-z0-9-]+)\/"/g, (m, sl) => pageSlugs.has(sl) ? `href="${URL_}${has(lang, 'pages', sl) ? base : ''}/pagina/${sl}/"` : m);
  const dateL = d => { const x = new Date(d), z = n => String(n).padStart(2, '0'); return I && I.months ? `${x.getUTCDate()} ${I.months[x.getUTCMonth()]} ${x.getUTCFullYear()}` : I && ST.datefmt === 'num' ? `${z(x.getUTCDate())}.${z(x.getUTCMonth() + 1)}.${x.getUTCFullYear()}` : x.toLocaleDateString(ST.date || 'ro-RO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }); };
  const root = lang === 'ro' ? '../../' : '../../../'; // spre rădăcina site-ului
  function stub({ kind, slug, title, desc, image, date, tags, body }) {
    const path = `/${kind}/${slug}/`, url = URL_ + base + path;
    const article = kind === 'articol';
    const extra = (article ? [`<meta property="article:published_time" content="${date}">`, ...tags.map(t => `<meta property="article:tag" content="${e(t)}">`)].join('\n') : '') +
      ld(article ? { '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title, description: desc, datePublished: date, image: [image], inLanguage: lang, keywords: tags.join(', '),
        author: { '@type': 'Person', name: site.author }, publisher: { '@type': 'Organization', name: 'Centrul StrING' }, mainEntityOfPage: url }
        : { '@context': 'https://schema.org', '@type': 'WebPage', name: title, description: desc, url, inLanguage: lang });
    return `<!doctype html>
<html lang="${lang}"${LDEF[lang].rtl ? ' dir="rtl"' : ''}><head><meta charset="utf-8"><meta name="referrer" content="strict-origin-when-cross-origin"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://videos.trom.tf https://www.openstreetmap.org; object-src 'none'; base-uri 'self'; form-action 'self'"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${e(title)} · StrING</title>
<link rel="icon" href="${root}icon-512.png" type="image/png"><link rel="apple-touch-icon" href="${root}apple-touch-icon.png"><link rel="manifest" href="${root}manifest.webmanifest">
${metaTags({ title, desc, url, image, type: article ? 'article' : 'website', extra, altPath: path, altLangs: availLangs(kind, slug) })}
<script>addEventListener('error',function(v){var t=v.target;if(t&&(t.tagName==='IMG'||t.tagName==='AUDIO')&&t.dataset.fb&&!t.dataset.d){t.dataset.d=1;t.src=t.dataset.fb}},true);location.replace('../../#/${kind}/${slug}')</script>
<style>${STUB_CSS}</style></head><body>
<header role="banner"><img class="logo" src="data:image/png;base64,${LOGO_B64}" width="34" height="34" alt=""><a href="../../">← ${e(SITE_NAME)}</a></header>
<main><article><h1>${e(title)}</h1>${article ? `<p class="m"><time datetime="${date}">${dateL(date)}</time>${tags.length ? ' · ' + tags.map(t => '#' + e(t)).join(' ') : ''}</p>` : ''}
${fixHtml(body)}</article>
<p class="m"><a href="../../#/${kind}/${slug}">${e(ST.open)}</a></p></main>
<footer class="m">${e(ST.foot)}</footer></body></html>`;
  }
  const cardOf = p => ogOk(p) ? `${process.env.OG_BASE || URL_ + '/og'}/${ogDir(lang)}${p.s}.jpg` : DEFAULT_IMG;
  const sp = posts.filter(p => !p.rl), sg = pages.filter(p => !p.rl); // corpul rămas în română nu se dublează sub /<limbă>/ (vezi canonicul spre varianta românească)
  for (const p of sp) await put(`${base.slice(1)}/articol/${p.s}/index.html`.replace(/^\//, ''), stub({ kind: 'articol', slug: p.s, title: p.t, desc: p.u || p.t, image: cardOf(p), date: p.d, tags: p.g, body: p.h }));
  for (const p of sg) await put(`${base.slice(1)}/pagina/${p.s}/index.html`.replace(/^\//, ''), stub({ kind: 'pagina', slug: p.s, title: p.t, desc: p.u || `${p.t} — ${SITE_NAME}`, image: DEFAULT_IMG, date: '', tags: [], body: p.h }));
  allUrls.push({ lang, path: '/' }, ...sg.map(p => ({ lang, path: `/pagina/${p.s}/`, kind: 'pagina', slug: p.s })), ...sp.map(p => ({ lang, path: `/articol/${p.s}/`, lastmod: p.d, kind: 'articol', slug: p.s })));
  await put(`${base.slice(1)}/rss.xml`.replace(/^\//, ''), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${e(SITE_NAME)}</title><link>${URL_}${base}/</link><description>${e(ST.rss)}</description><language>${lang}</language><atom:link href="${URL_}${base}/rss.xml" rel="self" type="application/rss+xml"/>\n${posts.slice(0, 30).map(p => `<item><title>${e(p.t)}</title><link>${URL_}${p.rl ? '' : base}/articol/${p.s}/</link><guid>${URL_}${p.rl ? '' : base}/articol/${p.s}/</guid><pubDate>${new Date(p.d).toUTCString()}</pubDate><description>${e(p.u)}</description>${p.g.map(t => `<category>${e(t)}</category>`).join('')}</item>`).join('\n')}\n</channel></rss>\n`);
  SUM.posts += sp.length; SUM.pages += sg.length;
}
if (!SITE_DIR) process.exit(0);

const urlEl = u => `<url><loc>${e(URL_ + BASE[u.lang] + u.path)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}${(u.kind ? availLangs(u.kind, u.slug) : LANGS).map(c => `<xhtml:link rel="alternate" hreflang="${c}" href="${e(URL_ + BASE[c] + u.path)}"/>`).join('')}<xhtml:link rel="alternate" hreflang="x-default" href="${e(URL_ + u.path)}"/></url>`;
await put('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${allUrls.map(urlEl).join('\n')}\n</urlset>\n`);
await put('robots.txt', `User-agent: *\nAllow: /\nDisallow: /corp/\nDisallow: /cautare/\nSitemap: ${URL_}/sitemap.xml\n`);
await put('404.html', `<!doctype html><html lang="ro"><meta charset="utf-8"><meta name="referrer" content="strict-origin-when-cross-origin"><meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; media-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self'; frame-src https://www.youtube-nocookie.com https://videos.trom.tf https://www.openstreetmap.org; object-src 'none'; base-uri 'self'; form-action 'self'"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pagina nu a fost găsită · StrING</title><style>${STUB_CSS}</style><main><h1>404</h1><p>Pagina căutată nu există. <a href="/">Înapoi la ${e(SITE_NAME)}</a>.</p><p lang="en">Page not found. <a href="/en/">Back to ${e(SITE_NAME)}</a>.</p><p lang="fr">Page introuvable. <a href="/fr/">Retour à ${e(SITE_NAME)}</a>.</p></main>`);
await put('.nojekyll', '');
await mkdir(join(SITE_DIR, 'bg'), { recursive: true });
for (const n of bgNames) await cp(join(ROOT, 'single/fractals', n + '.webp'), join(SITE_DIR, 'bg', n + '.webp'));
await cp(join(ROOT, 'single/apple-touch-icon.png'), join(SITE_DIR, 'apple-touch-icon.png'));
await cp(join(ROOT, 'single/icon-512.png'), join(SITE_DIR, 'icon-512.png'));
await cp(join(ROOT, 'single/icon-192.png'), join(SITE_DIR, 'icon-192.png'));
await put('manifest.webmanifest', JSON.stringify({ name: site.title, short_name: 'StrING', description: site.description, lang: 'ro', dir: 'ltr', start_url: '/', scope: '/', id: '/', display: 'browser', background_color: '#06060f', theme_color: '#06060f', icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png' }] }, null, 1));
await cp(join(ROOT, 'single/og-default.jpg'), join(SITE_DIR, 'og-default.jpg'));
try { await stat(join(ROOT, 'content/media')); await cp(join(ROOT, 'content/media'), join(SITE_DIR, 'media'), { recursive: true }); } catch { }
try { await cp(join(ROOT, 'content/og'), join(SITE_DIR, 'og'), { recursive: true }); } catch { }
try { await cp(join(ROOT, 'CNAME'), join(SITE_DIR, 'CNAME')); } catch { }
try { await cp(join(ROOT, '.well-known'), join(SITE_DIR, '.well-known'), { recursive: true }); await writeFile(join(SITE_DIR, '.nojekyll'), ''); } catch { }
console.log(`Site complet în ${SITE_DIR}: ${SUM.posts + SUM.pages} pagini-ghid (${LANGS.length} limbi), ${SUM.bodies} corpuri de articole la cerere, sitemap.xml, rss.xml pe limbă, robots.txt, 404.html`);
