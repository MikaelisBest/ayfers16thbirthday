import React, { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { sfx } from './sound.js';

const LABELS = [['.spread button', 'view'], ['.joke', 'flip'], ['.hold', 'hold'], ['.sky-star', 'wish'], ['.dish', 'tune'], ['button, a, label, input', '']];
export function Cursor() {
  const [fine] = useState(() => matchMedia('(pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const x = useMotionValue(-100), y = useMotionValue(-100), rx = useSpring(x, { stiffness: 260, damping: 24 }), ry = useSpring(y, { stiffness: 260, damping: 24 });
  const [hot, setHot] = useState(null); const [down, setDown] = useState(false); const ref = useRef();
  useEffect(() => {
    if (!fine) return; document.documentElement.classList.add('cc');
    const c = ref.current, g = c.getContext('2d'); let P = [], raf = 0;
    const size = () => { c.width = innerWidth; c.height = innerHeight; }; size();
    const tick = () => { g.clearRect(0, 0, c.width, c.height); P = P.filter(p => p.l > 0); for (const p of P) { p.x += p.vx; p.y += p.vy; p.vy += .025; p.l -= .022; g.globalAlpha = Math.max(0, p.l); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, Math.max(0, p.r * p.l), 0, 7); g.fill(); } raf = P.length ? requestAnimationFrame(tick) : 0; };
    const emit = (n, s) => { for (let i = 0; i < n; i++) P.push({ x: x.get(), y: y.get(), vx: (Math.random() - .5) * s, vy: (Math.random() - .5) * s, r: Math.random() * 2.6 + .8, l: 1, c: Math.random() > .5 ? '#e6d3ae' : '#d99c8b' }); if (!raf) raf = requestAnimationFrame(tick); };
    const move = e => { x.set(e.clientX); y.set(e.clientY); emit(1, 1); const h = LABELS.find(([s]) => e.target.closest?.(s)); setHot(h ? h[1] : null); };
    const press = () => { setDown(true); emit(24, 6); }, up = () => setDown(false);
    addEventListener('pointermove', move); addEventListener('pointerdown', press); addEventListener('pointerup', up); addEventListener('resize', size);
    return () => { document.documentElement.classList.remove('cc'); cancelAnimationFrame(raf); removeEventListener('pointermove', move); removeEventListener('pointerdown', press); removeEventListener('pointerup', up); removeEventListener('resize', size); };
  }, [fine]);
  if (!fine) return null;
  return <div className="cursor" aria-hidden="true"><canvas ref={ref} />
    <motion.div className="c-ring" style={{ x: rx, y: ry }}><motion.span animate={{ width: hot === null ? 34 : hot ? 72 : 52, height: hot === null ? 34 : hot ? 72 : 52, scale: down ? .7 : 1, backgroundColor: hot ? 'rgba(230,211,174,.95)' : 'rgba(230,211,174,0)' }}>{hot}</motion.span></motion.div>
    <motion.div className="c-dot" style={{ x, y }} />
  </div>;
}
function Spread({ p, i, open }) {
  const ref = useRef(); const rm = useReducedMotion();
  const { scrollYProgress: s } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(s, [0, 1], [70, -70]), rotate = useTransform(s, [0, .5, 1], i % 2 ? [7, 1, -3] : [-7, -1, 3]), tx = useTransform(s, [0, .4], [i % 2 ? 90 : -90, 0]);
  return <div ref={ref} className={`spread ${i % 2 ? 'r' : ''}`}>
    <motion.button style={rm ? {} : { rotate, x: tx }} onClick={open} initial="h" whileInView="s" viewport={{ once: true, amount: .1 }}>{p.image && <motion.img src={p.image} alt={p.title} variants={{ h: { clipPath: 'inset(50% 50% 50% 50%)', filter: 'sepia(1) brightness(1.6)' }, s: { clipPath: 'inset(0% 0% 0% 0%)', filter: 'sepia(0) brightness(1)' } }} transition={{ duration: 1.6, ease: [0.76, 0, 0.24, 1] }} />}</motion.button>
    <motion.div style={rm ? {} : { y }}><small>{p.date && new Date(`${p.date}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}</small><h3>{p.title}</h3><p>{p.body}</p>{p.note && <em className="hand">{p.note}</em>}</motion.div>
  </div>;
}
export const Spreads = ({ photos, open }) => <div className="spreads">{photos.map((p, i) => <Spread key={p.id} p={p} i={i} open={() => open(i)} />)}</div>;

export function Cake({ n, onDone }) {
  const [out, setOut] = useState([]); const [all, setAll] = useState(false); const t = useRef([]);
  useEffect(() => () => t.current.forEach(clearTimeout), []);
  useEffect(() => { if (out.length === n) { sfx.finale(); const id = setTimeout(onDone, 1400); return () => clearTimeout(id); } }, [out.length]);
  const off = i => setOut(o => o.includes(i) ? o : [...o, i]);
  return <div className="cake-wrap">
    <div className="candles">{Array.from({ length: n }, (_, i) => <button key={i} className={`candle ${out.includes(i) ? 'out' : ''}`} aria-label={`Blow out candle ${i + 1}`} onClick={() => { off(i); sfx.pop(0); }}><i /></button>)}</div>
    <div className="tier" /><div className="tier two" />
    <button className="turn" disabled={all} onClick={() => { setAll(true); t.current = Array.from({ length: n }, (_, i) => setTimeout(() => off(i), i * 110)); }}>Make a wish, then blow</button>
  </div>;
}
