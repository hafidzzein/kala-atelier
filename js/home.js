// Halaman galeri: empat ceruk, tiap ceruk berisi jam yang bisa diputar dan diklik.
import { $, $$, gsap, reduced, progress, nextFrame, waitFonts, addView, Spin, start, setupReveals } from './stage.js';
import { buildAnalog, buildDigital } from './watch.js';
import { WATCHES, PRESETS, rupiah } from './data.js';

const nichesEl = $('#niches');
nichesEl.innerHTML = WATCHES.map(w => `
  <a class="niche${w.dark ? ' is-dark' : ''}" href="jam.html?m=${w.slug}" data-slug="${w.slug}"
     aria-label="${w.name}, jam ${w.kind.toLowerCase()}. Seret untuk memutar, tekan Enter untuk membuka.">
    <span class="niche-arch"><span class="niche-light"></span></span>
    <span class="niche-plinth"></span>
    <span class="niche-anchor"></span>
    <span class="niche-cap">
      <span class="niche-no">${w.no}</span>
      <span class="niche-name">${w.name}</span>
      <span class="niche-kind">${w.kind} · ${rupiah(w.price)}</span>
      <span class="niche-go">Lihat jam <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
    </span>
  </a>`).join('');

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

await waitFonts();
progress(15);
await nextFrame();

const niches = $$('.niche');
const views = [];
for (let i = 0; i < WATCHES.length; i++) {
  const w = WATCHES[i];
  const built = w.model === 'digital' ? buildDigital() : buildAnalog(PRESETS[w.model]);
  const spin = new Spin();
  const el = niches[i];
  spin.attach(el);
  const v = addView(built, { anchor: $('.niche-anchor', el), spin, pose: { ry: -0.25, rx: 0.1 }, float: 0.012, sway: 0.22, phase: i * 1.3 });
  v.enter = 0;
  views.push(v);
  // sorot ceruk saat disentuh kursor atau fokus keyboard
  const on = () => { gsap.to(v, { hover: 1, duration: 0.6, ease: 'power3.out' }); gsap.to(v.pose, { ry: 0, duration: 0.9, ease: 'power3.out' }); };
  const off = () => { gsap.to(v, { hover: 0, duration: 0.7, ease: 'power3.out' }); gsap.to(v.pose, { ry: -0.25, duration: 1.2, ease: 'power2.inOut' }); };
  el.addEventListener('pointerenter', on); el.addEventListener('pointerleave', off);
  el.addEventListener('focus', on); el.addEventListener('blur', off);
  el.addEventListener('click', () => {
    gsap.to(v, { hover: 2.5, duration: 0.6, ease: 'power2.in' });
    gsap.to(v.pose, { ry: Math.PI * 2, duration: 0.8, ease: 'power2.in' });
  });
  progress(15 + (i + 1) * 20);
  await nextFrame();
}


// paralaks ruang: dinding bergeser sedikit mengikuti kursor dan gulir
if (!reduced) {
  const wall = $('.room-wall'), glow = $('.room-glow');
  const qx = gsap.quickTo(wall, 'x', { duration: 1.2, ease: 'power3.out' });
  const qg = gsap.quickTo(glow, 'x', { duration: 1.6, ease: 'power3.out' });
  addEventListener('pointermove', e => { const x = e.clientX / innerWidth - 0.5; qx(x * -18); qg(x * 30); });
  gsap.to('.gallery-head', { yPercent: -40, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.gallery-hero', start: 'top top', end: '60% top', scrub: 0.8 } });
  gsap.to('.room-wall', { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.gallery-hero', start: 'top top', end: 'bottom top', scrub: 1 } });
}

setupReveals();
start({
  onReveal() {
    if (reduced) { views.forEach(v => { v.enter = 1; }); return; }
    const tl = gsap.timeline({ delay: 0.15 });
    tl.from($$('.wi', $('.gallery-head h1')), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08 })
      .from('[data-intro]', { autoAlpha: 0, y: 14, duration: 0.8, ease: 'power3.out', stagger: 0.1 }, 0.1)
      .from('.niche-arch, .niche-plinth', { autoAlpha: 0, y: 40, duration: 1.1, ease: 'power3.out', stagger: 0.08 }, 0.2)
      .from('.niche-cap', { autoAlpha: 0, y: 16, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.6);
    views.forEach((v, i) => tl.to(v, { enter: 1, duration: 1.6, ease: 'expo.out' }, 0.35 + i * 0.1));
  },
});
