// Umpan balik kecil: suara tik halus (mati sampai dinyalakan) dan getar ringan di HP.
let on = false;
try { on = localStorage.getItem('kala-sound') === '1'; } catch { /* penyimpanan diblokir */ }
let ctx = null;

const canBuzz = 'vibrate' in navigator && matchMedia('(pointer: coarse)').matches;
export const buzz = ms => { if (canBuzz) navigator.vibrate(ms); };

function audio() {
  if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; ctx = new AC(); }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

// tik logam pendek: derau singkat lewat filter band-pass
let lastTick = 0;
export function tick(strength = 1) {
  if (!on) return;
  const now = performance.now();
  if (now - lastTick < 45) return;
  lastTick = now;
  const a = audio(); if (!a) return;
  const len = Math.floor(a.sampleRate * 0.03);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
  const src = a.createBufferSource(); src.buffer = buf;
  const bp = a.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3200 + Math.random() * 600; bp.Q.value = 5;
  const g = a.createGain(); g.gain.value = 0.12 * strength;
  src.connect(bp).connect(g).connect(a.destination);
  src.start();
}

export function mountSoundToggle(nav) {
  const btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'sound-btn';
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="w1" d="M15.5 9a4 4 0 0 1 0 6"/><path class="w2" d="M18 6.5a7.5 7.5 0 0 1 0 11"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  const sync = () => { btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', on ? 'Matikan suara tik' : 'Nyalakan suara tik'); btn.title = btn.getAttribute('aria-label'); };
  btn.addEventListener('click', () => {
    on = !on;
    try { localStorage.setItem('kala-sound', on ? '1' : '0'); } catch { /* abaikan */ }
    sync(); if (on) { audio(); tick(1.6); }
  });
  sync();
  const clock = nav.querySelector('.nav-clock');
  nav.insertBefore(btn, clock);
}
