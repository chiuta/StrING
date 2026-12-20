/* ===== Orășelul științelor — aplicația: interfață, cameră, intro (sigla → piramida 3D), tur, panouri, hartă, sunet ===== */
const ATLAS_MAN = /*@ATLAS*/null;
const LOGO_URI = /*@LOGO*/'';
const ORDER = ['carti', 'reviste', 'proza', 'ecoul', 'stiinta', 'arte', 'media', 'evenimente', 'astro', 'istoric', 'stiri', 'facebook', 'muzica', 'atlantykron', 'despre'];
const TITLE_TAG = { carti: 'Cărți', reviste: 'Reviste', proza: 'Proză', ecoul: 'Ecoul Stringurilor', stiinta: 'Știință', arte: 'Arte', media: 'Media', evenimente: 'Evenimente', astro: 'Clubul Astrelor', istoric: 'Istoric', stiri: 'Știri', facebook: 'Facebook', muzica: 'Muzică', atlantykron: 'Atlantykron' };
// textele interfeței (sursa e în română; se traduc prin funcția gazdei)
const RO = {
  title: 'Centrul StrING', sub: 'Tot ce fac membrii StrING, începând cu cărțile', exit: 'Închide', skip: 'Sari peste intro', close: 'Închide',
  tour: 'Tur ghidat', tourStop: 'Oprește turul', walk: 'Mers pe jos', fly: 'Privire de sus', dim: 'Dimensiuni', dimTip: 'Transformă piramida în 4D și mai mult', dimNow: 'Dimensiune: {0}D',
  day: 'Zi și noapte', hour: 'Ora zilei', cycle: 'Ciclu zi și noapte', snd: 'Sunet ambiental', pause: 'Pauză animații', list: 'Lista cartierelor',
  qual: 'Calitate grafică: {0}', qa: 'automată', qh: 'înaltă', ql: 'redusă', help: 'Ajutor',
  hintOrbit: 'Trage pentru a roti, rotița sau ciupirea pentru zoom, atinge un cartier pentru detalii.', hintWalk: 'Mers pe jos: săgețile sau WASD, Shift aleargă, atinge pământul ca să mergi acolo.',
  pubs: 'Publicații: {0}', auth: 'Autorii Centrului', authPrev: 'Autorul anterior', authNext: 'Autorul următor', all: 'Toate articolele', go: 'Mergi aici', prev: 'Cartierul anterior', next: 'Cartierul următor',
  dims: 'Dimensiunile', chars: 'Personajele', part: 'Partea', enterDim: 'Intră în dimensiunea {0}D', worlds: 'Intră în dimensiunile din Ecoul Stringurilor', dimsGate: 'Poarta spre dimensiuni', hintW: 'Treci prin porți ca să schimbi dimensiunea; fiecare stație povestește o scenă din capitol; personajele se adună în jurul monumentului la fiecare eveniment.',
  pyr: 'Piramida StrING', plane: 'Planul cunoașterii', m13: '1/3 de la bază', m23: '2/3 de la vârf', load: 'Se încarcă Centrul…',
  nogl: 'Grafica 3D (WebGL2) nu este disponibilă în acest browser. Poți parcurge cartierele din lista de mai jos.', map: 'Hartă', here: 'Cartier: {0}', lowq: 'Grafica a fost redusă automat pentru fluiditate.',
  intro: 'Centrul StrING în 3D este o simulare interactivă: fiecare clădire e un cartier al Centrului — cărți, reviste, proză, știință, arte, media, evenimente, astronomie, istorie, știri, Facebook, muzică — și poți intra în ea. În mijloc e piramida din siglă, cu tot conținutul site-ului și al Facebook-ului în interior.', enter: 'Explorează Centrul în 3D',
  inside: 'Intră înăuntru', out: 'Ieși afară', hintIn: 'Înăuntru: săgețile sau WASD pentru mers, trage ca să te uiți în jur, atinge un exponat pentru detalii.', open: 'Deschide articolul', lvl0: 'Parter: arhiva site-ului', lvl1: 'Planul cunoașterii: Facebook', inN: 'Interior: {0}',
  d_despre2: 'Înăuntru: tot conținutul site-ului la parter și, la planul cunoașterii, tot ce vine de pe Facebook.',
  d_despre: 'Sigla Centrului: piramida cu planul cunoașterii (cadrul roșu) la 1/3 de la bază și 2/3 de la vârf. De aici pornesc „coardele”.',
  d_carti: 'Turnul de Cărți și bibliotecile: volumele, antologiile și romanele StrING, cu copertele lor rotindu-se în jurul turnului.',
  d_reviste: 'Tiparnița revistelor: tobe care rotesc paginile și un carusel de coperți din Revista STRING și din fanzine.',
  d_proza: 'Turnuri de proză și poezie: fiecare vârf de piatră e un text, iar felinarele se aprind pe măsură ce citești.',
  d_ecoul: 'Ecoul Stringurilor: turnuri de inele care se răsucesc și se întorc ca un ecou, în jurul romanului de debut.',
  d_stiinta: 'Observatorul ideilor: eseuri, știință și infinit — atomul, spirala ADN și lemniscata care nu se oprește.',
  d_arte: 'Galeria de arte: pictură și arte vizuale, cu o sculptură în mișcare și coperți încadrate care plutesc.',
  d_media: 'Cinematograful: filme și înregistrări pe ecranul uriaș, cu proiectoare, role de peliculă și reflectoare.',
  d_evenimente: 'Scena evenimentelor: lasere, artificii și o roată panoramică pentru întâlnirile și aniversările StrING.',
  d_astro: 'Clubul Astrelor: observatorul cu cupolă rotitoare, radiotelescopul, armila și o farfurie zburătoare.',
  d_istoric: 'Amfiteatrul istoriei: Cenaclul String, generațiile și membrii fondatori, cu stele de repere din 1987 până azi.',
  d_stiri: 'Turnul de emisie: știrile Centrului rulează pe inelul luminos, iar antenele ascultă lumea.',
  d_facebook: 'Bulele comunității: paginile și grupurile de Facebook, legate într-un graf în jurul unui nod central.',
  d_muzica: 'Sala muzicii: egalizatoare care dansează, harpa cu coarde vibrante și înregistrările audio ale Centrului.',
  d_atlantykron: 'Insula Atlantykron: tabăra concursului, cu foc de tabără, far, ruine antice și o rachetă care decolează.'
};
const IC = { // pictograme 24×24 (contur)
  tour: '<path d="M8 5v14l11-7z"/>', stop: '<path d="M6 6h12v12H6z"/>', walk: '<circle cx="13" cy="4.5" r="1.8"/><path d="M9 21l2.2-5.5L9 12.5l1.5-4.5 3.5 1.5 2 3.5M11.2 15l3.3 1.5L16 21"/>', fly: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c3.5 3.2 3.5 13.8 0 17M12 3.5c-3.5 3.2-3.5 13.8 0 17"/>',
  dim: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/>', time: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>', snd: '<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="16" r="2"/>',
  pause: '<path d="M8 5v14M16 5v14"/>', play: '<path d="M8 5v14l11-7z"/>', list: '<path d="M5 7h14M5 12h14M5 17h14"/>', qual: '<path d="M4 8h10M18 8h2M4 16h2M10 16h10"/><circle cx="16" cy="8" r="2"/><circle cx="8" cy="16" r="2"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>', exit: '<path d="M6 6l12 12M18 6L6 18"/>', prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>'
};
const hexOf = c => '#' + c.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
const svgI = k => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${IC[k]}</svg>`;
const QT = [{ k: 'low', ms: 0, bloom: false, res: .75 }, { k: 'mid', ms: 0, bloom: true, res: 1 }, { k: 'high', ms: 4, bloom: true, res: 1.5 }];
const INTRO = { asm: [.2, 2.8], hold: 5.4, morph: [5.4, 9.4], end: 16.5, wide: 108 };

function townSupported() { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } }

function openTown(host) {
  const doc = document, body = doc.body, L = (k, ...a) => host.t(RO[k], ...a), esc = host.esc || (s => String(s)), TGn = host.tg || (s => s);
  const reduced = !!host.reduced, coarse = !!(window.matchMedia && matchMedia('(pointer:coarse)').matches), man = host.atlasMan || ATLAS_MAN, manual = !!host.manual;
  const inst = { close, el: null, step: () => { }, draw: () => { }, W: null };
  let closed = false, ready = false, W = null, R = null, raf = 0;
  /* ---------- DOM ---------- */
  const el = inst.el = doc.createElement('div'); el.id = 'town'; el.className = 'tw tw-intro-on'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', L('title')); el.lang = host.lang || 'ro'; el.dir = host.dir || 'ltr';
  const btn = (id, ic, key, extra = '') => `<button type="button" class="tw-b" id="tw-${id}"${extra}>${svgI(ic)}<span class="tw-t">${esc(L(key))}</span></button>`;
  el.innerHTML = `<canvas class="tw-cv" tabindex="0" aria-label="${esc(L('title') + '. ' + L('sub'))}"></canvas><div class="tw-lbls" aria-hidden="true"></div>
  <div class="tw-top"><button type="button" class="tw-b tw-exit" id="tw-exit">${svgI('exit')}<span class="tw-t">${esc(L('exit'))}</span></button><button type="button" class="tw-b tw-out" id="tw-out" hidden>${svgI('prev')}<span class="tw-lt">${esc(L('out'))}</span></button><h2 class="tw-title">${esc(L('title'))}</h2></div>
  <div class="tw-tools" role="toolbar" aria-label="${esc(L('title'))}">${btn('tour', 'tour', 'tour', ' aria-pressed="false"')}${btn('walk', 'walk', 'walk', ' aria-pressed="false"')}${btn('dim', 'dim', 'dim', ` aria-pressed="false" title="${esc(L('dimTip'))}"`)}${btn('time', 'time', 'day', ' aria-expanded="false"')}${btn('snd', 'snd', 'snd', ' aria-pressed="false"')}${btn('pause', 'pause', 'pause', ' aria-pressed="false"')}${btn('list', 'list', 'list', ' aria-expanded="false"')}${btn('q', 'qual', 'qual', '')}${btn('help', 'help', 'help', ' aria-expanded="false"')}</div>
  <div class="tw-pop tw-timep" hidden><label>${esc(L('hour'))} <output id="tw-hv"></output><input type="range" id="tw-hr" min="0" max="23.9" step="0.1" value="18.3"></label><label class="tw-ck"><input type="checkbox" id="tw-cy"> ${esc(L('cycle'))}</label></div>
  <p class="tw-pop tw-helpp" hidden></p>
  <div class="tw-dim" hidden><b></b><i></i><button type="button" class="tw-b tw-dgo" hidden></button></div>
  <aside class="tw-panel" hidden></aside>
  <div class="tw-lv" role="group" aria-label="${esc(L('pyr'))}" hidden><button type="button" class="tw-b" id="tw-lv0" aria-pressed="true"><span class="tw-lt">${esc(L('lvl0'))}</span></button><button type="button" class="tw-b" id="tw-lv1" aria-pressed="false"><span class="tw-lt">${esc(L('lvl1'))}</span></button></div>
  <div class="tw-tip" hidden></div><div class="tw-fade" aria-hidden="true"></div>
  <div class="tw-map"><canvas width="144" height="144" role="img" aria-label="${esc(L('map'))}"></canvas></div>
  <p class="tw-hint" aria-hidden="true"></p>
  <div class="tw-cap" hidden aria-hidden="true"><b></b><p></p></div>
  <div class="tw-intro" hidden><h3>${esc(L('title'))}</h3><p>${esc(L('sub'))}</p></div><button type="button" class="tw-b" id="tw-skip" hidden>${esc(L('skip'))}</button>
  <div class="tw-load" role="status"><span>${esc(L('load'))}</span><i class="tw-bar"><b></b></i></div>
  <ul class="tw-places" aria-label="${esc(L('list'))}"></ul>
  <div class="tw-sr" aria-live="polite" id="tw-live"></div><div class="tw-toast" role="status" hidden></div>`;
  const $ = s => el.querySelector(s), cv = $('.tw-cv'), lblBox = $('.tw-lbls'), panel = $('.tw-panel'), mapC = $('.tw-map canvas'), hint = $('.tw-hint'), cap = $('.tw-cap'), live = $('#tw-live'), toast = $('.tw-toast'), places = $('.tw-places'), dimBox = $('.tw-dim'), introBox = $('.tw-intro'), loadBox = $('.tw-load'), tip = $('.tw-tip'), fadeEl = $('.tw-fade'), lvBox = $('.tw-lv');
  const B = id => $('#tw-' + id);
  body.appendChild(el); doc.documentElement.classList.add('tw-open');
  const inert = []; for (const c of [...body.children]) { if (c === el || /^(SCRIPT|STYLE|LINK)$/.test(c.tagName) || c.id === 'live') continue; if (!c.inert) { c.inert = true; inert.push(c); } }
  const sayLive = s => { live.textContent = ''; setTimeout(() => { live.textContent = s; }, 30); };
  const say = (s, ms = 4200) => { toast.textContent = s; toast.hidden = false; clearTimeout(say.k); say.k = setTimeout(() => { toast.hidden = true; }, ms); };
  const titleOf = D => D.key === 'despre' ? L('pyr') : TGn(TITLE_TAG[D.key]);
  /* ---------- date: grupuri de publicații pe cartiere ---------- */
  const groups = {};
  for (const [key, , , , , , tg] of DEF) {
    const seen = new Set(), ps = []; for (const sl of tg) { const e = host.tags.get(sl); if (!e) continue; for (const p of e.p) if (!seen.has(p.s)) { seen.add(p.s); ps.push(p); } }
    ps.sort((a, b) => (new Date(b.d) - new Date(a.d)) || 0); groups[key] = { n: ps.length, posts: ps };
  }
  { const m = new Map(); for (const e of host.tags.values()) for (const p of e.p) if (!m.has(p.s)) m.set(p.s, p); groups.__all = [...m.values()].sort((a, b) => (new Date(b.d) - new Date(a.d)) || 0); }
  /* ---------- starea ---------- */
  const S = { night: 0, fft: null, eye: null, inI: null };
  const st = { hour: 18.3, cycle: false, paused: false, simT: 0, t: 0, mode: 'intro', qMode: 'auto', tier: coarse ? 1 : 2, snd: false, sel: null, hov: null, tour: null, idle: 0, introT: 0, introOn: false, nextAuto: 1e9, W: 0, H: 0, dpr: 1, ema: 16, qTimer: 0, frames: 0, in: null, exSel: null, fade: false, back: null };
  const cam = { tgt: [0, 20, 0], yaw: .6, pitch: .5, dist: 460, fov: .9, eye: [0, 0, 0], vp: null, ivp: null, ivpSky: null, wx: 0, wz: 70, wy: 0, wp: 0, goto: null, shx: 0, shy: 0, gyc: 0, face: null };
  let fl = null, atlasOK = false, atlasUrl = host.atlasUrl || '', logoPts = null, hy = null, ptsItem = null, audio = null;
  const asp = () => st.W / Math.max(1, st.H);
  const ovDist = () => clamp(400 * Math.max(1, 1.15 / asp()), 400, 700);
  const OV = () => ({ tgt: [0, 16, 0], yaw: .62, pitch: .5, dist: ovDist() });
  const unproj = (m, x, y, z) => { const X = m[0] * x + m[4] * y + m[8] * z + m[12], Y = m[1] * x + m[5] * y + m[9] * z + m[13], Z = m[2] * x + m[6] * y + m[10] * z + m[14], Wv = m[3] * x + m[7] * y + m[11] * z + m[15]; return [X / Wv, Y / Wv, Z / Wv]; };
  const toScr = (p) => { const m = cam.vp, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w < .5) return null; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5) * st.W, (1 - ((m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5 + .5)) * st.H, w]; };
  const rayAt = (px, py) => { const nx = px / st.W * 2 - 1, ny = 1 - py / st.H * 2, a = unproj(cam.ivp, nx, ny, -1), b = unproj(cam.ivp, nx, ny, 1); let d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(d[0], d[1], d[2]) || 1; d = [d[0] / l, d[1] / l, d[2] / l]; return { o: cam.eye.slice(), d }; };
  const hitCyl = (ray, c) => { // cilindru vertical (axa y de la 0 la h)
    const ox = ray.o[0] - c.x, oz = ray.o[2] - c.z, dx = ray.d[0], dz = ray.d[2], dy = ray.d[1], a = dx * dx + dz * dz; let best = Infinity;
    if (a > 1e-9) { const b = 2 * (ox * dx + oz * dz), cc = ox * ox + oz * oz - c.r * c.r, ds = b * b - 4 * a * cc; if (ds >= 0) { const sq = Math.sqrt(ds); for (const t of [(-b - sq) / (2 * a), (-b + sq) / (2 * a)]) if (t > 0) { const y = ray.o[1] + t * dy; if (y >= 0 && y <= c.h) best = Math.min(best, t); } } }
    if (dy < 0 && ray.o[1] > c.h) { const t = (c.h - ray.o[1]) / dy, x = ox + t * dx, z = oz + t * dz; if (x * x + z * z <= c.r * c.r) best = Math.min(best, t); }
    return best;
  };
  const pickD = (px, py) => { const ray = rayAt(px, py); let bd = null, bt = Infinity; for (const D of W.list) { const t = hitCyl(ray, D.pick); if (t < bt) { bt = t; bd = D; } } return bd; };
  const groundAt = (px, py) => { const r = rayAt(px, py); if (r.d[1] > -.01) return null; const t = ((st.in ? W.interior.floorY(st.in, st.in.level) : 0) - r.o[1]) / r.d[1]; return t > 0 && t < 3000 ? [r.o[0] + r.d[0] * t, r.o[2] + r.d[2] * t] : null; };
  const angD = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
  /* ---------- cameră: zbor între poziții ---------- */
  const flyTo = (to, dur = 2.4) => {
    if (reduced) dur = .01; const a = { tgt: cam.tgt.slice(), yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }, dd = Math.hypot(to.tgt[0] - a.tgt[0], to.tgt[2] - a.tgt[2]);
    fl = { t: 0, dur, a, b: { tgt: to.tgt.slice(), yaw: a.yaw + angD(a.yaw, to.yaw), pitch: to.pitch, dist: to.dist }, arc: Math.min(240, dd * .32) };
  };
  const focusFor = D => {
    if (D.key === 'despre') return { tgt: [0, 26, 0], yaw: .45, pitch: .22, dist: 122 };
    const out = Math.atan2(Math.cos(D.ang), Math.sin(D.ang)) + .32, h = D.h || 30;
    return { tgt: [D.x, Math.min(h * .4, 30), D.z], yaw: out, pitch: .36, dist: clamp(D.rad * 2.5 + h * .55, 95, 190) };
  };
  const stopFly = () => { fl = null; };
  /* ---------- panou, etichete, listă ---------- */
  const primaryTag = D => { let b = null, bn = -1; for (const sl of D.tags) { const e = host.tags.get(sl); if (e && e.p.length > bn) { bn = e.p.length; b = sl; } } return b; };
  const thumb = p => { const i = W && W.tileOf(p.s); if (!atlasOK || i === undefined || !man) return '<i class="tw-th"></i>'; const c = i % man.cols, r = Math.floor(i / man.cols); return `<i class="tw-th" style="background-image:url('${esc(atlasUrl)}');background-size:${man.w / 2}px ${man.h / 2}px;background-position:-${c * 48}px -${r * 64}px"></i>`; };
  const nextD = k => { const i = ORDER.indexOf(st.sel ? st.sel.key : ORDER[0]); return W.D[ORDER[(i + k + ORDER.length) % ORDER.length]]; };
  function renderPanel(D) {
    const ps = D.G.posts.slice(0, 6), chips = D.tags.map(sl => host.tags.get(sl)).filter(Boolean), pt = primaryTag(D), col = '#' + D.c3.map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
    panel.style.setProperty('--tw-c', col);
    panel.innerHTML = `<div class="tw-ph"><h3 tabindex="-1">${esc(titleOf(D))}</h3><button type="button" class="tw-b tw-pc" aria-label="${esc(L('close'))}">${svgI('exit')}</button></div>
    <p class="tw-pd">${esc(L('d_' + D.key))}</p>${D.key === 'despre' ? `<p class="tw-pd">${esc(L('d_despre2'))}</p>` : ''}
    <button type="button" class="tw-b tw-pi">${svgI('walk')}<span class="tw-lt">${esc(L('inside'))}</span></button>
    ${D.key === 'ecoul' && W.chapters ? `<button type="button" class="tw-b tw-pw">${svgI('dim')}<span class="tw-lt">${esc(L('worlds'))}</span></button>` : ''}
    ${D.key === 'despre' ? `<p class="tw-pl"><b>${esc(L('plane'))}</b> · ${esc(L('m13'))} · ${esc(L('m23'))}</p><button type="button" class="tw-b tw-p4" aria-pressed="${hy && hy.running ? 'true' : 'false'}">${svgI('dim')}<span class="tw-t">${esc(L('dimTip'))}</span></button>` : ''}
    <p class="tw-pn">${esc(L('pubs', D.G.n))}</p>
    ${ps.length ? `<ul class="tw-pp">${ps.map(p => `<li><a href="${esc(host.postHref(p))}">${thumb(p)}<span>${esc(p.t)}</span></a></li>`).join('')}</ul>` : ''}
    ${chips.length > 1 ? `<ul class="tw-chips">${DEF.find(d => d[0] === D.key)[6].map(sl => host.tags.get(sl) ? `<li><a href="${esc(host.tagHref(sl))}">${esc(host.tags.get(sl).n)} <b>${host.tags.get(sl).p.length}</b></a></li>` : '').join('')}</ul>` : ''}
    <div class="tw-pa">${pt ? `<a class="tw-b tw-all" href="${esc(host.tagHref(pt))}"><span class="tw-t">${esc(L('all'))}</span>${svgI('next')}</a>` : ''}<button type="button" class="tw-b tw-pv" aria-label="${esc(L('prev'))}" title="${esc(L('prev'))}">${svgI('prev')}</button><button type="button" class="tw-b tw-nx" aria-label="${esc(L('next'))}" title="${esc(L('next'))}">${svgI('next')}</button></div>`;
    panel.hidden = false;
  }
  panel.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('tw-pc')) { if (st.selA) deselectA(); else if (st.in) closeEx(); else deselect(); cv.focus({ preventScroll: true }); }
    else if (b.classList.contains('tw-apv')) selectAuthor(nextA(-1)); else if (b.classList.contains('tw-anx')) selectAuthor(nextA(1));
    else if (b.classList.contains('tw-pi')) { if (st.sel) enterIn(st.sel); }
    else if (b.classList.contains('tw-pv')) { stopTour(); select(nextD(-1)); } else if (b.classList.contains('tw-nx')) { stopTour(); select(nextD(1)); }
    else if (b.classList.contains('tw-pw')) { enterWorld(0, 'home'); }
    else if (b.classList.contains('tw-p4')) { toggleHyper(); b.setAttribute('aria-pressed', hy.running ? 'true' : 'false'); }
  });
  function select(D, o = {}) {
    st.selA = null; if (W.avatars) W.avatars.sel = null; st.sel = D; renderPanel(D); st.idle = 0; if (st.mode === 'walk') setMode('orbit');
    if (!o.noFly) flyTo(focusFor(D), o.dur || 2.6);
    sayLive(L('here', titleOf(D)) + '. ' + L('d_' + D.key)); if (host.onSelect) host.onSelect(D.key);
    for (const b of places.children) b.firstChild.setAttribute('aria-current', b.dataset.k === D.key ? 'true' : 'false'); ping(D.id);
  }
  function deselect() { st.sel = null; st.selA = null; if (W && W.avatars) W.avatars.sel = null; panel.hidden = true; if (host.onSelect) host.onSelect(''); for (const b of places.children) b.firstChild.removeAttribute('aria-current'); }
  /* ---------- autorii ca personaje fantastice ---------- */
  const nextA = k => { const ls = (st.in && st.in.world ? st.in.actors.slice() : []).concat(W.avatars.list.filter(a => !st.in || a.rooms.has(st.in.key))), i = Math.max(0, ls.indexOf(st.selA)); return ls[(i + k + ls.length) % ls.length]; };
  function renderActor(a) {
    panel.style.setProperty('--tw-c', hexOf(a.rgb)); const ln = (a.d || '').trim();
    panel.innerHTML = `<div class="tw-ph"><h3 tabindex="-1">${esc(a.n)}</h3><button type="button" class="tw-b tw-pc" aria-label="${esc(L('close'))}">${svgI('exit')}</button></div>
    ${a.e ? `<p class="tw-pd"><b${(host.lang || 'ro') !== 'ro' && host.t(a.e) === a.e ? ' lang="ro" dir="ltr"' : ''}>${esc(host.t(a.e))}</b></p>` : ''}${ln ? `<p class="tw-pd" lang="ro" dir="ltr">«${esc(ln.length > 300 ? ln.slice(0, 297) + '…' : ln)}»</p>` : ''}
    <div class="tw-pa">${a.ch ? `<a class="tw-b tw-open" href="${esc(host.postHref({ s: 'ecoul-stringurilor-' + a.ch }))}"><span class="tw-lt">${esc(L('open'))}</span>${svgI('next')}</a>` : ''}<button type="button" class="tw-b tw-apv" aria-label="${esc(L('authPrev'))}" title="${esc(L('authPrev'))}">${svgI('prev')}</button><button type="button" class="tw-b tw-anx" aria-label="${esc(L('authNext'))}" title="${esc(L('authNext'))}">${svgI('next')}</button></div>`;
    panel.hidden = false;
  }
  function renderAuthor(a) {
    const ps = a.ps.slice(0, 8); panel.style.setProperty('--tw-c', hexOf(a.rgb));
    panel.innerHTML = `<div class="tw-ph"><h3 tabindex="-1">${esc(a.n)}</h3><button type="button" class="tw-b tw-pc" aria-label="${esc(L('close'))}">${svgI('exit')}</button></div>
    <p class="tw-pd"><b>${esc(host.t(a.e))}</b></p><p class="tw-pn">${esc(L('pubs', a.c))}</p>
    ${ps.length ? `<ul class="tw-pp">${ps.map(p => `<li><a href="${esc(host.postHref(p))}">${thumb(p)}<span>${esc(p.t)}</span></a></li>`).join('')}</ul>` : ''}
    <div class="tw-pa"><button type="button" class="tw-b tw-apv" aria-label="${esc(L('authPrev'))}" title="${esc(L('authPrev'))}">${svgI('prev')}</button><button type="button" class="tw-b tw-anx" aria-label="${esc(L('authNext'))}" title="${esc(L('authNext'))}">${svgI('next')}</button></div>`;
    panel.hidden = false;
  }
  function selectAuthor(a) {
    if (!a || !W.avatars) return; stopTour(); if (st.sel) deselect(); st.exSel = null; cam.face = null; st.selA = a; W.avatars.sel = a; (a.actor ? renderActor : renderAuthor)(a); st.idle = 0;
    if (st.mode === 'orbit') flyTo({ tgt: [a.x, a.y + 1.2 * a.s, a.z], yaw: cam.yaw, pitch: .3, dist: clamp(8 * a.s + 4, 9, 18) }, 1.8); else cam.face = { c: [a.x, a.y + 1.3 * a.s, a.z] };
    sayLive(a.n + '. ' + (a.e ? host.t(a.e) : '')); ping(a.i % 14 + 1);
  }
  function deselectA() { st.selA = null; if (W && W.avatars) W.avatars.sel = null; panel.hidden = true; if (st.mode === 'walk') cam.face = null; }
  const addAuthorList = () => {
    const A = W.avatars; if (!A) return; const h = doc.createElement('li'); h.className = 'tw-lh'; h.innerHTML = `<span>${esc(L('auth'))} (${A.list.length})</span>`; places.appendChild(h);
    for (const a of A.list) { const li = doc.createElement('li'); li.dataset.a = a.k; li.innerHTML = `<button type="button" style="--tw-c:${hexOf(a.rgb)}"><span>${esc(a.n)}</span><b>${a.c}</b></button>`; li.firstChild.addEventListener('click', () => { selectAuthor(a); places.classList.remove('open'); B('list').setAttribute('aria-expanded', 'false'); cv.focus({ preventScroll: true }); }); places.appendChild(li); }
  };
  const lbls = [];
  function buildLabels() {
    lblBox.innerHTML = ''; places.innerHTML = ''; lbls.length = 0;
    for (const key of ORDER) {
      const D = W.D[key], b = doc.createElement('button'); b.type = 'button'; b.className = 'tw-lb off'; b.tabIndex = -1; b.style.setProperty('--tw-c', D.hex); b.textContent = titleOf(D); b.addEventListener('click', () => { stopTour(); select(D); }); lblBox.appendChild(b); lbls.push({ D, b, w: 0 });
      const li = doc.createElement('li'); li.dataset.k = key; li.innerHTML = `<button type="button" style="--tw-c:${D.hex}"><span>${esc(titleOf(D))}</span><b>${D.G.n}</b></button>`; li.firstChild.addEventListener('click', () => { stopTour(); select(D); places.classList.remove('open'); B('list').setAttribute('aria-expanded', 'false'); cv.focus({ preventScroll: true }); }); places.appendChild(li);
    }
    addAuthorList();
    for (const m of ['m13', 'm23']) { const s = doc.createElement('span'); s.className = 'tw-mk off ' + m; s.textContent = L(m); lblBox.appendChild(s); lbls.push({ mk: m === 'm13' ? 0 : 1, b: s, w: 0 }); }
    measureLabels();
  }
  const measureLabels = () => { for (const l of lbls) l.w = l.b.offsetWidth || 90; };
  /* ---------- randare, calitate ---------- */
  function applyQuality() {
    if (!R) return; const q = QT[st.tier], r = Math.min(window.devicePixelRatio || 1, q.res), w = Math.max(2, Math.floor(el.clientWidth || innerWidth)), h = Math.max(2, Math.floor(el.clientHeight || innerHeight));
    st.W = w; st.H = h; st.dpr = r; R.bloom = q.bloom; R.resize(Math.floor(w * r), Math.floor(h * r), q.ms); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    B('q').querySelector('.tw-t').textContent = L('qual', st.qMode === 'auto' ? L('qa') : st.qMode === 'high' ? L('qh') : L('ql'));
  }
  /* ---------- sunet (WebAudio generativ, pornit doar la cerere) ---------- */
  function soundOn() {
    if (audio) { audio.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const ctx = new AC(), out = ctx.createGain(), an = ctx.createAnalyser(), lp = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    out.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 700; lp.Q.value = .6; an.fftSize = 128; lfo.frequency.value = .07; lg.gain.value = 260; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); lp.connect(out); out.connect(an); an.connect(ctx.destination);
    const base = [110, 164.81, 220, 261.63, 329.63], vs = []; base.forEach((f, i) => { for (const d of [-5, 6]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = i % 2 ? 'triangle' : 'sine'; o.frequency.value = f; o.detune.value = d; g.gain.value = .05 / (1 + i * .25); o.connect(g); g.connect(lp); o.start(); vs.push(o); } });
    out.gain.linearRampToValueAtTime(.75, ctx.currentTime + 3); audio = { ctx, out, an, buf: new Uint8Array(an.frequencyBinCount), vs, lfo };
  }
  function soundOff() { if (!audio) return; const a = audio; a.out.gain.cancelScheduledValues(a.ctx.currentTime); a.out.gain.linearRampToValueAtTime(0, a.ctx.currentTime + .6); setTimeout(() => { try { a.ctx.suspend(); } catch { } }, 700); S.fft = null; }
  function ping(id) { if (!audio || !st.snd) return; const ctx = audio.ctx, f = [220, 247, 277, 330, 370, 440, 494, 554, 659, 740, 880, 988, 1109, 1319, 1480, 1760][(id * 5) % 16], o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(.18, ctx.currentTime + .01); g.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + 1.8); o.connect(g); g.connect(audio.out); o.start(); o.stop(ctx.currentTime + 1.9); }
  /* ---------- moduri: orbită / mers pe jos ---------- */

  /* ---------- interioare: clădirile se vizitează; piramida are două niveluri ---------- */
  const INENV = (() => { try { const e = envAt(13); e.night = .3; e.ambI = 1.0; e.fogD = .0009; e.fog = [.05, .05, .09]; e.sky = [.75, .78, .92]; e.gnd = [.55, .54, .62]; e.lCol = [.6, .58, .56]; e.sunDir = e.lDir = [.3, .9, .25]; e.aur = 0; e.bth = .9; return e; } catch { return null; } })();
  const fadeTo = (fn, instant) => { if (reduced || instant) { fn(); return; } st.fade = true; fadeEl.classList.add('on'); setTimeout(() => { if (closed) return; fn(); requestAnimationFrame(() => { fadeEl.classList.remove('on'); st.fade = false; }); }, 380); };
  const inTitle = I => I.world ? I.titleF() : I.pyr ? L('pyr') : titleOf(W.D[I.key]);
  const inLbls = [];
  function buildInLabels(I) {
    lblBox.querySelectorAll('.tw-in').forEach(n => n.remove()); inLbls.length = 0;
    for (const lb of I.labels) { const b = doc.createElement('span'); b.className = 'tw-lb tw-in off'; const col = lb.txt || lb.lk ? lb.col : lb.fb ? '#6aa9ff' : lb.key === 'arhiva' ? '#ff3b3b' : (W.D[lb.key] ? W.D[lb.key].hex : '#fff'); b.style.setProperty('--tw-c', col); b.textContent = lb.txt ? lb.txt : lb.lk ? L(lb.lk) : lb.key === 'arhiva' ? L('lvl0') : lb.fb ? L('lvl1') : titleOf(W.D[lb.key]); if (lb.name) b.setAttribute('lang', host.lang || 'ro'); lblBox.appendChild(b); inLbls.push({ lb, b, on: false, p: [I.ox + lb.p[0], lb.p[1], I.oz + lb.p[2]] }); }
  }
  function placeIn() {
    const I = st.in; for (const l of inLbls) {
      let on = !(I.pyr && l.lb.lv !== I.level), sp = on ? toScr(l.p) : null; if (!sp || sp[0] < -60 || sp[0] > st.W + 60 || sp[1] < 40 || sp[1] > st.H + 20) on = false;
      if (on) { const d = Math.hypot(l.p[0] - cam.eye[0], l.p[1] - cam.eye[1], l.p[2] - cam.eye[2]); if (d > (l.lb.name ? 150 : l.lb.big ? 70 : 46)) on = false; }
      if (on !== l.on) { l.on = on; l.b.classList.toggle('off', !on); } if (on) l.b.style.transform = `translate3d(${sp[0].toFixed(1)}px,${sp[1].toFixed(1)}px,0) translate(-50%,-100%)`;
    }
  }
  function restorePlaces() {
    places.innerHTML = ''; places.setAttribute('aria-label', L('list'));
    for (const key of ORDER) { const D = W.D[key], li = doc.createElement('li'); li.dataset.k = key; li.innerHTML = `<button type="button" style="--tw-c:${D.hex}"><span>${esc(titleOf(D))}</span><b>${D.G.n}</b></button>`; li.firstChild.addEventListener('click', () => { stopTour(); select(D); places.classList.remove('open'); B('list').setAttribute('aria-expanded', 'false'); cv.focus({ preventScroll: true }); }); places.appendChild(li); }
    addAuthorList();
  }
  function inPlaces(I) {
    places.innerHTML = ''; places.setAttribute('aria-label', L('inN', inTitle(I)));
    const o = doc.createElement('li'); o.innerHTML = `<button type="button" style="--tw-c:${I.col}"><span>${esc(L('out'))}</span></button>`; o.firstChild.addEventListener('click', () => { places.classList.remove('open'); B('list').setAttribute('aria-expanded', 'false'); leaveIn(); }); places.appendChild(o);
    for (const e of I.ex) { const li = doc.createElement('li'); li.innerHTML = `<a href="${esc(host.postHref(e.p))}"><span>${esc(e.p.t)}</span></a>`; places.appendChild(li); }
    if (I.world && W.chapters) {
      const hd = t => { const h = doc.createElement('li'); h.className = 'tw-lh'; h.innerHTML = `<span>${esc(t)}</span>`; places.appendChild(h); }, go = () => { places.classList.remove('open'); B('list').setAttribute('aria-expanded', 'false'); cv.focus({ preventScroll: true }); };
      if (I.actors.length) { hd(L('chars') + ' (' + I.actors.length + ')'); for (const a of I.actors) { const li = doc.createElement('li'); li.innerHTML = `<button type="button" style="--tw-c:${hexOf(a.rgb)}"><span>${esc(a.n)}</span></button>`; li.firstChild.addEventListener('click', () => { selectAuthor(a); go(); }); places.appendChild(li); } }
      hd(L('dims') + ' (' + W.chapters.N + ')');
      for (let n = 0; n < W.chapters.N; n++) { const li = doc.createElement('li'); li.innerHTML = `<button type="button" style="--tw-c:${W.chapters.hex(n)}"><span>${esc(W.chapters.title(n))}</span></button>`; if (n === I.n) li.firstChild.setAttribute('aria-current', 'true'); li.firstChild.addEventListener('click', () => { go(); enterWorld(n, 'home'); }); places.appendChild(li); }
    }
  }
  const fmtDate = d => { try { return new Date(d).toLocaleDateString(host.lang || 'ro', { year: 'numeric', month: 'long', day: 'numeric' }); } catch { return String(d || ''); } };
  const nameSlug = new Map(); for (const [sl, e] of host.tags) nameSlug.set(e.n, sl);
  const thumbBig = p => { const i = W && W.tileOf(p.s); if (!atlasOK || i === undefined || !man) return '<i class="tw-thb"></i>'; const c = i % man.cols, r = Math.floor(i / man.cols); return `<i class="tw-thb" style="background-image:url('${esc(atlasUrl)}');background-size:${man.w}px ${man.h}px;background-position:-${c * man.tw}px -${r * man.th}px"></i>`; };
  function showEx(e) {
    const p = e.p, tg = (p.g || []).slice(0, 5).map(n => [n, nameSlug.get(n)]).filter(x => x[1]); panel.style.setProperty('--tw-c', e.col || '#fff'); st.exSel = e;
    panel.innerHTML = `<div class="tw-ph"><h3 tabindex="-1">${esc(p.t)}</h3><button type="button" class="tw-b tw-pc" aria-label="${esc(L('close'))}">${svgI('exit')}</button></div>
    <div class="tw-ex">${thumbBig(p)}${p.d ? `<p class="tw-pn">${esc(fmtDate(p.d))}</p>` : ''}</div>
    ${p.u ? `<p class="tw-pd"${p.ro ? ' lang="ro" dir="ltr"' : ''}>${esc(p.u.length > 330 ? p.u.slice(0, 327) + '…' : p.u)}</p>` : ''}
    ${tg.length ? `<ul class="tw-chips">${tg.map(([n, sl]) => `<li><a href="${esc(host.tagHref(sl))}">${esc(n)}</a></li>`).join('')}</ul>` : ''}
    <div class="tw-pa"><a class="tw-b tw-open" href="${esc(host.postHref(p))}"><span class="tw-lt">${esc(L('open'))}</span>${svgI('next')}</a></div>`;
    panel.hidden = false; sayLive(p.t);
  }
  function closeEx() { st.exSel = null; cam.face = null; panel.hidden = true; }
  function selectEx(e) {
    const I = st.in; if (!I) return; if (st.selA) { st.selA = null; if (W.avatars) W.avatars.sel = null; } showEx(e); let lx = 0, lz = 0, okp = false; for (const f of [4.8, 3.8, 2.8, 1.8]) { const h = Math.hypot(e.n[0], e.n[2]) || 1; lx = e.c[0] + e.n[0] / h * f - I.ox; lz = e.c[2] + e.n[2] / h * f - I.oz; if (I.ok(lx, lz)) { okp = true; break; } } if (!okp) { lx = cam.wx - I.ox; lz = cam.wz - I.oz; }
    cam.goto = [I.ox + lx, I.oz + lz]; cam.face = e;
  }
  function syncLv() { const I = st.in; if (!I || !I.pyr) return; for (const n of [0, 1]) B('lv' + n).setAttribute('aria-pressed', I.level === n ? 'true' : 'false'); }
  function setLevel(n) {
    const I = st.in; if (!I || !I.pyr || I.level === n) return; I.level = n; W.interior.level = n; const r = n ? I.b.r1 : I.b.r0;
    cam.wx = I.ox + clamp(cam.wx - I.ox, -r, r); cam.wz = I.oz + clamp(cam.wz - I.oz, -r, r); cam.goto = null; closeEx(); syncLv(); W.interior.hover = null; tip.hidden = true; sayLive(L(n ? 'lvl1' : 'lvl0')); hint.textContent = L('hintIn'); showHint(5);
  }
  function enterIn(D, lv = 0, instant = false) {
    if (!W || !W.interior || st.in || st.fade || st.mode === 'intro' || !D) return; const I = W.interior.by[D.key]; if (!I) return;
    fadeTo(() => {
      stopTour(); if (hy && hy.running) hy.stop(); closePops(); st.back = { D, tgt: cam.tgt.slice(), yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }; deselect(); fl = null;
      W.interior.enter(D.key, lv); st.in = I; I.col = D.hex; st.mode = 'walk'; el.classList.add('tw-in-on'); B('walk').setAttribute('aria-pressed', 'false');
      { const sp = lv && I.spawn1 ? I.spawn1 : I.spawn; I.level = lv; cam.wx = I.ox + sp.x; cam.wz = I.oz + sp.z; cam.wy = sp.yaw; } cam.wp = -.03; cam.goto = null; cam.face = null; cam.gyc = W.interior.floorY(I, lv); st.exSel = null;
      $('.tw-title').textContent = L('inN', inTitle(I)); lvBox.hidden = !I.pyr; B('out').hidden = false; syncLv(); buildInLabels(I); inPlaces(I); hint.textContent = L('hintIn'); showHint(8);
      sayLive(L('inN', inTitle(I)) + '. ' + L('pubs', I.count)); ping(D.id); if (host.onSelect) host.onSelect(D.key + '/in'); cv.focus({ preventScroll: true });
    }, instant);
  }
  /* ---------- dimensiunile din «Ecoul Stringurilor»: lumi vizitabile (cu porți între ele) ---------- */
  let capT = 0, mus = null, musPath = '', musTry = 0;
  function showCap(l, t, secs = 15) { cap.firstChild.textContent = l; cap.lastChild.textContent = t; cap.lastChild.setAttribute('lang', 'ro'); cap.lastChild.setAttribute('dir', 'ltr'); cap.hidden = false; requestAnimationFrame(() => cap.classList.add('on')); clearTimeout(capT); capT = setTimeout(hideCap, secs * 1000); }
  function hideCap() { clearTimeout(capT); cap.classList.remove('on'); capT = setTimeout(() => { if (!closed) cap.hidden = true; }, 700); }
  function syncMusic() { // muzica capitolului (mp3 de pe centrulstring.com) cât timp ești într-o lume și sunetul este pornit; un singur element audio, refolosit
    const I = st.in, path = I && I.world && I.music && st.snd && !closed ? I.music : '';
    if (!path) { if (mus) mus.pause(); musPath = ''; if (audio && st.snd) { audio.out.gain.cancelScheduledValues(audio.ctx.currentTime); audio.out.gain.linearRampToValueAtTime(.75, audio.ctx.currentTime + 1.2); } return; }
    if (!mus) { mus = new Audio(); mus.loop = true; mus.volume = .55; mus.preload = 'auto'; mus.addEventListener('error', () => { if (musTry++ === 0 && host.mediaFb && musPath) { mus.src = host.mediaFb(musPath); mus.play().catch(() => { }); } }); }
    if (musPath === path) { if (mus.paused) mus.play().catch(() => { }); } else { musPath = path; musTry = 0; mus.src = host.media ? host.media(path) : path; mus.play().catch(() => { }); }
    if (audio) { audio.out.gain.cancelScheduledValues(audio.ctx.currentTime); audio.out.gain.linearRampToValueAtTime(.18, audio.ctx.currentTime + 1.2); }
  }
  function enterWorld(n, how = 'home', instant = false) {
    const Ch = W && W.chapters; if (!Ch || !W.interior || st.fade || st.mode === 'intro') return; n = clamp(n | 0, 0, Ch.N - 1); const swap = !!(st.in && st.in.world); if (swap && st.in.n === n) return;
    fadeTo(() => {
      if (!swap) { stopTour(); if (hy && hy.running) hy.stop(); closePops(); if (!st.in) { st.back = { D: st.sel || W.D.ecoul, tgt: cam.tgt.slice(), yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist }; deselect(); fl = null; } }
      const I = Ch.open(n); W.interior.enter(I.key, 0); st.in = I; I.col = I.hex; st.mode = 'walk'; el.classList.add('tw-in-on'); B('walk').setAttribute('aria-pressed', 'false');
      const sp = how === 'next' || how === 'prev' ? I.spawnFrom(how) : I.spawn; I.level = 0; cam.wx = I.ox + sp.x; cam.wz = I.oz + sp.z; cam.wy = sp.yaw; cam.wp = -.03; cam.goto = null; cam.face = null; cam.gyc = 0;
      st.exSel = null; st.selA = null; if (W.avatars) W.avatars.sel = null; panel.hidden = true; tip.hidden = true; W.interior.hover = null;
      $('.tw-title').textContent = inTitle(I); lvBox.hidden = true; B('out').hidden = false; buildInLabels(I); inPlaces(I); hint.textContent = L('hintW'); showHint(9);
      I.evSeen = I.evN; hideCap(); if (I.intro) showCap(Ch.tag(n) + ' · ' + host.t(Ch.name(n)), I.intro, 12);
      sayLive(inTitle(I)); ping(n % 14 + 1); if (host.onSelect) host.onSelect('dim/' + n); syncMusic(); cv.focus({ preventScroll: true });
    }, instant);
  }
  function usePortal(q) { const I = st.in; if (!I || st.fade) return; if (q.kind === 'home') { if (I.world) leaveIn(); } else enterWorld(q.n, q.how || (q.n > I.n ? 'next' : 'prev')); }
  function leaveIn(instant = false) {
    const I = st.in; if (!I || st.fade) return;
    fadeTo(() => {
      W.interior.leave(); const bk = st.back || {}, D = bk.D || W.D[I.key] || W.D.ecoul; st.in = null; hideCap(); syncMusic(); st.exSel = null; el.classList.remove('tw-in-on'); panel.hidden = true; tip.hidden = true; lvBox.hidden = true; B('out').hidden = true;
      st.mode = 'orbit'; fl = null; cam.face = null; cam.goto = null; B('walk').setAttribute('aria-pressed', 'false'); B('walk').querySelector('.tw-t').textContent = L('walk'); B('walk').querySelector('svg').innerHTML = IC.walk;
      $('.tw-title').textContent = L('title'); lblBox.querySelectorAll('.tw-in').forEach(n => n.remove()); inLbls.length = 0; restorePlaces();
      if (bk.tgt) { cam.tgt = bk.tgt.slice(); cam.yaw = bk.yaw; cam.pitch = bk.pitch; cam.dist = bk.dist; } hint.textContent = L('hintOrbit'); showHint(4); select(D, { noFly: true }); sayLive(L('here', titleOf(D)));
    }, instant);
  }
  const walkOK = (x, z) => { const r = Math.hypot(x, z); if (r < 233) return true; const I = W.D.atlantykron, di = Math.hypot(x - I.x, z - I.z); if (di < I.rad - 1.5) return true; const c = Math.cos(PI / 3), s = Math.sin(PI / 3), al = x * c + z * s, pe = -x * s + z * c; return al > 228 && al < 296 && Math.abs(pe) < 4.1; };
  const solve = (x, z, rad) => { // împinge poziția în afara obstacolelor
    for (let k = 0; k < 2; k++) for (const o of W.cols) {
      if (o.t === 'c') { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), m = o.r + rad; if (d < m && d > 1e-4) { x = o.x + dx / d * m; z = o.z + dz / d * m; } }
      else { const dx = x - o.x, dz = z - o.z, lx = dx * o.c + dz * o.s, lz = -dx * o.s + dz * o.c, ex = o.hx + rad - Math.abs(lx), ez = o.hz + rad - Math.abs(lz); if (ex > 0 && ez > 0) { if (ex < ez) { const nl = (lx < 0 ? -1 : 1) * (o.hx + rad); x = o.x + nl * o.c - lz * o.s; z = o.z + nl * o.s + lz * o.c; } else { const nl = (lz < 0 ? -1 : 1) * (o.hz + rad); x = o.x + lx * o.c - nl * o.s; z = o.z + lx * o.s + nl * o.c; } } }
    }
    return [x, z];
  };
  function setMode(m) {
    if (m === st.mode || st.in) return; const was = st.mode; st.mode = m; fl = null;
    B('walk').setAttribute('aria-pressed', m === 'walk' ? 'true' : 'false'); B('walk').querySelector('.tw-t').textContent = L(m === 'walk' ? 'fly' : 'walk'); B('walk').querySelector('svg').innerHTML = IC[m === 'walk' ? 'fly' : 'walk'];
    if (m === 'walk') {
      stopTour(); const D = st.sel; let x = 0, z = 70; if (D && D.key !== 'despre') { const out = Math.hypot(D.x, D.z) || 1; x = D.x - D.x / out * (D.rad * .7 + 4); z = D.z - D.z / out * (D.rad * .7 + 4); } const sp = solve(x, z, .6); cam.wx = sp[0]; cam.wz = sp[1];
      cam.wy = Math.atan2(cam.wx, cam.wz); cam.wp = -.06; cam.goto = null; hint.textContent = L('hintWalk'); showHint(7);
    } else if (was === 'walk') { cam.tgt = [cam.wx - Math.sin(cam.wy) * 30, 6, cam.wz - Math.cos(cam.wy) * 30]; cam.dist = 62; cam.pitch = .3; cam.yaw = cam.wy; hint.textContent = L('hintOrbit'); showHint(5); }
  }
  let hintT = 0; const showHint = s => { hintT = s; hint.classList.add('on'); };
  /* ---------- tur ghidat ---------- */
  function startTour() {
    if (st.mode === 'intro') endIntro(); if (st.mode === 'walk') setMode('orbit'); st.tour = { i: 0, t: 0, dwell: reduced ? 9 : 8 }; B('tour').setAttribute('aria-pressed', 'true'); B('tour').querySelector('.tw-t').textContent = L('tourStop'); B('tour').querySelector('svg').innerHTML = IC.stop; tourGo();
  }
  const tourGo = () => { const D = W.D[ORDER[st.tour.i]]; st.tour.t = 0; select(D, { dur: 3.2 }); if (D.key === 'despre' && hy && !hy.running && !reduced) setTimeout(() => { if (st.tour && !closed) startHyper(); }, 2600); };
  function stopTour() { if (!st.tour) return; st.tour = null; B('tour').setAttribute('aria-pressed', 'false'); B('tour').querySelector('.tw-t').textContent = L('tour'); B('tour').querySelector('svg').innerHTML = IC.tour; }
  /* ---------- hiper-piramida ---------- */
  function startHyper() { if (!hy || hy.running) return; hy.start(); B('dim').setAttribute('aria-pressed', 'true'); updDim(3); }
  function toggleHyper() { if (!hy) return; if (hy.running) { hy.stop(); } else { startHyper(); if (st.mode === 'orbit' && !st.sel && cam.dist > 230) flyTo({ tgt: [0, 28, 0], yaw: cam.yaw, pitch: .3, dist: 130 }, 2.6); } B('dim').setAttribute('aria-pressed', hy.running ? 'true' : 'false'); }
  function updDim(n) { dimBox.hidden = !(hy && hy.running); dimBox.firstChild.textContent = L('dimNow', n); const g = dimBox.querySelector('.tw-dgo'); if (g) { const ok = !!W.chapters && n >= 4 && n <= 6; g.hidden = !ok; if (ok) { g.dataset.n = n; g.textContent = L('enterDim', n); } } }
  dimBox.addEventListener('click', e => { const g = e.target.closest('.tw-dgo'); if (g && !g.hidden) enterWorld(+g.dataset.n, 'home'); });
  /* ---------- intro: sigla StrING → particule → piramida 3D ---------- */
  function sampleLogo(img) { // eșantionare regulată (litere clare): ~1/2 din pixelii textului, ~1/3 din ai piramidei
    const c = doc.createElement('canvas'), w = c.width = img.naturalWidth, h = c.height = img.naturalHeight, g = c.getContext('2d'); g.drawImage(img, 0, 0); const d = g.getImageData(0, 0, w, h).data, out = []; rseed(7771);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (d[i + 3] <= 90) continue; const txt = y / h > .625; if (txt ? (x + y * 3) % 2 : (x + y * 2) % 3) continue; out.push({ x: x + .5 + (rnd() - .5) * .6, y: y + .5 + (rnd() - .5) * .6, r: d[i], g: d[i + 1], b: d[i + 2], w, h }); }
    return out;
  }
  function buildLogoParticles(pts) {
    const PBf = new PB(pts.length + 8), sc = INTRO.wide / pts[0].w, cx = 0, cy = 62, hs = PY_HALF * Math.SQRT2, apex = [0, PY_Y + PY_H, 0], arcs = [];
    for (const D of W.list) { if (D.key === 'despre') continue; const b = [D.x, D.anchorY + 4, D.z], mid = [(apex[0] + b[0]) / 2, 78 + D.id * 1.5, (apex[2] + b[2]) / 2]; arcs.push({ b, mid, c: D.c3 }); }
    const cor = [[hs, 0], [0, hs], [-hs, 0], [0, -hs]], tri = (c1, c2) => { let u = rnd(), v = rnd(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v, p = [apex[0] * w + c1[0] * u + c2[0] * v, apex[1] * w + PY_Y * (u + v), apex[2] * w + c1[1] * u + c2[1] * v]; return p; };
    rseed(4242);
    pts.forEach((p, i) => {
      const nx = (p.x / p.w - .5), ny = (p.y / p.h - .5), x0 = cx + nx * INTRO.wide, y0 = cy - ny * INTRO.wide * p.h / p.w, z0 = (rnd() - .5) * 3;
      const red = p.r > 170 && p.g < 100 && p.b < 100, blk = p.r < 70 && p.g < 70 && p.b < 70, txt = p.y / p.h > .625; let tg, col, sz = .9;
      if (txt) { const a = arcs[i % arcs.length], t = rnd(), u = 1 - t; tg = [u * u * apex[0] + 2 * u * t * a.mid[0] + t * t * a.b[0], u * u * apex[1] + 2 * u * t * a.mid[1] + t * t * a.b[1], u * u * apex[2] + 2 * u * t * a.mid[2] + t * t * a.b[2]]; col = red ? [1, .1, .1] : [.95, .86, .9]; sz = .62; }
      else if (red) { const k = Math.floor(rnd() * 4), f = rnd(), a = cor[k], b = cor[(k + 1) % 4], hw = (PY_HALF * (1 - (PLANE_Y - PY_Y) / PY_H) + .4) * Math.SQRT2 / hs; tg = [(a[0] + (b[0] - a[0]) * f) * hw, PLANE_Y, (a[1] + (b[1] - a[1]) * f) * hw]; col = [1, 0, 0]; sz = 1.1; }
      else if (blk) { tg = rnd() < .8 ? tri(cor[1], cor[2]) : tri(cor[3], cor[0]); col = [.2, .27, .6]; sz = .85; }
      else { tg = rnd() < .8 ? tri(cor[0], cor[1]) : tri(cor[2], cor[3]); col = [.96, .97, 1]; }
      const dl = clamp(.55 * rnd() + .45 * (p.y / p.h), 0, 1); PBf.add(x0, y0, z0, col, .95, sz, dl, tg[0], tg[1], tg[2]);
    });
    return PBf;
  }
  function beginIntro() {
    st.mode = 'intro'; st.introOn = true; st.introT = 0; introBox.hidden = false; B('skip').hidden = false; el.classList.add('tw-intro-on'); W.rise.fill(0); W.rise[0] = 1; hint.classList.remove('on');
    if (ptsItem) { ptsItem.hide = false; ptsItem.m = 0; ptsItem.asm = 0; ptsItem.alpha = 1; }
  }
  function endIntro() {
    if (!st.introOn) return; st.introOn = false; introBox.hidden = true; B('skip').hidden = true; el.classList.remove('tw-intro-on'); W.rise.fill(1); if (ptsItem) ptsItem.hide = true; const o = OV(); cam.tgt = o.tgt; cam.yaw = o.yaw; cam.pitch = o.pitch; cam.dist = o.dist; st.mode = 'orbit'; fl = null;
    hint.textContent = L('hintOrbit'); showHint(9); st.nextAuto = st.simT + 16; if (host.onIntroEnd) host.onIntroEnd();
  }
  const easeBack = u => { u = clamp(u, 0, 1); const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2); };
  function introStep(dt) {
    const T = st.introT += dt, ov = OV(), fit = Math.max(132, INTRO.wide * .62 / (Math.tan(cam.fov / 2) * asp()));
    // cameră: logo → vedere frontală a piramidei → vedere de ansamblu
    const KF = [{ t: 0, tgt: [0, 62, 0], yaw: 0, pitch: -.2, dist: fit * 1.05 }, { t: INTRO.hold, tgt: [0, 62, 0], yaw: .05, pitch: -.15, dist: fit * .92 }, { t: 9.6, tgt: [0, 30, 0], yaw: .16, pitch: .13, dist: 140 }, { t: INTRO.end, tgt: ov.tgt, yaw: ov.yaw, pitch: ov.pitch, dist: ov.dist }];
    let i = 0; while (i < KF.length - 2 && T > KF[i + 1].t) i++; const a = KF[i], b = KF[i + 1], u = ease(clamp((T - a.t) / (b.t - a.t), 0, 1));
    cam.tgt = [lerp(a.tgt[0], b.tgt[0], u), lerp(a.tgt[1], b.tgt[1], u), lerp(a.tgt[2], b.tgt[2], u)]; cam.yaw = lerp(a.yaw, b.yaw, u) + Math.sin(T * .5) * .02 * (T < INTRO.hold ? 1 : 0); cam.pitch = lerp(a.pitch, b.pitch, u); cam.dist = lerp(a.dist, b.dist, u);
    if (ptsItem) { ptsItem.asm = clamp((T - INTRO.asm[0]) / (INTRO.asm[1] - INTRO.asm[0]), 0, 1); ptsItem.scat = 150; ptsItem.m = ease(clamp((T - INTRO.morph[0]) / (INTRO.morph[1] - INTRO.morph[0]), 0, 1)); ptsItem.amp = 26; ptsItem.alpha = T < .2 ? T / .2 : 1 - sstep(10, 12.6, T); }
    // creșterea orașului: piramida, apoi cartierele (cărțile primele)
    W.rise[1] = easeBack((T - 8.2) / 2.2); const ob = { carti: 0, reviste: 1, proza: 2, ecoul: 3, stiinta: 4, arte: 5, media: 6, evenimente: 7, astro: 8, istoric: 9, stiri: 10, facebook: 11, muzica: 12, atlantykron: 13 };
    for (const k in ob) W.rise[W.D[k].id] = easeBack((T - (9.2 + ob[k] * .42)) / 2.1); W.rise[16] = easeBack((T - 10.4) / 3.2);
    introBox.style.opacity = String(sstep(.4, 1.6, T) * (1 - sstep(8.4, 10.2, T)));
    if (T >= INTRO.end) endIntro();
  }
  /* ---------- intrări: indicator, tastatură ---------- */
  const keys = new Set(); let drag = null; const ptrs = new Map(); let pinch0 = 0;
  const touchIdle = () => { st.idle = 0; };
  const canDrive = () => st.mode !== 'intro';
  cv.addEventListener('pointerdown', e => {
    if (!canDrive()) { endIntro(); return; } cv.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), btn: e.button, shift: e.shiftKey }); touchIdle(); stopFly(); st.tour && stopTour();
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); }
  });
  cv.addEventListener('pointermove', e => {
    const p = ptrs.get(e.pointerId);
    if (!p) {
      if (e.pointerType === 'mouse' && W && W.avatars && st.mode !== 'intro') { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, av = W.avatars.pick(rayAt(x, y)); if (av !== st.hovA) { st.hovA = av; cv.style.cursor = av ? 'pointer' : ''; tip.hidden = !av; if (av) tip.textContent = av.n + ' · ' + host.t(av.e); else if (W.interior) W.interior.hover = null; } if (av) { tip.style.left = clamp(x, 80, st.W - 80) + 'px'; tip.style.top = y + 'px'; return; } }
      if (st.in && e.pointerType === 'mouse' && W) { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, ry = rayAt(x, y), h = W.interior.pick(ry.o, ry.d), ex = h ? h.e : null; if (ex !== W.interior.hover) { W.interior.hover = ex; cv.style.cursor = ex ? 'pointer' : ''; tip.hidden = !ex; if (ex) tip.textContent = ex.p.t; } if (ex) { tip.style.left = clamp(x, 80, st.W - 80) + 'px'; tip.style.top = y + 'px'; } return; }
      if (e.pointerType === 'mouse' && W && st.mode !== 'intro') { const r = cv.getBoundingClientRect(), D = pickD(e.clientX - r.left, e.clientY - r.top); if (D !== st.hov) { st.hov = D; cv.style.cursor = D ? 'pointer' : ''; } } return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; touchIdle();
    if (ptrs.size >= 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch0 > 0 && st.mode === 'orbit') { cam.dist = clamp(cam.dist * pinch0 / d, 14, 900); } pinch0 = d; if (st.mode === 'orbit') pan(dx * .5, dy * .5); return; }
    if (st.mode === 'walk') { cam.face = null; cam.wy += dx * .004; cam.wp = clamp(cam.wp - dy * .004, -1.2, 1.2); return; }
    if (p.btn === 2 || p.shift || p.btn === 1) pan(dx, dy); else { cam.yaw -= dx * .0055; cam.pitch = clamp(cam.pitch + dy * .0055, -.04, 1.5); }
  });
  const pan = (dx, dy) => { const k = cam.dist * .0016, c = Math.cos(cam.yaw), s = Math.sin(cam.yaw); cam.tgt[0] += (-dx * c + dy * s * Math.sin(cam.pitch)) * k; cam.tgt[2] += (dx * s + dy * c * Math.sin(cam.pitch)) * k; const r = Math.hypot(cam.tgt[0], cam.tgt[2]); if (r > 420) { cam.tgt[0] *= 420 / r; cam.tgt[2] *= 420 / r; } };
  const up = e => {
    const p = ptrs.get(e.pointerId); if (!p) return; ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = 0; if (e.type === 'pointercancel') return;
    if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 7 && performance.now() - p.t0 < 450 && ptrs.size === 0) { const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; tapAt(x, y); }
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { e.preventDefault(); if (!canDrive()) return; touchIdle(); stopFly(); if (st.mode === 'walk') return; cam.dist = clamp(cam.dist * Math.exp(Math.sign(e.deltaY) * Math.min(Math.abs(e.deltaY), 120) * .0012), 14, 900); }, { passive: false });
  function tapAt(x, y) {
    if (W && W.avatars && st.mode !== 'intro') { const av = W.avatars.pick(rayAt(x, y)); if (av) { selectAuthor(av); return; } if (st.selA) deselectA(); }
    if (st.in) { const r = rayAt(x, y), h = W.interior.pick(r.o, r.d); if (h) { selectEx(h.e); return; } if (st.exSel) closeEx(); const g = groundAt(x, y); if (g && st.in.ok(g[0] - st.in.ox, g[1] - st.in.oz)) cam.goto = g; return; }
    if (st.mode === 'walk') { const g = groundAt(x, y); if (g && walkOK(g[0], g[1])) cam.goto = g; return; }
    const D = pickD(x, y); if (D) select(D); else if (st.sel) deselect();
  }
  addEventListener('keydown', onKey); addEventListener('keyup', onKeyUp);
  function onKeyUp(e) { keys.delete(e.key.toLowerCase()); }
  function onKey(e) {
    if (closed || e.altKey || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase(), tgtEl = e.target;
    if (k === 'escape') { e.preventDefault(); e.stopPropagation(); if (closePops()) return; if (st.mode === 'intro') endIntro(); else if (places.classList.contains('open')) { places.classList.remove('open'); B('list').setAttribute('aria-expanded', 'false'); } else if (st.selA) deselectA(); else if (st.in) { if (st.exSel) closeEx(); else leaveIn(); } else if (st.tour) stopTour(); else if (st.sel) deselect(); else if (st.mode === 'walk') setMode('orbit'); else exit(); return; }
    if (st.mode === 'intro') { if (k === ' ' || k === 'enter') { if (tgtEl === cv || tgtEl === doc.body) { e.preventDefault(); endIntro(); } } return; }
    if (tgtEl && /^(INPUT|SELECT|TEXTAREA)$/.test(tgtEl.tagName)) return;
    if (k === 'x') { if (!st.in) toggleHyper(); return; }
    if (k === 'e' && !st.in && st.sel && (tgtEl === cv || tgtEl === doc.body)) { enterIn(st.sel); return; }
    if (tgtEl !== cv && tgtEl !== doc.body) return;
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', 'w', 'a', 's', 'd', 'shift', '+', '=', '-', '_', 'pageup', 'pagedown'].includes(k)) { e.preventDefault(); keys.add(k); touchIdle(); stopFly(); st.tour && stopTour(); }
  }
  function keyStep(dt) {
    if (!keys.size) return; const kd = k => keys.has(k);
    if (st.mode === 'walk') {
      const sp = (kd('shift') ? 14 : 6.5) * dt, f = (kd('arrowup') || kd('w') ? 1 : 0) - (kd('arrowdown') || kd('s') ? 1 : 0), r = (kd('d') ? 1 : 0) - (kd('a') ? 1 : 0), tn = (kd('arrowright') ? 1 : 0) - (kd('arrowleft') ? 1 : 0);
      if (f || r || tn) cam.face = null; cam.wy -= tn * 1.7 * dt; if (f || r) { cam.goto = null; const fx = -Math.sin(cam.wy), fz = -Math.cos(cam.wy), rx = Math.cos(cam.wy), rz = -Math.sin(cam.wy); moveWalk(cam.wx + (fx * f + rx * r) * sp, cam.wz + (fz * f + rz * r) * sp); }
      return;
    }
    const yaw = ((kd('arrowleft') ? 1 : 0) - (kd('arrowright') ? 1 : 0)) * 1.3 * dt, pit = ((kd('arrowup') ? 1 : 0) - (kd('arrowdown') ? 1 : 0)) * 1.0 * dt, zm = ((kd('-') || kd('_') || kd('pagedown') ? 1 : 0) - (kd('+') || kd('=') || kd('pageup') ? 1 : 0)) * 1.1 * dt;
    cam.yaw += yaw; cam.pitch = clamp(cam.pitch + pit, -.04, 1.5); cam.dist = clamp(cam.dist * Math.exp(zm), 14, 900);
    const fw = ((kd('w') ? 1 : 0) - (kd('s') ? 1 : 0)) * cam.dist * .6 * dt, sd = ((kd('d') ? 1 : 0) - (kd('a') ? 1 : 0)) * cam.dist * .6 * dt; if (fw || sd) { const c = Math.cos(cam.yaw), s = Math.sin(cam.yaw); cam.tgt[0] += -s * fw + c * sd; cam.tgt[2] += -c * fw - s * sd; }
  }
  function moveWalk(nx, nz) {
    if (st.in) { const I = st.in; let lx = nx - I.ox, lz = nz - I.oz; if (!I.ok(lx, lz)) { if (I.ok(lx, cam.wz - I.oz)) lz = cam.wz - I.oz; else if (I.ok(cam.wx - I.ox, lz)) lx = cam.wx - I.ox; else return; } const s = I.solve(lx, lz, .5); if (I.ok(s[0], s[1])) { cam.wx = I.ox + s[0]; cam.wz = I.oz + s[1]; } if (I.exitAt(cam.wx - I.ox, cam.wz - I.oz)) leaveIn(); else if (I.portalAt) { const q = I.portalAt(cam.wx - I.ox, cam.wz - I.oz); if (q) usePortal(q); } return; }
    if (!walkOK(nx, nz)) { if (walkOK(nx, cam.wz)) nz = cam.wz; else if (walkOK(cam.wx, nz)) nx = cam.wx; else return; } const s = solve(nx, nz, .55); if (walkOK(s[0], s[1])) { cam.wx = s[0]; cam.wz = s[1]; } }
  /* ---------- bara de unelte ---------- */
  const closePops = () => { let any = false; for (const [b, p] of [['time', '.tw-timep'], ['help', '.tw-helpp']]) { const pp = $(p); if (!pp.hidden) { pp.hidden = true; B(b).setAttribute('aria-expanded', 'false'); any = true; } } return any; };
  const togglePop = (id, sel) => { const pp = $(sel), open = pp.hidden; closePops(); pp.hidden = !open; B(id).setAttribute('aria-expanded', open ? 'true' : 'false'); };
  B('exit').addEventListener('click', exit); B('skip').addEventListener('click', endIntro);
  B('out').addEventListener('click', () => leaveIn()); B('lv0').addEventListener('click', () => setLevel(0)); B('lv1').addEventListener('click', () => setLevel(1));
  B('tour').addEventListener('click', () => { if (st.in) return; if (st.tour) { stopTour(); flyTo(OV(), 2.4); deselect(); } else startTour(); });
  B('walk').addEventListener('click', () => { if (st.in) return; if (st.mode === 'intro') endIntro(); setMode(st.mode === 'walk' ? 'orbit' : 'walk'); });
  B('dim').addEventListener('click', () => { if (st.in) return; if (st.mode === 'intro') endIntro(); toggleHyper(); });
  B('time').addEventListener('click', () => togglePop('time', '.tw-timep'));
  B('help').addEventListener('click', () => togglePop('help', '.tw-helpp'));
  B('list').addEventListener('click', () => { const o = !places.classList.contains('open'); places.classList.toggle('open', o); B('list').setAttribute('aria-expanded', o ? 'true' : 'false'); if (o) places.querySelector('button').focus(); });
  B('pause').addEventListener('click', () => { st.paused = !st.paused; B('pause').setAttribute('aria-pressed', st.paused ? 'true' : 'false'); B('pause').querySelector('svg').innerHTML = IC[st.paused ? 'play' : 'pause']; });
  B('snd').addEventListener('click', () => { st.snd = !st.snd; B('snd').setAttribute('aria-pressed', st.snd ? 'true' : 'false'); if (st.snd) { soundOn(); if (audio) { audio.ctx.resume(); audio.out.gain.cancelScheduledValues(audio.ctx.currentTime); audio.out.gain.linearRampToValueAtTime(.75, audio.ctx.currentTime + 1.5); } } else soundOff(); syncMusic(); });
  B('q').addEventListener('click', () => { st.qMode = st.qMode === 'auto' ? 'high' : st.qMode === 'high' ? 'low' : 'auto'; if (st.qMode === 'high') st.tier = 2; else if (st.qMode === 'low') st.tier = 0; else st.tier = coarse ? 1 : 2; st.ema = 16; applyQuality(); });
  B('hr').addEventListener('input', () => { st.hour = +B('hr').value; B('hv').textContent = hh(st.hour); }); B('cy').addEventListener('change', () => { st.cycle = B('cy').checked; });
  const hh = h => String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor((h % 1) * 60)).padStart(2, '0');
  $('.tw-helpp').textContent = L('hintOrbit') + ' ' + L('hintWalk') + ' X: ' + L('dim') + '. Esc: ' + L('exit') + '.'; B('hv').textContent = hh(st.hour);
  /* ---------- hartă mică ---------- */
  function drawMap() {
    const g = mapC.getContext('2d'), w = mapC.width, h = mapC.height, c = w / 2, k = c * .92 / 345; g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(8,14,32,.78)'; g.beginPath(); g.arc(c, c, c - 1, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(120,170,255,.35)'; g.lineWidth = 1; for (const r of [58, 142, 229, 290]) { g.beginPath(); g.arc(c, c, r * k, 0, TAU); g.stroke(); } g.strokeStyle = 'rgba(40,110,170,.55)'; g.lineWidth = 8 * k * 1.6; g.beginPath(); g.arc(c, c, 289 * k, 0, TAU); g.stroke();
    for (const D of W.list) { g.fillStyle = D.hex; const s = D === st.sel ? 6 : 4; g.beginPath(); g.arc(c + D.x * k, c + D.z * k, s, 0, TAU); g.fill(); if (D === st.sel) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); } }
    const ex = st.mode === 'walk' ? cam.wx : cam.eye[0], ez = st.mode === 'walk' ? cam.wz : cam.eye[2], hd = st.mode === 'walk' ? cam.wy + PI : cam.yaw + PI; g.save(); g.translate(c + clamp(ex, -345, 345) * k, c + clamp(ez, -345, 345) * k); g.rotate(-hd + PI); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -7); g.lineTo(5, 5); g.lineTo(-5, 5); g.closePath(); g.fill(); g.restore();
  }
  mapC.addEventListener('click', e => { if (!ready || st.mode === 'intro') return; const r = mapC.getBoundingClientRect(), k = (mapC.width / 2) * .92 / 345, mx = ((e.clientX - r.left) / r.width * mapC.width - mapC.width / 2) / k, mz = ((e.clientY - r.top) / r.height * mapC.height - mapC.height / 2) / k; let b = null, bd = 1e9; for (const D of W.list) { const d = Math.hypot(D.x - mx, D.z - mz); if (d < bd) { bd = d; b = D; } } if (b && bd < 70) { stopTour(); select(b); } });
  /* ---------- actualizare pe cadru ---------- */
  function update(dt) {
    if (!st.paused) st.simT += dt; st.t = st.simT; if (st.cycle && !st.paused) { st.hour = (st.hour + dt * .09) % 24; B('hr').value = st.hour.toFixed(1); B('hv').textContent = hh(st.hour); }
    st.idle += dt; hintT -= dt; if (hintT < 0) hint.classList.remove('on');
    if (st.mode === 'intro') introStep(dt);
    else if (st.mode === 'walk') {
      keyStep(dt); if (cam.goto) { const dx = cam.goto[0] - cam.wx, dz = cam.goto[1] - cam.wz, d = Math.hypot(dx, dz); if (d < .6) cam.goto = null; else { const sp = Math.min(d, 7.5 * dt); moveWalk(cam.wx + dx / d * sp, cam.wz + dz / d * sp); if (!cam.face) cam.wy += angD(cam.wy, Math.atan2(-dx, -dz)) * Math.min(1, dt * 4); } }
      if (cam.face) { const e = cam.face, dx = e.c[0] - cam.wx, dz = e.c[2] - cam.wz, k = Math.min(1, dt * 3.2); cam.wy += angD(cam.wy, Math.atan2(-dx, -dz)) * k; cam.wp += (clamp(Math.atan2(e.c[1] - (cam.gyc + 1.7), Math.hypot(dx, dz) || 1), -1.1, 1.1) - cam.wp) * k; }
      if (st.in) cam.gyc += (W.interior.floorY(st.in, st.in.level) - cam.gyc) * Math.min(1, dt * 3.2);
    } else {
      keyStep(dt);
      if (fl) { fl.t += dt; const u0 = clamp(fl.t / fl.dur, 0, 1), u = ease(u0), a = fl.a, b = fl.b; cam.tgt = [lerp(a.tgt[0], b.tgt[0], u), lerp(a.tgt[1], b.tgt[1], u), lerp(a.tgt[2], b.tgt[2], u)]; cam.yaw = lerp(a.yaw, b.yaw, u); cam.pitch = lerp(a.pitch, b.pitch, u); cam.dist = lerp(a.dist, b.dist, u) + fl.arc * Math.sin(PI * u0); if (u0 >= 1) fl = null; }
      else if (st.tour) { cam.yaw += dt * .05; }
      else if (hy && hy.running && st.idle > 3 && !st.sel) { const k = 1 - Math.exp(-dt * .5); cam.tgt = [lerp(cam.tgt[0], 0, k), lerp(cam.tgt[1], 30, k), lerp(cam.tgt[2], 0, k)]; cam.dist = lerp(cam.dist, Math.min(cam.dist, 135), k); cam.yaw = lerp(cam.yaw, .45 + Math.sin(st.t * .22) * .2, k); cam.pitch = lerp(cam.pitch, .26, k); }
      if (st.tour && !fl) { st.tour.t += dt; if (st.tour.t > st.tour.dwell) { st.tour.i++; if (st.tour.i >= ORDER.length) { stopTour(); deselect(); flyTo(OV(), 3); } else tourGo(); } }
      if (!reduced && hy && !hy.running && !st.sel && !st.tour && st.mode === 'orbit' && st.simT > st.nextAuto && !st.paused) { startHyper(); st.nextAuto = st.simT + 170; }
    }
    if (st.selA && st.mode === 'orbit' && !fl) { const a = st.selA, k = 1 - Math.exp(-dt * 3); cam.tgt = [lerp(cam.tgt[0], a.x, k), lerp(cam.tgt[1], a.y + 1.2 * a.s, k), lerp(cam.tgt[2], a.z, k)]; }
    if (hy) { if (!hy.running && B('dim').getAttribute('aria-pressed') === 'true') { B('dim').setAttribute('aria-pressed', 'false'); dimBox.hidden = true; const bb = panel.querySelector('.tw-p4'); if (bb) bb.setAttribute('aria-pressed', 'false'); } else if (hy.running) { dimBox.hidden = false; const f = hy.dimF; dimBox.lastChild.style.setProperty('--p', (hy.tau / hy.total).toFixed(3)); } }
    // cameră → matrice
    let eye, tgt; if (st.mode === 'walk') { const gy = (st.in ? cam.gyc : gY(cam.wx, cam.wz)) + 1.7; eye = [cam.wx, gy, cam.wz]; tgt = [eye[0] - Math.sin(cam.wy) * Math.cos(cam.wp), eye[1] + Math.sin(cam.wp), eye[2] - Math.cos(cam.wy) * Math.cos(cam.wp)]; }
    else { const cp = Math.cos(cam.pitch); eye = [cam.tgt[0] + cam.dist * Math.sin(cam.yaw) * cp, cam.tgt[1] + cam.dist * Math.sin(cam.pitch), cam.tgt[2] + cam.dist * Math.cos(cam.yaw) * cp]; eye[1] = Math.max(eye[1], gY(eye[0], eye[2]) + 2.2); tgt = cam.tgt; }
    cam.eye = eye; cam.fov = st.mode === 'walk' ? 1.05 : .9; const narrow = st.W < 760, open = !panel.hidden, kx = open && !narrow ? (host.dir === 'rtl' ? -.2 : .2) : 0, ky = open && narrow ? .42 : 0, ks = Math.min(1, dt * 5 + (st.mode === 'intro' ? 1 : 0)); cam.shx += (kx - cam.shx) * ks; cam.shy += (ky - cam.shy) * ks;
    const proj = mat.persp(cam.fov, asp(), .5, 4200); proj[8] = cam.shx; proj[9] = -cam.shy; const view = mat.look(eye, tgt, [0, 1, 0]), vr = mat.look([0, 0, 0], [tgt[0] - eye[0], tgt[1] - eye[1], tgt[2] - eye[2]], [0, 1, 0]);
    cam.vp = mat.mul(proj, view); cam.ivp = mat.inv(cam.vp); cam.ivpSky = mat.inv(mat.mul(proj, vr));
    S.night = st.env ? st.env.night : 0; if (audio && st.snd) { audio.an.getByteFrequencyData(audio.buf); S.fft = audio.buf; }
    // ecranul cinematografului: coperți în succesiune
    const sc = W.screenTiles; if (sc && sc.length) { const i = Math.floor(st.t / 4) % sc.length, j = (i + 1) % sc.length, a = sc[i], b = sc[j]; R.scr.a = [a[0], a[1], 26, 14.6]; R.scr.b = [b[0], b[1], a[2] - a[0], a[3] - a[1]]; R.scr.mix = sstep(.78, 1, (st.t / 4) % 1); }
    S.eye = eye; S.inI = st.in;
    worldFrame(W, st.t, st.paused ? 0 : dt, S);
    if (st.in && st.in.world && st.in.evN !== st.in.evSeen) { const I = st.in; I.evSeen = I.evN; const sc = I.scene(I.evN - 1); if (sc) { showCap(L('part') + ' ' + sc.l, sc.t); sayLive(L('part') + ' ' + sc.l); } }
  }
  function placeLabels() { placeLabels0(); placeTags(); }
  const tagEls = [];
  function placeTags() {
    const A = W.avatars, list = []; if (A && st.mode !== 'intro') for (const a of A.vis) { if (a.d2 > (st.in ? 34 * 34 : 44 * 44)) break; list.push(a); if (list.length >= 6) break; }
    while (tagEls.length < list.length) { const b = doc.createElement('div'); b.className = 'tw-nt off'; lblBox.appendChild(b); tagEls.push({ b, a: null, on: false }); }
    tagEls.forEach((t, i) => {
      const a = list[i], sp = a ? toScr([a.x, a.y + (AV_HIP[a.l.legs] + 1.15) * a.s + (a.l.legs === 'hover' ? .2 : 0), a.z]) : null;
      if (!a || !sp || sp[0] < 0 || sp[0] > st.W || sp[1] < 30 || sp[1] > st.H) { if (t.on) { t.on = false; t.a = null; t.b.classList.add('off'); } return; }
      if (t.a !== a) { t.a = a; t.b.textContent = a.n; t.b.style.setProperty('--tw-c', hexOf(a.rgb)); } if (!t.on) { t.on = true; t.b.classList.remove('off'); }
      t.b.classList.toggle('hot', a === st.selA || a === st.hovA); t.b.style.transform = `translate3d(${sp[0].toFixed(1)}px,${sp[1].toFixed(1)}px,0) translate(-50%,-100%)`;
    });
  }
  function placeLabels0() {
    if (st.in) { for (const l of lbls) if (l.on) { l.on = false; l.b.classList.add('off'); } placeIn(); return; }
    const near = st.mode === 'walk' ? 160 : 1e9, boxes = []; let k = 0, cx = cam.eye[0], cz = cam.eye[2];
    const order = lbls.map(l => { let p = null; if (l.D) p = [l.D.x, l.D.anchorY * clamp(W.rise[l.D.id], 0, 1.15), l.D.z]; else if (hy && hy.active) p = null; else p = W.D.despre.marks[l.mk].p; return { l, p, d: p ? Math.hypot(p[0] - cx, p[1] - cam.eye[1], p[2] - cz) : 1e9 }; }).sort((a, b) => a.d - b.d);
    const hideAll = st.mode === 'intro' && st.introT < 9.2;
    for (const { l, p, d } of order) {
      let on = !!p && !hideAll; let sp = on ? toScr(p) : null; if (!sp || sp[0] < -40 || sp[0] > st.W + 40 || sp[1] < 30 || sp[1] > st.H + 20) on = false;
      if (on && l.mk !== undefined) on = d < 200 || st.sel === W.D.despre;
      if (on && l.D) { on = d < near && (d < 820 || l.D === st.sel); if (st.sel && l.D !== st.sel && st.mode !== 'orbit') on = false; }
      if (on) { const w = l.w || 90, rc = [sp[0] - w / 2 - 4, sp[1] - 30, sp[0] + w / 2 + 4, sp[1] + 2]; for (const q of boxes) if (rc[0] < q[2] && rc[2] > q[0] && rc[1] < q[3] && rc[3] > q[1] && !(l.D && l.D === st.sel)) { on = false; break; } if (on) boxes.push(rc); }
      if (on !== l.on) { l.on = on; l.b.classList.toggle('off', !on); l.b.tabIndex = -1; }
      if (on) { l.b.style.transform = `translate3d(${sp[0].toFixed(1)}px,${sp[1].toFixed(1)}px,0) translate(-50%,-100%)`; const hot = l.D && (l.D === st.hov || l.D === st.sel); if (hot !== l.hot) { l.hot = hot; l.b.classList.toggle('hot', !!hot); } }
    }
  }
  const hlId = () => st.hovA ? st.hovA.id : st.selA ? st.selA.id : st.in ? -1 : st.hov ? st.hov.id : st.sel ? st.sel.id : -1;
  function draw() {
    if (!R || !W) return; const env = st.env = st.in && st.in.env ? st.in.env : st.in && INENV ? INENV : envAt(st.hour); if (!st.in) env.fogD *= st.mode === 'walk' ? .8 : .42;
    R.render({ cam, env, time: st.t, hl: hlId(), bloomK: st.in ? .8 : 1, rise: W.rise, fade: st.mode === 'intro' ? clamp(st.introT / 1.2, 0, 1) : 1, vig: .55 });
  }
  let last = 0;
  function frame(now) {
    raf = requestAnimationFrame(frame); if (closed || doc.hidden || !ready) { last = now; return; }
    let dt = Math.min(.05, (now - (last || now)) / 1000); last = now; update(dt); draw(); placeLabels(); st.frames++;
    if (st.frames % 3 === 0) drawMap();
    st.ema = st.ema * .94 + dt * 1000 * .06; st.qTimer -= dt;
    if (st.qMode === 'auto' && st.frames > 90 && st.qTimer < 0 && st.tier > 0 && st.ema > 27) { st.tier--; st.qTimer = 4; st.ema = 16; applyQuality(); say(L('lowq')); }
  }
  addEventListener('resize', onResize); function onResize() { if (R) { applyQuality(); measureLabels(); } }
  /* ---------- pornire ---------- */
  async function boot() {
    try { R = Renderer(cv); } catch (e) { R = null; if (window.console) console.error(e); }
    if (!R) { fail(); return; }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); }, false);
    st.W = el.clientWidth || innerWidth; st.H = el.clientHeight || innerHeight; applyQuality();
    const bar = loadBox.querySelector('b'); bar.style.width = '12%'; await new Promise(r => setTimeout(r, 20));
    const imgs = [];
    if (host.atlasUrl && man) { const im = new Image(); im.decoding = 'async'; im.src = host.atlasUrl; imgs.push(im.decode().then(() => { try { R.setAtlas(im); atlasOK = true; } catch { } }, () => { })); }
    let logoImg = null, lu = host.logoUri || LOGO_URI; if (lu) { logoImg = new Image(); logoImg.src = lu; imgs.push(logoImg.decode().catch(() => { logoImg = null; })); }
    bar.style.width = '30%'; try { W = World(R, groups, man || { tw: 96, th: 128, cols: 1, rows: 1, w: 96, h: 128, t: {} }); worldFinalize(W); } catch (e) { if (window.console) console.error(e); fail(); return; }
    bar.style.width = '70%'; await Promise.all(imgs); bar.style.width = '100%';
    inst.W = W; if (W.chapters) W.chapters.T = (x, ...a) => host.t(x, ...a); hy = W.hyper; hy.onDim = n => { updDim(n); sayLive(L('dimNow', n)); };
    if (logoImg && logoImg.naturalWidth) { try { logoPts = sampleLogo(logoImg); const pb = buildLogoParticles(logoPts); ptsItem = { mesh: R.ptsMesh(pb), m: 0, asm: 0, scat: 150, amp: 26, alpha: 1, hide: true }; R.pts.push(ptsItem); } catch (e) { if (window.console) console.error(e); ptsItem = null; } }
    buildLabels(); loadBox.hidden = true; ready = true; hint.textContent = L('hintOrbit'); { const o = OV(); cam.tgt = o.tgt; cam.yaw = o.yaw; cam.pitch = o.pitch; cam.dist = o.dist; }
    const start = host.startKey && W.D[host.startKey], dimStart = W.chapters && host.startDim !== undefined && host.startDim !== null && host.startDim !== '' && isFinite(+host.startDim) ? +host.startDim : -1;
    if (reduced || host.skipIntro || start || dimStart >= 0 || !ptsItem) { st.mode = 'orbit'; el.classList.remove('tw-intro-on'); W.rise.fill(1); st.nextAuto = st.simT + 16; showHint(9); if (start) select(start, { dur: .01 }); }
    else beginIntro();
    if (start && host.startIn && W.interior) enterIn(start, 0, true); else if (dimStart >= 0) enterWorld(dimStart, 'home', true);
    update(1 / 60); draw(); placeLabels(); drawMap(); cv.focus({ preventScroll: true });
    if (!manual) raf = requestAnimationFrame(frame);
    if (host.onReady) host.onReady(inst);
  }
  function fail() { loadBox.hidden = true; if (host.onFail) host.onFail(); close(); }
  inst.step = (sec, h = 1 / 30) => { let n = Math.ceil(sec / h); for (let i = 0; i < n; i++) update(Math.min(h, sec - i * h)); };
  inst.draw = () => { draw(); placeLabels(); drawMap(); };
  inst.enterWorld = (n, how) => enterWorld(n, how || 'home', true); inst.usePortal = usePortal; inst.enterIn = (k, lv = 0) => enterIn(W.D[k], lv, true); inst.leaveIn = () => leaveIn(true); inst.setLevel = setLevel; inst.selectEx = i => { if (st.in) selectEx(st.in.ex[i]); };
  inst.selectActor = i => { if (st.in && st.in.actors[i]) selectAuthor(st.in.actors[i]); }; inst.moveWalk = moveWalk; inst.cap = cap; inst.syncMusic = syncMusic; inst.showCap = showCap; inst.inPlaces = inPlaces; inst.selectAuthor = k => { if (W && W.avatars && W.avatars.by[k]) selectAuthor(W.avatars.by[k]); }; inst.tapAt = tapAt; inst.rayAt = rayAt;
  inst.st = st; inst.cam = cam; inst.select = select; inst.setMode = setMode; inst.startHyper = startHyper; inst.startTour = startTour; inst.endIntro = endIntro; inst.flyTo = flyTo;
  function exit(silent) { if (host.onExit) host.onExit(silent === true); else close(); }
  function close() {
    if (closed) return; closed = true; try { if (mus) { mus.pause(); mus.removeAttribute('src'); mus.load(); mus = null; } } catch { } clearTimeout(capT); cancelAnimationFrame(raf); removeEventListener('keydown', onKey); removeEventListener('keyup', onKeyUp); removeEventListener('resize', onResize);
    try { if (audio) { audio.ctx.close(); } } catch { } try { if (R) R.dispose(); } catch { } el.remove(); doc.documentElement.classList.remove('tw-open'); for (const c of inert) c.inert = false;
  }
  boot();
  return inst;
}
window.StrINGTown = { open: openTown, supported: townSupported, RO, ORDER, DEF_TAGS: DEF.map(d => [d[0], d[6]]) };
