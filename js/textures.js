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
  biru:   { name: 'Midnight blue',   base: '#24407a', edge: '#0d1830', print: '#eef0f4', finish: 'sunburst', accent: '#d9b77c' },
  hijau:  { name: 'Forest green',  base: '#2f5a43', edge: '#0f2219', print: '#efe9da', finish: 'sunburst', accent: '#d9b77c' },
  salmon: { name: 'Salmon',       base: '#e7b59a', edge: '#b9785c', print: '#3a2219', finish: 'matte',    accent: '#3a2219' },
  grafit: { name: 'Graphite',       base: '#4a4d52', edge: '#17181b', print: '#f1f1ee', finish: 'sunburst', accent: '#e07a43' },
  putih:  { name: 'Opaline white', base: '#fbfaf6', edge: '#e3e0d6', print: '#1e1e1e', finish: 'matte',    accent: '#b23a2a' },
  mutiara: { name: 'Mother-of-pearl',     base: '#f6f1ee', edge: '#e3d6d2', print: '#8a6a52', finish: 'mutiara',  accent: '#c9986c' },
};

export function dialTexture(dialKey, { label = 'AUTOMATIC', date = false, bezel = false } = {}) {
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
    } else if (d.finish === 'mutiara') {
      // kulit mutiara: awan pastel bertumpuk lalu urat halus melengkung
      const tint = ['255,214,222', '206,232,236', '226,214,246', '255,240,214', '212,238,220', '255,255,255'];
      for (let i = 0; i < 230; i++) {
        const x = (rand() * 2 - 1) * R, y = (rand() * 2 - 1) * R, r = R * (0.08 + rand() * 0.3);
        const cg = ctx.createRadialGradient(x, y, 0, x, y, r), col = tint[Math.floor(rand() * tint.length)];
        cg.addColorStop(0, `rgba(${col},0.34)`); cg.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = cg; ctx.save(); ctx.translate(x, y); ctx.rotate(0.6); ctx.scale(1.9, 0.6); ctx.translate(-x, -y);
        ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
      }
      for (let i = 0; i < 70; i++) {
        const y = (rand() * 2 - 1) * R * 1.3;
        ctx.strokeStyle = `rgba(255,255,255,${0.08 + rand() * 0.2})`; ctx.lineWidth = 2 + rand() * 9;
        ctx.beginPath(); ctx.moveTo(-R, y); ctx.bezierCurveTo(-R * 0.3, y - 160 * rand(), R * 0.3, y + 260 * rand(), R, y - 420); ctx.stroke();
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
    const pearl = d.finish === 'mutiara', rOut = R * 0.955, rIn = R * 0.905;
    if (pearl) {
      for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2; ctx.beginPath(); ctx.arc(Math.sin(a) * rOut * 0.985, -Math.cos(a) * rOut * 0.985, i % 5 ? 4 : 8, 0, Math.PI * 2); ctx.fill(); }
    } else {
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
    spacedText(ctx, label === 'QUARTZ' ? '50 M' : '200 M · 660 FT', 0, R * 0.44, 12);
    ctx.globalAlpha = 1;
    ctx.font = `400 26px ${SANS}`;
    ctx.globalAlpha = 0.55;
    spacedText(ctx, 'ASSEMBLED IN INDONESIA', 0, R * 0.86, 8);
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
  'kulit-cokelat': { name: 'Brown leather', kind: 'leather', base: '#6b4127', stitch: '#e7d6b8' },
  'kulit-hitam':   { name: 'Black leather',   kind: 'leather', base: '#1d1b1a', stitch: '#d9cfbf' },
  'kulit-hijau':   { name: 'Green leather',   kind: 'leather', base: '#2b3d2f', stitch: '#e7d6b8' },
  karet:           { name: 'Rubber',         kind: 'rubber',  base: '#1b1d20' },
  butir:           { name: 'Fine beads',   kind: 'bracelet' },
  rantai:          { name: 'Steel links',   kind: 'bracelet' },
  anyaman:         { name: 'Steel mesh',  kind: 'mesh' },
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

export function casebackTexture(text = 'KALA ATELIER · STAINLESS STEEL · NO. 0427 · ') {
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

/* ---------------- Layar jam pintar ---------------- */
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const two = n => String(n).padStart(2, '0');

// kanvas yang hanya digambar ulang saat detiknya berganti
function liveFace(w, h, paintFace) {
  const c = makeCanvas(w, h), ctx = c.getContext('2d'), texture = toTexture(c);
  let last = -1;
  return { texture, draw(d) {
    const key = Math.floor(d.getTime() / 1000);
    if (key === last) return;
    last = key;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.lineCap = 'round';
    paintFace(ctx, d);
    texture.needsUpdate = true;
  } };
}
function heart(ctx, x, y, s, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.7, y - s * 0.3, x - s * 0.8, y - s * 1.3, x, y - s * 0.45);
  ctx.bezierCurveTo(x + s * 0.8, y - s * 1.3, x + s * 1.7, y - s * 0.3, x, y + s * 0.9); ctx.fill();
}
function bolt(ctx, x, y, s, color) {
  ctx.fillStyle = color; ctx.beginPath();
  [[0.25, -1], [-0.6, 0.15], [-0.05, 0.15], [-0.25, 1], [0.6, -0.15], [0.05, -0.15]].forEach(([a, b], i) => (i ? ctx.lineTo(x + a * s, y + b * s) : ctx.moveTo(x + a * s, y + b * s)));
  ctx.closePath(); ctx.fill();
}

// Warna aksen layar: hi/mid/low untuk gradasi, soft untuk teks kecil.
export const ACCENTS = {
  amber:  { name: 'Amber',  hi: '#ffb45e', mid: '#d9572f', low: '#3d1522', soft: '#ffd9ae' },
  emas:   { name: 'Gold',   hi: '#f4dcae', mid: '#c08f4c', low: '#33230f', soft: '#e9c98c' },
  koral:  { name: 'Coral',  hi: '#ff9d8c', mid: '#d63f55', low: '#35112b', soft: '#ffc9bf' },
  mint:   { name: 'Mint',   hi: '#9df0c4', mid: '#1f9a78', low: '#0a2e30', soft: '#c3f5dc' },
  langit: { name: 'Sky',    hi: '#a5dcff', mid: '#2f7fd0', low: '#101f4a', soft: '#cbe9ff' },
  ungu:   { name: 'Violet', hi: '#d9b8ff', mid: '#7f4fd0', low: '#251247', soft: '#e8d6ff' },
};
export const FACES = { fajar: 'Sunrise', tumpuk: 'Stack', klasik: 'Classic', cincin: 'Rings' };

const hhmm = d => `${two(d.getHours())}:${two(d.getMinutes())}`;
const dateLine = d => `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
function arc(ctx, x, y, r, w, f, color, back = 'rgba(255,255,255,.16)') {
  ctx.lineWidth = w;
  ctx.strokeStyle = back; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = color; ctx.beginPath(); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.max(0.002, f) * Math.PI * 2); ctx.stroke();
}
// jarak dari pusat ke tepi layar pada sudut a (layar persegi mengikuti bingkainya)
const reach = (round, a, hw, hh) => (round ? hw : Math.min(hw / Math.max(1e-6, Math.abs(Math.sin(a))), hh / Math.max(1e-6, Math.abs(Math.cos(a))), Math.hypot(hw, hh) * 0.86));

// Tiap muka: (ctx, waktu, bulat?, aksen), titik 0,0 di tengah layar.
const PAINT = {
  // cakrawala matahari terbit, jam besar di tengah, garis detik di tepi
  fajar(ctx, d, round, ac) {
    const W = round ? 450 : 410, H = round ? 450 : 498, y0 = H + 20;
    const sky = ctx.createRadialGradient(0, y0, 40, 0, y0, H * 1.38);
    sky.addColorStop(0, ac.hi); sky.addColorStop(0.35, ac.mid); sky.addColorStop(0.72, ac.low); sky.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sky; ctx.fillRect(-W, -H, W * 2, H * 2);
    const s = d.getSeconds();
    if (round) for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, big = i % 5 === 0;
      ctx.strokeStyle = i <= s ? ac.hi : 'rgba(255,255,255,.22)'; ctx.lineWidth = big ? 9 : 5;
      ctx.beginPath(); ctx.moveTo(Math.sin(a) * 428, -Math.cos(a) * 428); ctx.lineTo(Math.sin(a) * (big ? 396 : 408), -Math.cos(a) * (big ? 396 : 408)); ctx.stroke();
    }
    else {
      ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.beginPath(); ctx.moveTo(-270, 130); ctx.lineTo(270, 130); ctx.stroke();
      ctx.strokeStyle = ac.hi; ctx.beginPath(); ctx.moveTo(-270, 130); ctx.lineTo(-270 + 540 * s / 59, 130); ctx.stroke();
    }
    const yd = round ? -190 : -240, yb = round ? 206 : 290;
    ctx.fillStyle = '#fff'; ctx.font = `400 ${round ? 270 : 262}px ${SANS}`; ctx.fillText(hhmm(d), 0, round ? -6 : -50);
    ctx.font = `400 54px ${SANS}`; ctx.fillStyle = ac.soft; ctx.fillText(dateLine(d), 0, yd);
    heart(ctx, -168, yb, 25, '#fff'); bolt(ctx, 92, yb, 32, '#fff');
    ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.font = `500 62px ${SANS}`;
    ctx.fillText('68', -126, yb + 4); ctx.fillText('84%', 124, yb + 4);
  },
  // jam dan menit ditumpuk besar
  tumpuk(ctx, d, round, ac) {
    const s = d.getSeconds();
    const g = ctx.createLinearGradient(0, -18, 0, 282); g.addColorStop(0, ac.hi); g.addColorStop(1, ac.mid);
    if (round) {
      ctx.font = `500 330px ${SANS}`; ctx.fillStyle = '#fff'; ctx.fillText(two(d.getHours()), -70, -128);
      ctx.fillStyle = g; ctx.fillText(two(d.getMinutes()), -70, 142);
      arc(ctx, 242, -8, 72, 13, (s + 0.01) / 60, ac.soft);
      ctx.font = `500 62px ${SANS}`; ctx.fillStyle = '#fff'; ctx.fillText(two(s), 242, -4);
      ctx.font = `500 46px ${SANS}`; ctx.fillStyle = ac.soft; ctx.fillText(`${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()}`, 0, -330);
      heart(ctx, -52, 326, 20, '#ff6a55'); ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.fillText('62', -14, 330);
      return;
    }
    ctx.translate(-410, -498);
    ctx.textAlign = 'left';
    ctx.font = `500 56px ${SANS}`; ctx.fillStyle = ac.soft; ctx.fillText(DAYS[d.getDay()], 84, 104);
    ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.fillText(`${d.getDate()} ${MONTHS[d.getMonth()]}`, 736, 104);
    ctx.textAlign = 'left';
    ctx.font = `500 400px ${SANS}`; ctx.fillText(two(d.getHours()), 58, 330);
    const g2 = ctx.createLinearGradient(0, 480, 0, 780); g2.addColorStop(0, ac.hi); g2.addColorStop(1, ac.mid);
    ctx.fillStyle = g2; ctx.fillText(two(d.getMinutes()), 58, 646);
    // detik: busur kecil di kanan atas
    const cx = 662, cy = 330;
    arc(ctx, cx, cy, 78, 14, (s + 0.01) / 60, ac.soft);
    ctx.textAlign = 'center'; ctx.font = `500 66px ${SANS}`; ctx.fillStyle = '#fff'; ctx.fillText(two(s), cx, cy + 4);
    heart(ctx, cx - 42, 646, 24, '#ff6a55');
    ctx.fillStyle = '#fff'; ctx.font = `500 60px ${SANS}`; ctx.textAlign = 'left'; ctx.fillText('62', cx - 2, 650);
    // bilah baterai
    bolt(ctx, 108, 880, 34, '#7fe0a4');
    ctx.lineWidth = 18; ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.beginPath(); ctx.moveTo(166, 880); ctx.lineTo(560, 880); ctx.stroke();
    ctx.strokeStyle = '#7fe0a4'; ctx.beginPath(); ctx.moveTo(166, 880); ctx.lineTo(166 + 394 * 0.91, 880); ctx.stroke();
    ctx.font = `500 56px ${SANS}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText('91%', 726, 884);
  },
  // jarum seperti jam analog, dengan tanggal di bawah
  klasik(ctx, d, round, ac) {
    const hw = round ? 422 : 372, hh = round ? 422 : 460;
    for (let i = 0; i < 60; i++) {
      const a = i / 60 * Math.PI * 2, big = i % 5 === 0, R = reach(round, a, hw, hh), L = big ? 46 : 16;
      ctx.strokeStyle = big ? '#fff' : 'rgba(255,255,255,.38)'; ctx.lineWidth = big ? 13 : 5;
      ctx.beginPath(); ctx.moveTo(Math.sin(a) * R, -Math.cos(a) * R); ctx.lineTo(Math.sin(a) * (R - L), -Math.cos(a) * (R - L)); ctx.stroke();
    }
    ctx.font = `500 48px ${SANS}`; ctx.fillStyle = ac.soft; ctx.fillText(`${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()}`, 0, 196);
    const s = d.getSeconds(), m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60;
    const hand = (turn, L, w, color, tail = 0) => {
      const a = turn * Math.PI * 2; ctx.strokeStyle = color; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(-Math.sin(a) * tail, Math.cos(a) * tail); ctx.lineTo(Math.sin(a) * L, -Math.cos(a) * L); ctx.stroke();
    };
    hand(h / 12, 218, 30, '#fff'); hand(m / 60, 330, 22, '#fff');
    hand(h / 12, 196, 9, ac.mid); hand(m / 60, 308, 7, ac.mid);
    hand(s / 60, 356, 7, ac.hi, 70);
    ctx.fillStyle = ac.hi; ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  },
  // tiga cincin aktivitas mengelilingi jam
  cincin(ctx, d, round, ac) {
    const y = round ? 0 : 66, R = round ? 392 : 344;
    [[0.82, ac.hi], [0.64, ac.mid], [0.46, '#f4f1ea']].forEach(([f, col], i) => arc(ctx, 0, y, R - i * 50, 36, f, col, 'rgba(255,255,255,.12)'));
    ctx.fillStyle = '#fff'; ctx.font = `500 ${round ? 172 : 142}px ${SANS}`; ctx.fillText(hhmm(d), 0, y - 14);
    ctx.font = `500 46px ${SANS}`; ctx.fillStyle = ac.soft; ctx.fillText('8,240 steps', 0, y + (round ? 104 : 90));
    if (round) { ctx.fillText(`${DAYS[d.getDay()].slice(0, 3)} ${d.getDate()}`, 0, -134); return; }
    ctx.font = `500 52px ${SANS}`; ctx.textAlign = 'left'; ctx.fillText(DAYS[d.getDay()], -326, -394);
    ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.fillText(`${d.getDate()} ${MONTHS[d.getMonth()]}`, 326, -394);
  },
};
export function createFace(round, style, accent) {
  const w = round ? 900 : 820, h = round ? 900 : 996;
  return liveFace(w, h, (ctx, d) => { ctx.translate(w / 2, h / 2); PAINT[style](ctx, d, round, ACCENTS[accent]); });
}

export const cellTexture = label => cached('cell:' + label, () => {
  const c = makeCanvas(512, 256), ctx = c.getContext('2d');
  ctx.fillStyle = '#15171a'; ctx.fillRect(0, 0, 512, 256);
  ctx.fillStyle = '#f1ece2'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `500 84px ${SANS}`; ctx.fillText(label, 256, 104);
  ctx.font = `400 40px ${SANS}`; ctx.fillText('3.87 V · Li-ion', 256, 184);
  return toTexture(c);
});
