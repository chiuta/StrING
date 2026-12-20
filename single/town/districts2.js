/* ===== Cartiere (2/2): Evenimente · Astro · Istoric · Știri · Facebook · Muzică · Atlantykron ===== */
const barQ = (vb, cx, cz, w, h, m) => { // bară cu v=0 jos și v=1 sus (pentru shaderul de egalizator)
  const x0 = cx - w / 2, x1 = cx + w / 2, z0 = cz - w / 2, z1 = cz + w / 2;
  vb.q([x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1], [0, 0, 1], m, 0, 0, 1, 1); vb.q([x1, 0, z0], [x0, 0, z0], [x0, h, z0], [x1, h, z0], [0, 0, -1], m, 0, 0, 1, 1);
  vb.q([x1, 0, z1], [x1, 0, z0], [x1, h, z0], [x1, h, z1], [1, 0, 0], m, 0, 0, 1, 1); vb.q([x0, 0, z0], [x0, 0, z1], [x0, h, z1], [x0, h, z0], [-1, 0, 0], m, 0, 0, 1, 1);
  vb.q([x0, h, z1], [x1, h, z1], [x1, h, z0], [x0, h, z0], [0, 1, 0], m, 0, 1, 1, 1);
};
const stick = (vb, p, q, th, m) => { const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz) || 1; vb.push(mat.trs((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, -Math.asin(clamp(dy / L, -1, 1)), Math.atan2(dx, dz), 0)); box(vb, 0, 0, 0, th, th, L, m); vb.pop(); };
const FW = [[1, .55, .25], [1, .3, .6], [.4, .8, 1], [.6, 1, .5], [1, .9, .35], [.8, .5, 1]];

/* ---------- EVENIMENTE: scena, laserele, focul de artificii, roata ---------- */
BUILD.evenimente = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, base = A('#2a1a10', 0, K.MARBLE), metal = A('#a08a78', 0, K.METAL), org = A('#ff8a3d', 1, K.NEON), dark = A('#140c08', 0, K.PLAIN), led = A('#ffb067', .9, 9, 0, 0), stall = A('#5a3a24', 0, K.BLDG, .8, 3);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 39.5, 38.8, .35, 56, base, { bot: false });
    box(vb, -18, .9, 0, 16, 1.8, 28, dark); box(vb, -25.5, 8.4, 0, .8, 12, 24, dark); vb.q([-25, 3, -11.6], [-25, 3, 11.6], [-25, 13.4, 11.6], [-25, 13.4, -11.6], [1, 0, 0], led, 0, 0, 1, 1);
    for (const [x, z] of [[-11, -13], [-11, 13], [-25, -13], [-25, 13]]) cyl(vb, x, 1.8, z, .5, .5, 14, 8, metal);
    for (const z of [-13, 13]) box(vb, -18, 15.9, z, 14.4, .5, .5, metal); box(vb, -11, 15.9, 0, .5, .5, 26.4, metal); box(vb, -25, 15.9, 0, .5, .5, 26.4, metal);
    for (let i = 0; i < 7; i++) lb.seg([-25, 15.6, -12 + i * 4], [-11, 15.6, -12 + i * 4], [1, .6, .3], .7, 0);
    D.obb(-18, 0, 8, 14);
    for (let i = 0; i < 6; i++) { const z = -15 + i * 6; vb.push(mat.trs(20, 0, z, 0, 0, 0)); box(vb, 0, 1.2, 0, 3, 2.4, 3, stall); box(vb, 0, 2.7, 0, 3.6, .25, 3.6, i % 2 ? org : A('#fff0e0', .15, K.PLAIN)); vb.pop(); D.col(20, z, 2); }
    // ghirlande de becuri (festoon) peste platou
    for (let k = 0; k < 3; k++) { const z0 = -22 + k * 22, P = []; for (let i = 0; i <= 24; i++) { const f = i / 24, x = lerp(-8, 30, f); P.push([x, 8.5 - Math.sin(PI * f) * 2.6 + Math.sin(f * 14 + k) * .15, z0 + Math.sin(f * 3 + k) * 2.5]); } lb.poly(P, [1, .8, .5], .55, 0, false); for (let i = 0; i < P.length; i += 2) box(vb, P[i][0], P[i][1] - .3, P[i][2], .35, .35, .35, A(hueC(.07 + i * .01, .6, 1), 1, K.BULB)); }
    for (const [x, z] of [[-8, -22], [-8, 22], [30, -22], [30, 22]]) cyl(vb, x, 0, z, .35, .3, 9, 6, metal);
    for (let i = 0; i < 8; i++) { const a = TAU * i / 8 + .2, r = rr(32, 36); W.treeAt(Math.cos(a) * r, Math.sin(a) * r, rr(4, 6), D.id); }
    for (const [x, z] of [[2, 18], [2, -18], [12, 24], [12, -24]]) W.lampAt(D, x, z, 0, 5.2, '#ffc890');
    // roata panoramică (osia)
    cyl(vb, 14, 0, -26, .9, .6, 13.5, 8, metal); cyl(vb, 14, 0, -20, .9, .6, 13.5, 8, metal); D.col(14, -23, 5);
  });
  W.part(D, { pivot: [14, 14, -23], cap: 4096, build: v => { torus(v, 11, .3, 40, 4, A('#ffb067', .8, K.NEON)); torus(v, 5, .2, 24, 4, A('#ff8a3d', .8, K.NEON)); for (let i = 0; i < 16; i++) { const a = TAU * i / 16; stick(v, [0, 0, 0], [Math.cos(a) * 11, Math.sin(a) * 11, 0], .16, metal); } }, upd: t => mat.trs(0, 0, 0, 0, 0, t * .12) });
  // gondolele, laserele, focurile de artificii, mulțimea (dinamic)
  const gm = A('#ffd9a0', .55, K.GLASS, .9, 4), crowd = Array.from({ length: 70 }, () => ({ x: rr(-8, 14), z: rr(-16, 16), p: rnd() * 6 }));
  W.ticks.push((t, dt, S) => {
    const v = W.dynVB; v.push(D.xf);
    for (let i = 0; i < 12; i++) { const a = t * .12 + TAU * i / 12, x = 14 + Math.cos(a) * 11, y = 14 + Math.sin(a) * 11; v.push(mat.trs(x, y - 1.1, -23)); box(v, 0, 0, 0, 1.8, 1.4, 3.4, gm); box(v, 0, .8, 0, 2.1, .2, 3.7, org); v.pop(); }
    v.pop();
    const dl = W.dynLB; dl.did = D.id; dl.push(D.xf);
    for (let i = 0; i < 9; i++) { const c = FW[i % 6], a = Math.sin(t * .8 + i * .7) * .9, b = .25 + .2 * Math.sin(t * 1.1 + i); dl.seg([-24.5, 11, -8 + i * 2], [-24.5 + Math.cos(a) * 64 * Math.cos(b), 11 + Math.sin(b) * 40 + 4, -8 + i * 2 + Math.sin(a) * 60], c, .9, 0); }
    dl.pop(); dl.did = 0;
    for (const c of crowd) { const [wx, wz] = D.w(c.x, c.z); W.spr.add(wx, 1.5 + Math.abs(Math.sin(t * 3 + c.p)) * .5, wz, [1, .78, .55], .9, 1.5, 0); }
    // artificii: două fluxuri decalate
    for (let s = 0; s < 2; s++) {
      const tt = t + s * 1.6, ev = Math.floor(tt / 3.3), u = tt - ev * 3.3, h = hash1(ev * 3.1 + s * 17), cx = lerp(-4, 22, hash1(ev * 1.7 + s)), cz = lerp(-14, 14, hash1(ev * 5.3 + s)), top = 36 + h * 14, c = FW[Math.floor(hash1(ev + s * 9) * 6)];
      const [wx, wz] = D.w(cx, cz);
      if (u < 1.1) { const y = easeOut(u / 1.1) * top; W.spr.add(wx, y, wz, [1, .9, .6], 1, 2.6, 0); for (let k = 0; k < 6; k++) W.spr.add(wx, y - k * 1.6, wz, [1, .6, .3], .6 * (1 - k / 6), 2, 0); }
      else { const e = u - 1.1; if (e < 2.4) for (let k = 0; k < 90; k++) { const yy = 1 - 2 * (k + .5) / 90, r = Math.sqrt(1 - yy * yy), a = k * 2.399963, sp = 17 + (k % 5) * 2.5, f = Math.min(1, e / .9); W.spr.add(wx + Math.cos(a) * r * sp * f, top + yy * sp * f - e * e * 3.2, wz + Math.sin(a) * r * sp * f, (k % 7 === 0) ? [1, 1, 1] : c, Math.max(0, 1 - e / 2.4) * (.6 + .4 * Math.sin(e * 30 + k)), 3.2, 0); } }
    }
  });
  D.walkL(D.ring(4, 0, 22, 26), 6); D.walkL([[-6, -22], [-6, 22], [28, 22], [28, -22]], 4);
  D.anchorY = 28; D.h = 40; D.pick = { x: D.x, z: D.z, r: 38, h: 44 };
};

/* ---------- ASTRO: observator, radiotelescop, farfuria ARES, armilară ---------- */
BUILD.astro = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, base = A('#15163a', 0, K.MARBLE), wall = A('#25286a', 0, K.BLDG, .8, 15), metal = A('#c2c6ee', 0, K.METAL), vio = A('#8b8bff', 1, K.NEON), domeM = A('#dfe2ff', .05, K.METAL), glass = A('#9a9cff', .25, K.GLASS, .85, 3);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 39.5, 38.8, .35, 56, base, { bot: false });
    cyl(vb, -6, 0, 0, 9, 9, 9, 28, wall); cyl(vb, -6, 9, 0, 9.4, 9.4, .5, 28, vio); D.col(-6, 0, 9.6); W.shadow(-6, 0, 28, 28, 0);
    cyl(vb, 18, 0, -14, 1.6, 1.2, 8, 10, metal); D.col(18, -14, 2.2);
    // harta stelară pe sol: constelații
    const pts = Array.from({ length: 38 }, () => { const a = rnd() * TAU, r = rr(4, 17); return [14 + Math.cos(a) * r, .2, 14 + Math.sin(a) * r]; });
    disc(vb, 14, .12, 14, 18.5, 40, A('#0e0f2e', 0, K.MARBLE)); for (const p of pts) box(vb, p[0], .3, p[2], .5, .3, .5, A('#e6e8ff', 1, K.BULB));
    for (let i = 0; i < pts.length; i++) { let b = -1, bd = 1e9; for (let j = 0; j < pts.length; j++) { if (j === i) continue; const d = Math.hypot(pts[i][0] - pts[j][0], pts[i][2] - pts[j][2]); if (d < bd && d > 1) { bd = d; b = j; } } if (b >= 0 && bd < 9) lb.seg(pts[i], pts[b], [.6, .65, 1], .8, 0); }
    for (let i = 0; i < 12; i++) { const a = TAU * i / 12, x = 14 + Math.cos(a) * 21, z = 14 + Math.sin(a) * 21; cyl(vb, x, 0, z, .5, .4, 2.6, 6, metal); sphere(vb, x, 2.9, z, .45, 6, A('#d6d8ff', 1, K.BULB)); }
    for (let i = 0; i < 8; i++) { const a = TAU * i / 8 + .3, r = rr(31, 36); W.treeAt(Math.cos(a) * r, Math.sin(a) * r, rr(4, 6), D.id, .8); }
    for (const [x, z] of [[8, -22], [-18, 20], [-20, -20], [26, 0]]) W.lampAt(D, x, z, 0, 5.2, '#c6c8ff');
  });
  W.part(D, { pivot: [-6, 9.5, 0], cap: 4096, build: v => { sphere(v, 0, 0, 0, 9.2, 30, domeM, 0, PI / 2, .34, TAU - .34); torus(v, 9.2, .3, 40, 4, vio); } , upd: t => mat.trs(0, 0, 0, 0, t * .1 + Math.sin(t * .2) * .8, 0) });
  W.part(D, { pivot: [-6, 12.5, 0], build: v => { v.push(mat.trs(0, 0, 0, PI / 2 - .5, 0, 0)); cyl(v, 0, -3, 0, .9, 1.1, 7, 12, metal); cyl(v, 0, 4, 0, 1.1, 1.1, .4, 12, vio); v.pop(); }, upd: t => mat.trs(0, 0, 0, Math.sin(t * .2) * .15, t * .1 + Math.sin(t * .2) * .8 + 0, 0) });
  W.part(D, { pivot: [18, 8, -14], cap: 2048, build: v => { sphere(v, 0, 0, 0, 6.5, 22, A('#e0e4ff', .1, K.METAL), PI / 2 - .85, PI / 2); cyl(v, 0, 0, 0, .12, .12, 7, 6, metal); sphere(v, 0, 7, 0, .45, 6, A('#ff8080', 1, K.BULB)); }, upd: t => mat.trs(0, 0, 0, .75 + Math.sin(t * .15) * .25, t * .18, 0) });
  // farfuria ARES plutitoare + fascicul
  const hov = [-4, 33, 14];
  W.part(D, { pivot: hov, cap: 4096, build: v => { cyl(v, 0, -.5, 0, 6.2, 5.2, 1, 32, A('#a8afd8', .05, K.METAL), { bot: true }); cyl(v, 0, .5, 0, 5.2, 2.6, .9, 32, A('#c8cef0', .05, K.METAL)); sphere(v, 0, 1.4, 0, 2.7, 18, glass, 0, PI / 2); for (let i = 0; i < 10; i++) { const a = TAU * i / 10; sphere(v, Math.cos(a) * 5.6, -.5, Math.sin(a) * 5.6, .32, 6, A(hueC(i * .1, .5, 1), 1, K.BULB)); } sphere(v, 0, -1.2, 0, 1.4, 10, A('#9a9cff', 1, K.BULB)); }, upd: t => mat.trs(0, Math.sin(t * .8) * 1.4, 0, Math.sin(t * .6) * .07, t * .9, Math.cos(t * .5) * .07) });
  W.part(D, { list: 'B', pivot: hov, build: v => cyl(v, 0, -33, 0, 8.5, 2, 33, 24, A('#9a9cff', .7, K.BEAM), { top: false, vuv: [1, 0] }), upd: t => mat.trs(0, Math.sin(t * .8) * 1.4, 0) });
  // armilara
  [[0, 0, 0], [PI / 2, 0, 0], [0, 0, PI / 2]].forEach(([rx, ry, rz], i) => W.part(D, { pivot: [8, 12, -10], build: v => { v.push(mat.trs(0, 0, 0, rx, ry, rz)); torus(v, 5 + i * .6, .18, 40, 4, A(i ? '#c6c8ff' : '#ffd86b', .8, K.NEON)); v.pop(); }, upd: t => mat.trs(0, 0, 0, t * .3 * (i + 1) * .5, t * .4, t * .2 * (2 - i) * .5) }));
  W.local(D, () => sphere(vb, 8, 12, -10, 1.1, 10, A('#ffd86b', 1, K.BULB)));
  D.walkL(D.ring(14, 14, 22, 26), 5); D.walkL(D.ring(-6, 0, 15, 22), 3);
  D.anchorY = 44; D.h = 46; D.pick = { x: D.x, z: D.z, r: 38, h: 48 };
};

/* ---------- ISTORIC: amfiteatrul Cenaclului, monoliți, cronologia ---------- */
BUILD.istoric = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, base = A('#33290f', 0, K.MARBLE), tier = A('#6b5a2a', 0, K.MARBLE), tierT = A('#8a7436', .04, K.MARBLE), gold = A('#ffd86b', 1, K.NEON), stone = A('#4c4128', 0, K.MARBLE), dark = A('#17130a', 0, K.PLAIN);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 39.5, 38.8, .35, 56, base, { bot: false });
    for (let k = 0; k < 6; k++) arcBlock(vb, -4, 0, 9.5 + k * 3, 12.4 + k * 3, -1.75, 1.75, 0, .6 * (k + 1), 22, tier, tierT);
    cyl(vb, -4, 0, 0, 7.4, 7.4, .8, 24, stone); cyl(vb, -4, .8, 0, 1.2, 1.2, .5, 12, stone); box(vb, -4, 1.9, 0, .5, 1.4, .5, dark); sphere(vb, -4, 2.9, 0, .5, 8, A('#ffe9b0', 1, K.BULB)); D.col(-4, 0, 7.4);
    for (let i = 0; i < 13; i++) { const a = -1.6 + 3.2 * i / 12 + PI, r = 33, x = Math.cos(a - PI) * r, z = Math.sin(a - PI) * r, h = 6 + (i % 5) * 1.8; vb.push(mat.trs(x, 0, z, 0, -(a - PI) + PI / 2, 0)); box(vb, 0, h / 2, 0, 1.6, h, 1.1, stone); box(vb, 0, h + .3, 0, 1.8, .5, 1.3, gold); for (let j = 0; j < 5; j++) lb.seg([-.6, 1.2 + j * (h - 2) / 4, .58], [.6, 1.2 + j * (h - 2) / 4, .58], [1, .85, .4], .85, 0); vb.pop(); D.col(x, z, 1.4); }
    // cronologia: 14 stele cu repere aurii
    for (let i = 0; i < 14; i++) { const z = -26 + i * 4, h = 2 + i * .55; box(vb, -32, h / 2, z, 1.4, h, 1.2, stone); box(vb, -32, h + .25, z, 1.6, .4, 1.4, i % 3 === 0 ? gold : tierT); }
    lb.seg([-31.2, .4, -26], [-31.2, 8.2, 26], [1, .85, .4], .45, 0); D.obb(-32, 0, 1, 28);
    for (let i = 0; i < 4; i++) { const x = 2 + i * 0, z = -22 + i * 14; cyl(vb, 26, 0, z, .3, .25, 10, 6, stone); box(vb, 26, 7.5, z, .12, 4, 2.4, A(i % 2 ? '#8a1c1c' : '#ffd86b', .3, K.PLAIN)); }
    for (let i = 0; i < 8; i++) { const a = TAU * i / 8 + .1, r = rr(36, 38); W.treeAt(Math.cos(a) * r, Math.sin(a) * r, rr(4, 6), D.id); }
    for (const [x, z] of [[-14, 22], [-14, -22], [18, 12], [18, -12]]) W.lampAt(D, x, z, 0, 5.2, '#ffd89a');
  });
  W.part(D, { list: 'B', pivot: [-4, 24, 0], build: v => cyl(v, 0, -22, 0, 1.2, 6, 22, 20, A('#ffe3a0', .7, K.BEAM), { top: false, vuv: [1, 0] }) });
  W.ticks.push((t, dt, S) => { const [wx, wz] = D.w(-4, 2.9); for (let i = 0; i < 22; i++) { const ph = (t * .9 + i / 22) % 1, a = i * 2.4 + t; W.spr.add(wx + Math.cos(a) * ph * .7, 3.2 + ph * 3.2, wz + Math.sin(a) * ph * .7, ph < .5 ? [1, .8, .35] : [1, .35, .1], 1 - ph, 2.8 * (1 - ph * .5), 0); } });
  D.walkL(D.ring(-4, 0, 6, 12), 3); D.walkL([[-24, -24], [-24, 24], [20, 24], [20, -24]], 4);
  D.anchorY = 22; D.h = 24; D.pick = { x: D.x, z: D.z, r: 38, h: 26 };
};

/* ---------- ȘTIRI: turnul de emisie, inelul LED, antene ---------- */
BUILD.stiri = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, base = A('#10243a', 0, K.MARBLE), metal = A('#a9bdd4', 0, K.METAL), led = A('#9ad1ff', .9, 9, 0, 0), glass = A('#8fc4f0', .3, K.GLASS, .88, 9), blue = A('#9ad1ff', 1, K.NEON), wall = A('#1d3652', 0, K.BLDG, .8, 7);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 39.5, 38.8, .35, 56, base, { bot: false });
    const legs = [[5, 5], [-5, 5], [-5, -5], [5, -5]]; for (const [lx, lz] of legs) stick(vb, [lx, 0, lz], [lx * .22, 72, lz * .22], .55, metal);
    for (let y = 8; y < 70; y += 9) { const f = 1 - y / 72 * .78, s = 5 * f; for (let k = 0; k < 4; k++) { const [x0, z0] = legs[k], [x1, z1] = legs[(k + 1) % 4]; stick(vb, [x0 * f, y, z0 * f], [x1 * f, y, z1 * f], .25, metal); lb.seg([x0 * f, y, z0 * f], [x1 * f * (1 - .05), y + 9, z1 * f * (1 - .05)], [.6, .8, 1], .35, 0); lb.seg([x1 * f, y, z1 * f], [x0 * f * (1 - .05), y + 9, z0 * f * (1 - .05)], [.6, .8, 1], .35, 0); } }
    cyl(vb, 0, 72, 0, .45, .2, 16, 8, metal); cyl(vb, 0, 38, 0, 6.2, 6.2, 5, 36, led, { top: false, bot: false }); cyl(vb, 0, 37.6, 0, 6.5, 6.5, .5, 36, blue); cyl(vb, 0, 43, 0, 6.5, 6.5, .5, 36, blue); D.col(0, 0, 6);
    sphere(vb, 0, 88.6, 0, .7, 8, A('#ff3030', 1, K.BULB)); sphere(vb, 4.6 * .22, 72, 4.6 * .22, .6, 8, A('#ff3030', 1, K.BULB));
    // redacția (clădire de sticlă) și ticker-ul
    box(vb, -20, 6, 8, 18, 12, 14, glass); box(vb, -20, 12.4, 8, 19, .8, 15, blue); vb.push(mat.trs(-20, 9.4, 8)); box(vb, 0, 0, 0, 18.4, .9, 14.4, led); vb.pop(); D.obb(-20, 8, 9, 7);
    for (let i = 0; i < 8; i++) { const a = TAU * i / 8 + .2, r = rr(30, 36); W.treeAt(Math.cos(a) * r, Math.sin(a) * r, rr(4, 6), D.id); }
    for (const [x, z] of [[12, 14], [12, -14], [-8, -22], [-8, 24]]) W.lampAt(D, x, z, 0, 5.2, '#bfe0ff');
  });
  for (const [px, pz, sp] of [[14, -12, .4], [-4, -22, -.3]]) { W.local(D, () => cyl(vb, px, 0, pz, 1.3, .9, 6.5, 8, A('#a9bdd4', 0, K.METAL))); W.part(D, { pivot: [px, 7, pz], cap: 1024, build: v => { sphere(v, 0, 0, 0, 4, 16, A('#e8f2ff', .08, K.METAL), PI / 2 - .9, PI / 2); cyl(v, 0, 0, 0, .1, .1, 4.4, 6, A('#a9bdd4', 0, K.METAL)); }, upd: t => mat.trs(0, 0, 0, .8, t * sp, 0) }); D.col(px, pz, 1.5); }
  W.ticks.push((t, dt, S) => { const dl = W.dynLB; dl.did = D.id; dl.push(D.xf); for (let k = 0; k < 4; k++) { const ph = (t * .35 + k / 4) % 1, r = 4 + ph * 46; dl.circle(0, 70, 0, r, 56, [.6, .82, 1], (1 - ph) * .8, 0, 'xz'); } dl.pop(); dl.did = 0; if ((t * 1.1) % 1 < .5) { const [wx, wz] = D.w(0, 0); W.spr.add(wx, 89, wz, [1, .15, .15], 1, 14, 0); } });
  D.walkL(D.ring(-8, 6, 20, 24), 4); D.walkL(D.ring(0, 0, 14, 20), 3);
  D.anchorY = 94; D.h = 92; D.pick = { x: D.x, z: D.z, r: 36, h: 92 };
};

/* ---------- FACEBOOK / SOCIAL: bule plutitoare și graful comunității ---------- */
BUILD.facebook = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, base = A('#10203f', 0, K.MARBLE), blue = A('#6aa9ff', 1, K.NEON), metal = A('#9fb7e8', 0, K.METAL);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 37.5, 36.8, .35, 56, base, { bot: false });
    cyl(vb, 0, 0, 0, 5, 4.4, 1, 24, A('#1a2c58', 0, K.MARBLE)); cyl(vb, 0, 1, 0, .9, .6, 17, 8, metal); D.col(0, 0, 5);
    for (let i = 0; i < 10; i++) { const a = TAU * i / 10, r = 12 + (i % 2) * 5; vb.push(mat.trs(Math.cos(a) * r, 0, Math.sin(a) * r, 0, -a, 0)); box(vb, 0, .45, 0, .6, .1, 2.6, A('#b99a72', 0, K.MARBLE)); box(vb, 0, .25, 0, .5, .5, 2.2, base); vb.pop(); }
    for (let i = 0; i < 12; i++) { const a = TAU * i / 12 + .2, r = rr(29, 34); W.treeAt(Math.cos(a) * r, Math.sin(a) * r, rr(4, 7), D.id, .7); }
    for (const [x, z] of [[18, 18], [-18, 18], [18, -18], [-18, -18]]) W.lampAt(D, x, z, 0, 5.2, '#bcd6ff');
    for (const r of [8, 14, 21]) { const P = []; for (let i = 0; i < 80; i++) { const t = TAU * i / 80; P.push([Math.cos(t) * r, .25, Math.sin(t) * r]); } lb.poly(P, [.4, .65, 1], .6, -1, true); }
  });
  const nb = Math.max(14, Math.min(24, G.n || 23)), bb = Array.from({ length: nb }, (_, i) => ({ a: TAU * i / nb + rnd() * .5, r: rr(7, 26), y: rr(6, 22), s: rr(.1, .35), p: rnd() * 6, z: rr(1.6, 3.2) }));
  const bm = A('#7fb6ff', .4, K.BUBBLE), pos = bb.map(() => [0, 0, 0]);
  W.ticks.push((t, dt, S) => {
    const va = W.dynTA; va.push(D.xf);
    bb.forEach((b, i) => { const a = b.a + t * b.s * .25, x = Math.cos(a) * b.r, z = Math.sin(a) * b.r, y = b.y + Math.sin(t * .6 + b.p) * 1.6; pos[i] = [x, y, z]; sphere(va, x, y, z, b.z, 9, bm); });
    va.pop();
    const dl = W.dynLB; dl.did = D.id; dl.push(D.xf);
    for (let i = 0; i < nb; i++) for (let k = 1; k <= 2; k++) { const j = (i * 7 + k * 5) % nb; if (j !== i) { dl.seg(pos[i], pos[j], [.45, .72, 1], .55, 0); } }
    for (let i = 0; i < nb; i++) dl.seg(pos[i], [0, 17, 0], [.55, .8, 1], .35, 0);
    dl.pop(); dl.did = 0;
    for (let i = 0; i < 36; i++) { const ph = (t * .12 + i / 36) % 1, a = i * 2.4, r = 4 + (i % 7) * 3.5, [wx, wz] = D.w(Math.cos(a + t * .1) * r, Math.sin(a + t * .1) * r); W.spr.add(wx, 1 + ph * 26, wz, i % 3 ? [.55, .78, 1] : [1, .55, .75], 1 - ph, 3, 0); }
  });
  W.local(D, () => sphere(vb, 0, 17.8, 0, 1.2, 10, A('#bcd6ff', 1, K.BULB)));
  D.walkL(D.ring(0, 0, 14, 20), 6); D.walkL(D.ring(0, 0, 24, 26), 4);
  D.anchorY = 28; D.h = 30; D.pick = { x: D.x, z: D.z, r: 36, h: 32 };
};

/* ---------- MUZICĂ: sala rotundă, egalizatoare, harpa ---------- */
BUILD.muzica = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, base = A('#0e2a22', 0, K.MARBLE), wall = A('#14463a', 0, K.BLDG, .85, 11), grn = A('#2ee59d', 1, K.NEON), metal = A('#b8e6d6', 0, K.METAL);
  W.local(D, () => {
    cyl(vb, 0, 0, 0, 37.5, 36.8, .35, 56, base, { bot: false });
    cyl(vb, 0, 0, 0, 14.5, 14, 11, 32, wall); cyl(vb, 0, 11, 0, 15, 15, .6, 32, grn); D.col(0, 0, 15); W.shadow(0, 0, 40, 40, 0);
    for (let i = 0; i < 4; i++) { const a = TAU * i / 4 + PI / 4, x = Math.cos(a) * 24, z = Math.sin(a) * 24; box(vb, x, 4.5, z, 2.2, 9, 2.2, A('#10382e', 0, K.METAL)); for (let k = 0; k < 4; k++) box(vb, x, 1.5 + k * 2, z, 2.4, .25, 2.4, grn); D.col(x, z, 1.8); }
    for (let i = 0; i < 6; i++) { const a = TAU * i / 6 + .5, r = rr(30, 34); W.treeAt(Math.cos(a) * r, Math.sin(a) * r, rr(4, 6), D.id, .9); }
    for (const [x, z] of [[18, 10], [18, -10], [-18, 18], [-18, -18]]) W.lampAt(D, x, z, 0, 5.2, '#bfffe6');
    // cadrul harpei
    const P = []; for (let i = 0; i <= 30; i++) { const f = i / 30; P.push([22 + Math.sin(f * PI) * 0, 20 - Math.sin(f * PI * .5 + .3) * 6 + 0, -22 + f * 22 * 1.0]); }
    cyl(vb, 24, 0, -4, .45, .3, 22, 8, metal); cyl(vb, 24, 0, -22, .45, .3, 12, 8, metal); stick(vb, [24, 22, -4], [24, 12, -22], .5, metal); D.col(24, -4, 1); D.col(24, -22, 1);
  });
  W.part(D, { list: 'A', pivot: [0, 11, 0], cap: 2048, build: v => sphere(v, 0, 0, 0, 14.8, 28, A('#baffea', .15, K.BUBBLE), 0, PI / 2) });
  const nbar = 24, bar = Array.from({ length: nbar }, (_, i) => A(hueC(.42 + i * .004, .6, 1), .6, K.BARS, 0, i * 11));
  W.ticks.push((t, dt, S) => {
    const v = W.dynVB; v.push(D.xf);
    for (let i = 0; i < nbar; i++) { const a = TAU * i / nbar, lv = S && S.fft ? S.fft[i % S.fft.length] / 255 : 0, h = 1.5 + (.5 + .5 * Math.sin(t * 3.1 + i * .9)) * 5 * (.5 + .5 * Math.sin(t * .7 + i * .3)) + lv * 12; v.push(mat.trs(Math.cos(a) * 19, 0, Math.sin(a) * 19, 0, -a, 0)); barQ(v, 0, 0, 1.5, h, bar[i]); v.pop(); }
    v.pop();
    const dl = W.dynLB; dl.did = D.id; dl.push(D.xf);
    for (let k = 0; k < 7; k++) { const z = -4 - k * 2.6, hy0 = 21 - k * 1.5, amp = .7 * Math.sin(t * (7 + k * 1.3) + k) * (.6 + .4 * Math.sin(t * .5 + k)); let prev = null; for (let i = 0; i <= 18; i++) { const f = i / 18, y = f * hy0, p = [24 + Math.sin(f * PI) * amp, y, z]; if (prev) dl.seg(prev, p, [.4, 1, .78], 1, 0); prev = p; } }
    dl.pop(); dl.did = 0;
    for (let i = 0; i < 34; i++) { const ph = (t * .13 + i / 34) % 1, a = i * 2.2 + Math.sin(t + i) * .3, r = 17 + (i % 5) * 2.3, [wx, wz] = D.w(Math.cos(a) * r, Math.sin(a) * r); W.spr.add(wx, 2 + ph * 30, wz, [.4, 1, .7], 1 - ph, 3.4, 0); }
  });
  D.walkL(D.ring(0, 0, 21, 26), 5); D.walkL(D.ring(0, 0, 30, 30), 3);
  D.anchorY = 26; D.h = 26; D.pick = { x: D.x, z: D.z, r: 36, h: 30 };
};

/* ---------- ATLANTYKRON: insula de pe Dunăre ---------- */
BUILD.atlantykron = (W, D, G) => {
  const vb = W.vb, lb = W.lb, A = D.m, sand = A('#1d4a46', 0, K.MARBLE), tent = A('#2dd4bf', .08, K.PLAIN), tent2 = A('#f4e9d0', .05, K.PLAIN), wood = A('#6a4a2a', 0, K.METAL), stone = A('#b9c9bd', 0, K.MARBLE), white = A('#f4f6f4', .02, K.PEARL, 1), red = A('#d62a2a', .1, K.PLAIN);
  W.local(D, () => {
    for (let i = 0; i < 7; i++) { const a = TAU * i / 7 + .2, r = 15, x = -6 + Math.cos(a) * r, z = 8 + Math.sin(a) * r; vb.push(mat.trs(x, 0, z, 0, -a, 0)); cyl(vb, 0, 0, 0, 3, 2.9, 1.2, 10, i % 2 ? tent : tent2); cyl(vb, 0, 1.2, 0, 2.9, .1, 3.4, 10, i % 2 ? tent : tent2); box(vb, 0, .8, 3, 1.2, 1.6, .12, A('#143a36', 0, K.PLAIN)); vb.pop(); D.col(x, z, 3.2); }
    for (let i = 0; i < 9; i++) { const a = TAU * i / 9; box(vb, -6 + Math.cos(a) * 1.7, .25, 8 + Math.sin(a) * 1.7, .8, .5, .6, stone); } cyl(vb, -6, 0, 8, 1.2, 1, .3, 8, A('#2a1810', 0, K.PLAIN));
    // ruina romană
    for (let i = 0; i < 8; i++) { const a = TAU * i / 8, x = 14 + Math.cos(a) * 6.5, z = -12 + Math.sin(a) * 6.5, h = i % 3 === 0 ? 3.2 : 7.4; cyl(vb, x, 0, z, .62, .55, h, 10, stone); box(vb, x, h + .2, z, 1.5, .4, 1.5, stone); D.col(x, z, .8); if (h > 7) box(vb, 14 + Math.cos(a + .39) * 6.5, 7.9, -12 + Math.sin(a + .39) * 6.5, 6.4 * Math.sin(PI / 8), .6, .9, stone); }
    // far
    cyl(vb, 34, 0, 0, 3.4, 2.4, 6, 14, white); cyl(vb, 34, 6, 0, 2.4, 2.1, 4, 14, red); cyl(vb, 34, 10, 0, 2.1, 1.8, 4, 14, white); cyl(vb, 34, 14, 0, 1.8, 1.5, 4, 14, red); cyl(vb, 34, 18, 0, 1.5, 1.3, 3.4, 14, white); cyl(vb, 34, 21.4, 0, 1.9, 1.9, .5, 14, wood); cyl(vb, 34, 21.9, 0, 1.2, 1.2, 2, 12, A('#fff2b0', 1, K.BULB)); cyl(vb, 34, 23.9, 0, 1.6, .1, 1.6, 12, red); D.col(34, 0, 3.6);
    // rampa de lansare
    cyl(vb, 12, 0, 18, 4, 3.6, .6, 20, A('#26302e', 0, K.MARBLE)); for (const [x, z] of [[8.6, 14.6], [15.4, 14.6], [15.4, 21.4], [8.6, 21.4]]) stick(vb, [x, 0, z], [x * .9 + 1.2, 22, z * .9 + 1.8], .35, A('#8aa0a0', 0, K.METAL)); D.col(12, 18, 5);
    // debarcader și barcă
    box(vb, -40, .5, 14, 12, .3, 2.6, wood); for (let i = 0; i < 5; i++) cyl(vb, -45 + i * 2.6, -1.4, 12.8, .22, .22, 2, 6, wood);
    for (let i = 0; i < 12; i++) { const a = TAU * i / 12 + .3, r = rr(24, 38); W.treeAt(Math.cos(a) * r - 4, Math.sin(a) * r, rr(5, 8), D.id, 1); }
    for (const [x, z] of [[-24, 4], [-12, -20], [24, 14], [4, 26]]) W.lampAt(D, x, z, 0, 5.2, '#bfffee');
    strip(vb, [[-44, 0], [-6, 8], [12, 14]], 3.4, .09, A('#274944', 0, K.MARBLE), false);
  });
  // racheta (ciclu de 40 s: numărătoare inversă, decolare, revenire)
  const CY = 40, launch = t => { const c = (t % CY) / CY; if (c < .5) return { y: 0, sh: c > .42 ? (c - .42) * 12 : 0, on: false, c }; if (c < .86) { const u = (c - .5) / .36; return { y: u * u * 420, sh: 0, on: true, c }; } return { y: 1e5, sh: 0, on: false, c }; };
  W.part(D, { pivot: [12, .6, 18], cap: 2048, build: v => { cyl(v, 0, 0, 0, 1.15, 1.15, 12, 14, white); for (let i = 0; i < 3; i++) cyl(v, 0, 2 + i * 3.4, 0, 1.17, 1.17, .8, 14, red); cyl(v, 0, 12, 0, 1.15, .05, 4, 14, red); for (let k = 0; k < 4; k++) { const a = TAU * k / 4 + PI / 4; v.push(mat.trs(Math.cos(a) * 1.2, .4, Math.sin(a) * 1.2, 0, -a, 0)); box(v, .5, 1.2, 0, 1.2, 2.6, .12, red); v.pop(); } sphere(v, 0, 7.5, 1.1, .35, 6, A('#9ae', .6, K.BULB)); }, upd: t => { const L = launch(t); return mat.trs(Math.sin(t * 90) * L.sh * .06, L.y, Math.cos(t * 77) * L.sh * .06); } });
  W.ticks.push((t, dt, S) => {
    const L = launch(t), [rx, rz] = D.w(12, 18);
    if (L.on) for (let i = 0; i < 40; i++) { const ph = i / 40, yy = Math.max(.5, L.y - ph * 26); W.spr.add(rx + Math.sin(i * 3.1) * ph * 3.4, yy, rz + Math.cos(i * 2.3) * ph * 3.4, ph < .35 ? [1, .8, .4] : [.7, .75, .8], 1 - ph, 7 * (1 - ph * .4) + 2, 0); }
    else if (L.c > .38 && L.c < .5) for (let i = 0; i < 18; i++) { const ph = ((t * 1.6 + i / 18) % 1); W.spr.add(rx + Math.cos(i * 2.4) * ph * 5, .8 + ph * 2.4, rz + Math.sin(i * 2.4) * ph * 5, [.8, .85, .9], .55 * (1 - ph), 5, 0); }
    const [fx, fz] = D.w(-6, 8); for (let i = 0; i < 34; i++) { const ph = (t * .9 + i / 34) % 1, a = i * 2.4; W.spr.add(fx + Math.cos(a) * ph * .9, .6 + ph * 4.4, fz + Math.sin(a) * ph * .9, ph < .45 ? [1, .85, .35] : [1, .35, .08], 1 - ph, 3.6 * (1 - ph * .5), 0); }
    for (let i = 0; i < 44; i++) { const a = i * 2.4 + t * (.1 + (i % 5) * .02), r = 6 + (i % 9) * 3.2, [wx, wz] = D.w(Math.cos(a) * r - 4, Math.sin(a) * r + 2); W.spr.add(wx, 2 + Math.sin(t * .8 + i) * 1.4 + (i % 4), wz, [.8, 1, .4], .5 + .5 * Math.sin(t * 2.4 + i * 1.7), 1.8, 0); }
    const v = W.dynVB; v.push(D.xf); v.push(mat.trs(-44, Math.sin(t * 1.2) * .25 - .1, 18, Math.sin(t * .9) * .05, 1.4 + Math.sin(t * .3) * .1, Math.sin(t * .7) * .05)); box(v, 0, .35, 0, 1.8, .7, 5.4, A('#7a5a3a', 0, K.METAL)); box(v, 0, 1.2, -.6, .12, 2.6, .12, wood); box(v, .05, 1.6, 0, .05, 1.8, 2.2, A('#f4f0e0', .1, K.PLAIN)); v.pop(); v.pop();
  });
  W.part(D, { list: 'B', pivot: [34, 22.5, 0], build: v => { v.push(mat.trs(0, 0, 0, 0, 0, -PI / 2)); cyl(v, 0, 0, 0, .55, 9, 120, 20, A('#fff2b0', .8, K.BEAM), { top: false, vuv: [0, 1] }); v.pop(); }, upd: t => mat.trs(0, 0, 0, 0, t * .8, 0) });
  D.walkL(D.ring(-4, 2, 18, 22), 4); D.walkL([[-40, 12], [-6, 8], [12, 14], [30, 10]], 3, false);
  D.anchorY = 30; D.h = 34; D.pick = { x: D.x, z: D.z, r: 44, h: 36 };
};
