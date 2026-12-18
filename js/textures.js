// Tekstur yang digambar dengan kanvas 2D: dial, kulit, finishing mesin, LCD, dsb.
import * as THREE from 'three';

const cache = new Map();

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function toTexture(canvas, { srgb = true, repeat = null, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat[0], repeat[1]); }
  t.needsUpdate = true;
  return t;
}

export function cached(key, make) {
  if (!cache.has(key)) cache.set(key, make());
  return cache.get(key);
}

// angka acak yang stabil
function rng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const SERIF = '"Cormorant Garamond", Georgia, serif';
const SANS = 'Jost, "Helvetica Neue", Arial, sans-serif';

function spacedText(ctx, text, x, y, spacing) {
  const chars = [...text];
  const widths = chars.map(c => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2;
  const align = ctx.textAlign;
  ctx.textAlign = 'left';
  chars.forEach((c, i) => { ctx.fillText(c, cx, y); cx += widths[i] + spacing; });
  ctx.textAlign = align;
}

/* ---------------- Dial ---------------- */
export const DIALS = {
  ivory:  { name: 'Ivory',        base: '#f1eadb', edge: '#d8ccb4', print: '#2b2620', finish: 'grain',    accent: '#a8834a' },
  biru:   { name: 'Biru malam',   base: '#24407a', edge: '#0d1830', print: '#eef0f4', finish: 'sunburst', accent: '#d9b77c' },
  hijau:  { name: 'Hijau hutan',  base: '#2f5a43', edge: '#0f2219', print: '#efe9da', finish: 'sunburst', accent: '#d9b77c' },
  salmon: { name: 'Salmon',       base: '#e7b59a', edge: '#b9785c', print: '#3a2219', finish: 'matte',    accent: '#3a2219' },
  grafit: { name: 'Grafit',       base: '#4a4d52', edge: '#17181b', print: '#f1f1ee', finish: 'sunburst', accent: '#e07a43' },
  putih:  { name: 'Putih opalin', base: '#fbfaf6', edge: '#e3e0d6', print: '#1e1e1e', finish: 'matte',    accent: '#b23a2a' },
};

export function dialTexture(dialKey, { label = 'OTOMATIS', date = false, bezel = false } = {}) {
  return cached(`dial:${dialKey}:${label}:${date}`, () => {
    const d = DIALS[dialKey];
    // digambar di ruang 2048 tapi disimpan 1536 px: unggahan ke GPU jauh lebih ringan
    const S = 2048, c = makeCanvas(1536, 1536), ctx = c.getContext('2d');
    const R = S / 2;
    ctx.scale(1536 / S, 1536 / S);
    ctx.translate(R, R);

    // dasar
    const g = ctx.createRadialGradient(0, -R * 0.25, R * 0.05, 0, 0, R);
    g.addColorStop(0, d.base); g.addColorStop(1, d.edge);
    ctx.fillStyle = g; ctx.fillRect(-R, -R, S, S);

    const rand = rng(dialKey.length * 977 + 13);
    if (d.finish === 'sunburst') {
      for (let i = 0; i < 1440; i++) {
        const a = (i / 1440) * Math.PI * 2;
        ctx.strokeStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); ctx.stroke();
      }
      // kilau sunburst: dua kipas terang yang berseberangan
      for (const off of [-0.6, Math.PI - 0.6]) {
        const sg = ctx.createConicGradient ? ctx.createConicGradient(off, 0, 0) : null;
        if (sg) {
          sg.addColorStop(0, 'rgba(255,255,255,0.0)');
          sg.addColorStop(0.06, 'rgba(255,255,255,0.16)');
          sg.addColorStop(0.14, 'rgba(255,255,255,0.0)');
          sg.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fill();
        }
      }
    } else if (d.finish === 'grain') {
      for (let i = 0; i < 90000; i++) {
        const x = (rand() * 2 - 1) * R, y = (rand() * 2 - 1) * R;
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(80,60,30,0.07)';
        ctx.fillRect(x, y, 2.2, 2.2);
      }
    } else {
      for (let i = 0; i < 40000; i++) {
        const x = (rand() * 2 - 1) * R, y = (rand() * 2 - 1) * R;
        ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
        ctx.fillRect(x, y, 2, 2);
      }
    }

    // vinyet
    const v = ctx.createRadialGradient(0, 0, R * 0.6, 0, 0, R);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = v; ctx.fillRect(-R, -R, S, S);

    // trek menit
    ctx.strokeStyle = d.print; ctx.fillStyle = d.print;
    const rOut = R * 0.955, rIn = R * 0.905;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, rOut, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, rIn, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const five = i % 5 === 0;
      ctx.lineWidth = five ? 7 : 3.5;
      ctx.beginPath();
      ctx.moveTo(Math.sin(a) * rOut, -Math.cos(a) * rOut);
      ctx.lineTo(Math.sin(a) * (five ? rIn - 12 : rIn), -Math.cos(a) * (five ? rIn - 12 : rIn));
      ctx.stroke();
    }
    // titik detik kecil di antara menit
    for (let i = 0; i < 240; i++) {
      if (i % 4 === 0) continue;
      const a = (i / 240) * Math.PI * 2, r = (rOut + rIn) / 2;
      ctx.beginPath(); ctx.arc(Math.sin(a) * r, -Math.cos(a) * r, 1.6, 0, Math.PI * 2); ctx.fill();
    }

    // tulisan
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `400 46px ${SANS}`;
    spacedText(ctx, 'ATELIER', 0, -R * 0.24, 22);
    ctx.font = `500 50px ${SANS}`;
    ctx.globalAlpha = 0.85;
    spacedText(ctx, label, 0, R * 0.36, 20);
    ctx.font = `400 38px ${SANS}`;
    ctx.globalAlpha = 0.6;
    spacedText(ctx, label === 'KUARSA' ? '30 M' : '100 M · 330 FT', 0, R * 0.44, 12);
    ctx.globalAlpha = 1;
    ctx.font = `400 26px ${SANS}`;
    ctx.globalAlpha = 0.55;
    spacedText(ctx, 'DIRAKIT DI INDONESIA', 0, R * 0.86, 8);
    ctx.globalAlpha = 1;

    if (date) {
      // bayangan lubang tanggal
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      const dx = R * 0.70, w = R * 0.235, h = R * 0.18;
      ctx.fillRect(dx - w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
    }
    return toTexture(c);
  });
}

export function dateTexture(day) {
  return cached(`date:${day}`, () => {
    const c = makeCanvas(256, 200), ctx = c.getContext('2d');
    ctx.fillStyle = '#f7f4ec'; ctx.fillRect(0, 0, 256, 200);
    ctx.fillStyle = '#1b1a18'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `500 150px ${SANS}`;
    ctx.fillText(String(day), 128, 108);
    return toTexture(c);
  });
}

/* ---------------- Bezel selam ---------------- */
export function diveInsertTexture(color = '#121416', print = '#e9e4d8') {
  return cached(`dive:${color}`, () => {
    const S = 2048, c = makeCanvas(1024, 1024), ctx = c.getContext('2d'), R = S / 2;
    ctx.scale(0.5, 0.5);
    ctx.translate(R, R);
    ctx.fillStyle = color; ctx.fillRect(-R, -R, S, S);
    // kilau keramik
    const g = ctx.createLinearGradient(-R, -R, R, R);
    g.addColorStop(0, 'rgba(255,255,255,0.10)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.06)');
    ctx.fillStyle = g; ctx.fillRect(-R, -R, S, S);
    ctx.fillStyle = print; ctx.strokeStyle = print;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const rText = R * 0.90;
    for (let m = 0; m < 60; m++) {
      const a = (m / 60) * Math.PI * 2;
      ctx.save(); ctx.rotate(a);
      if (m === 0) {
        ctx.beginPath(); ctx.moveTo(-34, -R * 0.965); ctx.lineTo(34, -R * 0.965); ctx.lineTo(0, -R * 0.86); ctx.closePath(); ctx.fill();
      } else if (m % 10 === 0) {
        ctx.font = `500 92px ${SANS}`;
        ctx.fillText(String(m), 0, -rText);
      } else if (m % 5 === 0) {
        ctx.beginPath(); ctx.arc(0, -rText, 14, 0, Math.PI * 2); ctx.fill();
      } else if (m < 15) {
        ctx.fillRect(-4, -R * 0.96, 8, 46);
      }
      ctx.restore();
    }
    return toTexture(c);
  });
}

/* ---------------- Tali ---------------- */
export const STRAPS = {
  'kulit-cokelat': { name: 'Kulit cokelat', kind: 'leather', base: '#6b4127', stitch: '#e7d6b8' },
  'kulit-hitam':   { name: 'Kulit hitam',   kind: 'leather', base: '#1d1b1a', stitch: '#d9cfbf' },
  'kulit-hijau':   { name: 'Kulit hijau',   kind: 'leather', base: '#2b3d2f', stitch: '#e7d6b8' },
  karet:           { name: 'Karet',         kind: 'rubber',  base: '#1b1d20' },
  rantai:          { name: 'Rantai baja',   kind: 'bracelet' },
  anyaman:         { name: 'Anyaman baja',  kind: 'mesh' },
};

export function leatherTextures(key) {
  return cached(`leather:${key}`, () => {
    const s = STRAPS[key];
    const W = 512, H = 1024;
    const c = makeCanvas(W, H), ctx = c.getContext('2d');
    const b = makeCanvas(W, H), bx = b.getContext('2d');
    ctx.fillStyle = s.base; ctx.fillRect(0, 0, W, H);
    bx.fillStyle = '#808080'; bx.fillRect(0, 0, W, H);
    const rand = rng(key.length * 31 + 7);
    for (let i = 0; i < 9000; i++) {
      const x = rand() * W, y = rand() * H, r = 2 + rand() * 6;
      const light = rand() > 0.5;
      ctx.fillStyle = light ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.8, rand() * 3, 0, Math.PI * 2); ctx.fill();
      bx.fillStyle = light ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.35)';
      bx.beginPath(); bx.ellipse(x, y, r, r * 0.8, rand() * 3, 0, Math.PI * 2); bx.fill();
    }
    // tepi lebih gelap (dicat)
    const eg = ctx.createLinearGradient(0, 0, W, 0);
    eg.addColorStop(0, 'rgba(0,0,0,0.35)'); eg.addColorStop(0.05, 'rgba(0,0,0,0)'); eg.addColorStop(0.95, 'rgba(0,0,0,0)'); eg.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = eg; ctx.fillRect(0, 0, W, H);
    // jahitan
    for (const x of [W * 0.085, W * 0.915]) {
      for (let y = 0; y < H; y += 32) {
        ctx.fillStyle = s.stitch;
        ctx.save(); ctx.translate(x, y + 12); ctx.rotate(0.35);
        ctx.fillRect(-3, -9, 6, 18);
        ctx.restore();
        bx.fillStyle = '#d8d8d8';
        bx.save(); bx.translate(x, y + 12); bx.rotate(0.35); bx.fillRect(-3.5, -10, 7, 20); bx.restore();
        bx.fillStyle = '#404040'; bx.fillRect(x - 1, y + 26, 2, 6);
      }
    }
    return { map: toTexture(c, { repeat: [1, 1] }), bump: toTexture(b, { srgb: false, repeat: [1, 1] }) };
  });
}

export function rubberTextures() {
  return cached('rubber', () => {
    const W = 256, H = 512, c = makeCanvas(W, H), ctx = c.getContext('2d');
    ctx.fillStyle = '#808080'; ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 32) {
      ctx.fillStyle = '#5a5a5a'; ctx.fillRect(W * 0.12, y, W * 0.76, 10);
      ctx.fillStyle = '#9a9a9a'; ctx.fillRect(W * 0.12, y + 10, W * 0.76, 3);
    }
    return { bump: toTexture(c, { srgb: false, repeat: [1, 1] }) };
  });
}

export function meshTexture() {
  return cached('mesh', () => {
    const W = 256, H = 256, c = makeCanvas(W, H), ctx = c.getContext('2d');
    ctx.fillStyle = '#7a7a7a'; ctx.fillRect(0, 0, W, H);
    ctx.lineWidth = 3;
    for (let i = -H; i < W + H; i += 8) {
      ctx.strokeStyle = '#b5b5b5'; ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + H * 0.6, H); ctx.stroke();
      ctx.strokeStyle = '#3c3c3c'; ctx.beginPath(); ctx.moveTo(i + 3, 0); ctx.lineTo(i + 3 + H * 0.6, H); ctx.stroke();
    }
    return toTexture(c, { srgb: false, repeat: [1, 1] });
  });
}

/* ---------------- Finishing mesin ---------------- */
export function perlageTexture() {
  return cached('perlage', () => {
    const S = 1024, c = makeCanvas(S, S), ctx = c.getContext('2d');
    ctx.fillStyle = '#bfc3c4'; ctx.fillRect(0, 0, S, S);
    const step = 34;
    for (let y = 0; y < S + step; y += step * 0.8) {
      for (let x = (y / (step * 0.8)) % 2 ? step / 2 : 0; x < S + step; x += step) {
        const g = ctx.createRadialGradient(x - 5, y - 5, 2, x, y, step * 0.62);
        g.addColorStop(0, 'rgba(255,255,255,0.75)');
        g.addColorStop(0.55, 'rgba(170,175,178,0.25)');
        g.addColorStop(1, 'rgba(90,95,98,0.45)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, step * 0.62, 0, Math.PI * 2); ctx.fill();
      }
    }
    return toTexture(c);
  });
}

export function stripesTexture(gold = false) {
  return cached('stripes:' + gold, () => {
    const W = 512, H = 512, c = makeCanvas(W, H), ctx = c.getContext('2d');
    const base = gold ? ['#e2c48d', '#b89154'] : ['#dfe2e3', '#9ea3a6'];
    for (let x = 0; x < W; x += 64) {
      const g = ctx.createLinearGradient(x, 0, x + 64, 0);
      g.addColorStop(0, base[1]); g.addColorStop(0.5, base[0]); g.addColorStop(1, base[1]);
      ctx.fillStyle = g; ctx.fillRect(x, 0, 64, H);
    }
    return toTexture(c, { repeat: [0.06, 0.06] });
  });
}

export function casebackTexture(text = 'KALA ATELIER · BAJA TAHAN KARAT · 100 M · NO. 0427 · ') {
  return cached('caseback:' + text, () => {
    const S = 1024, c = makeCanvas(S, S), ctx = c.getContext('2d'), R = S / 2;
    ctx.fillStyle = '#9b9b9b'; ctx.fillRect(0, 0, S, S);
    ctx.translate(R, R);
    // finishing melingkar
    for (let r = 20; r < R; r += 3) {
      ctx.strokeStyle = `rgba(${r % 2 ? 255 : 60},${r % 2 ? 255 : 60},${r % 2 ? 255 : 60},0.05)`;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#3d3d3d';
    ctx.font = `500 40px ${SANS}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const chars = [...text], step = (Math.PI * 2) / chars.length;
    chars.forEach((ch, i) => { ctx.save(); ctx.rotate(i * step); ctx.fillText(ch, 0, -R * 0.74); ctx.restore(); });
    ctx.font = `600 120px ${SERIF}`;
    ctx.fillText('K', 0, -10);
    ctx.lineWidth = 6; ctx.strokeStyle = '#3d3d3d';
    ctx.beginPath(); ctx.arc(0, -10, 110, 0, Math.PI * 2); ctx.stroke();
    return toTexture(c, { srgb: false });
  });
}

export function batteryTexture(label = 'SR621SW') {
  return cached('battery:' + label, () => {
    const S = 512, c = makeCanvas(S, S), ctx = c.getContext('2d'), R = S / 2;
    const g = ctx.createRadialGradient(R * 0.7, R * 0.6, 10, R, R, R);
    g.addColorStop(0, '#f4f5f6'); g.addColorStop(1, '#9fa4a8');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#4a4e52'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `600 64px ${SANS}`; ctx.fillText(label, R, R - 30);
    ctx.font = `500 44px ${SANS}`; ctx.fillText('1.55 V  +', R, R + 40);
    return toTexture(c);
  });
}

export function pcbTexture() {
  return cached('pcb', () => {
    const S = 1024, c = makeCanvas(S, S), ctx = c.getContext('2d');
    ctx.fillStyle = '#17402c'; ctx.fillRect(0, 0, S, S);
    const rand = rng(99);
    ctx.lineWidth = 6; ctx.lineCap = 'round';
    for (let i = 0; i < 70; i++) {
      ctx.strokeStyle = rand() > 0.3 ? 'rgba(201,168,92,0.85)' : 'rgba(40,110,70,0.9)';
      let x = rand() * S, y = rand() * S;
      ctx.beginPath(); ctx.moveTo(x, y);
      for (let k = 0; k < 4; k++) { if (rand() > 0.5) x += (rand() - 0.5) * 300; else y += (rand() - 0.5) * 300; ctx.lineTo(x, y); }
      ctx.stroke();
      ctx.fillStyle = '#d9b867'; ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.fill();
    }
    return toTexture(c, { repeat: [0.04, 0.04] });
  });
}

export function solarTexture() {
  return cached('solar', () => {
    const S = 1024, c = makeCanvas(S, S), ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, S, S);
    g.addColorStop(0, '#2a2350'); g.addColorStop(0.5, '#151a3a'); g.addColorStop(1, '#2d2140');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = 'rgba(190,200,255,0.22)'; ctx.lineWidth = 2;
    for (let i = 0; i < S; i += 16) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, S); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(220,225,255,0.5)'; ctx.lineWidth = 5;
    for (let i = 0; i < S; i += 128) { ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(S, i); ctx.stroke(); }
    return toTexture(c);
  });
}

/* ---------------- LCD digital ---------------- */
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', ' ': '' };

function drawDigit(ctx, ch, x, y, w, h, t, on, off) {
  const segs = SEG[ch] ?? '';
  const g = t * 0.12, ht = t / 2;
  const H = (x0, x1, yc) => [[x0 + g, yc], [x0 + g + ht, yc - ht], [x1 - g - ht, yc - ht], [x1 - g, yc], [x1 - g - ht, yc + ht], [x0 + g + ht, yc + ht]];
  const V = (xc, y0, y1) => [[xc, y0 + g], [xc + ht, y0 + g + ht], [xc + ht, y1 - g - ht], [xc, y1 - g], [xc - ht, y1 - g - ht], [xc - ht, y0 + g + ht]];
  const xl = x + ht, xr = x + w - ht, yt = y + ht, ym = y + h / 2, yb = y + h - ht;
  const P = { a: H(xl, xr, yt), b: V(xr, yt, ym), c: V(xr, ym, yb), d: H(xl, xr, yb), e: V(xl, ym, yb), f: V(xl, yt, ym), g: H(xl, xr, ym) };
  for (const [k, pts] of Object.entries(P)) {
    ctx.fillStyle = segs.includes(k) ? on : off;
    ctx.beginPath(); pts.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); ctx.fill();
  }
}

export function createLCD(theme) {
  const W = 768, H = 512;
  const c = makeCanvas(W, H), ctx = c.getContext('2d');
  const tex = toTexture(c);
  let last = '';
  const DAYS = ['MIN', 'SEN', 'SEL', 'RAB', 'KAM', 'JUM', 'SAB'];
  function draw(d, opts = {}) {
    const lit = !!opts.lit;
    const colon = d.getMilliseconds() < 500;
    const hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0'), ss = String(d.getSeconds()).padStart(2, '0');
    const key = hh + mm + ss + colon + lit;
    if (key === last) return;
    last = key;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = lit ? theme.lit : theme.bg; ctx.fillRect(0, 0, W, H);
    // kedalaman layar
    const vg = ctx.createLinearGradient(0, 0, 0, H);
    vg.addColorStop(0, 'rgba(0,0,0,0.25)'); vg.addColorStop(0.15, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.12)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    const on = theme.on, off = theme.off;
    ctx.fillStyle = on; ctx.font = `600 54px ${SANS}`; ctx.textBaseline = 'top';
    ctx.fillText(DAYS[d.getDay()], 40, 34);
    ctx.textAlign = 'right';
    ctx.fillText(`${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}`, W - 40, 34);
    ctx.textAlign = 'left';
    ctx.setTransform(1, 0, -0.08, 1, 30, 0);
    const y = 130, w = 118, h = 236, t = 30;
    [[hh[0], 40], [hh[1], 178], [mm[0], 352], [mm[1], 490]].forEach(([ch, x]) => drawDigit(ctx, ch, x, y, w, h, t, on, off));
    ctx.fillStyle = colon ? on : off;
    ctx.fillRect(315, 190, 22, 22); ctx.fillRect(305, 300, 22, 22);
    drawDigit(ctx, ss[0], 628, 250, 52, 116, 14, on, off);
    drawDigit(ctx, ss[1], 690, 250, 52, 116, 14, on, off);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    // bilah detik
    const n = Math.floor(d.getSeconds() / 2) + 1;
    for (let i = 0; i < 30; i++) { ctx.fillStyle = i < n ? on : off; ctx.fillRect(40 + i * 23, 420, 16, 40); }
    ctx.restore();
    tex.needsUpdate = true;
  }
  return { texture: tex, draw };
}

export function overlayTexture(key, w, h, draw) {
  return cached('overlay:' + key, () => {
    const c = makeCanvas(w, h), ctx = c.getContext('2d');
    draw(ctx, w, h, { SERIF, SANS, spacedText });
    return toTexture(c);
  });
}
