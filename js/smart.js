// Dua jam pintar: "bulat" (Fajar) dan "persegi" (Malam). Satuan: 1 = 1 mm, muka jam menghadap +z.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import * as T from './textures.js';
import { M, metal, paint, glassMat, lathe, cylZ, add, extrude, roundRect, strapPath, mirrorPath, stripGeometry, buildStraps, buildAnalog, disposeTree } from './watch.js';

export const SMART_SHAPES = { bulat: 'Round', persegi: 'Square' };
export const SMART_CASES = {
  alami:     { name: 'Natural titanium',  color: 0xd9d5cd, rough: 0.2 },
  perak:     { name: 'Polished titanium', color: 0xc9ccd1, rough: 0.16 },
  grafit:    { name: 'Graphite',          color: 0x3a3c40, rough: 0.24 },
  champagne: { name: 'Champagne gold',    color: 0xe8c890, rough: 0.16 },
  mawar:     { name: 'Rose gold',         color: 0xf3d2c0, rough: 0.15 },
};
export const SMART_STRAPS = { sport: 'Sport', kulit: 'Leather', anyaman: 'Steel mesh', rantai: 'Steel links' };
export const SPORT_COLORS = {
  pasir:  { name: 'Sand',       color: 0xe9dfcd, hole: 0x8d8069 },
  arang:  { name: 'Dark gray',  color: 0x35383e, hole: 0x121316 },
  laut:   { name: 'Navy',       color: 0x26406b, hole: 0x0e1a30 },
  lumut:  { name: 'Moss',       color: 0x5d6b4c, hole: 0x2a3122 },
  bata:   { name: 'Terracotta', color: 0xb9623f, hole: 0x5c2c1a },
  mawar:  { name: 'Blush',      color: 0xe3b9ae, hole: 0x8f665c },
};
export const LEATHER_COLORS = ['kulit-cokelat', 'kulit-hitam', 'kulit-hijau'];
export const SMART_SIZES = { bulat: { kecil: 40, besar: 44 }, persegi: { kecil: 42, besar: 46 } };
// dua jam pintar di koleksi
export const SMART_PRESETS = {
  bulat:   { shape: 'bulat',   size: 'besar', case: 'alami', face: 'fajar',  accent: 'amber', strap: 'sport', sport: 'pasir', leather: 'kulit-cokelat' },
  persegi: { shape: 'persegi', size: 'besar', case: 'perak', face: 'tumpuk', accent: 'emas',  strap: 'sport', sport: 'arang', leather: 'kulit-hitam' },
};

/** Model untuk satu entri koleksi: analog bila ada presetnya, selain itu jam pintar. */
export const buildFor = (w, preset) => (preset ? buildAnalog(preset) : buildSmart(SMART_PRESETS[w.model]));

const SPEC = {
  bulat:   { strapW: 21, y0: 20.2, sensor: 10.5 },
  persegi: { strapW: 25, y0: 22.6, sensor: 11.5 },
};

// pelat membulat dengan tepi halus (normal diratakan agar sisi lengkung tidak bersegi)
function slab(shape, depth, bevel, curve = 40) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, curveSegments: curve, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 8 });
  return toCreasedNormals(g, 0.7);
}
// uv 0..1 untuk bentuk bebas
function faceGeo(shape, w, h) {
  const g = new THREE.ShapeGeometry(shape, 40), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}
const disc = r => { const s = new THREE.Shape(); s.absarc(0, 0, r, 0, Math.PI * 2, false); return s; };

export function buildSmart(cfg) {
  const c = { ...SPEC[cfg.shape], metal: SMART_CASES[cfg.case].color, rough: SMART_CASES[cfg.case].rough };
  const round = cfg.shape === 'bulat', size = SMART_SIZES[cfg.shape][cfg.size];
  const root = new THREE.Group(), watch = new THREE.Group(); root.add(watch);
  const group = () => { const g = new THREE.Group(); watch.add(g); return g; };
  const body = metal(c.metal, c.rough), soft = metal(c.metal, c.rough + 0.22), bright = metal(c.metal, 0.05);
  const black = M('smart:black', () => new THREE.MeshPhysicalMaterial({ color: 0x050607, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 }));
  const outline = inset => (round ? disc(21.4 - inset) : roundRect(39 - inset * 2, 46 - inset * 2, 13 - inset));

  /* ---- case ---- */
  const caseG = group();
  if (round) {
    add(caseG, lathe([[0, -4.4], [14, -4.4], [18.4, -4.1], [20.6, -3.0], [21.7, -1.2], [21.9, 0.6], [21.6, 2.0], [20.9, 3.0], [19.9, 3.5], [19.3, 3.5], [19.1, 2.4], [0, 2.4]], 200), body);
    add(caseG, new THREE.TorusGeometry(19.95, 0.28, 12, 200), bright, 0, 0, 3.45);
    // dua tombol pil di sisi kanan; yang atas bertanda emas
    for (const sy of [1, -1]) {
      const b = new THREE.Group(); b.rotation.z = sy * 0.52; caseG.add(b);
      add(b, new RoundedBoxGeometry(2.4, 7.2, 2.6, 5, 1.1), soft, 21.9, 0, -0.1);
      if (sy > 0) add(b, new RoundedBoxGeometry(0.3, 4.6, 0.8, 3, 0.14), metal(0xd9a55c, 0.15), 23.05, 0, -0.1);
    }
  } else {
    add(caseG, slab(outline(0), 2.6, 2.5), body, 0, 0, -1.7);
    // mahkota putar bergerigi dengan cincin emas, dan satu tombol rata
    const cr = new THREE.Group(); cr.position.set(19.3, 7.6, -0.3); caseG.add(cr);
    add(cr, new THREE.CylinderGeometry(3.0, 3.0, 2.6, 48).rotateZ(Math.PI / 2), soft, 0.9, 0, 0);
    const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(2.1, 0.22, 0.3), body, 48), m = new THREE.Matrix4();
    for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; m.makeRotationX(a).setPosition(0.9, Math.cos(a) * 3.05, Math.sin(a) * 3.05); teeth.setMatrixAt(i, m); }
    cr.add(teeth);
    add(cr, new THREE.TorusGeometry(2.0, 0.2, 10, 48).rotateY(Math.PI / 2), metal(0xd9a55c, 0.15), 2.2, 0, 0);
    add(caseG, new RoundedBoxGeometry(1.4, 10, 2.5, 5, 0.65), soft, 19.3, -7.2, -0.3);
  }
  // dudukan tali menyatu dengan case
  for (const sy of [1, -1]) add(caseG, new RoundedBoxGeometry(c.strapW + 1, 7, 4.8, 5, 2), soft, 0, sy * (c.y0 - 1.2), -1.7);

  /* ---- layar dan kaca ---- */
  const screenG = group();
  const face = T.createFace(round, cfg.face, cfg.accent);
  add(screenG, slab(outline(2.1), 1.1, 0.35), black, 0, 0, 2.6);
  const sw = round ? 35.4 : 32.6, sh = round ? 35.4 : 39.6;
  add(screenG, faceGeo(round ? disc(sw / 2) : roundRect(sw, sh, 9.6), sw, sh), new THREE.MeshBasicMaterial({ map: face.texture, toneMapped: false }), 0, 0, 4.1);
  const glassG = group();
  // saat terpasang kacanya nyaris tak terlihat supaya hitam layar tetap hitam; saat terurai ia menebal
  const glass = glassMat().clone(); glass.opacity = 0.03;
  add(glassG, slab(outline(1.9), 0.3, 0.3), glass, 0, 0, 4.5);

  /* ---- papan chip ---- */
  const boardG = group();
  const pcb = new THREE.MeshPhysicalMaterial({ map: T.pcbTexture(), roughness: 0.45, clearcoat: 0.6 });
  add(boardG, extrude(outline(5), 0.8, 0.1, 40), pcb, 0, 0, 0.2);
  const chip = (x, y, w, h) => { add(boardG, new RoundedBoxGeometry(w, h, 1.1, 3, 0.2), paint(0x0d0e10, 0.35), x, y, 1.5); };
  chip(-4, 5, 10, 10); chip(7, 7, 5, 6); chip(7, -2, 4, 5); chip(-8, -6, 5, 4);
  add(boardG, cylZ(1.1, 0.2, 24), metal(0xd9b46c, 0.22), -7.4, 8.4, 2.1);
  add(boardG, cylZ(3.6, 1.6, 48), metal(0xbfc3c7, 0.22), 3.5, -10, 1.6);       // motor getar

  /* ---- baterai ---- */
  const batG = group();
  const cell = round ? disc(13.5) : roundRect(25, 29, 4);
  add(batG, slab(cell, 2.4, 0.4), M('smart:cell', () => new THREE.MeshPhysicalMaterial({ color: 0xa9aeb4, metalness: 0.7, roughness: 0.42 })), 0, 0, -3.0);
  add(batG, faceGeo(roundRect(17, 8.5, 1), 17, 8.5), new THREE.MeshStandardMaterial({ map: T.cellTexture(round ? '455 mAh' : '402 mAh'), roughness: 0.7 }), 0, 0, -0.15);

  /* ---- sensor di punggung ---- */
  const backG = group();
  add(backG, slab(outline(3.2), 0.4, 0.35), soft, 0, 0, -4.7);
  add(backG, lathe([[0, -6.5], [c.sensor * 0.6, -6.35], [c.sensor * 0.9, -5.8], [c.sensor, -5.0]], 120), black);
  add(backG, new THREE.TorusGeometry(c.sensor, 0.35, 10, 120), bright, 0, 0, -5.1);
  const glow = (hex, x, y) => add(backG, cylZ(1.25, 0.3, 32), M('led:' + hex, () => new THREE.MeshBasicMaterial({ color: hex })), x, y, -6.4);
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 0.5; glow(i ? 0x35e07a : 0xff4a3d, Math.cos(a) * 4.6, Math.sin(a) * 4.6); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + 1.55; add(backG, cylZ(1.6, 0.3, 32), paint(0x23262b, 0.25), Math.cos(a) * 4.6, Math.sin(a) * 4.6, -6.35); }

  /* ---- tali ---- */
  const strapG = group();
  if (cfg.strap === 'sport') {
    const sc = SPORT_COLORS[cfg.sport];
    const rubber = M('smart:strap:' + sc.color, () => new THREE.MeshPhysicalMaterial({ color: sc.color, roughness: 0.62, sheen: 0.5, sheenRoughness: 0.5, side: THREE.DoubleSide }));
    const path = strapPath(c.y0, -1.9, 5, 20, 2.35, 64), low = mirrorPath(path);
    for (const p of [path, low]) strapG.add(new THREE.Mesh(stripGeometry(p, c.strapW, c.strapW * 0.84, 3.3), rubber));
    // lubang pengait di tali bawah
    const holes = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 20), paint(sc.hole, 0.8), 7), hm = new THREE.Matrix4();
    for (let i = 0; i < 7; i++) {
      const o = low[26 + i * 5];
      hm.makeBasis(new THREE.Vector3(1, 0, 0), o.n, new THREE.Vector3(1, 0, 0).cross(o.n)).setPosition(o.p.clone().addScaledVector(o.n, 1.64));
      holes.setMatrixAt(i, hm);
    }
    strapG.add(holes);
  } else buildStraps(strapG, cfg.strap === 'kulit' ? cfg.leather : cfg.strap, body, soft, { width: c.strapW, y0: c.y0 + (cfg.strap === 'rantai' ? 2.4 : 0), z0: -1.9, pins: false });

  const parts = [
    { obj: glassG, dz: 26, label: 'Sapphire crystal', sub: round ? 'Curved at the edge' : 'Flat, scratch-resistant' },
    { obj: screenG, dz: 15, label: 'AMOLED display', sub: round ? '1.43 in · always on' : '1.92 in · always on' },
    { obj: caseG, dz: 0, label: 'Titanium case', sub: round ? '44 mm · two buttons' : '39 × 46 mm · digital crown' },
    { obj: boardG, dz: -14, label: 'Logic board', sub: 'Processor, GPS, haptics' },
    { obj: batG, dz: -21, label: 'Rechargeable battery', sub: round ? '455 mAh · ± 5 days' : '402 mAh · ± 2 days' },
    { obj: backG, dz: -30, label: 'Sensor', sub: 'Heart rate, oxygen, skin temperature' },
  ];
  parts.forEach(p => { p.base = p.obj.position.z; });
  function setExplode(e) { parts.forEach(p => { p.obj.position.z = p.base + p.dz * e; }); strapG.visible = e < 0.02; glass.opacity = 0.03 + 0.17 * Math.min(1, e); }
  function update(now, d) { face.draw(d); }
  return { root, watch, parts, setExplode, update, config: { ...cfg, size }, kind: 'digital', dispose: () => { face.texture.dispose(); disposeTree(root); } };
}
