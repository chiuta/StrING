// Funcții comune (Markdown, front matter) pentru build.mjs și scripts/build-single.mjs
/* ---------- utilitare ---------- */
export const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const slugify = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const fmtDate = d => new Date(d).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
export const isoDate = d => new Date(d).toISOString().slice(0, 10);

export function parseFront(raw) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(':');
    if (i < 0) continue;
    const k = line.slice(0, i).trim();
    let v = line.slice(i + 1).trim();
    if (k === 'tags') v = v.split(',').map(t => t.trim()).filter(Boolean);
    else if (k === 'draft') v = v === 'true';
    else v = v.replace(/^["']|["']$/g, '');
    meta[k] = v;
  }
  return { meta, body: m[2] };
}

/* ---------- Markdown minimal ---------- */
const PU = '\\p{P}\\p{S}';
// accent (*): delimitatori „flanking” ca în CommonMark; îngroșat (**) și ***ambele***: doar fără spațiu lipit de text (exportul WordPress pune ** și lângă punctuație)
const EM = new RegExp(`(?<!\\*)(?:(?<=^|[\\s${PU}])|(?=\\*[^\\s${PU}]))\\*(?=[^\\s*])([^*]*?)(?<=[^\\s*])(?:(?<![${PU}])|(?=\\*(?:$|[\\s${PU}])))\\*(?!\\*)`, 'gu');
const STRONG = /(?<!\*)\*\*(?=[^\s*])([^*]*?)(?<=[^\s*])\*\*(?!\*)/g, STRONGEM = /(?<!\*)\*\*\*(?=[^\s*])([^*]*?)(?<=[^\s*])\*\*\*(?!\*)/g;
// dimensiunile imaginilor externe cunoscute (miniaturi YouTube, emoticoane Facebook): width/height rezervă locul înainte de încărcare (fără salt de pagină)
const YTD = { maxresdefault: [1280, 720], sddefault: [640, 480], hqdefault: [480, 360], mqdefault: [320, 180], default: [120, 90] };
const extDim = u => {
  let m = u.match(/^https:\/\/i\.ytimg\.com\/vi(?:_webp)?\/[\w-]{11}\/(maxresdefault|sddefault|hqdefault|mqdefault|default)\.(?:jpg|webp)(?:[?#].*)?$/);
  if (m) return ` width="${YTD[m[1]][0]}" height="${YTD[m[1]][1]}"`;
  m = u.match(/^https:\/\/static\.xx\.fbcdn\.net\/images\/emoji\.php\/[^/]+\/[^/]+\/\d\/(\d{1,3})\/[\w-]+\.png$/);
  return m ? ` width="${m[1]}" height="${m[1]}"` : '';
};
function inline(t) {
  t = esc(t);
  // secvențe escapate cu backslash (\_ \* \[ …), rămase din exportul WordPress → caracterul însuși, ferit de interpretarea ca marcaj
  t = t.replace(/\\([\\`*_{}\[\]()#+\-.!|~])/g, (_, c) => `&#${c.charCodeAt(0)};`);
  // grupuri de spații nedespărțitoare între cuvinte (resturi de formatare Word) → un singur spațiu
  t = t.replace(/([^\s\u00a0])([ \u00a0]{2,})(?=[^\s\u00a0])/g, (m, c, run) => /\u00a0/.test(run) ? c + ' ' : m);
  // trimiteri la ancore din pagină rămase din Word (note de subsol, [[1]](#_ftn1)): ancorele nu există în articolul randat și ar rupe rutarea prin #, deci rămâne doar textul (cifra, ca indice)
  t = t.replace(/\[((?:[^\[\]]|\[[^\[\]]*\])*)\]\(#(?:_[^)\s]*)?\)/g, (_, a) => /^[\s*]*\[[^\]]*\][\s*]*$/.test(a) ? `<sup>${a}</sup>` : a);
  // titlul opțional al legăturilor și imaginilor, [text](adresă "titlu"), este citit și lăsat deoparte (esc() a transformat ghilimelele în &quot;)
  t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;.*?&quot;)?\)/g, (_, a, s) => `<img src="${s}" alt="${a}"${extDim(s)} loading="lazy">`);
  t = t.replace(/\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;.*?&quot;)?\)/g, (_, a, h) => `<a href="${h}"${/^https?:/.test(h) ? ' rel="noopener" target="_blank"' : ''}>${a || (/\.(mp4|mov|webm|m4v|ogv)(\?|$)/i.test(h) ? LS.play : decodeURIComponent(h.split('?')[0].split('/').filter(Boolean).pop() || h))}${/^https?:/.test(h) ? '<span class="sr"> ' + LS.ext + '</span>' : ''}</a>`); // text gol = videoclip încorporat în WordPress
  // adrese între paranteze unghiulare: <https://…>
  t = t.replace(/&lt;(https?:\/\/(?:(?!&gt;)\S)+)&gt;/g, (_, h) => `<a href="${h}" rel="noopener" target="_blank">${h}<span class="sr"> ${LS.ext}</span></a>`);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  // ***text***, apoi accent, îngroșat, accent (așa încât **text cu *accent* în el** și *<strong>…</strong>* să iasă corect); două îngroșate lipite (**a****b**) se despart printr-un spațiu
  t = t.replace(/(?<=[^\s*])\*\*\*\*(?=[^\s*])/g, '** **');
  t = t.replace(STRONGEM, '<strong><em>$1</em></strong>').replace(EM, '<em>$1</em>').replace(STRONG, '<strong>$1</strong>').replace(EM, '<em>$1</em>');
  return t;
}
const MD_T = {
  ro: { ext: '(se deschide într-o filă nouă)', play: '▶ Redă videoclipul', playAria: 'Redă videoclipul YouTube (se încarcă la click)' },
  en: { ext: '(opens in a new tab)', play: '▶ Play the video', playAria: 'Play the YouTube video (loads on click)' },
  fr: { ext: '(s’ouvre dans un nouvel onglet)', play: '▶ Lire la vidéo', playAria: 'Lire la vidéo YouTube (se charge au clic)' }
};
let LS = MD_T.ro;
// textele din interiorul articolelor (sufixul linkurilor externe, butonul de redare video), în limba cerută; tr = secțiunea md din single/i18n/<limbă>.json
export const mdStrings = (lang = 'ro', tr = null) => ({ ...MD_T.ro, ...(MD_T[lang] || {}), ...(tr || {}) });
const tcells = r => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map(c => c.trim());
function table(rows) {
  const sep = rows.length > 1 && /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?$/.test(rows[1]);
  const head = sep ? tcells(rows[0]) : null, body = rows.slice(sep ? 2 : 0).map(tcells);
  const tr = cs => `<tr>${cs.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`;
  if (head && head.some(Boolean)) return `<table><thead><tr>${head.map(c => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${body.map(tr).join('')}</tbody></table>`;
  return `<table role="presentation"><tbody>${(head ? [head] : []).concat(body).filter(r => r.some(Boolean)).map(tr).join('')}</tbody></table>`; // antet gol = legende de imagini rămase din WordPress: tabel de așezare fără antet
}
export function md(src, lang = 'ro', tr = null, ids = new Set()) { // ids: identificatorii de titlu deja folosiți în articol (ancorele rămân unice, inclusiv în citate)
  LS = mdStrings(lang, tr);
  const lines = src.replace(/\r/g, '').split('\n');
  const out = []; let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (!l.trim()) { i++; continue; }
    let m;
    if (l.startsWith('```')) {
      const buf = []; i++;
      while (i < lines.length && !lines[i].startsWith('```')) buf.push(lines[i++]);
      i++; out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`); continue;
    }
    if ((m = l.trim().match(/^<audio[^>]*\ssrc="(\/media\/[^"<>]+\.(?:mp3|ogg|wav|m4a))"[^>]*><\/audio>$/))) { out.push(`<audio controls preload="none" src="${esc(m[1])}"></audio>`); i++; continue; }
    if ((m = l.match(/^(#{1,6})\s+(.*)$/))) {
      const n = Math.min(4, Math.max(2, m[1].length)); // # și ## => h2 (h1 e titlul paginii); ##### și ###### => h4
      const hid0 = slugify(m[2]) || 'h-' + [...m[2]].reduce((a, c) => (a * 31 + c.codePointAt(0)) >>> 0, 7).toString(36); // titlurile în alfabete nelatine nu dau slug
      let hid = hid0; for (let k = 2; ids.has(hid); k++) hid = `${hid0}-${k}`; ids.add(hid); // un titlu repetat în același articol primește sufixul -2, -3… (id-uri unice: ancore și cuprins corecte)
      out.push(`<h${n} id="${hid}">${inline(m[2])}</h${n}>`); i++; continue;
    }
    if (/^(-{3,}|\*{3,})$/.test(l.trim())) { out.push('<hr>'); i++; continue; }
    if (l.trimStart().startsWith('|')) { // tabel (GFM): rânduri consecutive care încep cu |
      const rows = [];
      while (i < lines.length && lines[i].trimStart().startsWith('|')) rows.push(lines[i++].trim());
      out.push(table(rows)); continue;
    }
    if (l.startsWith('>')) {
      const buf = [];
      while (i < lines.length && lines[i].startsWith('>')) buf.push(lines[i++].replace(/^>\s?/, ''));
      out.push(`<blockquote>${md(buf.join('\n'), lang, tr, ids)}</blockquote>`); continue; // limba și textele se păstrează și în citate (altfel LS revenea la română pentru restul articolului)
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      const ordered = /^\s*\d+\./.test(l); const buf = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i])) buf.push(`<li>${inline(lines[i++].replace(/^\s*([-*]|\d+\.)\s+/, ''))}</li>`);
      out.push(`<${ordered ? 'ol' : 'ul'}>${buf.join('')}</${ordered ? 'ol' : 'ul'}>`); continue;
    }
    const buf = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,6}\s|```|>|\s*([-*]|\d+\.)\s+)/.test(lines[i])) buf.push(lines[i++].replace(/^[ \t]+/, '')); // indentarea (continuări de listă din exportul WordPress) nu se păstrează
    const yt = buf.length === 1 && buf[0].trim().match(/^\[[^\]]*\]\(https?:\/\/(?:www\.)?(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})[^)]*\)$/);
    if (yt) { out.push(`<div class="video" data-yt="${yt[1]}"><a href="https://www.youtube.com/watch?v=${yt[1]}" rel="noopener" target="_blank" role="button" aria-label="${LS.playAria}"><img src="https://i.ytimg.com/vi/${yt[1]}/hqdefault.jpg" alt="" width="480" height="360" loading="lazy"><span>${LS.play}</span></a></div>`); continue; }
    out.push(`<p>${inline(buf.map(x => x.endsWith('  ') ? x.trimEnd() + '⏎' : x).join(' ')).replace(/⏎ ?/g, '<br>')}</p>`);
  }
  return out.join('\n');
}

