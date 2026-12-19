// Halaman rakit: pilih komponen, jam 3D berubah langsung, rancangan bisa dibagikan.
import { $, $$, gsap, reduced, progress, nextFrame, waitFonts, addView, swapModel, Spin, start, setupReveals } from './stage.js';
import { buildAnalog, CASES, BEZELS, HAND_STYLES, HAND_COLORS, MOVEMENTS } from './watch.js';
import { DIALS, STRAPS } from './textures.js';
import { WATCHES, PRESETS, bySlug, rupiah } from './data.js';

const BASE_PRICE = 7200000;
const dialExtra = k => ({ sunburst: 350000, mutiara: 1200000 }[DIALS[k].finish] ?? 0);
const OPTIONS = [
  { key: 'movement', title: 'Movement', items: [
    { v: 'auto', name: 'Automatic', note: 'Wrist motion', price: 0 },
    { v: 'quartz', name: 'Quartz', note: 'Battery', price: -3200000 },
    { v: 'solar', name: 'Solar', note: 'Light', price: -1600000 },
  ] },
  { key: 'case', title: 'Case', swatch: true, items: [
    { v: 'baja', name: CASES.baja.name, price: 0, c: 'linear-gradient(135deg,#f3f4f5,#a9adb1)' },
    { v: 'champagne', name: CASES.champagne.name, price: 4500000, c: 'linear-gradient(135deg,#f6e2b5,#b8924f)' },
    { v: 'mawar', name: CASES.mawar.name, price: 4500000, c: 'linear-gradient(135deg,#f7d2c2,#c27e63)' },
    { v: 'hitam', name: CASES.hitam.name, price: 1200000, c: 'linear-gradient(135deg,#5a5b5f,#141517)' },
  ] },
  { key: 'size', title: 'Size', items: [
    { v: 30, name: '30 mm', note: 'Petite', price: 0 },
    { v: 38, name: '38 mm', note: 'Slim', price: 0 },
    { v: 40, name: '40 mm', note: 'Classic', price: 0 },
    { v: 42, name: '42 mm', note: 'Bold', price: 300000 },
  ] },
  { key: 'bezel', title: 'Bezel', items: Object.entries(BEZELS).map(([v, name]) => ({ v, name, price: { polos: 0, bertingkat: 600000, selam: 900000, permata: 6500000 }[v], note: { polos: 'Polished', bertingkat: 'Three steps', selam: 'Ceramic insert', permata: '44 gems' }[v] })) },
  { key: 'dial', title: 'Dial', swatch: true, items: Object.entries(DIALS).map(([v, d]) => ({ v, name: d.name + (d.finish === 'sunburst' ? ' · sunburst' : ''), price: dialExtra(v), c: d.finish === 'sunburst' ? `radial-gradient(circle at 40% 35%, ${d.base}, ${d.edge})` : d.base })) },
  { key: 'markers', title: 'Hour markers', items: [
    { v: 'batang', name: 'Baton', price: 0 }, { v: 'bulat', name: 'Round', note: 'Luminous', price: 0 }, { v: 'permata', name: 'Gems', price: 0 },
  ] },
  { key: 'hands', title: 'Hand shape', items: Object.entries(HAND_STYLES).map(([v, name]) => ({ v, name, price: 0 })) },
  { key: 'handColor', title: 'Hand color', swatch: true, items: Object.entries(HAND_COLORS).map(([v, h]) => ({ v, name: h.name, price: v === 'biru' ? 250000 : 0, c: '#' + h.color.toString(16).padStart(6, '0') })) },
  { key: 'strap', title: 'Strap', swatch: true, items: Object.entries(STRAPS).map(([v, s]) => ({
    v, name: s.name, price: { rantai: 1100000, butir: 1900000, anyaman: 650000, karet: 0 }[v] ?? 0,
    c: s.kind === 'leather' ? s.base : s.kind === 'rubber' ? s.base : s.kind === 'mesh' ? 'repeating-linear-gradient(45deg,#c9ccd0 0 2px,#8f9398 2px 4px)' : 'repeating-linear-gradient(90deg,#e3e5e7 0 8px,#a3a7ab 8px 10px)',
  })) },
  { key: 'date', title: 'Date', items: [{ v: true, name: 'With date', price: 0 }, { v: false, name: 'No date', price: 0 }] },
  { key: 'back', title: 'Case back', items: [
    { v: 'kaca', name: 'Sapphire', note: 'Rotor visible', price: 800000 },
    { v: 'tutup', name: 'Engraved steel', note: 'Solid', price: 0 },
  ] },
];
const DEFAULT_CFG = { movement: 'auto', case: 'baja', size: 40, bezel: 'polos', dial: 'putih', hands: 'pedang', handColor: 'biru', strap: 'kulit-hitam', date: true, back: 'kaca', markers: 'batang', bezelColor: '#121416' };

let cfg = { ...DEFAULT_CFG };
const from = bySlug(new URLSearchParams(location.search).get('dari'));
if (from && PRESETS[from.model]) cfg = { ...cfg, ...PRESETS[from.model] };
try {
  const m = location.hash.match(/^#rancangan=(.+)$/);
  if (m) cfg = { ...DEFAULT_CFG, ...JSON.parse(decodeURIComponent(escape(atob(m[1])))) };
} catch { /* tautan rusak: pakai bawaan */ }
const fixCfg = () => { if (cfg.movement !== 'auto' && cfg.back === 'kaca') cfg.back = 'tutup'; };
fixCfg();

/* ---------- pilihan ---------- */
const analogs = WATCHES.filter(w => PRESETS[w.model]);
$('#starts').innerHTML = analogs.map(w => `<button class="start-chip" type="button" data-start="${w.slug}" aria-pressed="${from === w}">${w.name}<small>${w.kind}</small></button>`).join('');

const optRoot = $('#options');
function renderOptions() {
  optRoot.innerHTML = OPTIONS.map(opt => {
    const sel = opt.items.find(i => i.v === cfg[opt.key]);
    const items = opt.items.map(i => {
      const pressed = i.v === cfg[opt.key];
      const disabled = opt.key === 'back' && i.v === 'kaca' && cfg.movement !== 'auto';
      const val = JSON.stringify(i.v).replace(/"/g, '&quot;');
      if (opt.swatch) return `<button type="button" class="sw" style="--c:${i.c}" data-k="${opt.key}" data-v="${val}" aria-pressed="${pressed}" aria-label="${opt.title}: ${i.name}" title="${i.name}"></button>`;
      return `<button type="button" class="chip" data-k="${opt.key}" data-v="${val}" aria-pressed="${pressed}" ${disabled ? 'disabled title="Automatic movement only"' : ''}>${i.name}${i.note ? `<small>${i.note}</small>` : ''}</button>`;
    }).join('');
    const priceNote = sel && sel.price ? ` · ${sel.price > 0 ? '+' : '−'}${rupiah(Math.abs(sel.price))}` : '';
    return `<fieldset class="opt"><legend class="opt-head"><span class="opt-title">${opt.title}</span><span class="opt-val">${sel ? sel.name : ''}${priceNote}</span></legend><div class="opt-items">${items}</div></fieldset>`;
  }).join('');
}
let priceShown = 0;
function renderSummary() {
  let total = BASE_PRICE;
  const rows = OPTIONS.map(opt => {
    const i = opt.items.find(x => x.v === cfg[opt.key]);
    total += i.price;
    return `<li><span>${opt.title}: ${i.name}</span><span>${i.price ? (i.price > 0 ? '+' : '−') + rupiah(Math.abs(i.price)).replace('Rp ', '') : '—'}</span></li>`;
  });
  $('#sumList').innerHTML = rows.join('');
  $('#sumName').textContent = `Kala ${MOVEMENTS[cfg.movement]} ${cfg.size}`;
  // harga bergulir ke angka baru, bukan melompat
  const obj = { n: priceShown || total };
  gsap.to(obj, { n: total, duration: reduced ? 0 : 0.6, ease: 'power2.out', onUpdate: () => { $('#sumPrice').textContent = rupiah(obj.n); } });
  priceShown = total;
}

/* ---------- model ---------- */
await waitFonts();
progress(40);
await nextFrame();
renderOptions(); renderSummary();
const spin = new Spin({ returnHome: false });
spin.attach($('#rakitAnchor'));
const v = addView(buildAnalog(cfg), { anchor: $('#rakitAnchor'), spin, pose: { ry: -0.3, rx: 0.08 } });
v.enter = 0;

function rebuild() {
  swapModel(v, buildAnalog(cfg));
  if (!reduced) { v.hover = 0.6; gsap.to(v, { hover: 0, duration: 0.7, ease: 'power3.out' }); }
}
function apply() { fixCfg(); renderOptions(); renderSummary(); rebuild(); }
optRoot.addEventListener('click', e => {
  const b = e.target.closest('[data-k]');
  if (!b || b.disabled) return;
  const k = b.dataset.k;
  cfg[k] = JSON.parse(b.dataset.v);
  apply();
  // fokus tetap di tombol yang sama setelah daftar digambar ulang
  $(`[data-k="${k}"][data-v="${b.dataset.v.replace(/"/g, '\\"')}"]`, optRoot)?.focus();
});
$('#starts').addEventListener('click', e => {
  const b = e.target.closest('[data-start]');
  if (!b) return;
  const w = bySlug(b.dataset.start);
  cfg = { ...cfg, ...PRESETS[w.model] };
  $$('.start-chip').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
  apply();
});

const flipBtn = $('#flipBtn');
flipBtn.addEventListener('click', () => {
  const back = v.pose.flip === 0;
  gsap.to(v.pose, { flip: back ? 1 : 0, duration: reduced ? 0 : 1.1, ease: 'power3.inOut' });
  flipBtn.textContent = back ? 'View front' : 'View back';
});
$('#resetView').addEventListener('click', () => {
  spin.reset();
  gsap.to(v.pose, { flip: 0, duration: reduced ? 0 : 1, ease: 'power3.inOut' });
  flipBtn.textContent = 'View back';
});

const toastEl = $('#toast');
let toastT;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('show'), 3200); }
$('#shareBtn').addEventListener('click', async () => {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(cfg))));
  const url = `${location.origin}${location.pathname}#rancangan=${code}`;
  history.replaceState(null, '', '#rancangan=' + code);
  try { await navigator.clipboard.writeText(url); toast('Design link copied.'); }
  catch { toast('The design link is in the address bar.'); }
});
$('#orderBtn').addEventListener('click', () => toast('This is a demo gallery. Ordering is not open yet, but you can save your design with the link.'));

setupReveals();
start({
  onReveal() {
    if (reduced) { v.enter = 1; return; }
    const tl = gsap.timeline({ delay: 0.1 });
    tl.from($$('.wi', $('.rakit-head h1')), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08 })
      .from('[data-intro]', { autoAlpha: 0, y: 14, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.15)
      .from('.rakit-stage, .opt', { autoAlpha: 0, y: 24, duration: 0.9, ease: 'power3.out', stagger: 0.05 }, 0.25)
      .to(v, { enter: 1, duration: 1.6, ease: 'expo.out' }, 0.3);
  },
});
