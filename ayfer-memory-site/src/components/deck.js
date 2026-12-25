// Pixel-art rooftop: everything is drawn in P-sized cells and scaled up without smoothing.
export const P = 3;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const inside = (x, y, p) => { let io = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) io = !io; return io; };

export function buildDeck(W, H, base, floor) {
  const M = 10, w = Math.ceil(W / P) + M * 2, h = Math.ceil(H / P), b = Math.round(base / P), f = Math.round(floor / P), vw = w - M * 2;
  const [art, c] = mk(w, h); const R = (col, x, y, rw, rh) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(rw)), Math.max(1, Math.round(rh))); };
  const poly = (col, p) => { const ys = p.map(a => a[1]); for (let y = Math.floor(Math.min(...ys)); y < Math.max(...ys); y++) for (let x = Math.floor(Math.min(...p.map(a => a[0]))); x < Math.max(...p.map(a => a[0])); x++) if (inside(x + .5, y + .5, p)) R(col, x, y, 1, 1); };
  let seed = 5; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  // gravel floor in perspective
  R('#27204a', 0, b, w, h - b); for (let i = 0; i < w * (h - b) / 7; i++) R(r() > .5 ? '#2f2757' : '#201a3e', r() * w, b + r() * (h - b), 1, 1);
  for (let k = 1, y = b; y < h; k++) { y += 2 + k * 2; R('#191433', 0, y, w, 1); for (let x = (k * 13) % 23; x < w; x += 23) R('#191433', x, y - 2 - k * 2, 1, 2 + k * 2); }
  // parapet
  R('#3a2f68', 0, b - 4, w, 5); R('#7b66bb', 0, b - 4, w, 1); R('#171232', 0, b + 1, w, 1); for (let x = 0; x < w; x += 9) R('#2a2150', x, b - 3, 1, 4);
  // string lights on poles
  const poles = [.04, .5, .97].map(q => M + vw * q);
  poles.forEach((x, i) => { R('#4a427c', x, b - 17, 1, 17); R('#6a58a6', x - 2, b - 16, 5, 1); if (!i) return; const a = poles[i - 1];
    for (let px = a; px <= x; px++) { const t = (px - a) / (x - a), y = b - 16 + 36 * t * (1 - t); R('#0c0a1a', px, y, 1, 1); if (Math.round(px - a) % 8 === 4) { R('#ffd98a', px, y + 1, 1, 2); R('#ffc46b44', px - 1, y + 1, 3, 2); } } });
  const occluders = [], faces = [];
  // pipes
  const pipe = (x, y, len) => { R('#100d24', x, y + 3, len, 1); R('#3b3368', x, y, len, 3); R('#7a6db4', x, y, len, 1); for (let i = x + 4; i < x + len; i += 17) R('#564a90', i, y - 1, 2, 5); };
  pipe(M + vw * .3, b + f * .9, vw * .3); pipe(M + vw * .8, b + f * .84, vw * .25);
  // AC units
  const u = Math.round(Math.max(21, Math.min(34, vw * .13)));
  const fans = [[.63, .9], [.48, .5], [.95, .76]].map(([qx, qy]) => {
    const aw = u, ah = Math.round(u * .7), ad = Math.round(u * .24), x = Math.round(M + vw * qx - aw / 2), y = Math.round(b + f * qy), top = y - ah - 2;
    R('#15112b', x + 2, y - 2, 3, 3); R('#15112b', x + aw - 5, y - 2, 3, 3);
    poly('#b4aedb', [[x, top], [x + ad, top - ad * .65], [x + aw + ad, top - ad * .65], [x + aw, top]]); poly('#4a4276', [[x + aw, top], [x + aw + ad, top - ad * .65], [x + aw + ad, y - 2 - ad * .65], [x + aw, y - 2]]);
    R('#14102a', x - 1, top - 1, aw + 2, ah + 2); R('#857db5', x, top, aw, ah); R('#d0cbee', x, top, aw, 1); R('#665e98', x, y - 4, aw, 2);
    for (let i = 3; i < ah - 4; i += 3) R('#4d477a', x + aw * .68, top + i, aw * .25, 1); R('#ff6b81', x + aw - 3, top + 2, 1, 1); [[1, 1], [aw - 2, ah - 2], [1, ah - 2]].forEach(([i, j]) => R('#2a2450', x + i, top + j, 1, 1));
    for (let i = 0; i < 9; i++) R('#0c0a1a', x + aw + i, y - 5 + Math.min(5, i), 2, 1);
    occluders.push({ x1: x, x2: x + aw + ad, y, z: ah }); faces.push([x, top, aw, ah, y, .5]);
    return { x: x + Math.round(aw * .34), y: top + Math.round(ah / 2), r: Math.round(ah * .4) };
  });
  // dish mounts: a plate bolted into the roof
  const dishes = [[.6, .18], [.78, .52], [.9, .18]].map(([qx, qy]) => {
    const x = Math.round(M + vw * qx), y = Math.round(b + f * qy);
    R('#0f0c22', x - 9, y + 2, 19, 2); R('#6a6298', x - 9, y - 1, 19, 3); R('#9b93c8', x - 9, y - 1, 19, 1); [-7, 7].forEach(i => { R('#e6e0ff', x + i, y, 1, 1); R('#2a2450', x + i + 1, y + 1, 1, 1); });
    R('#4d4678', x - 1, y - 9, 3, 8); R('#7a72ad', x - 1, y - 9, 1, 8); R('#3a3466', x - 4, y - 3, 9, 2);
    occluders.push({ x1: x - 7, x2: x + 7, y, z: 20 }); return { x, y: y - 11 };
  });
  // Stair room in the near-left corner. Its door wall recedes to the right, toward the horizon.
  const V = f / .21, x1 = Math.round(M + Math.max(13, vw * .1)), x2 = Math.round(x1 + Math.max(40, vw * .2)), g1 = h - 5, t1 = Math.round(b - V * .24), g2 = Math.round(b + f * .34), t2 = Math.round(g2 - (g1 - t1) * .6);
  const at = (u, v) => { const gy = g1 + (g2 - g1) * u, ty = t1 + (t2 - t1) * u; return [x1 + (x2 - x1) * u, gy + (ty - gy) * v]; };
  const line = (col, a, z) => { const n = Math.ceil(Math.max(Math.abs(z[0] - a[0]), Math.abs(z[1] - a[1]))) || 1; for (let i = 0; i <= n; i++) R(col, a[0] + (z[0] - a[0]) * i / n, a[1] + (z[1] - a[1]) * i / n, 1, 1); };
  const quad = (col, u0, u1, v0, v1) => poly(col, [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);
  const side = [at(0, 0), at(1, 0), at(1, 1), at(0, 1)], front = [[0, t1], [x1, t1], [x1, g1], [0, g1]];
  poly('#0d0a1e', [[0, g1], [x1, g1], at(1, 0), [x2 + 7, g2 + 2], [x1 + 8, g1 + 4], [0, g1 + 4]]);
  R('#2b2350', 0, t1, x1, g1 - t1); for (let y = t1 + 5, k = 0; y < g1; y += 5, k++) { R('#221b42', 0, y, x1, 1); for (let x = (k % 2) * 6; x < x1; x += 12) R('#221b42', x, y - 4, 1, 4); }
  quad('#564991', 0, 1, 0, 1); for (let k = 1; k < 17; k++) { line('#453a78', at(0, k / 17), at(1, k / 17)); for (let u = (k % 2) * .07 + .07; u < 1; u += .15) line('#453a78', at(u, k / 17), at(u, (k - 1) / 17)); }
  poly('#7262ae', [[0, t1 - 5], [x1, t1 - 5], at(1, 1), [x1, t1], [0, t1]]); line('#a999dd', [0, t1], at(0, 1)); line('#a999dd', at(0, 1), at(1, 1)); line('#a999dd', at(0, 0), at(0, 1));
  quad('#161130', .27, .73, 0, .7); quad('#6a5696', .31, .69, 0, .665); quad('#4b3c74', .36, .64, .39, .61); quad('#4b3c74', .36, .64, .06, .32); quad('#ffd98a', .63, .66, .33, .37);
  poly('#7a6cae', [at(.26, 0), at(.74, 0), [at(.74, 0)[0] + 5, at(.74, 0)[1] + 3], [at(.26, 0)[0] + 7, at(.26, 0)[1] + 4]]);
  quad('#161130', .8, .95, .5, .63); for (let v = .52; v < .62; v += .03) line('#7a6cae', at(.81, v), at(.94, v));
  const [lx, ly] = at(.5, .8), lamp = { x: Math.round(lx) + 4, y: Math.round(ly), gy: Math.round(at(.5, 0)[1]) + 3 }; lamp.z = lamp.gy - lamp.y;
  line('#161130', [lx, ly - 1], [lamp.x, lamp.y - 2]); R('#161130', lamp.x - 3, lamp.y - 2, 7, 2);
  const hidden = (x, y) => inside(x + .5, y + .5, side) || inside(x + .5, y + .5, front);
  // light map: warm falloff from the lamp, shadows projected from every object, ordered dithering
  const shadows = occluders.map(o => { const k = lamp.z / Math.max(6, lamp.z - o.z), pr = x => [lamp.x + (x - lamp.x) * k, lamp.gy + (o.y - lamp.gy) * k]; return [[o.x1, o.y], [o.x2, o.y], pr(o.x2), pr(o.x1)]; });
  const [light, lg] = mk(w, h); const img = lg.createImageData(w, h); const reach = vw * .66;
  const glow = (x, y) => Math.max(0, 1 - Math.hypot(x - lamp.x, (y - lamp.gy) * 2) / reach) ** 1.5;
  const put = (x, y, v) => { const q = Math.floor(v * 6 + BAYER[(y & 3) * 4 + (x & 3)] / 16); if (q > 0) img.data.set([255, 188, 104, Math.min(255, q * 30)], (y * w + x) * 4); };
  for (let y = b + 1; y < h; y++) for (let x = 0; x < w; x++) if (!hidden(x, y) && (y > g1 ? x > x1 : x > x1 + (x2 - x1) * (g1 - y) / (g1 - g2))) put(x, y, glow(x, y) * (shadows.some(s => inside(x, y, s)) ? .12 : 1));
  faces.forEach(([fx, fy, fw, fh, gy, k]) => { for (let y = Math.max(0, Math.round(fy)); y < fy + fh; y++) for (let x = Math.round(fx); x < fx + fw && x < w; x++) if (!hidden(x, y)) put(x, y, glow(x, gy) * k * (1 - .3 * Math.abs(y - lamp.y) / fh)); });
  for (let y = 0; y < h; y++) for (let x = x1; x <= x2; x++) if (inside(x + .5, y + .5, side)) put(x, y, Math.max(0, 1 - Math.hypot((x - lamp.x) * 1.6, y - lamp.y) / (vw * .2 + 45)) ** 1.3 * .75);
  lg.putImageData(img, 0, 0);
  return { art, light, lamp, fans, dishes, w, h, M };
}

export function drawDeck(g, D, ox, now, lit, still) {
  const left = ox - D.M * P, cell = (col, x, y, cw = 1, ch = 1) => { g.fillStyle = col; g.fillRect(left + x * P, y * P, cw * P, ch * P); };
  const flick = still ? 1 : Math.sin(now / 47) * Math.sin(now / 173) > .5 ? .2 : .9 + .1 * Math.sin(now / 23);
  g.imageSmoothingEnabled = false; g.drawImage(D.art, left, 0, D.w * P, D.h * P);
  g.globalCompositeOperation = 'screen'; g.globalAlpha = flick; g.drawImage(D.light, left, 0, D.w * P, D.h * P); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  const L = D.lamp; const halo = g.createRadialGradient(left + L.x * P, L.y * P, 2, left + L.x * P, L.y * P, 70); halo.addColorStop(0, `rgba(255,205,120,${.55 * flick})`); halo.addColorStop(1, 'rgba(255,205,120,0)'); g.fillStyle = halo; g.fillRect(left + L.x * P - 70, L.y * P - 70, 140, 140);
  cell(flick > .5 ? '#fff4cf' : '#8a6b4a', L.x - 2, L.y, 5, 2); cell(flick > .5 ? '#ffd98a' : '#5c4636', L.x - 1, L.y + 2, 3, 1);
  D.fans.forEach((F, i) => { const rot = still ? 0 : now / (130 + i * 40);
    for (let y = -F.r - 1; y <= F.r + 1; y++) for (let x = -F.r - 1; x <= F.r + 1; x++) { const d = Math.hypot(x, y); if (d > F.r + 1.2) continue; const t = ((Math.atan2(y, x) - rot + d * .12) / (Math.PI / 2) % 1 + 1) % 1; cell(d > F.r ? '#c4bfe6' : d < 1.5 ? '#e6e0ff' : t < .5 ? '#8f87c2' : '#15122b', F.x + x, F.y + y); }
    cell('#c4bfe655', F.x - F.r, F.y, F.r * 2 + 1, 1); cell('#c4bfe655', F.x, F.y - F.r, 1, F.r * 2 + 1); });
  D.dishes.forEach((S, i) => { const on = lit[i], a = on ? 0 : (i < 2 ? -.9 : .9), co = Math.cos(a), si = Math.sin(a);
    for (let y = -11; y <= 11; y++) for (let x = -11; x <= 11; x++) { const u = x * co + y * si, v = -x * si + y * co, e = (u / 11) ** 2 + (v / 5.5) ** 2; if (e <= 1) cell(e > .72 ? '#e6e0ff' : v < -1 ? '#5f5894' : e < .18 ? '#bcb5e4' : '#8f87c2', S.x + x, S.y + y); }
    for (let t = 0; t < 10; t++) cell('#d8d2f6', Math.round(S.x + si * t), Math.round(S.y - co * t));
    cell(on ? '#9ff3ff' : '#ff5d73', Math.round(S.x + si * 10) - 1, Math.round(S.y - co * 10) - 1, 2, 2);
    if (on) for (let j = 16; j < 60; j += 4) cell('#b9f3ff55', S.x, S.y - j - Math.floor(now / 90) % 4, 1, 2); });
  g.imageSmoothingEnabled = true;
}
