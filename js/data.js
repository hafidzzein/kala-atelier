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
    intro: 'Rotor setengah lingkaran di balik case berayun setiap kali pergelangan tanganmu bergerak. Tenaganya disimpan di pegas, lalu dibagi rata oleh roda balans menjadi delapan ketukan per detik.',
    price: 8450000,
    facts: [['Cadangan', '42 jam'], ['Getaran', '28.800/jam'], ['Tahan air', '100 m']],
    steps: [
      { title: 'Gerak tanganmu jadi tenaga', text: 'Lewat tutup belakang safir, rotor emas terlihat berayun bebas. Setiap ayunan memutar roda gigi kecil yang menggulung pegas utama.', pose: { ...BACK, ry: Math.PI + 0.35, zoom: 1.05 } },
      { title: 'Pegas menyimpan cadangan', text: 'Pegas utama di dalam tong baja menahan tenaga sampai 42 jam. Lepas jamnya semalaman, pagi harinya ia masih berjalan.', pose: { ...BACK, ry: Math.PI - 0.4, rx: 0.3, zoom: 1.22 } },
      { title: 'Roda balans membagi waktu', text: 'Roda balans berayun empat kali bolak-balik per detik. Spiral rambut di tengahnya menjaga ayunan tetap sama panjang, jam demi jam.', pose: { ...BACK, ry: Math.PI + 0.15, rx: -0.15, zoom: 1.4 } },
      { title: 'Jarum detik yang menyapu', text: 'Delapan ketukan kecil per detik membuat jarum detik meluncur, bukan melompat. Itu tanda paling mudah dari jam mekanis.', pose: { ...FRONT, ry: -0.3, zoom: 1.3 } },
    ],
    specs: [
      ['Mesin', 'Kaliber KA-28, otomatis'], ['Batu permata', '28'], ['Frekuensi', '4 Hz · 28.800 getaran/jam'],
      ['Cadangan tenaga', '42 jam'], ['Diameter', '40 mm'], ['Tebal', '11,8 mm'],
      ['Case', 'Baja 316L dipoles'], ['Kaca', 'Safir kubah, anti-pantul'], ['Tutup belakang', 'Safir, mesin terlihat'],
      ['Tahan air', '100 m'], ['Tali', 'Kulit sapi cokelat, gesper baja'], ['Garansi', '3 tahun'],
    ],
    care: 'Pakai beberapa hari dalam seminggu agar pegasnya tetap terisi. Kalau lama disimpan, putar mahkotanya 30 kali sebelum dipakai. Servis setiap lima tahun.',
  },
  {
    slug: 'embun', model: 'quartz', no: '02', name: 'Embun', kind: 'Kuarsa',
    type: 'Analog · Tenaga baterai',
    tagline: 'Satu detik, satu lompatan yang tepat.',
    intro: 'Baterai sekecil kancing membuat kristal kuarsa bergetar 32.768 kali per detik. Sirkuit menghitung getaran itu dan mengirim satu pulsa tiap detik ke motor kecil, sehingga jarum detiknya melompat dengan pasti.',
    price: 4950000,
    facts: [['Akurasi', '± 15 dtk/bln'], ['Baterai', '± 3 tahun'], ['Tebal', '7,2 mm']],
    steps: [
      { title: 'Baterai memberi arus', text: 'Di balik tutup baja berukir, satu baterai oksida perak memberi arus kecil yang cukup untuk tiga tahun.', pose: { ...BACK, ry: Math.PI - 0.3, zoom: 1.1 } },
      { title: 'Kristal bergetar 32.768 kali', text: 'Garpu kuarsa sepanjang beberapa milimeter bergetar sangat stabil. Chip membagi getaran itu hingga tersisa tepat satu pulsa per detik.', pose: { ...FRONT, ry: 0.5, rx: 0.25, zoom: 1.2 } },
      { title: 'Motor langkah mendorong jarum', text: 'Setiap pulsa memutar motor langkah satu langkah. Hasilnya adalah lompatan detik yang tegas dan selalu mendarat tepat di garis menit.', pose: { ...FRONT, ry: -0.2, zoom: 1.35 } },
      { title: 'Tipis seperti embun pagi', text: 'Modul kuarsa jauh lebih tipis dari mesin mekanis, jadi case Embun hanya 7,2 mm dan mudah masuk ke balik manset kemeja.', pose: { ...FRONT, ry: 1.25, rx: 0.05, zoom: 1.1 } },
    ],
    specs: [
      ['Mesin', 'Kaliber KQ-7, kuarsa'], ['Akurasi', '± 15 detik per bulan'], ['Baterai', 'SR621SW · ± 3 tahun'],
      ['Diameter', '38 mm'], ['Tebal', '7,2 mm'], ['Case', 'Baja, lapisan champagne'],
      ['Dial', 'Hijau hutan, sunburst'], ['Kaca', 'Safir datar'], ['Tutup belakang', 'Baja berukir'],
      ['Tahan air', '50 m'], ['Tali', 'Kulit sapi cokelat'], ['Garansi', '2 tahun'],
    ],
    care: 'Ganti baterai setiap tiga tahun di bengkel resmi agar karet kedap airnya ikut diperiksa. Jarum detik yang melompat dua detik sekaligus berarti baterainya hampir habis.',
  },
  {
    slug: 'fajar', model: 'solar', no: '03', name: 'Fajar', kind: 'Surya',
    type: 'Analog · Tenaga cahaya',
    tagline: 'Diisi matahari, lampu kamar, atau cahaya jendela.',
    intro: 'Dial birunya cukup tipis untuk meloloskan cahaya ke sel surya di bawahnya. Listrik yang dihasilkan disimpan di baterai isi ulang. Penuh sekali, Fajar tetap berjalan sekitar enam bulan di tempat gelap.',
    price: 6300000,
    facts: [['Cadangan', '± 6 bulan'], ['Ganti baterai', 'Tidak perlu'], ['Tahan air', '200 m']],
    steps: [
      { title: 'Cahaya menembus dial', text: 'Dial Fajar sedikit tembus cahaya. Sinar matahari maupun lampu meja lolos melewatinya tanpa membuat warnanya pudar.', pose: { ...FRONT, ry: -0.35, rx: 0.3, zoom: 1.2 } },
      { title: 'Sel surya mengubahnya jadi listrik', text: 'Tepat di bawah dial ada cincin sel surya. Lima menit di bawah matahari cukup untuk menjalankan jam selama sehari.', pose: { ...FRONT, ry: 0.4, rx: 0.15, zoom: 1.35 } },
      { title: 'Baterai isi ulang menyimpan cadangan', text: 'Listriknya ditabung di baterai titanium-litium. Penuh sekali, Fajar tahan sekitar enam bulan di laci yang gelap.', pose: { ...BACK, ry: Math.PI + 0.3, zoom: 1.1 } },
      { title: 'Bezel selam satu arah', text: 'Bezel keramik hanya bisa diputar berlawanan arah jarum jam. Kalau tersenggol, sisa waktu menyelam terbaca lebih pendek, tidak pernah lebih panjang.', pose: { ...FRONT, ry: -0.6, rx: 0.2, zoom: 1.15 } },
    ],
    specs: [
      ['Mesin', 'Kaliber KS-9, surya'], ['Cadangan tenaga', '± 6 bulan dalam gelap'], ['Akurasi', '± 15 detik per bulan'],
      ['Diameter', '42 mm'], ['Tebal', '12,5 mm'], ['Case', 'Baja 316L'],
      ['Bezel', 'Satu arah, sisipan keramik 60 menit'], ['Kaca', 'Safir, anti-pantul'], ['Tutup belakang', 'Baja ulir'],
      ['Tahan air', '200 m'], ['Gelang', 'Baja dengan pengait lipat'], ['Garansi', '3 tahun'],
    ],
    care: 'Taruh di dekat jendela sesekali. Kalau jarum detik melompat dua detik sekaligus, artinya cadangannya menipis dan jam perlu dijemur sebentar.',
  },
  {
    slug: 'malam', model: 'digital', no: '04', name: 'Malam', kind: 'Digital',
    type: 'Digital · Tenaga baterai', dark: true,
    tagline: 'Angka terang di atas layar hitam.',
    intro: 'Layar LCD negatif yang kontras di malam hari, dibingkai pelat baja disikat di atas cangkang resin tahan benturan. Bilah di bawah angka menghitung detik, lengkap dengan lampu latar, alarm, dan stopwatch.',
    price: 1850000,
    facts: [['Layar', 'LCD negatif'], ['Baterai', '± 3 tahun'], ['Tahan air', '100 m']],
    steps: [
      { title: 'Angka terang di layar gelap', text: 'Pada LCD negatif, latarnya yang hitam dan segmennya yang menyala. Di bawah cahaya redup, angkanya justru lebih mudah dibaca.', pose: { ...FRONT, ry: -0.25, rx: 0.15, zoom: 1.25 } },
      { title: 'Tombol yang mudah ditemukan', text: 'Empat tombol baja diberi label timbul: lampu, mode, mulai, dan atur ulang. Semuanya bisa ditekan tanpa melihat.', pose: { ...FRONT, ry: 0.55, rx: 0.1, zoom: 1.15 } },
      { title: 'Cangkang resin menahan benturan', text: 'Modul elektroniknya mengambang di dalam cangkang resin tebal, jadi benturan saat olahraga tidak sampai ke papan sirkuit.', pose: { ...FRONT, ry: 1.2, rx: 0.1, zoom: 1.05 } },
      { title: 'Satu baterai, tiga tahun', text: 'Empat sekrup di tutup belakang menahan satu baterai CR2025. Isinya cukup untuk sekitar tiga tahun pemakaian biasa.', pose: { ...BACK, ry: Math.PI - 0.3, zoom: 1.1 } },
    ],
    specs: [
      ['Modul', 'KD-3, kuarsa digital'], ['Layar', 'LCD negatif, lampu latar'], ['Fungsi', 'Alarm, stopwatch 1/100, kalender'],
      ['Baterai', 'CR2025 · ± 3 tahun'], ['Ukuran', '38 × 48 mm'], ['Tebal', '12,6 mm'],
      ['Cangkang', 'Resin, pelat depan baja'], ['Kaca', 'Mineral'], ['Tutup belakang', 'Baja, 4 sekrup'],
      ['Tahan air', '100 m'], ['Tali', 'Karet'], ['Garansi', '2 tahun'],
    ],
    care: 'Bilas dengan air tawar setelah berenang di laut. Jangan menekan tombol saat jam berada di dalam air.',
  },
];

export const bySlug = slug => WATCHES.find(w => w.slug === slug);

// Penjelasan panjang untuk tiap komponen pada daftar bedah.
export const PART_INFO = {
  'Kaca safir': 'Safir sintetis hanya kalah keras dari berlian, jadi nyaris tidak tergores. Bagian dalamnya dilapisi anti-pantul.',
  'Bezel': 'Cincin di sekeliling kaca. Bentuknya menentukan karakter jam, dari polos yang tenang sampai bezel selam yang bisa diputar.',
  'Jarum': 'Dipotong dari baja tipis lalu dipoles atau dibakar sampai biru. Ujungnya diberi cat berpendar agar terbaca dalam gelap.',
  'Dial': 'Wajah jam. Indeksnya ditempel satu per satu, bukan dicetak, supaya ada bayangan kecil di setiap jam.',
  'Sel surya': 'Cincin fotovoltaik tipis di bawah dial yang mengubah cahaya apa pun menjadi listrik.',
  'Case': 'Badan jam dari baja 316L, disikat di sisi atas dan dipoles di sisi samping. Mahkotanya berulir agar kedap air.',
  'Mesin otomatis': 'Pelat dasar dihias pola lingkaran kecil, jembatannya bergaris. Hampir dua ratus komponen bekerja tanpa listrik.',
  'Roda balans': 'Jantung jam mekanis. Roda ini berayun bolak-balik dengan irama tetap dan menentukan cepat lambatnya jam.',
  'Rotor': 'Bandul setengah lingkaran yang berputar bebas di atas bantalan bola. Setiap ayunan menggulung pegas utama.',
  'Modul kuarsa': 'Sirkuit, kristal, dan motor langkah dalam satu modul yang tipis. Lebih akurat daripada mesin mekanis.',
  'Modul surya': 'Modul kuarsa yang dirancang hemat daya sehingga bisa hidup dari cahaya saja.',
  'Kristal kuarsa': 'Garpu kuarsa kecil yang bergetar 32.768 kali per detik saat dialiri listrik. Angka itu mudah dibagi dua sampai tinggal satu detik.',
  'Baterai': 'Sumber tenaga yang diganti setiap beberapa tahun di bengkel jam.',
  'Baterai isi ulang': 'Baterai titanium-litium yang terus diisi oleh sel surya, jadi tidak perlu diganti.',
  'Tutup belakang': 'Penutup yang menjaga mesin tetap kering. Bisa dari safir agar mesinnya terlihat, atau baja yang diukir.',
  'Kaca mineral': 'Kaca yang sudah dikeraskan, ringan dan tahan benturan, cocok untuk jam olahraga.',
  'Pelat depan': 'Bingkai baja disikat yang membawa label tombol dan nama jam.',
  'Layar LCD': 'Layar segmen dengan latar hitam. Lampu latarnya menyala hijau kebiruan saat tombol LIGHT ditekan.',
  'Papan sirkuit': 'Papan tempat chip, kristal kuarsa, dan kontak tombol dipasang.',
  'Cangkang resin': 'Rumah jam dari resin tebal yang meredam benturan dan tetap ringan di tangan.',
};

export const rupiah = n => 'Rp ' + Math.round(n).toLocaleString('id-ID');
