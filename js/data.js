// Isi koleksi Kala Atelier: teks halaman, spesifikasi, dan pose jam tiap langkah.
// Semua nama kaliber dan merek di sini fiktif.

export const PRESETS = {
  auto:   { movement: 'auto',   case: 'baja',      bezel: 'bertingkat', dial: 'ivory', hands: 'pedang', handColor: 'biru',  strap: 'kulit-cokelat', size: 40, date: true,  back: 'kaca' },
  quartz: { movement: 'quartz', case: 'champagne', bezel: 'polos',      dial: 'hijau', hands: 'daun',   handColor: 'emas',  strap: 'kulit-cokelat', size: 38, date: false, back: 'tutup' },
  solar:  { movement: 'solar',  case: 'baja',      bezel: 'selam',      dial: 'biru',  hands: 'batang', handColor: 'perak', strap: 'rantai',        size: 42, date: true,  back: 'tutup' },
};

const FRONT = { ry: 0, rx: 0.08, zoom: 1 };
const BACK = { ry: Math.PI, rx: 0.08, zoom: 1 };

export const WATCHES = [
  {
    slug: 'sagara', model: 'auto', no: '01', name: 'Sagara', kind: 'Otomatis',
    type: 'Analog · Tenaga gerak tubuh',
    tagline: 'Tidak butuh baterai. Ia hidup dari gerak tanganmu.',
    intro: 'Rotor di balik case berayun setiap tanganmu bergerak, dan tenaganya disimpan di pegas.',
    price: 8450000,
    facts: [['Cadangan', '42 jam'], ['Getaran', '28.800/jam'], ['Tahan air', '100 m']],
    steps: [
      { title: 'Gerak tangan jadi tenaga', text: 'Rotor emas berayun dan menggulung pegas.', pose: { ...BACK, ry: Math.PI + 0.35, zoom: 1.05 } },
      { title: 'Cadangan 42 jam', text: 'Dilepas semalam, pagi masih berjalan.', pose: { ...BACK, ry: Math.PI - 0.4, rx: 0.3, zoom: 1.22 } },
      { title: 'Roda balans', text: 'Berayun empat kali per detik dengan irama tetap.', pose: { ...BACK, ry: Math.PI + 0.15, rx: -0.15, zoom: 1.4 } },
      { title: 'Detik yang menyapu', text: 'Jarum detiknya meluncur, bukan melompat.', pose: { ...FRONT, ry: -0.3, zoom: 1.3 } },
    ],
    specs: [
      ['Mesin', 'Kaliber KA-28, otomatis'], ['Batu permata', '28'], ['Frekuensi', '4 Hz · 28.800 getaran/jam'],
      ['Cadangan tenaga', '42 jam'], ['Diameter', '40 mm'], ['Tebal', '11,8 mm'],
      ['Case', 'Baja 316L dipoles'], ['Kaca', 'Safir kubah, anti-pantul'], ['Tutup belakang', 'Safir, mesin terlihat'],
      ['Tahan air', '100 m'], ['Tali', 'Kulit sapi cokelat, gesper baja'], ['Garansi', '3 tahun'],
    ],
    care: 'Lama disimpan? Putar mahkotanya 30 kali. Servis tiap lima tahun.',
  },
  {
    slug: 'embun', model: 'quartz', no: '02', name: 'Embun', kind: 'Kuarsa',
    type: 'Analog · Tenaga baterai',
    tagline: 'Satu detik, satu lompatan yang tepat.',
    intro: 'Baterai kecil menggetarkan kristal kuarsa, lalu jarum detik melompat tepat tiap detik.',
    price: 4950000,
    facts: [['Akurasi', '± 15 dtk/bln'], ['Baterai', '± 3 tahun'], ['Tebal', '7,2 mm']],
    steps: [
      { title: 'Baterai', text: 'Satu baterai kecil, tahan sekitar tiga tahun.', pose: { ...BACK, ry: Math.PI - 0.3, zoom: 1.1 } },
      { title: 'Kristal kuarsa', text: 'Bergetar 32.768 kali per detik, sangat stabil.', pose: { ...FRONT, ry: 0.5, rx: 0.25, zoom: 1.2 } },
      { title: 'Satu lompatan', text: 'Tiap pulsa mendorong jarum satu detik.', pose: { ...FRONT, ry: -0.2, zoom: 1.35 } },
      { title: 'Hanya 7,2 mm', text: 'Cukup tipis untuk masuk ke balik manset.', pose: { ...FRONT, ry: 1.25, rx: 0.05, zoom: 1.1 } },
    ],
    specs: [
      ['Mesin', 'Kaliber KQ-7, kuarsa'], ['Akurasi', '± 15 detik per bulan'], ['Baterai', 'SR621SW · ± 3 tahun'],
      ['Diameter', '38 mm'], ['Tebal', '7,2 mm'], ['Case', 'Baja, lapisan champagne'],
      ['Dial', 'Hijau hutan, sunburst'], ['Kaca', 'Safir datar'], ['Tutup belakang', 'Baja berukir'],
      ['Tahan air', '50 m'], ['Tali', 'Kulit sapi cokelat'], ['Garansi', '2 tahun'],
    ],
    care: 'Jarum melompat dua detik sekaligus? Saatnya ganti baterai.',
  },
  {
    slug: 'fajar', model: 'solar', no: '03', name: 'Fajar', kind: 'Surya',
    type: 'Analog · Tenaga cahaya',
    tagline: 'Diisi matahari, lampu kamar, atau cahaya jendela.',
    intro: 'Cahaya menembus dial ke sel surya. Penuh sekali, tahan enam bulan dalam gelap.',
    price: 6300000,
    facts: [['Cadangan', '± 6 bulan'], ['Ganti baterai', 'Tidak perlu'], ['Tahan air', '200 m']],
    steps: [
      { title: 'Cahaya masuk', text: 'Dialnya sedikit tembus cahaya.', pose: { ...FRONT, ry: -0.35, rx: 0.3, zoom: 1.2 } },
      { title: 'Jadi listrik', text: 'Lima menit dijemur, cukup untuk sehari.', pose: { ...FRONT, ry: 0.4, rx: 0.15, zoom: 1.35 } },
      { title: 'Disimpan', text: 'Baterai isi ulang, tidak perlu diganti.', pose: { ...BACK, ry: Math.PI + 0.3, zoom: 1.1 } },
      { title: 'Bezel selam', text: 'Hanya berputar satu arah, aman saat menyelam.', pose: { ...FRONT, ry: -0.6, rx: 0.2, zoom: 1.15 } },
    ],
    specs: [
      ['Mesin', 'Kaliber KS-9, surya'], ['Cadangan tenaga', '± 6 bulan dalam gelap'], ['Akurasi', '± 15 detik per bulan'],
      ['Diameter', '42 mm'], ['Tebal', '12,5 mm'], ['Case', 'Baja 316L'],
      ['Bezel', 'Satu arah, sisipan keramik 60 menit'], ['Kaca', 'Safir, anti-pantul'], ['Tutup belakang', 'Baja ulir'],
      ['Tahan air', '200 m'], ['Gelang', 'Baja dengan pengait lipat'], ['Garansi', '3 tahun'],
    ],
    care: 'Taruh dekat jendela sesekali agar cadangannya penuh.',
  },
  {
    slug: 'malam', model: 'digital', no: '04', name: 'Malam', kind: 'Digital',
    type: 'Digital · Tenaga baterai', dark: true,
    tagline: 'Angka terang di atas layar hitam.',
    intro: 'Angka terang di layar hitam, dalam cangkang resin tahan benturan.',
    price: 1850000,
    facts: [['Layar', 'LCD negatif'], ['Baterai', '± 3 tahun'], ['Tahan air', '100 m']],
    steps: [
      { title: 'Layar negatif', text: 'Justru lebih mudah dibaca saat redup.', pose: { ...FRONT, ry: -0.25, rx: 0.15, zoom: 1.25 } },
      { title: 'Empat tombol', text: 'Lampu, mode, mulai, atur ulang.', pose: { ...FRONT, ry: 0.55, rx: 0.1, zoom: 1.15 } },
      { title: 'Tahan benturan', text: 'Modulnya mengambang di dalam resin tebal.', pose: { ...FRONT, ry: 1.2, rx: 0.1, zoom: 1.05 } },
      { title: 'Tiga tahun', text: 'Satu baterai CR2025 di balik empat sekrup.', pose: { ...BACK, ry: Math.PI - 0.3, zoom: 1.1 } },
    ],
    specs: [
      ['Modul', 'KD-3, kuarsa digital'], ['Layar', 'LCD negatif, lampu latar'], ['Fungsi', 'Alarm, stopwatch 1/100, kalender'],
      ['Baterai', 'CR2025 · ± 3 tahun'], ['Ukuran', '38 × 48 mm'], ['Tebal', '12,6 mm'],
      ['Cangkang', 'Resin, pelat depan baja'], ['Kaca', 'Mineral'], ['Tutup belakang', 'Baja, 4 sekrup'],
      ['Tahan air', '100 m'], ['Tali', 'Karet'], ['Garansi', '2 tahun'],
    ],
    care: 'Bilas air tawar setelah ke laut. Jangan tekan tombol di dalam air.',
  },
];

export const bySlug = slug => WATCHES.find(w => w.slug === slug);

// Penjelasan panjang untuk tiap komponen pada daftar bedah.
export const PART_INFO = {
  'Kaca safir': 'Nyaris tak bisa tergores.',
  'Bezel': 'Cincin yang memberi karakter.',
  'Jarum': 'Baja dipoles, ujung berpendar.',
  'Dial': 'Indeks ditempel satu per satu.',
  'Sel surya': 'Mengubah cahaya jadi listrik.',
  'Case': 'Baja 316L, mahkota berulir.',
  'Mesin otomatis': 'Hampir 200 komponen, tanpa listrik.',
  'Roda balans': 'Jantung jam mekanis.',
  'Rotor': 'Bandul yang menggulung pegas.',
  'Modul kuarsa': 'Tipis dan sangat akurat.',
  'Modul surya': 'Kuarsa hemat daya.',
  'Kristal kuarsa': '32.768 getaran per detik.',
  'Baterai': 'Diganti tiap beberapa tahun.',
  'Baterai isi ulang': 'Diisi sel surya, tak perlu diganti.',
  'Tutup belakang': 'Menjaga mesin tetap kering.',
  'Kaca mineral': 'Ringan dan tahan benturan.',
  'Pelat depan': 'Baja disikat dengan label tombol.',
  'Layar LCD': 'Segmen terang, lampu latar hijau.',
  'Papan sirkuit': 'Tempat chip dan kristal.',
  'Cangkang resin': 'Meredam benturan, tetap ringan.',
};

export const rupiah = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
