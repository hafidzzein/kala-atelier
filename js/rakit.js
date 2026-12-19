// Halaman rakit: pilih jam analog atau pintar, ubah komponennya, jam 3D berubah langsung, rancangan bisa dibagikan.
import { $, $$, gsap, reduced, progress, nextFrame, waitFonts, addView, swapModel, Spin, start, setupReveals, onFrame, renderer, rig } from './stage.js';
import { buildAnalog, CASES, BEZELS, HAND_STYLES, HAND_COLORS, MOVEMENTS } from './watch.js';
import { buildSmart, SMART_SHAPES, SMART_CASES, SMART_STRAPS, SPORT_COLORS, LEATHER_COLORS, SMART_SIZES, SMART_PRESETS } from './smart.js';
import { loadWorkshop } from './ruang.js';
import { DIALS, STRAPS, FACES, ACCENTS } from './textures.js';
import { WATCHES, PRESETS, bySlug, rupiah } from './data.js';

const BASE_PRICE = 7200000;
const dialExtra = k => ({ sunburst: 350000, mutiara: 1200000 }[DIALS[k].finish] ?? 0);
const hex = n => '#' + n.toString(16).padStart(6, '0');
const sheen = n => `linear-gradient(135deg, color-mix(in srgb, ${hex(n)} 55%, #fff), ${hex(n)} 45%, color-mix(in srgb, ${hex(n)} 62%, #000))`;
// tab menentukan pilihan itu muncul di kelompok mana
const ANALOG = [
  { key: 'movement', tab: 'Movement', title: 'Movement', items: [
    { v: 'auto', name: 'Automatic', note: 'Wrist motion', price: 0 },
    { v: 'quartz', name: 'Quartz', note: 'Battery', price: -3200000 },
    { v: 'solar', name: 'Solar', note: 'Light', price: -1600000 },
  ] },
  { key: 'case', tab: 'Case', title: 'Case', swatch: true, items: [
    { v: 'baja', name: CASES.baja.name, price: 0, c: 'linear-gradient(135deg,#f3f4f5,#a9adb1)' },
    { v: 'champagne', name: CASES.champagne.name, price: 4500000, c: 'linear-gradient(135deg,#f6e2b5,#b8924f)' },
    { v: 'mawar', name: CASES.mawar.name, price: 4500000, c: 'linear-gradient(135deg,#f7d2c2,#c27e63)' },
    { v: 'hitam', name: CASES.hitam.name, price: 1200000, c: 'linear-gradient(135deg,#5a5b5f,#141517)' },
  ] },
  { key: 'size', tab: 'Case', title: 'Size', items: [
    { v: 30, name: '30 mm', note: 'Petite', price: 0 },
    { v: 38, name: '38 mm', note: 'Slim', price: 0 },
    { v: 40, name: '40 mm', note: 'Classic', price: 0 },
    { v: 42, name: '42 mm', note: 'Bold', price: 300000 },
  ] },
  { key: 'bezel', tab: 'Case', title: 'Bezel', items: Object.entries(BEZELS).map(([v, name]) => ({ v, name, price: { polos: 0, bertingkat: 600000, selam: 900000, permata: 6500000 }[v], note: { polos: 'Polished', bertingkat: 'Three steps', selam: 'Ceramic insert', permata: '44 gems' }[v] })) },
  { key: 'dial', tab: 'Dial', title: 'Dial', swatch: true, items: Object.entries(DIALS).map(([v, d]) => ({ v, name: d.name + (d.finish === 'sunburst' ? ' · sunburst' : ''), price: dialExtra(v), c: d.finish === 'sunburst' ? `radial-gradient(circle at 40% 35%, ${d.base}, ${d.edge})` : d.base })) },
  { key: 'markers', tab: 'Dial', title: 'Hour markers', items: [
    { v: 'batang', name: 'Baton', price: 0 }, { v: 'bulat', name: 'Round', note: 'Luminous', price: 0 }, { v: 'permata', name: 'Gems', price: 0 },
  ] },
  { key: 'hands', tab: 'Dial', title: 'Hand shape', items: Object.entries(HAND_STYLES).map(([v, name]) => ({ v, name, price: 0 })) },
  { key: 'handColor', tab: 'Dial', title: 'Hand color', swatch: true, items: Object.entries(HAND_COLORS).map(([v, h]) => ({ v, name: h.name, price: v === 'biru' ? 250000 : 0, c: hex(h.color) })) },
  { key: 'strap', tab: 'Strap', title: 'Strap', swatch: true, items: Object.entries(STRAPS).map(([v, s]) => ({
    v, name: s.name, price: { rantai: 1100000, butir: 1900000, anyaman: 650000, karet: 0 }[v] ?? 0,
    c: s.kind === 'leather' ? s.base : s.kind === 'rubber' ? s.base : s.kind === 'mesh' ? 'repeating-linear-gradient(45deg,#c9ccd0 0 2px,#8f9398 2px 4px)' : 'repeating-linear-gradient(90deg,#e3e5e7 0 8px,#a3a7ab 8px 10px)',
  })) },
  { key: 'date', tab: 'Movement', title: 'Date', items: [{ v: true, name: 'With date', price: 0 }, { v: false, name: 'No date', price: 0 }] },
  { key: 'back', tab: 'Movement', title: 'Case back', items: [
    { v: 'kaca', name: 'Sapphire', note: 'Rotor visible', price: 800000 },
    { v: 'tutup', name: 'Engraved steel', note: 'Solid', price: 0 },
  ] },
];
const shown = (k, v) => c => c[k] === v;
const SMART = [
  { key: 'shape', tab: 'Case', title: 'Shape', items: Object.entries(SMART_SHAPES).map(([v, name]) => ({ v, name, note: { bulat: '1.43 in display', persegi: '1.92 in display' }[v], price: v === 'persegi' ? 850000 : 0 })) },
  { key: 'size', tab: 'Case', title: 'Size', items: c => Object.entries(SMART_SIZES[c.shape]).map(([v, mm]) => ({ v, name: `${mm} mm`, note: v === 'kecil' ? 'Compact' : 'Standard', price: v === 'kecil' ? -300000 : 0 })) },
  { key: 'case', tab: 'Case', title: 'Case finish', swatch: true, items: Object.entries(SMART_CASES).map(([v, m]) => ({ v, name: m.name, price: { grafit: 400000, champagne: 2500000, mawar: 2500000 }[v] ?? 0, c: sheen(m.color) })) },
  { key: 'face', tab: 'Display', title: 'Watch face', items: Object.entries(FACES).map(([v, name]) => ({ v, name, note: { fajar: 'Glowing horizon', tumpuk: 'Big numerals', klasik: 'Analog hands', cincin: 'Daily activity' }[v], price: 0 })) },
  { key: 'accent', tab: 'Display', title: 'Accent color', swatch: true, items: Object.entries(ACCENTS).map(([v, a]) => ({ v, name: a.name, price: 0, c: `linear-gradient(160deg, ${a.hi}, ${a.mid})` })) },
  { key: 'strap', tab: 'Strap', title: 'Strap', items: Object.entries(SMART_STRAPS).map(([v, name]) => ({ v, name, note: { sport: 'Swim ready', kulit: 'Stitched', anyaman: 'Breathable', rantai: 'Matches the case' }[v], price: { kulit: 250000, anyaman: 450000, rantai: 900000 }[v] ?? 0 })) },
  { key: 'sport', tab: 'Strap', title: 'Strap color', swatch: true, when: shown('strap', 'sport'), items: Object.entries(SPORT_COLORS).map(([v, s]) => ({ v, name: s.name, price: 0, c: hex(s.color) })) },
  { key: 'leather', tab: 'Strap', title: 'Leather color', swatch: true, when: shown('strap', 'kulit'), items: LEATHER_COLORS.map(v => ({ v, name: STRAPS[v].name, price: 0, c: STRAPS[v].base })) },
];
const KINDS = {
  analog: {
    options: ANALOG, base: BASE_PRICE, tabs: ['Movement', 'Case', 'Dial', 'Strap'], first: 'Case',
    defaults: { movement: 'auto', case: 'baja', size: 40, bezel: 'polos', dial: 'putih', hands: 'pedang', handColor: 'biru', strap: 'kulit-hitam', date: true, back: 'kaca', markers: 'batang', bezelColor: '#121416' },
    presets: PRESETS, build: buildAnalog, name: c => `Kala ${MOVEMENTS[c.movement]} ${c.size}`, zoom: () => 1,
  },
  pintar: {
    options: SMART, base: 5900000, tabs: ['Case', 'Display', 'Strap'], first: 'Case',
    defaults: SMART_PRESETS.bulat, presets: SMART_PRESETS, build: buildSmart,
    name: c => `Kala Smart ${SMART_SIZES[c.shape][c.size]}`, zoom: c => (c.size === 'kecil' ? 0.91 : 1),
  },
};
const itemsOf = (opt, c) => (typeof opt.items === 'function' ? opt.items(c) : opt.items);
const fixCfg = (k, c) => { if (k === 'analog' && c.movement !== 'auto' && c.back === 'kaca') c.back = 'tutup'; return c; };
/** Gabungkan dengan bawaan dan buang nilai yang tidak dikenal (misalnya dari tautan rusak). */
function clean(k, raw) {
  const { defaults, options } = KINDS[k], c = { ...defaults, ...raw };
  options.forEach(o => { if (!itemsOf(o, c).some(i => i.v === c[o.key])) c[o.key] = defaults[o.key]; });
  if (!/^#[0-9a-f]{6}$/i.test(c.bezelColor ?? '#000000')) c.bezelColor = defaults.bezelColor;
  return fixCfg(k, c);
}

// rancangan tiap jenis disimpan terpisah, jadi berpindah jenis tidak menghapus pilihan
const cfgs = { analog: clean('analog'), pintar: clean('pintar') };
let kind = 'analog', startSlug = null;
const from = bySlug(new URLSearchParams(location.search).get('dari'));
if (from) {
  kind = PRESETS[from.model] ? 'analog' : 'pintar'; startSlug = from.slug;
  cfgs[kind] = clean(kind, KINDS[kind].presets[from.model]);
}
try {
  const m = location.hash.match(/^#rancangan=(.+)$/);
  if (m) {
    const { kind: k, ...raw } = JSON.parse(decodeURIComponent(escape(atob(m[1]))));
    kind = k === 'pintar' ? 'pintar' : 'analog'; startSlug = null;   // tautan lama tidak punya jenis: analog
    cfgs[kind] = clean(kind, raw);
  }
} catch { /* tautan rusak: pakai bawaan */ }
let tab = KINDS[kind].first;

/* ---------- pilihan ---------- */
const optRoot = $('#options'), tabRoot = $('#tabs');
const signed = n => (n > 0 ? '+' : '−') + rupiah(Math.abs(n));
const active = () => KINDS[kind].options.filter(o => !o.when || o.when(cfgs[kind]));
function renderOptions() {
  const K = KINDS[kind], cfg = cfgs[kind];
  document.body.dataset.kind = kind;
  $$('#kinds button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === kind)));
  $('#starts').innerHTML = WATCHES.filter(w => K.presets[w.model]).map(w => `<button class="start-chip" type="button" data-start="${w.slug}" aria-pressed="${startSlug === w.slug}">${w.name}</button>`).join('');
  tabRoot.innerHTML = [...K.tabs, 'Summary'].map(t => `<button type="button" role="tab" aria-controls="options" data-tab="${t}" aria-selected="${t === tab}" tabindex="${t === tab ? 0 : -1}">${t}</button>`).join('');
  optRoot.setAttribute('aria-label', tab);
  if (tab === 'Summary') {
    optRoot.innerHTML = `<ul class="sum-list"><li><span>Base price</span><span>${rupiah(K.base)}</span></li>` + active().map(opt => {
      const i = itemsOf(opt, cfg).find(x => x.v === cfg[opt.key]);
      return `<li><span>${opt.title}<b>${i.name}</b></span><span>${i.price ? signed(i.price) : 'Included'}</span></li>`;
    }).join('') + '</ul>';
    return;
  }
  optRoot.innerHTML = active().filter(o => o.tab === tab).map(opt => {
    const list = itemsOf(opt, cfg), sel = list.find(i => i.v === cfg[opt.key]);
    const items = list.map(i => {
      const pressed = i.v === cfg[opt.key];
      const disabled = opt.key === 'back' && i.v === 'kaca' && cfg.movement !== 'auto';
      const val = JSON.stringify(i.v).replace(/"/g, '&quot;');
      if (opt.swatch) return `<button type="button" class="sw" style="--c:${i.c}" data-k="${opt.key}" data-v="${val}" aria-pressed="${pressed}" aria-label="${opt.title}: ${i.name}" title="${i.name}"></button>`;
      return `<button type="button" class="chip" data-k="${opt.key}" data-v="${val}" aria-pressed="${pressed}" ${disabled ? 'disabled title="Automatic movement only"' : ''}>${i.name}${i.note ? `<small>${i.note}</small>` : ''}</button>`;
    }).join('');
    return `<fieldset class="opt"><legend class="opt-head"><span class="opt-title">${opt.title}</span><span class="opt-val">${sel.name}${sel.price ? ` · ${signed(sel.price)}` : ''}</span></legend><div class="opt-items">${items}</div></fieldset>`;
  }).join('');
}
let priceShown = 0;
function renderSummary() {
  const K = KINDS[kind], cfg = cfgs[kind];
  const total = active().reduce((n, o) => n + itemsOf(o, cfg).find(i => i.v === cfg[o.key]).price, K.base);
  $('#sumName').textContent = K.name(cfg);
  // harga bergulir ke angka baru, bukan melompat
  const obj = { n: priceShown || total };
  gsap.to(obj, { n: total, duration: reduced ? 0 : 0.6, ease: 'power2.out', onUpdate: () => { $('#sumPrice').textContent = rupiah(obj.n); } });
  priceShown = total;
}

/* ---------- model ---------- */
// ruang gagal dimuat: halaman tetap jalan dengan warna gelap polos
const roomLoad = loadWorkshop(renderer, kind).catch(err => { console.warn('Ruang tidak termuat', err); return null; });
await waitFonts();
progress(40);
await nextFrame();
renderOptions(); renderSummary();
const anchor = $('#rakitAnchor');
const spin = new Spin({ returnHome: false });
spin.attach(anchor);
const build = () => KINDS[kind].build(cfgs[kind]);
const narrow = matchMedia('(max-width: 900px)');
const zoom = () => KINDS[kind].zoom(cfgs[kind]) * (narrow.matches ? 1.3 : 1);
// di layar sempit tombol "Start from" pindah ke samping jam supaya panel pilihannya lega
const startsEl = $('.starts');
const placeStarts = () => (narrow.matches ? $('.rakit-view').append(startsEl) : $('#panel').prepend(startsEl));
placeStarts();
narrow.addEventListener('change', () => { placeStarts(); v.pose.zoom = zoom(); });
const v = addView(build(), { anchor, spin, pose: { ry: -0.3, rx: 0.08, zoom: zoom() } });
v.enter = 0;
const room = await roomLoad;
if (room) {
  rig.backdrop = room;
  let first = true;
  // pusat ruang selalu tepat di belakang jam
  onFrame(dt => { const a = anchor.getBoundingClientRect(); room.step(dt, a.left + a.width / 2, a.top + a.height * 0.5, first || reduced); first = false; });
  room.camera.position.set(0, 12, -1.9 * 100);
}

function apply({ quiet = false } = {}) {
  fixCfg(kind, cfgs[kind]); renderOptions(); renderSummary();
  swapModel(v, build());
  v.pose.zoom = zoom();
  if (!reduced && !quiet) { v.hover = 0.6; gsap.to(v, { hover: 0, duration: 0.7, ease: 'power3.out' }); }
}
optRoot.addEventListener('click', e => {
  const b = e.target.closest('[data-k]');
  if (!b || b.disabled) return;
  const k = b.dataset.k;
  cfgs[kind][k] = JSON.parse(b.dataset.v);
  startSlug = null;
  apply();
  // fokus tetap di tombol yang sama setelah daftar digambar ulang
  $(`[data-k="${k}"][data-v="${b.dataset.v.replace(/"/g, '\\"')}"]`, optRoot)?.focus({ preventScroll: true });
});
$('#starts').addEventListener('click', e => {
  const b = e.target.closest('[data-start]');
  if (!b) return;
  const w = bySlug(b.dataset.start);
  startSlug = w.slug;
  cfgs[kind] = clean(kind, KINDS[kind].presets[w.model]);
  apply();
  $(`[data-start="${w.slug}"]`)?.focus({ preventScroll: true });
});
function pickTab(t) { tab = t; renderOptions(); optRoot.scrollTop = 0; $(`[data-tab="${t}"]`, tabRoot).focus({ preventScroll: true }); }
tabRoot.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) pickTab(b.dataset.tab); });
tabRoot.addEventListener('keydown', e => {
  const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!step) return;
  const all = [...KINDS[kind].tabs, 'Summary'];
  pickTab(all[(all.indexOf(tab) + step + all.length) % all.length]);
});
$('#kinds').addEventListener('click', e => {
  const b = e.target.closest('[data-kind]');
  if (!b || b.dataset.kind === kind) return;
  kind = b.dataset.kind; tab = KINDS[kind].first; startSlug = null;
  room?.show(kind);
  apply({ quiet: true });
  if (!reduced) { v.cur = null; v.enter = 0.35; gsap.to(v, { enter: 1, duration: 1.2, ease: 'expo.out', overwrite: 'auto' }); }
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
  const code = btoa(unescape(encodeURIComponent(JSON.stringify({ kind, ...cfgs[kind] }))));
  const url = `${location.origin}${location.pathname}#rancangan=${code}`;
  history.replaceState(null, '', '#rancangan=' + code);
  try { await navigator.clipboard.writeText(url); toast('Design link copied.'); }
  catch { toast('The design link is in the address bar.'); }
});
$('#orderBtn').addEventListener('click', () => toast('This is a demo gallery. Ordering is not open yet, but you can save your design with the link.'));

setupReveals();
start({
  onReveal() {
    room?.preload();
    if (reduced) { v.enter = 1; return; }
    const tl = gsap.timeline({ delay: 0.1 });
    tl.from($$('.wi', $('.rakit-head h1')), { yPercent: 110, duration: 1.2, ease: 'expo.out', stagger: 0.08 })
      .from('[data-intro]', { autoAlpha: 0, y: 14, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.15)
      .from('.panel', { autoAlpha: 0, y: 24, duration: 0.9, ease: 'power3.out' }, 0.25)
      .to(v, { enter: 1, duration: 1.6, ease: 'expo.out' }, 0.3);
  },
});
