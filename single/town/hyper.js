/* ===== Piramida StrING în 4D și mai mult =====
   Piramidă n-dimensională: baza e un hipercub (pătrat → cub → tesseract → penteract), vârful e un punct deasupra.
   „Planul cunoașterii” (sigla: cadrul roșu) e secțiunea la 1/3 de la bază (2/3 de vârf): pătrat → cub → tesseract → penteract roșu.
   Dimensiunile suplimentare apar treptat (extinderea pe axa nouă crește de la 0 la 1) și se rotesc în plane 4D/5D/6D;
   proiecția în 3D e prin perspectivă succesivă. Culorile sunt cele ale siglei oficiale: negru, alb, roșu (și griul bazei). */
function Hyper(W) {
  const H = PY_H / PY_HALF, CY = H / 3, SC = PY_HALF, NB = 32, AXB = [0, 2, 3, 4, 5]; // vectorul e [u, y, v, w, s, q]
  const hy = { active: false, tau: 0, g: [0, 0, 0], label: 3, dimF: 3, onDim: null, running: false, stage: '' };
  const bv = [], edges = [], squares = [];
  for (let i = 0; i < NB; i++) { const b = [0, -CY, 0, 0, 0, 0]; AXB.forEach((ax, k) => { b[ax] = (i >> k & 1) ? 1 : -1; }); bv.push(b); }
  for (let i = 0; i < NB; i++) for (let b = 0; b < 5; b++) { const j = i ^ (1 << b); if (i < j) edges.push([i, j, b]); }
  for (let b1 = 0; b1 < 5; b1++) for (let b2 = b1 + 1; b2 < 5; b2++) for (let i = 0; i < NB; i++) if (!(i >> b1 & 1) && !(i >> b2 & 1)) squares.push([i, i | 1 << b1, i | 1 << b1 | 1 << b2, i | 1 << b2, b1, b2]);
  // plane de rotație: [axa a, axa b, viteză, grupa (1=4D,2=5D,3=6D), tip m=continuu / o=oscilant, amplitudine]
  const PL = [[0, 3, .43, 1, 'm'], [2, 3, .31, 1, 'm'], [0, 2, .22, 1, 'm'], [0, 4, .37, 2, 'm'], [2, 4, .27, 2, 'm'], [3, 4, .21, 2, 'm'], [0, 5, .33, 3, 'm'], [2, 5, .23, 3, 'm'], [4, 5, .17, 3, 'm'], [3, 5, .13, 3, 'm'], [1, 3, .5, 1, 'o', .34], [1, 4, .43, 2, 'o', .28], [1, 5, .37, 3, 'o', .22]];
  const ang = PL.map(() => 0), osc = PL.map(() => 0), M = Array.from({ length: 6 }, () => new Float64Array(6)), v6 = new Float64Array(6), r6 = new Float64Array(6);
  const PB = Array.from({ length: NB }, () => [0, 0, 0]), PS = Array.from({ length: NB }, () => [0, 0, 0]), PA = [0, 0, 0];
  const mW = Mt(LOGO.white, .12, K.HOLOW, 1, 1), mK = Mt(LOGO.black, 0, K.HOLOB, 1, 1), mG = Mt(LOGO.grey, .1, K.HOLOW, 1, 1), mR = Mt(LOGO.red, .5, K.HOLOW, 1, 1);
  const eW = Mt(LOGO.white, .45, K.EDGE, 1, 1), eG = Mt(LOGO.grey, .3, K.EDGE, 1, 1), eR = Mt(LOGO.red, .9, K.EDGE, 1, 1);
  const D3 = 3.6, SQ = Math.SQRT1_2, A8 = x => Math.max(1, Math.round(255 * x));
  const SEQ = [['in', .9], ['g0', 6.5], ['h', 11], ['g1', 6.5], ['h', 11], ['g2', 6.5], ['h', 12], ['out', 10]];
  const T0 = []; { let a = 0; for (const [, d] of SEQ) { T0.push(a); a += d; } hy.total = a; }
  const project = (m, out) => { // 6D → 3D prin perspective succesive (q, s, w), apoi în coordonate de lume
    let u = m[0], y = m[1], z = m[2], w = m[3], s = m[4], q = m[5], f = D3 / Math.max(D3 - q, .4 * D3); u *= f; y *= f; z *= f; w *= f; s *= f;
    f = D3 / Math.max(D3 - s, .4 * D3); u *= f; y *= f; z *= f; w *= f; f = D3 / Math.max(D3 - w, .4 * D3); u *= f; y *= f; z *= f;
    const X = u * SC, Z = z * SC; out[0] = (X - Z) * SQ; out[1] = PY_Y + (y + CY) * SC; out[2] = (X + Z) * SQ;
  };
  const edgeBox = (vb, p, q, th, m) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], L = Math.hypot(dx, dy, dz); if (L < .08) return;
    vb.push(mat.trs((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, -Math.asin(clamp(dy / L, -1, 1)), Math.atan2(dx, dz), 0)); box(vb, 0, 0, 0, th, th, L, m); vb.pop();
  };
  const burst = (u, n, cA, cB) => { for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * 2.399963, sp = 26 + (i % 7) * 6; W.spr.add(Math.cos(a) * r * sp * u, PLANE_Y + y * sp * u * .8, Math.sin(a) * r * sp * u, i % 3 ? cA : cB, (1 - u) * (1 - u), 5.5 * (1 - u * .6), 0); } };
  const setState = on => { W.pyPart.hide = on; W.platePart.hide = on; W.planeItem.hide = on; };
  hy.start = () => { if (hy.running) return false; hy.running = true; hy.tau = 0; hy.stage = 'in'; for (let i = 0; i < ang.length; i++) { ang[i] = 0; osc[i] = 0; } hy.g = [0, 0, 0]; hy.active = true; return true; };
  hy.stop = () => { if (!hy.running) return; const i = SEQ.length - 1; if (hy.tau < T0[i]) hy.tau = T0[i]; };            // sar la coborârea spre 3D
  hy.toggle = () => { if (!hy.running) return hy.start(), true; hy.stop(); return false; };
  hy.update = (t, dt, S) => {
    if (!hy.running) return; hy.tau += dt; const tau = hy.tau; let si = 0; while (si < SEQ.length - 1 && tau >= T0[si + 1]) si++; const [k, d] = SEQ[si], u = clamp((tau - T0[si]) / d, 0, 1); hy.stage = k;
    const g = hy.g;
    if (k === 'in') { g[0] = g[1] = g[2] = 0; burst(easeOut(u), 90, [1, 1, 1], [1, 0, 0]); }
    else if (k[0] === 'g') { const ax = +k[1]; g[ax] = ease(u); for (let j = ax + 1; j < 3; j++) g[j] = 0; }
    else if (k === 'out') { g[2] = 1 - sstep(0, .45, u); g[1] = 1 - sstep(.25, .72, u); g[0] = 1 - sstep(.5, 1, u); }
    if (k === 'out' && !hy.uw) { hy.uw = ang.map(a => ({ a, to: Math.ceil(a / TAU - 1e-6) * TAU })); }
    const gr = [0, g[0], g[1], g[2]];
    // unghiuri: continue (m) sau oscilante (o); la coborâre, cele continue se desfac spre multiplu de 2π
    for (let i = 0; i < PL.length; i++) {
      const p = PL[i], gate = sstep(0, .25, gr[p[3]]);
      if (p[4] === 'm') { if (k === 'out') ang[i] = lerp(hy.uw[i].a, hy.uw[i].to, ease(u)); else ang[i] += p[2] * dt * gate; }
      else osc[i] = Math.sin(tau * p[2] * 1.6 + i) * p[5] * gate;
    }
    hy.dimF = 3 + g[0] + g[1] + g[2]; const lab = Math.round(hy.dimF); if (lab !== hy.label) { hy.label = lab; if (hy.onDim) hy.onDim(lab); }
    // matricea de rotație compusă
    for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) M[r][c] = r === c ? 1 : 0;
    for (let i = 0; i < PL.length; i++) { const p = PL[i], th = p[4] === 'm' ? ang[i] : osc[i]; if (Math.abs(th) < 1e-6) continue; const cs = Math.cos(th), sn = Math.sin(th), a = p[0], b = p[1]; for (let c = 0; c < 6; c++) { const x = M[a][c], y = M[b][c]; M[a][c] = x * cs - y * sn; M[b][c] = x * sn + y * cs; } }
    const xf = (src, out) => { for (let r = 0; r < 6; r++) { let s = 0; for (let c = 0; c < 6; c++) s += M[r][c] * src[c]; r6[r] = s; } project(r6, out); };
    const gb = [1, 1, g[0], g[1], g[2]], mu = gb.map((x, i) => i < 2 ? 1 : 1 + (1 - sstep(0, .3, x))), apexV = [0, H - CY, 0, 0, 0, 0];
    for (let i = 0; i < NB; i++) {
      const b = bv[i]; v6[0] = b[0]; v6[1] = b[1]; v6[2] = b[2]; v6[3] = b[3] * g[0]; v6[4] = b[4] * g[1]; v6[5] = b[5] * g[2]; xf(v6, PB[i]);
      for (let c = 0; c < 6; c++) v6[c] = v6[c] + (apexV[c] - v6[c]) / 3; xf(v6, PS[i]);
    }
    xf(apexV, PA);
    if (k === 'in') setState(tau > .25); else if (k === 'out') setState(u < .9); else setState(true);
    const tb = W.dynTB, ta = W.dynTA, lvl = (k === 'in') ? easeOut(u) : (k === 'out' && u > .96 ? 1 - (u - .96) / .04 : 1), fade = clamp(lvl, 0, 1);
    const cp = (skip1, skip2) => { let c = 1; for (let i = 0; i < 5; i++) if (i !== skip1 && i !== skip2) c *= mu[i]; return c; };
    // muchii (tuburi subțiri luminoase)
    for (const [i, j, b] of edges) { const c = cp(b, -1); eW.a = A8(fade / c); edgeBox(tb, PB[i], PB[j], .36, eW); eR.a = A8(fade / c); edgeBox(tb, PS[i], PS[j], .46, eR); }
    for (let i = 0; i < NB; i++) { eG.a = A8(fade / (mu[2] * mu[3] * mu[4])); edgeBox(tb, PB[i], PA, .26, eG); }
    // fețe: triunghiuri laterale (alternează negru/alb după axa muchiei), pătrate de bază (gri) și pătrate ale secțiunii (roșu)
    for (const [i, j, b] of edges) {
      const c = cp(b, -1), n = nrm3(cross(sub(PB[j], PB[i]), sub(PA, PB[i]))), mm = b % 2 === 0 ? mK : mW, vbf = b % 2 === 0 ? ta : tb;
      mm.a = Math.round(255 * fade * (b % 2 === 0 ? 1 : .8) / c); vbf.tri(PB[i], PB[j], PA, n, n, n, mm, [0, 0], [1, 0], [.5, 1]);
    }
    for (const [i, j, k2, l, b1, b2] of squares) {
      const c = cp(b1, b2), n = nrm3(cross(sub(PB[j], PB[i]), sub(PB[l], PB[i])));
      mG.a = Math.round(255 * fade * .5 / c); tb.q(PB[i], PB[j], PB[k2], PB[l], n, mG, 0, 0, 1, 1);
      const n2 = nrm3(cross(sub(PS[j], PS[i]), sub(PS[l], PS[i]))); mR.a = Math.round(255 * fade * .7 / c); tb.q(PS[i], PS[j], PS[k2], PS[l], n2, mR, 0, 0, 1, 1);
    }
    // vârfuri luminoase
    const cv = mu[2] * mu[3] * mu[4], sp = W.spr; for (let i = 0; i < NB; i++) { sp.add(PB[i][0], PB[i][1], PB[i][2], [1, 1, 1], fade * .9 / cv, 5, 0); sp.add(PS[i][0], PS[i][1], PS[i][2], [1, 0, 0], fade / cv, 6.4, 0); }
    sp.add(PA[0], PA[1], PA[2], [1, .6, .6], fade, 10, 0);
    if (k === 'out' && (u >= 1 || tau >= hy.total)) { hy.running = false; hy.active = false; hy.uw = null; setState(false); hy.label = 3; hy.dimF = 3; hy.g = [0, 0, 0]; if (hy.onDim) hy.onDim(3); }
    if (k === 'out' && u > .96) burst((u - .96) / .04 * .9, 60, [1, 1, 1], [1, 0, 0]);
  };
  hy._dbg = { PB, PS, PA };
  W.ticks.push((t, dt, S) => hy.update(t, dt, S));
  return hy;
}
