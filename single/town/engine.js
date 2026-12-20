/* ===== Orășelul științelor StrING — motor 3D propriu (WebGL2, fără biblioteci externe) =====
   Matematică, constructor de geometrie (poligoane plate, material codificat în vârfuri), linii neon, particule,
   cer procedural, post-procesare (MSAA + bloom + corecție de culoare). Fișier concatenat în town.js la construire. */
const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, easeOut = t => 1 - Math.pow(1 - t, 3);
const hash1 = n => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
let _seed = 1; const rnd = () => { _seed = (_seed * 1664525 + 1013904223) >>> 0; return _seed / 4294967296; };
const rseed = s => { _seed = (s >>> 0) || 1; };

const mat = {
  id: () => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]),
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  persp(fov, asp, n, f) { const t = 1 / Math.tan(fov / 2), k = 1 / (n - f); return new Float32Array([t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) * k, -1, 0, 0, 2 * f * n * k, 0]); },
  look(e, c, u) {
    let zx = e[0] - c[0], zy = e[1] - c[1], zz = e[2] - c[2], l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; l = Math.hypot(xx, xy, xz) || 1; xx /= l; xy /= l; xz /= l;
    const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx;
    return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]);
  },
  inv(m) {
    const a00 = m[0], a01 = m[1], a02 = m[2], a03 = m[3], a10 = m[4], a11 = m[5], a12 = m[6], a13 = m[7], a20 = m[8], a21 = m[9], a22 = m[10], a23 = m[11], a30 = m[12], a31 = m[13], a32 = m[14], a33 = m[15];
    const b00 = a00 * a11 - a01 * a10, b01 = a00 * a12 - a02 * a10, b02 = a00 * a13 - a03 * a10, b03 = a01 * a12 - a02 * a11, b04 = a01 * a13 - a03 * a11, b05 = a02 * a13 - a03 * a12;
    const b06 = a20 * a31 - a21 * a30, b07 = a20 * a32 - a22 * a30, b08 = a20 * a33 - a23 * a30, b09 = a21 * a32 - a22 * a31, b10 = a21 * a33 - a23 * a31, b11 = a22 * a33 - a23 * a32;
    let d = b00 * b11 - b01 * b10 + b02 * b09 + b03 * b08 - b04 * b07 + b05 * b06; if (!d) return mat.id(); d = 1 / d;
    return new Float32Array([(a11 * b11 - a12 * b10 + a13 * b09) * d, (a02 * b10 - a01 * b11 - a03 * b09) * d, (a31 * b05 - a32 * b04 + a33 * b03) * d, (a22 * b04 - a21 * b05 - a23 * b03) * d,
      (a12 * b08 - a10 * b11 - a13 * b07) * d, (a00 * b11 - a02 * b08 + a03 * b07) * d, (a32 * b02 - a30 * b05 - a33 * b01) * d, (a20 * b05 - a22 * b02 + a23 * b01) * d,
      (a10 * b10 - a11 * b08 + a13 * b06) * d, (a01 * b08 - a00 * b10 - a03 * b06) * d, (a30 * b04 - a31 * b02 + a33 * b00) * d, (a21 * b02 - a20 * b04 - a23 * b00) * d,
      (a11 * b07 - a10 * b09 - a12 * b06) * d, (a00 * b09 - a01 * b07 + a02 * b06) * d, (a31 * b01 - a30 * b03 - a32 * b00) * d, (a20 * b03 - a21 * b01 + a22 * b00) * d]);
  },
  // translate · Ry · Rx · Rz · scale
  trs(tx, ty, tz, rx = 0, ry = 0, rz = 0, s = 1) {
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
    const r00 = cy * cz + sy * sx * sz, r01 = -cy * sz + sy * sx * cz, r02 = sy * cx, r10 = cx * sz, r11 = cx * cz, r12 = -sx, r20 = -sy * cz + cy * sx * sz, r21 = sy * sz + cy * sx * cz, r22 = cy * cx;
    return new Float32Array([r00 * s, r10 * s, r20 * s, 0, r01 * s, r11 * s, r21 * s, 0, r02 * s, r12 * s, r22 * s, 0, tx, ty, tz, 1]);
  },
  pt(m, x, y, z) { return [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]]; }
};
const hex3 = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];

/* ---- materiale: culoare + emisie + tip (shader) + cartier + doi parametri; totul se păstrează în vârf (4 octeți de culoare, 4 octeți aux) ---- */
const K = { PLAIN: 0, BLDG: 1, GROUND: 2, NEON: 3, ROAD: 4, WATER: 5, LEAF: 6, OBSID: 7, PEARL: 8, GLASS: 10, ATLAS: 11, LAMP: 12, SCREEN: 13, BARS: 14, BULB: 15, MARBLE: 16, METAL: 17, HOLO: 18, BEAM: 20, REDPL: 21, BUBBLE: 22, SHADOW: 24, HOLOB: 26, HOLOW: 27, EDGE: 28 };
const Mt = (c, e = 0, k = 0, d = 0, a = 0, s = 0) => { const rgb = typeof c === 'string' ? hex3(c) : c; return { r: Math.round(clamp(rgb[0], 0, 1) * 255), g: Math.round(clamp(rgb[1], 0, 1) * 255), b: Math.round(clamp(rgb[2], 0, 1) * 255), e: Math.round(clamp(e, 0, 1) * 255), k, d, a: Math.round(clamp(a, 0, 1) * 255), s: s & 255 }; };
const Mw = (m, o) => Object.assign({}, m, o);

/* ---- tampon de vârfuri (32 B): poziție 3f · normală 4×i8 · culoare 4×u8 · aux 4×u8 · uv 2f ---- */
class Xf { constructor() { this.st = []; this.xf = mat.id(); } push(m) { this.st.push(this.xf); this.xf = mat.mul(this.xf, m); return this; } pop() { this.xf = this.st.pop(); return this; } reset() { this.st.length = 0; this.xf = mat.id(); } }
class VB extends Xf {
  constructor(cap = 4096) { super(); this.cap = cap; this.n = 0; this.ab = new ArrayBuffer(cap * 32); this.bind(); }
  bind() { this.f = new Float32Array(this.ab); this.i8 = new Int8Array(this.ab); this.u8 = new Uint8Array(this.ab); }
  clear() { this.n = 0; this.reset(); }
  v(x, y, z, nx, ny, nz, m, u, w) {
    if (this.n >= this.cap) { const nc = this.cap * 2, nb = new ArrayBuffer(nc * 32); new Uint8Array(nb).set(this.u8); this.ab = nb; this.cap = nc; this.bind(); }
    const X = this.xf, i = this.n++, o = i * 8, b = i * 32, f = this.f, u8 = this.u8;
    f[o] = X[0] * x + X[4] * y + X[8] * z + X[12]; f[o + 1] = X[1] * x + X[5] * y + X[9] * z + X[13]; f[o + 2] = X[2] * x + X[6] * y + X[10] * z + X[14];
    const tx = X[0] * nx + X[4] * ny + X[8] * nz, ty = X[1] * nx + X[5] * ny + X[9] * nz, tz = X[2] * nx + X[6] * ny + X[10] * nz, l = 127 / (Math.hypot(tx, ty, tz) || 1);
    this.i8[b + 12] = Math.round(tx * l); this.i8[b + 13] = Math.round(ty * l); this.i8[b + 14] = Math.round(tz * l);
    u8[b + 16] = m.r; u8[b + 17] = m.g; u8[b + 18] = m.b; u8[b + 19] = m.e; u8[b + 20] = m.k; u8[b + 21] = m.d; u8[b + 22] = m.a; u8[b + 23] = m.s;
    f[o + 6] = u; f[o + 7] = w === undefined || w === null ? f[o + 1] : w;
  }
  tri(a, b, c, na, nb, nc, m, ua, ub, uc) { this.v(a[0], a[1], a[2], na[0], na[1], na[2], m, ua[0], ua[1]); this.v(b[0], b[1], b[2], nb[0], nb[1], nb[2], m, ub[0], ub[1]); this.v(c[0], c[1], c[2], nc[0], nc[1], nc[2], m, uc[0], uc[1]); }
  // patrulater a,b,c,d (în ordine) cu o normală; uv: a(u0,v0) b(u1,v0) c(u1,v1) d(u0,v1); v=null → înălțimea reală (ferestre aliniate)
  q(a, b, c, d, n, m, u0 = 0, v0 = 0, u1 = 1, v1 = 1) {
    this.v(a[0], a[1], a[2], n[0], n[1], n[2], m, u0, v0); this.v(b[0], b[1], b[2], n[0], n[1], n[2], m, u1, v0); this.v(c[0], c[1], c[2], n[0], n[1], n[2], m, u1, v1);
    this.v(a[0], a[1], a[2], n[0], n[1], n[2], m, u0, v0); this.v(c[0], c[1], c[2], n[0], n[1], n[2], m, u1, v1); this.v(d[0], d[1], d[2], n[0], n[1], n[2], m, u0, v1);
  }
}
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const nrm3 = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

function box(vb, cx, cy, cz, sx, sy, sz, m, mt, bot) {
  const hx = sx / 2, hy = sy / 2, hz = sz / 2, o = (cx * 5.37 + cz * 2.91) % 29, X0 = cx - hx, X1 = cx + hx, Y0 = cy - hy, Y1 = cy + hy, Z0 = cz - hz, Z1 = cz + hz; mt = mt || m;
  vb.q([X0, Y0, Z1], [X1, Y0, Z1], [X1, Y1, Z1], [X0, Y1, Z1], [0, 0, 1], m, o, null, o + sx, null);
  vb.q([X1, Y0, Z0], [X0, Y0, Z0], [X0, Y1, Z0], [X1, Y1, Z0], [0, 0, -1], m, o, null, o + sx, null);
  vb.q([X1, Y0, Z1], [X1, Y0, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [1, 0, 0], m, o, null, o + sz, null);
  vb.q([X0, Y0, Z0], [X0, Y0, Z1], [X0, Y1, Z1], [X0, Y1, Z0], [-1, 0, 0], m, o, null, o + sz, null);
  vb.q([X0, Y1, Z1], [X1, Y1, Z1], [X1, Y1, Z0], [X0, Y1, Z0], [0, 1, 0], mt, 0, 0, sx, sz);
  if (bot) vb.q([X0, Y0, Z0], [X1, Y0, Z0], [X1, Y0, Z1], [X0, Y0, Z1], [0, -1, 0], mt, 0, 0, sx, sz);
}
// trunchi de piramidă dreptunghiular: baza w0×d0 (jos), vârful w1×d1 (sus), centrat în (cx,cz)
function tbox(vb, cx, cy, cz, w0, d0, w1, d1, h, m, mt) {
  const a = [cx - w0 / 2, cy, cz + d0 / 2], b = [cx + w0 / 2, cy, cz + d0 / 2], c = [cx + w0 / 2, cy, cz - d0 / 2], d = [cx - w0 / 2, cy, cz - d0 / 2];
  const e = [cx - w1 / 2, cy + h, cz + d1 / 2], f = [cx + w1 / 2, cy + h, cz + d1 / 2], g = [cx + w1 / 2, cy + h, cz - d1 / 2], i = [cx - w1 / 2, cy + h, cz - d1 / 2];
  const s = [[a, b, f, e], [b, c, g, f], [c, d, i, g], [d, a, e, i]], o = (cx * 5.37 + cz * 2.91) % 29;
  for (const [p, q, r, t] of s) { const n = nrm3(cross(sub(q, p), sub(t, p))); vb.q(p, q, r, t, n, m, o, null, o + Math.hypot(q[0] - p[0], q[2] - p[2]), null); }
  vb.q(e, f, g, i, [0, 1, 0], mt || m, 0, 0, w1, d1);
}
// cilindru/con/trunchi (smooth); o: {top,bot,mc,a0,a1}
function cyl(vb, cx, cy, cz, r0, r1, h, seg, m, o = {}) {
  const slope = (r0 - r1) / h, a0 = o.a0 || 0, a1 = o.a1 === undefined ? TAU : o.a1, rm = (r0 + r1) / 2;
  for (let i = 0; i < seg; i++) {
    const t0 = a0 + (a1 - a0) * i / seg, t1 = a0 + (a1 - a0) * (i + 1) / seg, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
    const b0 = [cx + r0 * c0, cy, cz + r0 * s0], b1 = [cx + r0 * c1, cy, cz + r0 * s1], q0 = [cx + r1 * c0, cy + h, cz + r1 * s0], q1 = [cx + r1 * c1, cy + h, cz + r1 * s1];
    const n0 = [c0, slope, s0], n1 = [c1, slope, s1], u0 = t0 * rm, u1 = t1 * rm, vv0 = o.vuv ? o.vuv[0] : undefined, vv1 = o.vuv ? o.vuv[1] : undefined;
    vb.tri(b0, b1, q1, n0, n1, n1, m, [u0, vv0], [u1, vv0], [u1, vv1]); vb.tri(b0, q1, q0, n0, n1, n0, m, [u0, vv0], [u1, vv1], [u0, vv1]);
    if (o.top !== false && r1 > 0.001) vb.tri([cx, cy + h, cz], q0, q1, [0, 1, 0], [0, 1, 0], [0, 1, 0], o.mc || m, [0, 0], [c0, s0], [c1, s1]);
    if (o.bot && r0 > 0.001) vb.tri([cx, cy, cz], b1, b0, [0, -1, 0], [0, -1, 0], [0, -1, 0], o.mc || m, [0, 0], [c1, s1], [c0, s0]);
  }
}
const disc = (vb, cx, cy, cz, r, seg, m, down) => { for (let i = 0; i < seg; i++) { const t0 = TAU * i / seg, t1 = TAU * (i + 1) / seg, n = [0, down ? -1 : 1, 0]; vb.tri([cx, cy, cz], [cx + r * Math.cos(t0), cy, cz + r * Math.sin(t0)], [cx + r * Math.cos(t1), cy, cz + r * Math.sin(t1)], n, n, n, m, [0, 0], [Math.cos(t0), Math.sin(t0)], [Math.cos(t1), Math.sin(t1)]); } };
function ring(vb, cx, cy, cz, r0, r1, seg, m, a0 = 0, a1 = TAU) { // coroană circulară plată (sector)
  for (let i = 0; i < seg; i++) { const t0 = a0 + (a1 - a0) * i / seg, t1 = a0 + (a1 - a0) * (i + 1) / seg, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1); vb.q([cx + r0 * c0, cy, cz + r0 * s0], [cx + r1 * c0, cy, cz + r1 * s0], [cx + r1 * c1, cy, cz + r1 * s1], [cx + r0 * c1, cy, cz + r0 * s1], [0, 1, 0], m, 0, 0, 1, 1); }
}
// sector circular extrudat (trepte de amfiteatru, tribune): între razele r0..r1, unghiurile a0..a1, înălțimile y0..y1
function arcBlock(vb, cx, cz, r0, r1, a0, a1, y0, y1, seg, m, mt) {
  for (let i = 0; i < seg; i++) {
    const t0 = a0 + (a1 - a0) * i / seg, t1 = a0 + (a1 - a0) * (i + 1) / seg, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1), u0 = t0 * r1, u1 = t1 * r1;
    vb.q([cx + r1 * c0, y0, cz + r1 * s0], [cx + r1 * c1, y0, cz + r1 * s1], [cx + r1 * c1, y1, cz + r1 * s1], [cx + r1 * c0, y1, cz + r1 * s0], [Math.cos((t0 + t1) / 2), 0, Math.sin((t0 + t1) / 2)], m, u0, null, u1, null);
    vb.q([cx + r0 * c1, y0, cz + r0 * s1], [cx + r0 * c0, y0, cz + r0 * s0], [cx + r0 * c0, y1, cz + r0 * s0], [cx + r0 * c1, y1, cz + r0 * s1], [-Math.cos((t0 + t1) / 2), 0, -Math.sin((t0 + t1) / 2)], m, u0, null, u1, null);
    vb.q([cx + r0 * c0, y1, cz + r0 * s0], [cx + r1 * c0, y1, cz + r1 * s0], [cx + r1 * c1, y1, cz + r1 * s1], [cx + r0 * c1, y1, cz + r0 * s1], [0, 1, 0], mt || m, 0, 0, 1, 1);
  }
  for (const [t, sg] of [[a0, -1], [a1, 1]]) { const c = Math.cos(t), s = Math.sin(t); vb.q([cx + r0 * c, y0, cz + r0 * s], [cx + r1 * c, y0, cz + r1 * s], [cx + r1 * c, y1, cz + r1 * s], [cx + r0 * c, y1, cz + r0 * s], [-s * sg, 0, c * sg], m, 0, null, 1, null); }
}
function sphere(vb, cx, cy, cz, r, seg, m, lat0 = -PI / 2, lat1 = PI / 2, lon0 = 0, lon1 = TAU) {
  const nl = Math.max(2, Math.ceil(seg / 2 * (lat1 - lat0) / PI));
  for (let j = 0; j < nl; j++) {
    const p0 = lat0 + (lat1 - lat0) * j / nl, p1 = lat0 + (lat1 - lat0) * (j + 1) / nl, y0 = Math.sin(p0), y1 = Math.sin(p1), r0 = Math.cos(p0), r1 = Math.cos(p1);
    for (let i = 0; i < seg; i++) {
      const t0 = lon0 + (lon1 - lon0) * i / seg, t1 = lon0 + (lon1 - lon0) * (i + 1) / seg, c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
      const a = [r0 * c0, y0, r0 * s0], b = [r0 * c1, y0, r0 * s1], c = [r1 * c1, y1, r1 * s1], d = [r1 * c0, y1, r1 * s0], P = n => [cx + n[0] * r, cy + n[1] * r, cz + n[2] * r];
      vb.tri(P(a), P(b), P(c), a, b, c, m, [t0 * r, 0], [t1 * r, 0], [t1 * r, 0]); vb.tri(P(a), P(c), P(d), a, c, d, m, [t0 * r, 0], [t1 * r, 0], [t0 * r, 0]);
    }
  }
}
function torus(vb, R, r, su, sv, m) { // în jurul originii, axa y
  for (let i = 0; i < su; i++) {
    const u0 = TAU * i / su, u1 = TAU * (i + 1) / su, cu0 = Math.cos(u0), su0 = Math.sin(u0), cu1 = Math.cos(u1), su1 = Math.sin(u1);
    for (let j = 0; j < sv; j++) {
      const v0 = TAU * j / sv, v1 = TAU * (j + 1) / sv, cv0 = Math.cos(v0), sv0 = Math.sin(v0), cv1 = Math.cos(v1), sv1 = Math.sin(v1);
      const P = (cu, su_, cv, sv_) => [(R + r * cv) * cu, r * sv_, (R + r * cv) * su_], N = (cu, su_, cv, sv_) => [cv * cu, sv_, cv * su_];
      const a = P(cu0, su0, cv0, sv0), b = P(cu1, su1, cv0, sv0), c = P(cu1, su1, cv1, sv1), d = P(cu0, su0, cv1, sv1), na = N(cu0, su0, cv0, sv0), nb = N(cu1, su1, cv0, sv0), nc = N(cu1, su1, cv1, sv1), nd = N(cu0, su0, cv1, sv1);
      vb.tri(a, b, c, na, nb, nc, m, [u0 * R, j], [u1 * R, j], [u1 * R, j + 1]); vb.tri(a, c, d, na, nc, nd, m, [u0 * R, j], [u1 * R, j + 1], [u0 * R, j + 1]);
    }
  }
}
// tub care urmează o curbă (listă de puncte [x,y,z]); r = raza
function tube(vb, pts, r, sv, m, closed) {
  const n = pts.length, fr = [];
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[(i + 1) % n], t = nrm3(sub(p1, p0));
    let up = Math.abs(t[1]) > .9 ? [1, 0, 0] : [0, 1, 0]; const b = nrm3(cross(t, up)), nn = cross(b, t); fr.push([b, nn]);
  }
  const m1 = closed ? n : n - 1;
  for (let i = 0; i < m1; i++) {
    const j = (i + 1) % n;
    for (let k = 0; k < sv; k++) {
      const a0 = TAU * k / sv, a1 = TAU * (k + 1) / sv, f = (idx, a) => { const [b, nn] = fr[idx], c = Math.cos(a), s = Math.sin(a), nv = [b[0] * c + nn[0] * s, b[1] * c + nn[1] * s, b[2] * c + nn[2] * s]; return [[pts[idx][0] + nv[0] * r, pts[idx][1] + nv[1] * r, pts[idx][2] + nv[2] * r], nv]; };
      const A = f(i, a0), B = f(i, a1), C = f(j, a1), D = f(j, a0);
      vb.tri(A[0], B[0], C[0], A[1], B[1], C[1], m, [i, k], [i, k + 1], [j, k + 1]); vb.tri(A[0], C[0], D[0], A[1], C[1], D[1], m, [i, k], [j, k + 1], [j, k]);
    }
  }
}
function pyramid(vb, cx, cy, cz, half, h, ms, rot = 0) { // baza pătrată de latură 2·half; 4 fețe cu materiale diferite (alternează negru/alb)
  const R = half * Math.SQRT2, P = [], ap = [cx, cy + h, cz];
  for (let k = 0; k < 4; k++) { const a = rot + PI / 4 + k * PI / 2; P.push([cx + R * Math.cos(a), cy, cz + R * Math.sin(a)]); }
  for (let k = 0; k < 4; k++) {
    const p = P[k], q = P[(k + 1) % 4]; let n = nrm3(cross(sub(q, p), sub(ap, p))); const mid = [(p[0] + q[0]) / 2 - cx, 0, (p[2] + q[2]) / 2 - cz]; if (n[0] * mid[0] + n[2] * mid[2] < 0) n = [-n[0], -n[1], -n[2]];
    vb.tri(p, q, ap, n, n, n, ms[k], [0, 0], [2 * half, 0], [half, h]);
  }
}
// bandă (drum, trotuar) de-a lungul unei linii poligonale [[x,z],…]; uv.x = −1…1 peste lățime, uv.y = metri pe lungime
function strip(vb, pts, w, y, m, closed) {
  const n = pts.length, L = [], Rr = []; let acc = 0, accs = [0];
  for (let i = 0; i < n; i++) {
    const a = pts[closed ? (i - 1 + n) % n : Math.max(i - 1, 0)], b = pts[closed ? (i + 1) % n : Math.min(i + 1, n - 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
    L.push([pts[i][0] + tz * w / 2, pts[i][1] - tx * w / 2]); Rr.push([pts[i][0] - tz * w / 2, pts[i][1] + tx * w / 2]);
    if (i > 0) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); } accs.push(acc);
  }
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) { const j = (i + 1) % n, u0 = accs[i], u1 = closed && j === 0 ? acc + Math.hypot(pts[0][0] - pts[n - 1][0], pts[0][1] - pts[n - 1][1]) : accs[j]; vb.q([L[i][0], y, L[i][1]], [Rr[i][0], y, Rr[i][1]], [Rr[j][0], y, Rr[j][1]], [L[j][0], y, L[j][1]], [0, 1, 0], m, -1, u0, 1, u1); }
}

/* ---- linii neon (28 B): poz 3f · culoare 4×u8 · t,viteză 2f · cartier 4×u8 ---- */
class LB extends Xf {
  constructor(cap = 4096) { super(); this.cap = cap; this.n = 0; this.ab = new ArrayBuffer(cap * 28); this.bind(); this.did = 0; }
  bind() { this.f = new Float32Array(this.ab); this.u8 = new Uint8Array(this.ab); }
  clear() { this.n = 0; this.reset(); }
  v(x, y, z, c, a, t, sp) {
    if (this.n >= this.cap) { const nc = this.cap * 2, nb = new ArrayBuffer(nc * 28); new Uint8Array(nb).set(this.u8); this.ab = nb; this.cap = nc; this.bind(); }
    const X = this.xf, i = this.n++, o = i * 7, b = i * 28, f = this.f;
    f[o] = X[0] * x + X[4] * y + X[8] * z + X[12]; f[o + 1] = X[1] * x + X[5] * y + X[9] * z + X[13]; f[o + 2] = X[2] * x + X[6] * y + X[10] * z + X[14];
    this.u8[b + 12] = c[0] * 255; this.u8[b + 13] = c[1] * 255; this.u8[b + 14] = c[2] * 255; this.u8[b + 15] = clamp(a, 0, 1) * 255; f[o + 4] = t; f[o + 5] = sp; this.u8[b + 24] = this.did; this.u8[b + 25] = 0; this.u8[b + 26] = 0; this.u8[b + 27] = 0;
  }
  seg(p, q, c, a = 1, sp = 0, t0 = 0) { this.v(p[0], p[1], p[2], c, a, t0, sp); this.v(q[0], q[1], q[2], c, a, t0 + Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), sp); }
  poly(pts, c, a = 1, sp = 0, closed = false) { let t = 0; const n = pts.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const p = pts[i], q = pts[(i + 1) % n]; this.seg(p, q, c, a, sp, t); t += Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); } }
  box(cx, cy, cz, sx, sy, sz, c, a = 1, sp = 0) { const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2; const P = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]]) this.seg(P[i], P[j], c, a, sp); }
  circle(cx, cy, cz, r, seg, c, a = 1, sp = 0, plane = 'xz') { const P = []; for (let i = 0; i < seg; i++) { const t = TAU * i / seg, x = Math.cos(t) * r, z = Math.sin(t) * r; P.push(plane === 'xz' ? [cx + x, cy, cz + z] : plane === 'xy' ? [cx + x, cy + z, cz] : [cx, cy + x, cz + z]); } this.poly(P, c, a, sp, true); }
}
/* ---- particule (36 B): p0 3f · p1 3f · culoare 4×u8 · mărime, întârziere 2f ---- */
class PB {
  constructor(cap = 2048) { this.cap = cap; this.n = 0; this.ab = new ArrayBuffer(cap * 36); this.bind(); }
  bind() { this.f = new Float32Array(this.ab); this.u8 = new Uint8Array(this.ab); }
  clear() { this.n = 0; }
  add(x, y, z, c, a, size, delay = 0, x1 = x, y1 = y, z1 = z) {
    if (this.n >= this.cap) { const nc = this.cap * 2, nb = new ArrayBuffer(nc * 36); new Uint8Array(nb).set(this.u8); this.ab = nb; this.cap = nc; this.bind(); }
    const i = this.n++, o = i * 9, b = i * 36, f = this.f; f[o] = x; f[o + 1] = y; f[o + 2] = z; f[o + 3] = x1; f[o + 4] = y1; f[o + 5] = z1;
    this.u8[b + 24] = c[0] * 255; this.u8[b + 25] = c[1] * 255; this.u8[b + 26] = c[2] * 255; this.u8[b + 27] = clamp(a, 0, 1) * 255; f[o + 7] = size; f[o + 8] = delay;
  }
}

/* ===================================================== shadere ===================================================== */
const GLH = `float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}`;

const VS_SCENE = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_pos; layout(location=1) in vec4 a_nrm; layout(location=2) in vec4 a_col; layout(location=3) in vec4 a_aux; layout(location=4) in vec2 a_uv;
uniform mat4 u_vp; uniform mat4 u_model; uniform vec3 u_cam; uniform float u_rise[32];
out vec3 v_wp; out vec3 v_n; out vec4 v_col; out vec4 v_aux; out vec2 v_uv; out float v_fd;
void main(){
  vec4 wp=u_model*vec4(a_pos,1.);
  int did=int(a_aux.y*255.+.5);
  wp.y*=u_rise[did];
  v_wp=wp.xyz; v_n=mat3(u_model)*a_nrm.xyz; v_col=a_col; v_aux=a_aux; v_uv=a_uv; v_fd=distance(wp.xyz,u_cam);
  gl_Position=u_vp*wp;
}`;
const FS_SCENE = `#version 300 es
precision highp float;
in vec3 v_wp; in vec3 v_n; in vec4 v_col; in vec4 v_aux; in vec2 v_uv; in float v_fd;
uniform vec3 u_cam,u_lDir,u_lCol,u_skyCol,u_gndCol,u_fogCol,u_horCol;
uniform float u_fogD,u_night,u_time,u_hl,u_ambI,u_hasAtlas,u_scrMix,u_flash;
uniform vec4 u_scrA,u_scrB; uniform sampler2D u_atlas;
out vec4 o;
${GLH}
void main(){
  int kind=int(v_aux.x*255.+.5); float did=floor(v_aux.y*255.+.5);
  vec3 N=normalize(v_n); vec3 V=normalize(u_cam-v_wp); if(dot(N,V)<0.) N=-N;
  vec3 base=v_col.rgb; float em=v_col.a;
  float ndl=max(dot(N,u_lDir),0.), night=u_night;
  vec3 amb=mix(u_gndCol,u_skyCol,N.y*.5+.5)*u_ambI;
  float fres=pow(1.-max(dot(N,V),0.),3.);
  vec3 R=reflect(-V,N);
  vec3 sky=mix(u_horCol,u_skyCol,clamp(R.y*.8+.1,0.,1.));
  vec3 col=base; float alpha=1.;
  if(kind==0){ col=base*(amb+u_lCol*ndl)+base*em*1.4; }
  else if(kind==1){
    vec3 lit=base*(amb+u_lCol*ndl); lit*=mix(.55,1.,smoothstep(0.,10.,v_wp.y));
    if(abs(N.y)<.5){
      vec2 g=vec2(v_uv.x/3.3,v_wp.y/3.7), id=floor(g), f=fract(g);
      float w=step(.16,f.x)*step(f.x,.84)*step(.2,f.y)*step(f.y,.8), seed=v_aux.w*255., r=h21(id+seed*7.13);
      float on=step(r,v_aux.z*(.12+.88*night)), fl=step(.99,h21(id+floor(u_time*.3)+seed));
      vec3 wc=mix(vec3(1.,.78,.45),vec3(.55,.86,1.),step(.62,h21(id*1.7+seed)));
      vec3 gd=mix(vec3(.05,.08,.13),u_horCol*.85,fres*.7+.12);
      vec3 gl=mix(gd,wc*(.7+.5*h21(id+3.)),on*(.3+.7*night)*(1.-fl*.7));
      col=mix(lit,gl,w); col+=wc*w*on*night*.55;
    } else col=lit*(N.y>0.?1.08:.8);
    col+=base*em*.9;
  }
  else if(kind==2){
    vec2 p=v_wp.xz; float r=length(p);
    vec2 q=abs(fract(p/12.-.5)-.5)*12.; float gl=1.-smoothstep(0.,.14,min(q.x,q.y));
    float rr=abs(fract(r/24.-.5)-.5)*24.; float rl=1.-smoothstep(0.,.18,rr);
    vec2 q2=abs(fract(p/3.-.5)-.5)*3.; float g2=1.-smoothstep(0.,.07,min(q2.x,q2.y));
    col=base*(amb*1.3+u_lCol*ndl*.55)+vec3(.12,.4,.7)*(gl*.20+rl*.22)*(.35+.65*night)*(1.-smoothstep(120.,230.,r))+vec3(.10,.28,.5)*g2*.16*(1.-smoothstep(8.,60.,v_fd))*(.4+.6*night);
    col=mix(col,u_fogCol*.7,smoothstep(190.,330.,r));
  }
  else if(kind==3){ col=base*(1.+em*1.8)*(.7+.3*sin(u_time*2.2+v_wp.x*.07+v_wp.z*.05))*(1.+.35*night); }
  else if(kind==9){
    float u=v_uv.x*.2-u_time*.55; float sg=h21(vec2(floor(u),floor(v_wp.y*.7)));
    float on=step(.3,sg)*smoothstep(.0,.12,fract(u))*smoothstep(1.,.88,fract(u))*step(.18,fract(v_wp.y*.7)*(1.-fract(v_wp.y*.7))*4.);
    col=base*(.18+1.7*on)+base*.2*night;
  }
  else if(kind==4){
    float ac=abs(v_uv.x); float dash=step(.5,fract(v_uv.y/7.))*(1.-smoothstep(.04,.09,ac));
    float edge=smoothstep(.82,.88,ac)*(1.-smoothstep(.93,.98,ac));
    col=base*(amb*1.2+u_lCol*ndl*.5)+vec3(1.,.82,.5)*dash*.55*(.4+.6*night)+vec3(.35,.85,1.)*edge*(.25+.75*night)*.9;
  }
  else if(kind==5){
    vec2 p=v_wp.xz*.09; float t=u_time*.55;
    vec3 n2=normalize(vec3(sin(p.x*1.7+t)+sin(p.y*2.3-t*1.3)*.7,5.,cos(p.y*1.9+t*1.1)+cos(p.x*2.7-t)*.6));
    vec3 Rw=reflect(-V,n2); vec3 sk=mix(u_horCol,u_skyCol,clamp(Rw.y,0.,1.)); float fr=pow(1.-max(dot(n2,V),0.),4.);
    col=mix(base*(amb+.35),sk,.3+.65*fr)+u_lCol*pow(max(dot(Rw,u_lDir),0.),140.)*3.5;
    col+=vec3(.6,.9,1.)*step(.988,h21(floor(v_wp.xz*2.2)+floor(u_time*2.5)))*(.15+.5*night);
  }
  else if(kind==6){ col=base*(amb*1.35+u_lCol*ndl)*(.78+.45*h21(floor(v_wp.xz*1.3)))+base*em+vec3(.05,.12,.2)*fres*night; }
  else if(kind==7){
    float lines=pow(abs(sin(v_wp.y*.8+u_time*.35+v_uv.x*.15)),70.);
    col=base*(.45+ndl*.35)+sky*(.05+.42*fres)+u_lCol*pow(max(dot(R,u_lDir),0.),50.)*1.1+vec3(.55,.62,.8)*lines*(.10+.28*night)+base*em;
  }
  else if(kind==8){
    float lines=pow(abs(sin(v_wp.y*.8+u_time*.35+v_uv.x*.15)),70.);
    col=mix(base,vec3(1.),.3)*(amb*1.35+u_lCol*ndl*1.05+.2+.22*night)+(.5+.5*sin(fres*7.+vec3(0.,2.1,4.2)))*.05+sky*fres*.15+vec3(.7,.78,.9)*lines*.10*(.4+night)+base*em*.5;
  }
  else if(kind==10){
    vec3 refl=mix(u_horCol,u_skyCol,clamp(R.y*.9+.1,0.,1.));
    col=mix(base*.45,refl*.95,.45+.45*fres)+u_lCol*pow(max(dot(reflect(-u_lDir,N),V),0.),45.)*.8;
    vec2 g=vec2(v_uv.x/2.4,v_wp.y/4.), f=fract(g); float mull=1.-step(.05,f.x)*step(.05,f.y);
    col=mix(col,base*.3,mull*.7);
    float on=step(h21(floor(g)+v_aux.w*255.),v_aux.z*(.25+.75*night));
    col+=mix(vec3(1.,.8,.5),base*1.5,.4)*on*(1.-mull)*(.25+.9*night);
    col+=base*em*.8;
  }
  else if(kind==11){
    vec3 t=u_hasAtlas>.5?texture(u_atlas,v_uv).rgb:base;
    col=t*(.6+.4*ndl+.28)*(1.+em*.55)+base*em*.15+t*fres*.2;
  }
  else if(kind==12){ col=base*(amb*.9+u_lCol*ndl*.6)+base*em*(.12+2.3*night); }
  else if(kind==13){
    vec2 p=v_uv; vec3 bg=.5+.5*cos(u_time*.4+p.xyx*vec3(3.,5.,7.)+vec3(0.,2.,4.)); bg=bg*bg*.5;
    float asp=u_scrA.z/u_scrA.w; float fw=.75/asp; vec2 q=vec2((p.x-.5)/fw+.5,p.y);
    vec3 img=bg;
    if(u_hasAtlas>.5&&q.x>0.&&q.x<1.){ vec3 a=texture(u_atlas,u_scrA.xy+vec2(q.x,1.-q.y)*u_scrB.zw).rgb; vec3 b=texture(u_atlas,u_scrB.xy+vec2(q.x,1.-q.y)*u_scrB.zw).rgb; img=mix(a,b,u_scrMix); }
    float scan=.88+.12*sin(p.y*260.+u_time*9.);
    col=img*scan*1.25*(.85+.15*sin(u_time*40.))+vec3(.02,.04,.08);
  }
  else if(kind==14){ float ph=v_aux.z*255.; col=mix(base*.55,base*1.7+vec3(.1),clamp(v_uv.y,0.,1.))*(.8+.2*sin(u_time*6.+ph))*(.9+.7*night); }
  else if(kind==15){ col=base*(1.1+.5*sin(u_time*3.+v_wp.x*3.1+v_wp.z*2.3))*(1.+.8*night); }
  else if(kind==16){ col=base*(amb*1.25+u_lCol*ndl*.9)*(.9+.1*h21(floor(v_wp.xz*3.)))+base*em; }
  else if(kind==17){
    vec3 env=mix(u_gndCol*1.5,sky,smoothstep(-.2,.4,R.y));
    col=base*(.35+ndl*.5)+env*(.25+.5*fres)+u_lCol*pow(max(dot(R,u_lDir),0.),38.)*1.1+base*em;
  }
  else if(kind==18){ float sc=.7+.3*sin(v_wp.y*3.-u_time*4.); col=base*(.5+em*2.)*sc*(.5+fres*1.6); alpha=.35+.5*fres; }
  else if(kind==20){ float g=1.-clamp(v_uv.y,0.,1.); col=base*(.9+em*2.2); alpha=(.07+.32*g*g)*(.5+.6*pow(1.-abs(dot(N,V)),1.2))*(.8+.2*sin(u_time*3.+v_uv.y*8.)); }
  else if(kind==21){
    float pulse=.5+.5*sin(length(v_wp.xz)*.12-u_time*1.6);
    col=base*(1.+em*1.6)*(.85+.3*pulse); alpha=.42+.2*pulse;
  }
  else if(kind==22){ col=mix(base,u_horCol,.25)*(.5+.5*ndl)+vec3(.55,.85,1.)*fres*1.4+base*em; alpha=.10+.5*fres; }
  else if(kind==26){ col=base*.22+sky*(.07+.6*fres)+base*em; alpha=(.46+.4*fres)*v_aux.z; }
  else if(kind==27){ col=base*(.3+em*1.5)*(.45+1.1*fres); alpha=(.16+.34*fres)*v_aux.z; }
  else if(kind==28){ col=base*(1.+em*2.2); alpha=v_aux.z>0.?v_aux.z:1.; }
  else if(kind==24){ vec2 p=v_uv; float d=v_aux.z>.5?max(abs(p.x),abs(p.y)):length(p); col=vec3(0.); alpha=.42*(1.-smoothstep(.35,1.,d)); }
  else { col=base; }
  // lumina cerută de cartier (la selectare/trecere cu cursorul)
  if(abs(did-u_hl)<.5&&kind!=24&&kind!=2&&kind!=4){ col=col*1.16+vec3(.05,.08,.13)+base*.1; }
  col+=vec3(1.,.9,.7)*u_flash*.0;
  float f=1.-exp(-pow(v_fd*u_fogD,1.35)); f=clamp(f,0.,.96);
  if(kind>=18&&kind!=21&&kind!=26){ col*=1.-f; if(kind==24) alpha*=1.-f; } else col=mix(col,(kind==0&&v_aux.w>.99)?u_fogCol*.38:u_fogCol,f);
  o=vec4(col,alpha);
}`;
const VS_FS = `#version 300 es
precision highp float; out vec2 v_ndc; out vec2 v_uv;
void main(){ vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2)); v_uv=p; v_ndc=p*2.-1.; gl_Position=vec4(v_ndc,1.,1.); }`;
const FS_SKY = `#version 300 es
precision highp float;
in vec2 v_ndc; out vec4 o;
uniform mat4 u_ivp; uniform vec3 u_zen,u_hor,u_sunDir,u_moonDir; uniform float u_night,u_time,u_aur;
${GLH}
void main(){
  vec4 w=u_ivp*vec4(v_ndc,1.,1.); vec3 d=normalize(w.xyz/w.w); float y=d.y;
  vec3 sky=mix(u_hor,u_zen,pow(clamp(y,0.,1.),.52));
  sky=mix(sky,u_hor*.4,smoothstep(0.,-.3,y));
  float sd=max(dot(d,u_sunDir),0.);
  sky+=vec3(1.,.82,.55)*(pow(sd,1200.)*5.+pow(sd,22.)*.30+pow(sd,5.)*.07)*smoothstep(-.12,.06,u_sunDir.y);
  float md=dot(d,u_moonDir);
  sky+=(vec3(.85,.9,1.)*smoothstep(.99935,.9997,md)+vec3(.25,.35,.7)*pow(max(md,0.),70.)*.4)*u_night*step(-.05,y);
  vec3 sp=d*230.; vec3 ip=floor(sp); float r=h31(ip); vec3 fp=fract(sp)-.5;
  float st=smoothstep(.34,.0,length(fp))*step(.986,r)*pow((r-.986)/.014,1.5)*(.55+.45*sin(u_time*2.4+r*80.));
  sky+=vec3(.8,.9,1.)*st*u_night*smoothstep(-.02,.18,y)*1.8;
  vec3 gx=normalize(vec3(.35,.78,.52)); float band=exp(-pow(dot(d,gx)*4.2,2.));
  sky+=vec3(.35,.4,.75)*band*(.35+.65*fbm(d.xz*5.+d.y*3.))*u_night*.32*smoothstep(0.,.3,y);
  float au=fbm(vec2(d.x*3.+u_time*.04,d.z*3.))*smoothstep(.05,.45,y)*smoothstep(.95,.35,y);
  sky+=mix(vec3(.1,.9,.55),vec3(.5,.3,.95),clamp(y*1.6,0.,1.))*pow(au,2.2)*u_aur*u_night*1.1;
  float cl=fbm(d.xz/(d.y+.35)*1.6+u_time*.006); sky=mix(sky,sky*.8+u_hor*.35,smoothstep(.55,.85,cl)*smoothstep(.0,.25,y)*(1.-u_night*.6)*.35);
  o=vec4(sky,1.);
}`;
const VS_LINE = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_pos; layout(location=1) in vec4 a_col; layout(location=2) in vec2 a_tp; layout(location=3) in vec4 a_id;
uniform mat4 u_vp; uniform vec3 u_cam; uniform float u_time,u_fogD,u_hl,u_gain; uniform float u_rise[32];
out vec4 v_c;
void main(){
  vec3 p=a_pos; int did=int(a_id.x*255.+.5); p.y*=u_rise[did];
  float a=a_col.a;
  if(a_tp.y>0.) a*=.18+.82*pow(.5+.5*sin(a_tp.x*.32-u_time*a_tp.y),5.);
  else if(a_tp.y<-.5) a*=.55+.45*sin(length(p.xz)*.09+a_tp.y*.0-u_time*1.7);
  float d=distance(p,u_cam); a*=exp(-d*u_fogD*.55);
  if(abs(float(did)-u_hl)<.5) a*=1.8;
  v_c=vec4(a_col.rgb*a*u_gain,1.);
  gl_Position=u_vp*vec4(p,1.);
}`;
const FS_LINE = `#version 300 es
precision highp float; in vec4 v_c; out vec4 o; void main(){ o=v_c; }`;
const VS_PTS = `#version 300 es
precision highp float;
layout(location=0) in vec3 a_p0; layout(location=1) in vec3 a_p1; layout(location=2) in vec4 a_c; layout(location=3) in vec2 a_s;
uniform mat4 u_vp; uniform vec3 u_cam; uniform float u_m,u_amp,u_alpha,u_pxs,u_time,u_fogD,u_asm,u_scat;
out vec4 v_c;
vec3 hh3(float n){ return fract(sin(vec3(n*12.9898,n*78.233,n*39.425))*43758.5453)-.5; }
void main(){
  float m=clamp((u_m-a_s.y*.5)/.5,0.,1.); m=m*m*(3.-2.*m);
  float as=clamp(u_asm*1.5-a_s.y*.5,0.,1.); as=1.-pow(1.-as,3.);
  vec3 q0=a_p0+normalize(hh3(a_s.y*91.7+a_s.x)+vec3(.0,.15,.0))*u_scat*(1.-as)*(.4+1.6*fract(a_s.y*7.3));
  vec3 p=mix(q0,a_p1,m); vec3 dv=a_p1-q0;
  vec3 sw=normalize(cross(dv+vec3(.001),vec3(0.,1.,.0001)));
  p+=sw*sin(m*3.14159)*u_amp*(a_s.y-.5)*2.+vec3(0.,1.,0.)*sin(m*3.14159)*u_amp*.35*(fract(a_s.y*13.)-.5);
  vec4 cp=u_vp*vec4(p,1.); gl_Position=cp;
  float tw=.75+.25*sin(u_time*3.+a_s.y*60.);
  gl_PointSize=clamp(a_s.x*u_pxs/max(cp.w,.1),1.,72.);
  v_c=vec4(a_c.rgb*a_c.a*u_alpha*tw*exp(-distance(p,u_cam)*u_fogD*.4),1.);
}`;
const FS_PTS = `#version 300 es
precision highp float; in vec4 v_c; out vec4 o;
void main(){ float r=length(gl_PointCoord-.5)*2.; float a=clamp(1.-r,0.,1.); a*=a; o=vec4(v_c.rgb*a,1.); }`;
const FS_BRIGHT = `#version 300 es
precision highp float; in vec2 v_uv; out vec4 o; uniform sampler2D u_t; uniform float u_th;
void main(){ vec3 c=texture(u_t,v_uv).rgb; float l=max(c.r,max(c.g,c.b)); c*=smoothstep(u_th,u_th+.35,l); o=vec4(c,1.); }`;
const FS_BLUR = `#version 300 es
precision highp float; in vec2 v_uv; out vec4 o; uniform sampler2D u_t; uniform vec2 u_d;
void main(){ vec3 c=texture(u_t,v_uv).rgb*.227027; c+=(texture(u_t,v_uv+u_d*1.3846).rgb+texture(u_t,v_uv-u_d*1.3846).rgb)*.3162162; c+=(texture(u_t,v_uv+u_d*3.2308).rgb+texture(u_t,v_uv-u_d*3.2308).rgb)*.0702703; o=vec4(c,1.); }`;
const FS_COMP = `#version 300 es
precision highp float; in vec2 v_uv; out vec4 o;
uniform sampler2D u_scene,u_bloom; uniform float u_bi,u_time,u_vig,u_fade,u_exp,u_ca; uniform vec3 u_grade;
${GLH}
vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
void main(){
  vec2 d=v_uv-.5; float r2=dot(d,d);
  vec3 c; c.r=texture(u_scene,v_uv+d*r2*u_ca).r; c.g=texture(u_scene,v_uv).g; c.b=texture(u_scene,v_uv-d*r2*u_ca).b;
  c+=texture(u_bloom,v_uv).rgb*u_bi;
  c=aces(c*u_exp); c=mix(c,c*u_grade,.5);
  c*=1.-u_vig*smoothstep(.22,.95,length(d)*1.4);
  c+=(h21(gl_FragCoord.xy+fract(u_time)*91.7)-.5)/110.;
  o=vec4(c*u_fade,1.);
}`;

/* ===================================================== randare ===================================================== */
function Renderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const R = { gl, canvas, w: 1, h: 1, ms: 0, opaque: [], transA: [], transB: [], lines: [], pts: [], atlas: null, hasAtlas: 0, bloom: true, bi: .9, exp: 1.05, scr: { a: [0, 0, 1.8, 1], b: [0, 0, .05, .05], mix: 0 } };
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) + '\n' + src.split('\n').map((l, i) => (i + 1) + ': ' + l).join('\n').slice(0, 4000)); return s; };
  const prog = (vs, fs) => { const p = gl.createProgram(); gl.attachShader(p, compile(gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); return { p, L: {} }; };
  const SAMP = new Set(['u_atlas', 'u_t', 'u_scene', 'u_bloom']);
  const U = (P, n, v) => { let l = P.L[n]; if (l === undefined) l = P.L[n] = gl.getUniformLocation(P.p, n); if (l === null) return; if (typeof v === 'number') { if (SAMP.has(n)) gl.uniform1i(l, v); else gl.uniform1f(l, v); } else if (v.length === 16) gl.uniformMatrix4fv(l, false, v); else if (v.length === 3) gl.uniform3fv(l, v); else if (v.length === 4) gl.uniform4fv(l, v); else if (v.length === 2) gl.uniform2fv(l, v); else gl.uniform1fv(l, v); };
  const P = { scene: prog(VS_SCENE, FS_SCENE), sky: prog(VS_FS, FS_SKY), line: prog(VS_LINE, FS_LINE), pts: prog(VS_PTS, FS_PTS), bright: prog(VS_FS, FS_BRIGHT), blur: prog(VS_FS, FS_BLUR), comp: prog(VS_FS, FS_COMP) };
  const vaoEmpty = gl.createVertexArray();
  const attrs = (specs, stride) => { let off = 0; specs.forEach(([n, type, norm, bytes], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, type, norm, stride, off); off += bytes; }); };
  const mk = (kind, bytes, dynamic) => { // kind: 'm' (vârfuri), 'l' (linii), 'p' (particule)
    const vao = gl.createVertexArray(), vbo = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    if (kind === 'm') attrs([[3, gl.FLOAT, false, 12], [4, gl.BYTE, true, 4], [4, gl.UNSIGNED_BYTE, true, 4], [4, gl.UNSIGNED_BYTE, true, 4], [2, gl.FLOAT, false, 8]], 32);
    else if (kind === 'l') attrs([[3, gl.FLOAT, false, 12], [4, gl.UNSIGNED_BYTE, true, 4], [2, gl.FLOAT, false, 8], [4, gl.UNSIGNED_BYTE, true, 4]], 28);
    else attrs([[3, gl.FLOAT, false, 12], [3, gl.FLOAT, false, 12], [4, gl.UNSIGNED_BYTE, true, 4], [2, gl.FLOAT, false, 8]], 36);
    if (dynamic) gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.DYNAMIC_DRAW);
    gl.bindVertexArray(null); return { vao, vbo, n: 0, cap: dynamic ? bytes : 0, dyn: !!dynamic, stride: kind === 'm' ? 32 : kind === 'l' ? 28 : 36 };
  };
  R.mesh = (vb, dynamicCap) => { const m = mk('m', dynamicCap ? dynamicCap * 32 : 0, !!dynamicCap); if (vb) R.upload(m, vb); return m; };
  R.lineMesh = (lb, dynamicCap) => { const m = mk('l', dynamicCap ? dynamicCap * 28 : 0, !!dynamicCap); if (lb) R.upload(m, lb); return m; };
  R.ptsMesh = (pb, dynamicCap) => { const m = mk('p', dynamicCap ? dynamicCap * 36 : 0, !!dynamicCap); if (pb) R.upload(m, pb); return m; };
  R.upload = (m, b) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo); const bytes = b.n * m.stride;
    if (m.dyn) { const n = Math.min(b.n, m.cap / m.stride); gl.bufferSubData(gl.ARRAY_BUFFER, 0, b.u8, 0, n * m.stride); m.n = n; }
    else { gl.bufferData(gl.ARRAY_BUFFER, b.u8.subarray(0, bytes), gl.STATIC_DRAW); m.n = b.n; }
  };
  R.setAtlas = img => {
    if (R.atlas) gl.deleteTexture(R.atlas); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    R.atlas = t; R.hasAtlas = 1;
  };
  const tex = (w, h) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; };
  const fbTex = (w, h) => { const t = tex(w, h), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
  let T = null; // ținte de randare
  const freeT = () => { if (!T) return; for (const k of ['scene', 'ba', 'bb']) { gl.deleteTexture(T[k].t); gl.deleteFramebuffer(T[k].f); } if (T.depth) gl.deleteRenderbuffer(T.depth); if (T.msF) { gl.deleteFramebuffer(T.msF); gl.deleteRenderbuffer(T.msC); gl.deleteRenderbuffer(T.msD); } T = null; };
  R.resize = (w, h, ms) => {
    w = Math.max(2, w | 0); h = Math.max(2, h | 0); R.w = w; R.h = h; freeT(); T = {};
    T.scene = fbTex(w, h); T.depth = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, T.depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.depth);
    const bw = Math.max(2, w >> 2), bh = Math.max(2, h >> 2); T.ba = fbTex(bw, bh); T.bb = fbTex(bw, bh);
    R.ms = 0;
    if (ms) {
      const mx = Math.min(ms, gl.getParameter(gl.MAX_SAMPLES)); T.msF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, T.msF);
      T.msC = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, T.msC); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, mx, gl.RGBA8, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, T.msC);
      T.msD = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, T.msD); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, mx, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, T.msD);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) R.ms = mx; else { gl.deleteFramebuffer(T.msF); gl.deleteRenderbuffer(T.msC); gl.deleteRenderbuffer(T.msD); T.msF = null; }
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); canvas.width = w; canvas.height = h;
  };
  const drawList = (list, pass) => { for (const it of list) { if (it.hide || !it.mesh.n) continue; U(P.scene, 'u_model', it.model || IDM); gl.bindVertexArray(it.mesh.vao); gl.drawArrays(gl.TRIANGLES, 0, it.mesh.n); } };
  const IDM = mat.id();
  const fsq = () => { gl.bindVertexArray(vaoEmpty); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  R.render = F => {
    const { cam, env } = F; gl.viewport(0, 0, R.w, R.h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.msF && R.ms ? T.msF : T.scene.f);
    gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.disable(gl.DEPTH_TEST); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    // cer
    gl.useProgram(P.sky.p); U(P.sky, 'u_ivp', cam.ivpSky); U(P.sky, 'u_zen', env.zen); U(P.sky, 'u_hor', env.hor); U(P.sky, 'u_sunDir', env.sunDir); U(P.sky, 'u_moonDir', env.moonDir); U(P.sky, 'u_night', env.night); U(P.sky, 'u_time', F.time); U(P.sky, 'u_aur', env.aur); fsq();
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    // scenă
    const S = P.scene; gl.useProgram(S.p);
    U(S, 'u_vp', cam.vp); U(S, 'u_cam', cam.eye); U(S, 'u_lDir', env.lDir); U(S, 'u_lCol', env.lCol); U(S, 'u_skyCol', env.sky); U(S, 'u_gndCol', env.gnd); U(S, 'u_fogCol', env.fog); U(S, 'u_horCol', env.hor);
    U(S, 'u_fogD', env.fogD); U(S, 'u_night', env.night); U(S, 'u_time', F.time); U(S, 'u_hl', F.hl); U(S, 'u_ambI', env.ambI); U(S, 'u_hasAtlas', R.hasAtlas); U(S, 'u_rise', F.rise); U(S, 'u_flash', 0);
    U(S, 'u_scrA', R.scr.a); U(S, 'u_scrB', R.scr.b); U(S, 'u_scrMix', R.scr.mix);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, R.atlas || null); U(S, 'u_atlas', 0);
    drawList(R.opaque);
    gl.enable(gl.BLEND); gl.depthMask(false);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); drawList(R.transA);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE); drawList(R.transB);
    // linii neon și particule (aditiv)
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(P.line.p); U(P.line, 'u_vp', cam.vp); U(P.line, 'u_cam', cam.eye); U(P.line, 'u_time', F.time); U(P.line, 'u_fogD', env.fogD); U(P.line, 'u_hl', F.hl); U(P.line, 'u_rise', F.rise); U(P.line, 'u_gain', F.lineGain === undefined ? 1 : F.lineGain);
    for (const l of R.lines) { if (l.hide || !l.mesh.n) continue; gl.bindVertexArray(l.mesh.vao); gl.drawArrays(gl.LINES, 0, l.mesh.n); }
    gl.useProgram(P.pts.p); U(P.pts, 'u_vp', cam.vp); U(P.pts, 'u_cam', cam.eye); U(P.pts, 'u_time', F.time); U(P.pts, 'u_fogD', env.fogD); U(P.pts, 'u_pxs', R.h / (2 * Math.tan(cam.fov / 2)));
    for (const p of R.pts) { if (p.hide || !p.mesh.n) continue; U(P.pts, 'u_m', p.m || 0); U(P.pts, 'u_amp', p.amp || 0); U(P.pts, 'u_asm', p.asm === undefined ? 1 : p.asm); U(P.pts, 'u_scat', p.scat || 0); U(P.pts, 'u_alpha', p.alpha === undefined ? 1 : p.alpha); gl.bindVertexArray(p.mesh.vao); gl.drawArrays(gl.POINTS, 0, p.mesh.n); }
    gl.disable(gl.BLEND); gl.depthMask(true); gl.disable(gl.DEPTH_TEST);
    // rezolvare MSAA
    if (T.msF && R.ms) { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.msF); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.scene.f); gl.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); }
    // strălucire (bloom)
    const bl = R.bloom && F.bloom !== false;
    if (bl) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, T.ba.f); gl.viewport(0, 0, T.ba.w, T.ba.h); gl.useProgram(P.bright.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.scene.t); U(P.bright, 'u_t', 0); U(P.bright, 'u_th', env.bth === undefined ? .55 : env.bth); fsq();
      for (let i = 0; i < 2; i++) {
        const k = i ? 2.2 : 1;
        gl.bindFramebuffer(gl.FRAMEBUFFER, T.bb.f); gl.useProgram(P.blur.p); gl.bindTexture(gl.TEXTURE_2D, T.ba.t); U(P.blur, 'u_t', 0); U(P.blur, 'u_d', [k / T.ba.w, 0]); fsq();
        gl.bindFramebuffer(gl.FRAMEBUFFER, T.ba.f); gl.bindTexture(gl.TEXTURE_2D, T.bb.t); U(P.blur, 'u_d', [0, k / T.ba.h]); fsq();
      }
    }
    // compunere pe ecran
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.w, R.h); gl.useProgram(P.comp.p);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T.scene.t); U(P.comp, 'u_scene', 0);
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T.ba.t); U(P.comp, 'u_bloom', 1);
    U(P.comp, 'u_bi', bl ? R.bi * (F.bloomK === undefined ? 1 : F.bloomK) : 0); U(P.comp, 'u_time', F.time); U(P.comp, 'u_vig', F.vig === undefined ? .55 : F.vig); U(P.comp, 'u_fade', F.fade === undefined ? 1 : F.fade); U(P.comp, 'u_exp', R.exp * (F.exposure || 1)); U(P.comp, 'u_ca', R.ms || R.w < 700 ? .004 : .01); U(P.comp, 'u_grade', env.grade || [1, 1, 1]);
    fsq(); gl.activeTexture(gl.TEXTURE0);
  };
  R.free = it => { const m = it && it.mesh; if (!m) return; for (const l of [R.opaque, R.transA, R.transB, R.lines]) { const i = l.indexOf(it); if (i >= 0) l.splice(i, 1); } try { gl.deleteBuffer(m.vbo); gl.deleteVertexArray(m.vao); } catch { } m.n = 0; };
  R.dispose = () => { try { freeT(); const e = gl.getExtension('WEBGL_lose_context'); if (e) e.loseContext(); } catch { } };
  return R;
}
