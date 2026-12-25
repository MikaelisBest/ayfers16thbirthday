import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const ord = n => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');
const ease = [0.22, 1, 0.36, 1];
function Lantern({ i }) {
  const s = .35 + ((i * 37) % 60) / 100;
  return <i className="lantern" style={{ left: `${(i * 61 + 7) % 96}%`, '--s': s, '--d': `${((i * 23) % 40) - 20}px`, animationDuration: `${22 - s * 12}s`, animationDelay: `${i * .28}s` }} />;
}
export function Finale({ data }) {
  const [go, setGo] = useState(false); const rm = useReducedMotion();
  const lines = (data.finalLetter || 'A birthday letter will be written here.').split('\n').filter(t => t.trim());
  const rise = (delay = 0) => ({ initial: rm ? false : { opacity: 0, y: 40, filter: 'blur(10px)' }, whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' }, viewport: { once: true, amount: .3 }, transition: { duration: 1.5, delay, ease } });
  return <section id="finale" className={`fin ${go ? 'dawn' : ''}`}>
    <div className="sun" />
    {go && !rm && <div className="lanterns" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <Lantern key={i} i={i} />)}</div>}
    <div className="fin-open">
      <motion.h2 {...rise()}>There are still pages<br />we haven’t written.</motion.h2>
      {!go ? <motion.div {...rise(.5)} className="release"><motion.i className="lantern big-l" animate={rm ? {} : { y: [0, -12, 0], rotate: [-2, 2, -2] }} transition={{ repeat: Infinity, duration: 4 }} /><button className="turn" onClick={() => setGo(true)}>Make a wish and let it go</button></motion.div>
        : <motion.p className="hb" {...rise(2)}><span>Happy {data.age ? ord(data.age) + ' ' : ''}birthday</span>{data.name}</motion.p>}
    </div>
    {go && <article className="note">{lines.map((t, i) => <motion.p key={i} {...rise(i ? 0 : 3)}>{t}</motion.p>)}</article>}
  </section>;
}
