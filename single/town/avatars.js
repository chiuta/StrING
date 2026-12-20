/* ===== Avatare: autorii StrING apar ca personaje fantastice (fără fotografii) · corp procedural, aripi, aureole, aure, mers ===== */
const AV_HIP = { biped: .92, robe: .95, tail: .95, stub: .5, hover: .9 }, AV_ID0 = 60, AV_NEAR = 48, AV_MID = 130;
const avRnd = (k, i) => { const x = Math.sin(k * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };
const avDk = (c, f) => { const r = typeof c === 'string' ? hex3(c) : c; return [r[0] * f, r[1] * f, r[2] * f]; };

function Avatars(W, groups) {
  const A = { list: [], by: {}, vis: [], sel: null, hov: null }, bySlug = new Map();
  for (const p of groups.__all || []) bySlug.set(p.s, p);
  const shadowM = Mt('#000000', 0, K.SHADOW, 0, 0, 0);
  const mk = a => { // materialele unui avatar (did unic → se luminează la trecerea cursorului)
    const P = a.l.pal, id = a.id, M = (c, e = 0, k = 0, al = 0, s = 0) => Mt(c, e, k, id, al, s);
    return {
      skin: M(P.skin), skin2: M(avDk(P.skin, .55)), cloth: M(P.cloth, .03), cloth2: M(avDk(P.cloth, .62)), trim: M(P.trim, .55), glow: M(P.glow, 1, K.BULB), neon: M(P.glow, .9, K.NEON), hair: M(P.hair || '#222222'),
      dark: M('#1b2133'), metal: M(P.cloth, .06, K.METAL), metalT: M(P.trim, .3, K.METAL), leaf: M('#4f9a45', .08, K.LEAF), bark: M(P.cloth, 0, K.MARBLE), pearl: M(P.cloth, .1, K.PEARL),
      gh: M(P.glow, .75, K.HOLOW, .9), gb: M(P.cloth, .55, K.HOLOB, .9), fl: M(P.glow, .28, K.EDGE, .55), fl2: M(P.trim, .28, K.EDGE, .45), wing: M(P.cloth, .3, K.EDGE, .6), holo: M(P.glow, .6, K.HOLO, .8)
    };
  };
  const hgt = l => AV_HIP[l.legs] + .9;
  const aura = new Set(['stars', 'runes', 'embers', 'leaves', 'bubbles', 'sparks', 'dots', 'dna', 'infinity', 'clock']);
  AUTHORS.forEach((d, i) => {
    const l = d.l, a = {
      i, k: d.k, n: d.n, e: d.e, d: d.d, c: d.c, l, h: d.h, dc: d.dc, id: AV_ID0 + i, k0: avRnd(i, 1) * 6.283, s: l.h / hgt(l), x: 0, y: 0, z: 0, hd: 0, ph: avRnd(i, 3) * 6.283, v: 0, idle: 0, nextIdle: 4 + avRnd(i, 4) * 25, gest: 0, wk: null, ws: 0, wsp: .62 + .4 * avRnd(i, 2), lat: (avRnd(i, 5) - .5) * 1.2,
      rooms: new Set([d.h, ...d.dc]), lv: d.k === 'aa2' || d.k === 'cristina' || d.k === 'sasha' || d.k === 'daria' ? 1 : 0, ps: d.p.map(s => bySlug.get(s)).filter(Boolean), rgb: hex3(l.pal.glow), inn: {}, d2: 0
    };
    a.ps.sort((x, y) => (new Date(y.d) - new Date(x.d)) || 0); a.m = mk(a); A.list.push(a); A.by[a.k] = a;
  });
  /* ---------- trasee în aer liber: fiecare autor primește bucla unui cartier (cel mai apropiat de lucrările lui, cu cel mult 6 pe cartier) ---------- */
  { const load = new Map(), pick = D => W.walks.filter(w => w.D === D && w.len > 40);
    for (const a of [...A.list].sort((x, y) => y.c - x.c)) {
      const keys = [...new Set([a.h, ...a.dc])].filter(k => W.D[k]), cands = keys.concat(W.list.map(D => D.key).filter(k => k !== 'despre' && !keys.includes(k)));
      let D = null; for (const k of cands) { if ((load.get(k) || 0) < 6 && pick(W.D[k]).length) { D = W.D[k]; break; } }
      if (!D) D = W.D[cands.find(k => pick(W.D[k]).length)] || W.list[1]; load.set(D.key, (load.get(D.key) || 0) + 1);
      const ws = pick(D), w = ws[(a.i * 7) % Math.max(1, ws.length)] || W.walks[a.i % W.walks.length]; a.wk = w; a.wD = D; a.ws0 = avRnd(a.i, 6) * w.len;
    } }
  const at = (w, s) => { // punct pe traseu: [x, z, direcția]
    let p = s; if (w.closed) p = ((s % w.len) + w.len) % w.len; else { const q = ((s % (2 * w.len)) + 2 * w.len) % (2 * w.len); p = q < w.len ? q : 2 * w.len - q; }
    let j = 1; while (j < w.L.length - 1 && w.L[j] < p) j++; const a = w.P[j - 1], b = w.P[j], f = (p - w.L[j - 1]) / ((w.L[j] - w.L[j - 1]) || 1);
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(b[0] - a[0], b[1] - a[1]) + (!w.closed && ((s % (2 * w.len)) + 2 * w.len) % (2 * w.len) >= w.len ? PI : 0)];
  };
  /* ---------- mișcare ---------- */
  const faceTo = (a, tx, tz, k) => { let d = Math.atan2(tx - a.x, tz - a.z) - a.hd; d = ((d + PI) % TAU + TAU) % TAU - PI; a.hd += d * k; };
  const outStep = (a, t, dt, S) => {
    const w = a.wk; if (!w) return; const stay = A.sel === a;
    if (stay || a.idle > 0) { a.idle = Math.max(0, a.idle - dt); a.v = 0; } else {
      a.ws += a.wsp * dt * (a.l.legs === 'hover' || a.l.legs === 'tail' ? .85 : 1); a.v = a.wsp; a.nextIdle -= dt;
      if (a.nextIdle < 0) { a.idle = 3 + avRnd(a.i, Math.floor(t)) * 3.5; a.nextIdle = 16 + avRnd(a.i, Math.floor(t) + 9) * 26; a.gest = a.idle; }
    }
    const [x, z, hd] = at(w, a.ws0 + a.ws), c = Math.cos(hd), s = Math.sin(hd), ox = x + c * a.lat, oz = z - s * a.lat;
    if (a.v > 0) { a.hd += (((hd - a.hd + PI) % TAU + TAU) % TAU - PI) * Math.min(1, dt * 6); } else if (S.eye) faceTo(a, S.eye[0], S.eye[2], Math.min(1, dt * 2.4));
    a.x = ox; a.z = oz; a.y = gY(ox, oz);
  };
  const inStep = (a, I, t, dt, S) => { // în sală: plimbare liberă între puncte alese la întâmplare (coordonate locale, ocolește obstacolele)
    let s = a.inn[I.key];
    if (!s) { s = a.inn[I.key] = { x: 0, z: 0, tx: 0, tz: 0, tt: 0 }; const b = I.pyr ? null : I.b; for (let k = 0; k < 40; k++) { const x = b ? lerp(b.x0 + 2, b.x1 - 2, avRnd(a.i, 20 + k)) : (avRnd(a.i, 20 + k) - .5) * I.b.r0, z = b ? lerp(b.z0 + 3, b.z1 - 3, avRnd(a.i, 70 + k)) : (avRnd(a.i, 70 + k) - .5) * I.b.r0; if (I.ok(x, z)) { const q = I.solve(x, z, .6); if (Math.hypot(q[0] - x, q[1] - z) < .02) { s.x = x; s.z = z; break; } } } s.tx = s.x; s.tz = s.z; }
    const stay = A.sel === a; s.tt -= dt;
    if (!stay && (s.tt < 0 || Math.hypot(s.tx - s.x, s.tz - s.z) < .4)) { for (let k = 0; k < 14; k++) { const b = I.b, x = I.pyr ? (Math.random() - .5) * 2 * b.r0 * .8 : lerp(b.x0 + 2, b.x1 - 2, Math.random()), z = I.pyr ? (Math.random() - .5) * 2 * b.r0 * .8 : lerp(b.z0 + 3, b.z1 - 3, Math.random()); if (I.ok(x, z)) { s.tx = x; s.tz = z; break; } } s.tt = 6 + Math.random() * 8; if (Math.random() < .4) { a.idle = 2.5 + Math.random() * 3; a.gest = a.idle; } }
    if (stay || a.idle > 0) { a.idle = Math.max(0, a.idle - dt); a.v = 0; } else {
      const dx = s.tx - s.x, dz = s.tz - s.z, d = Math.hypot(dx, dz) || 1, sp = a.wsp * dt, nx = s.x + dx / d * sp, nz = s.z + dz / d * sp, q = I.ok(nx, nz) ? I.solve(nx, nz, .55) : [s.x, s.z];
      if (I.ok(q[0], q[1]) && Math.hypot(q[0] - nx, q[1] - nz) < .15) { s.x = q[0]; s.z = q[1]; a.v = a.wsp; a.hd += (((Math.atan2(dx, dz) - a.hd + PI) % TAU + TAU) % TAU - PI) * Math.min(1, dt * 6); } else { a.v = 0; s.tt = 0; }
    }
    if (a.v === 0 && S.eye) faceTo(a, S.eye[0], S.eye[2], Math.min(1, dt * 2.4));
    a.x = I.ox + s.x; a.z = I.oz + s.z; a.y = W.interior.floorY(I, I.level);
  };
  const actStep = (a, I, t, dt, S) => { // pe platforma unei dimensiuni: plimbare liberă; în timpul «evenimentului» personajele se adună în jurul monumentului
    let s = a.inn[I.key]; if (!s) { const q = a.i * 2.399963, r = 9 + 15 * avRnd(a.i, 9); s = a.inn[I.key] = { x: Math.cos(q) * r, z: Math.sin(q) * r, tx: 0, tz: 0, tt: 0 }; s.tx = s.x; s.tz = s.z; }
    const stay = A.sel === a, ev = I.ev > 0 && !stay; s.tt -= dt;
    if (ev) { const n = I.actors.length, k = I.actors.indexOf(a), q = k / n * TAU + t * .12, r = 7; s.tx = Math.cos(q) * r; s.tz = Math.sin(q) * r; s.tt = .4; }
    else if (!stay && (s.tt < 0 || Math.hypot(s.tx - s.x, s.tz - s.z) < .4)) { for (let k = 0; k < 14; k++) { const q = Math.random() * TAU, r = 6 + Math.random() * (I.R - 12), x = Math.cos(q) * r, z = Math.sin(q) * r; if (I.ok(x, z)) { const p = I.solve(x, z, .6); if (Math.hypot(p[0] - x, p[1] - z) < .05) { s.tx = x; s.tz = z; break; } } } s.tt = 6 + Math.random() * 8; if (Math.random() < .4) { a.idle = 2.5 + Math.random() * 3; a.gest = a.idle; } }
    if (stay || (a.idle > 0 && !ev)) { a.idle = Math.max(0, a.idle - dt); a.v = 0; } else {
      const dx = s.tx - s.x, dz = s.tz - s.z, d = Math.hypot(dx, dz) || 1, sp = a.wsp * dt * (ev ? 1.7 : 1);
      if (d > .35) { const nx = s.x + dx / d * sp, nz = s.z + dz / d * sp, q = I.ok(nx, nz) ? I.solve(nx, nz, .55) : [s.x, s.z]; if (I.ok(q[0], q[1])) { s.x = q[0]; s.z = q[1]; a.v = a.wsp * (ev ? 1.7 : 1); a.hd += (((Math.atan2(dx, dz) - a.hd + PI) % TAU + TAU) % TAU - PI) * Math.min(1, dt * 6); } else { a.v = 0; s.tt = 0; } } else a.v = 0;
    }
    if (a.v === 0) { if (ev) faceTo(a, I.ox, I.oz, Math.min(1, dt * 3)); else if (S.eye) faceTo(a, S.eye[0], S.eye[2], Math.min(1, dt * 2.4)); }
    a.x = I.ox + s.x; a.z = I.oz + s.z; a.y = 0;
  };
  A.addActor = (spec, I, idx) => { // personaj dintr-un capitol; spec = {k, n, e, d, l (înfățișare), ch}
    const l = spec.l, a = { i: 300 + idx, k: spec.k, n: spec.n, e: spec.e, d: spec.d || '', c: 0, l, h: '', dc: [], id: AV_ID0 + 50 + (idx % 40), k0: avRnd(idx + 7, 1) * 6.283, s: l.h / hgt(l), x: 0, y: 0, z: 0, hd: 0, ph: avRnd(idx, 3) * 6.283, v: 0, idle: 0, nextIdle: 3, gest: 0, wk: null, ws: 0, wsp: .6 + .35 * avRnd(idx, 2), lat: 0, rooms: new Set([I.key]), lv: 0, ps: [], rgb: hex3(l.pal.glow), inn: {}, d2: 0, actor: true, ln: spec.ln || '', ch: spec.ch || '' };
    a.m = mk(a); I.actors.push(a); return a;
  };
  /* ---------- desen: corp în coordonate locale (înălțime nominală ≈ 1,8 m), orientat spre +z ---------- */
  const drawFull = (a, t, S) => {
    const V = W.dynVB, T = W.dynTA, TB = W.dynTB, Ln = W.dynLB, l = a.l, m = a.m, w = l.w || 1, hip = AV_HIP[l.legs], mv = a.v > 0, g = Math.sin(a.ph), glide = l.legs === 'hover' || l.legs === 'tail';
    const bob = glide ? Math.sin(t * 1.7 + a.k0) * .05 + (l.legs === 'hover' ? .15 : .03) : mv ? Math.abs(g) * .04 : 0, xf = mat.trs(a.x, a.y + bob * a.s, a.z, 0, a.hd, 0, a.s);
    for (const b of [V, T, TB, Ln]) b.push(xf);
    const P = (x, y, z) => mat.pt(xf, x, y, z), spk = (x, y, z, c, al, sz) => { const p = P(x, y, z); W.spr.add(p[0], p[1], p[2], c, al, sz, 0); };
    const gl = a.rgb, th = .6, ty = hip, sy = ty + th - .06, hy = hip + .77, gest = a.gest > 0 ? Math.sin(Math.min(1, a.gest) * PI) : 0, flap = Math.sin(t * (mv ? 5 : 2.6) + a.k0);
    if (a.gest > 0) a.gest = Math.max(0, a.gest - 1 / 60);
    // umbra de sub picioare
    T.q([-.5, .03, -.5], [.5, .03, -.5], [.5, .03, .5], [-.5, .03, .5], [0, 1, 0], shadowM, -1, -1, 1, 1);
    /* --- picioare / partea de jos --- */
    switch (l.legs) {
      case 'biped': for (const sg of [-1, 1]) { V.push(mat.trs(sg * .11 * w, hip, 0, mv ? g * sg * .7 : 0)); box(V, 0, -.46, 0, .17, .92, .2, m.dark); box(V, 0, -.9, .05, .19, .1, .32, m.cloth2); V.pop(); } break;
      case 'stub': for (const sg of [-1, 1]) { V.push(mat.trs(sg * .12 * w, hip, 0, mv ? g * sg * .8 : 0)); box(V, 0, -.22, 0, .2, .44, .22, m.dark); box(V, 0, -.46, .05, .22, .08, .32, m.cloth2); V.pop(); } break;
      case 'robe': cyl(V, 0, 0, 0, .35 * w + (mv ? Math.abs(g) * .02 : 0), .2 * w, hip + .02, 10, m.cloth); ring(V, 0, .035, 0, .33 * w, .38 * w, 10, m.trim); break;
      case 'tail': for (let i = 0; i < 5; i++) { const r0 = .22 * w * (1 - i * .15), r1 = .22 * w * (1 - (i + 1) * .15), off = Math.sin(t * 3 + i * .8 + a.k0) * .05 * i; V.push(mat.trs(0, 0, off)); cyl(V, 0, hip - (i + 1) * .17, 0, r1, r0, .17, 8, i % 2 ? m.cloth2 : m.cloth); V.pop(); }
        V.push(mat.trs(0, hip - .85, Math.sin(t * 3 + 4 + a.k0) * .25, Math.sin(t * 3 + a.k0) * .3, 0, 0)); box(V, -.14, -.05, 0, .3, .03, .14, m.trim); box(V, .14, -.05, 0, .3, .03, .14, m.trim); V.pop(); break;
      case 'hover': cyl(T, 0, .12, 0, .05, .3 * w, hip - .1, 8, m.gh); if (!(Math.floor(t * 8 + a.i) % 3)) spk((avRnd(a.i, Math.floor(t * 8)) - .5) * .3, .1 + avRnd(a.i, Math.floor(t * 8) + 1) * .3, (avRnd(a.i, Math.floor(t * 8) + 2) - .5) * .3, gl, .8, .2); break;
    }
    /* --- trunchi --- */
    switch (l.torso) {
      case 'tunic': tbox(V, 0, ty, 0, .40 * w, .26 * w, .5 * w, .3 * w, th, m.cloth); box(V, 0, ty + .04, 0, .42 * w, .05, .28 * w, m.trim); break;
      case 'metal': box(V, 0, ty + th / 2, 0, .46 * w, th, .3 * w, m.metal); box(V, 0, ty + th * .62, .155 * w, .2, .18, .03, m.glow); box(V, 0, ty + .04, 0, .48 * w, .06, .32 * w, m.metalT); break;
      case 'armor': box(V, 0, ty + th / 2, 0, .48 * w, th, .3 * w, m.metal); box(V, 0, ty + th * .5, .155 * w, .14, .52, .02, m.trim); for (const sg of [-1, 1]) sphere(V, sg * .3 * w, ty + th - .02, 0, .13, 6, m.metalT); break;
      case 'crystal': for (let i = 0; i < 5; i++) { T.push(mat.trs((i % 2 ? .13 : -.13) * w, ty + .06 + i * .1, ((i * 37) % 5 - 2) * .045, 0, i * 1.3, (i - 2) * .16)); pyramid(T, 0, 0, 0, .1 + .02 * (i % 3), .46, [m.gb, m.gb, m.gb, m.gb]); T.pop(); } sphere(V, 0, ty + th * .55, 0, .1, 6, m.glow); break;
      case 'bark': cyl(V, 0, ty - .02, 0, .27 * w, .2 * w, th + .04, 8, m.bark); sphere(V, .14 * w, ty + .3, .16, .07, 5, m.leaf); sphere(V, -.12 * w, ty + .45, .15, .06, 5, m.leaf); break;
      case 'cloud': sphere(V, -.14 * w, ty + .16, 0, .2, 6, m.pearl); sphere(V, .14 * w, ty + .16, 0, .2, 6, m.pearl); sphere(V, 0, ty + .36, 0, .25, 6, m.pearl); sphere(V, 0, ty + .1, .1, .17, 6, m.pearl); break;
      case 'water': cyl(T, 0, ty, 0, .27 * w, .22 * w, th, 10, m.gh); cyl(V, 0, ty + .08, 0, .1, .06, th - .16, 6, m.glow); break;
      case 'diamond': V.push(mat.trs(0, ty + th / 2, 0, 0, t * .8, 0)); T.push(mat.trs(0, ty + th / 2, 0, 0, t * .8, 0)); pyramid(T, 0, 0, 0, .22 * w, .3, [m.gb, m.gb, m.gb, m.gb]); T.push(mat.trs(0, 0, 0, PI, 0, 0)); pyramid(T, 0, 0, 0, .22 * w, .3, [m.gb, m.gb, m.gb, m.gb]); T.pop(); T.pop(); sphere(V, 0, 0, 0, .08, 5, m.glow); V.pop(); break;
      case 'hourglass': cyl(T, 0, ty, 0, .21 * w, .02, th / 2, 8, m.gh); cyl(T, 0, ty + th / 2, 0, .02, .21 * w, th / 2, 8, m.gh); cyl(V, 0, ty, 0, .15, .01, .13, 6, m.trim); spk(0, ty + th / 2 - ((t * .9 + a.k0) % 1) * .25, 0, [1, .9, .55], .9, .12); break;
    }
    /* --- pelerină --- */
    if (l.cape) { V.push(mat.trs(0, sy, -.17 * w, .12 + (mv ? .22 : 0) + Math.sin(t * 2.1 + a.k0) * .05, 0, 0)); box(V, 0, -.5, 0, .44 * w, 1.0, .035, m.cloth2); V.pop(); }
    /* --- aripi: pene, flăcări (aditiv, strălucitor) sau membrane de liliac/insectă --- */
    if (l.wings) {
      const kind = l.wings, flame = kind === 'flame', TX = flame ? TB : T;
      for (const sg of [-1, 1]) {
        const pv = mat.trs(sg * .1 * w, ty + .46, -.14, 0, sg * (.5 + flap * .28), 0); TX.push(pv); if (kind === 'feather') V.push(pv);
        if (kind === 'bat' || kind === 'insect') {
          const n = kind === 'bat' ? 4 : 3, len = kind === 'bat' ? .9 : .72, tips = [];
          for (let j = 0; j < n; j++) { const th = .62 - j * (1.25 / (n - 1)), L = len * (1 - .1 * j) * (kind === 'bat' && j === 0 ? 1.1 : 1); tips.push([sg * Math.cos(th) * L, Math.sin(th) * L, 0]); T.push(mat.trs(0, 0, 0, 0, 0, sg * th)); box(T, sg * L / 2, 0, 0, L, .025, .03, kind === 'bat' ? m.cloth2 : m.gh); T.pop(); }
          for (let j = 0; j < n - 1; j++) { T.tri([0, 0, 0], tips[j], tips[j + 1], [0, 0, 1], [0, 0, 1], [0, 0, 1], m.wing, [0, 0], [1, 0], [1, 1]); T.tri([0, 0, 0], tips[j + 1], tips[j], [0, 0, -1], [0, 0, -1], [0, 0, -1], m.wing, [0, 0], [1, 1], [1, 0]); }
        } else {
          const n = flame ? 6 : 5;
          for (let j = 0; j < n; j++) {
            const ang = sg * (.5 - j * (flame ? .2 : .2)), len = (flame ? .95 : .8) - j * .07 + (flame ? Math.sin(t * 9 + j * 1.7 + a.k0) * .06 : 0);
            TX.push(mat.trs(0, 0, 0, 0, 0, ang)); box(TX, sg * len / 2, 0, 0, len, .02, flame ? .13 - j * .008 : .09, flame ? (j % 2 ? m.fl2 : m.fl) : m.fl2); TX.pop();
            if (flame && j % 2 === 0) { const q = mat.pt(mat.mul(pv, mat.trs(0, 0, 0, 0, 0, ang)), sg * len, 0, 0), pp = P(q[0], q[1], q[2]); W.spr.add(pp[0], pp[1], pp[2], gl, .75, .35, 0); }
          }
        }
        TX.pop(); if (kind === 'feather') V.pop();
      }
    }
    /* --- brațe --- */
    const arm = sg => {
      const raised = a.gest > 0 && sg > 0 ? -2.2 * gest : 0, rot = mv ? -g * sg * .6 : Math.sin(t * 1.3 + a.k0 + sg) * .05, held = l.held && sg > 0 ? -.55 : 0;
      V.push(mat.trs(sg * (.25 * w + .02), sy, 0, rot + raised + held, 0, sg * .08));
      if (l.torso === 'bark') { box(V, 0, -.28, 0, .07, .6, .07, m.bark); sphere(V, 0, -.6, 0, .07, 5, m.leaf); }
      else if (l.torso === 'crystal' || l.torso === 'water' || l.torso === 'diamond' || l.torso === 'cloud') { box(T, 0, -.26, 0, .08, .52, .08, l.torso === 'cloud' ? m.gh : m.gb); sphere(V, 0, -.55, 0, .05, 5, m.glow); }
      else if (l.torso === 'metal' || l.torso === 'armor') { box(V, 0, -.26, 0, .1, .52, .11, m.metal); sphere(V, 0, -.55, 0, .055, 5, m.metalT); }
      else { box(V, 0, -.26, 0, .1, .52, .11, m.cloth); sphere(V, 0, -.55, 0, .055, 5, m.skin); }
      V.pop();
    };
    arm(-1); arm(1);
    if ((l.arms || 2) > 2) for (const sg of [-1, 1]) { V.push(mat.trs(sg * .24 * w, sy - .2, .02, Math.sin(t * 1.9 + sg) * .25 - .3, 0, sg * .25)); box(V, 0, -.24, 0, .08, .48, .09, l.torso === 'metal' ? m.metal : m.cloth); V.pop(); }
    /* --- cap --- */
    switch (l.head) {
      case 'round': sphere(V, 0, hy, 0, .13, 8, m.skin); sphere(V, 0, hy + .015, -.02, .14, 6, m.hair, .1, PI / 2); box(V, -.045, hy + .01, .118, .03, .03, .02, m.dark); box(V, .045, hy + .01, .118, .03, .03, .02, m.dark); break;
      case 'hood': cyl(V, 0, hy - .13, -.01, .18, .02, .4, 8, m.cloth); sphere(V, 0, hy - .01, .045, .1, 6, m.skin2); box(V, -.04, hy, .13, .035, .03, .02, m.glow); box(V, .04, hy, .13, .035, .03, .02, m.glow); break;
      case 'helm': box(V, 0, hy, 0, .27, .3, .27, m.metal); box(V, 0, hy + .01, .136, .2, .05, .02, m.glow); box(V, 0, hy + .17, 0, .06, .08, .24, m.metalT); break;
      case 'visor': sphere(V, 0, hy, 0, .14, 8, m.metal); box(V, 0, hy + .01, .125, .21, .065, .04, m.glow); break;
      case 'mask': sphere(V, 0, hy, 0, .13, 8, m.skin); box(V, 0, hy, .12, .2, .22, .02, m.trim); box(V, -.045, hy + .02, .135, .05, .025, .01, m.dark); box(V, .045, hy + .02, .135, .05, .025, .01, m.dark); break;
      case 'ears': sphere(V, 0, hy, 0, .13, 8, m.skin); for (const sg of [-1, 1]) cyl(V, sg * .09, hy + .09, 0, .05, 0, .2, 5, m.hair); box(V, -.045, hy + .01, .118, .03, .03, .02, m.dark); box(V, .045, hy + .01, .118, .03, .03, .02, m.dark); break;
      case 'three-eyed': sphere(V, 0, hy + .06, 0, .115, 8, m.skin); sphere(V, 0, hy - .04, .01, .11, 6, m.skin); for (const [x, y] of [[-.05, 0], [.05, 0], [0, .075]]) box(V, x, hy + y, .115, .035, .03, .02, m.glow); break;
      case 'diamond': V.push(mat.trs(0, hy, 0, 0, t * 1.2, 0)); T.push(mat.trs(0, hy, 0, 0, t * 1.2, 0)); pyramid(T, 0, 0, 0, .13, .17, [m.gb, m.gb, m.gb, m.gb]); T.push(mat.trs(0, 0, 0, PI, 0, 0)); pyramid(T, 0, 0, 0, .13, .17, [m.gb, m.gb, m.gb, m.gb]); T.pop(); T.pop(); sphere(V, 0, 0, 0, .05, 5, m.glow); V.pop(); break;
      case 'twin': sphere(V, -.15, hy, 0, .11, 7, m.skin); sphere(V, .15, hy + .02, 0, .11, 7, m.skin); box(V, -.15, hy, .105, .09, .03, .02, m.glow); box(V, .15, hy + .02, .105, .09, .03, .02, m.glow); break;
    }
    /* --- pălărie / coroană --- */
    const hat = l.hat, hz = hy + .12;
    if (hat === 'wide') { cyl(V, 0, hz - .02, 0, .36, .36, .025, 10, m.cloth2, { bot: true }); cyl(V, 0, hz, 0, .15, .12, .15, 8, m.cloth2); }
    else if (hat === 'crown') { cyl(V, 0, hz - .02, 0, .14, .14, .05, 8, m.trim); for (let i = 0; i < 6; i++) { const q = i * TAU / 6; cyl(V, Math.cos(q) * .13, hz + .03, Math.sin(q) * .13, .03, 0, .1 + .035 * (i % 2), 4, m.trim); } }
    else if (hat === 'cone') { cyl(V, 0, hz - .03, 0, .21, 0, .55, 8, m.cloth); ring(V, 0, hz - .02, 0, .21, .3, 8, m.cloth2); spk(0, hz + .54, 0, [1, .95, .7], .9, .2); }
    else if (hat === 'plume') { sphere(V, 0, hz - .06, 0, .145, 6, m.cloth, 0, PI / 2); tube(V, [[.07, hz, -.05], [.17, hz + .26, -.1], [.13, hz + .5, -.2]], .018, 4, m.trim); }
    else if (hat === 'leaf') { for (let i = 0; i < 6; i++) { const q = i * TAU / 6; sphere(V, Math.cos(q) * .125, hz - .01, Math.sin(q) * .125, .06, 5, m.leaf); } }
    else if (hat === 'antlers') { for (const sg of [-1, 1]) { tube(V, [[sg * .07, hz - .02, 0], [sg * .15, hz + .18, 0], [sg * .23, hz + .38, 0]], .016, 4, m.bark); tube(V, [[sg * .15, hz + .18, 0], [sg * .06, hz + .3, 0]], .013, 4, m.bark); } }
    else if (hat === 'moon') { T.push(mat.trs(0, hz + .26, 0, PI / 2, 0, 0)); ring(T, 0, 0, 0, .1, .17, 12, m.fl, .55, TAU - .55); T.pop(); }
    else if (hat === 'gears') { for (const [r, y, d] of [[.17, .32, 1], [.1, .45, -1]]) { V.push(mat.trs(.0, hz + y, 0, 0, t * d * 1.4, 0)); cyl(V, 0, 0, 0, r, r, .035, 7, m.metalT, { bot: true }); V.pop(); } }
    /* --- obiect în mână (plutește lângă mâna dreaptă) --- */
    if (l.held) {
      const hx = .46 * w, hyy = ty + .22 + Math.sin(t * 1.6 + a.k0) * .03, hzz = .3;
      switch (l.held) {
        case 'lyre': V.push(mat.trs(hx, hyy, hzz, 0, -.3, 0)); box(V, -.09, 0, 0, .025, .4, .025, m.trim); box(V, .09, 0, 0, .025, .4, .025, m.trim); box(V, 0, .2, 0, .2, .025, .025, m.trim); for (let i = -2; i <= 2; i++) Ln.seg([i * .036, -.17, 0], [i * .036, .19, 0], gl, .9); V.pop(); break;
        case 'book': V.push(mat.trs(hx * .5, hyy + .1, hzz + .08, -.7, t * .5 + a.k0, 0)); box(V, -.1, 0, 0, .19, .03, .26, m.cloth2); box(V, .1, 0, 0, .19, .03, .26, m.cloth2); box(V, 0, .02, 0, .36, .01, .24, m.glow); V.pop(); break;
        case 'rose': tube(V, [[hx, hyy - .2, hzz], [hx + .03, hyy, hzz], [hx, hyy + .2, hzz]], .012, 4, m.leaf); sphere(V, hx, hyy + .23, hzz, .06, 6, M0(a, '#e0204a')); break;
        case 'lantern': V.push(mat.trs(hx, hyy, hzz)); box(V, 0, 0, 0, .14, .22, .14, m.metal); sphere(V, 0, 0, 0, .06, 5, m.glow); V.pop(); spk(hx, hyy, hzz, gl, .9, .6); break;
        case 'orb': sphere(V, hx, hyy + .1, hzz, .09, 7, m.glow); Ln.push(mat.trs(hx, hyy + .1, hzz, t * .9, t * .6, 0)); Ln.circle(0, 0, 0, .17, 20, gl, .9, 0, 'xz'); Ln.pop(); spk(hx, hyy + .1, hzz, gl, .8, .5); break;
        case 'sword': V.push(mat.trs(hx, hyy, hzz, .15, 0, -.1)); box(V, 0, .34, 0, .045, .7, .014, m.metalT); box(V, 0, -.02, 0, .22, .03, .04, m.trim); box(V, 0, -.12, 0, .035, .18, .035, m.cloth2); V.pop(); break;
        case 'staff': cyl(V, hx, 0, hzz, .022, .022, 1.85, 5, m.bark); sphere(V, hx, 1.92, hzz, .08, 6, m.glow); spk(hx, 1.92, hzz, gl, .9, .55); break;
        case 'artifact': V.push(mat.trs(hx, hyy + .14, hzz, 0, t * 1.1, 0)); T.push(mat.trs(hx, hyy + .14, hzz, 0, t * 1.1, 0)); pyramid(T, 0, 0, 0, .09, .14, [m.gb, m.gb, m.gb, m.gb]); T.push(mat.trs(0, 0, 0, PI, 0, 0)); pyramid(T, 0, 0, 0, .09, .14, [m.gb, m.gb, m.gb, m.gb]); T.pop(); T.pop(); sphere(V, 0, 0, 0, .035, 4, m.glow); V.pop(); break;
        case 'caduceus': cyl(V, hx, 0, hzz, .02, .02, 1.5, 5, m.trim); { const P1 = [], P2 = []; for (let i = 0; i <= 14; i++) { const q = i / 14, ang = q * 11 + t; P1.push([hx + Math.cos(ang) * .06, .4 + q * 1.0, hzz + Math.sin(ang) * .06]); P2.push([hx + Math.cos(ang + PI) * .06, .4 + q * 1.0, hzz + Math.sin(ang + PI) * .06]); } Ln.poly(P1, gl, .9, 0, false); Ln.poly(P2, gl, .9, 0, false); } sphere(V, hx, 1.55, hzz, .05, 5, m.glow); break;
        case 'trumpet': V.push(mat.trs(hx, hyy + .15, hzz + .05, -1.2, 0, 0)); cyl(V, 0, 0, 0, .02, .02, .4, 5, m.trim); cyl(V, 0, .4, 0, .02, .1, .16, 7, m.trim); V.pop(); if (a.gest > 0) spk(hx, hyy + .5, hzz + .5, [1, .9, .6], .8, .6); break;
      }
    }
    /* --- aureole (inele de linii) --- */
    if (l.halo > 0) for (let i = 0; i < l.halo; i++) { Ln.push(mat.trs(0, hy + .34 + i * .09, 0, .35 * Math.sin(t * .8 + i), t * (.7 + i * .35), 0)); Ln.circle(0, 0, 0, .22 + i * .1, 24, i % 2 ? [1, 1, 1] : gl, .95, 0, 'xz'); Ln.pop(); }
    /* --- aură --- */
    const au = l.aura;
    if (au === 'stars') for (let i = 0; i < 7; i++) { const q = t * .6 + i * .9 + a.k0, r = .55 + .15 * Math.sin(i * 2.3); spk(Math.cos(q) * r, .3 + (i / 7) * 1.5 + Math.sin(t + i) * .1, Math.sin(q) * r, i % 2 ? [1, 1, 1] : gl, .55 + .45 * Math.sin(t * 3 + i), .14); }
    else if (au === 'runes') for (let i = 0; i < 3; i++) { const q = t * .45 + i * 2.1, x = Math.cos(q) * .65, z = Math.sin(q) * .65, y = hip + .3 + i * .28; Ln.push(mat.trs(x, y, z, 0, -q + PI / 2, 0)); Ln.poly([[-.06, -.07, 0], [.06, -.07, 0], [.06, .0, 0], [-.06, .0, 0], [-.06, .07, 0], [.06, .07, 0]], gl, .9, 0, false); Ln.pop(); spk(x, y, z, gl, .6, .12); }
    else if (au === 'embers') for (let i = 0; i < 8; i++) { const ph = (t * .5 + i / 8 + a.k0) % 1, q = i * 2.4 + t * .3; spk(Math.cos(q) * .4 * (1 - ph * .4), .1 + ph * 2.0, Math.sin(q) * .4 * (1 - ph * .4), [1, .55 - ph * .3, .2], 1 - ph, .17 * (1 - ph * .5)); }
    else if (au === 'leaves') for (let i = 0; i < 7; i++) { const ph = (t * .22 + i / 7 + a.k0) % 1, q = i * 2.1 + t * .6; spk(Math.cos(q) * (.3 + ph * .35), 2.1 - ph * 2.0, Math.sin(q) * (.3 + ph * .35), [.55, .95, .45], .85, .15); }
    else if (au === 'bubbles') for (let i = 0; i < 7; i++) { const ph = (t * .3 + i / 7 + a.k0) % 1, q = i * 2.7; spk(Math.cos(q + t * .4) * .35, ph * 2.0, Math.sin(q + t * .4) * .35, [.6, .9, 1], .6 * (1 - ph * .4), .2 + .1 * Math.sin(i)); }
    else if (au === 'sparks') for (let i = 0; i < 6; i++) { const k = Math.floor(t * 6 + i * 3); if (avRnd(a.i + i, k) < .5) spk((avRnd(a.i, k + i) - .5) * 1.0, .1 + avRnd(a.i, k + 9 + i) * 1.8, (avRnd(a.i, k + 5 + i) - .5) * 1.0, gl, .95, .16); }
    else if (au === 'dots') for (let i = 0; i < 7; i++) { const q = t * (.5 + (i % 3) * .2) + i, r = .5 + (i % 3) * .1; spk(Math.cos(q) * r, .35 + (i / 7) * 1.5, Math.sin(q) * r, gl, .9, .1); }
    else if (au === 'dna') { const P1 = [], P2 = []; for (let i = 0; i <= 18; i++) { const q = i / 18, ang = q * 8 + t * 1.3; P1.push([Math.cos(ang) * .5, .1 + q * 2.0, Math.sin(ang) * .5]); P2.push([Math.cos(ang + PI) * .5, .1 + q * 2.0, Math.sin(ang + PI) * .5]); } Ln.poly(P1, gl, .85, 0, false); Ln.poly(P2, [1, 1, 1], .85, 0, false); for (let i = 1; i < 18; i += 3) Ln.seg(P1[i], P2[i], [.6, .8, 1], .6); }
    else if (au === 'infinity') { const P = []; for (let i = 0; i <= 28; i++) { const q = i / 28 * TAU, d = 1 + Math.sin(q) ** 2; P.push([.3 * Math.cos(q) / d * 1.6, 0, .3 * Math.sin(q) * Math.cos(q) / d * 1.6]); } Ln.push(mat.trs(0, hy + .45, 0, 0, t * .8, 0)); Ln.poly(P, [1, .9, .5], .95, 0, true); Ln.pop(); }
    else if (au === 'clock') { Ln.push(mat.trs(0, hy + .5, 0, PI / 2 * .0, t * .3, 0)); Ln.circle(0, 0, 0, .2, 24, gl, .9, 0, 'xy'); Ln.seg([0, 0, 0], [Math.sin(t) * .15, Math.cos(t) * .15, 0], [1, 1, 1], .95); Ln.seg([0, 0, 0], [Math.sin(t / 12) * .1, Math.cos(t / 12) * .1, 0], gl, .95); Ln.pop(); }
    /* --- efecte speciale --- */
    if (l.fx === 'shadow') for (let i = 0; i < 5; i++) { const ph = (t * .4 + i / 5) % 1; spk(Math.sin(i * 3.1 + t) * .3, .2 + ph * 1.8, Math.cos(i * 2.3 + t) * .3 - .1, [.35, .15, .5], .5 * (1 - ph), .35); }
    else if (l.fx === 'glitch' && Math.sin(t * 37 + a.k0) > .93) { box(T, (avRnd(a.i, Math.floor(t * 30)) - .5) * .8, ty + .3, 0, .5, .08, .3, m.fl); }
    else if (l.fx === 'mirror') { T.push(mat.trs(.95, 0, 0, 0, PI, 0)); box(T, 0, ty + .3, 0, .4 * w, .6, .2, m.gh); sphere(T, 0, hy, 0, .13, 6, m.gh); T.pop(); }
    for (const b of [V, T, TB, Ln]) b.pop();
  };
  const M0 = (a, c) => Mt(c, .15, K.PLAIN, a.id);
  /* ---------- varianta simplificată (distanță medie): siluetă + lumină ---------- */
  const drawMid = (a, t) => {
    const V = W.dynVB, T = W.dynTA, l = a.l, m = a.m, w = l.w || 1, hip = AV_HIP[l.legs], bob = (l.legs === 'hover' ? .15 : 0) + (a.v > 0 ? Math.abs(Math.sin(a.ph)) * .04 : 0);
    V.push(mat.trs(a.x, a.y + bob * a.s, a.z, 0, a.hd, 0, a.s));
    if (l.legs === 'biped' || l.legs === 'stub') box(V, 0, hip / 2, 0, .3 * w, hip, .2, m.dark); else cyl(V, 0, 0, 0, .3 * w, .12, hip, 6, l.legs === 'hover' ? m.gh : m.cloth);
    box(V, 0, hip + .3, 0, .44 * w, .6, .28 * w, l.torso === 'metal' || l.torso === 'armor' ? m.metal : m.cloth); sphere(V, 0, hip + .77, 0, .13, 5, l.head === 'helm' || l.head === 'visor' ? m.metal : m.skin);
    if (l.wings) for (const sg of [-1, 1]) box(T, sg * .45, hip + .55, -.15, .7, .02, .3, m.wing);
    if (l.hat === 'cone') cyl(V, 0, hip + .88, 0, .2, 0, .5, 6, m.cloth);
    V.pop();
    const p = [a.x, a.y + hip * a.s + 1.1 * a.s, a.z]; W.spr.add(p[0], p[1], p[2], a.rgb, .85, 1.2 * a.s + .5, 0);
  };
  /* ---------- pas pe cadru ---------- */
  A.tick = (t, dt, S) => {
    const eye = S.eye || [0, 40, 0], I = S.inI || null, vis = A.vis; vis.length = 0;
    if (I && I.world) for (const a of I.actors) { actStep(a, I, t, dt, S); a.ph += a.v * dt * 3.3; const dx = a.x - eye[0], dy = a.y + 1 - eye[1], dz = a.z - eye[2]; a.d2 = dx * dx + dy * dy + dz * dz; vis.push(a); }
    for (const a of A.list) {
      if (I) { if (!a.rooms.has(I.key) || (I.pyr && a.lv !== I.level)) continue; (I.world ? actStep : inStep)(a, I, t, dt, S); } else outStep(a, t, dt, S);
      a.ph += a.v * dt * 3.3; const dx = a.x - eye[0], dy = a.y + 1 - eye[1], dz = a.z - eye[2]; a.d2 = dx * dx + dy * dy + dz * dz; vis.push(a);
    }
    vis.sort((p, q) => p.d2 - q.d2); let near = 0;
    for (const a of vis) {
      const d = Math.sqrt(a.d2);
      if (d < (I ? 60 : AV_NEAR) && near < 14) { near++; drawFull(a, t, S); }
      else if (d < AV_MID) drawMid(a, t); else if (!I) { W.spr.add(a.x, a.y + 2.2, a.z, a.rgb, .8, 2.6, 0); }
    }
  };
  W.ticks.push(A.tick);
  /* ---------- selectare cu raza (capsulă verticală în jurul avatarului) ---------- */
  A.pick = (ray, maxD = 150) => { // cilindru vertical în jurul fiecărui avatar; toleranța crește cu distanța (atingeri pe ecran tactil)
    let best = null, bt = Infinity;
    for (const a of A.vis) {
      if (a.d2 > maxD * maxD) continue; const dist = Math.sqrt(a.d2), r = .55 * Math.max(.8, a.s) + dist * .006, h = (AV_HIP[a.l.legs] + .95) * a.s + (a.l.legs === 'hover' ? .2 : 0);
      const ox = ray.o[0] - a.x, oz = ray.o[2] - a.z, dx = ray.d[0], dz = ray.d[2], a2 = dx * dx + dz * dz; let t0 = 0, t1 = 1e9;
      if (a2 < 1e-9) { if (Math.hypot(ox, oz) > r) continue; } else { const b = ox * dx + oz * dz, c = ox * ox + oz * oz - r * r, ds = b * b - a2 * c; if (ds < 0) continue; const sq = Math.sqrt(ds); t0 = (-b - sq) / a2; t1 = (-b + sq) / a2; if (t1 < 0) continue; t0 = Math.max(t0, 0); }
      const y0 = ray.o[1] + ray.d[1] * t0 - a.y, y1 = ray.o[1] + ray.d[1] * Math.min(t1, 1e4) - a.y; if (Math.max(y0, y1) < -.15 || Math.min(y0, y1) > h + .25) continue;
      if (t0 < bt) { bt = t0; best = a; }
    }
    return best;
  };
  A.postsOf = a => a.ps;
  return A;
}
