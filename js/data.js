// Isi koleksi Kala Atelier: teks halaman, cara kerja, dan spesifikasi.
// Semua nama kaliber dan merek di sini fiktif.

// Harga Sagara dan Embun sama dengan harga konfigurasinya di halaman Rakit.
export const PRESETS = {
  sport:   { movement: 'auto',   case: 'baja',  bezel: 'selam',   dial: 'biru',    hands: 'batang', handColor: 'perak', strap: 'rantai', size: 42, date: true,  back: 'kaca',  markers: 'bulat',   bezelColor: '#13264d' },
  permata: { movement: 'quartz', case: 'mawar', bezel: 'permata', dial: 'mutiara', hands: 'daun',   handColor: 'emas',  strap: 'butir',  size: 30, date: false, back: 'tutup', markers: 'permata', bezelColor: '#121416' },
};

// how: penjelasan cara kerja. `part` harus sama dengan label komponen di modelnya.
export const WATCHES = [
  {
    slug: 'sagara', model: 'sport', no: '01', name: 'Sagara', kind: 'Automatic',
    type: 'Analog · Luxury sport',
    tagline: 'Solid steel, ready to dive.',
    intro: 'A dive watch with a steel bracelet and a blue ceramic bezel. It runs on the motion of your wrist, no battery needed.',
    price: 10650000,
    facts: [['Power reserve', '42 hours'], ['Beat rate', '28,800/hour'], ['Water resistance', '200 m']],
    how: [
      { part: 'Rotor', title: 'Motion becomes power', text: 'The gold rotor swings whenever you move and winds the spring.' },
      { part: 'Automatic movement', title: 'The spring stores it', text: 'Fully wound, it holds 42 hours. Take it off at night and it still runs in the morning.' },
      { part: 'Balance wheel', title: 'The balance keeps time', text: 'This wheel swings four times a second and meters out the spring.' },
      { part: 'Hands', title: 'Gears drive the hands', text: 'The beat is so quick that the seconds hand seems to glide, not tick.' },
      { part: 'Bezel', title: 'The bezel times a dive', text: 'Set the triangle to the minute hand, then read the minutes gone by.' },
      { part: 'Case', title: 'Steel keeps water out', text: 'A screw-down crown and steel case seal it to 200 meters.' },
    ],
    specs: [
      ['Movement', 'KA-28 caliber, automatic'], ['Jewels', '28'], ['Frequency', '4 Hz · 28,800 beats/hour'],
      ['Power reserve', '42 hours'], ['Diameter', '42 mm'], ['Thickness', '12.4 mm'],
      ['Case', '316L steel, crown guards'], ['Bezel', 'One-way, blue ceramic, 60 minutes'], ['Crystal', 'Domed sapphire, anti-glare'],
      ['Water resistance', '200 m'], ['Bracelet', 'Three-link steel, folding clasp'], ['Warranty', '3 years'],
    ],
    care: 'Left in a drawer? Wind the crown 30 turns. Rinse it in fresh water after the sea and service it every five years.',
  },
  {
    slug: 'embun', model: 'permata', no: '02', name: 'Embun', kind: 'Jewelry',
    type: 'Analog · Luxury women’s',
    tagline: 'A mother-of-pearl dial ringed by 44 gems.',
    intro: 'A 30 mm watch plated in rose gold. Its bracelet is built from tiny beads that drape around the wrist.',
    price: 18100000,
    facts: [['Gems', '55 stones'], ['Battery', '± 3 years'], ['Diameter', '30 mm']],
    how: [
      { part: 'Battery', title: 'A battery powers it', text: 'One small cell lasts about three years, with no winding.' },
      { part: 'Quartz crystal', title: 'The quartz vibrates', text: 'Current makes it vibrate 32,768 times a second, very steadily.' },
      { part: 'Quartz module', title: 'The circuit counts', text: 'Those vibrations become one pulse a second for a tiny motor.' },
      { part: 'Hands', title: 'The hands step', text: 'Each pulse pushes the hand forward exactly one second.' },
      { part: 'Dial', title: 'Pearl catches light', text: 'The mother-of-pearl shifts color as your wrist moves.' },
      { part: 'Bezel', title: 'Gems on the rim', text: 'Each stone has many facets, so one is always sparkling.' },
    ],
    specs: [
      ['Movement', 'KQ-7 caliber, quartz'], ['Accuracy', '± 15 seconds a month'], ['Battery', 'SR621SW · ± 3 years'],
      ['Diameter', '30 mm'], ['Thickness', '6.9 mm'], ['Case', 'Steel, rose gold plating'],
      ['Bezel', '44 round-cut gems'], ['Dial', 'Mother-of-pearl, 11 gems'], ['Crystal', 'Sapphire, anti-glare'],
      ['Water resistance', '50 m'], ['Bracelet', 'Fine beads, hidden clasp'], ['Warranty', '2 years'],
    ],
    care: 'Wipe it with a soft cloth after wearing. Apply perfume before putting the watch on, not after.',
  },
  {
    slug: 'fajar', model: 'bulat', no: '03', name: 'Fajar', kind: 'Smart',
    type: 'Smartwatch · Round display',
    tagline: 'A classic shape with an always-on display.',
    intro: 'A round titanium smartwatch. It tracks your heart, sleep and steps, and lasts about five days.',
    price: 5900000,
    facts: [['Display', '1.43 in'], ['Battery', '± 5 days'], ['Water resistance', '50 m']],
    how: [
      { part: 'Sensor', title: 'Light reads your pulse', text: 'Green LEDs shine into the skin. The reflection changes with every beat.' },
      { part: 'Logic board', title: 'The chip reads the data', text: 'It combines pulse, motion and GPS into numbers you can read at a glance.' },
      { part: 'AMOLED display', title: 'A frugal display', text: 'Every pixel makes its own light. Black ones are switched fully off.' },
      { part: 'Sapphire crystal', title: 'The glass feels touch', text: 'Swipes and taps register through hard-to-scratch sapphire.' },
      { part: 'Rechargeable battery', title: 'Five days per charge', text: 'Set it on the magnetic charger and it is full in about an hour.' },
      { part: 'Titanium case', title: 'Two shortcut buttons', text: 'Top for home, bottom to start a workout. Light and rust-free.' },
    ],
    specs: [
      ['Display', '1.43 in AMOLED'], ['Brightness', 'Up to 2,000 nits'], ['Processor', 'Kala K1, dual core'],
      ['Sensors', 'Heart rate, oxygen, skin temperature'], ['Location', 'Dual-frequency GPS'], ['Battery', '455 mAh · ± 5 days'],
      ['Size', '44 mm'], ['Thickness', '10.4 mm'], ['Case', 'Titanium'],
      ['Water resistance', '50 m'], ['Strap', 'Sand fluoroelastomer'], ['Warranty', '2 years'],
    ],
    care: 'Wipe the sensor on the back once a week so heart-rate readings stay accurate.',
  },
  {
    slug: 'malam', model: 'persegi', no: '04', name: 'Malam', kind: 'Smart', dark: true,
    type: 'Smartwatch · Square display',
    tagline: 'Big numerals on a nearly edgeless screen.',
    intro: 'A square smartwatch with a digital crown. Its roomy screen suits messages and maps, and its blacks melt into the night.',
    price: 6750000,
    facts: [['Display', '1.92 in'], ['Battery', '± 2 days'], ['Water resistance', '50 m']],
    how: [
      { part: 'Titanium case', title: 'Scroll with the crown', text: 'Turn to scroll, press to go back. Your finger never covers the screen.' },
      { part: 'Sapphire crystal', title: 'The glass feels touch', text: 'Taps and swipes register through flat, scratch-resistant sapphire.' },
      { part: 'AMOLED display', title: 'Black means off', text: 'Black pixels use no power, so the time can stay on screen.' },
      { part: 'Logic board', title: 'Chip and haptics', text: 'Messages are handled here, then tapped gently onto your wrist.' },
      { part: 'Rechargeable battery', title: 'Two days per charge', text: 'Ten minutes on charge is enough to track a night of sleep.' },
      { part: 'Sensor', title: 'Sensors on the back', text: 'They read pulse, oxygen and skin temperature while you wear it.' },
    ],
    specs: [
      ['Display', '1.92 in AMOLED'], ['Brightness', 'Up to 2,000 nits'], ['Processor', 'Kala K1, dual core'],
      ['Sensors', 'Heart rate, oxygen, skin temperature'], ['Controls', 'Digital crown, one button'], ['Battery', '402 mAh · ± 2 days'],
      ['Size', '39 × 46 mm'], ['Thickness', '10.2 mm'], ['Case', 'Polished titanium'],
      ['Water resistance', '50 m'], ['Strap', 'Dark gray fluoroelastomer'], ['Warranty', '2 years'],
    ],
    care: 'Rinse it in fresh water after swimming and dry it before charging.',
  },
];

export const bySlug = slug => WATCHES.find(w => w.slug === slug);

// Penjelasan panjang untuk tiap komponen pada daftar komponen.
export const PART_INFO = {
  'Sapphire crystal': 'Very hard to scratch.',
  'Bezel': 'The ring that gives it character.',
  'Hands': 'Polished metal that sweeps the dial.',
  'Dial': 'Every marker set one by one.',
  'Solar cell': 'Turns light into electricity.',
  'Case': '316L steel with a screw-down crown.',
  'Automatic movement': 'Close to 200 parts, no electricity.',
  'Balance wheel': 'The heart of a mechanical watch.',
  'Rotor': 'The weight that winds the spring.',
  'Quartz module': 'Thin and very accurate.',
  'Solar module': 'Low-power quartz.',
  'Quartz crystal': '32,768 vibrations a second.',
  'Battery': 'Replaced every few years.',
  'Rechargeable battery': 'Good for hundreds of charges.',
  'AMOLED display': 'Every pixel lights itself.',
  'Titanium case': 'Light, strong and rust-free.',
  'Logic board': 'Brain, GPS and haptic motor.',
  'Sensor': 'Rests on your skin and reads your body.',
  'Case back': 'Keeps the movement dry.',
};

export const rupiah = n => 'Rp ' + Math.round(n).toLocaleString('en-US');
