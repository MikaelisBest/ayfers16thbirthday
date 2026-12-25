import React, { useEffect, useRef, useState } from 'react';
import { sfx } from './sound.js';
import { P as CELL, buildDeck, drawDeck } from './deck.js';

const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

function scenery(W, H, V, dpr) {
  const layer = () => { const c = document.createElement('canvas'); c.width = W * dpr; c.height = H * dpr; const x = c.getContext('2d'); x.scale(dpr, dpr); return [c, x]; };
  const [sky, q] = layer(), [city, g] = layer(); const r = rnd(7);
  const R = (c, x, y, w, h, t = g) => { t.fillStyle = c; t.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const gr = q.createLinearGradient(0, 0, 0, H); [[0, '#03040f'], [.4, '#0d0b2b'], [.68, '#241549'], [.87, '#512566'], [1, '#93416f']].forEach(a => gr.addColorStop(...a)); q.fillStyle = gr; q.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H / 500; i++) { q.globalAlpha = .2 + r() * .6; R('#cfc8ff', r() * W, r() * r() * H, 1, 1, q); }
  q.globalAlpha = 1; const mr = V * .038, mx = W * .82, my = H - V * .93;
  for (let y = -mr; y <= mr; y += 2) for (let x = -mr; x <= mr; x += 2) if (x * x + y * y <= mr * mr && (x + mr * .5) ** 2 + (y + mr * .3) ** 2 > mr * mr * .85) R('#fff0c9', mx + x, my + y, 2, 2, q);
  const floor = V * .21, base = H - floor, T = V * .74;
  // A tower is shaded in three faces, with a fine grid of 2px windows.
  const tower = (x, w, h, c, s, lit) => {
    const y = base - h; R(c[0], x, y, w, h); R(c[1], x, y, w * .22, h); R(c[2], x, y, 2, h); R(c[2], x, y, w, 2);
    for (let wy = y + 6; wy < base - 4; wy += 5) { const floorLit = s() > .93; for (let wx = x + 4; wx < x + w - 4; wx += 4) { const v = s(); R(floorLit && v > .2 ? '#ffe2a8' : v > lit ? ['#ffd98a', '#ffd98a', '#9fe8ff', '#ff9ad8', '#fff4d6'][s() * 5 | 0] : '#ffffff10', wx, wy, 2, 3); } }
    for (let wx = x + w * .22; wx < x + w - 6; wx += 16) R('#00000033', wx, y + 2, 2, h);
  };
  const row = (seed, c, lo, hi, lit) => { const s = rnd(seed); for (let x = -10; x < W;) { const w = 22 + s() * 44, h = T * (lo + s() * (hi - lo)); tower(x, w, h, c, s, lit); if (s() > .6) R(c[2], x + w / 2, base - h - 12, 2, 12); if (s() > .7) tower(x + w * .2, w * .5, h + 9, c, s, lit); x += w + 2; } };
  row(3, ['#34215a', '#2c1c4f', '#4b3277'], .13, .23, .91);
  const s = rnd(21), main = ['#1c1745', '#141136', '#8d73d6'];
  const tip = (x, y) => { g.shadowColor = '#ff5d73'; g.shadowBlur = 10; R('#ff7a8c', x - 2, y - 2, 4, 4); g.shadowBlur = 0; };
  const n = W < 600 ? 4 : 7;
  for (let i = 0; i < n; i++) {
    const w = Math.min(96, W / n * .56), x = (i + .22) * W / n, h = T * (.24 + s() * .1), cx = x + w / 2, top = base - h, type = i % 4;
    tower(x - w * .14, w * 1.28, h * .42, main, s, .8); tower(x, w, h, main, s, .74);
    if (type === 0) { tower(x + w * .14, w * .72, h + T * .045, main, s, .7); tower(x + w * .3, w * .4, h + T * .075, main, s, .7); R('#cfc0ff', cx - 1, top - V * .135, 2, V * .06); tip(cx, top - V * .135); }
    if (type === 1) { for (let k = 0; k < w / 2; k += 2) { R(main[0], x + k, top - k * 1.3, w - k * 2, 3); R(main[2], x + k, top - k * 1.3, 3, 2); R('#ffd98a', cx - 1, top - k * 1.3, 2, 1); } R('#cfc0ff', cx - 1, top - w * .65 - 30, 2, 32); tip(cx, top - w * .65 - 30); }
    if (type === 2) { g.shadowColor = '#ff6ad5'; g.shadowBlur = 16; R('#ff6ad5', x, top - 4, w, 3); R('#ff6ad5', x + w * .12, top - 16, w * .76, 2); g.shadowBlur = 0; tower(x + w * .12, w * .76, h + 14, main, s, .68); R('#8d73d6', x + w * .3, top - 36, 2, 22); tip(x + w * .3 + 1, top - 36); }
    if (type === 3) { for (let k = 0; k < 6; k++) tower(x + k * w * .07, w - k * w * .14, h + k * 7, main, s, .72); R('#7fe9ff', x + w * .42, top - 6, w * .16, h * .7); for (let k = top; k < base - h * .3; k += 6) R(main[0], x + w * .42, k, w * .16, 2); tip(cx, top - 44); }
  }
  row(9, ['#120f2d', '#0d0b23', '#3b2d6e'], .06, .15, .82);
  return { sky, city, deck: buildDeck(W, H, base, floor) };
}

export function Rooftop({ name }) {
  const ref = useRef(); const btns = useRef([]); const on = useRef([false, false, false]);
  const [tuned, setTuned] = useState([false, false, false]); const [pos, setPos] = useState([]);
  useEffect(() => {
    const cv = ref.current; let g, W, H, V, dpr, S, P, raf = 0, shoot = null, seen = false, gathered = 0, last = 0, then = 0, lean = 0;
    const m = { x: -999, y: -999 };
    const at = e => { const t = e.touches?.[0] || e, b = cv.getBoundingClientRect(); m.x = t.clientX - b.left; m.y = t.clientY - b.top; };
    const off = () => { m.x = m.y = -999; };
    const ev = [['pointermove', at], ['touchstart', at], ['touchmove', at], ['touchend', off]];
    ev.forEach(([n, f]) => addEventListener(n, f, { passive: true }));
    const build = () => {
      const b = cv.getBoundingClientRect(); W = last = Math.round(b.width); H = Math.round(b.height); V = Math.min(H, innerHeight); dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = W * dpr; cv.height = H * dpr; g = cv.getContext('2d'); g.scale(dpr, dpr);
      S = scenery(W, H, V, dpr); const D = S.deck; setPos(D.dishes.map(d => [(d.x - D.M) * CELL / W * 100, d.y * CELL / H * 100]));
      const o = document.createElement('canvas'); o.width = W; o.height = H; const n = o.getContext('2d');
      const font = f => `italic 600 ${f}px 'Cormorant Garamond', Georgia, serif`; n.font = font(100);
      const f = Math.min(V * .32, 100 * W * .86 / n.measureText(name).width); n.font = font(f); n.textAlign = 'center'; n.textBaseline = 'middle'; n.fillText(name, W / 2, H - V * .73);
      const d = n.getImageData(0, 0, W, H).data, T = [], step = W < 600 ? 3 : 4;
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (d[(y * W + x) * 4 + 3] > 128) T.push([x, y]);
      T.sort(() => Math.random() - .5); T.length = Math.min(T.length, 1600);
      P = T.map(t => ({ a: [Math.random() * W, Math.random() * (H - V * .25)], t, s: Math.random() * 6.28, r: Math.random() * 1.1 + .6, ox: 0, oy: 0, vx: 0, vy: 0 }));
    };
    const draw = now => {
      g.drawImage(S.sky, 0, 0, W, H);
      const aim = calm() ? 0 : m.x > -999 ? .5 - m.x / W : Math.sin(now / 3200) * .18; lean += (aim - lean) * .05;
      if (on.current.every(Boolean)) gathered = Math.min(1, gathered + Math.min(100, now - (then || now)) / 2800);
      then = now;
      const e = gathered * gathered * (3 - 2 * gathered);
      for (const p of P) {
        const swirl = Math.sin(e * Math.PI) * 60, px = p.a[0] + (p.t[0] - p.a[0]) * e + Math.cos(p.s + e * 5) * swirl, py = p.a[1] + (p.t[1] - p.a[1]) * e + Math.sin(p.s + e * 5) * swirl;
        const dx = px + p.ox - m.x, dy = py + p.oy - m.y, dist = Math.hypot(dx, dy) || 1;
        if (dist < 95 && !calm()) { const f = (1 - dist / 95) * 2.6; p.vx += (dx - dy * .7) / dist * f; p.vy += (dy + dx * .7) / dist * f; }
        p.vx = (p.vx - p.ox * .018) * .9; p.vy = (p.vy - p.oy * .018) * .9; p.ox += p.vx; p.oy += p.vy;
        g.globalAlpha = .6 + .25 * e + (.4 - .25 * e) * Math.sin(now / 500 + p.s); const rr = p.r * (1 + e * .35); g.fillStyle = p.s > 4 ? '#e9b8a6' : '#f6e7c4'; if (rr < 1) g.fillRect(px + p.ox - rr, py + p.oy - rr, rr * 2, rr * 2); else { g.beginPath(); g.arc(px + p.ox, py + p.oy, rr, 0, 7); g.fill(); }
      }
      if (!shoot && Math.random() < .01) shoot = { x: Math.random() * W, y: Math.random() * H * .4, l: 1 };
      if (shoot) { const l = g.createLinearGradient(shoot.x, shoot.y, shoot.x - 90, shoot.y - 40); l.addColorStop(0, '#fff'); l.addColorStop(1, '#fff0'); g.globalAlpha = Math.max(0, shoot.l); g.strokeStyle = l; g.lineWidth = 1.6; g.beginPath(); g.moveTo(shoot.x, shoot.y); g.lineTo(shoot.x - 90, shoot.y - 40); g.stroke(); shoot.x += 9; shoot.y += 4; shoot.l -= .02; if (shoot.l <= 0) shoot = null; }
      g.globalAlpha = 1; g.drawImage(S.city, lean * 14, 0, W, H);
      const ox = Math.round(lean * 24 / CELL) * CELL; drawDeck(g, S.deck, ox, now, on.current, calm());
      btns.current.forEach(b => b && (b.style.marginLeft = `${ox}px`));
      raf = seen ? requestAnimationFrame(draw) : 0;
    };
    const io = new IntersectionObserver(([en]) => { seen = en.isIntersecting; cancelAnimationFrame(raf); if (seen) document.fonts.ready.then(() => { if (!S) build(); cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }); }); io.observe(cv);
    const resize = () => { if (S && Math.round(cv.getBoundingClientRect().width) !== last) build(); }; addEventListener('resize', resize);
    return () => { seen = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('resize', resize); ev.forEach(([n, f]) => removeEventListener(n, f)); };
  }, [name]);
  const tune = i => { if (on.current[i]) return; on.current[i] = true; setTuned([...on.current]); sfx.pop(0); if (on.current.every(Boolean)) setTimeout(sfx.finale, 500); };
  const done = tuned.every(Boolean);
  return <div className="roof">
    <canvas ref={ref} role="img" aria-label={done ? `Stars spelling ${name} above a city` : 'A rooftop under the stars'} />
    <p className="roof-hint" aria-live="polite">{done ? 'Look up. Now touch the stars.' : `Tap the dishes to aim them at the sky. ${tuned.filter(Boolean).length}/3`}</p>
    {pos.map(([x, y], i) => <button key={i} ref={el => { btns.current[i] = el; }} className={`dish ${tuned[i] ? 'ok' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} aria-label={`Aim dish ${i + 1}`} onClick={() => tune(i)} />)}
  </div>;
}
