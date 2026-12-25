import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { Rooftop } from './rooftop.jsx';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const size = c => { const r = c.getBoundingClientRect(), k = Math.min(devicePixelRatio, 2); c.width = r.width * k; c.height = r.height * k; const x = c.getContext('2d'); x.scale(k, k); return [x, r.width, r.height]; };

export function Sky({ data, c, Head }) {
  const ws = data.items.filter(i => i.type === 'wish'); const [w, setW] = useState(null);
  return <section id="sky" className="chap dark"><Head n="05" c={c} data={data} />
    <Rooftop key={data.name} name={data.name} />
    {ws.length > 0 && <div className="wishes">{ws.map((s, i) => <motion.button key={s.id} className="sky-star" initial={{ opacity: 0, scale: 0, rotate: -180 }} whileInView={{ opacity: 1, scale: 1, rotate: 0 }} viewport={{ once: true }} transition={{ delay: i * .15, type: 'spring' }} onClick={() => setW(s)}><i>✦</i>{s.title}</motion.button>)}</div>}
    <AnimatePresence>{w && <motion.div className="lb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setW(null)}><motion.article className="wish" initial={{ scale: 0, rotate: -12 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0, y: -200 }} transition={{ type: 'spring', damping: 17 }}><h3>{w.title}</h3><p>{w.body}</p></motion.article></motion.div>}</AnimatePresence>
  </section>;
}
export function Fireworks() {
  const ref = useRef();
  useEffect(() => {
    if (calm()) return; const [x, w, h] = size(ref.current); let P = [], raf, n = 0;
    const tick = () => {
      if (n % 34 === 0 && n < 420) { const cx = w * (.1 + Math.random() * .8), cy = h * (.08 + Math.random() * .5), hue = [38, 14, 345, 48][n / 34 % 4]; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.28, s = 1 + Math.random() * 3.6; P.push({ x: cx, y: cy, vx: Math.cos(a) * s, vy: Math.sin(a) * s, l: 1, hue }); } }
      n++; x.clearRect(0, 0, w, h);
      P = P.filter(p => p.l > 0); for (const p of P) { x.strokeStyle = `hsla(${p.hue},75%,74%,${p.l})`; x.lineWidth = 3.2; x.beginPath(); x.moveTo(p.x, p.y); p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy = p.vy * .97 + .035; p.l -= .012; x.lineTo(p.x - p.vx * 5, p.y - p.vy * 5); x.stroke(); }
      if (P.length || n < 420) raf = requestAnimationFrame(tick);
    };
    tick(); return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="fireworks" aria-hidden="true" />;
}
export function Ribbon({ text, flip }) {
  const { scrollY } = useScroll(); const x = useTransform(scrollY, v => `${flip ? -50 + (v * .025) % 25 : -((v * .025) % 25)}%`);
  return <div className={`ribbon ${flip ? 'f' : ''}`} aria-hidden="true"><motion.div style={{ x }}>{`${text} ✦ `.repeat(16)}</motion.div></div>;
}
// Eases the pointer position into CSS variables so backgrounds glide after it.
export function useDrift() {
  useEffect(() => {
    if (calm()) return; let tx = 0, ty = 0, x = 0, y = 0, raf = 0; const s = document.documentElement.style;
    const step = () => { x += (tx - x) * .06; y += (ty - y) * .06; s.setProperty('--mx', x.toFixed(4)); s.setProperty('--my', y.toFixed(4)); raf = Math.abs(tx - x) + Math.abs(ty - y) > .002 ? requestAnimationFrame(step) : 0; };
    const move = e => { tx = e.clientX / innerWidth - .5; ty = e.clientY / innerHeight - .5; if (!raf) raf = requestAnimationFrame(step); };
    addEventListener('pointermove', move); return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); };
  }, []);
}
export function useTilt() {
  useEffect(() => {
    if (calm() || !matchMedia('(hover: hover)').matches) return; let last;
    const move = e => { const el = e.target.closest?.('.polaroid button, .joke'); if (last && last !== el) { last.style.removeProperty('--rx'); last.style.removeProperty('--ry'); } last = el; if (!el) return; const r = el.getBoundingClientRect(); el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - .5) * 18}deg`); el.style.setProperty('--rx', `${(.5 - (e.clientY - r.top) / r.height) * 18}deg`); };
    addEventListener('pointermove', move); return () => removeEventListener('pointermove', move);
  }, []);
}
