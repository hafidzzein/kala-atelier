'use strict';
/* Kala Atelier: katalog jam. Semua jam digambar sebagai SVG dan berjalan sesuai waktu perangkat. */

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const rupiah = n => 'Rp ' + n.toLocaleString('id-ID');
const DAYS = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
const C = 150, Y = 190; // pusat jam di viewBox 300 x 380

const POWER = {
  auto:   { label: 'Gerak tubuh', long: 'Otomatis · tenaga gerak tubuh' },
  quartz: { label: 'Baterai',     long: 'Kuarsa · tenaga baterai' },
  solar:  { label: 'Surya',       long: 'Tenaga surya · cahaya' },
};
const DISPLAY = { analog: 'Analog', digital: 'Digital' };

const CASES = {
  steel:    ['#f4f5f3', '#a7acaa', '#e6e8e5', '#7a807e'],
  bronze:   ['#e7b884', '#8a5a2e', '#cf9a61', '#5e3a1a'],
  gold:     ['#f6e2ad', '#b48638', '#efd38d', '#86601f'],
  black:    ['#56595b', '#151617', '#3d4042', '#0b0b0c'],
  resin:    ['#3b3e41', '#141618', '#2c2f32', '#0c0d0e'],
  graphite: ['#62676a', '#1f2224', '#4a4e51', '#121314'],
};

/* ------------------------------------------------------------------ */
/* Data katalog                                                        */
/* ------------------------------------------------------------------ */
const WATCHES = [
  {
    id: 'sagara', name: 'Sagara', display: 'analog', power: 'auto', price: 8450000,
    tagline: 'Jam selam harian dengan bezel titik.',
    desc: 'Rotor di balik case berputar setiap kali pergelangan tanganmu bergerak dan memutar pegas utama, jadi Sagara tidak butuh baterai sama sekali.',
    specs: { Diameter: '41 mm', Kaca: 'Safir datar', 'Tahan air': '200 m', Mesin: 'Otomatis, 26 batu, 28.800 getaran/jam', Cadangan: '42 jam', Tali: 'Karet biru laut' },
    style: { case: 'steel', dial: ['#237a74', '#0a2b30'], bezel: 'dots', bezelColor: '#0e1d24', indices: 'bars', hands: 'sword', handColor: '#eef2ee', lume: '#dff7cf', accent: '#ff8a3d', date: true, strap: '#16343c', strapType: 'rubber', label: 'OTOMATIS' },
  },
  {
    id: 'rimba', name: 'Rimba', display: 'analog', power: 'auto', price: 6900000,
    tagline: 'Jam lapangan dengan angka besar dan skala 24 jam.',
    desc: 'Dial hijau zaitun yang mudah dibaca di bawah terik. Case perunggunya akan berpatina pelan-pelan, jadi tiap Rimba menua dengan caranya sendiri.',
    specs: { Diameter: '39 mm', Kaca: 'Safir kubah', 'Tahan air': '100 m', Mesin: 'Otomatis, 24 batu', Cadangan: '40 jam', Tali: 'Kulit cokelat tua' },
    style: { case: 'bronze', dial: ['#55633f', '#22281a'], bezel: 'none', indices: 'arabic', hands: 'arrow', handColor: '#efe6cf', lume: '#f2d27a', accent: '#f2d27a', strap: '#5a3c22', strapType: 'leather', label: 'OTOMATIS' },
  },
  {
    id: 'kawi', name: 'Kawi', display: 'analog', power: 'auto', price: 12750000,
    tagline: 'Jendela terbuka ke jantung mesinnya.',
    desc: 'Lubang di posisi enam memperlihatkan roda balans yang berayun bolak-balik. Roda inilah yang membagi tenaga pegas jadi detik-detik yang rata.',
    specs: { Diameter: '40 mm', Kaca: 'Safir, tampak belakang', 'Tahan air': '50 m', Mesin: 'Otomatis, open heart, 28 batu', Cadangan: '44 jam', Tali: 'Kulit aligator cokelat' },
    style: { case: 'gold', dial: ['#f5eddc', '#d8c6a2'], bezel: 'ring', indices: 'roman', hands: 'leaf', handColor: '#25306b', accent: '#25306b', openHeart: true, strap: '#3a2418', strapType: 'leather', label: 'OTOMATIS' },
  },
  {
    id: 'embun', name: 'Embun', display: 'analog', power: 'quartz', price: 2350000,
    tagline: 'Setipis 6,5 mm, sesederhana mungkin.',
    desc: 'Kristal kuarsa di dalamnya bergetar 32.768 kali per detik. Sirkuit kecil menghitung getaran itu, lalu jarum detik melompat tepat sekali tiap detik.',
    specs: { Diameter: '38 mm', Tebal: '6,5 mm', 'Tahan air': '30 m', Mesin: 'Kuarsa, baterai SR621SW', Baterai: '± 3 tahun', Tali: 'Anyaman baja' },
    style: { case: 'steel', dial: ['#f6f6f3', '#d9d9d3'], bezel: 'none', indices: 'minimal', hands: 'baton', handColor: '#2b2b2b', accent: '#d23b2a', strap: '#b9bcb9', strapType: 'mesh', label: 'KUARSA' },
  },
  {
    id: 'bara', name: 'Bara', display: 'analog', power: 'quartz', price: 3900000,
    tagline: 'Kronograf kuarsa dengan tiga sub-dial.',
    desc: 'Jarum detik besar adalah stopwatch. Sub-dial kiri menunjukkan detik yang berjalan, kanan menghitung menit stopwatch, bawah menghitung jamnya.',
    specs: { Diameter: '42 mm', Kaca: 'Mineral', 'Tahan air': '100 m', Mesin: 'Kuarsa kronograf 1/5 detik', Baterai: '± 2 tahun', Tali: 'Kulit hitam, jahitan oranye' },
    style: { case: 'black', dial: ['#2a2a2a', '#0b0b0b'], bezel: 'ring', indices: 'bars', hands: 'baton', handColor: '#f3f0ea', lume: '#f3f0ea', accent: '#ff6a2b', chrono: true, strap: '#1a1a1a', strapType: 'leather', stitch: '#ff6a2b', label: 'KRONOGRAF' },
  },
  {
    id: 'fajar', name: 'Fajar', display: 'analog', power: 'solar', price: 4600000,
    tagline: 'Dial tembaga yang menyerap cahaya.',
    desc: 'Dialnya cukup tipis untuk meloloskan cahaya ke sel surya di bawahnya. Kalau terisi penuh, Fajar tetap berjalan sekitar enam bulan di tempat gelap.',
    specs: { Diameter: '40 mm', Kaca: 'Safir', 'Tahan air': '100 m', Mesin: 'Kuarsa tenaga surya', Cadangan: '± 6 bulan dalam gelap', Tali: 'Kulit cokelat gelap' },
    style: { case: 'steel', dial: ['#d0814f', '#5e2814'], sunburst: true, bezel: 'none', indices: 'dots', hands: 'sword', handColor: '#f8efe4', lume: '#f8efe4', accent: '#ffd39a', date: true, strap: '#2b1d16', strapType: 'leather', label: 'SURYA' },
  },
  {
    id: 'gelora', name: 'Gelora', display: 'digital', power: 'quartz', price: 1150000,
    tagline: 'Digital retro dengan layar LCD positif.',
    desc: 'Empat tombol, layar abu kehijauan, lampu latar, kalender, dan stopwatch 1/100 detik. Baterainya bertahan sekitar tujuh tahun.',
    specs: { Ukuran: '36 × 33 mm', Layar: 'LCD positif', 'Tahan air': '50 m', Fitur: 'Lampu, kalender, stopwatch, alarm', Baterai: '± 7 tahun', Tali: 'Rantai baja' },
    style: { variant: 'retro', case: 'steel', strap: '#9a9e9b', strapType: 'bracelet', lcd: { bg: '#a7b196', on: '#1b2116', off: 0.08, lit: '#86e0c8' } },
  },
  {
    id: 'malam', name: 'Malam', display: 'digital', power: 'quartz', price: 1450000,
    tagline: 'Layar negatif yang menyala di gelap.',
    desc: 'Angka terang di atas latar hitam membuat Malam mudah dibaca di malam hari. Bilah kecil di bawah angka menghitung detik.',
    specs: { Ukuran: '44 × 40 mm', Layar: 'LCD negatif', 'Tahan air': '100 m', Fitur: 'Lampu, kalender, stopwatch', Baterai: '± 3 tahun', Tali: 'Resin hitam' },
    style: { variant: 'negative', case: 'resin', strap: '#17191b', strapType: 'resin', lcd: { bg: '#030506', on: '#5df0de', off: 0.07, lit: '#0b3b36' } },
  },
  {
    id: 'tangguh', name: 'Tangguh', display: 'digital', power: 'solar', price: 2750000,
    tagline: 'Oktagonal, tahan banting, diisi cahaya.',
    desc: 'Panel surya melingkari layar. Tangguh tidak perlu ganti baterai. Kalau daya hampir habis, layar hanya menampilkan CHG sampai kena cahaya lagi.',
    specs: { Ukuran: '48 × 46 mm', Layar: 'LCD positif', 'Tahan air': '200 m', Fitur: 'Lampu, kalender, stopwatch, indikator daya', Cadangan: '± 10 bulan dalam gelap', Tali: 'Resin bertekstur' },
    style: { variant: 'rugged', case: 'graphite', strap: '#24221f', strapType: 'rubber', lcd: { bg: '#c4ccc6', on: '#121719', off: 0.09, lit: '#9fe3ff' } },
  },
];
const byId = id => WATCHES.find(w => w.id === id);

/* Satu bagian sinematik per jenis jam */
const SHOWCASES = [
  {
    key: 'auto', watch: 'kawi', glow: '#e9a15b', word: 'OTOMATIS', eyebrow: '01 · Analog otomatis',
    stat: 42, statUnit: 'jam cadangan tenaga',
    title: 'Hidup dari gerak tanganmu.',
    text: 'Tidak ada baterai. Rotor berayun setiap kali kamu bergerak, memutar pegas utama, dan roda balans membaginya jadi detik yang rata.',
    facts: [['Getaran', '28.800/jam'], ['Batu', '28'], ['Jarum detik', 'Menyapu']],
    straps: [['Cokelat', '#3a2418'], ['Hitam', '#151515'], ['Hijau', '#203a2c']],
  },
  {
    key: 'quartz', watch: 'bara', glow: '#6f93ff', word: 'KUARSA', eyebrow: '02 · Analog baterai',
    stat: 32768, statUnit: 'getaran kristal per detik',
    title: 'Satu detik, satu lompatan.',
    text: 'Baterai kecil membuat kristal kuarsa bergetar sangat cepat dan sangat teratur. Hasilnya jam yang hampir tidak pernah meleset.',
    facts: [['Akurasi', '± 15 dtk/bln'], ['Baterai', '2–3 tahun'], ['Jarum detik', 'Melompat']],
    straps: [['Hitam', '#1a1a1a'], ['Biru', '#1d2a4a'], ['Abu', '#4a4d52']],
  },
  {
    key: 'solar', watch: 'fajar', glow: '#f0c766', word: 'SURYA', eyebrow: '03 · Analog tenaga surya',
    stat: 6, statUnit: 'bulan berjalan dalam gelap',
    title: 'Diisi oleh cahaya apa pun.',
    text: 'Matahari, lampu kamar, atau cahaya dari jendela. Sel surya di bawah dial mengisi baterai isi ulang, jadi kamu tidak perlu ke tukang servis.',
    facts: [['Ganti baterai', 'Tidak perlu'], ['Isi penuh', '± 8 jam'], ['Daya rendah', 'Lompat 2 dtk']],
    straps: [['Cokelat', '#2b1d16'], ['Krem', '#b59a78'], ['Hijau', '#2c3a2a']],
  },
  {
    key: 'digital', watch: 'malam', glow: '#59e6d6', word: 'DIGITAL', eyebrow: '04 · Digital',
    stat: 100, statPrefix: '1/', statUnit: 'detik ketelitian stopwatch',
    title: 'Angka yang menyala di gelap.',
    text: 'Layar LCD dengan lampu latar, kalender, dan stopwatch. Tersedia dengan baterai biasa atau tenaga surya, dari retro sampai tahan banting.',
    facts: [['Model', '3 jam'], ['Tenaga', 'Baterai, surya'], ['Lampu latar', 'Ada']],
    straps: [['Hitam', '#17191b'], ['Biru tua', '#13253a'], ['Merah', '#5a1c1c']],
  },
];

/* ------------------------------------------------------------------ */
/* Bagian SVG bersama                                                  */
/* ------------------------------------------------------------------ */
const stops = cols => cols.map((c, i) => `<stop offset="${(i / (cols.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('');
function polar(r, deg, cx = C, cy = Y) {
  const a = (deg - 90) * Math.PI / 180;
  return [+(cx + r * Math.cos(a)).toFixed(2), +(cy + r * Math.sin(a)).toFixed(2)];
}

function strapSVG(uid, s, width = 104) {
  const x = C - width / 2;
  let o = '';
  const pieces = [[-20, 116], [284, 116]];
  for (const [y, h] of pieces) {
    const fill = s.strapType === 'bracelet' || s.strapType === 'mesh' ? `url(#${uid}c)` : s.strap;
    o += `<rect x="${x}" y="${y}" width="${width}" height="${h}" rx="9" fill="${fill}"/>`;
    if (s.strapType === 'mesh') o += `<rect x="${x}" y="${y}" width="${width}" height="${h}" rx="9" fill="url(#${uid}m)"/>`;
    if (s.strapType === 'bracelet') {
      for (let ly = y + 12; ly < y + h; ly += 15) o += `<line x1="${x}" y1="${ly}" x2="${x + width}" y2="${ly}" stroke="#000" stroke-opacity=".28"/>`;
      o += `<line x1="${x + width / 3}" y1="${y}" x2="${x + width / 3}" y2="${y + h}" stroke="#000" stroke-opacity=".2"/><line x1="${x + width * 2 / 3}" y1="${y}" x2="${x + width * 2 / 3}" y2="${y + h}" stroke="#000" stroke-opacity=".2"/>`;
    }
    if (s.strapType === 'leather') {
      const st = s.stitch || 'rgba(255,255,255,.28)';
      o += `<line x1="${x + 7}" y1="${y}" x2="${x + 7}" y2="${y + h}" stroke="${st}" stroke-dasharray="3 3"/><line x1="${x + width - 7}" y1="${y}" x2="${x + width - 7}" y2="${y + h}" stroke="${st}" stroke-dasharray="3 3"/>`;
    }
    if (s.strapType === 'rubber') {
      o += `<rect x="${C - width * 0.16}" y="${y}" width="${width * 0.32}" height="${h}" fill="#000" opacity=".18"/>`;
      for (let ly = y + 8; ly < y + h; ly += 10) o += `<line x1="${x + 6}" y1="${ly}" x2="${C - width * 0.2}" y2="${ly}" stroke="#fff" stroke-opacity=".05"/><line x1="${C + width * 0.2}" y1="${ly}" x2="${x + width - 6}" y2="${ly}" stroke="#fff" stroke-opacity=".05"/>`;
    }
    if (s.strapType === 'resin' && y > 0) {
      for (let hy = y + 34; hy < y + h - 4; hy += 18) o += `<circle cx="${C}" cy="${hy}" r="3.4" fill="#000" opacity=".7"/>`;
    }
    o += `<rect x="${x}" y="${y}" width="${width}" height="${h}" rx="9" fill="url(#${uid}s)"/>`;
  }
  return o;
}

function baseDefs(uid, s) {
  return `
    <linearGradient id="${uid}c" x1="0" y1="0" x2="1" y2="1">${stops(CASES[s.case])}</linearGradient>
    <linearGradient id="${uid}s" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>
    <pattern id="${uid}m" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 4L4 0" stroke="#000" stroke-opacity=".35" stroke-width=".8"/></pattern>
    <radialGradient id="${uid}g" cx="32%" cy="22%" r="62%"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <filter id="${uid}f" x="-50%" y="-50%" width="200%" height="200%"><feDropShadow dx="1.6" dy="2.6" stdDeviation="1.4" flood-opacity=".45"/></filter>`;
}

/* ------------------------------------------------------------------ */
/* Jam analog                                                          */
/* ------------------------------------------------------------------ */
function handPath(type, len, w) {
  const L = Y - len;
  switch (type) {
    case 'sword': return `M${C - w / 2} ${Y + 12} L${C - w / 2} ${Y - 4} L${C} ${L} L${C + w / 2} ${Y - 4} L${C + w / 2} ${Y + 12} Z`;
    case 'leaf': return `M${C} ${Y + 10} C${C + w * 1.1} ${Y - len * 0.25} ${C + w * 0.6} ${Y - len * 0.75} ${C} ${L} C${C - w * 0.6} ${Y - len * 0.75} ${C - w * 1.1} ${Y - len * 0.25} ${C} ${Y + 10} Z`;
    case 'arrow': return `M${C - w * 0.28} ${Y + 12} L${C - w * 0.28} ${Y - len * 0.68} L${C - w * 0.8} ${Y - len * 0.68} L${C} ${L} L${C + w * 0.8} ${Y - len * 0.68} L${C + w * 0.28} ${Y - len * 0.68} L${C + w * 0.28} ${Y + 12} Z`;
    default: return `M${C - w / 2} ${Y + 12} L${C - w / 2} ${L + w / 2} Q${C} ${L - w / 2} ${C + w / 2} ${L + w / 2} L${C + w / 2} ${Y + 12} Z`;
  }
}

function analogSVG(w, uid) {
  const s = w.style;
  const R = s.bezel === 'none' ? 104 : 92;
  const hc = s.handColor, lume = s.lume || hc;
  let o = `<svg viewBox="0 0 300 380" xmlns="http://www.w3.org/2000/svg" class="watch-svg"><defs>${baseDefs(uid, s)}
    <radialGradient id="${uid}d" cx="50%" cy="38%" r="70%">${stops(s.dial)}</radialGradient></defs>`;

  o += strapSVG(uid, s);
  for (const x of [C - 68, C + 46]) for (const y of [Y - 124, Y + 84]) o += `<rect x="${x}" y="${y}" width="22" height="40" rx="7" fill="url(#${uid}c)"/>`;
  if (s.chrono) for (const a of [60, 120]) o += `<rect x="${C - 7}" y="${Y - 133}" width="14" height="18" rx="3" fill="url(#${uid}c)" transform="rotate(${a} ${C} ${Y})"/>`;
  o += `<rect x="${C + 110}" y="${Y - 12}" width="16" height="24" rx="4" fill="url(#${uid}c)"/>`;
  for (let i = 0; i < 5; i++) o += `<line x1="${C + 113 + i * 2.5}" y1="${Y - 10}" x2="${C + 113 + i * 2.5}" y2="${Y + 10}" stroke="#000" stroke-opacity=".25"/>`;

  // case
  o += `<circle cx="${C}" cy="${Y}" r="118" fill="url(#${uid}c)"/><circle cx="${C}" cy="${Y}" r="117.5" fill="none" stroke="#000" stroke-opacity=".35"/>`;

  // bezel
  if (s.bezel === 'dots') {
    o += `<circle cx="${C}" cy="${Y}" r="111" fill="${s.bezelColor}"/><circle cx="${C}" cy="${Y}" r="92.5" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="2"/>`;
    for (let i = 0; i < 12; i++) {
      const a = i * 30, [px, py] = polar(101.5, a);
      if (i === 0) {
        const [ax, ay] = polar(108, -5), [bx, by] = polar(108, 5), [tx, ty] = polar(96, 0);
        o += `<polygon points="${ax},${ay} ${bx},${by} ${tx},${ty}" fill="${lume}"/>`;
      } else if (i % 2 === 0) {
        o += `<text x="${px}" y="${py}" transform="rotate(${a} ${px} ${py})" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="700" font-size="10" fill="#e3ebe7">${i * 5}</text>`;
      } else {
        o += `<circle cx="${px}" cy="${py}" r="2.4" fill="#e3ebe7"/>`;
      }
    }
    for (let m = 1; m < 15; m++) { const [px, py] = polar(104, m * 6); if (m % 5) o += `<circle cx="${px}" cy="${py}" r="1" fill="#e3ebe7" opacity=".7"/>`; }
  } else if (s.bezel === 'ring') {
    o += `<circle cx="${C}" cy="${Y}" r="110" fill="url(#${uid}c)"/><circle cx="${C}" cy="${Y}" r="93" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="2"/>`;
    for (let i = 0; i < 60; i++) { const [x1, y1] = polar(100, i * 6), [x2, y2] = polar(i % 5 ? 104 : 107, i * 6); o += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#000" stroke-opacity=".22"/>`; }
  } else {
    o += `<circle cx="${C}" cy="${Y}" r="${R + 2}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2"/>`;
  }

  // dial
  o += `<circle cx="${C}" cy="${Y}" r="${R}" fill="url(#${uid}d)"/>`;
  if (s.sunburst) for (let i = 0; i < 90; i++) { const [x2, y2] = polar(R, i * 4); o += `<line x1="${C}" y1="${Y}" x2="${x2}" y2="${y2}" stroke="#fff" stroke-opacity="${i % 2 ? 0.05 : 0.02}" stroke-width="1.4"/>`; }

  // minute track
  for (let i = 0; i < 60; i++) {
    if (i % 5 === 0 && s.indices !== 'minimal') continue;
    const [x1, y1] = polar(R - 4, i * 6), [x2, y2] = polar(R - 8, i * 6);
    o += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${hc}" stroke-opacity=".45" stroke-width=".8"/>`;
  }

  // indeks jam
  const romans = { 0: 'XII', 3: 'III', 6: 'VI', 9: 'IX' };
  for (let i = 0; i < 12; i++) {
    const a = i * 30;
    if (s.date && i === 3) continue;
    if (s.openHeart && i === 6) continue;
    const rot = `transform="rotate(${a} ${C} ${Y})"`;
    if (s.indices === 'bars') {
      const len = s.chrono ? 12 : 18;
      if (i === 0) o += `<rect x="${C - 6.5}" y="${Y - R + 10}" width="5" height="${len}" rx="1" fill="${lume}" stroke="#000" stroke-opacity=".3" stroke-width=".6"/><rect x="${C + 1.5}" y="${Y - R + 10}" width="5" height="${len}" rx="1" fill="${lume}" stroke="#000" stroke-opacity=".3" stroke-width=".6"/>`;
      else o += `<rect x="${C - 2.5}" y="${Y - R + 10}" width="5" height="${len}" rx="1" fill="${lume}" stroke="#000" stroke-opacity=".3" stroke-width=".6" ${rot}/>`;
    } else if (s.indices === 'arabic') {
      if (i % 3 === 0) {
        const [px, py] = polar(R - 24, a);
        o += `<text x="${px}" y="${py}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="700" font-size="22" fill="${lume}">${i === 0 ? 12 : i}</text>`;
      } else o += `<rect x="${C - 1.5}" y="${Y - R + 10}" width="3" height="11" rx="1" fill="${lume}" ${rot}/>`;
      const [qx, qy] = polar(R - 50, a);
      o += `<text x="${qx}" y="${qy}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="600" font-size="7.5" fill="${hc}" opacity=".6">${i === 0 ? 24 : i + 12}</text>`;
    } else if (s.indices === 'roman') {
      if (romans[i]) {
        const [px, py] = polar(R - 21, a);
        o += `<text x="${px}" y="${py}" text-anchor="middle" dominant-baseline="central" font-family="Fraunces, serif" font-size="16" fill="${hc}">${romans[i]}</text>`;
      } else { const [px, py] = polar(R - 15, a); o += `<circle cx="${px}" cy="${py}" r="2.3" fill="${hc}"/>`; }
    } else if (s.indices === 'minimal') {
      if (i % 3 === 0) {
        if (i === 0) o += `<rect x="${C - 3.2}" y="${Y - R + 8}" width="1.6" height="16" fill="${hc}"/><rect x="${C + 1.6}" y="${Y - R + 8}" width="1.6" height="16" fill="${hc}"/>`;
        else o += `<rect x="${C - 0.8}" y="${Y - R + 8}" width="1.6" height="16" fill="${hc}" ${rot}/>`;
      }
    } else if (s.indices === 'dots') {
      if (i === 0) {
        const [ax, ay] = polar(R - 10, -4), [bx, by] = polar(R - 10, 4), [tx, ty] = polar(R - 24, 0);
        o += `<polygon points="${ax},${ay} ${bx},${by} ${tx},${ty}" fill="${lume}"/>`;
      } else { const [px, py] = polar(R - 16, a); o += `<circle cx="${px}" cy="${py}" r="4.2" fill="${lume}" stroke="#000" stroke-opacity=".3" stroke-width=".6"/>`; }
    }
  }

  // tulisan pada dial
  let brandY = Y - R * 0.42, labelY = Y + R * 0.36;
  if (s.indices === 'arabic') { brandY = Y - R * 0.27; labelY = Y + R * 0.3; }
  if (s.chrono) { brandY = Y - R * 0.48; labelY = Y - R * 0.34; }
  if (s.openHeart) { brandY = Y - R * 0.46; labelY = Y - R * 0.32; }
  o += `<text x="${C}" y="${brandY}" text-anchor="middle" font-family="Fraunces, serif" font-size="13" letter-spacing="4" fill="${hc}">KALA</text>`;
  if (s.label) o += `<text x="${C}" y="${labelY}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6.2" letter-spacing="2" fill="${hc}" opacity=".7">${s.label}</text>`;

  // jendela tanggal
  if (s.date) {
    const dx = C + R * 0.58;
    o += `<rect x="${dx}" y="${Y - 8}" width="21" height="16" rx="2" fill="#f6f3ea" stroke="#000" stroke-opacity=".45"/>
      <text data-t="date" x="${dx + 10.5}" y="${Y + 0.5}" text-anchor="middle" dominant-baseline="central" font-family="Manrope, sans-serif" font-weight="700" font-size="10" fill="#1b1b1b">1</text>`;
  }

  // sub-dial kronograf
  if (s.chrono) {
    const sr = R * 0.24;
    const subs = [['run', C - R * 0.5, Y], ['min', C + R * 0.5, Y], ['hr', C, Y + R * 0.5]];
    for (const [k, x, y] of subs) {
      o += `<circle cx="${x}" cy="${y}" r="${sr}" fill="#fff" fill-opacity=".05" stroke="${hc}" stroke-opacity=".35" stroke-width=".8"/>`;
      for (let i = 0; i < 12; i++) { const [x1, y1] = polar(sr - 1.5, i * 30, x, y), [x2, y2] = polar(sr - (i % 3 ? 3.5 : 5.5), i * 30, x, y); o += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${hc}" stroke-opacity=".6" stroke-width=".8"/>`; }
      o += `<g data-h="sub-${k}" data-cx="${x}" data-cy="${y}"><line x1="${x}" y1="${y + 3}" x2="${x}" y2="${y - sr + 3}" stroke="${k === 'run' ? hc : s.accent}" stroke-width="1.3" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="1.9" fill="${k === 'run' ? hc : s.accent}"/></g>`;
    }
  }

  // open heart
  if (s.openHeart) {
    const hx = C, hy = Y + R * 0.48, hr = R * 0.22;
    o += `<circle cx="${hx}" cy="${hy}" r="${hr + 2.5}" fill="url(#${uid}c)"/><circle cx="${hx}" cy="${hy}" r="${hr}" fill="#17110b"/>
      <circle cx="${hx - hr * 0.55}" cy="${hy + hr * 0.45}" r="${hr * 0.45}" fill="none" stroke="#b78d45" stroke-width="2.2" stroke-dasharray="1.6 1.4"/>
      <circle cx="${hx}" cy="${hy}" r="${hr * 0.3}" fill="none" stroke="#d9d0c0" stroke-opacity=".5" stroke-width=".6"/>
      <circle cx="${hx}" cy="${hy}" r="${hr * 0.18}" fill="none" stroke="#d9d0c0" stroke-opacity=".5" stroke-width=".6"/>
      <g data-h="bal" data-cx="${hx}" data-cy="${hy}"><circle cx="${hx}" cy="${hy}" r="${hr * 0.74}" fill="none" stroke="#e5c47e" stroke-width="2"/>
        ${[0, 120, 240].map(a => { const [ex, ey] = polar(hr * 0.74, a, hx, hy); return `<line x1="${hx}" y1="${hy}" x2="${ex}" y2="${ey}" stroke="#e5c47e" stroke-width="1.2"/>`; }).join('')}
        ${[60, 180, 300].map(a => { const [ex, ey] = polar(hr * 0.74, a, hx, hy); return `<circle cx="${ex}" cy="${ey}" r="1.3" fill="#e5c47e"/>`; }).join('')}</g>
      <rect x="${hx - hr}" y="${hy - 2.2}" width="${hr * 2}" height="4.4" rx="2" fill="url(#${uid}c)" transform="rotate(-28 ${hx} ${hy})"/>
      <circle cx="${hx}" cy="${hy}" r="2.4" fill="#b3263a"/>
      <circle cx="${hx}" cy="${hy}" r="${hr}" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="1.5"/>`;
  }

  // jarum
  const hour = { len: R * 0.55, w: 9 }, minute = { len: R * 0.84, w: 6.5 };
  const lumeLine = (len) => (s.lume && s.lume !== hc && (s.hands === 'sword' || s.hands === 'arrow'))
    ? `<line x1="${C}" y1="${Y - len * 0.22}" x2="${C}" y2="${Y - len * 0.8}" stroke="${s.lume}" stroke-width="2.6" stroke-linecap="round"/>` : '';
  o += `<g filter="url(#${uid}f)">
    <g data-h="h"><path d="${handPath(s.hands, hour.len, hour.w)}" fill="${hc}" stroke="#000" stroke-opacity=".3" stroke-width=".6"/>${lumeLine(hour.len)}</g>
    <g data-h="m"><path d="${handPath(s.hands, minute.len, minute.w)}" fill="${hc}" stroke="#000" stroke-opacity=".3" stroke-width=".6"/>${lumeLine(minute.len)}</g>
    <g data-h="s"><line x1="${C}" y1="${Y + R * 0.22}" x2="${C}" y2="${Y - R * 0.92}" stroke="${s.accent}" stroke-width="1.4" stroke-linecap="round"/><circle cx="${C}" cy="${Y + R * 0.15}" r="3.2" fill="${s.accent}"/></g>
    <circle cx="${C}" cy="${Y}" r="5" fill="${hc}"/><circle cx="${C}" cy="${Y}" r="2.4" fill="${s.accent}"/>
  </g>`;

  // pantulan kaca
  o += `<circle cx="${C}" cy="${Y}" r="${R}" fill="url(#${uid}g)" pointer-events="none"/>`;
  return o + '</svg>';
}

/* ------------------------------------------------------------------ */
/* Jam digital: angka 7 segmen digambar sendiri                       */
/* ------------------------------------------------------------------ */
const SEGMAP = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', ' ': '' };

function segSVG(x, y, w, h, t, idx) {
  const g = 0.7, ht = t / 2;
  const H = (x0, x1, yc) => `${x0 + g},${yc} ${x0 + g + ht},${yc - ht} ${x1 - g - ht},${yc - ht} ${x1 - g},${yc} ${x1 - g - ht},${yc + ht} ${x0 + g + ht},${yc + ht}`;
  const V = (xc, y0, y1) => `${xc},${y0 + g} ${xc + ht},${y0 + g + ht} ${xc + ht},${y1 - g - ht} ${xc},${y1 - g} ${xc - ht},${y1 - g - ht} ${xc - ht},${y0 + g + ht}`;
  const xl = x + ht, xr = x + w - ht, yt = y + ht, ym = y + h / 2, yb = y + h - ht;
  const P = { a: H(xl, xr, yt), b: V(xr, yt, ym), c: V(xr, ym, yb), d: H(xl, xr, yb), e: V(xl, ym, yb), f: V(xl, yt, ym), g: H(xl, xr, ym) };
  return `<g data-d="${idx}">` + Object.entries(P).map(([k, p]) => `<polygon class="seg" data-s="${k}" points="${p}"/>`).join('') + '</g>';
}

function lcdSVG(bottom) {
  // layar kanonik 156 x 100, ditaruh di (72, 140)
  let o = `<g transform="translate(72 140)"><rect class="lcd-bg" width="156" height="100" rx="8"/>`;
  o += `<text class="lcd-t" data-t="tl" x="9" y="19" font-size="11"></text><text class="lcd-t" data-t="tr" x="147" y="19" font-size="11" text-anchor="end"></text>`;
  o += `<g transform="translate(3 0) skewX(-5)">`;
  [8, 36, 72, 100].forEach((x, i) => { o += segSVG(x, 28, 24, 46, 6, i); });
  o += `<g data-t="colon"><rect class="seg" x="63.5" y="40" width="5" height="5"/><rect class="seg" x="61.5" y="58" width="5" height="5"/></g>`;
  [128, 142].forEach((x, i) => { o += segSVG(x, 52, 11, 22, 3, i + 4); });
  o += `</g>`;
  if (bottom === 'text') o += `<text class="lcd-t" data-t="bl" x="9" y="92" font-size="8" opacity=".8">KALA · ALM · CHR</text>`;
  if (bottom === 'secbar') for (let i = 0; i < 30; i++) o += `<rect class="seg" data-sb="${i}" x="${9 + i * 4.6}" y="84" width="3.2" height="8" rx=".6"/>`;
  if (bottom === 'pwr') {
    o += `<text class="lcd-t" x="9" y="92" font-size="8">PWR</text>`;
    for (let i = 0; i < 10; i++) o += `<rect class="seg" data-pb="${i}" x="${32 + i * 8.5}" y="85" width="6.5" height="7" rx=".6"/>`;
    o += `<text class="lcd-t" x="147" y="92" font-size="8" text-anchor="end">SOLAR</text>`;
  }
  o += `<path d="M0 8 Q0 0 8 0 H148 Q156 0 156 8 V26 Q78 40 0 22 Z" fill="#fff" opacity=".07" pointer-events="none"/>`;
  return o + '</g>';
}

function digitalSVG(w, uid) {
  const s = w.style, l = s.lcd;
  let o = `<svg viewBox="0 0 300 380" xmlns="http://www.w3.org/2000/svg" class="watch-svg" style="--lcd-bg:${l.bg};--lcd-on:${l.on};--lcd-off:${l.off}"><defs>${baseDefs(uid, s)}</defs>`;
  o += strapSVG(uid, s, 120);
  if (s.variant === 'retro') {
    for (const [x, y] of [[26, 136], [26, 222], [262, 136], [262, 222]]) o += `<rect x="${x}" y="${y}" width="12" height="22" rx="3" fill="url(#${uid}c)"/>`;
    o += `<rect x="36" y="104" width="228" height="172" rx="30" fill="url(#${uid}c)"/><rect x="36.5" y="104.5" width="227" height="171" rx="30" fill="none" stroke="#000" stroke-opacity=".3"/>
      <rect x="52" y="118" width="196" height="144" rx="20" fill="#1d201f"/>
      <text x="150" y="133" text-anchor="middle" font-family="Fraunces, serif" font-size="10" letter-spacing="4" fill="#e2dccd">KALA</text>
      <g font-family="JetBrains Mono, monospace" font-size="6" fill="#d9a35f"><text x="62" y="133">LIGHT</text><text x="238" y="133" text-anchor="end">START</text><text x="62" y="254">MODE</text><text x="238" y="254" text-anchor="end">RESET</text></g>
      <text x="150" y="254" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="5.5" fill="#8b8f8b" letter-spacing="1">TAHAN AIR 50M</text>`;
    o += lcdSVG('text');
  } else if (s.variant === 'negative') {
    for (const [x, y] of [[30, 150], [30, 214], [258, 150], [258, 214]]) o += `<rect x="${x}" y="${y}" width="12" height="18" rx="4" fill="#26292c"/>`;
    o += `<rect x="40" y="100" width="220" height="180" rx="56" fill="url(#${uid}c)"/><rect x="40.5" y="100.5" width="219" height="179" rx="56" fill="none" stroke="#fff" stroke-opacity=".06"/>
      <rect x="60" y="124" width="180" height="132" rx="30" fill="#0a0b0c" stroke="#2d3235"/>
      <text x="150" y="116" text-anchor="middle" font-family="Fraunces, serif" font-size="9" letter-spacing="4" fill="#6ff2e2" opacity=".85">KALA</text>
      <text x="150" y="271" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="5.8" letter-spacing="1.6" fill="#7d8386">MALAM · 100M</text>`;
    o += lcdSVG('secbar');
  } else {
    const oct = r => Array.from({ length: 8 }, (_, i) => polar(r, 22.5 + i * 45).join(',')).join(' ');
    for (const [x, y] of [[14, 140], [14, 222], [268, 140], [268, 222]]) o += `<rect x="${x}" y="${y}" width="18" height="20" rx="4" fill="url(#${uid}c)"/><rect x="${x + (x < 100 ? 0 : 14)}" y="${y + 4}" width="4" height="12" rx="1" fill="#e46a2c"/>`;
    o += `<polygon points="${oct(130)}" fill="url(#${uid}c)" stroke="#000" stroke-opacity=".4"/>
      <polygon points="${oct(112)}" fill="#2b221c"/>
      <pattern id="${uid}p" width="3" height="3" patternUnits="userSpaceOnUse"><path d="M0 0V3" stroke="#3d3027" stroke-width="1"/></pattern>
      <polygon points="${oct(112)}" fill="url(#${uid}p)"/>
      <polygon points="${oct(112)}" fill="none" stroke="#e46a2c" stroke-opacity=".6"/>
      ${[45, 135, 225, 315].map(a => { const [x, y] = polar(121, a); return `<circle cx="${x}" cy="${y}" r="4" fill="#9aa0a3"/><line x1="${x - 2.5}" y1="${y}" x2="${x + 2.5}" y2="${y}" stroke="#333"/>`; }).join('')}
      <text x="150" y="122" text-anchor="middle" font-family="Fraunces, serif" font-size="10" letter-spacing="4" fill="#ef7a3a">KALA</text>
      <text x="150" y="262" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="6.2" letter-spacing="1.6" fill="#ef7a3a">TANGGUH · SOLAR · 200M</text>`;
    o += lcdSVG('pwr');
  }
  return o + '</svg>';
}

/* ------------------------------------------------------------------ */
/* Instance jam                                                        */
/* ------------------------------------------------------------------ */
const instances = new Set();
let uidCounter = 0;

function createInstance(container, w) {
  const uid = 'k' + (++uidCounter);
  container.innerHTML = w.display === 'analog' ? analogSVG(w, uid) : digitalSVG(w, uid);
  const svg = container.querySelector('svg');
  const inst = {
    w, uid, svg, offset: 0, frozen: null, visible: true, cache: '',
    state: { level: 100, mode: 'time', litUntil: 0, lit: false, chrono: { running: false, start: 0, elapsed: 0 }, step: 1, lowCharge: false, weakBattery: false },
  };
  if (w.display === 'analog') {
    inst.hands = {};
    $$('[data-h]', svg).forEach(g => { inst.hands[g.dataset.h] = g; });
    inst.dateEl = $('[data-t="date"]', svg);
  } else {
    inst.digits = $$('[data-d]', svg).sort((a, b) => a.dataset.d - b.dataset.d);
    inst.tl = $('[data-t="tl"]', svg); inst.tr = $('[data-t="tr"]', svg);
    inst.colon = $$('[data-t="colon"] .seg', svg);
    inst.secbar = $$('[data-sb]', svg); inst.pwrbar = $$('[data-pb]', svg);
  }
  instances.add(inst);
  return inst;
}
const removeInstance = inst => { if (inst) instances.delete(inst); };
const timeOf = inst => inst.frozen ?? (Date.now() + inst.offset);
function stopClock(inst) { if (inst.frozen == null) inst.frozen = timeOf(inst); }
function startClock(inst) { if (inst.frozen != null) { inst.offset = inst.frozen - Date.now(); inst.frozen = null; } }
const chronoElapsed = c => c.elapsed + (c.running ? Date.now() - c.start : 0);
function toggleChrono(c) {
  if (c.running) { c.elapsed += Date.now() - c.start; c.running = false; }
  else { c.start = Date.now(); c.running = true; }
}
function resetChrono(c) { if (!c.running) c.elapsed = 0; }

function rot(el, a, cx = C, cy = Y) { if (el) el.setAttribute('transform', `rotate(${a.toFixed(2)} ${cx} ${cy})`); }

function renderAnalog(inst, now) {
  const { w, state: st, hands } = inst;
  const d = new Date(timeOf(inst));
  const h = d.getHours(), m = d.getMinutes(), s = d.getSeconds(), ms = d.getMilliseconds();
  let sec;
  if (w.power === 'auto') sec = s + Math.floor(ms / 125) / 8; // 8 ketukan per detik, terlihat menyapu
  else {
    const step = st.step || 1;
    const base = Math.floor(s / step) * step;
    const phase = (s - base) * 1000 + ms;
    const e = phase < 90 ? 1 - Math.pow(1 - phase / 90, 3) : 1;
    sec = base - step * (1 - e);
  }
  const min = m + s / 60 + ms / 60000;
  rot(hands.h, ((h % 12) + min / 60) * 30);
  rot(hands.m, min * 6);
  if (w.style.chrono) {
    const el = chronoElapsed(st.chrono);
    rot(hands.s, Math.floor(el / 200) * 0.2 * 6);
    const sub = (k, a) => { const g = hands['sub-' + k]; rot(g, a, +g.dataset.cx, +g.dataset.cy); };
    sub('run', sec * 6);
    sub('min', ((el / 60000) % 30) * 12);
    sub('hr', ((el / 3600000) % 12) * 30);
  } else rot(hands.s, sec * 6);
  if (hands.bal) {
    const a = inst.frozen == null ? Math.sin(now / 1000 * Math.PI * 2 * 1.25) * 165 : 0;
    rot(hands.bal, a, +hands.bal.dataset.cx, +hands.bal.dataset.cy);
  }
  if (inst.dateEl) { const t = String(d.getDate()); if (inst.dateEl.textContent !== t) inst.dateEl.textContent = t; }
}

function setDigit(g, ch) {
  const on = SEGMAP[ch] ?? '';
  for (const p of g.children) p.classList.toggle('on', on.includes(p.dataset.s));
}

function renderDigital(inst, now) {
  const { state: st, svg } = inst;
  const lit = now < st.litUntil;
  if (lit !== st.lit) {
    st.lit = lit;
    svg.style.setProperty('--lcd-bg', lit ? inst.w.style.lcd.lit : inst.w.style.lcd.bg);
  }
  const d = new Date(timeOf(inst));
  let tl, tr, big, small, colon;
  if (st.mode === 'date') {
    tl = 'TGL'; tr = DAYS[d.getDay()]; big = pad(d.getDate()) + pad(d.getMonth() + 1); small = String(d.getFullYear()).slice(-2); colon = false;
  } else if (st.mode === 'stw') {
    const el = chronoElapsed(st.chrono);
    tl = 'STW'; tr = st.chrono.running ? 'RUN' : 'STP';
    big = pad(Math.min(99, Math.floor(el / 60000))) + pad(Math.floor(el / 1000) % 60);
    small = pad(Math.floor(el / 10) % 100); colon = true;
  } else {
    tl = DAYS[d.getDay()]; tr = pad(d.getDate()) + '.' + pad(d.getMonth() + 1);
    big = pad(d.getHours()) + pad(d.getMinutes()); small = pad(d.getSeconds());
    colon = inst.frozen != null || d.getMilliseconds() < 500;
  }
  const blink = Math.floor(now / 500) % 2 === 0;
  if (st.lowCharge) { tl = blink ? 'CHG' : ''; }
  if (st.weakBattery) { tl = blink ? 'BAT' : ''; }
  const blank = st.level <= 0;
  const secs = d.getSeconds();
  const pw = Math.ceil(st.level / 10);
  const key = [tl, tr, big, small, colon, blank, secs, pw, st.weakBattery].join('|');
  if (key === inst.cache) return;
  inst.cache = key;
  for (let i = 0; i < 4; i++) setDigit(inst.digits[i], big[i]);
  setDigit(inst.digits[4], small[0]); setDigit(inst.digits[5], small[1]);
  if (inst.tl.textContent !== tl) inst.tl.textContent = tl;
  if (inst.tr.textContent !== tr) inst.tr.textContent = tr;
  inst.colon.forEach(c => c.classList.toggle('on', colon));
  const n = st.mode === 'time' ? Math.floor(secs / 2) + 1 : 30;
  inst.secbar.forEach((b, i) => b.classList.toggle('on', i < n));
  inst.pwrbar.forEach((b, i) => b.classList.toggle('on', i < pw));
  svg.classList.toggle('blank', blank);
  svg.style.setProperty('--lcd-dim', st.weakBattery ? '.4' : '1');
}

/* ------------------------------------------------------------------ */
/* Simulasi tenaga di jendela detail                                   */
/* ------------------------------------------------------------------ */
function rotorSVG(uid) {
  const gear = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c9a35b"/><circle cx="${x}" cy="${y}" r="${r + 1.2}" fill="none" stroke="#c9a35b" stroke-width="2.6" stroke-dasharray="2 1.6"/><circle cx="${x}" cy="${y}" r="2" fill="#b3263a"/>`;
  return `<svg viewBox="0 0 200 200" class="rotor-svg" role="img" aria-label="Tampak belakang mesin otomatis dengan rotor">
    <defs><linearGradient id="${uid}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f1e3c0"/><stop offset=".5" stop-color="#b8924f"/><stop offset="1" stop-color="#e9d39a"/></linearGradient>
    <radialGradient id="${uid}p" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#d3d7d5"/><stop offset="1" stop-color="#8a8f8d"/></radialGradient></defs>
    <circle cx="100" cy="100" r="97" fill="#2a2c2b" stroke="#555"/>
    <circle cx="100" cy="100" r="86" fill="url(#${uid}p)"/>
    ${[20, 32, 44, 56, 68, 80].map(r => `<circle cx="100" cy="100" r="${r}" fill="none" stroke="#fff" stroke-opacity=".14"/>`).join('')}
    ${gear(62, 68, 15)}${gear(66, 132, 11)}${gear(134, 66, 9)}
    <g data-bal2><circle cx="138" cy="130" r="17" fill="none" stroke="#d8b46a" stroke-width="3"/>
      <line x1="121" y1="130" x2="155" y2="130" stroke="#d8b46a" stroke-width="1.6"/><line x1="138" y1="113" x2="138" y2="147" stroke="#d8b46a" stroke-width="1.6"/></g>
    <circle cx="138" cy="130" r="3" fill="#b3263a"/>
    <g data-rotor><path d="M14 100 A86 86 0 0 1 186 100 L120 100 A20 20 0 0 0 80 100 Z" fill="url(#${uid}r)" stroke="#7a5b2a" stroke-width=".8"/>
      <text x="100" y="56" text-anchor="middle" font-size="10" letter-spacing="3" fill="#6b4e22" font-family="Fraunces, serif">KALA</text>
      <text x="100" y="70" text-anchor="middle" font-size="5" letter-spacing="1.6" fill="#6b4e22" font-family="JetBrains Mono, monospace">OTOMATIS · 26 BATU</text></g>
    <circle cx="100" cy="100" r="7" fill="#9b9f9d" stroke="#555"/><circle cx="100" cy="100" r="2.5" fill="#b3263a"/>
  </svg>`;
}

const meterHTML = label => `<div class="meter"><div class="meter-top"><span>${label}</span><b data-pw-txt></b></div><div class="bar"><i data-pw-bar></i></div></div>`;

function buildSim(w, inst, root, stage) {
  const st = inst.state;
  const ac = new AbortController();
  const on = (el, ev, fn) => el && el.addEventListener(ev, fn, { signal: ac.signal });
  const isDigital = w.display === 'digital';
  let html = '<h3>Coba sendiri</h3>';

  if (w.power === 'auto') {
    st.level = 30;
    html += `<p class="hint">Tahan tombol di bawah, atau gosok-gosokkan kursor/jari di atas jam, untuk meniru gerakan tangan. Rotor berputar dan mengisi pegas utama. <em>Waktunya dipercepat.</em></p>
      <div class="rotor-wrap">${rotorSVG(inst.uid)}<div>${meterHTML('Cadangan tenaga')}<button class="btn btn-hold" data-hold>Tahan untuk menggoyang</button></div></div>`;
  } else if (w.power === 'solar') {
    st.level = 55;
    html += `<p class="hint">Geser intensitas cahaya. Sel surya mengubah cahaya jadi listrik untuk baterai isi ulang di dalam jam. Coba gelapkan sampai dayanya habis. <em>Waktunya dipercepat.</em></p>
      <label class="slider"><span>Cahaya</span><input type="range" min="0" max="100" value="55" data-light aria-label="Intensitas cahaya"><b data-light-txt></b></label>
      ${meterHTML('Daya tersimpan')}`;
  } else {
    st.level = isDigital ? 92 : 86;
    html += `<p class="hint">Baterai mengalirkan listrik ke kristal kuarsa yang bergetar 32.768 kali per detik. Sirkuit menghitungnya jadi satu pulsa tiap detik.</p>
      ${meterHTML('Baterai')}
      <div class="btn-row"><button class="btn small" data-weak>Simulasikan baterai hampir habis</button><button class="btn small ghost" data-replace>Ganti baterai</button></div>`;
  }
  if (isDigital) {
    html += `<div class="pad"><span class="pad-label">Tombol jam</span><div class="btn-row">
      <button class="btn key" data-k="light">LIGHT</button><button class="btn key" data-k="mode">MODE</button>
      <button class="btn key" data-k="start">START/STOP</button><button class="btn key" data-k="reset">RESET</button></div><small data-mode-txt></small></div>`;
  } else if (w.style.chrono) {
    html += `<div class="pad"><span class="pad-label">Kronograf</span><div class="btn-row">
      <button class="btn key" data-k="start">MULAI / HENTI</button><button class="btn key" data-k="reset">RESET</button></div></div>`;
  }
  html += `<p class="status" role="status" data-status></p><button class="btn ghost small" data-settime hidden>Setel ulang ke waktu sekarang</button>`;
  root.innerHTML = html;

  const pwBar = $('[data-pw-bar]', root), pwTxt = $('[data-pw-txt]', root);
  const status = $('[data-status]', root), setBtn = $('[data-settime]', root);
  const modeTxt = $('[data-mode-txt]', root);
  const MODES = { time: 'Mode: waktu', date: 'Mode: tanggal', stw: 'Mode: stopwatch' };
  if (modeTxt) modeTxt.textContent = MODES[st.mode];

  on(setBtn, 'click', () => { inst.offset = 0; if (inst.frozen != null) inst.frozen = Date.now(); });

  // tombol jam digital / kronograf
  $$('[data-k]', root).forEach(b => on(b, 'click', () => {
    if (st.level <= 0) return;
    const k = b.dataset.k;
    if (k === 'light') st.litUntil = performance.now() + 2500;
    if (k === 'mode') { const order = ['time', 'date', 'stw']; st.mode = order[(order.indexOf(st.mode) + 1) % 3]; }
    if (k === 'start') { if (isDigital) st.mode = 'stw'; toggleChrono(st.chrono); }
    if (k === 'reset') resetChrono(st.chrono);
    if (modeTxt) modeTxt.textContent = MODES[st.mode];
  }));

  // otomatis: rotor + goyangan
  const rotor = { a: 0, v: 0 };
  let holding = false;
  const rotorG = $('[data-rotor]', root), bal2 = $('[data-bal2]', root);
  if (w.power === 'auto') {
    const hold = $('[data-hold]', root);
    const setHold = v => { holding = v; hold.classList.toggle('active', v); };
    on(hold, 'pointerdown', e => { e.preventDefault(); setHold(true); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => on(hold, ev, () => setHold(false)));
    on(hold, 'keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); setHold(true); } });
    on(hold, 'keyup', () => setHold(false));
    let lp = null;
    const rub = e => {
      if (lp) rotor.v += Math.min(Math.hypot(e.clientX - lp.x, e.clientY - lp.y), 50) * 7;
      lp = { x: e.clientX, y: e.clientY };
    };
    on(stage, 'pointermove', rub);
    on($('.rotor-svg', root), 'pointermove', rub);
    on(stage, 'pointerleave', () => { lp = null; });
  }

  // surya
  const light = $('[data-light]', root), lightTxt = $('[data-light-txt]', root);
  const lightLabel = v => v < 8 ? 'Gelap total' : v < 35 ? 'Lampu ruangan' : v < 70 ? 'Mendung di luar' : 'Matahari langsung';

  // kuarsa
  on($('[data-weak]', root), 'click', () => { st.weakBattery = true; st.level = 6; });
  on($('[data-replace]', root), 'click', () => { st.weakBattery = false; st.level = 100; startClock(inst); });

  return {
    destroy() { ac.abort(); },
    update(dt, now) {
      const running = inst.frozen == null;
      let msg = '', warn = false;

      if (w.power === 'auto') {
        if (holding) rotor.v += 1700 * dt;
        rotor.v = Math.min(rotor.v, 1100) * Math.pow(0.4, dt);
        if (rotor.v < 1) rotor.v = 0;
        rotor.a = (rotor.a + rotor.v * dt) % 360;
        st.level = clamp(st.level - 1.0 * dt + rotor.v * dt * 0.011, 0, 100);
        rotorG.setAttribute('transform', `rotate(${rotor.a.toFixed(1)} 100 100)`);
        bal2.setAttribute('transform', `rotate(${running ? (Math.sin(now / 1000 * Math.PI * 2 * 1.25) * 160).toFixed(1) : 0} 138 130)`);
        if (st.level <= 0) stopClock(inst); else if (st.level > 3) startClock(inst);
        pwTxt.textContent = `± ${Math.round(st.level / 100 * 42)} jam`;
        if (inst.frozen != null) { msg = 'Pegas utama kosong, jadi jamnya berhenti. Goyangkan untuk menghidupkannya lagi.'; warn = true; }
        else if (rotor.v > 150) msg = 'Rotor berputar dan pegas utama terisi.';
        else if (st.level < 20) { msg = 'Cadangan menipis. Jam otomatis yang tidak dipakai 1–2 hari akan berhenti.'; warn = true; }
        else msg = 'Jam berjalan dari energi yang tersimpan di pegas utama.';
      } else if (w.power === 'solar') {
        const lv = +light.value;
        lightTxt.textContent = lightLabel(lv);
        st.level = clamp(st.level + (lv / 100 * 3.4 - 1.2) * dt, 0, 100);
        if (st.level <= 0) stopClock(inst); else if (st.level > 4) startClock(inst);
        const low = st.level < 15 && st.level > 0;
        if (isDigital) st.lowCharge = low; else st.step = low ? 2 : 1;
        pwTxt.textContent = `${Math.round(st.level)}%`;
        if (inst.frozen != null) { msg = 'Daya habis. Jam berhenti sampai kena cahaya lagi.'; warn = true; }
        else if (low) { msg = isDigital ? 'Daya rendah. Layar hanya berkedip CHG dan fungsi lain dimatikan.' : 'Daya rendah. Jarum detik melompat tiap 2 detik sebagai tanda minta cahaya.'; warn = true; }
        else if (lv / 100 * 3.4 > 1.2) msg = 'Cahaya cukup. Baterai isi ulang sedang terisi.';
        else msg = 'Cahaya terlalu redup, jam memakai daya tersimpan.';
      } else {
        if (st.weakBattery) {
          if (!isDigital) st.step = 4;
          msg = isDigital ? 'Baterai lemah. Layar meredup dan muncul tanda BAT.' : 'Baterai hampir habis. Jarum detik melompat 4 detik sekaligus, tanda saatnya ganti baterai.';
          warn = true;
        } else { st.step = 1; msg = isDigital ? 'Baterai dalam kondisi baik.' : 'Baterai dalam kondisi baik. Jarum detik melompat tepat sekali tiap detik.'; }
        pwTxt.textContent = `${Math.round(st.level)}%`;
      }

      pwBar.style.width = st.level.toFixed(1) + '%';
      pwBar.classList.toggle('low', st.level < 20);
      if (status.textContent !== msg) status.textContent = msg;
      status.classList.toggle('warn', warn);
      setBtn.hidden = !(running && Math.abs(inst.offset) > 1500);
      $$('[data-k]', root).forEach(b => { b.disabled = st.level <= 0; });
    },
  };
}

/* ------------------------------------------------------------------ */
/* Katalog                                                             */
/* ------------------------------------------------------------------ */
const filters = { display: 'all', power: 'all', sort: 'featured' };
const cards = [];
const io = new IntersectionObserver(entries => {
  for (const e of entries) { const c = cards.find(x => x.el === e.target); if (c) c.inst.visible = e.isIntersecting; }
}, { rootMargin: '120px' });

const tagsHTML = w => `<span class="tag">${DISPLAY[w.display]}</span><span class="tag tag-${w.power}">${POWER[w.power].label}</span>`;

function buildCatalog() {
  const grid = $('#grid');
  WATCHES.forEach((w, idx) => {
    const el = document.createElement('article');
    el.className = 'card';
    el.innerHTML = `<button class="card-hit" aria-label="Lihat detail ${w.name}"></button>
      <div class="card-stage"></div>
      <div class="card-body">
        <div class="tags">${tagsHTML(w)}</div>
        <h3>${w.name}</h3><p>${w.tagline}</p>
        <div class="card-foot"><span class="price">${rupiah(w.price)}</span><span class="more">Detail →</span></div>
      </div>`;
    grid.append(el);
    const inst = createInstance($('.card-stage', el), w);
    inst.visible = false;
    cards.push({ el, w, idx, inst });
    io.observe(el);
    $('.card-hit', el).addEventListener('click', () => openModal(w.id));
  });
}

function applyFilters() {
  const list = cards.filter(c => (filters.display === 'all' || c.w.display === filters.display) && (filters.power === 'all' || c.w.power === filters.power));
  const sorted = [...cards].sort((a, b) => filters.sort === 'price-asc' ? a.w.price - b.w.price : filters.sort === 'price-desc' ? b.w.price - a.w.price : a.idx - b.idx);
  const grid = $('#grid');
  sorted.forEach(c => { grid.append(c.el); c.el.hidden = !list.includes(c); });
  $('#count').textContent = `${list.length} jam`;
  const empty = $('#empty');
  empty.hidden = list.length > 0;
  if (!list.length) empty.textContent = filters.display === 'digital' && filters.power === 'auto'
    ? 'Belum ada jam digital bertenaga gerak tubuh. Kombinasi ini memang sangat langka. Coba pilih tenaga baterai atau surya.'
    : 'Tidak ada jam yang cocok dengan filter ini.';
  $$('.chips').forEach(g => $$('button', g).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === filters[g.dataset.group]))));
}

function initFilters() {
  $$('.chips').forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    filters[g.dataset.group] = b.dataset.v; applyFilters();
  }));
  $('#sort').addEventListener('change', e => { filters.sort = e.target.value; applyFilters(); });
  $$('[data-filter-power]').forEach(b => b.addEventListener('click', () => {
    filters.power = b.dataset.filterPower; filters.display = 'all'; applyFilters();
    $('#koleksi').scrollIntoView({ behavior: 'smooth' });
  }));
}

/* ------------------------------------------------------------------ */
/* Showcase per jenis                                                  */
/* ------------------------------------------------------------------ */
function buildShowcases() {
  const root = $('#tenaga');
  SHOWCASES.forEach((sc, i) => {
    const w = byId(sc.watch);
    const sec = document.createElement('section');
    sec.className = 'show' + (i % 2 ? ' flip' : '');
    sec.style.setProperty('--glow', sc.glow);
    sec.innerHTML = `
      <span class="bigword reveal" aria-hidden="true">${sc.word}</span>
      <div class="show-copy reveal">
        <p class="eyebrow">${sc.eyebrow}</p>
        <div class="stat"><b data-count="${sc.stat}" data-prefix="${sc.statPrefix || ''}">${sc.statPrefix || ''}0</b><span>${sc.statUnit}</span></div>
        <h2>${sc.title}</h2>
        <p>${sc.text}</p>
        <dl class="facts">${sc.facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
        <div class="swatch-row"><span class="filter-label">Tali</span>
          <div class="swatches">${sc.straps.map(([n, c], j) => `<button class="swatch" style="--c:${c}" data-c="${c}" data-n="${n}" aria-label="Tali ${n}" aria-pressed="${j === 0}"></button>`).join('')}</div>
          <span class="swatch-name">${sc.straps[0][0]}</span></div>
        <div class="show-actions">
          <button class="btn primary" data-open="${w.id}">Coba ${w.name} →</button>
          <button class="btn ghost" data-filter-power="${sc.key === 'digital' ? '' : sc.key}" data-filter-display="${sc.key === 'digital' ? 'digital' : ''}">Lihat semua</button>
        </div>
      </div>
      <div class="show-stage"><div class="show-glow"></div><div class="show-watch reveal" role="img" aria-label="Jam ${w.name}"></div></div>`;
    root.append(sec);

    const holder = $('.show-watch', sec);
    let strap = sc.straps[0][1];
    let inst = null;
    const mount = () => {
      removeInstance(inst);
      inst = createInstance(holder, { ...w, style: { ...w.style, strap } });
      inst.visible = true;
    };
    mount();
    $$('.swatch', sec).forEach(b => b.addEventListener('click', () => {
      strap = b.dataset.c; mount();
      $$('.swatch', sec).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      $('.swatch-name', sec).textContent = b.dataset.n;
    }));
    new IntersectionObserver(es => { if (inst) inst.visible = es[0].isIntersecting; }, { rootMargin: '100px' }).observe(sec);
  });

  // "Lihat semua" pada bagian digital memfilter berdasarkan tampilan
  $$('[data-filter-display]', root).forEach(b => {
    if (!b.dataset.filterDisplay) return;
    b.removeAttribute('data-filter-power');
    b.addEventListener('click', () => {
      filters.display = b.dataset.filterDisplay; filters.power = 'all'; applyFilters();
      $('#koleksi').scrollIntoView({ behavior: 'smooth' });
    });
  });
}

function countUp(el) {
  const target = +el.dataset.count, prefix = el.dataset.prefix || '';
  const t0 = performance.now(), dur = 1400;
  const fmt = n => prefix + Math.round(n).toLocaleString('id-ID');
  const step = now => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
    el.textContent = fmt(target * e);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function initReveal() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const obs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    const c = $('[data-count]', e.target);
    if (c && !c.dataset.done) { c.dataset.done = '1'; if (reduce) c.textContent = (c.dataset.prefix || '') + (+c.dataset.count).toLocaleString('id-ID'); else countUp(c); }
    obs.unobserve(e.target);
  }), { threshold: 0.25 });
  $$('.reveal').forEach(el => obs.observe(el));
}

/* ------------------------------------------------------------------ */
/* Jendela detail                                                      */
/* ------------------------------------------------------------------ */
let modalInst = null, sim = null, lastFocus = null;
const modal = $('#modal');

function openModal(id) {
  const w = byId(id); if (!w) return;
  lastFocus = document.activeElement;
  $('#mTags').innerHTML = tagsHTML(w);
  $('#mName').textContent = w.name;
  $('#mTagline').textContent = w.tagline;
  $('#mPrice').textContent = rupiah(w.price);
  $('#mDesc').textContent = w.desc;
  $('#mSpecs').innerHTML = `<dt>Tenaga</dt><dd>${POWER[w.power].long}</dd>` + Object.entries(w.specs).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('');
  modalInst = createInstance($('#mStage'), w);
  sim = buildSim(w, modalInst, $('#mSim'), $('.modal-stage'));
  modal.hidden = false;
  document.body.classList.add('lock');
  $('.modal-info').scrollTop = 0;
  $('#mClose').focus();
}

function closeModal() {
  if (modal.hidden) return;
  removeInstance(modalInst); modalInst = null;
  if (sim) sim.destroy(); sim = null;
  modal.hidden = true;
  document.body.classList.remove('lock');
  if (lastFocus) lastFocus.focus();
}

modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
document.addEventListener('keydown', e => {
  if (modal.hidden) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Tab') { // jaga fokus di dalam jendela
    const f = $$('button:not([disabled]), input, [href]', $('.modal-panel')).filter(x => !x.hidden && x.offsetParent);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openModal(b.dataset.open); });

/* ------------------------------------------------------------------ */
/* Mulai                                                               */
/* ------------------------------------------------------------------ */
const hero = createInstance($('#heroWatch'), byId('sagara'));
buildShowcases();
buildCatalog();
initFilters();
applyFilters();
initReveal();

const nowClock = $('#nowClock');
let lastT = performance.now(), lastClock = '';
function loop(now) {
  const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
  if (sim) sim.update(dt, now);
  for (const i of instances) if (i.visible) (i.w.display === 'analog' ? renderAnalog : renderDigital)(i, now);
  const d = new Date(), t = `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  if (t !== lastClock) { nowClock.textContent = t; lastClock = t; }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
