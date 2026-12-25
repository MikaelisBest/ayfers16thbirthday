import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion';
import { load, save, ADMIN, CHAPTERS, fmt, daysSince } from './data/store.js';
import Admin from './components/Admin.jsx';
import { Eggs, Title, Words, Interlude, Opening, Glow, BigDate, Line, Embers, LINES } from './components/fx.jsx';
import { music, mute, wireSounds } from './components/sound.js';
import { Sky, Fireworks, Ribbon, useTilt, useDrift } from './components/sky.jsx';
import { Cursor, Spreads, Cake } from './components/more.jsx';
import { Finale } from './components/finale.jsx';
import './style.css';

const ease = [0.22, 1, 0.36, 1];
function Reveal({ children, delay = 0, y = 28, className }) {
  const rm = useReducedMotion();
  return <motion.div className={className} initial={rm ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: .25 }} transition={{ duration: 1, ease, delay }}>{children}</motion.div>;
}
function Dust() {
  const ref = useRef();
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const c = ref.current, x = c.getContext('2d'); let w, h, raf; const P = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.4 + .3, v: Math.random() * .00012 + .00004, a: Math.random() * .5 + .15 }));
    const m = { x: -999, y: -999 }, at = e => { m.x = e.clientX; m.y = e.clientY; }; addEventListener('pointermove', at);
    const size = () => { w = c.width = innerWidth; h = c.height = innerHeight; }; size(); addEventListener('resize', size);
    const tick = () => { x.clearRect(0, 0, w, h); P.forEach(p => { p.y -= p.v; if (p.y < 0) p.y = 1; x.fillStyle = `rgba(230,211,174,${p.a})`; x.beginPath(); const dx = p.x * w - m.x, dy = p.y * h - m.y, d = Math.hypot(dx, dy) || 1, k = d < 130 ? (1 - d / 130) * 46 : 0; p.ox = (p.ox || 0) * .93 + (dx / d * k) * .07; p.oy = (p.oy || 0) * .93 + (dy / d * k) * .07; x.arc(p.x * w + p.ox, p.y * h + p.oy, p.r, 0, 7); x.fill(); }); raf = requestAnimationFrame(tick); };
    tick(); return () => { cancelAnimationFrame(raf); removeEventListener('resize', size); removeEventListener('pointermove', at); };
  }, []);
  return <canvas ref={ref} className="dust" aria-hidden="true" />;
}
const Head = ({ n, c, data }) => { const o = data.chapters[c.key] || {}; return <Reveal className="head"><b className="num" aria-hidden="true">{n}</b><span className="ch">{`Chapter ${n}`}</span><Title key={o.title} kind={c.key} text={o.title ?? c.title} /><p>{o.blurb ?? c.blurb}</p></Reveal>; };
const Empty = ({ children }) => <Reveal className="empty"><p>{children}</p></Reveal>;

function Beginning({ data, c }) {
  const ms = data.items.filter(i => i.type === 'milestone').sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  return <section id="beginning" className="chap dark"><Head n="01" c={c} data={data} />
    <BigDate date={data.start} />
    <Reveal className="since"><p>{daysSince(data.start)} days since.</p></Reveal>
    <div className="tl"><Line />{ms.map((m, i) => <motion.div key={m.id} className="tl-i" initial={{ opacity: 0, x: i % 2 ? 160 : -160, skewX: i % 2 ? -8 : 8 }} whileInView={{ opacity: 1, x: 0, skewX: 0 }} viewport={{ once: true, amount: .4 }} transition={{ duration: 1, ease }}><small>{fmt(m.date)}</small><h3>{m.title}</h3>{m.body && <p>{m.body}</p>}</motion.div>)}</div>
  </section>;
}
function Moments({ data, c }) {
  const ph = data.items.filter(i => i.type === 'photo'); const [at, setAt] = useState(null);
  useEffect(() => { if (at === null) return; const k = e => { if (e.key === 'Escape') setAt(null); if (e.key === 'ArrowRight') setAt(a => (a + 1) % ph.length); if (e.key === 'ArrowLeft') setAt(a => (a - 1 + ph.length) % ph.length); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [at, ph.length]);
  const p = ph[at];
  return <section id="moments" className="chap paper"><Head n="02" c={c} data={data} />
    {ph.length ? <Spreads photos={ph} open={setAt} />
      : <Empty>Photographs will be developed here.</Empty>}
    <AnimatePresence>{p && <motion.div className="lb" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAt(null)}>
      <AnimatePresence mode="wait"><motion.figure key={p.id} initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .45, ease }} onClick={e => e.stopPropagation()}>
        {p.image ? <img src={p.image} alt={p.title} /> : <div className="ph big" />}<figcaption><b>{p.title}</b><small>{fmt(p.date)}</small>{p.body && <p>{p.body}</p>}{p.note && <em className="hand">{p.note}</em>}</figcaption></motion.figure></AnimatePresence>
      {ph.length > 1 && <><button className="nv l" aria-label="Previous" onClick={e => { e.stopPropagation(); setAt((at - 1 + ph.length) % ph.length); }}>‹</button><button className="nv r" aria-label="Next" onClick={e => { e.stopPropagation(); setAt((at + 1) % ph.length); }}>›</button></>}
      <button className="x" aria-label="Close" onClick={() => setAt(null)}>×</button></motion.div>}</AnimatePresence>
  </section>;
}
function Said({ data, c }) {
  const ms = data.items.filter(i => i.type === 'message');
  return <section id="said" className="chap dark"><Head n="03" c={c} data={data} />
    {ms.length ? <div className="msgs">{ms.map(m => <Reveal key={m.id} className="thread"><small>{fmt(m.date)}{m.title && ` — ${m.title}`}</small>{(m.body || '').split('\n').filter(Boolean).map((l, i) => { const k = l.match(/^([^:]{1,20}):\s*(.*)$/); return <motion.p key={i} className={`bub ${i % 2 ? 'b' : ''}`} style={{ originX: i % 2, originY: 1 }} initial={{ opacity: 0, scale: 0 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: .3 + i * .8, type: 'spring', damping: 14, stiffness: 220 }}>{k ? <><i>{k[1]}</i>{k[2]}</> : l}</motion.p>; })}{m.image && <img src={m.image} alt="" />}</Reveal>)}</div>
      : <Empty>Conversations you want to keep will appear here.</Empty>}
  </section>;
}
function Little({ data, c }) {
  const js = data.items.filter(i => i.type === 'joke'); const [on, setOn] = useState({});
  return <section id="little" className="chap paper"><Head n="04" c={c} data={data} />
    {js.length ? <div className="jokes">{js.map((j, i) => <motion.div key={j.id} initial={{ opacity: 0, rotateY: -180 }} whileInView={{ opacity: 1, rotateY: 0 }} viewport={{ once: true, amount: .3 }} transition={{ duration: 1.1, delay: (i % 4) * .18 }} style={{ transformPerspective: 900 }}><button className={`joke ${on[j.id] ? 'open' : ''}`} style={{ '--r': `${((i * 53) % 5) - 2}deg` }} onClick={() => setOn(o => ({ ...o, [j.id]: !o[j.id] }))} aria-expanded={!!on[j.id]}><b>{j.title}</b>{j.body && <span>{j.body}</span>}<em className="hand">{on[j.id] ? j.note || '…' : 'tap'}</em></button></motion.div>)}</div>
      : <Empty>Inside jokes, phrases and habits go here.</Empty>}
  </section>;
}
function Appreciate({ data, c }) {
  const as = data.items.filter(i => i.type === 'appreciation');
  return <section id="appreciate" className="chap paper"><Head n="06" c={c} data={data} />
    {as.length ? <div>{as.map((a, i) => <article key={a.id} className="appr" style={{ top: `calc(12vh + ${(i % 8) * 16}px)` }}><Words as="h3" text={a.title || ' '} />{a.body && <p>{a.body}</p>}</article>)}</div> : <Empty>The things worth saying will be written here.</Empty>}
  </section>;
}
const SECTIONS = { beginning: Beginning, moments: Moments, said: Said, little: Little, sky: p => <Sky {...p} Head={Head} />, appreciate: Appreciate };
function App() {
  useTilt(); useDrift();
  const [data, setData] = useState(null); const [open, setOpen] = useState(false); const [adm, setAdm] = useState(false); const [admin, setAdmin] = useState(ADMIN); const [msg, setMsg] = useState(''); const [act, setAct] = useState('');
  const { scrollYProgress } = useScroll(); const bar = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  useEffect(() => { load().then(setData); const h = () => location.reload(); addEventListener('hashchange', h); return () => removeEventListener('hashchange', h); }, []);
  const first = useRef(true); const song = useRef(); 
  const [muted, setMuted] = useState(false);
  const play = () => { if (!data.music) return music.start(); const a = song.current; a.volume = .6; a.play().catch(() => {}); };
  const toggle = () => { const off = !muted; setMuted(off); mute(off); if (data.music) off ? song.current.pause() : play(); else if (!off) music.start(); };
  useEffect(() => { if (open) return wireSounds(); }, [open]);
  useEffect(() => { if (data?.music || adm) music.stop(); else if (open && !admin && !muted) music.start(); }, [adm, data?.music]);
  useEffect(() => { if (!data) return; if (first.current) { first.current = false; return; } save(data).catch(() => setMsg('Could not save in this browser. Export a backup.')); }, [data]);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(''), 2400); return () => clearTimeout(t); }, [msg]);
  useEffect(() => { document.body.style.overflow = open ? '' : 'hidden'; if (admin) setOpen(true); }, [open, admin]);
  useEffect(() => { if (!open) return; const o = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setAct(e.target.id)), { rootMargin: '-45% 0px -45% 0px' }); CHAPTERS.forEach(c => { const el = document.getElementById(c.key); el && o.observe(el); }); return () => o.disconnect(); }, [open, data]);
  if (!data) return <div className="boot">Opening…</div>;
  const view = adm || admin ? { ...data } : { ...data, items: data.items.filter(i => !i.draft) };
  const S = SECTIONS;
  return <><Cursor />
    {data.music && <audio ref={song} src={data.music} loop preload="auto" />}
    {open && !adm && <button className={`music ${muted ? '' : 'on'}`} aria-label={muted ? 'Turn sound on' : 'Mute'} onClick={toggle}><i /><i /><i /><i /></button>}
    <AnimatePresence>{!open && <Opening date={fmt(data.start)} Dust={Dust} onBegin={() => { setOpen(true); play(); }} />}</AnimatePresence>
    {open && <>
      <Eggs name={data.name} secret={data.secret} /><motion.div className="bar" style={{ scaleX: bar }} />
      <nav className="dots" aria-label="Chapters">{CHAPTERS.map(c => <a key={c.key} href={`#${c.key}`} className={act === c.key ? 'on' : ''} onClick={e => { e.preventDefault(); document.getElementById(c.key)?.scrollIntoView({ behavior: 'smooth' }); }}><span>{c.nav}</span></a>)}</nav>
      <motion.main initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4 }}>
                {CHAPTERS.map((c, i) => { const C = S[c.key]; return <React.Fragment key={c.key}>{(c.key === 'moments' || c.key === 'sky') && <Ribbon flip={c.key === 'sky'} text={c.key === 'sky' ? `Made for ${view.name}` : fmt(view.start)} />}<Interlude kind={c.key} text={view.chapters[c.key]?.interlude || LINES[c.key]} /><C data={view} c={c} /></React.Fragment>; })}
        <Finale data={view} />
      </motion.main>
      {admin && <button className="edit-fab" onClick={() => setAdm(true)}>Edit archive</button>}
      {adm && <Admin data={data} setData={setData} onClose={() => setAdm(false)} toast={setMsg} />}
    </>}
    <AnimatePresence>{msg && <motion.div className="toast" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>{msg}</motion.div>}</AnimatePresence>
  </>;
}
createRoot(document.getElementById('root')).render(<App />);
