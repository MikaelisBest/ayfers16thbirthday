// All sound is synthesised here: an original music-box loop plus effects. No audio files.
let ac, master, echo, timer, next = 0, step = 0;
function ctx() {
  if (!ac) {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.connect(ac.destination);
    echo = ac.createDelay(); echo.delayTime.value = .38; const fb = ac.createGain(); fb.gain.value = .32; echo.connect(fb).connect(echo); echo.connect(master);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
const hz = n => 440 * 2 ** ((n - 69) / 12);
function tone(n, at = 0, len = 1, vol = .08, type = 'sine', wet = true, abs) {
  const c = ctx(), t = abs ?? c.currentTime + at, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = hz(n); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(master); if (wet) g.connect(echo); o.start(t); o.stop(t + len + .05);
}
function noise(at, len, freq, vol, sweep = freq, q = 1) {
  const c = ctx(), t = c.currentTime + at, b = c.createBuffer(1, c.sampleRate * len, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * i / d.length);
  const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(sweep, t + len); g.gain.value = vol;
  s.connect(f).connect(g).connect(master); s.start(t);
}
export const sfx = {
  open: () => { noise(0, 1.3, 200, .25, 4000); [62, 69, 74, 78, 81].forEach((n, i) => tone(n, .3 + i * .11, 2.2, .07)); },
  shutter: () => { noise(0, .04, 3500, .6); noise(.09, .06, 1800, .5); },
  paper: () => { noise(0, .25, 2500, .3, 5000); noise(.18, .4, 4000, .22, 1500); tone(81, .55, 1.4, .05); },
  flip: () => { noise(0, .18, 900, .3, 3000); tone(84, .1, .25, .06, 'triangle'); },
  swipe: () => noise(0, .22, 600, .25, 2500),
  tick: () => tone(93, 0, .12, .04, 'triangle', false),
  close: () => tone(64, 0, .2, .06, 'triangle', false),
  pop: (i = 0) => tone(72 + i * 3, i * .8 + .3, .18, .07),
  sparkle: () => [86, 90, 93, 98, 102, 105].forEach((n, i) => tone(n, i * .06, .9, .045)),
  finale: () => { noise(0, .6, 3000, .2, 900); [[50, 62, 66, 69], [55, 62, 67, 71], [50, 66, 69, 74, 78]].forEach((ch, i) => ch.forEach((n, j) => tone(n, .4 + i * .9 + j * .06, 3, .06, 'triangle'))); },
};
// Original 8-bar waltz in D: bass + soft chord + music-box melody.
const CH = [[50, 66, 69], [45, 64, 69], [47, 62, 66], [42, 61, 66], [43, 62, 67], [50, 66, 69], [43, 62, 67], [45, 61, 64]];
const MEL = [78, 0, 81, 76, 0, 73, 74, 0, 78, 73, 0, 0, 71, 74, 79, 78, 0, 74, 71, 0, 74, 73, 76, 0];
function schedule() {
  const beat = .55;
  while (next < ac.currentTime + 1) {
    const [bass, a, b] = CH[Math.floor(step / 3) % 8], k = step % 3, m = MEL[step % 24];
    if (k === 0) tone(bass, 0, 1.6, .07, 'triangle', false, next);
    else { tone(a, 0, .7, .018, 'sine', false, next); tone(b, 0, .7, .018, 'sine', false, next); }
    if (m) { tone(m, 0, 1.6, .05, 'sine', true, next); tone(m + 12, 0, .5, .012, 'sine', true, next); }
    next += beat; step++;
  }
}
export const music = {
  start() { ctx(); if (timer) return; next = ac.currentTime + 1.2; timer = setInterval(schedule, 250); schedule(); },
  stop() { clearInterval(timer); timer = null; },
};
export function mute(off) { ctx(); master.gain.value = off ? 0 : 1; }
const MAP = [['.opening button', 'open'], ['.polaroid button', 'shutter'], ['.sky-star', 'sparkle'], ['.hold', 'paper'], ['.joke', 'flip'], ['.nv', 'swipe'], ['.turn', 'finale'], ['.star', 'sparkle'], ['.dots a', 'tick'], ['.x', 'close']];
export function wireSounds() {
  const click = e => { const hit = MAP.find(([s]) => e.target.closest(s)); if (hit) sfx[hit[1]](); };
  const seen = new WeakSet();
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting || !ac) return; io.unobserve(e.target); if (e.target.matches('.thread')) e.target.querySelectorAll('.bub').forEach((_, i) => i < 6 && sfx.pop(i)); else if (e.target.matches('.appr')) sfx.swipe(); else sfx.sparkle(); }), { threshold: .5 });
  const scan = () => document.querySelectorAll('.thread,.appr,.bigdate').forEach(el => { if (!seen.has(el)) { seen.add(el); io.observe(el); } });
  scan(); const t = setInterval(scan, 1500); addEventListener('click', click, true);
  return () => { removeEventListener('click', click, true); io.disconnect(); clearInterval(t); };
}
