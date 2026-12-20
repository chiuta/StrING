/* ===== Interioare: fiecare clădire a Centrului se poate vizita · piramida are două niveluri (arhiva site-ului · Facebook) ===== */
const IN_OX = 5200, IN_DX = 190, PYI = { hb: 19, ht: 44, pl: 44 / 3 }; // celule îndepărtate (dincolo de dealuri), câte una pe cartier; piramida interioară: bază 38 m, înălțime 44 m, planul cunoașterii la 1/3
const hwAt = y => PYI.hb * (1 - y / PYI.ht); // semilățimea secțiunii piramidei la înălțimea y
const ORDER_IN = ['carti', 'reviste', 'proza', 'ecoul', 'stiinta', 'arte', 'media', 'evenimente', 'astro', 'istoric', 'stiri', 'muzica', 'atlantykron', 'despre'];

function Interiors(W) {
  const R = W.R, G = W.groups || {}, all = G.__all || [], IN = { by: {}, list: [], active: null, hover: null, level: 0 };
  const M = (c, e = 0, k = 0, a = 0, s = 0) => Mt(c, e, k, 0, a, s);
  const mixc = (c, d, t) => { const a = typeof c === 'string' ? hex3(c) : c; return [a[0] + (d[0] - a[0]) * t, a[1] + (d[1] - a[1]) * t, a[2] + (d[2] - a[2]) * t]; };
  const newI = (key, idx) => {
    const I = { key, idx, ox: IN_OX + idx * IN_DX, oz: 0, vb: new VB(1 << 14), tA: new VB(1 << 12), tB: new VB(1 << 10), lb: new LB(1 << 12), ex: [], labels: [], cols: [], dyn: [], parts: [], items: [], level: 0, levels: 1, spawn: { x: 0, z: 0, yaw: 0, y: 0 } };
    I.xf = mat.trs(I.ox, 0, I.oz); for (const b of [I.vb, I.tA, I.tB, I.lb]) b.push(I.xf); return I;
  };
  const finish = I => {
    for (const b of [I.vb, I.tA, I.tB, I.lb]) b.pop();
    const mk = (list, it) => { it.hide = true; list.push(it); I.items.push(it); };
    mk(R.opaque, { mesh: R.mesh(I.vb) }); mk(R.transA, { mesh: R.mesh(I.tA) }); mk(R.transB, { mesh: R.mesh(I.tB) }); mk(R.lines, { mesh: R.lineMesh(I.lb) });
    for (const p of I.parts) { p.hide = true; I.items.push(p); }
    I.show = on => { for (const it of I.items) it.hide = !on; };
    IN.by[I.key] = I; IN.list.push(I);
  };
  /* ---------- exponate: coperta publicației pe un cadru luminos (c = centru local, n = normala spre vizitator) ---------- */
  const addEx = (I, p, c, n, hw, hh, col, i, lv = 0, book = false) => {
    const h = Math.hypot(n[0], n[2]) || 1, r = [n[2] / h, 0, -n[0] / h], u = cross(n, r), vb = I.vb, tile = W.tile(W.tileOf(p.s));
    const P = (a, b, k = 0) => [c[0] + r[0] * a + u[0] * b + n[0] * k, c[1] + r[1] * a + u[1] * b + n[1] * k, c[2] + r[2] * a + u[2] * b + n[2] * k];
    const qd = (x0, y0, x1, y1, k, m) => vb.q(P(x0, y0, k), P(x1, y0, k), P(x1, y1, k), P(x0, y1, k), n, m, 0, 0, 1, 1);
    const mm = M(hueC(i * .071, .35, .9), 0, K.ATLAS, 0, i), fm = M(col, 1, K.NEON), bk = M('#05070d', 0, K.PLAIN), lm = M('#ffe3a8', 1.1, K.LAMP);
    if (book) { // carte pe raft
      const wood = M('#6b4a30', 0, K.MARBLE), sp = M(hueC(i * .13, .5, .5), 0, K.PLAIN), pg = M('#cfc6b0', 0, K.PLAIN); vb.push(mat.trs(c[0] + n[0] * .5, c[1], c[2] + n[2] * .5, 0, Math.atan2(n[0], n[2]), 0));
      book_(W, vb, hw * 2, hh * 2, .24, mm, sp, pg, tile); box(vb, 0, -hh - .07, -.05, hw * 2 + .3, .14, .85, wood); vb.pop(); c = [c[0] + n[0] * .5, c[1], c[2] + n[2] * .5];
    } else {
      qd(-hw - .13, -hh - .13, hw + .13, hh + .13, .02, bk); W.cover(vb, P(-hw, -hh, .05), P(hw, -hh, .05), P(hw, hh, .05), P(-hw, hh, .05), n, mm, tile);
      qd(-hw - .13, -hh - .13, hw + .13, -hh - .06, .07, fm); qd(-hw - .13, hh + .06, hw + .13, hh + .13, .07, fm); qd(-hw - .13, -hh, -hw - .06, hh, .07, fm); qd(hw + .06, -hh, hw + .13, hh, .07, fm);
      qd(-hw * .55, hh + .2, hw * .55, hh + .3, .1, lm);
    }
    const e = { p, c: [c[0] + I.ox, c[1], c[2] + I.oz], n, r, u, hw, hh, i: I.ex.length, lv, I }; I.ex.push(e); return e;
  };
  const book_ = (W_, vb, w, h, th, cov, spine, pages, tile) => book(W_, vb, w, h, th, cov, spine, pages, tile);
  /* ---------- sală dreptunghiulară: învelișul, lumina, ușa ---------- */
  const hallSlots = (Wd, Dp, pitch) => {
    const out = [], seg = (x0, z0, x1, z1, n) => { const L = Math.hypot(x1 - x0, z1 - z0), k = Math.floor(L / pitch), s0 = (L - (k - 1) * pitch) / 2; for (let i = 0; i < k; i++) { const f = (s0 + i * pitch) / L; out.push({ c: [x0 + (x1 - x0) * f, z0 + (z1 - z0) * f], n }); } };
    const a = Wd / 2 - 1.2, b = Dp / 2 - 1.2, g = 3.5;
    seg(-a, -Dp / 2, a, -Dp / 2, [0, 1]); seg(Wd / 2, -b, Wd / 2, b, [-1, 0]); seg(a, Dp / 2, g, Dp / 2, [0, -1]); seg(-g, Dp / 2, -a, Dp / 2, [0, -1]); seg(-Wd / 2, b, -Wd / 2, -b, [1, 0]);
    return out;
  };
  const dimsFor = n => { const per = Math.max(Math.ceil(n / 2), 8); let D = clamp(14 + n * .08, 17, 22), Wd = clamp((per * 2 + 24) / 2 - D, 24, 60); while (hallSlots(Wd, D, 2.05).length * 2 < n && Wd < 80) Wd += 2; return [Wd, D]; };
  const shell = (I, Wd, Dp, H, col) => {
    const vb = I.vb, wall = M(mixc(col, [.5, .52, .62], .8), 0, K.PLAIN), floor = M(mixc(col, [.26, .27, .34], .82), 0, K.MARBLE), ceil = M('#2b3048', 0, K.PLAIN), trim = M(col, .9, K.NEON), warm = M('#ffe6b8', .6, K.NEON), g = 3.5;
    box(vb, 0, -.25, 0, Wd + 1, .5, Dp + 3, floor); box(vb, 0, H + .25, 0, Wd + 1, .5, Dp + 1, ceil);
    box(vb, 0, H / 2, -Dp / 2 - .25, Wd + 1, H, .5, wall); box(vb, Wd / 2 + .25, H / 2, 0, .5, H, Dp + 1, wall); box(vb, -Wd / 2 - .25, H / 2, 0, .5, H, Dp + 1, wall);
    const sw = Wd / 2 - g; box(vb, g + sw / 2, H / 2, Dp / 2 + .25, sw + .5, H, .5, wall); box(vb, -g - sw / 2, H / 2, Dp / 2 + .25, sw + .5, H, .5, wall); box(vb, 0, (H + 4.6) / 2, Dp / 2 + .25, 2 * g, H - 4.6, .5, wall);
    box(vb, 0, H / 2, Dp / 2 + 1.5, 2 * g + 1, H, .3, ceil); box(vb, g + .25, H / 2, Dp / 2 + .8, .3, H, 1.4, ceil); box(vb, -g - .25, H / 2, Dp / 2 + .8, .3, H, 1.4, ceil); box(vb, 0, H + .2, Dp / 2 + .8, 2 * g + 1, .4, 1.5, ceil);
    box(vb, 0, H / 2, Dp / 2 + 1.33, 2 * g - .2, H - .2, .06, M(col, .5, K.NEON));
    for (const [x, z, sx, sz] of [[0, -Dp / 2 + .08, Wd, .1], [Wd / 2 - .08, 0, .1, Dp], [-Wd / 2 + .08, 0, .1, Dp]]) { box(vb, x, .07, z, sx, .12, sz, trim); box(vb, x, H - .1, z, sx, .08, sz, warm); }
    for (const sx of [1, -1]) { box(vb, sx * (g + sw / 2), .07, Dp / 2 - .08, sw, .12, .1, trim); box(vb, sx * (g + sw / 2), H - .1, Dp / 2 - .08, sw, .08, .1, warm); box(vb, sx * g, 2.3, Dp / 2, .16, 4.6, .2, trim); }
    box(vb, 0, 4.6, Dp / 2, 2 * g + .16, .16, .2, trim);
    for (let x = -Wd / 2 + 3; x < Wd / 2 - 1; x += 5) for (let z = -Dp / 2 + 3; z < Dp / 2 - 1; z += 5) box(vb, x, H - .03, z, 1.5, .06, 1.5, warm);
    for (const [x, z, sx, sz] of [[0, -Dp / 2 + 3.2, Wd - 6.4, .1], [0, Dp / 2 - 3.2, Wd - 6.4, .1], [Wd / 2 - 3.2, 0, .1, Dp - 6.4], [-Wd / 2 + 3.2, 0, .1, Dp - 6.4]]) box(vb, x, .03, z, sx, .03, sz, trim);
    box(vb, 0, .03, Dp / 2 - 1.2, 2 * g - .8, .03, 1.5, M(col, .5, K.NEON));
    I.b = { x0: -Wd / 2 + .6, x1: Wd / 2 - .6, z0: -Dp / 2 + .6, z1: Dp / 2 - .6, zd: Dp / 2 + .9, gap: g - .5 }; I.Wd = Wd; I.Dp = Dp; I.H = H;
    I.spawn = { x: 0, z: Dp / 2 - 1.9, yaw: 0, y: 0 };
  };
  /* ---------- recuzită tematică (statică + dinamică) ---------- */
  const cc = (I, x, z, r, h = 3.2) => I.cols.push({ x, z, r, h }), cb = (I, x, z, hx, hz, h = 3.2) => I.cols.push({ x, z, hx, hz, h });
  const PROPS = {
    carti(I, X) {
      const { vb } = X, wood = M('#6b4a30', 0, K.MARBLE), pg = M('#cfc6b0', 0, K.PLAIN), gl = M('#ffd28a', .8, K.LAMP), pgm = M('#bdb5a2', 0, K.PLAIN);
      box(vb, 0, .85, 0, 5.4, .12, 1.9, wood); for (const sx of [-2.4, 2.4]) for (const sz of [-.7, .7]) box(vb, sx, .42, sz, .2, .84, .2, wood);
      for (let i = 0; i < 5; i++) { const x = -2 + i, z = i % 2 ? .3 : -.3; box(vb, x, .95, z, .78, .08, 1.0, M(hueC(i * .17, .5, .8), 0, K.PLAIN)); box(vb, x, 1.0, z, .68, .03, .88, pg); }
      for (const sx of [-1.9, 1.9]) { cyl(vb, sx, .9, 0, .05, .05, .9, 6, wood); sphere(vb, sx, 1.95, 0, .2, 8, gl); }
      cb(I, 0, 0, 2.8, 1.0, 1.0);
      I.dyn.push((t, v) => { for (let i = 0; i < 12; i++) { const ph = (t * .06 + i / 12) % 1, y = 1.4 + ph * 5, a = i * 1.9 + t * .5, r = 1.2 + 1.8 * Math.sin(ph * 7 + i) ** 2; v.push(mat.trs(Math.cos(a) * r, y, Math.sin(a) * r * .6, t * 1.4 + i, a, t + i)); box(v, 0, 0, 0, .4, .02, .56, pgm); v.pop(); } });
    },
    reviste(I, X) {
      const { vb } = X, met = M('#8a94ad', 0, K.METAL), red = M('#ff5d73', .6, K.NEON), dk = M('#3a3046', 0, K.MARBLE), web = M('#b8a3a8', 0, K.PLAIN);
      box(vb, 0, .45, 0, 4.4, .9, 1.8, dk); box(vb, -2.0, 1.9, 0, .3, 2.0, 1.8, dk); box(vb, 2.0, 1.9, 0, .3, 2.0, 1.8, dk); box(vb, 0, 2.95, 0, 4.4, .24, 1.8, dk); box(vb, 0, 1.9, 0, 3.4, 1.8, .05, web);
      for (let i = 0; i < 6; i++) box(vb, -2.1 + i * .84, 1.0, 1.4, .72, .14, .9, M(hueC(i * .14, .45, .85), 0, K.PLAIN));
      cb(I, 0, .2, 2.3, 1.7, 3.1);
      I.dyn.push((t, v) => { for (const [x, y, s] of [[-.85, 2.4, 1], [.85, 1.5, -1]]) { v.push(mat.trs(x, y, 0, 0, 0, t * 1.3 * s)); v.push(mat.trs(0, 0, 0, PI / 2, 0, 0)); cyl(v, 0, -.8, 0, .42, .42, 1.6, 16, met); for (let k = 0; k < 6; k++) { const a = TAU * k / 6; box(v, Math.cos(a) * .45, 0, Math.sin(a) * .45, .08, 1.5, .08, red); } v.pop(); v.pop(); } });
    },
    proza(I, X) {
      const { vb, lb } = X, st = M('#5a6b63', 0, K.MARBLE), gl = M('#6ee7b7', .6, K.NEON), lm = M('#b9ffe3', .8, K.LAMP);
      cyl(vb, 0, 0, 0, .9, 1.1, .3, 20, st); cyl(vb, 0, .3, 0, .42, .65, .8, 16, st); box(vb, 0, 1.2, 0, 1.3, .08, .9, gl);
      for (let r = 0; r < 10; r++) { const y = 2.2 + r * .2, n = 2 + ((r * 5) % 3); for (let k = 0; k < n; k++) { const x0 = -1.3 + k * .85 + ((r * 7) % 3) * .08; lb.seg([x0, y, 0], [x0 + .6 - ((r + k) % 3) * .08, y, 0], [.43, .91, .72], .8, 0); } }
      for (let a = 0; a < 4; a++) { const x = Math.cos(a * PI / 2 + PI / 4) * 3.2, z = Math.sin(a * PI / 2 + PI / 4) * 3.2; cyl(vb, x, 0, z, .07, .07, 2.4, 6, st); sphere(vb, x, 2.6, z, .24, 8, lm); }
      cc(I, 0, 0, 1.3, 1.2);
    },
    ecoul(I, X) {
      const { vb } = X, pm = M('#c084fc', .7, K.NEON), st = M('#3b3060', 0, K.MARBLE);
      cyl(vb, 0, 0, 0, 1.3, 1.5, .4, 24, st); cyl(vb, 0, .4, 0, .1, .1, 4.4, 8, pm);
      I.portals = [{ x: 0, z: 0, r: 1.0, kind: 'dim', n: 0, how: 'home' }]; I.portalAt = (x, z) => Math.hypot(x, z) < 1.0 ? I.portals[0] : null; I.labels.push({ lk: 'dimsGate', col: '#c084fc', p: [0, 5.6, 0], big: 1 }); // inelele din mijloc sunt poarta spre dimensiunile din Ecoul Stringurilor
      I.dyn.push((t, v) => { for (let i = 0; i < 6; i++) { v.push(mat.trs(0, 1 + i * .7, 0, Math.sin(t * .6 + i) * .35, t * (.5 + i * .12) * (i % 2 ? -1 : 1), Math.cos(t * .5 + i) * .35)); ring(v, 0, 0, 0, .9 + i * .18, 1.04 + i * .18, 36, pm); v.pop(); } });
    },
    stiinta(I, X) {
      const { vb, lb } = X, cy = M('#38d9ff', .6, K.NEON), wh = M('#cfeff7', .5, K.NEON), st = M('#24465a', 0, K.MARBLE);
      cyl(vb, -2.6, 0, 0, 1.0, 1.2, .45, 20, st); cyl(vb, 2.6, 0, 0, .8, .95, .45, 20, st); cc(I, -2.6, 0, 1.3, 3.8); cc(I, 2.6, 0, 1.0, 3.2);
      for (const k of [1.0, 1.4]) { lb.circle(-2.6, 2.4, 0, k, 48, [.22, .85, 1], .8, 0, 'xy'); lb.circle(-2.6, 2.4, 0, k, 48, [.22, .85, 1], .8, 0, 'xz'); }
      I.dyn.push((t, v) => { sphere(v, -2.6, 2.4, 0, .28 + Math.sin(t * 3) * .03, 12, wh); for (let i = 0; i < 3; i++) { const a = t * (1.6 + i * .5) + i * 2.1, r = 1.0 + i * .2; sphere(v, -2.6 + Math.cos(a) * r, 2.4 + (i === 1 ? Math.sin(a) * r : 0), Math.sin(a) * r * (i === 1 ? 0 : 1), .1, 8, cy); }
        for (let k = 0; k < 14; k++) { const y = .8 + k * .25, a = t * .8 + k * .55; sphere(v, 2.6 + Math.cos(a) * .45, y, Math.sin(a) * .45, .09, 6, cy); sphere(v, 2.6 - Math.cos(a) * .45, y, -Math.sin(a) * .45, .09, 6, wh); if (k % 2 === 0) { v.push(mat.trs(2.6, y, 0, 0, -a, 0)); box(v, 0, 0, 0, .9, .025, .025, cy); v.pop(); } } });
    },
    arte(I, X) {
      const { vb, tB } = X, ped = M('#3b2f4a', 0, K.MARBLE), g1 = M('#ff7ad9', .5, K.NEON), g2 = M('#b58fb0', 0, K.PEARL);
      cyl(vb, 0, 0, 0, 1.3, 1.4, .8, 28, ped); cc(I, 0, 0, 1.5, 4.2);
      for (let a = 0; a < 3; a++) { const x = Math.cos(a * 2.09 + .5) * 3.4, z = Math.sin(a * 2.09 + .5) * 3.4; cyl(tB, x, 0, z, .45, .08, 4.8, 12, M(['#ff7ad9', '#7ad9ff', '#ffe27a'][a], .7, K.BEAM), { top: false, vuv: [0, 1] }); }
      I.dyn.push((t, v) => { for (let i = 0; i < 5; i++) { v.push(mat.trs(0, 1.3 + i * .55, 0, 0, t * (.5 + i * .2) * (i % 2 ? -1 : 1), 0)); box(v, 0, 0, 0, 1.6 - i * .24, .32, .5 + i * .1, i % 2 ? g1 : g2); v.pop(); } });
    },
    media(I, X) {
      const { vb, lb } = X, dk = M('#101a3a', 0, K.PLAIN), scr = M('#ffffff', .1, K.SCREEN), seat = M('#4a2a48', 0, K.MARBLE), z0 = -I.Dp * .16;
      box(vb, 0, 2.5, z0 - .1, 6.8, 3.9, .2, dk); vb.q([-3.2, .7, z0], [3.2, .7, z0], [3.2, 4.3, z0], [-3.2, 4.3, z0], [0, 0, 1], scr, 0, 0, 1, 1); cb(I, 0, z0, 3.5, .5, 4.4);
      for (let r = 0; r < 2; r++) for (let s = -3; s <= 3; s++) { if (s === 0) continue; box(vb, s * 1.0, .45 + r * .22, z0 + 3.4 + r * 1.5, .8, .55, .75, seat); box(vb, s * 1.0, .95 + r * .22, z0 + 3.75 + r * 1.5, .8, .75, .18, seat); }
      cb(I, 0, z0 + 4.15, 3.6, 1.4, 1.4);
      for (let k = 0; k < 3; k++) lb.seg([(k - 1) * 1.8, 5.9, z0 + 7], [(k - 1) * 1.2, 4.3, z0 + .2], [.35, .55, 1], .3, 0);
    },
    evenimente(I, X) {
      const { vb, lb, tB } = X, st = M('#3a2a1c', 0, K.MARBLE), cs = ['#ff8a3d', '#ffd86b', '#ff5d73', '#7ad9ff'], z0 = -I.Dp * .12;
      box(vb, 0, .35, z0, 6, .7, 3.2, st); cb(I, 0, z0, 3.1, 1.7, .8);
      for (let i = 0; i < 4; i++) { lb.seg([-3 + i * 2, .7, z0 - 1.6], [-3 + i * 2, 4.6, z0 - 1.6], [1, .54, .24], .8, 0); cyl(tB, -2.4 + i * 1.6, 4.6, z0, .05, 1.0, 3.9, 10, M(cs[i], .6, K.BEAM), { top: false, vuv: [1, 0] }); }
      lb.seg([-3, 4.6, z0 - 1.6], [3, 4.6, z0 - 1.6], [1, .54, .24], .9, 0); lb.seg([-3, 4.6, z0 + 1.6], [3, 4.6, z0 + 1.6], [1, .54, .24], .9, 0);
      I.dyn.push((t, v) => { for (let i = 0; i < 40; i++) { const ph = (t * .22 + i / 40) % 1; W.spr.add(I.ox + Math.sin(i * 12.9) * 3, 6 - ph * 5.6, I.oz + z0 + Math.cos(i * 7.7) * 1.6, hex3(cs[i % 4]), 1 - ph * .3, .3, 0); } });
    },
    astro(I, X) {
      const { vb } = X, pm = M('#8b8bff', .7, K.NEON), st = M('#2c2c5a', 0, K.MARBLE), pl = M('#9a9acb', 0, K.PEARL), sp = []; rseed(77); for (let i = 0; i < 150; i++) { const a = rnd() * TAU, e = .25 + rnd() * 1.2; sp.push([Math.cos(a) * Math.cos(e) * (I.Wd / 2 - 1), I.H - .3 - Math.sin(e) * .2, Math.sin(a) * Math.cos(e) * (I.Dp / 2 - 1), .6 + rnd()]); }
      cyl(vb, 0, 0, 0, 1.1, 1.3, .5, 24, st); cyl(vb, 0, .5, 0, .2, .2, .8, 8, pm); cc(I, 0, 0, 1.5, 3.6);
      I.dyn.push((t, v) => { sphere(v, 0, 2.2, 0, .62, 18, pl); for (let i = 0; i < 3; i++) { v.push(mat.trs(0, 2.2, 0, .5 + i * .5, t * (.4 + i * .15), .3 * i)); ring(v, 0, 0, 0, 1.0 + i * .28, 1.06 + i * .28, 40, pm); v.pop(); } for (const s of sp) W.spr.add(I.ox + s[0], s[1], I.oz + s[2], [.8, .85, 1], .5 + .5 * Math.sin(t * s[3] + s[0]), .22, 0); });
    },
    istoric(I, X) {
      const { vb } = X, g = M('#ffd86b', .5, K.NEON), st = M('#5a4a34', 0, K.MARBLE), D = I.Dp;
      box(vb, 0, .04, 0, .3, .06, D - 5, g); for (let i = 0; i < 9; i++) { const z = -D / 2 + 3 + i * (D - 6) / 8; box(vb, 0, .06, z, 1.6, .06, .45, st); box(vb, 0, .1, z, 1.2, .04, .26, g); }
      cyl(vb, 0, 0, 0, .9, 1.1, .4, 4, st); tbox(vb, 0, .4, 0, .9, .9, .25, .25, 4.0, st); cc(I, 0, 0, 1.1, 4.4);
    },
    stiri(I, X) {
      const { vb, lb } = X, dk = M('#2a3d55', 0, K.MARBLE), bl = M('#9ad1ff', .5, K.NEON);
      cyl(vb, 0, 0, 0, 1.2, 1.4, .45, 24, dk); cyl(vb, 0, .45, 0, .3, .3, 4.8, 10, dk); lb.seg([0, 5.3, 0], [0, 6.2, 0], [.6, .8, 1], 1, 0); cc(I, 0, 0, 1.5, 5.4);
      for (let k = 0; k < 8; k++) { const a = TAU * k / 8; box(vb, Math.cos(a) * 1.6, 2.8, Math.sin(a) * 1.6, .08, 1.3, .7, M(hueC(.58 + k * .01, .5, .9), .45, K.NEON)); }
      I.dyn.push((t, v) => { for (let i = 0; i < 3; i++) { const k = (t * .35 + i / 3) % 1; v.push(mat.trs(0, 1.2 + k * 4, 0)); ring(v, 0, 0, 0, 1.4 + k * 1.4 - .05, 1.4 + k * 1.4, 40, bl); v.pop(); } });
    },
    facebook(I, X) {
      const { vb } = X, bm = M('#7fb6ff', .3, K.BUBBLE), nd = M('#6aa9ff', .6, K.NEON), st = M('#243a66', 0, K.MARBLE); cyl(vb, 0, 0, 0, 1.2, 1.4, .45, 24, st); cc(I, 0, 0, 1.5, 3.4);
      I.dyn.push((t, v) => { const ps = []; for (let i = 0; i < 9; i++) { const a = i * 2.4 + t * .25, r = 2.0 + Math.sin(t * .4 + i) * .4, y = 1.8 + (i % 4) * .6 + Math.sin(t * .6 + i) * .2; ps.push([Math.cos(a) * r, y, Math.sin(a) * r]); sphere(W.dynTA, Math.cos(a) * r, y, Math.sin(a) * r, .5, 14, bm); sphere(v, Math.cos(a) * r, y, Math.sin(a) * r, .12, 6, nd); W.dynLB.seg([0, 2.4, 0], ps[i], [.42, .66, 1], .7, 0); } sphere(v, 0, 2.4, 0, .26, 10, nd); });
    },
    muzica(I, X) {
      const { vb, lb } = X, dk = M('#1c4a3c', 0, K.MARBLE), bars = Array.from({ length: 20 }, (_, i) => M(hueC(.42 + i * .008, .6, .9), .35, K.NEON));
      cyl(vb, 0, 0, 0, 3.4, 3.5, .15, 40, dk); for (let i = 0; i < 10; i++) lb.seg([-1.2 + i * .27, .9, -3], [-1.2 + i * .27, 4.2 - i * .02, -3 + i * .1], [.18, .9, .62], .7, 0); cc(I, 0, 0, 3.0, 1.0);
      I.dyn.push((t, v, S) => { for (let i = 0; i < 20; i++) { const a = TAU * i / 20, f = S && S.fft ? S.fft[(i * 3 + 2) % S.fft.length] / 255 : .35 + .35 * Math.sin(t * 2 + i * .7) * Math.sin(t * .9 + i), h = .3 + f * 2.6; box(v, Math.cos(a) * 2.5, .15 + h / 2, Math.sin(a) * 2.5, .32, h, .32, bars[i]); } });
    },
    atlantykron(I, X) {
      const { vb, lb } = X, wood = M('#6a4426', 0, K.PLAIN), tent = M('#2a9d8f', 0, K.PLAIN);
      for (let i = 0; i < 6; i++) { const a = i * 1.05; vb.push(mat.trs(Math.cos(a) * .7, .2, Math.sin(a) * .7, 0, -a, 0)); box(vb, 0, 0, 0, 1.3, .18, .18, wood); vb.pop(); }
      for (const [x, z] of [[-4.6, -1.8], [4.6, -1.8], [-4.6, 2.2], [4.6, 2.2]]) { tbox(vb, x, 0, z, 2.6, 2.6, .15, .15, 2.1, tent); cc(I, x, z, 1.5, 2.2); }
      lb.seg([-4.6, 2, -1.8], [0, 3.1, 0], [1, .85, .5], .5, 0); lb.seg([4.6, 2, -1.8], [0, 3.1, 0], [1, .85, .5], .5, 0); cc(I, 0, 0, 1.1, .6);
      I.dyn.push((t) => { for (let i = 0; i < 26; i++) { const ph = (t * .6 + i / 26) % 1; W.spr.add(I.ox + Math.sin(i * 7.3) * .4 * (1 - ph), .8 + ph * 2.2, I.oz + Math.cos(i * 4.1) * .4 * (1 - ph), [1, .5 + .4 * (1 - ph), .15], 1 - ph, .5 * (1 - ph * .6), 0); } });
    }
  };
  /* ---------- săli de cartier ---------- */
  const buildHall = D => {
    const I = newI(D.key, ORDER_IN.indexOf(D.key)), posts = D.G.posts || [], [Wd, Dp] = dimsFor(posts.length), H = 7.4, col = D.hex; I.title = D.key;
    shell(I, Wd, Dp, H, col); const X = { vb: I.vb, tA: I.tA, tB: I.tB, lb: I.lb }; (PROPS[D.key] || (() => { }))(I, X);
    const sl = hallSlots(Wd, Dp, 2.05), RY = [2.15, 4.85]; let k = 0;
    for (const s of sl) for (let r = 0; r < 2; r++) { if (k >= posts.length) break; addEx(I, posts[k], [s.c[0], RY[r], s.c[1]], [s.n[0], 0, s.n[1]], .85, 1.13, col, k, 0, D.key === 'carti'); k++; }
    I.count = k; I.labels.push({ key: D.key, p: [0, H - 1.4, -Dp / 2 + .4], big: 1 }); finish(I); return I;
  };
  /* ---------- piramida StrING pe interior: parter = arhiva site-ului, planul cunoașterii = Facebook ---------- */
  const buildPyramid = D => {
    const I = newI('despre', ORDER_IN.indexOf('despre')), { hb, ht, pl } = PYI, vb = I.vb, tA = I.tA, tB = I.tB, lb = I.lb, ap = [0, ht, 0];
    const obs = M('#08090d', 0, K.OBSID), prl = M('#6a7186', .02, K.PEARL), red = M(LOGO.red, 1.2, K.NEON), floor = M('#0b0e16', 0, K.MARBLE), dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    const nIn = o => nrm3([-o[0], -hb / ht, -o[1]]), wp = (k, s, y) => { const o = dirs[k], t = [-o[1], o[0]], w = hwAt(y); return [o[0] * w + t[0] * s, y, o[1] * w + t[1] * s]; };
    for (let k = 0; k < 4; k++) { const o = dirs[k], t = [-o[1], o[0]], n = nIn(o); vb.tri([o[0] * hb - t[0] * hb, 0, o[1] * hb - t[1] * hb], [o[0] * hb + t[0] * hb, 0, o[1] * hb + t[1] * hb], ap, n, n, n, k % 2 ? prl : obs, [0, 0], [1, 0], [.5, 1]); }
    box(vb, 0, -.25, 0, 2 * hb + 1, .5, 2 * hb + 1, floor);
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { stick(vb, [sx * hb, 0, sz * hb], ap, .16, red); }
    // planul cunoașterii: placă roșie translucidă la 1/3 din înălțime (podea la etajul Facebook, tavan la parter)
    const hp = hwAt(pl), PL = [[-hp, pl, -hp], [hp, pl, -hp], [hp, pl, hp], [-hp, pl, hp]], rp = M(LOGO.red, .55, K.REDPL, 1);
    tA.q(PL[0], PL[1], PL[2], PL[3], [0, 1, 0], rp, 0, 0, 1, 1); tA.q(PL[3], PL[2], PL[1], PL[0], [0, -1, 0], rp, 0, 0, 1, 1);
    for (let k = 0; k < 4; k++) stick(vb, PL[k], PL[(k + 1) % 4], .28, red);
    for (const [x, z, sx, sz] of [[0, -hp, 2 * hp, .3], [0, hp, 2 * hp, .3], [-hp, 0, .3, 2 * hp], [hp, 0, .3, 2 * hp]]) box(vb, x, .03, z, sx, .04, sz, red);
    // cele 15 „coarde”: de la vârf spre marginea planului (culorile cartierelor)
    DEF.forEach(([, , , , , c], i) => { const a = TAU * i / DEF.length, p = [Math.cos(a) * (hp - 1.5), pl + .05, Math.sin(a) * (hp - 1.5)]; lb.seg(ap, p, hex3(c), .75, 0); box(vb, p[0], pl + .12, p[2], .5, .2, .5, M(c, 1, K.NEON)); });
    cyl(tB, 0, pl, 0, 2.6, .12, ht - pl, 18, M('#ff6a6a', .9, K.BEAM), { top: false, vuv: [0, 1] }); cyl(tB, 0, 0, 0, 1.6, .12, pl, 18, M('#ffffff', .6, K.BEAM), { top: false, vuv: [0, 1] });
    // piedestal + piramida în miniatură (rotitoare)
    cyl(vb, 0, 0, 0, 2.3, 2.5, .55, 28, M('#14182a', 0, K.MARBLE)); ring(vb, 0, .58, 0, 1.9, 2.1, 40, red); cc(I, 0, 0, 2.6, 4.2);
    const mp = W.part(null, { pivot: [I.ox, .9, I.oz], cap: 512, build: v => { const q = 1.7, h = 3.9; for (let k = 0; k < 4; k++) { const o = dirs[k], t = [-o[1], o[0]], n = nrm3([o[0] * h, q, o[1] * h]); v.tri([o[0] * q - t[0] * q, 0, o[1] * q - t[1] * q], [o[0] * q + t[0] * q, 0, o[1] * q + t[1] * q], [0, h, 0], n, n, n, k % 2 ? prl : obs, [0, 0], [1, 0], [.5, 1]); } const s = q * 2 / 3, C = [[-s, h / 3, -s], [s, h / 3, -s], [s, h / 3, s], [-s, h / 3, s]]; for (let k = 0; k < 4; k++) stick(v, C[k], C[(k + 1) % 4], .06, red); }, upd: t => mat.trs(0, .35, 0, 0, t * .35, 0) }); I.parts.push(mp);
    // ușa (peretele de sud, +z): portal luminos
    const dn = nIn(dirs[0]), dw = wp(0, 0, 2.0), dm = M('#ffffff', .8, K.NEON);
    for (const [s, y, w, h] of [[-1.5, 2.0, .12, 2.1], [1.5, 2.0, .12, 2.1], [0, 4.1, 1.7, .12]]) { const c = wp(0, s, y), r = [1, 0, 0], u = cross(dn, r); const P = (a, b) => [c[0] + r[0] * a + u[0] * b + dn[0] * .08, c[1] + r[1] * a + u[1] * b + dn[1] * .08, c[2] + r[2] * a + u[2] * b + dn[2] * .08]; vb.q(P(-w, -h), P(w, -h), P(w, h), P(-w, h), dn, dm, 0, 0, 1, 1); }
    const pc = wp(0, 0, 2.0), pu = cross(dn, [1, 0, 0]); vb.q([pc[0] - 1.4 + dn[0] * .05, pc[1] - 2 * pu[1] + dn[1] * .05, pc[2] - 2 * pu[2] + dn[2] * .05], [pc[0] + 1.4 + dn[0] * .05, pc[1] - 2 * pu[1] + dn[1] * .05, pc[2] - 2 * pu[2] + dn[2] * .05], [pc[0] + 1.4 + dn[0] * .05, pc[1] + 2 * pu[1] + dn[1] * .05, pc[2] + 2 * pu[2] + dn[2] * .05], [pc[0] - 1.4 + dn[0] * .05, pc[1] + 2 * pu[1] + dn[1] * .05, pc[2] + 2 * pu[2] + dn[2] * .05], dn, M(LOGO.red, .6, K.NEON), 0, 0, 1, 1);
    // exponate: parter = arhiva site-ului (toate publicațiile, pe cartiere); etajul 2 = Facebook
    const fb = new Set(((G.facebook || {}).posts || []).map(p => p.s)), seen = new Set(), L0 = [], run = [];
    for (const key of ORDER_IN) for (const p of ((G[key] || {}).posts || [])) if (!seen.has(p.s) && !fb.has(p.s)) { seen.add(p.s); L0.push(p); run.push(key); }
    for (const p of all) if (!seen.has(p.s) && !fb.has(p.s)) { seen.add(p.s); L0.push(p); run.push('despre'); }
    const L1 = ((G.facebook || {}).posts || []), mk = (posts, runs, rows, cw, ch, pitch, lv, col) => {
      const sl = []; for (let k = 0; k < 4; k++) rows.forEach((y, r) => { const L = 2 * hwAt(y) - 3.2, n = Math.max(1, Math.floor(L / pitch)); for (let j = 0; j < n; j++) sl.push({ k, y, r, s: -L / 2 + pitch * (j + .5) + (L - n * pitch) / 2, f: (j + .5) / n }); });
      sl.sort((a, b) => (a.k - b.k) || (Math.round(a.f * 22) - Math.round(b.f * 22)) || (a.r - b.r));
      let prev = null; posts.forEach((p, i) => { const s = sl[i]; if (!s) return; const o = dirs[s.k], n = nIn(o), c = wp(s.k, s.s, s.y), cc = [c[0] + n[0] * .06, c[1], c[2] + n[2] * .06], e = addEx(I, p, cc, n, cw / 2, ch / 2, runs && runs[i] ? (DEF.find(d => d[0] === runs[i]) || [])[5] || col : col, i, lv); if (runs && runs[i] !== prev) { prev = runs[i]; const lp = wp(s.k, s.s, rows[rows.length - 1] + ch / 2 + 1.7); I.labels.push({ key: runs[i], p: lp, lv }); } });
    };
    mk(L0, run, [2.0, 4.8, 7.6, 10.4], 1.5, 2.0, 1.8, 0, '#ff3b3b');
    mk(L1, null, [pl + 2.9], 2.0, 2.67, 2.45, 1, '#6aa9ff'); I.labels.push({ key: 'facebook', p: wp(0, 0, pl + 6.2), lv: 1, fb: 1 }); I.labels.push({ key: 'arhiva', p: wp(2, 0, 13.3), lv: 0, fb: 0 });
    I.levels = 2; I.pyr = 1; I.count = L0.length + L1.length; I.n0 = L0.length; I.n1 = L1.length;
    I.b = { r0: hwAt(1.7) - .9, r1: hwAt(pl + 1.9) - .9, door: 2.6 }; I.spawn = { x: 0, z: hwAt(1.7) - 3.4, yaw: 0, y: 0 }; I.spawn1 = { x: 0, z: I.b.r1 - 2.2, yaw: 0, y: 0 };
    finish(I); return I;
  };
  for (const D of W.list) if (D.key === 'despre') buildPyramid(D); else buildHall(D);
  /* ---------- acces din aplicație ---------- */
  const access = I => {
    I.ok = (x, z) => { // permis în sala curentă? (coordonate locale)
      if (I.pyr) { const r = I.level ? I.b.r1 : I.b.r0; return Math.abs(x) <= r && z >= -r && z <= r + (Math.abs(x) < I.b.door && !I.level ? .9 : 0); }
      const b = I.b; if (x < b.x0 || x > b.x1 || z < b.z0) return false; if (z <= b.z1) return true; return Math.abs(x) < b.gap && z <= b.zd;
    };
    I.exitAt = (x, z) => I.pyr ? (!I.level && Math.abs(x) < I.b.door && z > I.b.r0 + .2) : (Math.abs(x) < I.b.gap && z > I.b.z1 + .95);
    I.solve = (x, z, rad) => { for (let k = 0; k < 2; k++) for (const o of I.cols) { if (o.hx !== undefined) { const dx = x - o.x, dz = z - o.z, ex = o.hx + rad - Math.abs(dx), ez = o.hz + rad - Math.abs(dz); if (ex > 0 && ez > 0) { if (ex < ez) x = o.x + (dx < 0 ? -1 : 1) * (o.hx + rad); else z = o.z + (dz < 0 ? -1 : 1) * (o.hz + rad); } } else { const dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz), m = o.r + rad; if (d < m && d > 1e-4) { x = o.x + dx / d * m; z = o.z + dz / d * m; } } } return [x, z]; };
    I.blocks = (ox, oy, oz, dx, dy, dz, t) => { // raza (în coordonate locale) lovește vreo recuzită înainte de distanța t?
      for (const o of I.cols) { let s0 = 0, s1 = t;
        if (o.hx !== undefined) { for (const [p, d, c, h] of [[ox, dx, o.x, o.hx], [oz, dz, o.z, o.hz]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(p - c) > h) { s0 = 1; s1 = 0; } } else { let a = (c - h - p) / d, b = (c + h - p) / d; if (a > b) [a, b] = [b, a]; s0 = Math.max(s0, a); s1 = Math.min(s1, b); } } }
        else { const px = ox - o.x, pz = oz - o.z, A = dx * dx + dz * dz, B = px * dx + pz * dz, C = px * px + pz * pz - o.r * o.r; if (A < 1e-9) { if (C > 0) continue; } else { const q = B * B - A * C; if (q < 0) continue; const sq = Math.sqrt(q); s0 = Math.max(s0, (-B - sq) / A); s1 = Math.min(s1, (-B + sq) / A); } }
        if (s0 <= s1 && s0 < t) { const y = oy + dy * s0; if (y >= 0 && y <= o.h) return true; } }
      return false; };
  };
  for (const I of IN.list) access(I);
  IN.floorY = (I, lv) => I.pyr && lv ? PYI.pl + .1 : 0;
  IN.enter = (key, lv = 0) => { const I = IN.by[key]; if (!I) return null; if (IN.active && IN.active !== I) IN.active.show(false); IN.active = I; I.level = lv; I.show(true); IN.hover = null; return I; };
  IN.leave = () => { if (IN.active) IN.active.show(false); IN.active = null; IN.hover = null; };
  IN.pick = (o, d, maxT = 70) => { const I = IN.active; if (!I) return null; let best = null, bt = maxT; for (const e of I.ex) { if (I.pyr && e.lv !== I.level) continue; const dn = d[0] * e.n[0] + d[1] * e.n[1] + d[2] * e.n[2]; if (dn >= -1e-4) continue; const t = ((e.c[0] - o[0]) * e.n[0] + (e.c[1] - o[1]) * e.n[1] + (e.c[2] - o[2]) * e.n[2]) / dn; if (t <= 0 || t >= bt) continue; const px = o[0] + d[0] * t - e.c[0], py = o[1] + d[1] * t - e.c[1], pz = o[2] + d[2] * t - e.c[2]; if (Math.abs(px * e.r[0] + py * e.r[1] + pz * e.r[2]) <= e.hw + .1 && Math.abs(px * e.u[0] + py * e.u[1] + pz * e.u[2]) <= e.hh + .1 && !I.blocks(o[0] - I.ox, o[1], o[2] - I.oz, d[0], d[1], d[2], t - .05)) { best = e; bt = t; } } return best ? { e: best, t: bt } : null; };
  const hlM = M('#ffffff', 1.6, K.NEON);
  W.ticks.push((t, dt, S) => {
    const I = IN.active; if (!I) return; const bs = [W.dynVB, W.dynTA, W.dynTB, W.dynLB]; for (const b of bs) b.push(I.xf); for (const f of I.dyn) f(t, W.dynVB, S, dt); for (const b of bs) b.pop();
    const h = IN.hover; if (h && h.I === I) { const v = W.dynVB, fm = hlM, P = (a, b, k = .12) => [h.c[0] + h.r[0] * a + h.u[0] * b + h.n[0] * k, h.c[1] + h.r[1] * a + h.u[1] * b + h.n[1] * k, h.c[2] + h.r[2] * a + h.u[2] * b + h.n[2] * k], w = h.hw + .22, q = h.hh + .22, e = .07 + Math.sin(t * 6) * .015;
      for (const [x0, y0, x1, y1] of [[-w, -q, w, -q + e * 2], [-w, q - e * 2, w, q], [-w, -q, -w + e * 2, q], [w - e * 2, -q, w, q]]) v.q(P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1), h.n, fm, 0, 0, 1, 1); }
  });
  /* ---------- lumi suplimentare (dimensiunile din «Ecoul Stringurilor»): aceleași mecanisme, alt tip de încăpere ---------- */
  const newW = (key, ox, oz) => { // buffere mai mari; celule dincolo de planul îndepărtat al orașului
    const I = { key, idx: -1, ox, oz, vb: new VB(1 << 16), tA: new VB(1 << 14), tB: new VB(1 << 13), lb: new LB(1 << 13), ex: [], labels: [], cols: [], dyn: [], parts: [], items: [], level: 0, levels: 1, spawn: { x: 0, z: 0, yaw: 0, y: 0 }, world: true, actors: [] };
    I.xf = mat.trs(ox, 0, oz); for (const b of [I.vb, I.tA, I.tB, I.lb]) b.push(I.xf); return I;
  };
  IN.drop = I => { if (IN.active === I) return; for (const it of I.items) R.free(it); delete IN.by[I.key]; const i = IN.list.indexOf(I); if (i >= 0) IN.list.splice(i, 1); I.items = []; };
  IN.h = { M, mixc, cc, cb, addEx, newW, finish, access };
  return IN;
}
