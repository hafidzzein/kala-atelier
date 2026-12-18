// Halaman galeri: berjalan ke samping melewati empat ruang. Tiap ruang punya
// lapisan paralaks sendiri, jamnya bisa diseret, dan sekali klik membuka halamannya.
import { $, $$, gsap, ScrollTrigger, reduced, progress, nextFrame, waitFonts, addView, Spin, start, setupReveals, onFrame, go, lenis, uploadTextures, tickSound, buzz, renderer, scene, camera } from './stage.js';
import { buildAnalog, buildDigital } from './watch.js';
import { WATCHES, PRESETS, rupiah } from './data.js';

/* ---------- lapisan ruang ---------- */
// gelombang SVG yang bisa diulang tanpa sambungan
function wave(amp, len, y, phase = 0, w = 2400, h = 400) {
  let d = `M0 ${h} L0 ${y}`;
  for (let x = 0; x < w; x += len) {
    const a = (x / len) % 2 ? -amp : amp;
    d += ` Q${x + len / 2} ${y + a + phase} ${x + len} ${y}`;
  }
  return d + ` L${w} ${h} Z`;
}
const svgLayer = (paths, cls = '') => `<svg class="layer-svg ${cls}" viewBox="0 0 2400 400" preserveAspectRatio="none" aria-hidden="true">${paths}</svg>`;
const dots = (n, seed, cls) => {
  let s = seed, out = '';
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < n; i++) out += `<i class="${cls}" style="left:${(rnd() * 100).toFixed(1)}%;top:${(rnd() * 100).toFixed(1)}%;--s:${(0.4 + rnd()).toFixed(2)};--d:${(rnd() * 6).toFixed(1)}s"></i>`;
  return out;
};

const THEMES = {
  sagara: [
    [0.08, '<div class="sky"></div><div class="haze"></div>'],
    [0.3, svgLayer(`<path d="${wave(16, 240, 150)}" fill="#8b9c97"/>`, 'far')],
    [0.55, svgLayer(`<path d="${wave(22, 320, 210, 4)}" fill="#6c817d"/><path d="${wave(10, 160, 236)}" fill="#5c716e" opacity=".7"/>`, 'mid')],
    [0.85, svgLayer(`<path d="${wave(26, 420, 300)}" fill="#d9cdb8"/><path d="${wave(8, 210, 318)}" fill="#cbbda5"/>`, 'near')],
  ],
  embun: [
    [0.08, '<div class="sky"></div><div class="halo"></div>'],
    [0.28, svgLayer(`<path d="${wave(40, 600, 170)}" fill="#a9b29c"/>`, 'far')],
    [0.5, svgLayer(`<path d="${wave(30, 460, 230, 6)}" fill="#909b84"/>`, 'mid')],
    [0.8, svgLayer(`<path d="${wave(24, 380, 300)}" fill="#7b876f"/>`, 'near')],
    [1.25, `<div class="drops">${dots(14, 7, 'drop')}</div>`],
  ],
  fajar: [
    [0.06, '<div class="sky"></div>'],
    [0.18, '<div class="sun"></div>'],
    [0.42, '<div class="frames"><i></i><i></i><i></i></div>'],
    [0.85, svgLayer(`<path d="${wave(34, 700, 280)}" fill="#b9805a"/><path d="${wave(18, 520, 318, 3)}" fill="#a26d4b"/>`, 'near')],
  ],
  malam: [
    [0.05, `<div class="sky"></div><div class="stars">${dots(70, 11, 'star')}</div>`],
    [0.16, '<div class="moon"></div>'],
    [0.5, '<div class="grid-floor"></div>'],
    [1.2, `<div class="motes">${dots(10, 23, 'mote')}</div>`],
  ],
};

const trackBg = $('#trackBg'), trackFg = $('#trackFg');
trackBg.insertAdjacentHTML('beforeend', WATCHES.map(w => `
  <div class="scene scene-${w.slug}${w.dark ? ' is-dark' : ''}">
    ${THEMES[w.slug].map(([d, html]) => `<div class="layer" data-depth="${d}">${html}</div>`).join('')}
    <div class="layer" data-depth="0.7"><span class="scene-word">${w.name}</span></div>
  </div>`).join(''));
trackFg.insertAdjacentHTML('beforeend', WATCHES.map(w => `
  <article class="scene scene-${w.slug}${w.dark ? ' is-dark' : ''}" aria-labelledby="sc-${w.slug}">
    <div class="scene-stage" data-href="jam.html?m=${w.slug}" tabindex="0" role="link"
         aria-label="${w.name}, jam ${w.kind.toLowerCase()}. Seret untuk memutar ke segala arah, tekan Enter untuk membuka halamannya."></div>
    <div class="scene-cap">
      <p class="scene-no">${w.no} · ${w.kind}</p>
      <h2 id="sc-${w.slug}">${w.name}</h2>
      <p class="scene-tag">${w.tagline}</p>
      <div class="scene-foot">
        <span class="scene-price">${rupiah(w.price)}</span>
        <a class="btn ${w.dark ? 'solid' : 'line'} small" href="jam.html?m=${w.slug}">Lihat ${w.name}
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></a>
      </div>
    </div>
    <p class="scene-drag" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/></svg>Seret jamnya</p>
  </article>`).join(''));

const scenes = $$('.scene', trackFg);
const bgScenes = $$('.scene', trackBg);
const names = ['Galeri', ...WATCHES.map(w => w.name)];
const vnav = $('#voyageNav');
vnav.innerHTML = `<div class="vn-line"><i id="vnBar"></i></div>` +
  names.map((n, i) => `<button type="button" data-go="${i}"><span>${String(i).padStart(2, '0')}</span>${n}</button>`).join('');
const vnBtns = $$('button', vnav);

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

/* ---------- jam ---------- */
await waitFonts();
progress(15);
await nextFrame();
const views = [];
const wait = ms => new Promise(r => setTimeout(r, ms));
async function buildRoom(i) {
  const w = WATCHES[i];
  const stageEl = $('.scene-stage', scenes[i + 1]);
  const built = w.model === 'digital' ? buildDigital() : buildAnalog(PRESETS[w.model]);
  const spin = new Spin();
  spin.attach(stageEl, { onTap: () => { gsap.to(v, { hover: 2.4, duration: 0.6, ease: 'power2.in' }); go(stageEl.dataset.href); } });
  stageEl.addEventListener('keydown', e => { if (e.key === 'Enter') go(stageEl.dataset.href); });
  const v = addView(built, { anchor: stageEl, spin, pose: { ry: -0.2, rx: 0.12 }, float: 0.012, sway: 0.12, phase: i * 1.3 });
  v.enter = 0;
  stageEl.addEventListener('pointerenter', () => gsap.to(v, { hover: 1, duration: 0.6, ease: 'power3.out' }));
  stageEl.addEventListener('pointerleave', () => gsap.to(v, { hover: 0, duration: 0.7, ease: 'power3.out' }));
  views[i] = v;
  return v;
}
// hanya jam pertama yang ditunggu; tiga lainnya dibangun di latar setelah halaman terbuka
await buildRoom(0);
progress(70);
await nextFrame();

/* ---------- perjalanan ke samping ---------- */
const N = scenes.length;
const travel = () => (N - 1) * innerWidth;
const move = gsap.to([trackBg, trackFg], {
  x: () => -travel(), ease: 'none',
  scrollTrigger: {
    trigger: '.voyage', start: 'top top', end: 'bottom bottom',
    scrub: reduced ? true : 0.9, invalidateOnRefresh: true,
    snap: reduced ? false : { snapTo: 1 / (N - 1), duration: { min: 0.35, max: 0.8 }, delay: 0.15, ease: 'power2.inOut' },
  },
});
const st = move.scrollTrigger;
vnBtns.forEach(b => b.addEventListener('click', () => {
  const y = st.start + (st.end - st.start) * (+b.dataset.go / (N - 1));
  lenis ? lenis.scrollTo(y, { duration: 1.6, easing: t => 1 - Math.pow(1 - t, 4) }) : scrollTo(0, y);
}));

const layers = bgScenes.map(sc => $$('.layer', sc).map(el => ({ el, depth: +el.dataset.depth })));
const nav = $('#nav');
const voyageEl = $('.voyage');
let navSet = false;
const bar = $('#vnBar');
let lastActive = -1;
onFrame(() => {
  const W = innerWidth;
  const tx = gsap.getProperty(trackFg, 'x');
  scenes.forEach((sc, i) => {
    const off = i * W + tx; // posisi kiri ruang terhadap layar, 0 saat tepat di tengah
    if (Math.abs(off) > W * 1.2) return;
    if (!reduced) layers[i].forEach(l => { l.el.style.transform = `translate3d(${(-off * (1 - l.depth)).toFixed(1)}px,0,0)`; });
    const v = views[i - 1];
    if (v) v.pose.ry = -0.2 + (off / W) * 1.1; // jam berbelok saat datang dari samping
  });
  // tema nav mengikuti ruang yang sedang tampil selama galeri masih menutupi bagian atas layar
  const vb = voyageEl.getBoundingClientRect();
  const over = vb.top <= 60 && vb.bottom > 60;
  if (over) { navSet = true; nav.classList.toggle('on-dark', scenes[Math.round(clamp01(-tx / ((N - 1) * W)) * (N - 1))].classList.contains('is-dark')); }
  else if (navSet) { navSet = false; nav.classList.remove('on-dark'); }
  const p = clamp01(-tx / ((N - 1) * W));
  // ruang berikutnya yang akan didatangi harus sudah punya jam
  ensureRoom(Math.min(N - 2, Math.ceil(p * (N - 1) + 0.15) - 1));
  bar.style.transform = `scaleX(${p.toFixed(4)})`;
  const active = Math.round(p * (N - 1));
  if (active !== lastActive) {
    if (lastActive !== -1) { tickSound(1.3); buzz(10); }
    lastActive = active;
    vnBtns.forEach((b, i) => b.setAttribute('aria-current', i === active ? 'true' : 'false'));
    vnav.classList.toggle('on-dark', scenes[active].classList.contains('is-dark'));
  }
});
const clamp01 = x => Math.min(1, Math.max(0, x));

// Tab ke jam di ruang lain: bawa layar ke ruang itu agar fokus tidak tersangkut di luar layar
trackFg.addEventListener('focusin', e => {
  const sc = e.target.closest('.scene');
  const i = scenes.indexOf(sc);
  if (i < 0 || !st.isActive && scrollY > st.end) return;
  const y = st.start + (st.end - st.start) * (i / (N - 1));
  if (Math.abs(scrollY - y) < innerHeight * 0.4) return;
  lenis ? lenis.scrollTo(y, { duration: 1.1, immediate: reduced }) : scrollTo(0, y);
  // browser menggeser panel yang di-overflow; kembalikan agar hanya gerak GSAP yang berlaku
  $$('.voyage-layer').forEach(l => { l.scrollLeft = 0; });
});
$$('.voyage-layer').forEach(l => l.addEventListener('scroll', () => { l.scrollLeft = 0; }));

setupReveals();
start({
  onReveal() {
    if (!reduced) {
      const tl = gsap.timeline({ delay: 0.35 });
      tl.from($$('.wi', $('.intro-copy h1')), { yPercent: 110, duration: 1.3, ease: 'expo.out', stagger: 0.08 })
        .from('.intro-logo', { autoAlpha: 0, scale: 0.8, rotate: -40, duration: 1.4, ease: 'expo.out' }, 0)
        .from('[data-intro]', { autoAlpha: 0, y: 14, duration: 0.8, ease: 'power3.out', stagger: 0.1 }, 0.2)
        .from('.voyage-nav', { autoAlpha: 0, y: 20, duration: 0.8, ease: 'power3.out' }, 0.4);
    }
    reveal(views[0], 0.3);
    loadRest();
  },
});

function reveal(v, delay = 0) {
  if (!v) return;
  if (reduced) v.enter = 1; else gsap.to(v, { enter: 1, duration: 1.6, ease: 'expo.out', delay });
}
// Jam lain dibangun satu per satu saat browser senggang. Kalau pengunjung sudah
// menuju ruangnya lebih dulu, jam itu dibangun saat itu juga.
const building = new Map();
function ensureRoom(i) {
  if (i < 0 || i >= WATCHES.length) return null;
  if (!building.has(i)) building.set(i, (async () => {
    const v = await buildRoom(i);
    await uploadTextures([v.built.root]);
    v.built.root.visible = true;
    try { await (renderer.compileAsync ? renderer.compileAsync(scene, camera) : renderer.compile(scene, camera)); } catch { /* lanjut */ }
    v.built.root.visible = false;
    reveal(v);
    return v;
  })());
  return building.get(i);
}
building.set(0, Promise.resolve(views[0]));
const idle = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 1500 }) : setTimeout(r, 200)));
async function loadRest() {
  await wait(1600); // biarkan tirai dan judul selesai bergerak dulu
  for (let i = 1; i < WATCHES.length; i++) {
    await idle();
    await ensureRoom(i);
  }
}
