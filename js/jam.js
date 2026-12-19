// Halaman detail satu jam: pembuka, cara kerja (jam terurai), isi jam (komponen dan spesifikasi).
import { $, $$, clamp, gsap, reduced, progress, nextFrame, waitFonts, addView, setAnchor, Spin, start, setupReveals, onFrame, afterFrame, project, renderer, rig } from './stage.js';
import { loadBackdrop, ROOM, U } from './ruang.js';
import { buildFor } from './smart.js';
import { WATCHES, PRESETS, PART_INFO, bySlug, rupiah } from './data.js';

const slug = new URLSearchParams(location.search).get('m');
const w = bySlug(slug) || WATCHES[0];
if (!bySlug(slug)) {
  // slug salah atau kosong: tampilkan Sagara dan beri tahu
  const t = document.getElementById('toast');
  setTimeout(() => { t.textContent = slug ? `Watch “${slug}” does not exist, showing Sagara.` : 'Showing Sagara.'; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 4200); }, 1800);
}
const idx = WATCHES.indexOf(w);

/* ---------- isi halaman ---------- */
document.title = `${w.name} · ${w.kind} · Kala Atelier`;
$$('.nav-links a').forEach(a => { if (a.getAttribute('href') === `jam.html?m=${w.slug}`) a.setAttribute('aria-current', 'page'); });
document.body.dataset.room = w.slug;
if (w.dark) { document.body.classList.add('is-night'); $$('.j-hero, .j-intro, .j-next').forEach(s => s.classList.add('dark')); }
$('#jIndex').innerHTML = `<b>${w.no}</b> / 0${WATCHES.length}`;
$('#jType').textContent = w.type;
$('#jName').textContent = w.name;
$('#jTag').textContent = w.tagline;
$('#jPrice').textContent = rupiah(w.price);
const rakitBtn = $('#jRakit');
rakitBtn.href = `rakit.html?dari=${w.slug}`;
$('#jIntro').textContent = w.intro;
$('#jFacts').innerHTML = w.facts.map(([k, v]) => `<div data-reveal><dt>${k}</dt><dd>${v}</dd></div>`).join('');
$('#jKerjaTitle').innerHTML = `How <em>${w.name}</em> works.`;
const card = (s, i) => `<li class="how"><span class="how-no" aria-hidden="true">${i + 1}</span><div><h3>${s.title}</h3><p>${s.text}</p></div></li>`;
$('#howA').innerHTML = w.how.slice(0, 3).map(card).join('');
$('#howB').innerHTML = w.how.slice(3).map((s, i) => card(s, i + 3)).join('');
$('#jSpecs').innerHTML = w.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
$('#jCare').textContent = w.care;
const next = WATCHES[(idx + 1) % WATCHES.length];
$('#jNext').href = `jam.html?m=${next.slug}`;
$('#jNextName').textContent = next.name;
$('#jNextKind').textContent = next.type;
$('#jOthers').innerHTML = WATCHES.map(o => o === w
  ? `<span class="other is-here" aria-current="page">${o.no} ${o.name}</span>`
  : `<a class="other" href="jam.html?m=${o.slug}">${o.no} ${o.name}</a>`).join('');
const label = `The ${w.name} watch in 3D. Drag, or use the arrow keys, to turn it.`;
['#heroAnchor', '#kerjaAnchor'].forEach(s => $(s).setAttribute('aria-label', label));

/* ---------- tab isi jam (hanya terlihat di layar sempit) ---------- */
const tabs = $$('.inside-tabs button');
function pickTab(tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', String(on));
    t.tabIndex = on ? 0 : -1;
    $('#' + t.getAttribute('aria-controls')).classList.toggle('is-on', on);
  });
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => pickTab(t));
  t.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const next = tabs[1 - i];
    pickTab(next); next.focus();
  });
});

/* ---------- model ---------- */
// ruang yang sama dengan di galeri; kalau gagal dimuat, halaman tetap jalan dengan warna polosnya
const roomLoad = loadBackdrop(idx + 1, renderer).catch(err => { console.warn('Ruang tidak termuat', err); return null; });
await waitFonts();
progress(30);
await nextFrame();
const built = buildFor(w, PRESETS[w.model]);
progress(70);
await nextFrame();

const spin = new Spin();
['#heroAnchor', '#kerjaAnchor'].forEach(s => spin.attach($(s)));
const v = addView(built, { anchor: $('#heroAnchor'), spin, float: 0.008 });
v.enter = 0;

$('#jParts').innerHTML = built.parts.map((p, i) => `
  <li class="part">
    <span class="part-no">${String(i + 1).padStart(2, '0')}</span>
    <h3>${p.label}</h3>
    <p>${PART_INFO[p.label] || p.sub}</p>
  </li>`).join('');

/* ---------- latar ruang ---------- */
const room = await roomLoad;
if (room) { rig.backdrop = room; document.body.classList.add('has-room'); }
const navEl = $('#nav'), darkSecs = $$('.dark');
let camAt = null, glow = 1, moon = 1;
function updateRoom(dt) {
  const H = innerHeight;
  // nav mengikuti bagian yang ada di bawahnya
  navEl.classList.toggle('on-dark', darkSecs.some(s => { const r = s.getBoundingClientRect(); return r.top <= 44 && r.bottom > 44; }));
  if (!room) return;
  // mulai persis di titik henti galeri, lalu masuk pelan sepanjang halaman
  const p = clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - H), 0, 1);
  const goal = (idx === 0 ? 4.2 : 3.9) + 3.1 * p;   // ruang Sagara: lewati bibir lantai di tepi bawah layar
  camAt = camAt === null || reduced ? goal : camAt + (goal - camAt) * (1 - Math.exp(-dt * 6));
  room.camera.position.set(0, 4, -((idx + 1) * ROOM + camAt) * U);
  // lampu ruang diredupkan selama cara kerja dan komponen
  const a = $('.j-kerja').getBoundingClientRect().top, b = $('.j-inside').getBoundingClientRect().bottom;
  const want = a < H * 0.8 && b > H * 0.35 ? (w.dark ? 0.2 : 0.13) : 1;
  glow += (want - glow) * (reduced ? 1 : 1 - Math.exp(-dt * 5));
  // bulan hanya menyala saat jamnya yang jadi pusat, supaya tidak menabrak teks
  const wantMoon = scrollY < H * 0.45 ? 1 : 0.02;
  moon += (wantMoon - moon) * (reduced ? 1 : 1 - Math.exp(-dt * 5));
  room.light(glow, moon);
}

/* ---------- koreografi ---------- */
let mode = 'hero', opened = true;
const heroP = { p: 0 }, urai = { e: 0 };
const anchors = { hero: $('#heroAnchor'), kerja: $('#kerjaAnchor') };
const kerjaEl = $('.j-kerja'), uraiBtn = $('#uraiBtn');
function explodeTo(e, duration) {
  gsap.to(urai, { e, duration: reduced ? 0 : duration, ease: 'power3.inOut', overwrite: true });
}
function setMode(m) {
  if (mode === m) return;
  mode = m;
  const wasHidden = !built.root.visible;
  setAnchor(v, anchors[m]);
  v.fit = m === 'kerja' ? 'case' : 'whole';
  if (wasHidden && !reduced) { v.cur = null; v.glide = 0; v.enter = 0; gsap.to(v, { enter: 1, duration: 1.1, ease: 'expo.out', overwrite: true }); }
  // begitu bagiannya masuk layar, jam terurai sendiri; tidak perlu digulir
  if (m === 'kerja') explodeTo(opened ? 1 : 0, 1.7); else explodeTo(0, 0.6);
}
function pickMode() {
  const top = kerjaEl.getBoundingClientRect().top, H = innerHeight;
  if (top <= H * 0.55) return 'kerja';
  return top > H * 0.75 ? 'hero' : mode;   // jeda kecil agar tidak bolak-balik di batasnya
}
uraiBtn.addEventListener('click', () => {
  opened = !opened;
  uraiBtn.textContent = opened ? 'Reassemble' : 'Take it apart';
  explodeTo(opened ? 1 : 0, 1.2);
});
if (!reduced) gsap.to(heroP, { p: 1, ease: 'none', scrollTrigger: { trigger: '.j-hero', start: 'top top', end: 'bottom top', scrub: 1 } });

/* ---------- nomor di komponen ---------- */
const pinsEl = $('#labels');
pinsEl.innerHTML = w.how.map((s, i) => `<div class="pin"><i class="dot"></i><i class="stem"></i><b>${i + 1}</b></div>`).join('');
const pins = $$('.pin', pinsEl).map((el, i) => {
  const part = built.parts.find(p => p.label === w.how[i].part);
  if (!part) throw new Error(`Part "${w.how[i].part}" is missing from the ${w.name} model`);
  return { el, part, stem: $('.stem', el), no: $('b', el) };
});
const howEls = $$('.how');
function focusHow(i) {
  kerjaEl.classList.toggle('has-focus', i >= 0);
  howEls.forEach((el, j) => el.classList.toggle('is-on', j === i));
  pins.forEach((p, j) => { p.el.classList.toggle('is-on', j === i); p.el.classList.toggle('is-dim', i >= 0 && j !== i); });
}
// layar sempit: kartu hanya berisi judul, penjelasan yang dipilih tampil selebar layar di bawahnya
const narrow = matchMedia('(max-width: 900px)'), detail = $('#howDetail');
let picked = 0;
function pick(i) {
  picked = i;
  detail.textContent = w.how[i].text;
  focusHow(i);
  howEls.forEach((el, j) => el.setAttribute('aria-pressed', String(j === i)));
}
function layoutHow() {
  howEls.forEach(el => {
    if (narrow.matches) { el.tabIndex = 0; el.setAttribute('role', 'button'); }
    else ['tabindex', 'role', 'aria-pressed'].forEach(a => el.removeAttribute(a));
  });
  if (narrow.matches) pick(picked); else focusHow(-1);
}
narrow.addEventListener('change', layoutHow);
layoutHow();
howEls.forEach((el, i) => {
  el.addEventListener('click', () => { if (narrow.matches) pick(i); });
  el.addEventListener('keydown', e => { if (narrow.matches && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(i); } });
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse' && !narrow.matches) focusHow(i); });
  el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !narrow.matches) focusHow(-1); });
  el.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && !narrow.matches) focusHow(el.classList.contains('is-on') ? -1 : i); });
});

let pinsShown = false;
function placePins() {
  const on = mode === 'kerja' && !!v.cur && v.cur.e > 0.45 && built.root.visible;
  if (on !== pinsShown) { pinsShown = on; pinsEl.classList.toggle('is-shown', on); }
  if (!on) return;
  const a = anchors.kerja.getBoundingClientRect(), GAP = 38;
  const pts = pins.map(n => ({ n, ...project(n.part.obj) })).sort((p, q) => p.x - q.x);
  // nomor bergantian di atas dan di bawah jam, digeser bila terlalu rapat
  for (const side of [0, 1]) {
    const row = pts.filter((_, i) => i % 2 === side), y = side ? a.bottom - 16 : a.top + 16;
    row.forEach((p, i) => { p.nx = i ? Math.max(p.x, row[i - 1].nx + GAP) : p.x; });
    for (const p of row) {
      const dx = p.nx - p.x, dy = y - p.y, len = Math.max(0, Math.hypot(dx, dy) - 15);
      p.n.el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
      p.n.stem.style.height = len + 'px';
      p.n.stem.style.transform = `rotate(${Math.atan2(-dx, dy).toFixed(4)}rad)`;
      p.n.no.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
    }
  }
}

onFrame((dt, t) => {
  updateRoom(dt);
  setMode(pickMode());
  const e = urai.e;
  v.explode = e;
  if (mode === 'hero') {
    const p = heroP.p;
    v.pose.ry = -0.45 + p * 1.3 + (reduced ? 0 : Math.sin(t * 0.3) * 0.08);
    v.pose.rx = 0.08 + p * 0.12; v.pose.zoom = 1;
  } else {
    v.pose.zoom = 1 + 0.28 * e;
    v.pose.ry = -0.35 - 0.7 * e + (reduced ? 0 : Math.sin(t * 0.25) * 0.04);
    v.pose.rx = 0.12 + 0.1 * e;
  }
});
// nomor dihitung setelah jam ditempatkan pada frame yang sama
afterFrame(placePins);

setupReveals();
start({
  onReveal() {
    if (reduced) { v.enter = 1; return; }
    const tl = gsap.timeline({ delay: 0.1 });
    tl.from($$('.wi', $('#jName')), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.06 }, 0.15)
      .from('.j-hero [data-intro], .j-top', { autoAlpha: 0, y: 14, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.3)
      .to(v, { enter: 1, duration: 1.8, ease: 'expo.out' }, 0.1);
  },
});
