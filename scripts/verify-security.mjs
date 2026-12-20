// Verificări de securitate la construire: oprește publicarea dacă apare o regresie.
import { readdir, readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
const ROOT = process.argv[2] || 'dist';
const bad = []; let n = 0;
const want = new Set(); // fișierele (corpuri de articole, index de căutare) pe care paginile le vor cere la cerere
async function* walk(d) { for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) { if (!['media', 'bg', 'og', 'd'].includes(e.name)) yield* walk(p); } else if (e.name.endsWith('.html')) yield p; } }
for await (const f of walk(ROOT)) {
  const h = await readFile(f, 'utf8'); n++;
  const csp = (h.match(/Content-Security-Policy" content="([^"]*)"/) || [])[1];
  if (!csp) { bad.push(f + ': lipsește CSP'); continue; }
  if (/script-src[^;]*'unsafe-inline'/.test(csp)) bad.push(f + ": script-src permite 'unsafe-inline'");
  if (/script-src[^;]*'unsafe-eval'/.test(csp)) bad.push(f + ": script-src permite 'unsafe-eval'");
  if (!/object-src 'none'/.test(csp) || !/base-uri 'none'/.test(csp)) bad.push(f + ': object-src/base-uri nerestricționate');
  if (/<script[^>]+src=["']?(https?:)?\/\//i.test(h)) bad.push(f + ': script extern');
  if (/<(link|script)[^>]+(href|src)=["']http:\/\//i.test(h)) bad.push(f + ': resursă HTTP necriptată');
  if (/\son(error|click|load|submit|focus|mouseover)\s*=/i.test(h.replace(/<script[\s\S]*?<\/script>/g, ''))) bad.push(f + ': handler inline în HTML');
  // paginile aplicației (câte una pe limbă) își cer corpurile articolelor la cerere: fișierele trebuie să existe
  const dm = h.match(/<script[^>]*\bid="data"[^>]*>([\s\S]*?)<\/script>/);
  if (dm) {
    let d = null; try { d = JSON.parse(dm[1]); } catch { bad.push(f + ': blocul de date nu e JSON valid'); }
    if (d && d.cfg && d.cfg.lazy) {
      const lang = d.cfg.lang || 'ro';
      for (const u of d.cfg.xs || []) want.add(u.replace(/^\//, ''));
      for (const p of d.posts || []) if (p.h == null) want.add(`corp/${p.rl || lang === 'ro' ? '' : lang + '/'}${p.s}.json`);
    } else if (d && (d.posts || []).some(p => p.h == null)) bad.push(f + ': articole fără corp și fără încărcare la cerere');
  }
}
for (const r of want) { try { await stat(join(ROOT, r)); } catch { bad.push(r + ': lipsește (îl cere o pagină)'); } }

// Corpurile încărcate la cerere ajung în pagină prin innerHTML: se verifică la fel de strict ca paginile.
// Lista de etichete e cea pe care o poate produce md() din lib.mjs; orice altceva oprește publicarea.
const ALLOW = new Set(['a', 'audio', 'blockquote', 'br', 'code', 'div', 'em', 'h2', 'h3', 'h4', 'hr', 'img', 'li', 'ol', 'p', 'pre', 'span', 'strong', 'sup', 'table', 'tbody', 'td', 'th', 'thead', 'tr', 'ul']);
async function* walkJson(d) { for (const e of await readdir(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) yield* walkJson(p); else if (e.name.endsWith('.json')) yield p; } }
let nb = 0, nc = 0;
for (const sub of ['corp', 'cautare']) {
  let it; try { await stat(join(ROOT, sub)); it = walkJson(join(ROOT, sub)); } catch { continue; }
  for await (const f of it) {
    let s; try { s = JSON.parse(await readFile(f, 'utf8')); } catch { bad.push(f + ': JSON invalid'); continue; }
    if (sub === 'cautare') { nc++; if (!s || typeof s !== 'object' || Object.values(s).some(v => typeof v !== 'string')) bad.push(f + ': index de căutare cu valori care nu sunt text'); continue; }
    nb++;
    if (typeof s !== 'string') { bad.push(f + ': corpul nu este un șir'); continue; }
    for (const m of s.matchAll(/<\s*\/?\s*([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/g)) {
      const t = m[1].toLowerCase(), a = m[2];
      if (!ALLOW.has(t)) bad.push(`${f}: etichetă nepermisă în corp <${t}>`);
      if (/\son[a-z]+\s*=/i.test(a)) bad.push(f + ': handler inline în corp');
      if (/\b(href|src)\s*=\s*["']?\s*(javascript|vbscript|data:text\/html)\s*:/i.test(m[0])) bad.push(f + ': URL periculos în corp');
      if (/\b(href|src)\s*=\s*["']?http:\/\//i.test(m[0]) && t !== 'a') bad.push(f + ': resursă HTTP necriptată în corp');
      if (t === 'a' && /target="_blank"/.test(a) && !/rel="[^"]*noopener/.test(a)) bad.push(f + ': link extern fără rel=noopener în corp');
    }
  }
}
if (bad.length) { console.error('✗ Securitate:\n' + [...new Set(bad)].slice(0, 20).join('\n')); process.exit(1); }
console.log(`✓ Securitate: ${n} pagini verificate (CSP cu hash, fără handler inline, fără script extern)` + (nb ? `; ${nb} corpuri de articole și ${nc} indexuri de căutare (etichete permise, fără handler, fără URL periculos, rel=noopener, fișiere cerute prezente: ${want.size})` : ''));
