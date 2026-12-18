// Model jam 3D yang dibangun dari kode. Satuan: 1 = 1 mm. Muka jam menghadap +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as T from './textures.js';

export const CASES = {
  baja:      { name: 'Baja',           color: 0xdde0e3, rough: 0.13 },
  champagne: { name: 'Emas champagne', color: 0xe8c890, rough: 0.15 },
  mawar:     { name: 'Emas mawar',     color: 0xeab59e, rough: 0.15 },
  hitam:     { name: 'Hitam DLC',      color: 0x2a2b2e, rough: 0.30 },
};
export const BEZELS = { polos: 'Polos', bertingkat: 'Bertingkat', selam: 'Selam' };
export const HAND_STYLES = { pedang: 'Pedang', daun: 'Daun', batang: 'Batang' };
export const HAND_COLORS = {
  perak: { name: 'Perak',      color: 0xeceef1, rough: 0.10, metal: 1 },
  emas:  { name: 'Emas',       color: 0xe4bf7e, rough: 0.14, metal: 1 },
  biru:  { name: 'Biru bakar', color: 0x22409a, rough: 0.22, metal: 0.85 },
};
export const MOVEMENTS = { auto: 'Otomatis', quartz: 'Kuarsa', solar: 'Surya' };

/* ---------------- material ---------------- */
const mats = new Map();
const M = (key, make) => { if (!mats.has(key)) mats.set(key, make()); return mats.get(key); };
const metal = (hex, rough = 0.15, extra = {}) => M(`metal:${hex}:${rough}:${JSON.stringify(extra)}`, () =>
  new THREE.MeshPhysicalMaterial({ color: hex, metalness: 1, roughness: rough, side: THREE.DoubleSide, ...extra }));
const caseMat = k => metal(CASES[k].color, CASES[k].rough);
const caseBrushed = k => metal(CASES[k].color, Math.min(0.6, CASES[k].rough + 0.2));
const glassMat = () => M('glass', () => new THREE.MeshPhysicalMaterial({
  color: 0xeef4ff, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.16,
  clearcoat: 1, clearcoatRoughness: 0, envMapIntensity: 1.8, depthWrite: false, side: THREE.DoubleSide,
  iridescence: 0.35, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 420],
}));
const lumeMat = () => M('lume', () => new THREE.MeshStandardMaterial({ color: 0xeef2e2, roughness: 0.5, emissive: 0x2a3a20, emissiveIntensity: 0.5 }));
const paint = (hex, rough = 0.4) => M(`paint:${hex}:${rough}`, () => new THREE.MeshStandardMaterial({ color: hex, roughness: rough, metalness: 0.2, side: THREE.DoubleSide }));
const goldPart = () => metal(0xd9b46c, 0.22);
const jewelMat = () => M('jewel', () => new THREE.MeshPhysicalMaterial({ color: 0xb3122c, roughness: 0.05, metalness: 0, clearcoat: 1, transmission: 0, sheen: 0 }));

/* ---------------- geometri bantu ---------------- */
function lathe(pts, seg = 160) {
  const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg);
  g.rotateX(Math.PI / 2);
  return g;
}
function cylZ(r, h, seg = 64, r2 = r) {
  const g = new THREE.CylinderGeometry(r, r2, h, seg);
  g.rotateX(Math.PI / 2);
  return g;
}
function add(parent, geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}
function extrude(shape, depth, bevel = 0, curve = 24) {
  return new THREE.ExtrudeGeometry(shape, {
    depth, curveSegments: curve, bevelEnabled: bevel > 0,
    bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3,
  });
}
function roundRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function roundRectPath(w, h, r) {
  const p = new THREE.Path();
  const x = -w / 2, y = -h / 2;
  p.moveTo(x + r, y);
  p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r);
  p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r);
  p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y);
  return p;
}
function gearShape(r, teeth, toothH = 0.3, hole = 0.35, spokes = 4) {
  const s = new THREE.Shape();
  const n = teeth * 4;
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = (i % 4 < 2) ? r : r - toothH;
    const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
    i ? s.lineTo(x, y) : s.moveTo(x, y);
  }
  const h = new THREE.Path(); h.absarc(0, 0, hole, 0, Math.PI * 2, true); s.holes.push(h);
  if (spokes && r > 2.2) {
    const ro = r * 0.74, ri = r * 0.34, span = (Math.PI * 2) / spokes, gap = 0.32;
    for (let k = 0; k < spokes; k++) {
      const a0 = k * span + gap / 2, a1 = (k + 1) * span - gap / 2;
      const p = new THREE.Path();
      p.moveTo(Math.cos(a0) * ri, Math.sin(a0) * ri);
      p.lineTo(Math.cos(a0) * ro, Math.sin(a0) * ro);
      p.absarc(0, 0, ro, a0, a1, false);
      p.lineTo(Math.cos(a1) * ri, Math.sin(a1) * ri);
      p.absarc(0, 0, ri, a1, a0, true);
      s.holes.push(p);
    }
  }
  return s;
}
function gear(parent, r, teeth, x, y, z, depth = 0.4, mat = goldPart()) {
  const m = add(parent, extrude(gearShape(r, teeth), depth, 0, 6), mat, x, y, z);
  add(parent, cylZ(Math.max(0.35, r * 0.12), depth + 0.3, 16), jewelMat(), x, y, z + depth / 2);
  return m;
}

/* ---------------- jarum ---------------- */
function handShape(style, L, w, tail = 2.2) {
  const s = new THREE.Shape();
  if (style === 'daun') {
    s.moveTo(0, -tail);
    s.bezierCurveTo(w * 0.9, L * 0.15, w * 0.75, L * 0.7, 0, L);
    s.bezierCurveTo(-w * 0.75, L * 0.7, -w * 0.9, L * 0.15, 0, -tail);
  } else if (style === 'batang') {
    s.moveTo(-w / 2, -tail);
    s.lineTo(-w / 2, L - w / 2);
    s.absarc(0, L - w / 2, w / 2, Math.PI, 0, true);
    s.lineTo(w / 2, -tail);
    s.lineTo(-w / 2, -tail);
  } else { // pedang
    s.moveTo(-w / 2, -tail);
    s.lineTo(-w / 2, L * 0.78);
    s.lineTo(0, L);
    s.lineTo(w / 2, L * 0.78);
    s.lineTo(w / 2, -tail);
    s.lineTo(-w / 2, -tail);
  }
  return s;
}
function lumeShape(style, L, w) {
  const s = new THREE.Shape();
  const k = 0.42;
  if (style === 'daun') {
    s.moveTo(0, L * 0.18);
    s.bezierCurveTo(w * k, L * 0.35, w * k * 0.8, L * 0.7, 0, L * 0.88);
    s.bezierCurveTo(-w * k * 0.8, L * 0.7, -w * k, L * 0.35, 0, L * 0.18);
  } else if (style === 'batang') {
    s.moveTo(-w * 0.22, L * 0.2); s.lineTo(-w * 0.22, L * 0.86); s.lineTo(w * 0.22, L * 0.86); s.lineTo(w * 0.22, L * 0.2); s.lineTo(-w * 0.22, L * 0.2);
  } else {
    s.moveTo(-w * 0.24, L * 0.18); s.lineTo(-w * 0.24, L * 0.76); s.lineTo(0, L * 0.93); s.lineTo(w * 0.24, L * 0.76); s.lineTo(w * 0.24, L * 0.18); s.lineTo(-w * 0.24, L * 0.18);
  }
  return s;
}

/* ---------------- tali ---------------- */
// Jalur tali: lurus dari lug lalu melengkung ke belakang seperti melingkari pergelangan.
function strapPath(y0, z0, straight, radius, angle, n = 48) {
  const pts = [];
  const total = straight + radius * angle;
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * total;
    let y, z, ty, tz;
    if (s <= straight) { y = y0 + s; z = z0; ty = 1; tz = 0; }
    else {
      const th = (s - straight) / radius;
      y = y0 + straight + radius * Math.sin(th);
      z = z0 - radius + radius * Math.cos(th);
      ty = Math.cos(th); tz = -Math.sin(th);
    }
    pts.push({ p: new THREE.Vector3(0, y, z), t: new THREE.Vector3(0, ty, tz), n: new THREE.Vector3(0, -tz, ty), s, f: s / total });
  }
  return pts;
}
function mirrorPath(pts) {
  return pts.map(o => ({ ...o, p: new THREE.Vector3(0, -o.p.y, o.p.z), t: new THREE.Vector3(0, -o.t.y, o.t.z), n: new THREE.Vector3(0, -o.n.y, o.n.z) }));
}
function stripGeometry(pts, w0, w1, th, uvScale = 40) {
  const pos = [], uv = [], idx = [];
  const X = new THREE.Vector3(1, 0, 0);
  const corner = (o, sx, sn) => {
    const w = w0 + (w1 - w0) * o.f;
    return o.p.clone().addScaledVector(X, sx * w / 2).addScaledVector(o.n, sn * th / 2);
  };
  const faces = [[[-1, 1], [1, 1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]], [[1, 1], [1, -1]]];
  for (const [a, b] of faces) {
    const base = pos.length / 3;
    pts.forEach(o => {
      const va = corner(o, a[0], a[1]), vb = corner(o, b[0], b[1]);
      pos.push(va.x, va.y, va.z, vb.x, vb.y, vb.z);
      uv.push(0, o.s / uvScale, 1, o.s / uvScale);
    });
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = base + i * 2;
      idx.push(p0, p0 + 1, p0 + 2, p0 + 1, p0 + 3, p0 + 2);
    }
  }
  // tutup ujung
  for (const o of [pts[0], pts[pts.length - 1]]) {
    const base = pos.length / 3;
    for (const [sx, sn] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const v = corner(o, sx, sn); pos.push(v.x, v.y, v.z); uv.push(0, 0); }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}
function strapMaterial(key) {
  const s = T.STRAPS[key];
  if (s.kind === 'leather') {
    const t = T.leatherTextures(key);
    return M('strap:' + key, () => new THREE.MeshPhysicalMaterial({ map: t.map, bumpMap: t.bump, bumpScale: 0.6, roughness: 0.62, sheen: 0.4, sheenColor: 0x7a5a40, side: THREE.DoubleSide }));
  }
  if (s.kind === 'rubber') {
    const t = T.rubberTextures();
    return M('strap:rubber', () => new THREE.MeshPhysicalMaterial({ color: s.base, bumpMap: t.bump, bumpScale: 1.2, roughness: 0.7, clearcoat: 0.15, side: THREE.DoubleSide }));
  }
  if (s.kind === 'mesh') {
    const t = T.meshTexture();
    return M('strap:mesh', () => new THREE.MeshPhysicalMaterial({ color: 0xd8dbde, metalness: 1, roughness: 0.32, bumpMap: t, bumpScale: 1.5, side: THREE.DoubleSide }));
  }
  return null;
}
function buildStraps(group, key, caseKey, { width = 20, y0 = 21.6, z0 = -1.6, thick = 3.2 } = {}) {
  const s = T.STRAPS[key];
  const top = strapPath(y0, z0, 6, 20, 2.35);
  const paths = [top, mirrorPath(top)];
  if (s.kind === 'bracelet') {
    const center = new THREE.InstancedMesh(new RoundedBoxGeometry(width * 0.3, 4.4, 2.3, 3, 1.0), caseMat(caseKey), 120);
    const side = new THREE.InstancedMesh(new RoundedBoxGeometry(width * 0.33, 6.0, 2.4, 3, 0.9), caseBrushed(caseKey), 240);
    let ci = 0, si = 0;
    const mtx = new THREE.Matrix4(), X = new THREE.Vector3(1, 0, 0);
    paths.forEach((path, k) => {
      const total = path[path.length - 1].s;
      for (let s = 2.6; s < total; s += 6.2) {
        let j = path.findIndex(o => o.s >= s); if (j < 1) j = 1;
        const a = path[j - 1], b = path[j], f = (s - a.s) / (b.s - a.s || 1);
        const p = a.p.clone().lerp(b.p, f), t = a.t.clone().lerp(b.t, f).normalize(), n = a.n.clone().lerp(b.n, f).normalize();
        const w = width * (1 - 0.14 * (s / total));
        const xAxis = k === 0 ? X : X.clone().negate();
        mtx.makeBasis(xAxis, t, n);
        const sc = w / width;
        for (const off of [0]) { const m = mtx.clone().scale(new THREE.Vector3(sc, 1, 1)).setPosition(p.clone().addScaledVector(X, off)); center.setMatrixAt(ci++, m); }
        for (const off of [-1, 1]) {
          const m = mtx.clone().scale(new THREE.Vector3(sc, 1, 1)).setPosition(p.clone().addScaledVector(X, off * w * 0.335));
          side.setMatrixAt(si++, m);
        }
      }
    });
    center.count = ci; side.count = si;
    group.add(center, side);
  } else {
    const mat = strapMaterial(key);
    const t = s.kind === 'mesh' ? 1.6 : thick;
    for (const path of paths) group.add(new THREE.Mesh(stripGeometry(path, width, width * 0.86, t), mat));
  }
  // pen pegas
  for (const sy of [1, -1]) add(group, new THREE.CylinderGeometry(0.5, 0.5, width + 3, 12).rotateZ(Math.PI / 2), caseMat(caseKey), 0, sy * (y0 + 0.6), z0 + 0.2);
}

/* ---------------- lug ---------------- */
function lugGeometry() {
  const s = new THREE.Shape();
  // profil samping: x = arah y dunia, y = arah z dunia
  s.moveTo(14, 2.4);
  s.lineTo(18.5, 2.6);
  s.quadraticCurveTo(23.2, 2.2, 24.4, 0.2);
  s.quadraticCurveTo(25.2, -1.6, 24.0, -3.0);
  s.lineTo(21.5, -3.6);
  s.quadraticCurveTo(18, -4.0, 14, -4.6);
  s.lineTo(14, 2.4);
  const g = extrude(s, 2.6, 0.35, 16);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(1, 0, 0)));
  return g;
}

/* ================================================================== */
/* JAM ANALOG                                                         */
/* ================================================================== */
export function buildAnalog(cfg) {
  const c = {
    movement: 'auto', case: 'baja', bezel: 'polos', dial: 'ivory', hands: 'pedang', handColor: 'perak',
    strap: 'kulit-cokelat', size: 40, date: true, back: 'kaca', ...cfg,
  };
  const root = new THREE.Group();
  const watch = new THREE.Group();
  watch.scale.setScalar(c.size / 40);
  root.add(watch);

  const cm = caseMat(c.case), cb = caseBrushed(c.case);
  const dial = T.DIALS[c.dial];
  const label = c.movement === 'auto' ? 'OTOMATIS' : c.movement === 'quartz' ? 'KUARSA' : 'SURYA';

  /* ---- case ---- */
  const caseG = new THREE.Group(); watch.add(caseG);
  add(caseG, lathe([[0, -4.9], [14.5, -4.9], [16.9, -4.8], [18.7, -4.2], [19.9, -3.1], [20.6, -1.6], [20.8, 0.2], [20.6, 1.8], [20.1, 2.9], [19.4, 3.45], [17.9, 3.45], [17.1, 3.1], [16.9, 1.6]]), cm);
  // garis poles tipis di sisi case: kontras antara permukaan sikat dan poles
  add(caseG, new THREE.TorusGeometry(20.78, 0.32, 12, 160), metal(CASES[c.case].color, 0.05), 0, 0, 0.2);
  add(caseG, new THREE.TorusGeometry(19.45, 0.12, 8, 160), metal(CASES[c.case].color, 0.05), 0, 0, 3.42);
  const lug = lugGeometry();
  // lug atas: geometri membentang x 0..2,6; lug bawah diputar 180° sehingga membentang x0-2,6..x0
  for (const x of [10.3, -12.9]) add(caseG, lug, cb, x, 0, 0);
  for (const x of [12.9, -10.3]) add(caseG, lug, cb, x, 0, 0).rotation.z = Math.PI;
  // mahkota
  const crownG = new THREE.Group(); caseG.add(crownG);
  const crownGeo = extrude(gearShape(2.9, 30, 0.22, 0.01, 0), 3.0, 0.25, 4); crownGeo.rotateY(Math.PI / 2);
  add(crownG, crownGeo, cm, 21.9, 0, 0);
  add(crownG, new THREE.CylinderGeometry(1.4, 1.4, 1.8, 24).rotateZ(Math.PI / 2), cb, 21.3, 0, 0);
  add(crownG, new THREE.CylinderGeometry(2.7, 2.7, 0.3, 48).rotateZ(Math.PI / 2), cm, 25.2, 0, 0);
  // ujung mahkota diberi logo cincin timbul
  add(crownG, new THREE.TorusGeometry(1.7, 0.16, 8, 48).rotateY(Math.PI / 2), metal(CASES[c.case].color, 0.05), 25.38, 0, 0);
  add(crownG, new THREE.CylinderGeometry(1.4, 1.6, 0.9, 32).rotateZ(Math.PI / 2), cb, 20.6, 0, 0);

  /* ---- bezel ---- */
  const bezelG = new THREE.Group(); watch.add(bezelG);
  if (c.bezel === 'bertingkat') {
    add(bezelG, lathe([[16.7, 3.5], [16.8, 4.95], [17.45, 5.0], [17.5, 5.35], [18.4, 5.4], [18.5, 5.7], [19.5, 5.75], [19.95, 5.35], [20.15, 4.4], [20.0, 3.4]]), cm);
  } else if (c.bezel === 'selam') {
    add(bezelG, lathe([[16.6, 3.5], [16.7, 4.9], [16.95, 5.02]]), cm);
    add(bezelG, lathe([[19.25, 5.02], [19.6, 5.55], [20.3, 5.35], [20.7, 4.5], [20.55, 3.4]], 180), cm);
    const insert = new THREE.Mesh(new THREE.RingGeometry(16.9, 19.3, 160, 1), new THREE.MeshPhysicalMaterial({ map: T.diveInsertTexture(), roughness: 0.18, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 }));
    insert.position.z = 5.03; bezelG.add(insert);
    // gerigi tepi bezel
    const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.9, 1.6), cb, 120);
    const mm = new THREE.Matrix4();
    for (let i = 0; i < 120; i++) { const a = (i / 120) * Math.PI * 2; mm.makeRotationZ(-a).setPosition(Math.sin(a) * 20.55, Math.cos(a) * 20.55, 4.4); teeth.setMatrixAt(i, mm); }
    bezelG.add(teeth);
  } else {
    add(bezelG, lathe([[16.7, 3.5], [16.85, 4.9], [17.6, 5.45], [18.8, 5.55], [19.7, 5.15], [20.1, 4.35], [20.0, 3.4]]), cm);
  }

  /* ---- kaca ---- */
  const crystalG = new THREE.Group(); watch.add(crystalG);
  const R = 80, th = Math.asin(17 / R);
  const dome = new THREE.SphereGeometry(R, 96, 12, 0, Math.PI * 2, 0, th); dome.rotateX(Math.PI / 2);
  dome.translate(0, 0, 5.0 - R * Math.cos(th));
  crystalG.add(new THREE.Mesh(dome, glassMat()));
  add(crystalG, cylZ(17, 0.6, 96), glassMat(), 0, 0, 4.7);

  /* ---- dial ---- */
  const dialG = new THREE.Group(); watch.add(dialG);
  const sun = dial.finish === 'sunburst';
  add(dialG, new THREE.CircleGeometry(16.6, 160), new THREE.MeshPhysicalMaterial({
    map: T.dialTexture(c.dial, { label, date: c.date }), roughness: sun ? 0.3 : 0.55, metalness: sun ? 0.35 : 0, clearcoat: 0.25, clearcoatRoughness: 0.4,
  }), 0, 0, 2.0);
  add(dialG, lathe([[16.55, 2.0], [17.0, 3.3]], 160), paint(new THREE.Color(dial.edge).getHex(), 0.5));
  {
    const tickGeo = new THREE.BoxGeometry(0.16, 0.55, 0.05);
    const tickM = paint(new THREE.Color(dial.ink || '#2a2620').getHex(), 0.5);
    const ticks = new THREE.InstancedMesh(tickGeo, tickM, 60);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      // rehaut miring ±71°: tiap garis direbahkan menempel di permukaannya
      e.set(1.24, 0, -a, 'ZXY'); q.setFromEuler(e);
      const r = 16.8, nz = 0.04;
      m4.compose(new THREE.Vector3(Math.sin(a) * (r - nz), Math.cos(a) * (r - nz), 2.7 + nz), q, new THREE.Vector3(1, i % 5 ? 1 : 1.7, 1));
      ticks.setMatrixAt(i, m4);
    }
    dialG.add(ticks);
  }
  const handM = metal(HAND_COLORS[c.handColor].color, HAND_COLORS[c.handColor].rough, { metalness: HAND_COLORS[c.handColor].metal });
  const idxM = c.handColor === 'biru' ? cm : handM;
  const idxGeo = new RoundedBoxGeometry(0.95, 3.1, 0.45, 2, 0.15);
  const lumeGeo = new THREE.BoxGeometry(0.42, 2.3, 0.06);
  for (let i = 0; i < 12; i++) {
    if (c.date && i === 3) continue;
    const a = (i / 12) * Math.PI * 2;
    const offs = i === 0 ? [-0.8, 0.8] : [0];
    for (const o of offs) {
      const g = new THREE.Group();
      add(g, idxGeo, idxM, o, 0, 0);
      add(g, lumeGeo, lumeMat(), o, 0, 0.25);
      g.position.set(Math.sin(a) * 12.7, Math.cos(a) * 12.7, 2.25);
      g.rotation.z = -a;
      dialG.add(g);
    }
  }
  // logo Kala timbul: cincin dan huruf K yang juga berupa dua jarum
  {
    const lg = new THREE.Group(); lg.position.set(0, 7.9, 2.05); lg.scale.setScalar(0.055); dialG.add(lg);
    const lm = idxM;
    add(lg, new THREE.TorusGeometry(52, 2.6, 8, 64), lm, 0, 0, 2);
    const bar = (x1, y1, x2, y2) => {
      const L = Math.hypot(x2 - x1, y2 - y1);
      const b = add(lg, new RoundedBoxGeometry(5, L + 4.5, 5, 1, 2), lm, (x1 + x2) / 2 - 60, -((y1 + y2) / 2 - 60), 2.5);
      b.rotation.z = -Math.atan2(x2 - x1, -(y2 - y1));
    };
    bar(47, 35, 47, 85); bar(49, 63, 77, 37); bar(58, 55, 78, 85);
  }
  let dateMesh = null;
  if (c.date) {
    const dg = new THREE.Group(); dg.position.set(11.6, 0, 2.02); dialG.add(dg);
    dateMesh = add(dg, new THREE.PlaneGeometry(3.6, 2.8), new THREE.MeshStandardMaterial({ map: T.dateTexture(new Date().getDate()), roughness: 0.6 }));
    const fm = idxM;
    add(dg, new THREE.BoxGeometry(4.1, 0.3, 0.35), fm, 0, 1.55, 0.15);
    add(dg, new THREE.BoxGeometry(4.1, 0.3, 0.35), fm, 0, -1.55, 0.15);
    add(dg, new THREE.BoxGeometry(0.3, 3.4, 0.35), fm, 2.0, 0, 0.15);
    add(dg, new THREE.BoxGeometry(0.3, 3.4, 0.35), fm, -2.0, 0, 0.15);
  }

  /* ---- jarum ---- */
  const handsG = new THREE.Group(); watch.add(handsG);
  const mkHand = (L, w, z, tail) => {
    const g = new THREE.Group(); g.position.z = z;
    add(g, extrude(handShape(c.hands, L, w, tail), 0.2, 0.05, 20), handM);
    add(g, extrude(lumeShape(c.hands, L, w), 0.05, 0, 20), lumeMat(), 0, 0, 0.26);
    handsG.add(g);
    return g;
  };
  const hourH = mkHand(9.4, 2.0, 2.55, 2.0);
  const minH = mkHand(14.0, 1.55, 2.95, 2.4);
  const secH = new THREE.Group(); secH.position.z = 3.35; handsG.add(secH);
  const secM = paint(new THREE.Color(dial.accent).getHex(), 0.35);
  add(secH, new THREE.BoxGeometry(0.32, 20, 0.12), secM, 0, 5.5, 0);
  add(secH, cylZ(0.95, 0.14, 24), secM, 0, -3.4, 0);
  add(secH, cylZ(0.55, 0.16, 16), lumeMat(), 0, 12.3, 0.05);
  add(handsG, cylZ(0.9, 1.4, 32), handM, 0, 0, 3.0);
  add(handsG, cylZ(0.55, 0.3, 24), secM, 0, 0, 3.6);

  /* ---- sel surya ---- */
  let solarG = null;
  if (c.movement === 'solar') {
    solarG = new THREE.Group(); watch.add(solarG);
    add(solarG, new THREE.CircleGeometry(16.3, 96), new THREE.MeshPhysicalMaterial({ map: T.solarTexture(), roughness: 0.25, metalness: 0.4, clearcoat: 1 }), 0, 0, 1.55);
    solarG.children[0].visible = false; // tersembunyi di bawah dial sampai dibedah
  }

  /* ---- mesin ---- */
  const movementG = new THREE.Group(); watch.add(movementG);
  let balanceG = null, rotorG = null, batteryG = null, quartzG = null;
  if (c.movement === 'auto') {
    const plateMat = M('plate', () => new THREE.MeshPhysicalMaterial({ map: T.perlageTexture(), metalness: 0.85, roughness: 0.35, side: THREE.DoubleSide }));
    add(movementG, cylZ(15.8, 1.2, 96), plateMat, 0, 0, -1.2);
    // roda gigi di antara pelat dan jembatan
    gear(movementG, 5.4, 60, -5.2, 4.2, -2.4, 0.9);
    gear(movementG, 3.2, 40, 2.6, 6.8, -2.3);
    gear(movementG, 2.4, 30, 6.2, 2.4, -2.3);
    gear(movementG, 2.0, 24, 2.2, -1.0, -2.25);
    gear(movementG, 1.7, 20, 5.2, -3.6, -2.25);
    // jembatan bergaris
    const bridgeMat = M('bridge', () => new THREE.MeshPhysicalMaterial({ map: T.stripesTexture(), metalness: 0.9, roughness: 0.28, side: THREE.DoubleSide }));
    const b1 = new THREE.Shape(); b1.moveTo(-15, 3); b1.absarc(0, 0, 15.3, Math.PI * 0.85, Math.PI * 1.55, false); b1.lineTo(-1, -6); b1.lineTo(-2.5, 2); b1.lineTo(-15, 3);
    add(movementG, extrude(b1, 0.9, 0.15, 24), bridgeMat, 0, 0, -3.6);
    const b2 = new THREE.Shape(); b2.moveTo(-3, 3.5); b2.lineTo(10, 10.6); b2.absarc(0, 0, 15.3, Math.PI * 0.23, Math.PI * 0.58, false); b2.lineTo(-3, 3.5);
    add(movementG, extrude(b2, 0.9, 0.15, 24), bridgeMat, 0, 0, -3.6);
    // roda balans
    balanceG = new THREE.Group(); balanceG.position.set(7.0, -7.4, -3.2); movementG.add(balanceG);
    const wheel = new THREE.Group(); balanceG.add(wheel); balanceG.userData.wheel = wheel;
    add(wheel, new THREE.TorusGeometry(3.4, 0.32, 12, 64), goldPart());
    for (let k = 0; k < 3; k++) { const sp = add(wheel, new THREE.BoxGeometry(0.3, 6.6, 0.25), goldPart()); sp.rotation.z = (k / 3) * Math.PI; }
    for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2; add(wheel, cylZ(0.28, 0.5, 8), goldPart(), Math.cos(a) * 3.4, Math.sin(a) * 3.4, 0); }
    const spiral = []; for (let k = 0; k <= 160; k++) { const a = k / 160 * Math.PI * 8, r = 0.5 + k / 160 * 1.9; spiral.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, -0.35)); }
    add(wheel, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(spiral), 320, 0.045, 4, false), metal(0x9aa6b8, 0.3));
    const cock = new THREE.Shape(); cock.moveTo(-1.1, 0); cock.lineTo(-2.4, 6.5); cock.lineTo(2.4, 6.5); cock.lineTo(1.1, 0); cock.absarc(0, 0, 1.1, 0, Math.PI, true);
    const cockM = add(balanceG, extrude(cock, 0.7, 0.12), bridgeMat, 0, 0, -1.2); cockM.rotation.z = Math.PI * 0.82;
    add(balanceG, cylZ(0.55, 0.9, 16), jewelMat(), 0, 0, -1.0);
    // batu permata dan sekrup biru
    for (const [x, y] of [[-5.2, 4.2], [2.6, 6.8], [6.2, 2.4], [-9, -2], [-4, -8], [8.5, 8]]) add(movementG, cylZ(0.5, 0.4, 16), jewelMat(), x, y, -3.75);
    const screwM = metal(0x2a46a8, 0.25, { metalness: 0.85 });
    for (const [x, y] of [[-12, 1], [-6, -11], [4, 12], [12.5, 4], [-1.6, -5]]) {
      add(movementG, cylZ(0.75, 0.4, 20), screwM, x, y, -3.85);
      add(movementG, new THREE.BoxGeometry(1.3, 0.22, 0.2), metal(0x111111, 0.6), x, y, -4.06);
    }
    // rotor
    rotorG = new THREE.Group(); rotorG.position.z = -4.7; movementG.add(rotorG);
    const rs = new THREE.Shape(); rs.absarc(0, 0, 15.0, 0, Math.PI, false); rs.lineTo(-2.4, 0); rs.absarc(0, 0, 2.4, Math.PI, 0, true); rs.lineTo(15, 0);
    const rotorMat = M('rotor', () => new THREE.MeshPhysicalMaterial({ map: T.stripesTexture(true), metalness: 1, roughness: 0.22, side: THREE.DoubleSide }));
    add(rotorG, extrude(rs, 0.55, 0.12, 48), rotorMat, 0, 0, -0.3);
    const rim = new THREE.TorusGeometry(14.4, 0.55, 10, 64, Math.PI); add(rotorG, rim, goldPart(), 0, 0, -0.4);
    add(rotorG, cylZ(2.2, 0.9, 32), metal(0xcfd3d6, 0.2), 0, 0, 0);
    add(rotorG, cylZ(0.7, 1.0, 16), jewelMat(), 0, 0, -0.1);
  } else {
    // modul kuarsa / surya
    add(movementG, cylZ(15.6, 1.0, 96), paint(0x1f2124, 0.6), 0, 0, -1.2);
    const pcbS = new THREE.Shape(); pcbS.absarc(0, 0, 14.6, -0.3, Math.PI * 1.05, false); pcbS.lineTo(-3, -2); pcbS.lineTo(5, -4); pcbS.lineTo(14, -4.4);
    add(movementG, extrude(pcbS, 0.5, 0.05), new THREE.MeshPhysicalMaterial({ map: T.pcbTexture(), roughness: 0.45, clearcoat: 0.6 }), 0, 0, -2.3);
    add(movementG, new RoundedBoxGeometry(3.0, 3.0, 0.6, 2, 0.1), paint(0x101010, 0.5), -2.2, 7.0, -2.6);
    add(movementG, new RoundedBoxGeometry(1.6, 1.0, 0.5, 2, 0.1), paint(0x101010, 0.5), 3.4, 9.2, -2.55);
    // kristal kuarsa
    quartzG = new THREE.Group(); quartzG.position.set(-8.4, 3.8, -2.9); movementG.add(quartzG);
    add(quartzG, new THREE.CylinderGeometry(0.95, 0.95, 5.0, 24), metal(0xd7dadd, 0.15));
    add(quartzG, new THREE.SphereGeometry(0.95, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), metal(0xd7dadd, 0.15), 0, 2.5, 0);
    // kumparan motor
    const coil = new THREE.Group(); coil.position.set(-4.5, -7.8, -2.9); coil.rotation.z = Math.PI / 2; movementG.add(coil);
    add(coil, new THREE.CylinderGeometry(1.7, 1.7, 7.2, 32), metal(0xc27a46, 0.35));
    add(coil, new THREE.CylinderGeometry(1.9, 1.9, 0.5, 24), paint(0x161616), 0, 3.8, 0);
    add(coil, new THREE.CylinderGeometry(1.9, 1.9, 0.5, 24), paint(0x161616), 0, -3.8, 0);
    gear(movementG, 2.2, 26, 2.8, 4.0, -2.4, 0.4, metal(0xc9a86a, 0.25));
    gear(movementG, 1.4, 18, 5.6, 6.2, -2.4, 0.4, metal(0xc9a86a, 0.25));
    // baterai
    batteryG = new THREE.Group(); batteryG.position.set(5.6, -4.2, -3.6); movementG.add(batteryG);
    const batM = [metal(0xd3d6d9, 0.2), metal(0xd3d6d9, 0.2), new THREE.MeshPhysicalMaterial({ map: T.batteryTexture(c.movement === 'solar' ? 'CTL920' : 'SR621SW'), metalness: 0.9, roughness: 0.25 })];
    add(batteryG, cylZ(5.8, 2.1, 64), batM);
    add(batteryG, new THREE.BoxGeometry(12.5, 1.2, 0.3), metal(0xc9a86a, 0.3), 0, 0, -1.2).rotation.z = 0.5;
  }

  /* ---- tutup belakang ---- */
  const backG = new THREE.Group(); watch.add(backG);
  if (c.back === 'kaca' && c.movement === 'auto') {
    add(backG, lathe([[12.2, -6.5], [16.0, -6.4], [17.6, -5.9], [18.2, -4.9]]), cb);
    const win = new THREE.CircleGeometry(12.3, 96); win.rotateY(Math.PI);
    add(backG, win, glassMat(), 0, 0, -6.35);
    add(backG, lathe([[12.0, -6.6], [12.4, -6.2], [12.6, -5.4]]), cm);
  } else {
    add(backG, lathe([[16.4, -6.4], [17.6, -5.9], [18.2, -4.9]]), cb);
    const disk = new THREE.CircleGeometry(16.5, 128); disk.rotateY(Math.PI);
    const tx = T.casebackTexture();
    add(backG, disk, M('caseback:' + c.case, () => new THREE.MeshPhysicalMaterial({ color: CASES[c.case].color, metalness: 1, roughness: 0.32, bumpMap: tx, bumpScale: 2.5, roughnessMap: tx })), 0, 0, -6.4);
  }

  /* ---- tali ---- */
  const strapG = new THREE.Group(); watch.add(strapG);
  buildStraps(strapG, c.strap, c.case);

  /* ---- bagian untuk dibedah ---- */
  const parts = [
    { obj: crystalG, dz: 24, label: 'Kaca safir', sub: 'Kubah, lapisan anti-pantul' },
    { obj: bezelG, dz: 18, label: 'Bezel', sub: BEZELS[c.bezel] },
    { obj: handsG, dz: 12, label: 'Jarum', sub: `${HAND_STYLES[c.hands]} · ${HAND_COLORS[c.handColor].name}` },
    { obj: dialG, dz: 6, label: 'Dial', sub: dial.name },
  ];
  if (solarG) parts.push({ obj: solarG, dz: 2.5, label: 'Sel surya', sub: 'Mengubah cahaya jadi listrik' });
  parts.push({ obj: caseG, dz: 0, label: 'Case', sub: `${CASES[c.case].name} · ${c.size} mm` });
  if (c.movement === 'auto') {
    parts.push({ obj: movementG, dz: -16, label: 'Mesin otomatis', sub: '28 batu · 28.800 getaran/jam' });
    parts.push({ obj: balanceG, dz: -3, label: 'Roda balans', sub: 'Berayun 4 kali per detik', anchorOnly: false });
    parts.push({ obj: rotorG, dz: -9, label: 'Rotor', sub: 'Berayun mengikuti gerak tangan' });
  } else {
    parts.push({ obj: movementG, dz: -16, label: c.movement === 'solar' ? 'Modul surya' : 'Modul kuarsa', sub: 'Sirkuit, motor langkah, roda gigi' });
    parts.push({ obj: quartzG, dz: -2, label: 'Kristal kuarsa', sub: '32.768 getaran per detik' });
    parts.push({ obj: batteryG, dz: -6, label: c.movement === 'solar' ? 'Baterai isi ulang' : 'Baterai', sub: c.movement === 'solar' ? 'CTL920 · diisi cahaya' : 'SR621SW · ± 3 tahun' });
  }
  parts.push({ obj: backG, dz: -34, label: 'Tutup belakang', sub: c.back === 'kaca' && c.movement === 'auto' ? 'Safir, mesin terlihat' : 'Baja berukir' });
  parts.forEach(p => { p.base = p.obj.position.z; });

  let explode = 0;
  function setExplode(e) {
    explode = e;
    parts.forEach(p => { p.obj.position.z = p.base + p.dz * e; });
    strapG.visible = e < 0.02;
    if (solarG) solarG.children[0].visible = e > 0.02;
  }

  let lastDay = new Date().getDate();
  function update(now, d) {
    const h = d.getHours(), m = d.getMinutes(), s = d.getSeconds(), ms = d.getMilliseconds();
    let sec;
    if (c.movement === 'auto') sec = s + Math.floor(ms / 125) / 8;
    else { const k = Math.min(1, ms / 70); sec = s - 1 + (1 - Math.pow(1 - k, 3)); }
    secH.rotation.z = -sec / 60 * Math.PI * 2;
    minH.rotation.z = -(m + s / 60) / 60 * Math.PI * 2;
    hourH.rotation.z = -((h % 12) + m / 60) / 12 * Math.PI * 2;
    if (balanceG) balanceG.userData.wheel.rotation.z = Math.sin(now / 1000 * Math.PI * 2 * 2.5) * 2.2;
    if (rotorG) rotorG.rotation.z = Math.sin(now / 1000 * 0.6) * 1.4 + explode * now / 1500;
    if (dateMesh && d.getDate() !== lastDay) { lastDay = d.getDate(); dateMesh.material.map = T.dateTexture(lastDay); }
  }

  return { root, watch, parts, setExplode, update, config: c, kind: 'analog', dispose: () => disposeTree(root) };
}

/* ================================================================== */
/* JAM DIGITAL                                                        */
/* ================================================================== */
export function buildDigital(cfg = {}) {
  const c = { case: 'baja', ...cfg };
  const root = new THREE.Group();
  const watch = new THREE.Group(); root.add(watch);
  const resin = M('resin', () => new THREE.MeshPhysicalMaterial({ color: 0x1b1d20, roughness: 0.55, clearcoat: 0.35, clearcoatRoughness: 0.5 }));
  const steel = caseBrushed(c.case), polished = caseMat(c.case);

  // cangkang resin dengan lug menyatu
  const shellG = new THREE.Group(); watch.add(shellG);
  add(shellG, new RoundedBoxGeometry(38, 40, 10, 6, 5), resin, 0, 0, -1);
  for (const sy of [1, -1]) add(shellG, new RoundedBoxGeometry(24, 8, 7, 4, 2.5), resin, 0, sy * 20.5, -2.2);
  for (const sx of [1, -1]) for (const sy of [1, -1]) {
    add(shellG, new RoundedBoxGeometry(3, 6, 6, 3, 1.2), resin, sx * 19.4, sy * 9, -1);
    add(shellG, new THREE.CylinderGeometry(1.35, 1.35, 2.6, 24).rotateZ(Math.PI / 2), polished, sx * 21.0, sy * 9, -0.4);
  }

  // pelat depan baja
  const frameG = new THREE.Group(); watch.add(frameG);
  const fs = roundRect(34, 36, 6); fs.holes.push(roundRectPath(27, 19.5, 2.6));
  const fg = extrude(fs, 0.9, 0.3, 16); fg.translate(0, 1.2, 0);
  add(frameG, fg, steel, 0, 0, 3.9);
  const labels = T.overlayTexture('digital-labels', 1020, 1080, (ctx, w, h, { SERIF, SANS, spacedText }) => {
    const sx = w / 34, sy = h / 36;
    ctx.fillStyle = '#d8a25c'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `500 34px ${SANS}`;
    ctx.textAlign = 'left'; ctx.fillText('LIGHT', 2.4 * sx, 2.0 * sy); ctx.fillText('MODE', 2.4 * sx, 34 * sy);
    ctx.textAlign = 'right'; ctx.fillText('START', 31.6 * sx, 2.0 * sy); ctx.fillText('RESET', 31.6 * sx, 34 * sy);
    ctx.textAlign = 'center'; ctx.fillStyle = '#1c1a17';
    // logo cincin-K tercetak di atas layar
    ctx.save(); ctx.translate(w / 2, 4.5 * sy); ctx.scale(1.55, 1.55); ctx.translate(-60, -60);
    ctx.strokeStyle = '#1c1a17'; ctx.fillStyle = '#1c1a17'; ctx.lineCap = 'round';
    ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(60, 60, 52, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4.6; ctx.beginPath(); ctx.moveTo(47, 35); ctx.lineTo(47, 85); ctx.moveTo(49, 63); ctx.lineTo(77, 37); ctx.moveTo(58, 55); ctx.lineTo(78, 85); ctx.stroke();
    ctx.beginPath(); ctx.arc(49, 63, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.font = `500 30px ${SANS}`; ctx.fillStyle = '#3a3a3a'; spacedText(ctx, 'MALAM · 100 M · ALARM CHRONO', w / 2, 33.6 * sy, 6);
  });
  const lab = add(frameG, new THREE.PlaneGeometry(34, 36), new THREE.MeshStandardMaterial({ map: labels, transparent: true, depthWrite: false, roughness: 0.5 }), 0, 1.2, 5.13);
  lab.renderOrder = 2;

  // layar
  const lcdG = new THREE.Group(); watch.add(lcdG);
  const lcd = T.createLCD({ bg: '#05080a', on: '#62f0de', off: 'rgba(98,240,222,0.07)', lit: '#0c3a37' });
  add(lcdG, new THREE.PlaneGeometry(27, 19.5), new THREE.MeshStandardMaterial({ map: lcd.texture, emissiveMap: lcd.texture, emissive: 0xffffff, emissiveIntensity: 0.9, roughness: 0.35 }), 0, 1.2, 4.3);
  const lf = roundRect(29.5, 22, 2.8); lf.holes.push(roundRectPath(27, 19.5, 2.6));
  add(lcdG, extrude(lf, 0.6, 0), paint(0x0b0c0d, 0.6), 0, 1.2, 3.95);

  const glassG = new THREE.Group(); watch.add(glassG);
  add(glassG, new THREE.PlaneGeometry(27.4, 19.9), glassMat(), 0, 1.2, 4.9);

  // PCB, baterai, tutup
  const pcbG = new THREE.Group(); watch.add(pcbG);
  add(pcbG, new RoundedBoxGeometry(30, 32, 1.2, 2, 0.3), new THREE.MeshPhysicalMaterial({ map: T.pcbTexture(), roughness: 0.45, clearcoat: 0.6 }), 0, 0, 1.0);
  add(pcbG, new RoundedBoxGeometry(6, 6, 0.9, 2, 0.15), paint(0x0e0e0e, 0.5), -5, 6, 1.9);
  add(pcbG, new RoundedBoxGeometry(3, 2, 0.6, 2, 0.1), paint(0x0e0e0e, 0.5), 6, 8, 1.8);
  add(pcbG, new THREE.CylinderGeometry(0.9, 0.9, 5, 20).rotateZ(Math.PI / 2), metal(0xd7dadd, 0.15), 6, -9, 2.0);
  add(pcbG, cylZ(5.5, 0.4, 48), metal(0xc9a86a, 0.25), -6, -7, 1.8);
  const batG = new THREE.Group(); batG.position.z = -2.4; watch.add(batG);
  add(batG, cylZ(10, 1.6, 64), [metal(0xd3d6d9, 0.2), metal(0xd3d6d9, 0.2), new THREE.MeshPhysicalMaterial({ map: T.batteryTexture('CR2025'), metalness: 0.9, roughness: 0.25 })]);
  const backG = new THREE.Group(); watch.add(backG);
  const backM = M('dback', () => new THREE.MeshPhysicalMaterial({ color: 0xcfd2d6, metalness: 1, roughness: 0.3, bumpMap: T.casebackTexture('KALA ATELIER · MALAM · 100 M · BAJA · '), bumpScale: 2 }));
  add(backG, new RoundedBoxGeometry(32, 34, 1, 4, 0.45), backM, 0, 0, -6.2);
  for (const sx of [1, -1]) for (const sy of [1, -1]) add(backG, cylZ(0.9, 0.5, 16), polished, sx * 13, sy * 14, -6.8);

  const strapG = new THREE.Group(); watch.add(strapG);
  buildStraps(strapG, 'karet', c.case, { width: 22, y0: 24, z0: -2.6, thick: 3.4 });

  const parts = [
    { obj: glassG, dz: 22, label: 'Kaca mineral', sub: 'Pelindung layar' },
    { obj: frameG, dz: 16, label: 'Pelat depan', sub: 'Baja disikat' },
    { obj: lcdG, dz: 10, label: 'Layar LCD', sub: 'Segmen negatif, lampu latar' },
    { obj: pcbG, dz: 3, label: 'Papan sirkuit', sub: 'Kristal kuarsa dan chip' },
    { obj: batG, dz: -2, label: 'Baterai', sub: 'CR2025 · ± 3 tahun' },
    { obj: shellG, dz: -14, label: 'Cangkang resin', sub: 'Tahan benturan' },
    { obj: backG, dz: -24, label: 'Tutup belakang', sub: 'Baja, 4 sekrup' },
  ];
  parts.forEach(p => { p.base = p.obj.position.z; });
  function setExplode(e) { parts.forEach(p => { p.obj.position.z = p.base + p.dz * e; }); strapG.visible = e < 0.02; }
  function update(now, d) { lcd.draw(d, { lit: !!root.userData.lit }); }
  return { root, watch, parts, setExplode, update, config: c, kind: 'digital', dispose: () => disposeTree(root) };
}

function disposeTree(obj) {
  obj.traverse(o => { if (o.geometry) o.geometry.dispose(); });
}
