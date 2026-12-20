/* ===== Orășelul științelor — lumea: mediu (zi/noapte), teren, drumuri, lac, centrul cu piramida StrING, țesutul urban, dinamica ===== */
// [cheie, id, inel (0 centru · A · B · I insulă), unghi°, rază amprentă, culoare, etichete (slug), emisfera de ancorare y]
const DEF = [
  ['despre', 1, 0, 0, 46, '#ff0000', ['despre', 'echipa-de-conducere', 'contact']],
  ['carti', 2, 'A', 90, 38, '#ffb547', ['carti', 'volume', 'antologie', 'printre-inteligente']],
  ['reviste', 3, 'A', 141.43, 36, '#ff5d73', ['reviste', 'revista-string']],
  ['proza', 4, 'A', 192.86, 36, '#6ee7b7', ['proza', 'poezie', 'fantastic', 'sf', 'science-fiction', 'sci-fi', 'fantasy', 'texte']],
  ['ecoul', 5, 'A', 244.29, 36, '#c084fc', ['ecoul-stringurilor']],
  ['stiinta', 6, 'A', 295.71, 36, '#38d9ff', ['infinit', 'stiinta', 'eseuri', 'dincolo-de-orizont', 'teoria-coardelor']],
  ['arte', 7, 'A', 347.14, 34, '#ff7ad9', ['arte', 'pictura', 'arte-vizuale']],
  ['media', 8, 'A', 38.57, 36, '#5b8cff', ['media', 'video', 'film', 'filme-atlantykron']],
  ['evenimente', 10, 'B', 30, 40, '#ff8a3d', ['eveniment', 'string-30-de-ani', 'string-35-de-ani', 'centenarium-string', 'spatiu-timp-string-37', 'cuantic-string-38', 'nemurirea-string-39']],
  ['astro', 11, 'B', 90, 40, '#8b8bff', ['clubul-astrelor', 'astronomie', 'ares', 'astrofest']],
  ['istoric', 12, 'B', 150, 40, '#ffd86b', ['istoric', 'generatia-string', 'generatia-urmatoare', 'membrii', 'membrii-fondatori', 'cenaclul-string', 'veteranii-atlantykron']],
  ['stiri', 13, 'B', 210, 40, '#9ad1ff', ['stiri']],
  ['facebook', 14, 'B', 270, 38, '#6aa9ff', ['facebook']],
  ['muzica', 9, 'B', 330, 38, '#2ee59d', ['muzica', 'audio']],
  ['atlantykron', 15, 'I', 60, 44, '#2dd4bf', ['atlantykron', 'centrul-string-la-atlantykron']]
];
const RING_R = { 0: 0, A: 100, B: 185, I: 290 };
const FABRIC = 16, ROADS_R = [58, 142, 229], LAKE0 = 236, LAKE1 = 343, PY_H = 46, PY_HALF = 20, PY_Y = 2.4, PLANE_Y = PY_Y + PY_H / 3;
const gY = (x, z) => { const r = Math.hypot(x, z); return r < 28.5 ? 2.4 : r < 36 ? 2.4 * (36 - r) / 7.5 : 0; }; // înălțimea terenului (podium)

/* ---------- mediu: culori și lumină după înălțimea soarelui ---------- */
const ENV_KEYS = [
  { e: -.35, zen: [.006, .012, .04], hor: [.03, .05, .12], sky: [.10, .14, .30], gnd: [.03, .04, .07], fog: [.03, .05, .11], lCol: [.30, .36, .62], amb: 1.0 },
  { e: -.12, zen: [.03, .05, .16], hor: [.30, .16, .28], sky: [.16, .20, .40], gnd: [.05, .05, .09], fog: [.15, .10, .20], lCol: [.50, .40, .62], amb: .95 },
  { e: -.02, zen: [.07, .12, .34], hor: [.95, .48, .28], sky: [.30, .34, .55], gnd: [.12, .09, .10], fog: [.55, .30, .27], lCol: [1.0, .60, .36], amb: 1.0 },
  { e: .10, zen: [.14, .30, .70], hor: [.95, .70, .52], sky: [.45, .55, .80], gnd: [.28, .24, .22], fog: [.72, .62, .58], lCol: [1.1, .85, .60], amb: 1.05 },
  { e: .35, zen: [.16, .38, .80], hor: [.62, .78, .95], sky: [.55, .70, .95], gnd: [.35, .36, .38], fog: [.62, .74, .90], lCol: [1.15, 1.05, .90], amb: 1.10 },
  { e: .85, zen: [.14, .34, .78], hor: [.60, .76, .96], sky: [.55, .70, .97], gnd: [.38, .40, .42], fog: [.60, .74, .92], lCol: [1.2, 1.15, 1.05], amb: 1.15 }
];
const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
function envAt(hour) {
  const a = (hour - 6) / 12 * PI, sd = nrm3([-Math.cos(a) * .92, Math.sin(a) * .9 + .06, -.38 * Math.cos(a) + .28]);
  const e = sd[1]; let i = 0; while (i < ENV_KEYS.length - 2 && e > ENV_KEYS[i + 1].e) i++;
  const A = ENV_KEYS[i], B = ENV_KEYS[i + 1], t = clamp((e - A.e) / (B.e - A.e), 0, 1), M = k => mix3(A[k], B[k], t);
  const night = 1 - sstep(-.16, .08, e), moon = nrm3([-sd[0] * .8 + .1, Math.abs(sd[1]) * .8 + .22, -sd[2] * .8 + .45]);
  const sun = e > -.04;
  return { zen: M('zen'), hor: M('hor'), sky: M('sky'), gnd: M('gnd'), fog: M('fog'), lCol: M('lCol'), ambI: lerp(A.amb, B.amb, t) * (1 + .25 * night), sunDir: sd, moonDir: moon, night, aur: .6 * night, sunUp: sun,
    lDir: sun ? sd : moon, fogD: lerp(.0015, .0022, night), grade: mix3([1, 1, 1], [.96, 1.0, 1.1], night), bth: lerp(.62, .42, night), e };
}

/* ---------- utilitare de construcție ---------- */
const polar = (r, deg) => [r * Math.cos(deg * PI / 180), r * Math.sin(deg * PI / 180)];
const rr = (a, b) => a + (b - a) * rnd();
const pick = a => a[Math.floor(rnd() * a.length) % a.length];
const hexa = (h, k = 1) => { const c = hex3(h); return [c[0] * k, c[1] * k, c[2] * k]; };

function World(R, groups, atlas) {
  const W = { R, groups, atlas, vb: new VB(1 << 17), tA: new VB(1 << 13), tB: new VB(1 << 13), lb: new LB(1 << 14), parts: [], ticks: [], cols: [], walks: [], D: {}, list: [], rise: new Float32Array(32).fill(1), shows: [], flashes: [] };
  W.dynVB = new VB(1 << 17); W.dynTA = new VB(1 << 15); W.dynTB = new VB(1 << 14); W.dynLB = new LB(1 << 14); W.spr = new PB(1 << 12);
  /* ---- cartiere ---- */
  rseed(20261220);
  for (const [key, id, ring, deg, rad, col, tags] of DEF) {
    const r = RING_R[ring], [x, z] = r ? polar(r, deg) : [0, 0], ang = deg * PI / 180, G = groups[key] || { n: 0, posts: [] };
    const D = { key, id, ring, deg, ang, x, z, rad, col, hex: col, c3: hex3(col), tags, G, h: 30, anchorY: 24, xf: mat.trs(x, 0, z, 0, -ang, 0) };
    if (!r) D.xf = mat.id(), D.ang = 0;
    D.m = (c, e = 0, k = 0, a = 0, s = 0) => Mt(c, e, k, D.id, a, s);
    D.w = (lx, lz) => { const c = Math.cos(D.ang), s = Math.sin(D.ang); return [D.x + lx * c - lz * s, D.z + lx * s + lz * c]; }; // local → world (xz)
    D.pick = { x, z, r: rad, h: 90 };
    W.D[key] = D; W.list.push(D);
  }
  W.byId = []; for (const D of W.list) W.byId[D.id] = D;
  const vbs = () => [W.vb, W.tA, W.tB, W.lb];
  W.local = (D, fn) => { const B = vbs(); for (const b of B) b.push(D.xf); W.lb.did = D.id; fn(); for (const b of B) b.pop(); W.lb.did = 0; };
  for (const D of W.list) {
    D.col = (lx, lz, r) => { const [x, z] = D.w(lx, lz); W.cols.push({ t: 'c', x, z, r }); };
    D.obb = (lx, lz, hx, hz, rot = 0) => { const [x, z] = D.w(lx, lz), a = D.ang + rot; W.cols.push({ t: 'b', x, z, hx, hz, c: Math.cos(a), s: Math.sin(a) }); };
    D.walkL = (pts, n, closed = true) => { W.walk(pts.map(p => D.w(p[0], p[1])), n, closed); W.walks[W.walks.length - 1].D = D; };
    D.ring = (cx, cz, r, k = 24) => Array.from({ length: k }, (_, i) => [cx + Math.cos(TAU * i / k) * r, cz + Math.sin(TAU * i / k) * r]);
  }
  W.tile = idx => { const A = W.atlas; if (!A || idx === undefined || idx === null) return null; const c = idx % A.cols, r = Math.floor(idx / A.cols), e = 1.4; return [(c * A.tw + e) / A.w, (r * A.th + e) / A.h, ((c + 1) * A.tw - e) / A.w, ((r + 1) * A.th - e) / A.h]; };
  W.tileOf = slug => (W.atlas && W.atlas.t && W.atlas.t[slug] !== undefined) ? W.atlas.t[slug] : undefined;
  // pătrat cu copertă din atlas: a stânga-jos, b dreapta-jos, c dreapta-sus, d stânga-sus
  W.cover = (vb, a, b, c, d, n, m, tile) => { const t = tile || [0, 0, 1, 1]; vb.q(a, b, c, d, n, m, t[0], t[3], t[2], t[1]); };
  /* ---- piese animate: mesh propriu + matrice de model pe cadru ---- */
  W.part = (D, o) => {
    const vb = new VB(o.cap || 1024); const pv = o.pivot || [0, 0, 0]; vb.reset(); o.build(vb, D);
    const it = { mesh: R.mesh(vb), base: mat.mul(D ? D.xf : mat.id(), mat.trs(pv[0], pv[1], pv[2])), model: null, upd: o.upd, hide: false };
    it.model = it.base; (o.list === 'A' ? R.transA : o.list === 'B' ? R.transB : R.opaque).push(it); W.parts.push(it); return it;
  };
  W.cyl = (x, z, r) => { W.cols.push({ t: 'c', x, z, r }); };
  W.obb = (x, z, hx, hz, rot) => { W.cols.push({ t: 'b', x, z, hx, hz, c: Math.cos(rot), s: Math.sin(rot) }); };
  W.walk = (pts, n, closed = true) => { let len = 0; const L = [0]; const P = pts.slice(); if (closed) P.push(P[0]); for (let i = 1; i < P.length; i++) { len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(len); } W.walks.push({ P, L, len, n, closed }); };
  /* ---- teren, drumuri, lac, orizont ---- */
  const vb = W.vb, tA = W.tA, tB = W.tB, lb = W.lb;
  const gnd = Mt('#0b1627', 0, K.GROUND), water = Mt('#0c3a5c', 0, K.WATER), road = Mt('#0d121b', 0, K.ROAD), side = Mt('#1a2440', 0, K.MARBLE), shore = Mt('#162038', 0, K.MARBLE);
  disc(vb, 0, 0, 0, LAKE0 + 1, 144, gnd); ring(vb, 0, 0, 0, LAKE1 - 1, 1900, 144, gnd);
  ring(vb, 0, -.5, 0, LAKE0, LAKE1, 168, water);
  cyl(vb, 0, -.6, 0, LAKE0 + .25, LAKE0 + .25, .7, 144, shore, { top: false }); cyl(vb, 0, -.6, 0, LAKE1 - .25, LAKE1 - .25, .7, 144, shore, { top: false });
  // podium central
  cyl(vb, 0, 0, 0, 36, 32.4, 1.3, 72, W.D.despre.m('#101a2e', 0, K.MARBLE), { bot: false });
  cyl(vb, 0, 1.3, 0, 32.4, 28.5, 1.1, 72, W.D.despre.m('#16223c', 0, K.MARBLE), { bot: false });
  // inele rutiere + trotuare
  for (const r of ROADS_R) {
    const P = []; for (let i = 0; i < 160; i++) { const t = TAU * i / 160; P.push([Math.cos(t) * r, Math.sin(t) * r]); }
    strip(vb, P, 9, .04, road, true);
    for (const o of [-6.2, 6.2]) { const Q = P.map(p => { const l = Math.hypot(p[0], p[1]); return [p[0] * (r + o) / l, p[1] * (r + o) / l]; }); strip(vb, Q, 3.2, .06, side, true); }
  }
  // bulevarde radiale (între cartiere)
  const avs = [];
  for (let k = 0; k < 7; k++) avs.push([90 + 25.71 + k * 51.43, 46, 142]);
  for (let k = 0; k < 6; k++) avs.push([k * 60, 142, 238 + (k === 1 ? 8 : 0)]);
  for (const [dg, r0, r1] of avs) {
    const c = Math.cos(dg * PI / 180), s = Math.sin(dg * PI / 180), n = Math.ceil((r1 - r0) / 20), P = []; for (let i = 0; i <= n; i++) { const r = lerp(r0, r1, i / n); P.push([c * r, s * r]); }
    strip(vb, P, 9, .045, road, false);
    for (const o of [-6.2, 6.2]) strip(vb, P.map(p => [p[0] - s * o, p[1] + c * o]), 3.2, .065, side, false);
  }
  // podurile peste lac către țărmul exterior și insulă; autostrăzi către orizont
  for (let k = 0; k < 6; k++) {
    const dg = k * 60, c = Math.cos(dg * PI / 180), s = Math.sin(dg * PI / 180), P = [];
    for (let i = 0; i <= 12; i++) { const r = lerp(LAKE0 - 6, LAKE1 + 460, i / 12 * 1); P.push([c * r, s * r]); }
    if (k === 1) { const Q = [[c * (LAKE0 - 6), s * (LAKE0 - 6)], [c * 290, s * 290]], b1 = Mt('#202c48', 0, K.METAL); strip(vb, Q, 8, .12, road, false); for (const o of [-4.4, 4.4]) { const a = [c * (LAKE0 - 4) - s * o, 1.0, s * (LAKE0 - 4) + c * o], bb = [c * 248 - s * o, 1.0, s * 248 + c * o]; lb.did = 0; lb.seg(a, bb, [.3, .9, .8], .85, 0); } for (let r = LAKE0 + 2; r < 248; r += 6) box(vb, c * r, -1.2, s * r, 3.2, 2.6, 9, b1); continue; }
    const b = Mt('#202c48', 0, K.METAL); strip(vb, P, 9, .12, road, false);
    for (const o of [-4.9, 4.9]) { const a = [c * (LAKE0 - 4) - s * o, 1.0, s * (LAKE0 - 4) + c * o], bb = [c * (LAKE1 + 4) - s * o, 1.0, s * (LAKE1 + 4) + c * o]; lb.did = 0; lb.seg(a, bb, [.3, .8, 1], .85, 0); }
    for (let r = LAKE0; r < LAKE1; r += 26) { const x = c * r, z = s * r; box(vb, x, -1.5, z, 3.4, 3.3, 11, b); box(vb, x - s * 5.6, 1.7, z + c * 5.6, .22, 3.2, .22, b); box(vb, x + s * 5.6, 1.7, z - c * 5.6, .22, 3.2, .22, b); }
  }
  // orizont: dealuri joase întunecate
  const hillM = Mt('#0a1226', 0, K.PLAIN, 0, 0, 255);
  for (let i = 0; i < 44; i++) { const a = TAU * i / 44 + rnd() * .1, r = rr(640, 900), h = rr(50, 170), w = rr(90, 190); cyl(vb, Math.cos(a) * r, -4, Math.sin(a) * r, w, w * rr(.05, .22), h, pick([5, 6, 7]), hillM, { bot: false }); }
  // insula Atlantykron: țărm în pantă
  { const I = W.D.atlantykron; cyl(vb, I.x, -.55, I.z, I.rad + 3.5, I.rad, .6, 64, Mt('#10303a', 0, K.MARBLE)); disc(vb, I.x, .06, I.z, I.rad, 64, Mt('#0e2a2a', 0, K.GROUND)); }
  /* ---- umbre moi (blob) ---- */
  W.shadow = (x, z, w, d, sq = 1, y = .08) => { const m = Mt('#000000', 0, K.SHADOW, 0, sq ? 1 : 0); tA.q([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2], [0, 1, 0], m, -1, -1, 1, 1); };
  W.lampAt = (D, x, z, yaw = 0, ht = 5.2, col = '#ffd9a0') => { // stâlp de iluminat
    const id = D ? D.id : FABRIC, mp = Mt('#222a3c', 0, K.METAL, id), ml = Mt(col, 1, K.LAMP, id);
    vb.push(mat.trs(x, 0, z, 0, yaw, 0)); box(vb, 0, ht / 2, 0, .16, ht, .16, mp); box(vb, .55, ht - .1, 0, 1.2, .1, .1, mp); box(vb, 1.05, ht - .22, 0, .7, .14, .36, ml); vb.pop();
  };
  W.treeAt = (x, z, h = rr(4.5, 8), id = FABRIC, tint = 0) => {
    const tr = Mt('#2b1f1a', 0, K.PLAIN, id), lf = Mt(tint ? [.14 + tint * .1, .5, .35] : [.12 + rnd() * .1, .42 + rnd() * .18, .24 + rnd() * .12], 0, K.LEAF, id, 0, 0);
    cyl(vb, x, 0, z, .16, .11, h * .38, 5, tr, { top: false });
    if (rnd() < .5) { cyl(vb, x, h * .28, z, h * .42, h * .06, h * .78, 6, lf, { top: false }); cyl(vb, x, h * .5, z, h * .3, .02, h * .55, 6, lf, { top: false }); } else sphere(vb, x, h * .66, z, h * .36, 7, lf);
    W.shadow(x, z, h * .8, h * .8, 0);
  };
  /* ---- centrul: piramida StrING + planul cunoașterii ---- */
  buildCenter(W);
  /* ---- cartiere ---- */
  for (const D of W.list) { const f = BUILD[D.key]; if (f) { rseed(1000 + D.id * 77); f(W, D, D.G); } }
  /* ---- țesut urban, lămpi, copaci ---- */
  buildFabric(W);
  /* ---- „coardele”: din vârful piramidei către fiecare cartier (impulsuri care călătoresc) ---- */
  for (const D of W.list) { if (D.key === 'despre') continue; lb.did = D.id; const a = [0, PY_Y + PY_H, 0], b = [D.x, D.anchorY + 4, D.z], mid = [(a[0] + b[0]) / 2, 78 + D.id * 1.5, (a[2] + b[2]) / 2], P = []; for (let i = 0; i <= 40; i++) { const t = i / 40, u = 1 - t; P.push([u * u * a[0] + 2 * u * t * mid[0] + t * t * b[0], u * u * a[1] + 2 * u * t * mid[1] + t * t * b[1], u * u * a[2] + 2 * u * t * mid[2] + t * t * b[2]]); } lb.poly(P, D.c3, .85, 34 + D.id * 2.4, false); } lb.did = 0;
  W.interior = Interiors(W);
  W.hyper = Hyper(W);
  W.avatars = Avatars(W, groups);
  W.chapters = typeof Chapters === 'function' && typeof CH_DIMS !== 'undefined' ? Chapters(W, W.interior, W.avatars) : null;
  return W;
}

/* ---------- centrul: piramida StrING (culorile siglei oficiale) + planul cunoașterii la 1/3 de la bază ---------- */
const LOGO = { black: '#000000', white: '#ffffff', red: '#ff0000', grey: '#a3a3a3' }; // culorile măsurate din sigla oficială
function buildCenter(W) {
  const D = W.D.despre, vb = W.vb, lb = W.lb, lc = W.planeLB = new LB(1 << 13); lc.did = 1;
  const black = D.m(LOGO.black, 0, K.OBSID, 1), white = D.m(LOGO.white, 0, K.PEARL, 1), grey = D.m(LOGO.grey, 0, K.MARBLE);
  // piramida și planul sunt piese separate: se ascund când piramida se transformă în 4D și mai mult
  W.pyPart = W.part(D, { cap: 256, build: v => pyramid(v, 0, PY_Y, 0, PY_HALF, PY_H, [black, white, black, white], PI / 4) });
  vb.push(mat.trs(0, PY_Y, 0, 0, PI / 4, 0)); box(vb, 0, .16, 0, 41.2, .32, 41.2, grey); vb.pop();
  W.shadow(0, 0, 78, 78, 1, .1); W.cols.push({ t: 'c', x: 0, z: 0, r: 29 });
  const hi = PY_HALF * (1 - (PLANE_Y - PY_Y) / PY_H) + .35, ho = 33, rm = D.m(LOGO.red, .55, K.REDPL, 1), frame = (h, y) => { const P = []; for (let k = 0; k < 4; k++) { const a = PI / 2 + k * PI / 2, R = h * Math.SQRT2; P.push([R * Math.cos(a), y, R * Math.sin(a)]); } return P; };
  const O = frame(ho, PLANE_Y), I = frame(hi, PLANE_Y);
  W.platePart = W.part(D, { list: 'A', cap: 256, build: v => { for (let k = 0; k < 4; k++) { const a = O[k], b = O[(k + 1) % 4], c = I[(k + 1) % 4], d = I[k]; v.q(a, b, c, d, [0, 1, 0], rm, 0, 0, 1, 1); } } });
  lc.poly(O, [1, 0, 0], 1, 0, true); lc.poly(I, [1, .35, .35], .95, 0, true);
  for (const h of [50, 80, 125, 190]) { const P = frame(h, PLANE_Y); for (let k = 0; k < 4; k++) { const a = P[k], b = P[(k + 1) % 4], L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.floor(L / 10); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + .62) / n; lc.seg([lerp(a[0], b[0], t0), PLANE_Y, lerp(a[2], b[2], t0)], [lerp(a[0], b[0], t1), PLANE_Y, lerp(a[2], b[2], t1)], [1, 0, 0], .9, -1); } } }
  // cota „1/3 · 2/3”: planul cunoașterii la o treime de la bază și două treimi de vârf
  { const P0 = [0, PY_Y, PY_HALF * Math.SQRT2], P1 = [0, PY_Y + PY_H, 0], off = [0, 1.7, 2.8], at = s => [P0[0] + (P1[0] - P0[0]) * s + off[0], P0[1] + (P1[1] - P0[1]) * s + off[1], P0[2] + (P1[2] - P0[2]) * s + off[2]];
    lc.seg(at(0), at(1 / 3), [1, 0, 0], 1, 0); lc.seg(at(1 / 3), at(1), [1, 1, 1], .95, 0);
    for (const s of [0, 1 / 3, 1]) { const p = at(s); lc.seg([p[0] - 1.6, p[1], p[2]], [p[0] + 1.6, p[1], p[2]], s === 1 / 3 ? [1, 0, 0] : [1, 1, 1], 1, 0); const q = [P0[0], P0[1] + (P1[1] - P0[1]) * s, P0[2] + (P1[2] - P0[2]) * s]; lc.seg(q, p, [.6, .6, .6], .4, 0); }
    const m1 = at(1 / 6), m2 = at(2 / 3); D.marks = [{ t: '1/3', p: [m1[0] + 2.6, m1[1], m1[2] + 1.2], c: LOGO.red }, { t: '2/3', p: [m2[0] + 2.6, m2[1], m2[2] + 1.2], c: LOGO.white }]; }
  // „ochiul” siglei și inele de unde pe platou
  { const P = []; for (let i = 0; i < 160; i++) { const t = TAU * i / 160; P.push([Math.cos(t) * 41, .35, Math.sin(t) * 25]); } lb.did = 1; lb.poly(P, [1, 0, 0], 1, 26, true); for (let i = 0; i < 160; i++) { const t = TAU * i / 160; P[i] = [Math.cos(t) * 52, .3, Math.sin(t) * 52]; } lb.poly(P, [1, 1, 1], .7, -1, true); }
  ring(vb, 0, .02, 0, 36, 57, 96, D.m('#14141c', 0, K.MARBLE));
  for (let k = 0; k < 8; k++) {
    const [x, z] = polar(47, k * 45 + 22.5), red = k % 2 === 0, m = D.m(red ? LOGO.red : LOGO.white, .9, K.NEON);
    cyl(vb, x, 0, z, 1.2, .5, 13, 6, D.m('#0e1018', 0, K.METAL)); box(vb, x, 13.8, z, .9, 1.6, .9, m); W.cyl(x, z, 1.3);
    lb.did = 1; lb.seg([x, 14.6, z], [0, PLANE_Y + 1, 0], red ? [1, 0, 0] : [1, 1, 1], .55, 20 + k * 3);
  }
  for (let k = 0; k < 4; k++) { const [x, z] = polar(42, k * 90 + 45); disc(vb, x, .12, z, 3.6, 24, D.m('#0a2a40', 0, K.WATER)); cyl(vb, x, 0, z, 3.9, 3.9, .5, 24, D.m('#1a1a24', 0, K.MARBLE), { top: false }); W.cyl(x, z, 4); }
  W.part(D, { list: 'B', pivot: [0, PY_Y + PY_H, 0], build: v => { cyl(v, 0, 0, 0, 1.6, .25, 300, 12, D.m('#ff1a1a', .9, K.BEAM), { top: false, vuv: [0, 1] }); cyl(v, 0, 0, 0, 5, .5, 80, 12, D.m('#ffffff', .6, K.BEAM), { top: false, vuv: [0, 1] }); } });
  const gy = [[11, 34, LOGO.white, .5, 1.1], [14.5, 38, LOGO.red, .8, -.8], [18, 30, LOGO.white, 1.1, .55]];
  gy.forEach(([R0, py, c, tx, sp], i) => W.part(D, { pivot: [0, PY_Y + py, 0], build: v => { torus(v, R0, .22, 56, 5, D.m(c, .9, K.NEON)); for (let j = 0; j < 3; j++) { const t = TAU * j / 3; sphere(v, Math.cos(t) * R0, 0, Math.sin(t) * R0, .75, 8, D.m('#ffffff', 1, K.BULB)); } }, upd: t => mat.trs(0, 0, 0, Math.sin(t * .31 * sp + i) * tx, t * .5 * sp, Math.cos(t * .23 + i) * tx * .6) }));
  const apex = [0, PY_Y + PY_H, 0], corner = k => { const a = PI / 2 + k * PI / 2, R = PY_HALF * Math.SQRT2 + .5; return [R * Math.cos(a), PY_Y, R * Math.sin(a)]; };
  const dl = W.dynLB;
  W.ticks.push((t, dt, S) => {
    if (W.hyper && W.hyper.active) return; dl.did = 1;
    for (let k = 0; k < 4; k++) {
      const c = corner(k), n = 36, tx = -c[2], tz = c[0], tl = Math.hypot(tx, tz); let prev = null;
      for (let i = 0; i <= n; i++) { const s = i / n, w = Math.sin(PI * s) * Math.sin(t * (5 + k * 1.7)) * 1.05 * (.4 + .6 * Math.sin(t * .37 + k)), p = [lerp(c[0], apex[0], s) + tx / tl * w, lerp(c[1], apex[1], s) + w * .3, lerp(c[2], apex[2], s) + tz / tl * w]; if (prev) dl.seg(prev, p, k % 2 ? [1, 1, 1] : [1, 0, 0], 1, 0); prev = p; }
    }
    dl.did = 0;
  });
  W.ticks.push((t, dt, S) => { const sp = W.spr, n = 26; for (let i = 0; i < n; i++) { const ph = (t * .4 + i / n) % 1, a = i * 2.399 + t * .2, r = ph * 12; sp.add(Math.cos(a) * r, PY_Y + PY_H + ph * 34 + 1, Math.sin(a) * r, i % 2 ? [1, .2, .2] : [1, 1, 1], 1 - ph, 3.2 * (1 - ph * .5), 0); } });
  W.walk(Array.from({ length: 24 }, (_, i) => polar(52, i * 15)), 10, true);
  D.anchorY = 58; D.h = 60; D.pick = { x: 0, z: 0, r: 40, h: 64 };
}

/* ---------- țesutul urban ---------- */
function buildFabric(W) {
  const vb = W.vb, lb = W.lb, F = FABRIC;
  const free = (x, z, m = 8) => {
    const r = Math.hypot(x, z); if (r < 64 || r > 224) return false;
    for (const D of W.list) { if (D.key === 'despre' || D.key === 'atlantykron') continue; if (Math.hypot(x - D.x, z - D.z) < D.rad + m) return false; }
    for (const rd of ROADS_R) if (Math.abs(r - rd) < 9 + m * .4) return false;
    const ang = Math.atan2(z, x) * 180 / PI; let da = 360; for (let k = 0; k < 7; k++) { const a = 90 + 25.71 + k * 51.43; da = Math.min(da, Math.abs(((ang - a + 540) % 360) - 180)); } for (let k = 0; k < 6; k++) da = Math.min(da, Math.abs(((ang - k * 60 + 540) % 360) - 180));
    if (da * PI / 180 * r < 10 + m * .5) return false; return true;
  };
  const pal = ['#26324f', '#2b3b61', '#33284f', '#1f3b52', '#3a2c47', '#243a4a'];
  let n = 0, tries = 0; const placed = [];
  while (n < 200 && tries++ < 4000) {
    const a = rnd() * TAU, r = rr(70, 222), x = Math.cos(a) * r, z = Math.sin(a) * r, w = rr(7, 15), d = rr(7, 15), h = rr(7, 34) * (1 - (r - 70) / 360);
    if (!free(x, z, Math.max(w, d) * .6 + 3)) continue; let ok = true; for (const p of placed) if (Math.hypot(p[0] - x, p[1] - z) < p[2] + Math.max(w, d) * .75 + 3) { ok = false; break; } if (!ok) continue;
    placed.push([x, z, Math.max(w, d) * .75]); n++;
    const m = Mt(pick(pal), 0, K.BLDG, F, .55 + rnd() * .4, (rnd() * 255) | 0);
    vb.push(mat.trs(x, 0, z, 0, Math.atan2(z, x) * -1 + PI / 2 * Math.round(rnd()), 0));
    if (rnd() < .55) { box(vb, 0, h / 2, 0, w, h, d, m); if (rnd() < .6) box(vb, 0, h + 1, 0, w * .55, 2, d * .55, Mt('#1a2238', 0, K.PLAIN, F)); } else { const w2 = w * .62; box(vb, 0, h * .35, 0, w, h * .7, d, m); box(vb, 0, h * .7 + h * .2, 0, w2, h * .4, d * .62, m); }
    if (rnd() < .35) box(vb, w * .2, h + .7, d * .1, 1, 1.4, 1, Mt('#ff3b4a', 1, K.BULB, F)); vb.pop(); W.shadow(x, z, w * 1.5, d * 1.5);
    W.cols.push({ t: 'c', x, z, r: Math.max(w, d) * .72 });
  }
  // lămpi de-a lungul inelelor și bulevardelor
  for (const r of ROADS_R) { const nL = Math.round(TAU * r / 22); for (let i = 0; i < nL; i++) { const a = TAU * (i + .5) / nL, s = i % 2 ? 1 : -1; W.lampAt(null, Math.cos(a) * (r + s * 5.1), Math.sin(a) * (r + s * 5.1), -a + (s > 0 ? PI : 0)); } }
  // copaci (aliniamente și parcuri)
  for (const r of ROADS_R) for (let i = 0; i < 40; i++) { const a = rnd() * TAU, o = rnd() < .5 ? -8.4 : 8.4; const x = Math.cos(a) * (r + o), z = Math.sin(a) * (r + o); W.treeAt(x, z); }
  let nt = 0, tr = 0; while (nt < 110 && tr++ < 3000) { const a = rnd() * TAU, r = rr(64, 225), x = Math.cos(a) * r, z = Math.sin(a) * r; if (!free(x, z, 4)) continue; let ok = true; for (const p of placed) if (Math.hypot(p[0] - x, p[1] - z) < p[2] + 2.5) { ok = false; break; } if (!ok) continue; nt++; W.treeAt(x, z); }
  // pietoni pe trotuarele inelelor
  W.walk(Array.from({ length: 48 }, (_, i) => polar(64.6, i * 7.5)), 8, true); W.walk(Array.from({ length: 72 }, (_, i) => polar(147.8, i * 5)), 8, true);
  // trafic automat (capsule luminoase) pe inele: piese rotative
  const cars = [[58, 9, .13, '#ff5a6a'], [142, 12, -.058, '#6ad4ff'], [229, 14, .04, '#ffd06a']];
  cars.forEach(([r, n2, sp, col], k) => W.part(null, { cap: 2048, build: v => { for (let i = 0; i < n2; i++) { const a = TAU * i / n2 + rnd() * .3, ls = i % 2 ? -1.5 : 1.5; v.push(mat.trs(Math.cos(a) * (r + ls), 0, Math.sin(a) * (r + ls), 0, -a + (sp < 0 ? PI : 0), 0)); const c = i % 3 === 0 ? '#e6efff' : col; box(v, 0, .55, 0, 1.9, .7, 4.2, Mt('#161c2c', 0, K.METAL, 0)); box(v, 0, 1.0, -.3, 1.6, .5, 2.2, Mt('#273455', 0, K.GLASS, 0, .5, i)); box(v, 0, .4, 2.2, 1.5, .26, .1, Mt('#ffffff', 1, K.NEON, 0)); box(v, 0, .4, -2.2, 1.5, .26, .1, Mt(c, 1, K.NEON, 0)); v.pop(); } }, upd: t => mat.trs(0, 0, 0, 0, -t * sp, 0) }));
  // monoraíl suspendat pe cercul r=142 (y=11): șină + piloni + 3 trenuri
  { const P = []; for (let i = 0; i < 120; i++) { const t = TAU * i / 120; P.push([Math.cos(t) * 142, 11, Math.sin(t) * 142]); } tube(vb, P, .55, 6, Mt('#7686a8', 0, K.METAL, 0), true); lb.did = 0; lb.poly(P.map(p => [p[0], p[1] + .65, p[2]]), [.4, .85, 1], .8, 0, true);
    for (let i = 0; i < 40; i++) { const t = TAU * i / 40, x = Math.cos(t) * 146.6, z = Math.sin(t) * 146.6, pm = Mt('#2a3350', 0, K.METAL, 0); box(vb, x, 5.5, z, .9, 11, .9, pm); vb.push(mat.trs(Math.cos(t) * 144.3, 11.1, Math.sin(t) * 144.3, 0, -t, 0)); box(vb, 0, 0, 0, 4.8, .3, .9, pm); vb.pop(); W.cyl(x, z, .8); }
    for (let k = 0; k < 3; k++) W.part(null, { cap: 4096, build: v => { for (let c = 0; c < 4; c++) { const a = -c * 12.5 / 142; v.push(mat.trs(Math.cos(a) * 142, 9.3, Math.sin(a) * 142, 0, -a, 0)); box(v, 0, 0, 0, 2.7, 2.5, 11.6, Mt('#d8e2f4', .05, K.METAL, 0)); box(v, 0, .15, 0, 2.78, .9, 10.6, Mt('#ffd9a0', .7, K.GLASS, 0, .9, c * 9 + k)); if (c === 0) box(v, 0, .15, 5.85, 2.2, 1, .1, Mt('#e8f4ff', 1, K.NEON, 0)); if (c === 3) box(v, 0, .15, -5.85, 2.2, 1, .1, Mt('#ff5468', 1, K.NEON, 0)); v.pop(); } }, upd: t => mat.trs(0, 0, 0, 0, -(t * 14 / 142 + k * TAU / 3), 0) }); }
}

const BUILD = {}; // constructorii cartierelor sunt în fișierele următoare

/* ---------- dinamică pe cadru: piese, pietoni, încărcare pe GPU ---------- */
const SKIN = ['#f0c8a0', '#d8a47c', '#a8744c', '#704a30', '#f4d6b8'], SHIRT = ['#e86a5c', '#5ca8e8', '#e8c75c', '#8fe85c', '#c75ce8', '#ecf0ff', '#ff9a4d', '#4cd7c4'];
function peopleDraw(W, t) {
  const vb = W.dynVB, mS = SKIN.map(c => Mt(c, 0, K.PLAIN, FABRIC)), mC = SHIRT.map(c => Mt(c, .05, K.PLAIN, FABRIC)), mP = Mt('#1b2133', 0, K.PLAIN, FABRIC);
  let k = 0;
  for (const w of W.walks) {
    if (!w.off) { w.off = []; w.sp = []; w.seed = []; for (let i = 0; i < w.n; i++) { w.off.push(rnd() * w.len); w.sp.push(.9 + rnd() * .7); w.seed.push((rnd() * 1000) | 0); } }
    for (let i = 0; i < w.n; i++) {
      let s = w.off[i] + t * w.sp[i]; if (w.closed) s %= w.len; else { const p = s % (2 * w.len); s = p < w.len ? p : 2 * w.len - p; }
      let j = 1; while (j < w.L.length - 1 && w.L[j] < s) j++; const a = w.P[j - 1], b = w.P[j], f = (s - w.L[j - 1]) / ((w.L[j] - w.L[j - 1]) || 1), x = lerp(a[0], b[0], f), z = lerp(a[1], b[1], f), hd = Math.atan2(b[0] - a[0], b[1] - a[1]) + (w.closed || s < w.len ? 0 : PI);
      const sd = w.seed[i], g = Math.sin(t * w.sp[i] * 5.4 + sd), bob = Math.abs(g) * .05;
      vb.push(mat.trs(x, gY(x, z) + bob, z, 0, hd, 0)); box(vb, 0, 1.12, 0, .44, .62, .26, mC[sd % mC.length]); box(vb, 0, 1.58, 0, .22, .24, .22, mS[sd % mS.length]);
      for (const sg of [-1, 1]) { vb.push(mat.trs(sg * .12, .78, 0, g * sg * .65, 0, 0)); box(vb, 0, -.39, 0, .17, .78, .2, mP); vb.pop(); }
      vb.pop(); k++;
    }
  }
}
function worldFinalize(W) {
  const R = W.R, M = W.meshes = { stat: R.mesh(W.vb), tA: R.mesh(W.tA), tB: R.mesh(W.tB), lines: R.lineMesh(W.lb), plane: R.lineMesh(W.planeLB), dyn: R.mesh(null, 1 << 17), dynA: R.mesh(null, 1 << 15), dynB: R.mesh(null, 1 << 14), dynL: R.lineMesh(null, 1 << 14), spr: R.ptsMesh(null, 1 << 12) };
  W.planeItem = { mesh: M.plane };
  R.opaque.push({ mesh: M.stat }, { mesh: M.dyn }); R.transA.push({ mesh: M.tA }, { mesh: M.dynA }); R.transB.push({ mesh: M.tB }, { mesh: M.dynB }); R.lines.push({ mesh: M.lines }, W.planeItem, { mesh: M.dynL }); W.sprItem = { mesh: M.spr, m: 1, alpha: 1 }; R.pts.push(W.sprItem);
  W.stats = { verts: W.vb.n + W.tA.n + W.tB.n, lines: W.lb.n, parts: W.parts.length };
}
function worldFrame(W, t, dt, S) {
  for (const it of W.parts) it.model = it.upd ? mat.mul(it.base, it.upd(t, dt, S)) : it.base;
  W.dynVB.clear(); W.dynTA.clear(); W.dynTB.clear(); W.dynLB.clear(); W.spr.clear(); W.dynLB.did = 0;
  peopleDraw(W, t); for (const f of W.ticks) f(t, dt, S);
  const R = W.R, M = W.meshes; R.upload(M.dyn, W.dynVB); R.upload(M.dynA, W.dynTA); R.upload(M.dynB, W.dynTB); R.upload(M.dynL, W.dynLB); R.upload(M.spr, W.spr);
}
