// Kala Atelier: panggung 3D, koreografi scroll, bedah mesin, dan konfigurator.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildAnalog, buildDigital, CASES, BEZELS, HAND_STYLES, HAND_COLORS, MOVEMENTS } from './watch.js';
import { DIALS, STRAPS } from './textures.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rupiah = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
const pad = n => String(n).padStart(2, '0');

const loaderBar = $('#loaderBar'), loaderText = $('#loaderText');
const progress = (p, t) => { loaderBar.style.width = p + '%'; if (t) loaderText.textContent = t; };
const nextFrame = () => new Promise(r => { requestAnimationFrame(() => r()); setTimeout(r, 60); });
document.body.classList.add('loading');

/* ------------------------------------------------------------------ */
/* Renderer                                                            */
/* ------------------------------------------------------------------ */
const canvas = $('#stage');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  progress(100, 'Browser ini tidak mendukung WebGL');
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight, false);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
scene.environmentIntensity = 1.0;

const camera = new THREE.PerspectiveCamera(24, innerWidth / innerHeight, 20, 2000);
camera.position.set(0, 0, 300);
const key = new THREE.DirectionalLight(0xfff1dc, 1.5); key.position.set(80, 120, 160); scene.add(key);
const rim = new THREE.DirectionalLight(0xffffff, 0.7); rim.position.set(-120, 40, -80); scene.add(rim);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a62, 0.35));

function resize() {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
const worldPerPx = () => (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / innerHeight;

/* ------------------------------------------------------------------ */
/* Model                                                               */
/* ------------------------------------------------------------------ */
await Promise.race([
  Promise.all([
    document.fonts.load('600 100px "Cormorant Garamond"'),
    document.fonts.load('400 50px Jost'),
    document.fonts.load('500 50px Jost'),
  ]),
  new Promise(r => setTimeout(r, 3000)),
]);
progress(20, 'Memoles case');
await nextFrame();

const PRESETS = {
  auto:   { movement: 'auto',   case: 'baja',      bezel: 'bertingkat', dial: 'ivory', hands: 'pedang', handColor: 'biru',  strap: 'kulit-cokelat', size: 40, date: true,  back: 'kaca' },
  quartz: { movement: 'quartz', case: 'champagne', bezel: 'polos',      dial: 'hijau', hands: 'daun',   handColor: 'emas',  strap: 'kulit-cokelat', size: 38, date: false, back: 'tutup' },
  solar:  { movement: 'solar',  case: 'baja',      bezel: 'selam',      dial: 'biru',  hands: 'batang', handColor: 'perak', strap: 'rantai',        size: 42, date: true,  back: 'tutup' },
};

const models = {};
function wrap(keyName, built) {
  scene.add(built.root);
  const box = new THREE.Box3().setFromObject(built.root);
  const size = box.getSize(new THREE.Vector3());
  const o = {
    key: keyName, m: built, nominal: built.kind === 'digital' ? size.y : size.y * 40 / built.config.size, caseH: built.kind === 'digital' ? 48 : 44 * (built.config.size / 40),
    cur: { x: 0, y: -9999, s: 1, rx: 0, ry: 0, e: 0 }, tgt: null, lastIdx: -1, placed: false,
  };
  built.root.visible = false;
  models[keyName] = o;
  return o;
}
wrap('auto', buildAnalog(PRESETS.auto));
progress(40, 'Menyetel mesin');
await nextFrame();
wrap('quartz', buildAnalog(PRESETS.quartz));
wrap('solar', buildAnalog(PRESETS.solar));
progress(60, 'Menyalakan layar');
await nextFrame();
wrap('digital', buildDigital());

/* ------------------------------------------------------------------ */
/* Konfigurator: data                                                  */
/* ------------------------------------------------------------------ */
const BASE_PRICE = 7200000;
const sunburstExtra = k => (DIALS[k].finish === 'sunburst' ? 350000 : 0);
const OPTIONS = [
  { key: 'movement', title: 'Mesin', items: [
    { v: 'auto', name: 'Otomatis', note: 'Gerak tubuh', price: 0 },
    { v: 'quartz', name: 'Kuarsa', note: 'Baterai', price: -3200000 },
    { v: 'solar', name: 'Surya', note: 'Cahaya', price: -1600000 },
  ] },
  { key: 'case', title: 'Case', swatch: true, items: [
    { v: 'baja', name: CASES.baja.name, price: 0, c: 'linear-gradient(135deg,#f3f4f5,#a9adb1)' },
    { v: 'champagne', name: CASES.champagne.name, price: 4500000, c: 'linear-gradient(135deg,#f6e2b5,#b8924f)' },
    { v: 'mawar', name: CASES.mawar.name, price: 4500000, c: 'linear-gradient(135deg,#f7d2c2,#c27e63)' },
    { v: 'hitam', name: CASES.hitam.name, price: 1200000, c: 'linear-gradient(135deg,#5a5b5f,#141517)' },
  ] },
  { key: 'size', title: 'Ukuran', items: [
    { v: 38, name: '38 mm', note: 'Ramping', price: 0 },
    { v: 40, name: '40 mm', note: 'Klasik', price: 0 },
    { v: 42, name: '42 mm', note: 'Tegas', price: 300000 },
  ] },
  { key: 'bezel', title: 'Bezel', items: Object.entries(BEZELS).map(([v, name]) => ({ v, name, price: { polos: 0, bertingkat: 600000, selam: 900000 }[v], note: { polos: 'Dipoles halus', bertingkat: 'Tiga tingkat', selam: 'Sisipan keramik' }[v] })) },
  { key: 'dial', title: 'Dial', swatch: true, items: Object.entries(DIALS).map(([v, d]) => ({ v, name: d.name + (d.finish === 'sunburst' ? ' · sunburst' : ''), price: sunburstExtra(v), c: d.finish === 'sunburst' ? `radial-gradient(circle at 40% 35%, ${d.base}, ${d.edge})` : d.base })) },
  { key: 'hands', title: 'Bentuk jarum', items: Object.entries(HAND_STYLES).map(([v, name]) => ({ v, name, price: 0 })) },
  { key: 'handColor', title: 'Warna jarum', swatch: true, items: Object.entries(HAND_COLORS).map(([v, h]) => ({ v, name: h.name, price: v === 'biru' ? 250000 : 0, c: '#' + h.color.toString(16).padStart(6, '0') })) },
  { key: 'strap', title: 'Tali', swatch: true, items: Object.entries(STRAPS).map(([v, s]) => ({
    v, name: s.name, price: { rantai: 1100000, anyaman: 650000, karet: 0 }[v] ?? 0,
    c: s.kind === 'leather' ? s.base : s.kind === 'rubber' ? '#1b1d20' : s.kind === 'mesh' ? 'repeating-linear-gradient(45deg,#c9ccd0 0 2px,#8f9398 2px 4px)' : 'repeating-linear-gradient(90deg,#e3e5e7 0 8px,#a3a7ab 8px 10px)',
  })) },
  { key: 'date', title: 'Tanggal', items: [{ v: true, name: 'Dengan tanggal', price: 0 }, { v: false, name: 'Tanpa tanggal', price: 0 }] },
  { key: 'back', title: 'Tutup belakang', items: [
    { v: 'kaca', name: 'Kaca safir', note: 'Rotor terlihat', price: 800000 },
    { v: 'tutup', name: 'Baja berukir', note: 'Tertutup', price: 0 },
  ] },
];
const DEFAULT_CFG = { movement: 'auto', case: 'baja', size: 40, bezel: 'polos', dial: 'putih', hands: 'pedang', handColor: 'biru', strap: 'kulit-hitam', date: true, back: 'kaca' };
let cfg = { ...DEFAULT_CFG };
try {
  const m = location.hash.match(/^#rakit=(.+)$/);
  if (m) cfg = { ...DEFAULT_CFG, ...JSON.parse(decodeURIComponent(escape(atob(m[1])))) };
} catch { /* tautan rusak: pakai bawaan */ }
const fixCfg = () => { if (cfg.movement !== 'auto' && cfg.back === 'kaca') cfg.back = 'tutup'; };
fixCfg();

progress(80, 'Merakit atelier');
await nextFrame();
wrap('custom', buildAnalog(cfg));

function rebuildCustom() {
  const o = models.custom;
  scene.remove(o.m.root);
  o.m.dispose();
  o.m = buildAnalog(cfg);
  scene.add(o.m.root);
  o.caseH = 44 * (cfg.size / 40);
  const box = new THREE.Box3().setFromObject(o.m.root);
  o.nominal = box.getSize(new THREE.Vector3()).y * 40 / cfg.size;
  o.lastE = -1;
  applyTransform(o);
}

/* ------------------------------------------------------------------ */
/* Konfigurator: tampilan                                              */
/* ------------------------------------------------------------------ */
const optRoot = $('#options');
function renderOptions() {
  optRoot.innerHTML = OPTIONS.map(opt => {
    const sel = opt.items.find(i => i.v === cfg[opt.key]);
    const items = opt.items.map(i => {
      const pressed = i.v === cfg[opt.key];
      const disabled = opt.key === 'back' && i.v === 'kaca' && cfg.movement !== 'auto';
      const val = JSON.stringify(i.v).replace(/"/g, '&quot;');
      if (opt.swatch) return `<button class="sw" style="--c:${i.c}" data-k="${opt.key}" data-v="${val}" aria-pressed="${pressed}" aria-label="${i.name}" title="${i.name}"></button>`;
      return `<button class="chip" data-k="${opt.key}" data-v="${val}" aria-pressed="${pressed}" ${disabled ? 'disabled title="Hanya untuk mesin otomatis"' : ''}>${i.name}${i.note ? `<small>${i.note}</small>` : ''}</button>`;
    }).join('');
    const priceNote = sel && sel.price ? ` · ${sel.price > 0 ? '+' : '−'}${rupiah(Math.abs(sel.price))}` : '';
    return `<div class="opt"><div class="opt-head"><h3>${opt.title}</h3><span>${sel ? sel.name : ''}${priceNote}</span></div><div class="opt-items">${items}</div></div>`;
  }).join('');
}
optRoot.addEventListener('click', e => {
  const b = e.target.closest('[data-k]');
  if (!b || b.disabled) return;
  cfg[b.dataset.k] = JSON.parse(b.dataset.v);
  fixCfg();
  renderOptions(); renderSummary(); rebuildCustom();
});
function renderSummary() {
  let total = BASE_PRICE;
  const rows = OPTIONS.map(opt => {
    const i = opt.items.find(x => x.v === cfg[opt.key]);
    total += i.price;
    return `<li><span>${opt.title}: ${i.name}</span><span>${i.price ? (i.price > 0 ? '+' : '−') + rupiah(Math.abs(i.price)).replace('Rp ', '') : '—'}</span></li>`;
  });
  $('#sumList').innerHTML = rows.join('');
  $('#sumPrice').textContent = rupiah(total);
  $('#sumName').textContent = `Kala ${MOVEMENTS[cfg.movement]} ${cfg.size}`;
}
renderOptions(); renderSummary();

const toastEl = $('#toast');
let toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 3200); }
$('#shareBtn').addEventListener('click', async () => {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(cfg))));
  const url = location.href.split('#')[0] + '#rakit=' + code;
  history.replaceState(null, '', '#rakit=' + code);
  try { await navigator.clipboard.writeText(url); toast('Tautan rancangan disalin.'); }
  catch { toast('Tautan rancangan ada di bilah alamat.'); }
});
$('#orderBtn').addEventListener('click', () => toast('Ini galeri contoh. Pemesanan belum dibuka, tapi rancanganmu bisa disimpan lewat tautan.'));

// putar dengan menyeret
const view = { ry: 0, rx: 0, flip: 0 };
const dz = $('#dragZone');
let drag = null;
dz.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; dz.setPointerCapture(e.pointerId); });
dz.addEventListener('pointermove', e => {
  if (!drag) return;
  view.ry += (e.clientX - drag.x) * 0.01;
  view.rx = clamp(view.rx + (e.clientY - drag.y) * 0.006, -0.7, 0.7);
  drag = { x: e.clientX, y: e.clientY };
});
['pointerup', 'pointercancel'].forEach(ev => dz.addEventListener(ev, () => { drag = null; }));
$('#flipBtn').addEventListener('click', e => { view.flip = view.flip ? 0 : 1; e.currentTarget.textContent = view.flip ? 'Lihat depan' : 'Lihat belakang'; });
$('#resetView').addEventListener('click', () => { view.ry = 0; view.rx = 0; view.flip = 0; $('#flipBtn').textContent = 'Lihat belakang'; });
$$('[data-rakit]').forEach(a => a.addEventListener('click', () => {
  const mv = a.dataset.rakit;
  cfg = { ...cfg, ...PRESETS[mv] };
  fixCfg(); renderOptions(); renderSummary(); rebuildCustom();
}));

/* ------------------------------------------------------------------ */
/* Bedah: tab dan label                                                */
/* ------------------------------------------------------------------ */
let bedahKey = 'auto';
const labelsEl = $('#labels');
let labelNodes = [];
function buildLabels() {
  const parts = models[bedahKey].m.parts;
  labelsEl.innerHTML = parts.map((p, i) => `<div class="lbl" data-i="${i}"><i class="dot"></i><i class="stem"></i><div class="txt"><b>${p.label}</b><span>${p.sub}</span></div></div>`).join('');
  labelNodes = $$('.lbl', labelsEl).map((el, i) => ({ el, part: parts[i], stem: $('.stem', el), txt: $('.txt', el), up: i % 2 === 0 }));
}
function setBedah(k) {
  bedahKey = k;
  $$('.tabs button').forEach(b => b.setAttribute('aria-selected', String(b.dataset.tab === k)));
  buildLabels();
}
$$('.tabs button').forEach(b => b.addEventListener('click', () => setBedah(b.dataset.tab)));
$$('[data-bedah]').forEach(a => a.addEventListener('click', () => setBedah(a.dataset.bedah)));
setBedah('auto');

/* ------------------------------------------------------------------ */
/* Koreografi scroll                                                   */
/* ------------------------------------------------------------------ */
const scenes = $$('[data-scene]').map((el, idx) => ({ el, idx, kind: el.dataset.scene, model: el.dataset.model, anchor: $('[data-anchor]', el) }));
const nav = $('#nav');
const mouse = { x: 0, y: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth - 0.5; mouse.y = e.clientY / innerHeight - 0.5; });

function modelFor(sc) {
  if (sc.kind === 'hero') return 'auto';
  if (sc.kind === 'type') return sc.model;
  if (sc.kind === 'bedah') return bedahKey;
  return 'custom';
}

function applyTransform(o) {
  const c = o.cur, r = o.m.root;
  r.position.set(c.x, c.y, 0);
  r.scale.setScalar(c.s);
  r.rotation.set(c.rx, c.ry, 0, 'YXZ');
}

const vtmp = new THREE.Vector3();
function frame(now, dt) {
  const H = innerHeight, W = innerWidth, wpp = worldPerPx();
  const mid = H * 0.5;
  let active = scenes[0];
  for (const sc of scenes) { const r = sc.el.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) { active = sc; break; } }
  const t = now / 1000;

  nav.classList.toggle('on-dark', active.el.classList.contains('dark'));
  nav.classList.toggle('scrolled', scrollY > 20);

  // target untuk model aktif
  const activeKey = modelFor(active);
  const ar = active.anchor.getBoundingClientRect();
  const cx = (ar.left + ar.width / 2 - W / 2) * wpp;
  const cy = -(ar.top + ar.height / 2 - H / 2) * wpp;
  const secR = active.el.getBoundingClientRect();
  const span = Math.max(1, secR.height - H);
  const p = clamp(-secR.top / span, 0, 1);
  const o = models[activeKey];
  let tgt = { x: cx, y: cy, s: (ar.height * wpp) / o.nominal, rx: 0.06, ry: 0, e: 0 };

  if (active.kind === 'hero') {
    const away = clamp(-secR.top / H, 0, 1);
    tgt.ry = Math.sin(t * 0.32) * 0.32 + mouse.x * 0.3 + away * 0.6;
    tgt.rx = -0.2 + mouse.y * 0.1;
  } else if (active.kind === 'type') {
    tgt.ry = -0.65 + p * 1.3 + mouse.x * 0.12;
    tgt.rx = 0.12 + mouse.y * 0.08;
    active.el.style.setProperty('--p', p.toFixed(3));
  } else if (active.kind === 'bedah') {
    const e = smooth(0.06, 0.7, p);
    tgt.e = e;
    tgt.s = Math.min((ar.height * wpp) / (o.caseH * 1.1) * (1 - 0.22 * e),
                     (ar.width * wpp) / (o.caseH * (1 + 2.1 * e)));
    tgt.ry = -0.45 - 0.75 * e + Math.sin(t * 0.25) * 0.04;
    tgt.rx = 0.16 + 0.1 * e;
    $('#explodeBar').style.width = (e * 100).toFixed(1) + '%';
  } else {
    tgt.ry = view.ry + view.flip * Math.PI + Math.sin(t * 0.4) * 0.04;
    tgt.rx = view.rx;
  }
  scenes.forEach(sc => { if (sc.kind === 'type') sc.el.classList.toggle('in', sc === active); });

  const k = 1 - Math.exp(-dt * 6.5);
  const kr = 1 - Math.exp(-dt * 4.5);
  for (const m of Object.values(models)) {
    let g;
    if (m === o) {
      g = tgt;
      if (!m.placed || !m.m.root.visible) {
        const from = m.lastIdx > active.idx ? 1 : -1; // masuk dari atas bila kembali ke bagian sebelumnya
        m.cur = { ...tgt, y: tgt.y + from * H * wpp * 1.1, ry: tgt.ry + from * 0.7, e: 0 };
        m.placed = true;
      }
      m.lastIdx = active.idx;
    } else {
      const dir = active.idx > m.lastIdx ? 1 : -1;
      g = { ...m.cur, y: dir * H * wpp * 1.4, e: 0 };
    }
    const c = m.cur;
    c.x += (g.x - c.x) * k; c.y += (g.y - c.y) * k; c.s += (g.s - c.s) * k;
    c.rx += (g.rx - c.rx) * kr; c.ry += (g.ry - c.ry) * kr; c.e += (g.e - c.e) * k;
    const onScreen = Math.abs(c.y) < H * wpp * 0.95;
    m.m.root.visible = m === o || onScreen;
    if (m.m.root.visible) {
      applyTransform(m);
      if (Math.abs(c.e - (m.lastE ?? -1)) > 0.0005) { m.m.setExplode(c.e < 0.001 ? 0 : c.e * 1.5); m.lastE = c.e; }
    }
  }

  // label bedah
  const bedahOn = active.kind === 'bedah' && models[bedahKey].cur.e > 0.42;
  if (active.kind === 'bedah') {
    // urutkan menurut posisi layar, lalu selang-seling baris atas dan bawah agar tidak bertumpuk
    const pts = labelNodes.map(n => {
      n.part.obj.getWorldPosition(vtmp);
      vtmp.project(camera);
      return { n, sx: (vtmp.x * 0.5 + 0.5) * W, sy: (-vtmp.y * 0.5 + 0.5) * H };
    }).sort((a, b) => a.sx - b.sx);
    // tiap baris punya beberapa tingkat; label masuk ke tempat kosong terdekat
    const GAP = W < 700 ? 96 : 150;
    const rows = [[], []]; // 0 = atas, 1 = bawah; isinya posisi x terakhir per tingkat
    let pref = 0;
    pts.forEach(q => {
      let pick = null;
      for (const r of [pref, 1 - pref]) {
        const tier = rows[r].findIndex(x => q.sx - x >= GAP);
        if (tier >= 0) { pick = [r, tier]; break; }
        if (rows[r].length < 2) { pick = [r, rows[r].length]; rows[r].push(-1e9); break; }
      }
      if (!pick) pick = [pref, 0];
      const [r, tier] = pick;
      rows[r][tier] = q.sx;
      pref = 1 - r;
      const up = r === 0, n = q.n;
      const row = up ? ar.top + 46 - tier * 40 : ar.bottom - 6 + tier * 40;
      const len = Math.max(12, up ? q.sy - row : row - q.sy);
      n.el.style.transform = `translate(${q.sx.toFixed(1)}px, ${q.sy.toFixed(1)}px)`;
      n.stem.style.top = up ? `-${len}px` : '0px';
      n.stem.style.height = len + 'px';
      n.txt.style.top = up ? `-${len + 42}px` : `${len + 6}px`;
      n.el.style.opacity = bedahOn ? '1' : '0';
    });
  } else if (labelNodes.length && labelNodes[0].el.style.opacity !== '0') labelNodes.forEach(n => { n.el.style.opacity = '0'; });

  // jarum dan layar
  const d = new Date();
  for (const m of Object.values(models)) if (m.m.root.visible) m.m.update(now, d);
}

const clock = $('#navClock');
let last = performance.now(), lastClock = '';
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  frame(now, dt);
  renderer.render(scene, camera);
  const d = new Date(), s = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  if (s !== lastClock) { clock.textContent = s; lastClock = s; }
  requestAnimationFrame(loop);
}

progress(100, 'Selamat datang');
// kompilasi shader lebih dulu agar scroll pertama tidak tersendat
Object.values(models).forEach(m => { m.m.root.visible = true; });
renderer.compile(scene, camera);
Object.values(models).forEach(m => { m.m.root.visible = false; });
requestAnimationFrame(t => { last = t; loop(t); });
setTimeout(() => { $('#loader').classList.add('done'); document.body.classList.remove('loading'); }, 350);
if (location.hash.startsWith('#rakit=')) setTimeout(() => $('#rakit').scrollIntoView(), 400);
