import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';

import { sfx } from './sound.js';
const ease = [0.22, 1, 0.36, 1];
export const LINES = {
  beginning: 'Most days pass without asking to be remembered. Then one does.',
  moments: 'Time keeps moving. A picture is how we ask one second to stay.',
  said: 'Not every word matters. Some you keep anyway.',
  little: 'The smallest things are the ones nobody else would understand.',
  sky: 'Some people quietly rearrange your whole sky.',
  appreciate: 'And some things should be said out loud, at least once.',
};

export function Words({ text, as: Tag = 'h2', className, delay = 0 }) {
  const rm = useReducedMotion(); const M = motion[Tag];
  return <M className={className} initial={rm ? false : 'h'} whileInView="s" viewport={{ once: true, amount: .4 }} transition={{ staggerChildren: .11, delayChildren: delay }}>
    {text.split(' ').map((w, i) => <React.Fragment key={i}><span className="mask"><motion.span variants={{ h: { y: '110%', rotate: 4 }, s: { y: 0, rotate: 0 } }} transition={{ duration: 1.1, ease }}>{w}</motion.span></span>{' '}</React.Fragment>)}
  </M>;
}
function Lit({ p, range, children }) { const opacity = useTransform(p, range, [.08, 1]); const y = useTransform(p, range, [10, 0]); return <motion.span style={{ opacity, y }}>{children} </motion.span>; }
function Ch({ p, at, children }) { const opacity = useTransform(p, [at, at + .02], [0, 1]); return <motion.span style={{ opacity }}>{children}</motion.span>; }
function Fly({ p, i, children }) {
  const x = useTransform(p, [0, .65], [((i * 137) % 300) - 150, 0]), y = useTransform(p, [0, .65], [((i * 89) % 420) - 210, 0]), rotate = useTransform(p, [0, .65], [((i * 67) % 140) - 70, 0]);
  return <motion.span style={{ x, y, rotate }}>{children}</motion.span>;
}
export function Interlude({ text, kind }) {
  const ref = useRef(); const rm = useReducedMotion(); const words = text.split(' '), n = text.length;
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const blur = useTransform(p, [0, .6], ['blur(28px)', 'blur(0px)']), zoom = useTransform(p, [0, 1], [1.7, .95]);
  const wipe = useTransform(p, [.05, .8], ['inset(-20% 100% -20% 0)', 'inset(-20% 0% -20% 0)']);
  const fill = useTransform(p, [.05, .8], ['0% 100%', '100% 100%']);
  let body = <p>{text}</p>;
  if (!rm) {
    if (kind === 'beginning') body = <p>{words.map((w, i) => <Lit key={i} p={p} range={[i / words.length * .8, (i + 1) / words.length * .8]}>{w}</Lit>)}</p>;
    if (kind === 'moments') body = <motion.p style={{ filter: blur, scale: zoom }}>{text}</motion.p>;
    if (kind === 'said') body = <p className="typed" aria-label={text}>{[...text].map((c, i) => <Ch key={i} p={p} at={i / n * .8}>{c}</Ch>)}</p>;
    if (kind === 'little') body = <p>{words.map((w, i) => <React.Fragment key={i}><Fly p={p} i={i + 1}>{w}</Fly> </React.Fragment>)}</p>;
    if (kind === 'sky') body = <motion.p className="script" style={{ clipPath: wipe }}>{text}</motion.p>;
    if (kind === 'appreciate') body = <p><motion.span className="fill" style={{ backgroundSize: fill }}>{text}</motion.span></p>;
  }
  return <div ref={ref} className={`inter i-${kind}`}><div>{body}</div></div>;
}
const TITLE = {
  moments: { h: { opacity: 0, scale: 1.5, filter: 'blur(20px) brightness(4)' }, s: { opacity: 1, scale: 1, filter: 'blur(0px) brightness(1)', transition: { duration: 1.3 } } },
  sky: { h: { clipPath: 'inset(-20% 100% -20% 0)' }, s: { clipPath: 'inset(-20% 0% -20% 0)', transition: { duration: 2, ease: 'easeInOut' } } },
  appreciate: { h: { opacity: 0, letterSpacing: '.5em' }, s: { opacity: 1, letterSpacing: '-.01em', transition: { duration: 1.8, ease } } },
};
export function Title({ kind, text }) {
  const rm = useReducedMotion();
  if (rm || kind === 'beginning') return <Words text={text} />;
  if (kind === 'said' || kind === 'little') return <motion.h2 aria-label={text} initial="h" whileInView="s" viewport={{ once: true }} transition={{ staggerChildren: kind === 'said' ? .09 : .05 }}>
    {text.split(' ').map((w, k) => <React.Fragment key={k}><span style={{ display: 'inline-block' }}>{[...w].map((c, i) => <motion.span key={i} style={{ display: 'inline-block' }} variants={kind === 'said' ? { h: { opacity: 0 }, s: { opacity: 1, transition: { duration: .01 } } } : { h: { opacity: 0, y: -120, rotate: i % 2 ? 40 : -40 }, s: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', damping: 9 } } }}>{c}</motion.span>)}</span>{' '}</React.Fragment>)}
  </motion.h2>;
  return <motion.div initial="h" whileInView="s" viewport={{ once: true }}><motion.h2 variants={TITLE[kind]}>{text}</motion.h2></motion.div>;
}
export function Opening({ onBegin, Dust, date }) {
  const rm = useReducedMotion(); const [s, setS] = useState(rm ? 2 : 0);
  useEffect(() => { if (s >= 2) return; const t = setTimeout(() => setS(s + 1), 3200); return () => clearTimeout(t); }, [s]);
  const fade = { initial: { opacity: 0, filter: 'blur(16px)', scale: .96 }, animate: { opacity: 1, filter: 'blur(0px)', scale: 1 }, exit: { opacity: 0, filter: 'blur(12px)', scale: 1.05 }, transition: { duration: 1.1, ease } };
  return <motion.section className="opening" onClick={() => setS(2)} initial={{ clipPath: 'circle(150% at 50% 50%)' }} exit={{ clipPath: 'circle(0% at 50% 50%)', transition: { duration: 1.4, ease: [0.76, 0, 0.24, 1] } }}>
    <Dust />
    <AnimatePresence mode="wait">
      {s === 0 && <motion.p key="a" className="line" {...fade}>{date}.</motion.p>}
      {s === 1 && <motion.p key="b" className="line" {...fade}>On any calendar, an ordinary day.</motion.p>}
      {s === 2 && <motion.div key="c" className="reveal"><Words as="h1" text="It was never just a date." /><motion.button initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6, duration: 1 }} onClick={e => { e.stopPropagation(); onBegin(); }}>Open our story</motion.button></motion.div>}
    </AnimatePresence>
  </motion.section>;
}
export function Glow() {
  const x = useMotionValue(-600), y = useMotionValue(-600), sx = useSpring(x, { damping: 30 }), sy = useSpring(y, { damping: 30 });
  useEffect(() => { const m = e => { x.set(e.clientX - 250); y.set(e.clientY - 250); }; addEventListener('pointermove', m); return () => removeEventListener('pointermove', m); }, []);
  return <motion.div className="glow" style={{ x: sx, y: sy }} aria-hidden="true" />;
}
export function BigDate({ date }) {
  const ref = useRef(); const rm = useReducedMotion(); const d = new Date(`${date}T12:00:00`);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start end', 'center center'] });
  const scale = useTransform(p, [0, 1], [2.4, 1]), opacity = useTransform(p, [0, .8], [0, 1]), gap = useTransform(p, [0, 1], ['1.6em', '.5em']);
  return <div ref={ref} className="bigdate"><motion.span style={{ letterSpacing: rm ? '.5em' : gap }}>{d.toLocaleDateString('en-GB', { month: 'long' })}</motion.span><motion.b style={rm ? {} : { scale, opacity }}>{d.getDate()}</motion.b><span>{d.getFullYear()}</span></div>;
}
export function Line() { const ref = useRef(); const { scrollYProgress } = useScroll({ target: ref, offset: ['start 75%', 'end 60%'] }); return <motion.i ref={ref} className="draw" style={{ scaleY: scrollYProgress }} />; }
export function Embers() {
  return <div className="embers" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ left: `${(i * 29 + 3) % 100}%`, width: 3 + i % 5, height: 3 + i % 5, animationDuration: `${9 + i % 8}s`, animationDelay: `-${(i * i * .73) % 13}s` }} />)}</div>;
}
export function Eggs({ name, secret }) {
  const [msg, setMsg] = useState(''); const [burst, setBurst] = useState(0);
  useEffect(() => {
    let typed = '', taps = 0; const want = name.toLowerCase().replace(/\s/g, '');
    const go = t => { sfx.sparkle(); setMsg(t); setBurst(b => b + 1); };
    const key = e => { if (e.key?.length !== 1) return; typed = (typed + e.key.toLowerCase()).slice(-want.length); if (want && typed === want) go(`Yes, this one is all yours, ${name}.`); };
    const tap = e => { if (e.target.closest('.bigdate b') && ++taps % 5 === 0) go('You found it. This date is a favourite.'); if (e.target.closest('.since')) go('Still counting.'); };
    addEventListener('keydown', key); addEventListener('click', tap); return () => { removeEventListener('keydown', key); removeEventListener('click', tap); };
  }, [name]);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 6000); return () => clearTimeout(t); }, [msg, burst]);
  return <>
    <button className="star" aria-label="A hidden star" onClick={() => { setMsg(secret || 'You found the hidden star.'); setBurst(b => b + 1); }}>✦</button>
    <AnimatePresence>{msg && <motion.div key="m" className="egg" initial={{ opacity: 0, scale: .6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: 30 }} onClick={() => setMsg('')}>{msg}</motion.div>}</AnimatePresence>
    {msg && <div key={burst} className="burst" aria-hidden="true">{Array.from({ length: 40 }, (_, i) => <motion.i key={i} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: Math.cos(i * 2.4) * (90 + i * 7), y: Math.sin(i * 2.4) * (90 + i * 7) + 160, opacity: 0, rotate: i * 70 }} transition={{ duration: 2.2, ease: 'easeOut' }} />)}</div>}
  </>;
}
