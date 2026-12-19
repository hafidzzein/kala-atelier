// Ruang galeri: lima ruang dari Blender (tools/ruang.py) yang cahayanya sudah dipanggang
// ke tekstur, jadi GPU cukup menempel gambar tanpa menghitung lampu.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const U = 100;        // 1 satuan Blender = 100 satuan web
export const ROOM = 12;      // panjang satu ruang
export const ROOMS = 5;
export const WATCH_AT = 7.4; // letak jam di dalam ruang
const DOOR_TRAVEL = [1.02, 1.28, 0.95, 0.9];
const IVORY = 0xe8e0d1;

const smooth = t => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
const root = new THREE.Group();
root.scale.setScalar(U);
const rooms = Array.from({ length: ROOMS }, () => ({ group: new THREE.Group(), doors: [], ready: null }));

const bitmaps = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: 'none', premultiplyAlpha: 'none', colorSpaceConversion: 'none' });
const loadTexture = url => new Promise((res, rej) => bitmaps.load(url, img => {
  const t = new THREE.Texture(img);
  t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true;
  res(t);
}, undefined, rej));

export async function loadRooms(scene, renderer) {
  const gltf = await new GLTFLoader().loadAsync('assets/ruang/ruang.glb');
  gltf.scene.updateMatrixWorld(true);
  const meshes = [];
  gltf.scene.traverse(o => { if (o.isMesh) meshes.push(o); });
  for (const o of meshes) {
    const [, i, part] = o.name.match(/^r(\d)_(\w+)/);
    const r = rooms[i];
    if (part === 'moon') o.material = new THREE.MeshBasicMaterial({ color: IVORY, toneMapped: false });
    else {
      r.mat ??= new THREE.MeshBasicMaterial({ toneMapped: false, map: new THREE.Texture() });
      o.material = r.mat;
      if (part.startsWith('door')) r.doors.push({ o, x0: o.position.x, side: part === 'doorL' ? -1 : 1 });
    }
    r.group.add(o);
  }
  rooms.forEach(r => { r.group.visible = false; root.add(r.group); });
  // bintang di ruang Malam
  const pos = [];
  for (let k = 0; k < 110; k++) {
    const x = (Math.random() * 2 - 1) * 4, y = -0.6 + Math.random() * 3.4;
    if (Math.hypot(x, y - 0.25) > 1.5) pos.push(x, y, -(4 * ROOM + 11.55));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  rooms[4].group.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff0d2, size: 1.9, sizeAttenuation: true, toneMapped: false, transparent: true, opacity: 0.85 })));
  scene.add(root);
  const aniso = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  return i => rooms[i].ready ??= loadTexture(`assets/ruang/ruang${i}.webp`).then(t => {
    t.anisotropy = aniso;
    renderer.initTexture(t);
    rooms[i].mat.map = t;
    rooms[i].loaded = true;
  });
}

/** Atur ruang mana yang digambar dan seberapa terbuka pintunya untuk posisi kamera p. */
export function updateRooms(p) {
  const here = Math.min(ROOMS - 1, Math.max(0, Math.floor(p / ROOM)));
  rooms.forEach((r, i) => {
    const open = doorOpen(i - 1, p) > 0;
    r.group.visible = !!r.loaded && (i === here || (i === here + 1 && open));
    const k = rooms[i + 1] && !rooms[i + 1].loaded ? 0 : doorOpen(i, p);
    r.doors.forEach(d => { d.o.position.x = d.x0 + d.side * k * (DOOR_TRAVEL[i] ?? 1); });
  });
}
// pintu mulai terbelah ketika jamnya naik, dan sudah lebar sebelum kamera sampai
export function doorOpen(i, p) {
  if (i < 0) return 1;
  const a = i * ROOM + (i === 0 ? 3.2 : WATCH_AT - 2.1);
  return smooth((p - a) / 4);
}
export { smooth };

/** Satu ruang saja, untuk latar halaman jam: kembalikan adegan, kamera, dan pengatur lampunya. */
export async function loadBackdrop(i, renderer) {
  const scene = new THREE.Scene();
  const ready = await loadRooms(scene, renderer);
  await ready(i);
  rooms.forEach((r, k) => { r.group.visible = k === i; });
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 8, 3000);
  const mats = new Set();
  rooms[i].group.traverse(o => { if (o.material) mats.add(o.material); });
  const base = [...mats].map(m => [m, m.color.clone(), !m.map && m.isMeshBasicMaterial]); // tanpa tekstur = bulan
  const fit = () => { camera.fov = innerWidth < innerHeight ? 50 : 40; camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); };
  fit(); addEventListener('resize', fit);
  return { scene, camera, light: (k, moon = k) => base.forEach(([m, c, isMoon]) => m.color.copy(c).multiplyScalar(isMoon ? moon : k)) };
}

/**
 * Dua ruang halaman Build yours: bengkel kenari untuk jam analog, studio gelap untuk jam pintar.
 * show(jenis) meredupkan lampu, menukar ruang, lalu menyalakannya lagi.
 */
export async function loadWorkshop(renderer, first) {
  const KINDS = ['analog', 'pintar'];
  const scene = new THREE.Scene(), holder = new THREE.Group();
  holder.scale.setScalar(U); scene.add(holder);
  const gltf = await new GLTFLoader().loadAsync('assets/ruang/rakit.glb');
  gltf.scene.updateMatrixWorld(true);
  const list = {};
  KINDS.forEach((kind, k) => {
    const mesh = gltf.scene.getObjectByName(`r${5 + k}_static`);
    mesh.position.z += (5 + k) * ROOM;     // keduanya berdiri di tempat yang sama
    mesh.material = new THREE.MeshBasicMaterial({ toneMapped: false });
    mesh.visible = false;
    holder.add(mesh);
    let ready = null;
    list[kind] = { mesh, load: () => ready ??= loadTexture(`assets/ruang/ruang${5 + k}.webp`).then(t => {
      t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      renderer.initTexture(t); mesh.material.map = t; mesh.material.needsUpdate = true;
    }) };
  });
  await list[first].load();
  list[first].mesh.visible = true;
  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 8, 3000);
  let now = first, want = first, glow = 1;
  return {
    scene, camera,
    preload: () => KINDS.forEach(k => list[k].load().catch(() => {})),
    async show(kind) { want = kind; try { await list[kind].load(); } catch { /* ruang lama tetap dipakai */ want = now; } },
    /** Geser pusat ruang ke titik (x, y) di layar, lalu majukan lampu. */
    step(dt, x, y, instant) {
      const W = innerWidth, H = innerHeight;
      camera.fov = W < H ? 52 : 40; camera.aspect = W / H;
      camera.setViewOffset(W, H, W / 2 - x, H / 2 - y, W, H);
      const ready = want === now || list[want].mesh.material.map;
      const goal = want === now || !ready ? 1 : 0;
      glow = instant ? goal : glow + (goal - glow) * (1 - Math.exp(-dt * (goal ? 5 : 11)));
      if (want !== now && ready && glow < 0.04) { list[now].mesh.visible = false; list[want].mesh.visible = true; now = want; }
      list[now].mesh.material.color.setScalar(glow);
    },
  };
}
