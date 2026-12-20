/* ===== Dimensiunile din «Ecoul Stringurilor» (0D–60D) și «Dincolo» (61D…∞D): lumi vizitabile din Centrul StrING 3D · datele vin din chapters-data.js ===== */
const CH_R = 46, CH_MAX = 3, CH_N = 61; // raza platformei · lumi păstrate simultan în memoria GPU · numărul dimensiunilor 0D–60D (a 62-a lume este «Dincolo»)
const CH_PAL = { // dimensiunile fără capitol au palete proprii (cele cu capitol folosesc culorile copertei)
  0: ['#fff3c4', '#ffd24a', '#2a2008'], 1: ['#cfeeff', '#38d9ff', '#06202e'], 2: ['#d4f8cf', '#4be07a', '#07240f'], 3: ['#c7eef0', '#ff9a3c', '#0a2530'],
  55: ['#aab0c8', '#c8b6ff', '#05050c'], 56: ['#b4e4a8', '#ffd36b', '#081a10'], 57: ['#a8d6ff', '#ff7ad9', '#07102a'], 58: ['#ffc0e8', '#7affd2', '#1a0720'], 59: ['#e6e6ff', '#fff1a8', '#02020a'], 61: ['#d8d0ff', '#fff1a8', '#020208']
};
const chP5 = (skin, cloth, trim, glow, hair) => ({ skin, cloth, trim, glow, hair });
const CH_NAMED = { // înfățișări proprii ale personajelor cunoscute (cheia: numele fără diacritice, litere mici)
  mara: { h: 1.75, legs: 'biped', torso: 'tunic', head: 'round', held: 'orb', halo: 1, cape: true, aura: 'clock', fx: 'glitch', pal: chP5('#e8c4a0', '#2c5d8f', '#f0d070', '#6ad0ff', '#2a1a12') },
  costelor: { h: 1.95, legs: 'hover', torso: 'crystal', head: 'visor', aura: 'runes', fx: 'mirror', pal: chP5('#cfd6e6', '#3d4a6a', '#9fe8ff', '#7fe0ff', '#222a38') },
  gardianul: { h: 2.5, legs: 'biped', torso: 'armor', head: 'helm', hat: 'plume', held: 'staff', cape: true, aura: 'stars', pal: chP5('#c9b9a0', '#4a5568', '#e0b050', '#fff0b0', '#333333') },
  vechiulcreator: { h: 2.7, legs: 'robe', torso: 'cloud', head: 'hood', hat: 'antlers', held: 'artifact', halo: 2, aura: 'runes', fx: 'shadow', pal: chP5('#8e8aa8', '#2a2442', '#c8a8ff', '#a888ff', '#dddddd') },
  convergatorul: { h: 2.2, legs: 'hover', torso: 'diamond', head: 'diamond', halo: 2, aura: 'dots', pal: chP5('#f0e8ff', '#5b3fa0', '#ffe27a', '#e8d0ff', '#ffffff') },
  elysia: { h: 2.1, legs: 'robe', torso: 'tunic', head: 'round', hat: 'moon', wings: 'feather', held: 'lyre', halo: 1, aura: 'dots', pal: chP5('#f2dcc8', '#b04a8a', '#ffd0f0', '#ff9ae0', '#ffe9f4') },
  zephar: { h: 2.3, legs: 'biped', torso: 'hourglass', head: 'helm', held: 'caduceus', halo: 1, cape: true, aura: 'clock', pal: chP5('#d8c8a0', '#2f6a60', '#e8d070', '#9fffe0', '#222233') },
  ananke: { h: 2.4, legs: 'robe', torso: 'tunic', head: 'hood', held: 'staff', halo: 2, cape: true, aura: 'runes', pal: chP5('#d9d2ea', '#3a2a6a', '#d0b0ff', '#b48cff', '#e8e0ff') },
  eternium: { h: 2.9, legs: 'robe', torso: 'cloud', head: 'round', hat: 'crown', wings: 'flame', halo: 3, aura: 'infinity', pal: chP5('#fff2c8', '#a67c1c', '#ffe9a0', '#ffd24a', '#ffffff') },
  zeulnodului: { h: 2.6, legs: 'robe', torso: 'bark', head: 'three-eyed', hat: 'crown', halo: 2, aura: 'runes', pal: chP5('#c8b890', '#4a3a20', '#ffcc66', '#ffaa44', '#aa9966') },
  cazutul: { h: 2.3, legs: 'robe', torso: 'tunic', head: 'hood', wings: 'bat', fx: 'shadow', aura: 'embers', pal: chP5('#403040', '#1a0f22', '#c03050', '#ff4060', '#220018') },
  arhitectul: { h: 2.2, legs: 'biped', torso: 'metal', head: 'visor', hat: 'gears', held: 'artifact', aura: 'dots', pal: chP5('#c8d0d8', '#566070', '#9fe0ff', '#7fd0ff', '#303844') },
  shalar: { h: 2.5, legs: 'robe', torso: 'tunic', head: 'hood', fx: 'shadow', aura: 'embers', halo: 1, pal: chP5('#1a1a24', '#0c0c14', '#6a5a9a', '#9a8aff', '#101018') },
  karash: { h: 2.0, legs: 'biped', torso: 'tunic', head: 'mask', held: 'sword', fx: 'shadow', aura: 'sparks', cape: true, pal: chP5('#2a2a34', '#18182a', '#a0a0d0', '#c0c0ff', '#111111') },
  kael: { h: 2.2, legs: 'biped', torso: 'armor', head: 'helm', hat: 'plume', held: 'sword', cape: true, aura: 'sparks', pal: chP5('#b8b8c8', '#7a2a2a', '#f0c060', '#ff9a50', '#3a2a2a') },
  eon: { h: 2.5, legs: 'hover', torso: 'diamond', head: 'diamond', fx: 'mirror', aura: 'stars', translucent: true, pal: chP5('#e8f0ff', '#6a80c0', '#ffffff', '#aac8ff', '#ffffff') },
  kronos: { h: 2.3, legs: 'robe', torso: 'hourglass', head: 'hood', hat: 'wide', held: 'artifact', aura: 'clock', halo: 1, pal: chP5('#d8c8a8', '#5a4a2a', '#e8c868', '#ffd870', '#cccccc') },
  kairos: { h: 1.9, legs: 'biped', torso: 'tunic', head: 'round', wings: 'feather', aura: 'clock', pal: chP5('#f0d8c0', '#2a7a9a', '#fff0a0', '#9ae8ff', '#e0b060') },
  aion: { h: 2.6, legs: 'robe', torso: 'cloud', head: 'round', halo: 3, aura: 'clock', pal: chP5('#e8e0f8', '#4a3a8a', '#d8c8ff', '#c0a8ff', '#ffffff') },
  kaos: { h: 2.1, legs: 'biped', torso: 'crystal', head: 'twin', fx: 'glitch', aura: 'sparks', pal: chP5('#d8a0a0', '#802050', '#ff9040', '#ff5090', '#401020') },
  nemesis: { h: 2.2, legs: 'robe', torso: 'tunic', head: 'mask', held: 'sword', fx: 'mirror', pal: chP5('#d0d0e0', '#303050', '#ff6070', '#ff8090', '#202030') },
  lyra: { h: 1.8, legs: 'biped', torso: 'tunic', head: 'round', hat: 'moon', held: 'lyre', aura: 'stars', pal: chP5('#f0dcc8', '#304a9a', '#ffe08a', '#a8c8ff', '#2a2a5a') },
  harmonia: { h: 2.1, legs: 'robe', torso: 'tunic', head: 'round', hat: 'leaf', held: 'lyre', aura: 'dots', halo: 1, pal: chP5('#f4e4d0', '#3a8a6a', '#f0e090', '#9affc8', '#8a5a2a') },
  discordia: { h: 2.0, legs: 'biped', torso: 'tunic', head: 'ears', wings: 'bat', fx: 'glitch', aura: 'sparks', pal: chP5('#e0b0c0', '#6a1a5a', '#ff70c0', '#ff40a0', '#300030') },
  paradox: { h: 2.2, legs: 'hover', torso: 'diamond', head: 'twin', fx: 'glitch', aura: 'infinity', pal: chP5('#e0e8f0', '#406a8a', '#ffffff', '#80e0ff', '#102030') },
  dualis: { h: 2.0, legs: 'biped', torso: 'tunic', head: 'twin', fx: 'mirror', aura: 'dots', pal: chP5('#e8e8e8', '#202030', '#f0f0f0', '#c0c0ff', '#101010') },
  equilibrium: { h: 2.1, legs: 'biped', torso: 'hourglass', head: 'round', held: 'caduceus', halo: 1, aura: 'dots', pal: chP5('#f0e0c8', '#4a6a5a', '#e8e8a0', '#b8ffd8', '#6a5a3a') },
  inceptio: { h: 1.8, legs: 'biped', torso: 'tunic', head: 'hood', held: 'orb', aura: 'dots', pal: chP5('#f0e8d8', '#7a5a2a', '#ffe8a0', '#ffd870', '#4a3a1a') },
  vortexia: { h: 2.3, legs: 'hover', torso: 'cloud', head: 'mask', wings: 'insect', aura: 'sparks', fx: 'glitch', pal: chP5('#c0d0e8', '#304060', '#80c0ff', '#60a0ff', '#ffffff') },
  enigma: { h: 2.1, legs: 'robe', torso: 'tunic', head: 'mask', hat: 'cone', aura: 'runes', pal: chP5('#d8d0e8', '#3a2a5a', '#c8a0ff', '#a070ff', '#e8e0ff') },
  infinitus: { h: 2.9, legs: 'hover', torso: 'cloud', head: 'round', hat: 'crown', halo: 3, aura: 'infinity', translucent: true, pal: chP5('#ffffff', '#6a5ab0', '#fff0b0', '#ffe070', '#ffffff') }
};

function Chapters(W, IN, A) {
  const R = W.R, H = IN.h, M = H.M, mixc = H.mixc, DIMS = CH_DIMS, CH = { N: CH_N + 1, dims: DIMS, beyond: CH_BEYOND, built: [], T: s => s }, mats = [[1, 1, 1]];
  const bySlug = new Map(); for (const p of (W.groups && W.groups.__all) || []) bySlug.set(p.s, p);
  const sk = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]/g, '');
  const hs = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const mkr = seed => { let s = (seed >>> 0) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; };
  const tor = (v, x, y, z, rx, ry, rz, R_, r_, m, su = 40, sv = 6) => { v.push(mat.trs(x, y, z, rx, ry, rz)); torus(v, R_, r_, su, sv, m); v.pop(); };
  const orb = (v, x, y, z, r, m, seg = 10) => sphere(v, x, y, z, r, seg, m);
  const pal = n => CH_PAL[n] || (n < CH_N ? DIMS[n].p : CH_PAL[61]);
  CH.name = n => n >= CH_N ? 'Dincolo' : DIMS[n].n; CH.tag = n => n >= CH_N ? '61D…∞D' : n + 'D';
  /* «a II-a» → «II»: etichetele de părți nu poartă ordinale românești în celelalte limbi */
  const partNo = r => String(r).replace(/^a\s+/, '').replace(/-a$/, '');
  CH.title = n => CH.tag(n) + ' · ' + CH.T(CH.name(n)); CH.hex = n => pal(n)[1];
  const lookFor = (name, p) => { // înfățișare: cunoscută sau deterministă din nume + paleta lumii
    const nm = CH_NAMED[sk(name)]; if (nm) return nm;
    const r = mkr(hs(name)), pk = a => a[Math.floor(r() * a.length)], c1 = hex3(p[0]), c2 = hex3(p[1]), hx = c => '#' + c.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
    return { h: 1.75 + r() * .85, legs: pk(['robe', 'robe', 'biped', 'hover', 'tail']), torso: pk(['tunic', 'crystal', 'cloud', 'diamond', 'metal', 'hourglass']), head: pk(['hood', 'round', 'mask', 'visor', 'diamond', 'ears']), hat: pk([null, null, 'crown', 'moon', 'cone', 'plume', 'gears']), wings: pk([null, null, null, 'feather', 'flame', 'insect', 'bat']), held: pk([null, 'orb', 'staff', 'book', 'lantern', 'artifact']), halo: pk([0, 1, 2]), cape: r() > .5 ? true : undefined, aura: pk(['stars', 'runes', 'dots', 'sparks', 'infinity', 'clock', 'embers']), fx: r() > .75 ? pk(['glitch', 'mirror', 'shadow']) : undefined, pal: chP5('#e6cdb0', hx(mixc(c1, [0, 0, 0], .55)), p[1], hx(mixc(c2, [1, 1, 1], .35)), '#2a2230') };
  };
  /* ---------- cifre cu șapte segmente (fața spre +z) ---------- */
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abdeg', 3: 'abcdg', 4: 'bcfg', 5: 'acdfg', 6: 'acdefg', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  const glyph = (vb, ch, x, m) => {
    const gw = 1.1, gh = 2.0, t = .2, d = .24, bx = (px, py, sx, sy) => box(vb, x + px, py, 0, sx, sy, d, m);
    if (ch === 'D') { bx(-gw / 2 + t / 2, gh / 2, t, gh); bx(-.12, gh - t / 2, gw * .62, t); bx(-.12, t / 2, gw * .62, t); bx(gw / 2 - t / 2, gh / 2, t, gh * .56); for (const s of [1, -1]) { vb.push(mat.trs(x + gw / 2 - .2, gh / 2 + s * (gh / 2 - .26), 0, 0, 0, -s * .8)); box(vb, 0, 0, 0, t, .46, d, m); vb.pop(); } return; }
    if (ch === '∞') { for (const s of [-1, 1]) tor(vb, x + s * .3, gh / 2, 0, PI / 2, 0, 0, .34, .09, m, 18, 5); return; }
    const sg = SEG[ch] || ''; for (const k of sg) { if (k === 'a') bx(0, gh - t / 2, gw, t); else if (k === 'd') bx(0, t / 2, gw, t); else if (k === 'g') bx(0, gh / 2, gw, t); else bx(('bc'.includes(k) ? 1 : -1) * (gw / 2 - t / 2), 'bf'.includes(k) ? gh * .75 : gh * .25, t, gh / 2 - t * .4); }
  };
  const text3D = (vb, str, m, s = 1) => { const gw = 1.1, gap = .42, tw = str.length * gw + (str.length - 1) * gap; let x = -tw / 2 + gw / 2; vb.push(mat.trs(0, 0, 0, 0, 0, 0, s)); for (const ch of str) { glyph(vb, ch, x, m); x += gw + gap; } vb.pop(); };
  /* ---------- copac fractal (ramuri = bastoane) ---------- */
  const tree = (X, x, z, sc, depth, seed) => {
    const rr = mkr(seed), { vb } = X, rec = (p, dir, len, th, d) => {
      const q = [p[0] + dir[0] * len, p[1] + dir[1] * len, p[2] + dir[2] * len]; stick(vb, p, q, th, X.mBark);
      if (d <= 0) { orb(vb, q[0], q[1], q[2], .3 * sc, X.mLeaf, 6); return; }
      const nb = d > 3 ? 2 : rr() > .45 ? 3 : 2;
      for (let i = 0; i < nb; i++) { const nd = [dir[0] + (rr() - .5) * 1.25, dir[1] * .72 + .32, dir[2] + (rr() - .5) * 1.25], l = Math.hypot(nd[0], nd[1], nd[2]); rec(q, [nd[0] / l, nd[1] / l, nd[2] / l], len * .74, th * .68, d - 1); }
    };
    rec([x, 0, z], [0, 1, 0], 3.2 * sc, .42 * sc, depth); X.cc(x, z, .55 * sc, 7);
  };
  /* ---------- motive: fiecare dimensiune are un monument potrivit sensului ei (X = contextul lumii) ---------- */
  const MOT = {
    point(X) {
      cyl(X.vb, 0, .66, 0, .5, .32, 2.3, 12, X.mDark, { top: true, bot: false });
      X.dyn((t, v) => { orb(v, 0, 3.6 + Math.sin(t * .8) * .12, 0, .5 + Math.sin(t * 2.4) * .04, X.mBulb, 14);
        for (let k = 0; k < 5; k++) { const r = (t * 2.4 + k * 6) % 30; W.dynLB.circle(0, .09, 0, r, 90, X.c2, (1 - r / 30) * .9, 0, 'xz'); }
        for (let k = 0; k < 14; k++) { const q = t * (.5 + (k % 3) * .12) + k * .45, r = 1.1 + (k % 4) * .35; X.sp(Math.cos(q) * r, 3.6 + Math.sin(q * 1.3) * r * .6, Math.sin(q) * r, X.c2, .8, .5, k); } });
    },
    line(X) {
      const pts = []; for (let i = 0; i <= 16; i++) pts.push([-32 + i * 4, 3.2, 0]); tube(X.vb, pts, .1, 6, X.mAcc, false);
      for (const s of [-1, 1]) { cyl(X.vb, s * 32, 0, 0, .55, .35, 4.2, 10, X.mDark, { top: true, bot: false }); orb(X.vb, s * 32, 4.5, 0, .35, X.mBulb, 8); X.cc(s * 32, 0, .55, 4); }
      X.dyn((t, v) => { for (let k = 0; k < 9; k++) { const x = ((t * 3.2 + k * 7.1) % 64) - 32; orb(v, x, 3.2, 0, k === 0 ? .42 : .26, X.mBulb, 8); X.sp(x, 3.2, 0, X.c2, .7, 1.2, k); } });
    },
    plane(X) {
      box(X.tA, 0, 4.2, 0, 12, .06, 12, X.mHolo); for (let i = -6; i <= 6; i++) { X.lb.seg([i, 4.25, -6], [i, 4.25, 6], X.c2, .55); X.lb.seg([-6, 4.25, i], [6, 4.25, i], X.c2, .55); }
      for (const [a, b] of [[-6, -6], [6, -6], [6, 6], [-6, 6]]) { cyl(X.vb, a, .66, b, .25, .2, 3.6, 8, X.mDark, { top: true, bot: false }); X.cc(a, b, .3, 4); }
      X.dyn((t, v) => { for (let k = 0; k < 2; k++) { const x = 5 * Math.sin(t * (.9 + k * .4) + k), z = 5 * Math.sin(t * (1.3 + k * .3) + 1 + k * 2); orb(v, x, 4.4, z, .24, X.mBulb, 8); X.sp(x, 4.4, z, X.c2, .8, 1.3, k); } });
    },
    space(X) {
      for (const [a, c] of [[[1, 0, 0], [1, .35, .35]], [[0, 1, 0], [.4, 1, .5]], [[0, 0, 1], [.45, .65, 1]]]) stick(X.vb, [0, .8, 0], [a[0] * 6, .8 + a[1] * 6, a[2] * 6], .1, M(c, .9, K.NEON));
      X.dyn((t, v) => { const L = W.dynLB; L.push(mat.trs(0, 7, 0, t * .3, t * .5, 0)); L.box(0, 0, 0, 9, 9, 9, X.c2, .9, 0); L.box(0, 0, 0, 5.5, 5.5, 5.5, X.c1, .9, 0); L.pop(); v.push(mat.trs(0, 7, 0, -t * .4, t * .7, t * .2)); box(v, 0, 0, 0, 2.4, 2.4, 2.4, X.mMain); v.pop(); });
    },
    clock(X) {
      tor(X.vb, 0, 7.8, 0, PI / 2, 0, 0, 6.4, .24, X.mAcc, 64, 8); cyl(X.vb, 0, .66, 0, .9, .45, 7, 12, X.mDark, { top: true, bot: false }); X.cc(0, 0, .9, 8);
      for (let k = 0; k < 12; k++) { const a = k * PI / 6; X.vb.push(mat.trs(Math.sin(a) * 5.5, 7.8 + Math.cos(a) * 5.5, 0, 0, 0, -a)); box(X.vb, 0, 0, 0, .22, k % 3 ? .6 : 1, .3, X.mBulb); X.vb.pop(); }
      const sp = 1 + (X.n % 3) * .5; X.dyn((t, v) => { for (const [len, w, s, m] of [[3.4, .2, .12 * sp, X.mMain], [5, .13, 1.6 * sp, X.mBulb], [4.4, .1, -.6 * sp, X.mAcc]]) { v.push(mat.trs(0, 7.8, 0, 0, 0, -t * s)); box(v, 0, len / 2, 0, w, len, .16, m); v.pop(); } orb(v, 0, 7.8, 0, .4, X.mBulb, 10); });
    },
    warp(X) {
      const pts = []; for (let i = 0; i < 200; i++) { const t = i / 200 * TAU; pts.push([(Math.sin(t) + 2 * Math.sin(2 * t)) * 1.9, 8 + (Math.cos(t) - 2 * Math.cos(2 * t)) * 1.9, -Math.sin(3 * t) * 1.9]); }
      tube(X.vb, pts, .3, 8, X.mAcc, true); cyl(X.vb, 0, .66, 0, 1.4, 1, 2.2, 12, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1.4, 3);
      X.dyn((t, v) => { for (let k = 0; k < 6; k++) { const u = t * .35 + k / 6 * TAU; X.sp((Math.sin(u) + 2 * Math.sin(2 * u)) * 1.9, 8 + (Math.cos(u) - 2 * Math.cos(2 * u)) * 1.9, -Math.sin(3 * u) * 1.9, X.c2, .9, 1.6, k); } });
    },
    flames(X) {
      const wm = M(mixc(X.c2, [1, .55, .15], .55), 1, K.EDGE, .7), pos = [[0, 0, 2.3]]; for (let k = 0; k < 8; k++) pos.push([Math.sin(k * PI / 4) * 11, Math.cos(k * PI / 4) * 11, 1]);
      for (const [x, z, s] of pos) { cyl(X.vb, x, .66, z, .9 * s, 1.4 * s, .9 * s, 12, X.mDark, { top: true, bot: true }); cyl(X.tB, x, 1.6 * s, z, .6 * s, 0, 3 * s, 8, wm, { top: false, bot: false }); X.cc(x, z, 1.4 * s, 1.2); }
      X.dyn((t, v) => { for (const [x, z, s] of pos) for (let k = 0; k < 7; k++) { const f = (t * .7 + k / 7 + x * .13) % 1; X.sp(x + Math.sin(t * 3 + k * 2 + z) * .35 * s, 1.5 * s + f * 4.5 * s, z + Math.cos(t * 2.4 + k) * .3 * s, [1, .55 + .4 * (1 - f), .2], 1 - f, 1.4 * s, k); } });
    },
    network(X) {
      const n = X.n === 57 ? 26 : 18, P = []; for (let i = 0; i < n; i++) { const y = 1 - (i + .5) / n * 2, r = Math.sqrt(1 - y * y), a = i * 2.399963; P.push([Math.cos(a) * r * 6, y * 6, Math.sin(a) * r * 6]); }
      const E = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1], P[i][2] - P[j][2]) < 5.2) E.push([i, j]);
      cyl(X.vb, 0, .66, 0, 1.2, .5, 3.4, 12, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1.2, 4);
      X.dyn((t, v) => { const L = W.dynLB, xf = mat.trs(0, 9.6, 0, 0, t * .18, 0); v.push(xf); L.push(xf); P.forEach(p => orb(v, p[0], p[1], p[2], .34, X.mBulb, 7)); for (const [i, j] of E) L.seg(P[i], P[j], X.c2, .6); v.pop(); L.pop();
        for (let k = 0; k < 10; k++) { const [i, j] = E[(k * 7) % E.length], f = (t * .5 + k * .31) % 1, a = mat.pt(xf, P[i][0] + (P[j][0] - P[i][0]) * f, P[i][1] + (P[j][1] - P[i][1]) * f, P[i][2] + (P[j][2] - P[i][2]) * f); X.sp(a[0], a[1], a[2], [1, 1, 1], .9, 1.1, k); } });
    },
    eye(X) {
      const wh = M('#f2eee8', .12, K.PEARL), ir = M(X.c2, .5, K.GLASS), pu = M('#05060a', 0, K.OBSID);
      cyl(X.vb, 0, .66, 0, 1.3, .6, 3.4, 12, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1.3, 4);
      X.dyn((t, v, S) => { const e = S.eye || [0, 9, 20], dx = e[0] - X.I.ox, dz = e[2] - X.I.oz, dy = e[1] - 7.6, yaw = Math.atan2(dx, dz), pit = -Math.atan2(dy, Math.hypot(dx, dz) || 1) * .8;
        v.push(mat.trs(0, 7.6, 0, pit, yaw, 0)); orb(v, 0, 0, 0, 3.2, wh, 22); v.push(mat.trs(0, 0, 0, PI / 2, 0, 0)); sphere(v, 0, 0, 0, 3.24, 22, ir, 1.0, PI / 2); sphere(v, 0, 0, 0, 3.27, 18, pu, 1.33 + Math.sin(t * .8) * .05, PI / 2); v.pop(); v.pop(); });
    },
    branch(X) { tree(X, 0, 0, 1.6, 6, X.n * 31 + 7); },
    forest(X) { tree(X, 0, 0, 1.3, 5, X.n * 31 + 7); const r = mkr(X.n * 5 + 3); for (let k = 0; k < 14; k++) { const a = k * 2.399963, d = 13 + r() * 21; tree(X, Math.cos(a) * d, Math.sin(a) * d, .7 + r() * .4, 4, X.n * 17 + k); } },
    seed(X) {
      orb(X.vb, 0, 2.4, 0, 2.1, X.mMain, 18); tree(X, 0, 0, .5, 3, X.n * 13 + 1); tor(X.vb, 0, 2.4, 0, PI / 2 + .3, 0, 0, 2.7, .08, X.mAcc, 48, 5);
      const k0 = 2 + (X.n % 4); for (let k = 0; k < k0; k++) { const pts = []; for (let i = 0; i < 40; i++) { const f = i / 39, a = k * TAU / k0 + f * 4; pts.push([Math.cos(a) * (3 + f * 32), .05, Math.sin(a) * (3 + f * 32)]); } X.lb.poly(pts, X.c2, .55, .4, false); }
      X.dyn((t, v) => { for (let k = 0; k < 10; k++) { const f = (t * .25 + k / 10) % 1, a = k * 2.4 + t * .2; X.sp(Math.cos(a) * (3 + f * 14), .6 + f * 6, Math.sin(a) * (3 + f * 14), X.c2, 1 - f, 1.1, k); } });
    },
    wave(X) {
      cyl(X.vb, 0, .66, 0, 1.6, .5, 3.2, 14, X.mMetal, { top: true, bot: true }); cyl(X.vb, 0, 3.7, 0, .5, 1.9, 2.8, 14, X.mMetal, { top: false, bot: true }); X.cc(0, 0, 1.7, 4);
      X.dyn((t, v) => { for (let k = 0; k < 9; k++) tor(v, 0, 1.5 + Math.sin(t * 1.6 - k * .7) * 1.3, 0, 0, 0, 0, 3.2 + k * 2.2, .11, k % 2 ? X.mAcc : X.mBulb, 64, 6); orb(v, Math.sin(t * 2) * .3, 3.2, 0, .45, X.mBulb, 8); });
    },
    gyro(X) {
      cyl(X.vb, 0, .66, 0, 1.4, .5, 4.2, 12, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1.4, 5);
      X.dyn((t, v) => { orb(v, 0, 7, 0, .95, X.mBulb, 14); for (let k = 0; k < 4; k++) tor(v, 0, 7, 0, t * .5 * (k + 1) * .7, t * .4 * (k % 2 ? 1 : -1), t * .3 * k, 2.4 + k * .8, .09 + k * .015, k % 2 ? X.mAcc : X.mMain, 56, 6); });
    },
    solids(X) {
      cyl(X.vb, 0, .66, 0, 1.1, .45, 3.4, 12, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1.1, 4);
      const ms = [X.mAcc, X.mMain, X.mBulb, X.mAcc, X.mMain];
      X.dyn((t, v) => { for (let k = 0; k < 5; k++) { const a = t * .3 + k * TAU / 5, x = Math.sin(a) * 5.4, y = 7.2 + Math.sin(t * .7 + k) * 1.2, z = Math.cos(a) * 5.4; v.push(mat.trs(x, y, z, t * .5 + k, t * .7, 0));
        if (k % 3 === 0) { pyramid(v, 0, 0, 0, 1.1, 1.4, [ms[k], ms[k], ms[k], ms[k]]); v.push(mat.trs(0, 0, 0, PI, 0, 0)); pyramid(v, 0, 0, 0, 1.1, 1.4, [ms[k], ms[k], ms[k], ms[k]]); v.pop(); } else if (k % 3 === 1) box(v, 0, 0, 0, 1.5, 1.5, 1.5, ms[k]); else orb(v, 0, 0, 0, 1, ms[k], 5); v.pop(); } });
    },
    crystals(X) {
      const gm = M(X.c1, .4, K.GLASS), r = mkr(X.n * 11 + 5); for (let k = 0; k < 16; k++) { const a = r() * TAU, d = r() * 3.6, h = 2.4 + r() * 5, w = .35 + r() * .5; X.vb.push(mat.trs(Math.cos(a) * d, .6, Math.sin(a) * d, (r() - .5) * .7, r() * TAU, (r() - .5) * .7)); cyl(X.vb, 0, 0, 0, w, w, h, 6, gm, { top: false, bot: true }); cyl(X.vb, 0, h, 0, w, 0, w * 1.7, 6, gm, { top: false, bot: false }); X.vb.pop(); }
      X.cc(0, 0, 4, 7); X.dyn((t, v) => { for (let k = 0; k < 12; k++) { const a = k * 2.4 + t * .3; X.sp(Math.cos(a) * 3, 1 + ((t * .5 + k * .3) % 1) * 8, Math.sin(a) * 3, X.c2, .9, 1, k); } });
    },
    unity(X) {
      cyl(X.vb, 0, .66, 0, 1.2, .5, 3, 12, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1.2, 4);
      X.dyn((t, v) => { orb(v, 0, 6.2, 0, 1.5 + Math.sin(t * 1.4) * .08, X.mBulb, 16); for (let k = 0; k < 7; k++) { const a = t * .5 + k * TAU / 7, p = [Math.cos(a) * 4.6, 6.2 + Math.sin(a * 2) * 1.1, Math.sin(a) * 4.6]; orb(v, p[0], p[1], p[2], .42, X.mAcc, 8); W.dynLB.seg([0, 6.2, 0], p, X.c2, .55); } tor(v, 0, 6.2, 0, 0, t * .4, 0, 4.6, .05, X.mMain, 64, 5); });
    },
    paradox(X) {
      const hl = X.n === 24 ? 1.5 : .5, N = 120, wd = 1.35, Q = (a) => { const r = 4.6 + wd * Math.cos(hl * a); return [Math.cos(a) * r, wd * Math.sin(hl * a), Math.sin(a) * r]; };
      X.vb.push(mat.trs(0, 7, 0, .45, 0, 0)); for (let i = 0; i < N; i++) { const a0 = i / N * TAU, a1 = (i + 1) / N * TAU, p = Q(a0), q = Q(a1), c = (a, s) => { const r = 4.6 - s * wd * Math.cos(hl * a); return [Math.cos(a) * r, -s * wd * Math.sin(hl * a), Math.sin(a) * r]; };
        const A = Q(a0), B = Q(a1), C = c(a1, 1), D = c(a0, 1), nn = [Math.cos(a0), 0, Math.sin(a0)]; X.vb.q(A, B, C, D, nn, i % 2 ? X.mMain : X.mAcc, 0, 0, 1, 1); X.vb.q(D, C, B, A, [-nn[0], 0, -nn[2]], i % 2 ? X.mMain : X.mAcc, 0, 0, 1, 1); }
      X.vb.pop(); cyl(X.vb, 0, .66, 0, 1.1, .45, 3.4, 12, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1.1, 4);
      X.dyn((t, v) => { const a = t * .6, p = mat.pt(mat.trs(0, 7, 0, .45, 0, 0), Q(a)[0] * .0 + Math.cos(a) * 4.6, 0, Math.sin(a) * 4.6); orb(v, p[0], p[1], p[2], .3, X.mBulb, 8); X.sp(p[0] + X.I.ox, p[1], p[2] + X.I.oz, [1, 1, 1], .9, 1.6, 0); });
    },
    mirrors(X) {
      const gm = M(X.c1, .35, K.HOLOB, .55);
      for (let k = 0; k < 8; k++) { const a = k * PI / 4 + .2, x = Math.sin(a) * 11, z = Math.cos(a) * 11; X.vb.push(mat.trs(x, 0, z, 0, a + PI, 0)); box(X.tA, 0, 3.6, 0, 4.2, 6.6, .12, gm); box(X.vb, 0, .3, 0, 4.6, .6, .5, X.mDark); box(X.vb, -2.2, 3.6, 0, .14, 6.8, .26, X.mAcc); box(X.vb, 2.2, 3.6, 0, .14, 6.8, .26, X.mAcc); box(X.vb, 0, 7.05, 0, 4.5, .14, .26, X.mAcc); X.vb.pop(); X.cc(x, z, 2.3, 7); }
      X.dyn((t, v) => { v.push(mat.trs(0, 6, 0, t * .4, t * .6, 0)); pyramid(v, 0, 0, 0, 1.5, 2, [X.mMain, X.mAcc, X.mMain, X.mAcc]); v.push(mat.trs(0, 0, 0, PI, 0, 0)); pyramid(v, 0, 0, 0, 1.5, 2, [X.mAcc, X.mMain, X.mAcc, X.mMain]); v.pop(); v.pop(); });
    },
    beams(X) {
      for (let k = 0; k < 7; k++) { const a = k * TAU / 7, x = Math.sin(a) * 9, z = Math.cos(a) * 9; cyl(X.tB, x, .66, z, .5, .5, 30, 12, X.mBeam, { top: false, bot: false, vuv: true }); ring(X.vb, x, .7, z, .7, 1.3, 20, X.mAcc); }
      cyl(X.tB, 0, .66, 0, 1.4, 1.4, 44, 16, X.mBeam, { top: false, bot: false, vuv: true }); cyl(X.vb, 0, .66, 0, 1.8, 1.4, .8, 16, X.mDark, { top: true, bot: false });
      X.dyn((t) => { for (let k = 0; k < 16; k++) { const a = k * 2.4 + t * .2; X.sp(Math.cos(a) * 2.2, 1 + ((t * .8 + k * .21) % 1) * 20, Math.sin(a) * 2.2, [1, 1, 1], .8, 1, k); } });
    },
    light(X) {
      cyl(X.vb, 0, .66, 0, 1.2, .5, 3, 12, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1.2, 4);
      for (let k = 0; k < 28; k++) { const a = k * TAU / 28, e = .3 + (k % 4) * .22; X.lb.seg([Math.cos(a) * Math.cos(e) * 1.6, 6.2 + Math.sin(e) * 1.6, Math.sin(a) * Math.cos(e) * 1.6], [Math.cos(a) * Math.cos(e) * 22, 6.2 + Math.sin(e) * 22, Math.sin(a) * Math.cos(e) * 22], X.c2, .5); }
      X.dyn((t, v) => { orb(v, 0, 6.2, 0, 1.3 + Math.sin(t * 2) * .1, X.mBulb, 14); for (let k = 0; k < 18; k++) { const a = k * 1.9 + t * .15, f = (t * .3 + k * .13) % 1; X.sp(Math.cos(a) * (2 + f * 18), 6.2 + Math.sin(k) * f * 12, Math.sin(a) * (2 + f * 18), X.c2, 1 - f, 1.5, k); } });
    },
    books(X) {
      const slug = X.dm && X.dm.s ? 'ecoul-stringurilor-' + X.dm.s : 'definirea-dimensiunilor-suplimentare', tile = W.tile(W.tileOf(slug)), cov = M([1, 1, 1], 0, K.ATLAS, 0, X.n), sp = M(X.c2, .1, K.PLAIN), pg = M('#d8d0bc', 0, K.PLAIN);
      cyl(X.vb, 0, .66, 0, 1.6, 1.2, 2.2, 14, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1.6, 3);
      X.dyn((t, v) => { for (let k = 0; k < 12; k++) { const a = t * .25 + k * TAU / 12, y = 4.5 + Math.sin(t * .8 + k * 1.7) * 1.4 + (k % 3) * .6; v.push(mat.trs(Math.sin(a) * 6.5, y, Math.cos(a) * 6.5, Math.sin(t + k) * .25, a, .18)); book(W, v, 1.6, 2.2, .32, cov, sp, pg, tile); v.pop(); }
        v.push(mat.trs(0, 3.6, 0, 0, t * .3, 0)); book(W, v, 2.4, 3.2, .5, cov, sp, pg, tile); v.pop(); });
    },
    ascend(X) {
      const N = 50; for (let k = 0; k < N; k++) { const a = k * .33, y = 3.4 + k * .46; X.vb.push(mat.trs(Math.sin(a) * 7, y, Math.cos(a) * 7, 0, a + PI / 2, 0)); box(X.vb, 0, 0, 0, 2.6, .22, 1.2, k % 2 ? X.mMain : X.mDark); box(X.vb, 0, .06, .6, 2.6, .05, .06, X.mAcc); X.vb.pop(); }
      cyl(X.vb, 0, .66, 0, 1, .5, 26, 10, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1, 26); tor(X.vb, 0, 28, 0, PI / 2, 0, 0, 4, .2, X.mAcc, 48, 6); ring(X.tB, 0, 28, 0, 0, 3.8, 40, X.mGlass);
      X.dyn((t) => { for (let k = 0; k < 14; k++) { const f = (t * .12 + k / 14) % 1; X.sp(Math.sin(f * 16.5) * 7, 3.4 + f * 23, Math.cos(f * 16.5) * 7, X.c2, .9, 1.2, k); } });
    },
    runes(X) {
      const r = mkr(X.n * 3 + 9); for (let k = 0; k < 9; k++) { const a = k * TAU / 9, x = Math.sin(a) * 12, z = Math.cos(a) * 12; X.vb.push(mat.trs(x, 0, z, 0, a + PI, 0)); box(X.vb, 0, 2.6, 0, 1.8, 5.2, .6, X.mDark); box(X.vb, 0, 5.3, 0, 2, .2, .8, X.mAcc); X.vb.pop();
        const gl = [], u = mat.trs(x, 0, z, 0, a + PI, 0); for (let i = 0; i < 5; i++) gl.push(mat.pt(u, (r() - .5) * 1.2, 1.2 + r() * 3.4, .32)); X.lb.poly(gl, X.c2, .9, 0, false); X.cc(x, z, 1.1, 5.4); }
      cyl(X.vb, 0, .66, 0, 1.5, 1.2, 1.2, 8, X.mDark, { top: true, bot: true }); X.cc(0, 0, 1.5, 2);
      X.dyn((t) => { for (let k = 0; k < 10; k++) X.sp(Math.sin(k * 2) * .5, 1.9 + ((t * .6 + k * .1) % 1) * 3.4, Math.cos(k * 3) * .5, [1, .8 + k * .02, .4], .9, 1.2, k); });
    },
    gates(X) {
      for (let k = 0; k < 6; k++) { const z = 9 - k * 6.5, rw = 3 + k * .55, pts = []; for (let i = 0; i <= 28; i++) { const a = PI * i / 28; pts.push([Math.cos(a) * rw, .66 + Math.sin(a) * (rw * 1.35), z]); } tube(X.vb, pts, .17 + k * .02, 6, k % 2 ? X.mAcc : X.mMain, false); for (const s of [-1, 1]) { cyl(X.vb, s * rw, .66, z, .3, .3, .2, 8, X.mDark, { top: true, bot: false }); X.cc(s * rw, z, .35, 4); } }
      X.dyn((t) => { for (let k = 0; k < 18; k++) { const f = (t * .3 + k / 18) % 1; X.sp(Math.sin(k * 1.7 + t) * 2, 1.6 + Math.sin(k) * 1.2, 9 - f * 32.5, X.c2, .9 - f * .5, 1.2, k); } });
    },
    pillars(X) {
      for (let k = 0; k < 12; k++) { const a = k * PI / 6, x = Math.sin(a) * 12, z = Math.cos(a) * 12; cyl(X.vb, x, .66, z, .8, .62, 7.6, 12, X.mMain, { top: false, bot: false }); box(X.vb, x, 8.4, z, 1.9, .4, 1.9, X.mDark); cyl(X.vb, x, .66, z, 1.1, 1.1, .4, 12, X.mDark, { top: true, bot: false }); X.cc(x, z, .9, 8); }
      tor(X.vb, 0, 8.8, 0, 0, 0, 0, 12, .28, X.mAcc, 72, 6); const hole = X.n === 31;
      if (hole) { cyl(X.vb, 0, .66, 0, 1.6, 1.2, 1.2, 12, X.mDark, { top: true, bot: true }); X.cc(0, 0, 1.6, 2); } else { orb(X.vb, 0, 4, 0, 1.6, X.mBulb, 14); }
      X.dyn((t) => { if (hole) for (let k = 0; k < 12; k++) { const f = (t * .8 + k / 12) % 1; X.sp(Math.sin(k * 2.4 + t) * .4 * (1 - f), 1.8 + f * 4, Math.cos(k * 1.7) * .4 * (1 - f), [1, .55 + .3 * (1 - f), .2], 1 - f, 1.8, k); } });
    },
    scales(X) {
      cyl(X.vb, 0, .66, 0, 1.3, .5, 8, 12, X.mDark, { top: true, bot: false }); X.cc(0, 0, 1.3, 9); const dk = M(mixc(X.c3, [0, 0, 0], .2), .1, K.OBSID);
      X.dyn((t, v) => { const a = Math.sin(t * .5) * .18; v.push(mat.trs(0, 8.2, 0, 0, 0, a)); box(v, 0, 0, 0, 10, .22, .34, X.mMetal); for (const s of [-1, 1]) { v.push(mat.trs(s * 5, 0, 0, 0, 0, -a)); stick(v, [0, 0, 0], [-1.6, -4, 0], .05, X.mAcc); stick(v, [0, 0, 0], [1.6, -4, 0], .05, X.mAcc); cyl(v, 0, -4.4, 0, 2, 2.2, .3, 20, X.mMetal, { top: true, bot: true }); orb(v, 0, -3.5, 0, .8, s < 0 ? X.mBulb : dk, 10); v.pop(); } v.pop(); });
    },
    topo(X) {
      for (let k = 0; k < 8; k++) { const r = 9 - k * 1.05, y = .66 + k * .75; cyl(X.vb, 0, y, 0, r, r - .5, .75, 36, k % 2 ? X.mDark : X.mMain, { top: true, bot: false }); X.lb.circle(0, y + .76, 0, r - .5, 60, X.c2, .8, 0, 'xz'); } X.cc(0, 0, 8.8, 7);
      X.dyn((t) => { for (let k = 0; k < 12; k++) { const a = k * 2.4 + t * .1, f = (t * .2 + k * .17) % 1; X.sp(Math.cos(a) * (9 - f * 8), .8 + f * 6, Math.sin(a) * (9 - f * 8), X.c2, .9, 1.1, k); } });
    },
    flow(X) {
      for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i < 60; i++) { const f = i / 59, a = k * TAU / 3 + f * 5; pts.push([Math.cos(a) * (36 - f * 31), .06, Math.sin(a) * (36 - f * 31)]); } X.lb.poly(pts, X.c2, .6, .5, false); }
      cyl(X.vb, 0, .66, 0, 2.4, 1.6, 1, 20, X.mDark, { top: true, bot: false });
      X.dyn((t, v) => { for (let k = 0; k < 3; k++) for (let j = 0; j < 14; j++) { const f = ((t * .08 + j / 14) % 1), a = k * TAU / 3 + f * 5; X.sp(Math.cos(a) * (36 - f * 31), .5 + Math.sin(t * 2 + j) * .2, Math.sin(a) * (36 - f * 31), X.c2, .5 + f * .5, 1.4, j); } for (let k = 0; k < 4; k++) tor(v, 0, 1.4 + k * .25, 0, 0, t * (.5 + k * .2), 0, 1.2 + k * .5, .07, X.mAcc, 40, 5); });
    },
    mosaic(X) {
      const ms = []; for (let k = 0; k < 6; k++) ms.push(M(mixc(X.c1, X.c2, k / 5), .25 + k * .06, K.PEARL)); const r = mkr(X.n);
      for (let k = 0; k < 6; k++) { const rad = 8 + k * 5.4, cnt = 12 + k * 12; for (let i = 0; i < cnt; i++) { const a = i * TAU / cnt + (k % 2) * .13; X.vb.push(mat.trs(Math.sin(a) * rad, 0, Math.cos(a) * rad, 0, a, 0)); box(X.vb, 0, .05, 0, 2.2, .1, 2.2, ms[Math.floor(r() * 6)]); X.vb.pop(); } }
      X.dyn((t, v) => { for (let k = 0; k < 4; k++) { v.push(mat.trs(0, 1.4 + k * 2.1, 0, 0, t * (.4 + k * .17) * (k % 2 ? -1 : 1), 0)); box(v, 0, 0, 0, 4.4 - k * .7, 1.5, 4.4 - k * .7, ms[(k * 2) % 6]); v.pop(); } });
    },
    glass(X) {
      const bm = M(X.c1, .3, K.BUBBLE, .6), r = mkr(X.n * 9 + 1); for (let k = 0; k < 11; k++) { const a = r() * TAU, d = r() * 5; orb(X.tA, Math.cos(a) * d, 1.2 + r() * 6, Math.sin(a) * d, .9 + r() * 1.7, bm, 14); }
      cyl(X.vb, 0, .66, 0, 2.2, 1.6, .7, 16, X.mDark, { top: true, bot: false }); X.cc(0, 0, 2.2, 3);
      X.dyn((t) => { for (let k = 0; k < 20; k++) { const f = (t * .15 + k * .05) % 1; X.sp(Math.sin(k * 2.3 + t * .4) * 5, 1 + f * 14, Math.cos(k * 1.9) * 5, X.c2, .8 * (1 - f), 1.3, k); } });
    },
    void(X) {
      const bh = M('#000000', 0, K.OBSID), disc = M(X.n === 59 ? [1, 1, .9] : X.c2, .8, K.EDGE, .55);
      orb(X.vb, 0, 6, 0, 2.6, bh, 22); X.vb.push(mat.trs(0, 6, 0, .45, 0, .15)); ring(X.tB, 0, 0, 0, 3.2, 7.4, 72, disc); ring(X.tB, 0, 0, 0, 3.2, 4.4, 72, X.mAcc); X.vb.pop(); X.cc(0, 0, 2.6, 9);
      X.dyn((t) => { for (let k = 0; k < 24; k++) { const f = (t * .12 + k / 24) % 1, a = k * 2.4 + f * 9, r = 8 - f * 5; X.sp(Math.cos(a) * r, 6 + Math.sin(a) * r * .22, Math.sin(a) * r, X.c2, .35 + f * .6, 1.2, k); } W.dynLB.push(mat.trs(0, 6, 0, .45, 0, .15)); for (let k = 0; k < 3; k++) W.dynLB.circle(0, 0, 0, 3.4 + k * 1.3, 64, X.c2, .55 - k * .12, 0, 'xz'); W.dynLB.pop(); });
    },
    morph(X) {
      const ms = []; for (let k = 0; k < 5; k++) ms.push(M(hueC(k / 5, .6, 1), .5, K.PEARL)); cyl(X.vb, 0, .66, 0, 1.8, 1.3, .8, 14, X.mDark, { top: true, bot: false });
      X.dyn((t, v) => { for (let k = 0; k < 5; k++) orb(v, Math.cos(t * .6 + k * 1.26) * 2.2 * Math.sin(t * .3 + k), 5.5 + Math.sin(t * .5 + k * 2) * 1.5, Math.sin(t * .6 + k * 1.26) * 2.2, 1.2 + .55 * Math.sin(t * 1.1 + k), ms[k], 14); });
    },
    origin(X) { MOT.gyro(X); MOT.beams(X); X.dyn((t, v) => { for (let k = 0; k < 12; k++) { const a = t * .3 + k * TAU / 12; orb(v, Math.sin(a) * 15, 3 + Math.sin(t + k) * 1, Math.cos(a) * 15, .5, X.mBulb, 7); } }); }
  };
  MOT.echo = MOT.wave; MOT.network2 = MOT.network;
  /* ---------- decor după tema dominantă a textului capitolului ---------- */
  const THD = {
    time: X => X.dyn((t, v) => { for (let k = 0; k < 4; k++) { const a = k * PI / 2 + t * .1; v.push(mat.trs(Math.sin(a) * 28, 6 + Math.sin(t + k) * .5, Math.cos(a) * 28, 0, a, 0)); tor(v, 0, 0, 0, PI / 2, 0, 0, 1.6, .08, X.mAcc, 28, 5); v.push(mat.trs(0, 0, 0, 0, 0, -t * (1 + k * .4))); box(v, 0, .7, 0, .1, 1.4, .08, X.mBulb); v.pop(); v.pop(); } }),
    water: X => X.dyn((t) => { for (let k = 0; k < 3; k++) { const f = (t * .35 + k / 3) % 1, a = k * 2.1; W.dynLB.circle(Math.sin(a) * 24, .1, Math.cos(a) * 24, f * 9, 48, X.c2, (1 - f) * .8, 0, 'xz'); } }),
    fire: X => X.dyn((t) => { for (let k = 0; k < 24; k++) { const a = k * 2.4, f = (t * .25 + k * .09) % 1; X.sp(Math.sin(a) * (20 + k), .5 + f * 12, Math.cos(a) * (20 + k * .6), [1, .5 + f * .3, .15], 1 - f, 1.1, k); } }),
    crystal: X => X.dyn((t) => { for (let k = 0; k < 30; k++) X.sp(Math.sin(k * 3.1) * 30, 1 + (k % 7) * 1.6, Math.cos(k * 1.7) * 30, [1, 1, 1], .5 + .5 * Math.sin(t * 2 + k), 1.1, k); }),
    stars: X => X.dyn((t) => { for (let k = 0; k < 26; k++) { const a = k * 2.4 + t * .02, h = 14 + (k % 6) * 3; X.sp(Math.sin(a) * 40, h, Math.cos(a) * 40, [1, 1, .9], .6 + .4 * Math.sin(t * 1.5 + k), 1.6, k); } const f = (t * .15) % 1; if (f < .35) { const g = f / .35; X.sp(-30 + g * 50, 26 - g * 12, -30 + g * 20, [1, 1, 1], 1 - g, 2.4, 0); } }),
    shadow: X => X.dyn((t) => { for (let k = 0; k < 14; k++) { const a = k * 1.9 + t * .08; X.sp(Math.sin(a) * 33, .8 + Math.sin(t * .5 + k) * .6, Math.cos(a) * 33, [.3, .2, .5], .7, 3.2, k); } }),
    forest: X => X.dyn((t) => { for (let k = 0; k < 22; k++) { const f = (t * .12 + k * .045) % 1; X.sp(Math.sin(k * 2.7) * 32 + Math.sin(t + k) * 2, 14 - f * 14, Math.cos(k * 1.3) * 32, [.5, 1, .5], .9, 1, k); } }),
    knot: X => { for (let k = 0; k < 6; k++) { const pts = []; for (let i = 0; i < 48; i++) { const a = i / 47 * TAU; pts.push([Math.sin(a * 2 + k) * 7 + Math.sin(k * 1.05) * 24, .06, Math.cos(a * 3) * 7 + Math.cos(k * 1.05) * 24]); } X.lb.poly(pts, X.c2, .5, .2, true); } },
    fractal: X => { const sier = (x, z, s, d) => { if (d === 0) { const p = [[x, .06, z - s], [x - s * .87, .06, z + s * .5], [x + s * .87, .06, z + s * .5]]; X.lb.poly(p, X.c2, .55, 0, true); return; } for (const [dx, dz] of [[0, -s / 2], [-s * .43, s / 4], [s * .43, s / 4]]) sier(x + dx, z + dz, s / 2, d - 1); }; sier(0, 0, 34, 4); },
    mirror: X => { const r = mkr(X.n * 41); for (let k = 0; k < 10; k++) { const a = r() * TAU, d = 20 + r() * 18; X.vb.push(mat.trs(Math.sin(a) * d, 0, Math.cos(a) * d, 0, a, 0)); box(X.tA, 0, 2, 0, 1.1, 3.8, .08, M(X.c1, .3, K.HOLOB, .55)); X.vb.pop(); } },
    gods: X => { for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4, x = Math.sin(a) * 40, z = Math.cos(a) * 40; tbox(X.vb, x, .6, z, 2.4, 2.4, 1, 1, 12, X.mDark); pyramid(X.vb, x, 12.6, z, .6, 1.3, [X.mAcc, X.mAcc, X.mAcc, X.mAcc]); X.cc(x, z, 1.5, 12); } },
    infinity: X => { for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, d = 1 + Math.sin(a) ** 2; pts.push([Math.cos(a) / d * (20 + k * 5), .08, Math.sin(a) * Math.cos(a) / d * (20 + k * 5)]); } X.lb.poly(pts, X.c2, .55, .6, true); } },
    echo: X => X.dyn((t) => { for (let k = 0; k < 3; k++) { const f = (t * .25 + k / 3) % 1; W.dynLB.circle(0, .12, 0, 6 + f * 36, 120, X.c2, (1 - f) * .7, 0, 'xz'); } }),
    void: X => { X.I.env.fogD *= 1.5; },
    storm: X => X.dyn((t) => { if (Math.sin(t * 1.3) > .93) { const x = Math.sin(t * 7) * 30, z = Math.cos(t * 5) * 30, p = [[x, 30, z]]; for (let i = 1; i < 8; i++) p.push([x + Math.sin(t * 40 + i) * 2.4, 30 - i * 4, z + Math.cos(t * 33 + i) * 2.4]); W.dynLB.poly(p, [1, 1, 1], 1, 0, false); } }),
    light: X => X.dyn((t) => { for (let k = 0; k < 6; k++) { const a = k * 1.05 + t * .05; X.sp(Math.sin(a) * 30, 18, Math.cos(a) * 30, [1, .95, .7], .5, 5, k); } }),
    birds: X => X.dyn((t, v) => { for (let k = 0; k < 6; k++) { const a = t * .15 + k * 1.1, x = Math.sin(a) * (22 + k * 2), z = Math.cos(a) * (22 + k * 2), y = 12 + Math.sin(t * .7 + k) * 2; v.push(mat.trs(x, y, z, 0, a + PI / 2, 0)); for (const s of [-1, 1]) { v.push(mat.trs(s * .1, 0, 0, 0, 0, s * Math.sin(t * 6 + k) * .6)); box(v, s * .6, 0, 0, 1.2, .05, .45, X.mMain); v.pop(); } v.pop(); } })
  };
  /* ---------- construirea unei lumi ---------- */
  const portalMat = {};
  const portal = (X, x, z, yaw, col, label, kind, n) => {
    const { vb, I } = X, m = M(col, .9, K.NEON), gm = M(col, .55, K.HOLOW, .5);
    vb.push(mat.trs(x, 0, z, 0, yaw, 0)); cyl(vb, -2.3, 0, 0, .34, .3, 5, 8, X.mDark, { top: true, bot: false }); cyl(vb, 2.3, 0, 0, .34, .3, 5, 8, X.mDark, { top: true, bot: false }); box(vb, 0, 0, 0, 5.4, .2, 1.1, X.mDark); vb.pop();
    vb.push(mat.trs(x, 2.5, z, PI / 2, yaw, 0)); torus(vb, 2.3, .13, 40, 7, m); vb.pop(); X.tB.push(mat.trs(x, 2.5, z, PI / 2, yaw, 0)); ring(X.tB, 0, 0, 0, 0, 2.2, 36, gm); X.tB.pop();
    I.portals.push({ x, z, r: 1.8, kind, n, col, label });
    I.labels.push({ txt: label, col, p: [x, 5.6, z], big: true });
    X.dyn((t) => { for (let k = 0; k < 8; k++) { const a = t * .9 + k * PI / 4, c = Math.cos(yaw), s = Math.sin(yaw), u = Math.cos(a) * 2.1, w = 2.5 + Math.sin(a) * 2.1; X.sp(x + u * c, w, z - u * s, hex3(col), .8, 1.1, k); } });
  };
  const build = n => {
    const beyond = n >= CH_N, dm = beyond ? null : DIMS[n], key = 'd' + n, p = pal(n), ox = 5200 + (n % 8) * 300, oz = 1500 + Math.floor(n / 8) * 300, I = H.newW(key, ox, oz);
    const c1 = hex3(p[0]), c2 = hex3(p[1]), c3 = hex3(p[2]), rnd = mkr(n * 7919 + 17), hexc = c => '#' + c.map(v => Math.round(clamp(v, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
    I.n = n; I.R = CH_R; I.dm = dm; I.hex = p[1]; I.env = null; I.portals = []; I.ev = 0; I.evN = 0; I.evT = 0; I.titleF = () => CH.title(n); I.music = beyond ? (typeof CH_BEYOND_A !== 'undefined' ? CH_BEYOND_A : null) : dm && dm.a || null; I.count = 0; I.intro = dm ? dm.df : '';
    const X = { I, n, dm, rnd, c1, c2, c3, vb: I.vb, tA: I.tA, tB: I.tB, lb: I.lb, dyn: f => I.dyn.push(f), cc: (x, z, r, h) => H.cc(I, x, z, r, h), sp: (x, y, z, c, a, s, d) => W.spr.add(I.ox + x, y, I.oz + z, c, a, s, d || 0),
      mMain: M(mixc(c1, [1, 1, 1], .1), .1, K.PEARL), mAcc: M(c2, .9, K.NEON), mDark: M(mixc(c3, c1, .2), 0, K.MARBLE), mMetal: M(mixc(c1, c3, .45), .05, K.METAL), mBulb: M(mixc(c2, [1, 1, 1], .4), 1, K.BULB),
      mGlass: M(c2, .5, K.HOLOW, .55), mHolo: M(c1, .55, K.HOLO, .55), mBeam: M(mixc(c2, [1, 1, 1], .3), 1, K.BEAM, .9), mBark: M(mixc(c3, c1, .45), 0, K.MARBLE), mLeaf: M(mixc(c2, [.4, 1, .4], .3), .5, K.LEAF) };
    const vb = I.vb;
    /* platforma plutitoare, marginea luminoasă, geometrie sacră pe podea */
    const gnd = M(mixc(c3, c1, .25), 0, K.MARBLE), und = M(mixc(c3, [0, 0, 0], .5), 0, K.GROUND);
    cyl(vb, 0, -1.3, 0, CH_R, CH_R, 1.3, 96, gnd, { top: true, bot: true }); cyl(vb, 0, -13, 0, 3, CH_R * .94, 11.7, 48, und, { top: false, bot: true }); ring(vb, 0, .03, 0, CH_R - 1.3, CH_R - .6, 96, X.mAcc);
    cyl(vb, 0, 0, 0, 6.3, 5.9, .4, 56, X.mDark, { top: true, bot: false }); cyl(vb, 0, .4, 0, 4.7, 4.5, .26, 56, X.mMain, { top: true, bot: false }); ring(vb, 0, .68, 0, 4.2, 4.5, 64, X.mAcc);
    for (const r of [9, 15, 22, 29, 36, CH_R - 3]) I.lb.circle(0, .04, 0, r, 120, c2, .32, 0, 'xz');
    { const sp = 3 + (n % 9), m = 5 + (n % 6); for (let k = 0; k < sp; k++) { const a = k * TAU / sp + n * .37; I.lb.seg([Math.cos(a) * 7, .04, Math.sin(a) * 7], [Math.cos(a) * (CH_R - 3), .04, Math.sin(a) * (CH_R - 3)], c2, .22); }
      const q = []; for (let k = 0; k < m; k++) { const a = k * TAU / m - PI / 2; q.push([Math.cos(a) * 27, .05, Math.sin(a) * 27]); } for (let k = 0; k < m; k++) I.lb.seg(q[k], q[(k + 2) % m], c1, .3); }
    /* rocile plutitoare de sub platformă */
    for (let k = 0; k < 9; k++) { const a = rnd() * TAU, d = 8 + rnd() * 30, s = .8 + rnd() * 1.6; vb.push(mat.trs(Math.sin(a) * d, -16 - rnd() * 14, Math.cos(a) * d, rnd(), rnd() * TAU, rnd())); box(vb, 0, 0, 0, s * 1.6, s, s * 1.2, und); vb.pop(); }
    /* monumentul și cifrele */
    const mk = dm ? dm.m : 'origin';
    if (beyond) beyondWorld(X); else { (MOT[mk] || MOT.point)(X); const th = dm.th && dm.th[0] && dm.th[0][0]; if (th && THD[th]) THD[th](X); }
    const label = beyond ? '∞' : n + 'D', md = M(c2, .6, K.NEON);
    const dg = [[0, beyond ? 24 : 20, -36], [0, beyond ? 24 : 20, 36]]; // cifrele sunt panouri care se întorc mereu spre privitor (se citesc din orice loc)
    I.labels.push({ txt: CH.tag(n) + ' · ' + CH.T(CH.name(n)), col: p[1], p: [0, 21, 0], big: true, name: true });
    /* stațiile cu scene */
    const sc = beyond ? [] : dm.q.slice(0, 6), fr = bySlug.get(dm && dm.s ? 'ecoul-stringurilor-' + dm.s : 'definirea-dimensiunilor-suplimentare'), ttl = fr ? fr.t : dm ? dm.t : '';
    const ratio = W.atlas && W.atlas.th ? W.atlas.tw / W.atlas.th : .7, hh = 1.5, hw = clamp(hh * ratio, .9, 2.3);
    sc.forEach((q, i) => {
      const a = sc.length === 1 ? 0 : -2.45 + 4.9 * i / (sc.length - 1), r = 23, x = Math.sin(a) * r, z = -Math.cos(a) * r, nn = [-x / r, 0, -z / r], yaw = Math.atan2(nn[0], nn[2]);
      const post = { s: dm.s ? 'ecoul-stringurilor-' + dm.s : 'definirea-dimensiunilor-suplimentare', t: CH.T('Partea') + ' ' + partNo(q[0]) + ' · ' + ttl, u: q[1], d: dm.dt || '', g: [], ro: 1 };
      vb.push(mat.trs(x, 0, z, 0, yaw, 0)); box(vb, 0, 2.7, -.3, hw * 2 + 1.1, hh * 2 + 1.5, .6, X.mDark); cyl(vb, 0, 0, -.1, 2.2, 2, .4, 20, X.mDark, { top: true, bot: false }); ring(vb, 0, .42, -.1, 1.75, 1.95, 28, X.mAcc); vb.pop();
      cyl(X.tB, x, 0, z, .45, .45, 11, 10, X.mBeam, { top: false, bot: false, vuv: true });
      const e = H.addEx(I, post, [x + nn[0] * .06, 2.75, z + nn[2] * .06], nn, hw, hh, p[1], i); e.col = p[1]; H.cc(I, x, z, 2.1, 6);
      I.labels.push({ txt: CH.T('Partea') + ' ' + partNo(q[0]), col: p[1], p: [x, 6.4, z] });
    });
    I.count = I.ex.length;
    /* personajele din capitol */
    if (dm) dm.c.slice(0, 6).forEach((c, i) => { A.addActor({ k: 'c' + sk(c.n), n: c.n, e: c.e || '', d: c.ln || '', l: lookFor(c.n, p), ch: dm.s }, I, i); });
    if (n === 60 && A.by.alexio) A.by.alexio.rooms.add(key);
    /* porți: acasă (sud), dimensiunea anterioară (vest) și următoarea (est) */
    portal(X, 0, CH_R - 4.2, 0, '#ffffff', CH.T('Ieșire'), 'home', 0);
    if (n > 0) portal(X, -(CH_R - 6), 0, PI / 2, CH.hex(n - 1), '← ' + CH.tag(n - 1), 'dim', n - 1);
    if (n < CH.N - 1) portal(X, CH_R - 6, 0, -PI / 2, CH.hex(n + 1), CH.tag(n + 1) + ' →', 'dim', n + 1);
    /* ciclul de evenimente: monumentul pulsează, personajele se adună, apare o scenă */
    I.scene = k => sc.length ? { l: partNo(sc[k % sc.length][0]), t: sc[k % sc.length][1] } : null;
    X.dyn((t, v, S, dt) => { for (const g of dg) { const ex = S.eye ? S.eye[0] - I.ox - g[0] : 0, ez = S.eye ? S.eye[2] - I.oz - g[2] : 1; v.push(mat.trs(g[0], g[1], g[2], 0, Math.atan2(ex, ez), 0, 3.2)); text3D(v, label, md, 1); v.pop(); }
      I.evT += dt; const u = I.evT - 6, ph = u < 0 ? -1 : u % 50; if (ph >= 0 && ph < dt) I.evN++; I.ev = ph >= 0 && ph < 16 ? 16 - ph : 0;
      if (I.ev > 0) { const f = ph / 16; W.dynLB.circle(0, .14, 0, f * 40, 120, X.c2, (1 - f) * .9, 0, 'xz'); cyl(W.dynTB, 0, .7, 0, 1.1, 1.1, 40 * Math.sin(f * PI), 16, X.mBeam, { top: false, bot: false, vuv: true }); }
      for (let k = 0; k < 40; k++) { const a = k * 2.399963 + t * .03, d = 4 + (k * 7.3) % 40, y = 1 + ((t * .2 + k * .137) % 1) * 12; X.sp(Math.sin(a) * d, y, Math.cos(a) * d, X.c2, .35, .8, k); } });
    /* acces: disc de rază CH_R */
    H.access(I); const lim = (CH_R - 1.1) * (CH_R - 1.1);
    I.ok = (x, z) => x * x + z * z <= lim; I.exitAt = () => false; I.b = { x0: -CH_R, x1: CH_R, z0: -CH_R, z1: CH_R, r0: CH_R };
    I.portalAt = (x, z) => { for (const q of I.portals) if (Math.hypot(x - q.x, z - q.z) < q.r) return q; return null; };
    I.spawn = { x: 0, z: CH_R - 9.5, yaw: 0, y: 0 };
    I.spawnFrom = k => k === 'next' ? { x: -(CH_R - 10), z: 0, yaw: -PI / 2 } : k === 'prev' ? { x: CH_R - 10, z: 0, yaw: PI / 2 } : I.spawn;
    I.env = mkEnv(c1, c2, c3, dm ? dm.br : .3, n);
    H.finish(I); return I;
  };
  const mkEnv = (c1, c2, c3, br, n) => {
    const e = envAt(23.5); e.night = clamp(1 - .4 * br, .6, .95); e.aur = .35 + .5 * ((n * 37) % 10) / 10; e.sunUp = false;
    e.zen = mixc([.008, .01, .035], c2, .12); e.hor = mixc([.03, .035, .09], c1, .3); e.fog = mixc(e.hor, [0, 0, 0], .3); e.sky = mixc([.5, .55, .8], c2, .32); e.gnd = mixc([.3, .32, .42], c1, .3);
    e.lCol = mixc([.85, .85, .95], c1, .3); e.ambI = 1.1; e.fogD = .0011; e.sunDir = [0, -1, 0]; e.moonDir = [.4, -.5, .3]; e.lDir = [.3, .9, .25]; e.grade = [1, 1, 1]; e.bth = .85; return e;
  };
  /* ---------- «Dincolo»: 61D…∞D ---------- */
  const beyondWorld = X => {
    const { vb, I } = X, B = CH_BEYOND, bh = M('#000000', 0, K.OBSID), post0 = 'definirea-dimensiunilor-suplimentare';
    orb(vb, 0, 6, 0, 3, bh, 24); tor(vb, 0, 6, 0, PI / 2 + .3, 0, 0, 4.4, .16, X.mAcc, 64, 8); X.cc(0, 0, 3, 9);
    for (let k = 0; k < 3; k++) { const pts = []; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU, d = 1 + Math.sin(a) ** 2; pts.push([Math.cos(a) / d * (7 + k * 2.4), 14 + k * 3.2, Math.sin(a) * Math.cos(a) / d * (7 + k * 2.4)]); } tube(vb, pts, .13, 6, k % 2 ? X.mMain : X.mAcc, true); }
    B.forEach((b, i) => {
      const f = i / B.length, a = f * 9.4 - 1.1, r = 11 + f * 24, x = Math.sin(a) * r, z = -Math.cos(a) * r, nn = [-x / r, 0, -z / r], yaw = Math.atan2(nn[0], nn[2]);
      vb.push(mat.trs(x, 0, z, 0, yaw, 0)); box(vb, 0, 3, -.3, 3.2, 6, .6, X.mDark); box(vb, 0, 6.1, -.3, 3.4, .16, .8, X.mAcc); vb.pop();
      const post = { s: post0, t: b[0], u: b[1], d: '', g: [], ro: 1 }, e = H.addEx(I, post, [x + nn[0] * .06, 3.2, z + nn[2] * .06], nn, 1.1, 1.5, '#fff1a8', i); e.col = '#fff1a8'; H.cc(I, x, z, 1.8, 6.2);
      I.labels.push({ txt: b[0], col: '#fff1a8', p: [x, 7.2, z] });
    });
    I.count = I.ex.length;
    X.dyn((t, v) => { for (let k = 0; k < 40; k++) { const a = k * 2.399963 + t * .05, d = 6 + k * .9, y = 2 + Math.sin(t * .4 + k) * 1.5 + k * .35; X.sp(Math.sin(a) * d, y, Math.cos(a) * d, X.c2, .8, 1.3, k); } for (let k = 0; k < 6; k++) { const a = t * .6 + k * 1.05; X.sp(Math.cos(a) * 5.4, 6 + Math.sin(a * 1.7) * .9, Math.sin(a) * 5.4, [1, 1, 1], .9, 1.6, k); } });
  };
  /* ---------- gestionarea lumilor (cel mult CH_MAX în memoria GPU) ---------- */
  CH.key = n => 'd' + n;
  CH.open = n => {
    n = clamp(n | 0, 0, CH_N); const key = 'd' + n; let I = IN.by[key];
    if (I) { const i = CH.built.indexOf(key); if (i >= 0) { CH.built.splice(i, 1); } CH.built.push(key); return I; }
    while (CH.built.length >= CH_MAX) { const old = CH.built.find(k => IN.by[k] !== IN.active); if (!old) break; CH.built.splice(CH.built.indexOf(old), 1); IN.drop(IN.by[old]); }
    I = build(n); CH.built.push(key); return I;
  };
  return CH;
}
