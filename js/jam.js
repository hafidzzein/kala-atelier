// Halaman detail satu jam: pembuka, cara kerja, bedah mesin, komponen, spesifikasi.
import { $, $$, clamp, gsap, ScrollTrigger, reduced, progress, nextFrame, waitFonts, addView, setAnchor, Spin, start, setupReveals, onFrame, afterFrame, project } from './stage.js';
import { buildAnalog, buildDigital } from './watch.js';
import { WATCHES, PRESETS, PART_INFO, bySlug, rupiah } from './data.js';

const slug = new URLSearchParams(location.search).get('m');
const w = bySlug(slug) || WATCHES[0];
if (!bySlug(slug)) {
  // slug salah atau kosong: tampilkan Sagara dan beri tahu
  const t = document.getElementById('toast');
  setTimeout(() => { t.textContent = slug ? `Jam “${slug}” tidak ada, menampilkan Sagara.` : 'Menampilkan Sagara.'; t.classList.add('show'); setTimeout(() => t.classList.remove('show'), 4200); }, 1800);
}
const idx = WATCHES.indexOf(w);

/* ---------- isi halaman ---------- */
document.title = `${w.name} · ${w.kind} · Kala Atelier`;
$$('.nav-links a').forEach(a => { if (a.getAttribute('href') === `jam.html?m=${w.slug}`) a.setAttribute('aria-current', 'page'); });
if (w.dark) { document.body.classList.add('is-night'); $('.j-hero').classList.add('dark'); $('.j-intro').classList.add('dark'); }
$('#jWord').textContent = w.name;
$('#jIndex').innerHTML = `<b>${w.no}</b> / 0${WATCHES.length}`;
$('#jType').textContent = w.type;
$('#jName').textContent = w.name;
$('#jTag').textContent = w.tagline;
$('#jPrice').textContent = rupiah(w.price);
const rakitBtn = $('#jRakit');
if (w.model === 'digital') { rakitBtn.textContent = 'Rakit jam analog'; rakitBtn.href = 'rakit.html'; }
else rakitBtn.href = `rakit.html?dari=${w.slug}`;
$('#jIntro').textContent = w.intro;
$('#jFacts').innerHTML = w.facts.map(([k, v]) => `<div data-reveal><dt>${k}</dt><dd>${v}</dd></div>`).join('');
$('#jStoryTitle').innerHTML = `Bagaimana <em>${w.name}</em> bekerja.`;
$('#jSteps').innerHTML = w.steps.map((s, i) => `
  <article class="step" data-step="${i}">
    <span class="step-no">0${i + 1}</span>
    <h3>${s.title}</h3>
    <p>${s.text}</p>
  </article>`).join('');
$('#stepDots').innerHTML = w.steps.map(() => '<li></li>').join('');
$('#jSpecs').innerHTML = w.specs.map(([k, v]) => `<div data-reveal><dt>${k}</dt><dd>${v}</dd></div>`).join('');
$('#jCare').textContent = w.care;
const next = WATCHES[(idx + 1) % WATCHES.length];
$('#jNext').href = `jam.html?m=${next.slug}`;
$('#jNextName').textContent = next.name;
$('#jNextKind').textContent = next.type;
$('#jOthers').innerHTML = WATCHES.map(o => o === w
  ? `<span class="other is-here" aria-current="page">${o.no} ${o.name}</span>`
  : `<a class="other" href="jam.html?m=${o.slug}">${o.no} ${o.name}</a>`).join('');
const label = `Jam ${w.name} dalam 3D. Seret, atau pakai tombol panah, untuk memutarnya.`;
['#heroAnchor', '#storyAnchor', '#bedahAnchor'].forEach(s => $(s).setAttribute('aria-label', label));

/* ---------- model ---------- */
await waitFonts();
progress(30);
await nextFrame();
const built = w.model === 'digital' ? buildDigital() : buildAnalog(PRESETS[w.model]);
progress(70);
await nextFrame();

const spin = new Spin();
['#heroAnchor', '#storyAnchor', '#bedahAnchor'].forEach(s => spin.attach($(s)));
const v = addView(built, { anchor: $('#heroAnchor'), spin, float: 0.008 });
v.enter = 0;

$('#jParts').innerHTML = built.parts.map((p, i) => `
  <li class="part" data-reveal>
    <span class="part-no">${String(i + 1).padStart(2, '0')}</span>
    <h3>${p.label}</h3>
    <p class="part-sub">${p.sub}</p>
    <p>${PART_INFO[p.label] || ''}</p>
  </li>`).join('');

/* ---------- koreografi ---------- */
let mode = 'hero', step = 0;
const heroP = { p: 0 }, bedah = { e: 0 };
const anchors = { hero: $('#heroAnchor'), story: $('#storyAnchor'), bedah: $('#bedahAnchor') };
function setMode(m) {
  if (mode === m) return;
  mode = m;
  const wasHidden = !built.root.visible;
  setAnchor(v, anchors[m]);
  v.fit = m === 'bedah' ? 'case' : 'whole';
  if (wasHidden && !reduced) { v.cur = null; v.glide = 0; v.enter = 0; gsap.to(v, { enter: 1, duration: 1.3, ease: 'expo.out', overwrite: true }); }
}
// bagian aktif = bagian yang memotong garis tengah layar
const secEls = { story: $('.j-story'), bedah: $('.j-bedah') };
function pickMode() {
  const mid = innerHeight * 0.5;
  for (const m of ['bedah', 'story']) {
    const r = secEls[m].getBoundingClientRect();
    if (r.top <= mid && r.bottom > mid) return m;
  }
  const s = secEls.story.getBoundingClientRect();
  if (s.top > mid) return 'hero';
  return mode;
}

if (!reduced) {
  gsap.to(heroP, { p: 1, ease: 'none', scrollTrigger: { trigger: '.j-hero', start: 'top top', end: 'bottom top', scrub: 1 } });
  gsap.to('#jWord', { xPercent: -18, ease: 'none', scrollTrigger: { trigger: '.j-hero', start: 'top top', end: 'bottom top', scrub: 1 } });
}
gsap.to(bedah, {
  e: 1, ease: 'power1.inOut',
  scrollTrigger: { trigger: '.j-bedah', start: 'top top', end: 'bottom bottom', scrub: reduced ? true : 1.2 },
});

// langkah cara kerja
const stepEls = $$('.step'), dots = $$('#stepDots li');
function setStep(i) {
  step = i;
  stepEls.forEach((el, j) => el.classList.toggle('is-active', j === i));
  dots.forEach((el, j) => el.classList.toggle('is-active', j === i));
}
const narrowNow = matchMedia('(max-width: 900px)').matches;
stepEls.forEach((el, i) => ScrollTrigger.create({
  trigger: el, start: narrowNow ? 'bottom 96%' : 'top 62%', end: narrowNow ? 'bottom 52%' : 'bottom 62%',
  onToggle: self => { if (self.isActive) setStep(i); },
}));
setStep(0);

/* ---------- label bedah ---------- */
const labelsEl = $('#labels');
labelsEl.innerHTML = built.parts.map(p => `<div class="lbl"><i class="dot"></i><i class="stem"></i><div class="txt"><b>${p.label}</b><span>${p.sub}</span></div></div>`).join('');
const labelNodes = $$('.lbl', labelsEl).map((el, i) => ({ el, part: built.parts[i], stem: $('.stem', el), txt: $('.txt', el) }));
const bar = $('#explodeBar');
let labelsShown = false, measuredW = 0, tierStep = 48;

function placeLabels() {
  const on = mode === 'bedah' && v.cur && v.cur.e > 0.42 && built.root.visible;
  if (!on) {
    if (labelsShown) { labelNodes.forEach(n => { n.el.style.opacity = '0'; }); labelsShown = false; }
    return;
  }
  labelsShown = true;
  const W = innerWidth, ar = anchors.bedah.getBoundingClientRect();
  // ukur sekali (dan ulang saat lebar layar berubah) agar jarak mengikuti ukuran teks sebenarnya
  if (measuredW !== W) {
    labelNodes.forEach(n => { n.w = n.txt.offsetWidth; n.h = n.txt.offsetHeight; });
    tierStep = Math.max(...labelNodes.map(n => n.h)) + 10;
    measuredW = W;
  }
  const pts = labelNodes.map(n => ({ n, ...project(n.part.obj) })).sort((a, b) => a.x - b.x);
  // tiap baris punya dua tingkat; label ditaruh di tingkat yang ruang mendatarnya masih cukup
  const PAD = 18;
  const rows = [[], []];                      // isi: { x, w } label terakhir per tingkat
  const fits = (slot, q) => !slot || (q.x - q.n.w / 2) - (slot.x + slot.w / 2) >= PAD;
  let pref = 0;
  pts.forEach(q => {
    let pick = null;
    for (const r of [pref, 1 - pref]) {
      for (let t = 0; t < 2; t++) if (fits(rows[r][t], q)) { pick = [r, t]; break; }
      if (pick) break;
    }
    if (!pick) {
      // semua tingkat penuh: pakai yang labelnya paling jauh di kiri agar tumpang tindihnya paling kecil
      let best = [pref, 0], gap = -1e9;
      for (const r of [0, 1]) for (let t = 0; t < 2; t++) {
        const sl = rows[r][t]; const g = sl ? (q.x - q.n.w / 2) - (sl.x + sl.w / 2) : 1e9;
        if (g > gap) { gap = g; best = [r, t]; }
      }
      pick = best;
    }
    const [r, tier] = pick;
    rows[r][tier] = { x: q.x, w: q.n.w };
    pref = 1 - r;
    const up = r === 0, n = q.n;
    const row = up ? ar.top + 52 - tier * tierStep : ar.bottom - 6 + tier * tierStep;
    const len = Math.max(12, up ? q.y - row : row - q.y);
    n.el.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px)`;
    n.stem.style.top = up ? `-${len}px` : '0px';
    n.stem.style.height = len + 'px';
    n.txt.style.top = up ? `-${len + n.h + 6}px` : `${len + 6}px`;
    n.el.style.opacity = '1';
  });
}

// di layar sempit jam menempel di atas, jadi teks langkah memudar sebelum masuk ke area jam
const narrow = matchMedia('(max-width: 900px)');
function fadeSteps() {
  if (!narrow.matches || mode !== 'story') return;
  const H = innerHeight, stageBottom = 56 + H * 0.46;
  stepEls.forEach(el => {
    const r = el.querySelector('h3').getBoundingClientRect();
    const o = clamp((r.top - stageBottom + 10) / (H * 0.1), 0, 1);
    el.style.setProperty('--fade', o.toFixed(3));
  });
}
onFrame((dt, t) => {
  setMode(pickMode());
  fadeSteps();
  if (mode === 'hero') {
    const p = heroP.p;
    v.pose.ry = -0.45 + p * 1.3 + (reduced ? 0 : Math.sin(t * 0.3) * 0.08);
    v.pose.rx = 0.08 + p * 0.12;
    v.pose.zoom = 1; v.pose.flip = 0;
    v.explode = 0;
  } else if (mode === 'story') {
    const s = w.steps[step].pose;
    v.pose.ry = s.ry + (reduced ? 0 : Math.sin(t * 0.4) * 0.04);
    v.pose.rx = s.rx; v.pose.zoom = 1 + (s.zoom - 1) * 0.6; v.pose.flip = 0;
    v.explode = 0;
  } else {
    const e = bedah.e;
    v.pose.ry = -0.45 - 0.75 * e + (reduced ? 0 : Math.sin(t * 0.25) * 0.04);
    v.pose.rx = 0.16 + 0.1 * e; v.pose.zoom = 1; v.pose.flip = 0;
    v.explode = e;
    bar.style.transform = `scaleX(${e.toFixed(3)})`;
  }
  built.root.userData.lit = mode === 'story' && step === 1 && w.model === 'digital';
});
// label dihitung setelah jam ditempatkan pada frame yang sama
afterFrame(placeLabels);

setupReveals();
start({
  onReveal() {
    if (reduced) { v.enter = 1; return; }
    const tl = gsap.timeline({ delay: 0.1 });
    tl.from('#jWord', { autoAlpha: 0, yPercent: 12, duration: 1.6, ease: 'expo.out' })
      .from($$('.wi', $('#jName')), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.06 }, 0.15)
      .from('.j-hero [data-intro], .j-top', { autoAlpha: 0, y: 14, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.3)
      .to(v, { enter: 1, duration: 1.8, ease: 'expo.out' }, 0.1);
  },
});
