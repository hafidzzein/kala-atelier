// Halaman galeri: kamera berjalan maju menembus lima ruang. Tiap jam muncul kecil di
// kejauhan, mendekat, lalu naik melewati kamera sementara pintu di belakangnya terbuka.
import { $, $$, gsap, reduced, clamp, progress, nextFrame, waitFonts, addView, Spin, start, setupReveals, onFrame, go, lenis, uploadTextures, tickSound, buzz, renderer, scene, camera, rig, THREE } from './stage.js';
import { buildFor } from './smart.js';
import { WATCHES, PRESETS, rupiah } from './data.js';
import { loadRooms, updateRooms, smooth, U, ROOM, WATCH_AT } from './ruang.js';

/* ---------- teks tiap jam ---------- */
$('#caps').innerHTML = WATCHES.map(w => `
  <article class="cap${w.dark ? ' is-dark' : ''}" aria-labelledby="sc-${w.slug}">
    <div class="scene-stage" data-href="jam.html?m=${w.slug}" tabindex="0" role="link"
         aria-label="${w.name}, ${w.kind.toLowerCase()} watch. Drag to turn, press Enter to open its page."></div>
    <div class="cap-text">
      <h2 id="sc-${w.slug}" aria-label="${w.name}">${[...w.name].map((c, i) => `<i aria-hidden="true" style="--i:${i}">${c}</i>`).join('')}</h2>
      <p class="scene-no">${w.kind}</p>
      <div class="cap-foot"><span class="scene-price">${rupiah(w.price)}</span><a class="cap-link" href="jam.html?m=${w.slug}">View ${w.name}</a></div>
    </div>
  </article>`).join('');
const caps = $$('.cap');

const names = ['Gallery', ...WATCHES.map(w => w.name)];
const vnav = $('#voyageNav');
vnav.innerHTML = `<div class="vn-line"><i id="vnBar"></i></div>` +
  names.map((n, i) => `<button type="button" data-go="${i}" aria-label="${n}"><span>${String(i).padStart(2, '0')}</span>${n}</button>`).join('');
const vnBtns = $$('button', vnav), bar = $('#vnBar');

$('#rows').innerHTML = WATCHES.map(w => `
  <li data-reveal>
    <a class="row" href="jam.html?m=${w.slug}">
      <span class="row-no">${w.no}</span>
      <span class="row-name">${w.name}</span>
      <span class="row-kind">${w.type}</span>
      <span class="row-tag">${w.tagline}</span>
      <span class="row-price">${rupiah(w.price)}</span>
      <svg class="row-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
    </a>
  </li>`).join('');

/* ---------- jalur kamera ---------- */
// Pasangan [gulir, posisi]: melambat di depan jam, lebih cepat di antara ruang. Kurvanya
// kubik monoton, jadi kecepatannya menyambung dan kamera tidak pernah tersentak atau mundur.
const P0 = 0.2, P_END = 4 * ROOM + 10.6;
const keys = [[0, P0]];
let acc = 1.15;
WATCHES.forEach((_, i) => {
  const y = (i + 1) * ROOM; // ruang ke-(i+1)
  keys.push([acc, y + 0.6], [acc + 0.5, y + WATCH_AT - 4.3], [acc + 1.1, y + WATCH_AT - 2.45]);
  acc += 1.8;
});
keys.push([acc, P_END]);
const X = keys.map(k => k[0] / acc), Y = keys.map(k => k[1]);
const M = (() => {
  const d = X.slice(1).map((x, i) => (Y[i + 1] - Y[i]) / (x - X[i]));
  const m = X.map((_, i) => (i === 0 ? d[0] * 0.5 : i === X.length - 1 ? d[i - 1] * 0.5 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
  return m;
})();
function pathAt(t) {
  t = clamp(t, 0, 1);
  let i = 0; while (i < X.length - 2 && t > X[i + 1]) i++;
  const h = X[i + 1] - X[i], u = (t - X[i]) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * Y[i] + (u3 - 2 * u2 + u) * h * M[i] + (-2 * u3 + 3 * u2) * Y[i + 1] + (u3 - u2) * h * M[i + 1];
}
// gulir tempat tiap pilihan berhenti: 0 = pembuka, 1..4 = jam
const stopAt = i => (i === 0 ? 0 : (keys[i * 3 - 1][0] + 0.3) / acc);

const voyageEl = $('.voyage');
const span = () => voyageEl.offsetHeight - innerHeight;
const LAST = WATCHES.length + 1; // perhentian setelah jam terakhir: daftar koleksi
const stopY = i => (i === LAST ? $('#koleksi').offsetTop : voyageEl.offsetTop + span() * stopAt(i));
let target = 0, startedAt = -1e9, endsAt = 0;
function travelTo(i) {
  target = clamp(i, 0, LAST);
  startedAt = performance.now();
  endsAt = startedAt + (lenis ? 2200 : 0);
  if (lenis) lenis.scrollTo(stopY(target), { duration: 2.2, force: true, easing: t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2) });
  else scrollTo(0, stopY(target));
}
vnBtns.forEach(b => b.addEventListener('click', () => travelTo(+b.dataset.go)));

/* ---------- jam dan ruang ---------- */
await waitFonts();
progress(12);
const roomReady = await loadRooms(scene, renderer);
await Promise.all([roomReady(0), roomReady(1)]);
progress(40);
await nextFrame();

const views = [];
const wait = ms => new Promise(r => setTimeout(r, ms));
function buildWatch(i) {
  const w = WATCHES[i], el = $('.scene-stage', caps[i]);
  const built = buildFor(w, PRESETS[w.model]);
  const spin = new Spin();
  spin.attach(el, { onTap: () => go(el.dataset.href) });
  el.addEventListener('keydown', e => { if (e.key === 'Enter') go(el.dataset.href); });
  const v = addView(built, { spin, pose: { ry: 0, rx: 0.06 }, float: 0.008, sway: 0.1, phase: i * 1.3 });
  v.at = (i + 1) * ROOM + WATCH_AT;
  v.world = { x: 0, y: 0, z: -v.at * U, s: U / v.dims.h, on: false }; // semua jam setinggi 1 satuan ruang
  el.addEventListener('pointerenter', () => gsap.to(v, { hover: 1, duration: 0.6, ease: 'power3.out' }));
  el.addEventListener('pointerleave', () => gsap.to(v, { hover: 0, duration: 0.7, ease: 'power3.out' }));
  return v;
}
// hanya jam pertama yang ditunggu; tiga lainnya dibangun di latar setelah halaman terbuka
views[0] = buildWatch(0);
progress(70);
await nextFrame();

/* ---------- gerak tiap frame ---------- */
rig.world = true;
camera.near = 8;
function fitCamera() {
  camera.fov = innerWidth < innerHeight ? 50 : 40;
  camera.updateProjectionMatrix();
}
fitCamera();
addEventListener('resize', fitCamera);

const look = { x: 0, y: 0, tx: 0, ty: 0 };
if (!reduced) addEventListener('pointermove', e => {
  if (e.pointerType === 'touch') return;
  look.tx = e.clientX / innerWidth - 0.5; look.ty = e.clientY / innerHeight - 0.5;
}, { passive: true });

const intro = $('#introCopy'), cue = $('#walkCue'), nav = $('#nav'), canvas = $('#stage');
let pos = P0, lastActive = -1, navSet = false;
onFrame(dt => {
  const s = span(), sc = scrollY - voyageEl.offsetTop;
  const t = clamp(sc / s, 0, 1);
  const inView = sc < s + 2;
  if (rig.active !== inView) { rig.active = inView; canvas.style.visibility = inView ? '' : 'hidden'; }

  // satu peredam di atas Lenis: awal dan akhir gerak jadi melengkung, tanpa tarikan ke titik henti
  const goal = pathAt(t);
  pos += (goal - pos) * (reduced ? 1 : 1 - Math.exp(-dt * 11));
  if (Math.abs(goal - pos) < 1e-4) pos = goal;
  look.x += (look.tx - look.x) * (1 - Math.exp(-dt * 3)); look.y += (look.ty - look.y) * (1 - Math.exp(-dt * 3));
  const calm = smooth((P_END - pos) / 2); // di ujung, kamera lurus ke bulan
  camera.position.set(look.x * 14 * calm, (-look.y * 8 + 4) * calm + 25 * (1 - calm), -pos * U);
  camera.rotation.set(look.y * -0.012 * calm, look.x * -0.03 * calm, 0);
  updateRooms(pos);

  views.forEach((v, i) => {
    if (!v) return;
    const near = v.at - pos;                    // jarak kamera ke jam
    const rise = smooth((2.5 - near) / 1.9);    // lewat titik ini jamnya naik ke atas kamera
    v.world.on = v.ready !== false && near > 0.1 && near < ROOM + 1.5;
    v.world.y = (0.2 + rise * 1.75) * U;
    v.pose.ry = -0.32 * smooth((near - 3) / 6) + rise * 0.35;
    v.pose.rx = 0.06 - rise * 0.35;
  });

  // judul besar diam di ruang; kamera menembusnya
  const k = 3.6 / Math.max(0.35, 3.6 - (pos - P0));
  const io = clamp(1 - (k - 1.5) / 3.2, 0, 1);
  intro.style.transform = `scale(${k.toFixed(4)})`;
  intro.style.opacity = io.toFixed(3);
  intro.style.visibility = io > 0 ? '' : 'hidden';
  if (cueReady) cue.style.opacity = clamp(1 - (pos - P0) * 1.6, 0, 1).toFixed(3);

  let active = 0;
  caps.forEach((c, i) => {
    const near = (i + 1) * ROOM + WATCH_AT - pos;
    c.classList.toggle('on', near < 5.6 && near > 1.35);
    if (near < 9) active = i + 1;
  });
  ensureWatch(Math.min(WATCHES.length - 1, Math.floor((pos + 3) / ROOM)));
  bar.style.transform = `scaleX(${t.toFixed(4)})`;

  const dark = pos > 4 * ROOM - 3.2 && pos < P_END - 0.6;
  vnav.classList.toggle('gone', pos > P_END - 1.2);
  vnav.classList.toggle('on-dark', dark);
  const over = sc < s + innerHeight - 60;
  nav.classList.toggle('in-voyage', over);
  if (over) { navSet = true; nav.classList.toggle('on-dark', dark); }
  else if (navSet) { navSet = false; nav.classList.remove('on-dark'); }
  if (active !== lastActive) {
    if (lastActive !== -1) { tickSound(1.3); buzz(10); }
    lastActive = active;
    vnBtns.forEach((b, i) => b.setAttribute('aria-current', String(i === active)));
  }
  settle();
  tuneQuality(dt, Math.abs(goal - pos) > 0.01);
});

// Laptop atau HP yang tidak sanggup: turunkan ketajaman kanvas bertahap, gerak tetap mulus.
// Kalau penurunan tidak mempercepat apa pun, penyebabnya bukan GPU (misalnya layar atau mode hemat
// daya yang membatasi frame), jadi ketajamannya dikembalikan dan penyesuaian berhenti.
let sum = 0, seen = 0, before = 0, settled = false, ratio = Math.min(devicePixelRatio, 1.75);
renderer.setPixelRatio(ratio);
function setRatio(r) { ratio = r; renderer.setPixelRatio(r); renderer.setSize(innerWidth, innerHeight, false); }
let lastRatio = ratio;
function tuneQuality(dt, moving) {
  if (settled || !moving || dt >= 0.05) return; // 0,05 = frame tertahan (tab tersembunyi)
  sum += dt; seen++;
  if (seen < 50) return;
  const avg = sum / seen; sum = seen = 0;
  if (before && avg > before * 0.9) { setRatio(lastRatio); settled = true; return; }
  if (avg > 0.021 && ratio > 0.8) { before = avg; lastRatio = ratio; setRatio(Math.max(0.8, ratio * 0.8)); }
  else before = 0;
}

/* ---------- satu gerakan = satu jam ---------- */
// Gulir sepelan apa pun membawa kamera sampai jam berikutnya; tidak ada berhenti di gerbang.
const inVoyage = () => scrollY < stopY(LAST) - 2;
const blocked = () => nav.classList.contains('menu-open') || document.documentElement.classList.contains('is-loading');
const nearest = () => {
  let best = 0;
  for (let i = 1; i <= LAST; i++) if (Math.abs(stopY(i) - scrollY) < Math.abs(stopY(best) - scrollY)) best = i;
  return best;
};
function step(dir) {
  const now = performance.now();
  if (now - startedAt < 1300) return false;       // gulungan beruntun tidak melompati jam
  travelTo((now < endsAt ? target : nearest()) + dir);
  return true;
}
let lastWheel = 0, peak = 0, used = false;
addEventListener('wheel', e => {
  if (e.ctrlKey || blocked()) return;
  const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
  const moving = performance.now() < endsAt;
  if (!inVoyage() && !moving && !(d < 0 && scrollY <= stopY(LAST) + 2)) return; // di koleksi: gulir biasa
  e.preventDefault(); e.stopImmediatePropagation();
  const now = performance.now(), size = Math.abs(d);
  if (now - lastWheel > 140) { used = false; peak = 0; }
  lastWheel = now;
  peak = Math.max(peak, size);
  if (size < 1) return;
  // sisa inersia trackpad mengecil terus, jadi tidak dihitung; roda mouse yang terus diputar dihitung
  if (used && (moving || size < peak * 0.9 || size < 30)) return;
  if (step(Math.sign(d))) used = true;
}, { passive: false, capture: true });

addEventListener('keydown', e => {
  if (!inVoyage() || blocked() || e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input, select, textarea')) return;
  const onWatch = e.target.closest?.('.scene-stage'), onButton = e.target.closest?.('a, button');
  let dir = 0;
  if (e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey && !onButton)) dir = 1;
  else if (e.key === 'PageUp' || (e.key === ' ' && e.shiftKey && !onButton)) dir = -1;
  else if (!onWatch && (e.key === 'ArrowDown' || e.key === 'ArrowRight')) dir = 1;
  else if (!onWatch && (e.key === 'ArrowUp' || e.key === 'ArrowLeft')) dir = -1;
  if (!dir) return;
  e.preventDefault();
  step(dir);
});

// layar sentuh: usap ke atas/bawah di mana saja, atau ke samping di luar jam (di jam = memutar)
let touch = null;
addEventListener('touchstart', e => {
  touch = e.touches.length === 1 && !blocked() ? { x: e.touches[0].clientX, y: e.touches[0].clientY, watch: !!e.target.closest('.scene-stage'), done: false, axis: '' } : null;
}, { passive: true });
addEventListener('touchmove', e => {
  if (!touch || e.touches.length > 1) return;
  const dx = e.touches[0].clientX - touch.x, dy = e.touches[0].clientY - touch.y;
  const back = dy > 0 && scrollY <= stopY(LAST) + 2;
  if (!touch.done && !inVoyage() && performance.now() >= endsAt && !back) return;
  if (e.cancelable) e.preventDefault();
  e.stopImmediatePropagation(); // kalau sampai ke Lenis, perjalanan kameranya dibatalkan
  if (!touch.axis && Math.hypot(dx, dy) > 10) touch.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
  if (touch.done || !touch.axis || (touch.axis === 'x' && touch.watch)) return;
  const d = touch.axis === 'x' ? dx : dy;
  if (Math.abs(d) > 22) { touch.done = true; step(d < 0 ? 1 : -1); }
}, { passive: false, capture: true });
const endTouch = () => { touch = null; };
addEventListener('touchend', endTouch); addEventListener('touchcancel', endTouch);

// Kalau layar berhenti di antara dua jam karena sebab lain (scrollbar, ukuran jendela berubah),
// kamera melanjutkan sendiri ke perhentian terdekat.
let restY = 0, restAt = 0;
function settle() {
  const now = performance.now();
  if (Math.abs(scrollY - restY) > 0.5) { restY = scrollY; restAt = now; return; }
  if (now < endsAt + 60 || now - restAt < 220 || touch || blocked() || !inVoyage()) return;
  const i = nearest();
  if (Math.abs(stopY(i) - scrollY) > 2) travelTo(i);
}

/* ---------- mulai ---------- */
let cueReady = reduced;
setupReveals();
start({
  onReveal() {
    if (!reduced) {
      gsap.timeline({ delay: 0.35 })
        .from($$('.wi', intro), { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.08 })
        .from('[data-intro]', { autoAlpha: 0, y: 14, duration: 0.8, ease: 'power3.out', stagger: 0.1, onComplete: () => { cueReady = true; } }, 0.2)
        .from('.voyage-nav', { autoAlpha: 0, y: 20, duration: 0.8, ease: 'power3.out' }, 0.4);
    }
    loadRest();
  },
});

// Jam dan ruang lain disiapkan satu per satu saat browser senggang; kalau pengunjung
// lebih cepat, jam berikutnya disiapkan saat itu juga.
const building = new Map([[0, Promise.resolve()]]);
function ensureWatch(i) {
  if (i < 0 || i >= WATCHES.length) return null;
  if (!building.has(i)) building.set(i, (async () => {
    const tex = roomReady(i + 1);
    const v = buildWatch(i);
    v.ready = false;
    views[i] = v;
    await Promise.all([tex, uploadTextures([v.built.root])]);
    const r = v.built.root;
    r.visible = true;
    const warm = renderer.compileAsync(r, camera, scene);
    r.visible = false;
    try { await warm; } catch { /* lanjut */ }
    v.ready = true;
  })());
  return building.get(i);
}
const idle = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 200)));
async function loadRest() {
  await wait(1600); // biarkan tirai dan judul selesai bergerak dulu
  for (let i = 1; i < WATCHES.length; i++) { await idle(); await ensureWatch(i); }
}
// dipakai untuk pengujian
window.kala.hero = { stopY, get target() { return target; }, get moving() { return performance.now() < endsAt; }, get pos() { return pos; }, views, travelTo, pathAt, renderer, scene, camera, get ratio() { return ratio; }, ready: () => Promise.all(WATCHES.map((_, i) => ensureWatch(i))) };
