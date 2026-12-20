/* ===== Cartiere (1/2): Cărți · Reviste · Proză · Ecoul · Știință · Arte · Media ===== */
function book(W, vb, w, h, th, cov, spine, pages, tile) {
  const x0 = -w / 2, x1 = w / 2, y0 = -h / 2, y1 = h / 2, z0 = -th / 2, z1 = th / 2;
  W.cover(vb, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], cov, tile);
  W.cover(vb, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], cov, tile);
  vb.q([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], spine, 0, 0, 1, 1);
  vb.q([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], pages, 0, 0, 1, 1);
  vb.q([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], pages, 0, 0, 1, 1);
  vb.q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0], pages, 0, 0, 1, 1);
}
const hueC = (h, s = .6, v = 1) => { h = ((h % 1) + 1) % 1; const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s); return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6]; };
const gable = (vb, cx, cy, cz, sx, sz, h, alongZ, m) => alongZ ? tbox(vb, cx, cy, cz, sx, sz, .5, sz, h, m) : tbox(vb, cx, cy, cz, sx, sz, sx, .5, h, m);
const bothP = (W, m, f) => { W.vb.push(m); W.lb.push(m); W.tB.push(m); f(); W.vb.pop(); W.lb.pop(); W.tB.pop(); };
const postsWithTiles = (W, G, n) => (G.posts || []).slice(0, n).map(p => ({ p, tile: W.tile(W.tileOf(p.s)) }));

/* ---------- CĂRȚI: Turnul Cărților ---------- */
BUILD.carti = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m;
  const stone = A('#4a3b2c', 0, K.BLDG, .92, 17), roofM = A('#6b4a2a', .04, K.METAL), marble = A('#2a2118', 0, K.MARBLE), gold = A('#ffb547', 1, K.NEON), goldS = A('#ffb547', .55, K.NEON), glass = A('#c99a55', .1, K.GLASS, .62, 5), pearl = A('#fff2d6', .35, K.PEARL, 1), col = A('#b99a72', 0, K.MARBLE);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 37, 36.3, .35, 56, marble, { bot: false });
    const hall = (cx, cz, sx, sz, h, aZ) => { box(vb, cx, h / 2, cz, sx, h, sz, stone); gable(vb, cx, h, cz, sx + 1.4, sz + 1.4, 4, aZ, roofM); W.shadow(cx, cz, sx + 6, sz + 6); };
    hall(-22, 0, 9, 44, 11, true); hall(-3, -21, 38, 9, 11, false); hall(-3, 21, 38, 9, 11, false);
    D.obb(-22, 0, 4.5, 22); D.obb(-3, -21, 19, 4.5); D.obb(-3, 21, 19, 4.5);
    for (let i = 0; i < 9; i++) { const z = -18 + i * 4.5; cyl(vb, -17, 0, z, .55, .48, 8.2, 8, col); } box(vb, -17, 8.5, 0, 1.5, .7, 41, col); lb.seg([-16.2, 8.9, -20.5], [-16.2, 8.9, 20.5], [1, .72, .3], .8, 0);
    // turnul
    cyl(vb, 2, 0, 0, 10, 9.2, 4, 32, marble); cyl(vb, 2, 4, 0, 7, 6.2, 84, 32, glass); D.col(2, 0, 10);
    for (let y = 10; y < 88; y += 6) cyl(vb, 2, y, 0, 7 - (y - 4) / 84 * .8 + .7, 7 - (y - 4) / 84 * .8 + .7, .45, 32, goldS);
    cyl(vb, 2, 88, 0, 7.5, 7.5, 1.3, 32, gold);
    // cartea deschisă din vârf
    for (const sg of [-1, 1]) bothP(W, mat.trs(2, 90.6, 0, 0, 0, sg * .62), () => { box(vb, sg * 4.6, 0, 0, 9.2, .4, 11.4, pearl); for (let i = 0; i < 9; i++) lb.seg([sg * .7, .26, -4.8 + i * 1.2], [sg * 8.4, .26, -4.8 + i * 1.2], [1, .7, .25], .9, 0); });
    W.part(D, { list: 'B', pivot: [2, 92, 0], build: v => cyl(v, 0, 0, 0, 5.5, 1.1, 170, 18, A('#ffcb7a', .9, K.BEAM), { top: false, vuv: [0, 1] }) });
    // monumentul „carte deschisă” la intrarea cartierului
    cyl(vb, 27, 0, 0, 7.5, 6.8, 1.6, 24, marble); for (const sg of [-1, 1]) bothP(W, mat.trs(27, 3.2, 0, 0, 0, sg * .42), () => { box(vb, sg * 3.6, 0, 0, 7.2, .5, 9.5, pearl); for (let i = 0; i < 8; i++) lb.seg([sg * .6, .3, -3.9 + i, ], [sg * 6.6, .3, -3.9 + i], [1, .7, .3], .85, 0); }); D.col(27, 0, 7.4);
    // grădina de lectură
    for (let i = 0; i < 16; i++) { const a = TAU * i / 16 + .2, r = rr(26, 34); W.treeAt(Math.cos(a) * r + 2, Math.sin(a) * r, rr(5, 8), D.id); }
    for (let i = 0; i < 6; i++) { const a = TAU * i / 6 + .5, x = 2 + Math.cos(a) * 16, z = Math.sin(a) * 16; vb.push(mat.trs(x, 0, z, 0, -a, 0)); box(vb, 0, .45, 0, .6, .1, 2.6, col); box(vb, 0, .25, 0, .5, .5, 2.2, marble); vb.pop(); }
    for (const [x, z] of [[10, 12], [10, -12], [24, 11], [24, -11], [-12, 28], [-12, -28]]) W.lampAt(D, x, z, 0);
    strip(vb, [[34, 0], [2, 0]], 6, .09, marble, false);
  });
  D.walkL(D.ring(2, 0, 20, 24), 6); D.walkL(D.ring(2, 0, 30, 28), 4);
  // coperțile care orbitează turnul (dinamic): fiecare carte = o publicație reală
  const bk = postsWithTiles(W, G, 74).map((o, i) => Object.assign(o, { cov: A(hueC(i * .071, .35, .9), 0, K.ATLAS, 0, i) })), spineM = A('#7a4a24', .1, K.PLAIN), pageM = A('#f2e8d0', .08, K.PLAIN);
  const nb = bk.length || 40; if (!bk.length) for (let i = 0; i < 40; i++) bk.push({ tile: null, cov: A(hueC(i * .071, .5, .9), 0, K.ATLAS, 0, i) });
  W.ticks.push((t, dt, S) => {
    const v = W.dynVB; v.push(D.xf);
    for (let i = 0; i < nb; i++) {
      const st = i % 2, f = Math.floor(i / 2) / Math.ceil(nb / 2), a = i * 1.2 + t * (.2 + .06 * st) * (st ? -1 : 1) + (st ? 2 : 0), y = 12 + f * 70 + Math.sin(t * .9 + i) * .8, r = 13.5 + st * 3.6 + Math.sin(t * .5 + i * .7) * .7;
      v.push(mat.trs(2 + Math.cos(a) * r, y, Math.sin(a) * r, 0, PI / 2 - a, Math.sin(t * .7 + i) * .07)); book(W, v, 2.5, 3.5, .34, bk[i].cov, spineM, pageM, bk[i].tile); v.pop();
    }
    // pagini plutitoare
    const pg = A('#fff6e2', .55, K.PEARL, 0, 0);
    for (let i = 0; i < 26; i++) { const ph = (t * .05 + i / 26) % 1, y = 3 + ph * 92, a = i * 1.7 + t * .45, r = 9.5 + 6 * Math.sin(ph * 9 + i); v.push(mat.trs(2 + Math.cos(a) * r, y, Math.sin(a) * r, t * 1.6 + i, a, t * 1.1 + i)); box(v, 0, 0, 0, 1.1, .04, 1.5, pg); v.pop(); }
    v.pop();
    for (let i = 0; i < 40; i++) { const ph = (t * .08 + i / 40) % 1, a = i * 2.4 + t * .3, r = 8 + ph * 8, [wx, wz] = D.w(2 + Math.cos(a) * r, Math.sin(a) * r); W.spr.add(wx, ph * 96, wz, [1, .72, .3], 1 - ph, 3 * (1 - ph * .5), 0); }
  });
  D.anchorY = 100; D.h = 104; D.pick = { x: D.w(2, 0)[0], z: D.w(2, 0)[1], r: 34, h: 104 };
};

/* ---------- REVISTE: presa și caruselul revistelor ---------- */
BUILD.reviste = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m;
  const wall = A('#3a2530', 0, K.BLDG, .82, 9), roofM = A('#7a2a38', .04, K.METAL), conc = A('#231720', 0, K.MARBLE), red = A('#ff5d73', 1, K.NEON), metal = A('#8a94ad', 0, K.METAL), web = A('#ffe9ec', .35, 9, 0, 0), glass = A('#ff8fa0', .25, K.GLASS, .8, 3);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 35.5, 34.8, .35, 56, conc, { bot: false });
    box(vb, -14, 4.5, 0, 26, 9, 22, wall); for (let i = 0; i < 5; i++) tbox(vb, -14 - 10.4 + i * 5.2 + 2.6, 9, 0, 5.2, 23, .5, 23, 3.2, roofM); D.obb(-14, 0, 13, 11); W.shadow(-14, 0, 34, 30);
    box(vb, -.9, 6.5, 0, .3, .55, 21.4, red); box(vb, -.95, 2.4, 0, .1, 4.6, 12, glass);
    // trei coloane de presă (tamburi rotitori) + panza de hârtie
    for (const [py, zz] of [[3.4, 0], [10.6, 0]]) W.part(D, { pivot: [8.5, py, zz], build: v => { v.push(mat.trs(0, 0, 0, PI / 2, 0, 0)); cyl(v, 0, -5.2, 0, 2.7, 2.7, 10.4, 24, metal); for (let k = 0; k < 10; k++) { const a = TAU * k / 10; box(v, Math.cos(a) * 2.75, 0, Math.sin(a) * 2.75, .45, 9.4, .45, red); } }, upd: t => mat.trs(0, 0, 0, 0, 0, t * (py > 5 ? -1.2 : 1.2)), cap: 2048 });
    vb.q([11.35, 3.4, -5.1], [11.35, 10.6, -5.1], [11.35, 10.6, 5.1], [11.35, 3.4, 5.1], [1, 0, 0], web, 0, 0, 1, 1); vb.q([5.65, 3.4, 5.1], [5.65, 10.6, 5.1], [5.65, 10.6, -5.1], [5.65, 3.4, -5.1], [-1, 0, 0], web, 0, 0, 1, 1);
    box(vb, 8.5, .8, 0, 8, 1.6, 12, conc); box(vb, 8.5, 12.8, 0, 1.2, 1.6, 12, conc); for (const z of [-5.6, 5.6]) box(vb, 8.5, 7, z, 1, 14, 1, metal); D.obb(8.5, 0, 4, 6);
    // carusel de coperți
    cyl(vb, 21, 0, 0, 3, 2.4, 1.2, 24, conc); cyl(vb, 21, 1.2, 0, 1.3, 1.3, 20, 12, metal); D.col(21, 0, 3.2);
    const rv = postsWithTiles(W, { posts: (G.posts || []).filter(p => (p.g || []).some(g => /revista|reviste/i.test(g))) }, 24), nr = Math.max(rv.length, 12);
    W.part(D, { pivot: [21, 8.6, 0], cap: 4096, build: (v, d) => { torus(v, 10.4, .22, 56, 4, A('#ff8fa0', 1, K.NEON)); v.push(mat.trs(0, 0, 0)); for (let i = 0; i < nr; i++) { const a = TAU * i / nr; v.push(mat.trs(Math.cos(a) * 10.4, 0, Math.sin(a) * 10.4, 0, PI / 2 - a, 0)); const tl = rv[i] ? rv[i].tile : null; W.cover(v, [-1.5, -2.1, 0], [1.5, -2.1, 0], [1.5, 2.1, 0], [-1.5, 2.1, 0], [0, 0, 1], A(hueC(i * .09, .5, .9), 0, K.ATLAS, 0, i), tl); W.cover(v, [1.5, -2.1, -.05], [-1.5, -2.1, -.05], [-1.5, 2.1, -.05], [1.5, 2.1, -.05], [0, 0, -1], A('#2a1a20', 0, K.PLAIN), null); v.pop(); } cyl(v, 0, -2.6, 0, 10.9, 10.9, .3, 48, A('#3a2530', 0, K.METAL), { top: false }); }, upd: t => mat.trs(0, 0, 0, 0, t * .22, 0) });
    for (let i = 0; i < 4; i++) { const a = -.9 + i * .6, x = 28 * Math.cos(a) + 4, z = 28 * Math.sin(a); vb.push(mat.trs(x, 0, z, 0, -a, 0)); box(vb, 0, 1.1, 0, 2.2, 2.2, 2.2, wall); box(vb, 0, 2.5, 0, 2.8, .25, 2.8, i % 2 ? red : A('#ffffff', .2, K.PLAIN)); vb.pop(); D.col(x, z, 1.8); }
    for (let i = 0; i < 12; i++) { const a = TAU * i / 12 + .2, r = rr(29, 34); W.treeAt(Math.cos(a) * r + 2, Math.sin(a) * r, rr(4, 6), D.id); }
    for (const [x, z] of [[14, 14], [14, -14], [28, 12], [28, -12]]) W.lampAt(D, x, z, 0, 5.2, '#ffb0bb');
  });
  D.walkL(D.ring(21, 0, 16, 22), 6); D.walkL(D.ring(8, 0, 26, 28), 3);
  W.ticks.push((t, dt, S) => { const v = W.dynVB; v.push(D.xf); const pg = A('#fff4f6', .5, K.PEARL, 0, 0); for (let i = 0; i < 30; i++) { const ph = (t * .12 + i / 30) % 1, x = lerp(11.6, 21, ph), y = 6.4 + Math.sin(ph * PI) * 9 + Math.sin(i) * 1.1, z = Math.sin(i * 2.7) * 4.2 * (1 - ph * .4); v.push(mat.trs(x, y, z, ph * 8 + i, t * 2 + i, t * 1.5 + i)); box(v, 0, 0, 0, 1.3, .04, 1.8, pg); v.pop(); } v.pop(); });
  D.anchorY = 32; D.h = 36; D.pick = { x: D.x, z: D.z, r: 34, h: 40 };
};

/* ---------- PROZĂ ȘI POEZIE: spirala de turle ---------- */
BUILD.proza = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, n = 24, base = A('#17352f', 0, K.MARBLE), sp = A('#cfeee3', .1, K.PEARL, 1), dark = A('#1d4a42', 0, K.BLDG, .9, 5);
  const sp3 = [];
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 35.5, 34.8, .35, 56, base, { bot: false });
    for (let i = 0; i < n; i++) {
      const a = i * 2.399963, r = i === 0 ? 0 : 5 + Math.sqrt(i) * 6.2, x = Math.cos(a) * r, z = Math.sin(a) * r, h = i === 0 ? 48 : 30 - i * .75 + rr(-2, 3), w = 1.7 + h * .045;
      cyl(vb, x, 0, z, w * 1.6, w * 1.1, 3, 8, base); cyl(vb, x, 3, z, w, w * .7, h * .62, 8, dark); cyl(vb, x, 3 + h * .62, z, w * .7, .15, h * .38, 8, sp, { top: false });
      cyl(vb, x, 3 + h * .62 - 1.2, z, w * .78, w * .78, .35, 12, A('#6ee7b7', .9, K.NEON)); sphere(vb, x, 3 + h, z, .5, 8, A('#b7ffe0', 1, K.BULB)); sp3.push([x, 3 + h + .6, z, h, i]); D.col(x, z, w * 1.6); W.shadow(x, z, w * 4, w * 4, 0);
      lb.seg([x, 3 + h + .6, z], [x + (i ? -x : 0) * .02, 3 + h + 24 + i, z], [.45, 1, .75], .6, 22 + i);
    }
    for (let i = 0; i < 9; i++) { const a = TAU * i / 9, r = 31; W.treeAt(Math.cos(a) * r, Math.sin(a) * r, rr(5, 8), D.id, .4); }
    // cercul poeților: pietre cu aură
    for (let i = 0; i < 12; i++) { const a = TAU * i / 12 + .1, x = Math.cos(a) * 15, z = Math.sin(a) * 15; vb.push(mat.trs(x, 0, z, 0, -a, 0)); box(vb, 0, 1.0, 0, .9, 2, .5, A('#2b5a50', .06, K.PEARL)); vb.pop(); }
    for (const [x, z] of [[16, 16], [-16, 16], [16, -16], [-16, -16]]) W.lampAt(D, x, z, 0, 5.2, '#baffe0');
  });
  D.walkL(D.ring(0, 0, 22, 26), 6); D.walkL(D.ring(0, 0, 30, 32), 4);
  const lant = Array.from({ length: 22 }, (_, i) => ({ a: rnd() * TAU, r: rr(8, 30), y: rr(6, 26), s: rr(.15, .5), p: rnd() * 6 }));
  W.ticks.push((t, dt, S) => { const v = W.dynVB; v.push(D.xf); const m = A('#aaffd6', 1, K.BULB, 0, 3); for (const l of lant) { const a = l.a + t * l.s * .3; v.push(mat.trs(Math.cos(a) * l.r, l.y + Math.sin(t * .7 + l.p) * 1.3, Math.sin(a) * l.r)); sphere(v, 0, 0, 0, .55, 6, m); v.pop(); } v.pop(); for (let i = 0; i < 40; i++) { const ph = (t * .07 + i / 40) % 1, a = i * 2.2, r = 3 + ph * 20, [wx, wz] = D.w(Math.cos(a + t * .3) * r, Math.sin(a + t * .3) * r); W.spr.add(wx, 3 + ph * 52, wz, [.45, 1, .75], 1 - ph, 3, 0); } });
  D.anchorY = 56; D.h = 56; D.pick = { x: D.x, z: D.z, r: 34, h: 56 };
};

/* ---------- ECOUL STRINGURILOR: inele care răsună ---------- */
BUILD.ecoul = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, n = clamp(G.n || 57, 12, 60), base = A('#241a3d', 0, K.MARBLE), dk = A('#3a2a60', .1, K.METAL);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 35.5, 34.8, .35, 56, base, { bot: false });
    for (const [cx, cz] of [[-9, -12], [-9, 12], [13, 0]]) { cyl(vb, cx, 0, cz, 5.5, 4.8, 1.4, 24, dk); cyl(vb, cx, 1.4, cz, 1.2, 1.2, 40, 10, dk); D.col(cx, cz, 5.5); W.shadow(cx, cz, 18, 18, 0); for (const rad of [8, 12, 17, 23]) { const P = []; for (let i = 0; i < 72; i++) { const t = TAU * i / 72; P.push([cx + Math.cos(t) * rad, .25, cz + Math.sin(t) * rad]); } lb.poly(P, [.75, .5, 1], .65, -1, true); } }
    for (let i = 0; i < 7; i++) { const a = TAU * i / 7, x = Math.cos(a) * 29, z = Math.sin(a) * 29; vb.push(mat.trs(x, 0, z, 0, -a, 0)); cyl(vb, 0, 0, 0, .9, .4, 7, 6, dk); sphere(vb, 0, 7.6, 0, .8, 8, A('#e4c7ff', 1, K.BULB)); vb.pop(); }
    for (const [x, z] of [[24, 24], [24, -24], [-26, 0]]) W.lampAt(D, x, z, 0, 5.2, '#e4c7ff');
  });
  const stacks = [[-9, -12, .30, 1], [-9, 12, -.24, -1], [13, 0, .17, 1]], per = Math.ceil(n / 3);
  stacks.forEach(([cx, cz, sp, dir], si) => W.part(D, { pivot: [cx, 0, cz], cap: 1 << 15, build: v => { for (let k = 0; k < per; k++) { const f = k / per, i = si * per + k, R0 = 3.6 + 5.4 * Math.sin(f * PI) + 1.2, y = 6 + f * 36, c = hueC(.72 + .13 * Math.sin(i * .7) + si * .02, .55, 1); v.push(mat.trs(0, y, 0, Math.sin(i * 1.9) * .3, i * .6, Math.cos(i * 1.3) * .3)); torus(v, R0, .26, 30, 4, A(c, .85, K.NEON)); sphere(v, R0, 0, 0, .55, 6, A('#ffffff', 1, K.BULB)); v.pop(); } }, upd: t => mat.trs(0, 0, 0, 0, t * sp * dir, 0) }));
  W.ticks.push((t, dt, S) => { for (const [cx, cz] of [[-9, -12], [-9, 12], [13, 0]]) for (let i = 0; i < 14; i++) { const ph = (t * .5 + i / 14) % 1, [wx, wz] = D.w(cx, cz); W.spr.add(wx + Math.cos(i * 2.4 + t) * ph * 9, 2 + ph * 44, wz + Math.sin(i * 2.4 + t) * ph * 9, [.8, .55, 1], 1 - ph, 3, 0); } });
  D.walkL(D.ring(0, 0, 26, 30), 5);
  D.anchorY = 52; D.h = 50; D.pick = { x: D.x, z: D.z, r: 34, h: 50 };
};

/* ---------- ȘTIINȚĂ (INFINIT): sala octogonală, infinitul, atomul și ADN-ul ---------- */
BUILD.stiinta = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, base = A('#102a3a', 0, K.MARBLE), hall = A('#1c4a63', 0, K.BLDG, .9, 21), glass = A('#7fe8ff', .3, K.GLASS, .9, 7), cy = A('#38d9ff', 1, K.NEON), metal = A('#9fb4c8', 0, K.METAL);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 35.5, 34.8, .35, 56, base, { bot: false });
    cyl(vb, 0, 0, 0, 14.5, 14.5, 10, 8, hall, { top: true }); cyl(vb, 0, 10, 0, 14.8, 14.8, .6, 8, cy); sphere(vb, 0, 10.6, 0, 11.5, 20, glass, 0, PI / 2); D.col(0, 0, 14.5); W.shadow(0, 0, 40, 40, 0);
    for (let i = 0; i < 8; i++) { const a = TAU * i / 8 + PI / 8, x = Math.cos(a) * 14.8, z = Math.sin(a) * 14.8; vb.push(mat.trs(x, 0, z, 0, -a, 0)); box(vb, 0, 5, 0, .5, 10, 1.2, metal); vb.pop(); }
    // laborator DNA
    cyl(vb, -23, 0, 14, 4, 3.6, 1.2, 20, base); D.col(-23, 14, 4); cyl(vb, 21, 0, -14, 3.6, 3.2, 1.2, 20, base); D.col(21, -14, 3.6);
    for (let i = 0; i < 10; i++) { const a = TAU * i / 10, r = 28 + (i % 2) * 3; W.treeAt(Math.cos(a) * r, Math.sin(a) * r, rr(4, 7), D.id, 1); }
    for (const [x, z] of [[20, 20], [-20, -20], [20, -22], [-22, 22]]) W.lampAt(D, x, z, 0, 5.2, '#a8f0ff');
  });
  // infinitul (lemniscata) care se rotește deasupra sălii
  const lem = (s, a = 19) => { const c = Math.cos(s), sn = Math.sin(s), d = 1 + sn * sn; return [a * c / d, 40 + 4 * Math.sin(2 * s), a * sn * c / d]; };
  const path = Array.from({ length: 120 }, (_, i) => lem(TAU * i / 120));
  W.part(D, { pivot: [0, 0, 0], cap: 1 << 13, build: v => { tube(v, path, .75, 7, A('#38d9ff', 1, K.NEON), true); tube(v, path.map(p => [p[0] * .9, p[1], p[2] * .9]), .22, 5, A('#ffffff', 1, K.NEON), true); }, upd: t => mat.trs(0, 0, 0, 0, t * .32, 0) });
  W.ticks.push((t, dt, S) => { const v = W.dynVB; v.push(D.xf); const ph = t * .32; for (let k = 0; k < 4; k++) { const p = lem(t * .45 + k * 1.57), c = Math.cos(ph), s = Math.sin(ph); v.push(mat.trs(p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c)); sphere(v, 0, 0, 0, 1.5, 9, A(k % 2 ? '#ffffff' : '#7fe8ff', 1, K.BULB, 0, k)); v.pop(); } v.pop(); });
  // atomul (nucleu + 3 orbite)
  W.local(D, () => sphere(vb, 0, 24, 0, 2.6, 14, A('#7fe8ff', 1, K.BULB)));
  [[0, 0], [PI / 3, 0], [-PI / 3, 0]].forEach(([tx, tz], i) => W.part(D, { pivot: [0, 24, 0], build: v => { v.push(mat.trs(0, 0, 0, tx + PI / 2 * (i ? 0 : 1) * 0, 0, tz + (i === 0 ? 0 : i === 1 ? PI / 3 : -PI / 3))); torus(v, 8 + i * 1.3, .13, 56, 4, A('#38d9ff', .8, K.NEON)); sphere(v, 8 + i * 1.3, 0, 0, .7, 8, A('#ffffff', 1, K.BULB)); v.pop(); }, upd: t => mat.trs(0, 0, 0, 0, t * (1.1 + i * .3), 0) }));
  // ADN
  const hx = (ph, r = 3) => [Math.cos(ph) * r, 0, Math.sin(ph) * r];
  W.part(D, { pivot: [-23, 1.2, 14], cap: 1 << 13, build: v => { for (const o of [0, PI]) tube(v, Array.from({ length: 80 }, (_, i) => { const f = i / 79; const p = hx(f * TAU * 3 + o); return [p[0], f * 30, p[2]]; }), .34, 5, A(o ? '#ff7ad9' : '#38d9ff', .8, K.NEON), false); for (let i = 0; i < 24; i++) { const f = i / 23, p = hx(f * TAU * 3), q = hx(f * TAU * 3 + PI); v.push(mat.trs(0, f * 30, 0)); lb.did; const m = A(hueC(f, .5, 1), .8, K.NEON); box(v, 0, 0, 0, .12, .12, .12, m); v.pop(); lbSeg(W, v, [p[0], f * 30, p[2]], [q[0], f * 30, q[2]]); } }, upd: t => mat.trs(0, 0, 0, 0, t * .6, 0) });
  D.walkL(D.ring(0, 0, 24, 28), 5); D.walkL(D.ring(0, 0, 31, 30), 3);
  D.anchorY = 50; D.h = 50; D.pick = { x: D.x, z: D.z, r: 34, h: 52 };
};
// bară de ADN: segment ca tub subțire (în același mesh)
function lbSeg(W, vb, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1, m = Mt('#c8f6ff', .9, K.NEON);
  vb.push(mat.trs((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, 0, Math.atan2(dx, dz), 0)); box(vb, 0, 0, 0, .1, .1, L, m); vb.pop();
}

/* ---------- ARTE: galeria, tablouri plutitoare, sculpturi ---------- */
BUILD.arte = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, base = A('#2c1a2f', 0, K.MARBLE), wall = A('#f4ecf3', .03, K.BLDG, .5, 13), glass = A('#ffb0ea', .25, K.GLASS, .8, 5), pink = A('#ff7ad9', 1, K.NEON), frameM = A('#ffe7f8', .2, K.METAL);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 33.5, 32.8, .35, 56, base, { bot: false });
    box(vb, -14, 5, 0, 22, 10, 18, wall); box(vb, -14, 10.4, 0, 23, .8, 19, pink); box(vb, -2.9, 4, 0, .2, 7.6, 14, glass); D.obb(-14, 0, 11, 9); W.shadow(-14, 0, 32, 28);
    for (let i = 0; i < 6; i++) { const z = -7.5 + i * 3; cyl(vb, -3.2, 0, z, .3, .3, 9.4, 6, frameM); }
    strip(vb, [[-3, -26], [4, -16], [14, -10]], 4, .09, base, false);
    // pete de culoare pe sol (grădina de sculpturi)
    for (let i = 0; i < 16; i++) { const a = rnd() * TAU, r = rr(8, 28), c = hueC(rnd(), .7, 1); disc(vb, 10 + Math.cos(a) * r * .6, .1, Math.sin(a) * r, rr(1.2, 3.2), 20, A(c, .55, K.NEON)); }
    for (let i = 0; i < 8; i++) { const a = TAU * i / 8 + .2, r = rr(28, 31); W.treeAt(Math.cos(a) * r, Math.sin(a) * r, rr(4, 6), D.id, .6); }
    for (const [x, z] of [[4, 18], [4, -18], [22, 16], [22, -16]]) W.lampAt(D, x, z, 0, 5.2, '#ffc4f0');
  });
  // sculptura „nod” (tub răsucit) rotitoare + cuburi plutitoare
  const knot = Array.from({ length: 140 }, (_, i) => { const t = TAU * i / 140; return [(2 + Math.cos(3 * t)) * Math.cos(2 * t) * 2.6, Math.sin(3 * t) * 2.6 + 11, (2 + Math.cos(3 * t)) * Math.sin(2 * t) * 2.6]; });
  W.part(D, { pivot: [16, 0, 0], cap: 1 << 13, build: v => { tube(v, knot, .75, 7, A('#ff7ad9', .85, K.NEON), true); cyl(v, 0, 0, 0, 2.6, 2, 3.2, 16, base); }, upd: t => mat.trs(0, 0, 0, Math.sin(t * .3) * .2, t * .4, 0) });
  const pa = postsWithTiles(W, G, 12), np = Math.max(pa.length, 8);
  const fr = Array.from({ length: np }, (_, i) => ({ a: TAU * i / np, r: 10 + (i % 3) * 5, y: 8 + (i % 4) * 2.2, tile: pa[i % Math.max(1, pa.length)] ? pa[i % pa.length].tile : null, m: A(hueC(i * .13, .4, .95), 0, K.ATLAS, 0, i) }));
  W.ticks.push((t, dt, S) => { const v = W.dynVB; v.push(D.xf); for (let i = 0; i < np; i++) { const f = fr[i], a = f.a + t * .12, y = f.y + Math.sin(t * .8 + i * 1.3) * 1.2; v.push(mat.trs(16 + Math.cos(a) * f.r, y, Math.sin(a) * f.r, Math.sin(t * .5 + i) * .08, PI / 2 - a, 0)); box(v, 0, 0, -.06, 3.6, 4.6, .22, frameM); W.cover(v, [-1.55, -2, .06], [1.55, -2, .06], [1.55, 2, .06], [-1.55, 2, .06], [0, 0, 1], f.m, f.tile); v.pop(); }
    for (let i = 0; i < 5; i++) { v.push(mat.trs(-14 + Math.cos(t * .5 + i * 1.26) * 7, 14 + Math.sin(t * .7 + i) * 2, Math.sin(t * .5 + i * 1.26) * 7, t * .9 + i, t * .6, t * .4)); box(v, 0, 0, 0, 1.6, 1.6, 1.6, A(hueC(i * .2 + t * .02, .7, 1), .8, K.NEON)); v.pop(); } v.pop(); });
  D.walkL(D.ring(8, 0, 22, 26), 5); D.walkL([[-2, -22], [-2, 22], [20, 22], [20, -22]], 3);
  D.anchorY = 26; D.h = 30; D.pick = { x: D.x, z: D.z, r: 33, h: 32 };
};

/* ---------- MEDIA: ecranul uriaș, terase, proiector ---------- */
BUILD.media = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, base = A('#101a33', 0, K.MARBLE), metal = A('#8da2d6', 0, K.METAL), blue = A('#5b8cff', 1, K.NEON), dark = A('#0b1228', 0, K.PLAIN), tier = A('#1a2650', 0, K.MARBLE), scr = A('#ffffff', .1, K.SCREEN);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 35.5, 34.8, .35, 56, base, { bot: false });
    for (let k = 0; k < 5; k++) arcBlock(vb, 14, 0, 11 + k * 3.2, 14.2 + k * 3.2, PI - 1.0, PI + 1.0, 0, .45 * (k + 1), 18, tier, A('#22336a', .04, K.MARBLE));
    vb.q([14.3, 3.2, -13.4], [14.3, 3.2, 13.4], [14.3, 17.8, 13.4], [14.3, 17.8, -13.4], [-1, 0, 0], scr, 0, 0, 1, 1);
    box(vb, 14.9, 10.5, 0, .8, 15.8, 28, dark); for (const z of [-9, 9]) box(vb, 15.2, 1.6, z, 1.2, 3.2, 1.6, metal); box(vb, 13.9, 18.1, 0, .3, .3, 27.6, blue); box(vb, 13.9, 2.9, 0, .3, .3, 27.6, blue); D.obb(15, 0, 1.4, 14.5);
    cyl(vb, -17, 0, 0, 2.2, 2.2, 6.5, 10, metal); box(vb, -17, 7.2, 0, 3, 2, 3, dark); D.col(-17, 0, 2.5);
    for (let i = 0; i < 6; i++) { const a = TAU * i / 6 + .4, r = rr(28, 32); W.treeAt(Math.cos(a) * r - 4, Math.sin(a) * r, rr(4, 7), D.id); }
    for (const [x, z] of [[-6, 18], [-6, -18], [-24, 12], [-24, -12]]) W.lampAt(D, x, z, 0, 5.2, '#bcd0ff');
  });
  W.part(D, { list: 'B', pivot: [-17, 7.2, 0], build: v => { v.push(mat.trs(0, 0, 0, 0, 0, -PI / 2 - .12)); cyl(v, 0, 0, 0, .3, 12.8, 32, 24, A('#bcd0ff', .75, K.BEAM), { top: false, vuv: [0, 1] }); v.pop(); } });
  [[1, 1], [-1, 1]].forEach(([sg, k], i) => W.part(D, { pivot: [13.5, 21.5, sg * 9], cap: 2048, build: v => { v.push(mat.trs(0, 0, 0, 0, 0, PI / 2)); cyl(v, 0, -.7, 0, 4.2, 4.2, 1.4, 28, A('#5b8cff', .25, K.METAL)); for (let j = 0; j < 6; j++) { const a = TAU * j / 6; box(v, 0, 0, 0, 0, 0, 0, dark); sphere(v, Math.cos(a) * 2.4, 0, Math.sin(a) * 2.4, .9, 8, dark); } v.pop(); }, upd: t => mat.trs(0, 0, 0, t * .9 * sg, 0, 0) }));
  // proiectoare de căutare care mătură cerul
  for (let i = 0; i < 2; i++) { const px = -26, pz = i ? 26 : -26; W.part(D, { list: 'B', pivot: [px, 0, pz], build: v => { cyl(v, 0, 0, 0, .8, 3.6, 120, 14, A('#9ec2ff', .8, K.BEAM), { top: false, vuv: [0, 1] }); }, upd: t => mat.trs(0, 0, 0, Math.sin(t * .6 + i * 2) * .5, t * .35 * (i ? -1 : 1), Math.cos(t * .5 + i) * .4) }); W.local(D, () => cyl(vb, px, 0, pz, 1.4, 1.4, 1.2, 10, metal)); }
  // filmul: ecranul își schimbă coperțile (setat din aplicație prin W.screenTiles)
  W.screenTiles = postsWithTiles(W, G, 16).map(o => o.tile).filter(Boolean);
  D.walkL(D.ring(2, 0, 25, 28), 5); D.walkL([[-6, -22], [-6, 22], [10, 22], [10, -22]], 3);
  D.anchorY = 24; D.h = 26; D.pick = { x: D.x, z: D.z, r: 34, h: 30 };
};
