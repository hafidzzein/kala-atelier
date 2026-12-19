// Panggung bersama untuk semua halaman: renderer 3D, smooth scroll, kontrol putar,
// transisi antarhalaman, navigasi, dan animasi muncul saat digulir.
import { tick as tickSound, buzz, mountSoundToggle } from './feel.js';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
export { gsap, ScrollTrigger, THREE, tickSound, buzz };

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = n => String(n).padStart(2, '0');
const wrapAngle = a => Math.atan2(Math.sin(a), Math.cos(a));

/* ------------------------------------------------------------------ */
/* Tirai pemuat dan transisi halaman                                   */
/* ------------------------------------------------------------------ */
const curtain = $('#curtain');
const ring = $('#curtainRing'), pct = $('#curtainPct');
const panels = curtain ? $$('.curtain-panel', curtain) : [];
const inner = curtain ? $('.curtain-inner', curtain) : null;
// cincin logo terisi mengikuti kemajuan, angkanya ikut naik
const counter = { v: 0 };
export const progress = p => {
  if (!ring) return;
  gsap.to(ring, { strokeDashoffset: 100 - p, duration: 0.6, ease: 'power2.out', overwrite: true });
  gsap.to(counter, { v: p, duration: 0.6, ease: 'power2.out', overwrite: true, onUpdate: () => { pct.textContent = String(Math.round(counter.v)).padStart(2, '0'); } });
};
export const nextFrame = () => new Promise(r => { requestAnimationFrame(() => r()); setTimeout(r, 60); });
document.documentElement.classList.add('is-loading');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

// Tirai digerakkan transisi CSS (transform), jadi dijalankan compositor dan tetap halus
// walau JavaScript sedang sibuk membangun jam atau browser mulai memuat halaman baru.
let leaving = false;
export function go(href) {
  if (!curtain || reduced) { location.href = href; return; }
  if (leaving) return;
  leaving = true;
  curtain.classList.remove('done');
  curtain.classList.add('leaving');
  void curtain.offsetWidth;            // pastikan posisi terbuka tercatat sebelum menutup
  curtain.classList.remove('open');
  let went = false;
  const leave = () => { if (!went) { went = true; location.href = href; } };
  panels[0]?.addEventListener('transitionend', leave, { once: true });
  setTimeout(leave, 760);
}
// Tautan antarhalaman memakai tirai agar perpindahan terasa satu galeri
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname && url.search === location.search) {
    if (url.hash) { e.preventDefault(); scrollToHash(url.hash); }
    return;
  }
  e.preventDefault();
  go(url.href);
});
// unduh halaman tujuan lebih dulu saat kursor atau jari menyentuh tautannya
const prefetched = new Set();
function prefetch(e) {
  const a = e.target.closest?.('a[href]');
  if (!a) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
  const key = url.pathname + url.search;
  if (prefetched.has(key)) return;
  prefetched.add(key);
  const l = document.createElement('link'); l.rel = 'prefetch'; l.href = key; document.head.appendChild(l);
}
document.addEventListener('pointerover', prefetch, { passive: true });
document.addEventListener('touchstart', prefetch, { passive: true });
document.addEventListener('focusin', prefetch);
addEventListener('pageshow', e => { if (e.persisted && curtain) { leaving = false; curtain.classList.remove('leaving'); curtain.classList.add('open', 'done'); } });

/* ------------------------------------------------------------------ */
/* Smooth scroll                                                       */
/* ------------------------------------------------------------------ */
export let lenis = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9, smoothWheel: true,
    // galeri dijelajahi ke depan: usapan ke samping di trackpad juga memajukan kamera
    gestureOrientation: document.body.classList.contains('page-home') ? 'both' : 'vertical' });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  lenis.stop();
}
window.kala = { get lenis() { return lenis; }, ScrollTrigger };
export function scrollToHash(hash) {
  const el = $(hash);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { duration: 1.4, easing: t => 1 - Math.pow(1 - t, 4) });
  else el.scrollIntoView();
}

/* ------------------------------------------------------------------ */
/* Navigasi                                                            */
/* ------------------------------------------------------------------ */
const nav = $('#nav');
const menuBtn = $('#menuBtn');
if (menuBtn) {
  menuBtn.addEventListener('click', () => {
    const open = nav.classList.toggle('menu-open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (lenis) open ? lenis.stop() : lenis.start();
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('menu-open')) menuBtn.click(); });
}
const clockEl = $('#navClock');
let lastClock = '';
function tickClock() {
  const d = new Date(), s = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  if (s !== lastClock && clockEl) { clockEl.textContent = s; lastClock = s; }
}
function setupNavTheme() {
  $$('.dark').forEach(sec => ScrollTrigger.create({
    trigger: sec, start: 'top 44px', end: 'bottom 44px',
    onToggle: self => nav.classList.toggle('on-dark', self.isActive),
  }));
  ScrollTrigger.create({ start: 24, end: 'max', onToggle: self => nav.classList.toggle('scrolled', self.isActive) });
}

/* ------------------------------------------------------------------ */
/* Animasi muncul                                                      */
/* ------------------------------------------------------------------ */
// Judul dipecah per kata lalu naik dari balik garis; elemen lain memudar naik sedikit.
function splitWords(el) {
  if (el.dataset.splitDone) return;
  el.dataset.splitDone = '1';
  const label = el.textContent.trim().replace(/\s+/g, ' ');
  const walk = node => {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const w = document.createElement('span'); w.className = 'w';
          const i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
          w.append(i); frag.append(w);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) walk(n);
    });
  };
  walk(el);
  el.setAttribute('aria-label', label);
  $$('.w', el).forEach(w => w.setAttribute('aria-hidden', 'true'));
}
export function setupReveals(root = document) {
  const splits = $$('[data-split]', root);
  splits.forEach(splitWords);
  if (reduced) return;
  splits.forEach(el => {
    if (el.hasAttribute('data-split-now')) return;
    gsap.from($$('.wi', el), {
      yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
    });
  });
  const items = $$('[data-reveal]', root);
  if (!items.length) return;
  gsap.set(items, { autoAlpha: 0, y: 18 });
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out', stagger: 0.08, overwrite: true }),
    onLeaveBack: b => gsap.to(b, { autoAlpha: 0, y: 18, duration: 0.4, ease: 'power2.in', overwrite: true }),
  });
}

/* ------------------------------------------------------------------ */
/* Renderer                                                            */
/* ------------------------------------------------------------------ */
const canvas = $('#stage');
export const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight, false);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.86;

export const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.035).texture;
export const camera = new THREE.PerspectiveCamera(24, innerWidth / innerHeight, 20, 3000);
camera.position.set(0, 0, 300);
scene.environmentIntensity = 0.72;
const keyL = new THREE.DirectionalLight(0xffe9cc, 1.05); keyL.position.set(80, 120, 160); scene.add(keyL);
const rimL = new THREE.DirectionalLight(0xfff4e6, 0.45); rimL.position.set(-120, 40, -80); scene.add(rimL);
scene.add(new THREE.HemisphereLight(0xf6ecdc, 0x6f604a, 0.28));

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
});
// Halaman yang kameranya bergerak bebas (galeri) menyalakan rig.world; rig.active=false menghentikan gambar.
// rig.backdrop = { scene, camera } digambar lebih dulu sebagai latar di belakang jam.
export const rig = { world: false, active: true, backdrop: null };
const worldPerPx = () => (2 * camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / innerHeight;

export async function waitFonts() {
  await Promise.race([
    Promise.all(['300 100px "Cormorant Garamond"', '600 100px "Cormorant Garamond"', '400 50px Jost', '500 50px Jost'].map(f => document.fonts.load(f))),
    new Promise(r => setTimeout(r, 3000)),
  ]);
}

/* ------------------------------------------------------------------ */
/* Putar dengan seret: inersia, lalu kembali pelan ke pose              */
/* ------------------------------------------------------------------ */
export class Spin {
  constructor({ returnHome = true } = {}) {
    this.yaw = 0; this.pitch = 0; this.vy = 0; this.vp = 0;
    this.dragging = false; this.idle = 99; this.returnHome = returnHome;
    this.els = [];
  }
  attach(el, { onTap } = {}) {
    this.els.push(el);
    el.classList.add('spin-zone');
    el.setAttribute('draggable', 'false');
    // tanpa ini browser menganggap seretan sebagai seret tautan atau gambar
    el.addEventListener('dragstart', e => e.preventDefault());
    let start = null, last = null, moved = false;
    el.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      if (e.pointerType === 'mouse') e.preventDefault();
      start = last = { x: e.clientX, y: e.clientY, t: performance.now() };
      moved = false;
    });
    el.addEventListener('pointermove', e => {
      if (!start) return;
      const now = performance.now();
      if (!moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 6) {
        // usapan tegak di layar sentuh adalah gulir, bukan putar
        if (e.pointerType === 'touch' && Math.abs(e.clientY - start.y) > Math.abs(e.clientX - start.x)) { start = null; return; }
        moved = true; this.dragging = true; el.classList.add('grabbing');
        try { el.setPointerCapture(e.pointerId); } catch { /* pointer sudah lepas */ }
        if (lenis) lenis.stop();
      }
      if (!moved) return;
      const dx = e.clientX - last.x, dy = e.clientY - last.y, dt = Math.max(8, now - last.t) / 1000;
      this.yaw += dx * 0.0095;
      this.tickAcc = (this.tickAcc || 0) + Math.abs(dx * 0.0095);
      if (this.tickAcc > 0.32) { this.tickAcc = 0; tickSound(0.7); }
      this.pitch = clamp(this.pitch + (e.pointerType === 'touch' ? 0 : dy * 0.0075), -1.35, 1.35);
      this.vy = this.vy * 0.4 + (dx * 0.0095 / dt) * 0.6;
      this.vp = e.pointerType === 'touch' ? 0 : this.vp * 0.4 + (dy * 0.0075 / dt) * 0.6;
      this.idle = 0;
      last = { x: e.clientX, y: e.clientY, t: now };
    });
    const end = e => {
      if (!start) return;
      if (moved) {
        // seret yang baru berhenti tidak dianggap klik
        const block = ev => { ev.preventDefault(); ev.stopPropagation(); };
        el.addEventListener('click', block, { capture: true, once: true });
        setTimeout(() => el.removeEventListener('click', block, { capture: true }), 60);
        if (performance.now() - last.t > 90) { this.vy = 0; this.vp = 0; }
      } else if (e.type === 'pointerup' && onTap) onTap(e);
      start = null; this.dragging = false; el.classList.remove('grabbing');
      if (lenis && !nav?.classList.contains('menu-open')) lenis.start();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('keydown', e => {
      const k = { ArrowLeft: [-3.2, 0], ArrowRight: [3.2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
      if (!k) return;
      e.preventDefault();
      this.vy += k[0]; this.vp += k[1]; this.idle = 0;
    });
    return this;
  }
  step(dt) {
    if (this.dragging) return;
    this.idle += dt;
    this.yaw += this.vy * dt; this.pitch = clamp(this.pitch + this.vp * dt, -1.35, 1.35);
    const f = Math.exp(-dt * 2.4);
    this.vy *= f; this.vp *= Math.exp(-dt * 5);
    if (this.returnHome && this.idle > 1.8) {
      this.yaw = wrapAngle(this.yaw);
      this.yaw *= Math.exp(-dt * 1.5);
    }
    if (this.returnHome ? this.idle > 1.8 : false) this.pitch *= Math.exp(-dt * 1.6);
  }
  reset() { this.yaw = wrapAngle(this.yaw); gsap.to(this, { yaw: 0, pitch: 0, vy: 0, vp: 0, duration: 1, ease: 'power3.inOut' }); }
}

/* ------------------------------------------------------------------ */
/* View: satu jam yang menempel di elemen DOM                          */
/* ------------------------------------------------------------------ */
export const views = [];
export function measure(built) {
  const box = new THREE.Box3().setFromObject(built.root);
  const size = box.getSize(new THREE.Vector3());
  const analog = built.kind !== 'digital';
  return { h: size.y, w: size.x, caseH: analog ? 44 * (built.config.size / 40) : 48 };
}
export function addView(built, opts = {}) {
  scene.add(built.root);
  built.root.visible = false;
  const v = {
    built, dims: measure(built), anchor: opts.anchor,
    spin: opts.spin || new Spin(opts.spinOptions),
    pose: { ry: 0, rx: 0.06, zoom: 1, flip: 0, ...opts.pose },
    fit: opts.fit || 'whole',          // whole: seluruh jam muat; case: hanya kepala jam (untuk bedah)
    explode: 0, enter: 1, hover: 0, lift: 0, float: opts.float ?? 0, sway: opts.sway ?? 0, phase: opts.phase ?? 0,
    glide: 0, cur: null, lastE: -1,
  };
  views.push(v);
  return v;
}
export function setAnchor(v, el) {
  if (v.anchor === el) return;
  v.anchor = el;
  v.glide = 0.9;
}
export function swapModel(v, built) {
  scene.remove(v.built.root);
  v.built.dispose();
  v.built = built;
  v.dims = measure(built);
  v.lastE = -1;
  scene.add(built.root);
}
const vtmp = new THREE.Vector3();
export function project(obj) {
  obj.getWorldPosition(vtmp);
  vtmp.project(camera);
  return { x: (vtmp.x * 0.5 + 0.5) * innerWidth, y: (-vtmp.y * 0.5 + 0.5) * innerHeight };
}

// Jam yang posisinya ditentukan langsung di ruang 3D: v.world = { x, y, z, s, on }
function placeWorld(v, dt, time, now, d) {
  const r = v.built.root, w = v.world;
  v.spin.step(dt);
  r.visible = w.on;
  if (!w.on) return false;
  const kr = 1 - Math.exp(-dt * 12);
  const ry = v.pose.ry + v.spin.yaw + (reduced ? 0 : Math.sin(time * 0.35 + v.phase) * v.sway);
  const rx = v.pose.rx + v.spin.pitch;
  if (!v.cur) v.cur = { ry, rx };
  v.cur.ry += (ry - v.cur.ry) * kr; v.cur.rx += (rx - v.cur.rx) * kr;
  r.position.set(w.x, w.y + (reduced ? 0 : Math.sin(time * 0.9 + v.phase) * v.float * v.dims.h), w.z);
  r.scale.setScalar(w.s * (1 + 0.04 * v.hover));
  r.rotation.set(v.cur.rx, v.cur.ry, 0, 'YXZ');
  v.built.update(now, d);
  return true;
}

const hooks = [], afterHooks = [];
export const onFrame = fn => hooks.push(fn);
export const afterFrame = fn => afterHooks.push(fn);
let lastT = 0;
function tick(time) {
  const now = time * 1000;
  const dt = Math.min(0.05, lastT ? time - lastT : 0.016); lastT = time;
  tickClock();
  hooks.forEach(fn => fn(dt, time));
  const H = innerHeight, W = innerWidth, wpp = worldPerPx();
  const d = new Date();
  let any = false;
  for (const v of views) {
    const r = v.built.root;
    if (v.world) { any = placeWorld(v, dt, time, now, d) || any; continue; }
    if (!v.anchor) { r.visible = false; continue; }
    const a = v.anchor.getBoundingClientRect();
    v.spin.step(dt);
    const onScreen = a.bottom > -H * 0.2 && a.top < H * 1.2 && a.width > 0;
    if (!onScreen && v.glide <= 0) { r.visible = false; v.cur = null; continue; }
    // ukuran
    const e = v.explode;
    let s;
    if (v.fit === 'case') {
      s = Math.min((a.height * wpp) / (v.dims.caseH * 1.1) * (1 - 0.22 * e), (a.width * wpp) / (v.dims.caseH * (1 + 2.1 * e)));
    } else {
      s = Math.min((a.height * wpp) / v.dims.h, (a.width * wpp) / v.dims.w);
    }
    s *= v.pose.zoom * (1 + 0.05 * v.hover);
    const float = reduced ? 0 : Math.sin(time * 0.9 + v.phase) * v.float;
    const tgt = {
      x: (a.left + a.width / 2 - W / 2) * wpp,
      y: -(a.top + a.height / 2 - H / 2) * wpp + (float + v.lift + 0.04 * v.hover) * a.height * wpp - (1 - v.enter) * H * 0.35 * wpp,
      s,
      ry: v.pose.ry + v.pose.flip * Math.PI + v.spin.yaw + (1 - v.enter) * -0.9 + (reduced ? 0 : Math.sin(time * 0.35 + v.phase) * v.sway),
      rx: v.pose.rx + v.spin.pitch,
      e,
    };
    if (!v.cur) v.cur = { ...tgt };
    const c = v.cur;
    const kp = v.glide > 0 ? 1 - Math.exp(-dt * 7) : 1;
    v.glide -= dt;
    const kr = 1 - Math.exp(-dt * 7);
    c.x += (tgt.x - c.x) * kp; c.y += (tgt.y - c.y) * kp; c.s += (tgt.s - c.s) * (v.glide > 0 ? kp : kr);
    c.ry += (tgt.ry - c.ry) * kr; c.rx += (tgt.rx - c.rx) * kr; c.e += (tgt.e - c.e) * kr;
    r.visible = true; any = true;
    r.position.set(c.x, c.y, 0);
    r.scale.setScalar(c.s);
    r.rotation.set(c.rx, c.ry, 0, 'YXZ');
    if (Math.abs(c.e - v.lastE) > 0.0005) { v.built.setExplode(c.e < 0.001 ? 0 : c.e * 1.5); v.lastE = c.e; }
    v.built.update(now, d);
  }
  scene.updateMatrixWorld();
  afterHooks.forEach(fn => fn(dt, time));
  if (rig.backdrop) {
    renderer.autoClear = false;
    renderer.clear();
    renderer.render(rig.backdrop.scene, rig.backdrop.camera);
    renderer.clearDepth();
    if (any) renderer.render(scene, camera);
  } else if (rig.world ? rig.active : any || renderer.info.render.frame === 0) renderer.render(scene, camera);
  else if (!rig.world) renderer.clear();
}

/* ------------------------------------------------------------------ */
/* Mulai                                                               */
/* ------------------------------------------------------------------ */
// Tunggu sampai beberapa frame berturut-turut cepat: tanda GPU selesai mengunggah tekstur.
function waitSmooth(maxMs = 900) {
  return new Promise(resolve => {
    const t0 = performance.now();
    let last = t0, good = 0;
    (function f(t) {
      good = t - last < 34 ? good + 1 : 0;
      last = t;
      if (good >= 3 || t - t0 > maxMs) resolve(); else requestAnimationFrame(f);
    })(t0);
  });
}

const TEX_KEYS = ['map', 'bumpMap', 'roughnessMap', 'emissiveMap', 'normalMap', 'metalnessMap', 'alphaMap'];
const uploaded = new WeakSet();
export async function uploadTextures(roots, from = 0, to = 0) {
  const list = [];
  roots.forEach(r => r.traverse(o => {
    if (!o.material) return;
    (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => TEX_KEYS.forEach(k => {
      const t = m[k];
      if (t && !uploaded.has(t)) { uploaded.add(t); list.push(t); }
    }));
  }));
  for (let i = 0; i < list.length; i++) {
    renderer.initTexture(list[i]);
    if (to) progress(from + (to - from) * (i + 1) / list.length);
    await nextFrame();
  }
}

export async function start({ onReveal } = {}) {
  // kompilasi shader tanpa membekukan halaman (memakai kompilasi paralel GPU bila ada)
  views.forEach(v => { v.built.root.visible = true; });
  try { await (renderer.compileAsync ? renderer.compileAsync(scene, camera) : renderer.compile(scene, camera)); }
  catch { renderer.compile(scene, camera); }
  setupNavTheme();
  mountSoundToggle(nav);
  gsap.ticker.add(tick);
  progress(100);
  ScrollTrigger.refresh();
  // unggah tekstur ke GPU satu per satu, satu tiap frame, agar tidak ada satu blok besar
  await uploadTextures(views.map(v => v.built.root), 72, 98);
  // frame pertama di balik tirai, bukan saat tirai terbuka
  views.forEach(v => { v.built.root.visible = true; });
  renderer.render(scene, camera);
  await waitSmooth();
  document.documentElement.classList.remove('is-loading');
  if (curtain) {
    if (reduced) curtain.classList.add('open', 'done');
    else {
      curtain.classList.add('open');
      setTimeout(() => curtain.classList.add('done'), 1150);
    }
  }
  if (lenis) lenis.start();
  if (document.getElementById(location.hash.slice(1))) setTimeout(() => scrollToHash(location.hash), 200);
  // animasi pembuka dimulai sedikit setelah tirai bergerak agar tidak berebut frame
  setTimeout(() => onReveal?.(), reduced ? 0 : 160);
}
