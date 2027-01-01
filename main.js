// main.js：畫面、介面、主迴圈
const pr = (x, y, w, h, c) => { PC.fillStyle = c; PC.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
const SX = x => x - cam, EC = m => m === 4 ? { c: '#a9b4b6', d: '#39434a', l: '#eef3f0' } : EMO[m];

/* ───────── 飄帶與衣襬 ───────── */
// 腰間布條：兩條垂帶掛在後腰，換面時新顏色從腰結一路染到末端
const sashM = k => T - (p.maskT || -999) > k * 1.6 ? p.m : p.pm;
function updCloth() {
  if (!p.J) return; const d = p.vd || p.dir, J = p.J, an = (ox, oy) => [p.x + (J.hip[0] + ox) * d, p.y * YS + J.hip[1] + oy], A = [an(-4, 2), an(-3.5, 1)], N = [9, 7], L = [2.4, 2.2];
  if (!p.rb || Math.abs(p.rb[0][0].x - A[0][0]) > 90) p.rb = A.map((a, i) => Array.from({ length: N[i] }, (_, k) => ({ x: a[0] - d * k * 2.6, y: a[1] - k * 1.6, ox: a[0] - d * k * 2.6, oy: a[1] - k * 1.6 })));
  if (p.stop > 0) return; const gust = .085 + Math.sin(T * .021) * .05 + Math.max(0, Math.sin(T * .0083)) * .08;
  p.rb.forEach((c, i) => {
    c.forEach((q, k) => { const vx = (q.x - q.ox) * .9, vy = (q.y - q.oy) * .9, f = k / c.length; q.ox = q.x; q.oy = q.y; q.x += vx - d * gust * (.6 + f * .7) + Math.sin(T * .1 - k * .7 + i * 2) * .13; q.y += vy - .15 + Math.sin(T * .13 - k * .8 + i * 1.7) * .46 * (.3 + f) + (p.aura > 0 ? .34 * p.aura / p.auraN : 0); });
    for (let r = 0; r < 4; r++) { c[0].x = A[i][0]; c[0].y = A[i][1]; for (let k = 1; k < c.length; k++) { const a = c[k - 1], b = c[k], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, f = (l - L[i]) / l; if (k === 1) { b.x -= dx * f; b.y -= dy * f; } else { a.x += dx * f * .5; a.y += dy * f * .5; b.x -= dx * f * .5; b.y -= dy * f * .5; } if (b.y < 1) b.y = 1; } }
  });
}
function drawSash(c, w) {
  const S = []; for (let k = 1; k < c.length; k++) { const a = c[k - 1], b = c[k], l = Math.hypot(b.x - a.x, b.y - a.y) || 1, n = Math.ceil(l * 1.6), nx = -(b.y - a.y) / l, ny = (b.x - a.x) / l; for (let i = 0; i < n; i++) { const g = k - 1 + i / n, tw = Math.sin(T * .06 - g * .5), ww = w * (.62 + Math.abs(tw) * .38) * (g > c.length - 2 ? 1.15 : 1); S.push([SX(lerp(a.x, b.x, i / n)), p.z - lerp(a.y, b.y, i / n), nx, -ny, ww, EMO[sashM(g)], tw]); } }
  for (const [x, y, nx, ny, ww] of S) for (let q = -ww / 2 - 1; q <= ww / 2 + 1; q += .7) pr(x + nx * q, y + ny * q, 1, 1, '#1a1f2a');
  for (const [x, y, nx, ny, ww, E, tw] of S) for (let q = -ww / 2; q <= ww / 2; q += .7) pr(x + nx * q, y + ny * q, 1, 1, tw > .55 && q < 0 ? E.l : tw < -.35 ? E.d : E.c);
}

/* ───────── 特效繪製 ───────── */
function drawArc(f) {
  const [, r0, a0, a1, w0, ox, oy, ry] = f.q, E = EC(f.m), t = f.t / f.life, hd = Math.min(1, t * 2.6 + .25), tl = clamp((t - .2) / .8, 0, 1); if (hd <= tl) return; const r = r0 * (f.big ? 1.15 : .94), w = w0 * .82 * (1 - t * .55) * (f.big ? 1.3 : 1);
  const n = Math.ceil(Math.abs(a1 - a0) * D2R * r * (hd - tl) / 1.4), mx = f.m !== 4 && !f.fixd && p.mv ? p.x : f.x, my = f.m !== 4 && !f.fixd && p.mv ? p.y : f.y;
  for (let i = 0; i <= n; i++) { const u = i / n, s = lerp(tl, hd, u), a = lerp(a0, a1, s) * D2R, th = w * Math.pow(u, .8) * (u > .94 ? (1 - u) / .06 : 1); for (let k = 0; k < th; k += 1.5) { const q = k / th, rr = r - k; pr(SX(mx + (ox + Math.sin(a) * rr) * f.dir), f.z - (my + oy) * YS + Math.cos(a) * rr * ry * .82, 2, 2, q < .22 ? '#fff' : q < .45 ? E.l : q < .75 ? E.c : E.d); } }
}
function pxRing(x, y, r, flat, c, th) { const n = Math.ceil(r * 5); for (let i = 0; i < n; i++) { const a = i / n * TAU; pr(x + Math.cos(a) * r, y + Math.sin(a) * r * flat, th, Math.max(1, th * (flat < .6 ? .6 : 1)), c); } }
const FX = {
  ring(f) { const t = Math.min(1, ft(f) / f.life), r = f.r * (1 - (1 - t) ** 3); pxRing(SX(f.x), SY(f), r, f.flat, f.c, t < .4 ? 3 : t < .75 ? 2 : 1); },
  cut(f) { // 刀口：先白、再染情緒色、變細拉長
    const t = f.t / f.life, E = EMO[f.m] || EMO[0], L = f.len * .74 * (.7 + Math.min(1, f.t / 3) * .5), s = Math.sin(f.a), k = Math.cos(f.a), X = SX(f.x), Y = SY(f); for (let pass = 0; pass < 2; pass++) for (let i = -L; i <= L; i += 1) { const u = 1 - Math.abs(i) / L, w = f.w * .8 * Math.pow(u, .7) * (1 - t) * (pass ? .55 : 1.25); if (w < .5) continue; pr(X + k * i - w / 2, Y + s * i - w / 2, w, w, pass ? '#ffffff' : t < .25 ? E.l : E.c); }
  },
  stain(f) { const a = Math.min(1, (f.life - f.t) / 30); cx.globalAlpha = .6 * a; pr(SX(f.x) - f.r, f.z, f.r * 2, 1, '#07090c'); pr(SX(f.x) - f.r * .6, f.z - 1, f.r * 1.2, 3, '#07090c'); cx.globalAlpha = 1; },
  tick(f) { // 輕擊：三道短刺，一閃就沒
    const t = f.t / f.life, X = SX(f.x), Y = SY(f), E = EMO[f.m]; for (let i = -1; i < 2; i++) { const a = f.a + i * .85, r0 = 2 + t * 8, r1 = r0 + 7 * (1 - t); for (let r = r0; r < r1; r++) pr(X + Math.cos(a) * r * f.dir, Y + Math.sin(a) * r, i ? 1 : 2, i ? 1 : 2, i ? E.l : '#ffffff'); } if (f.t < 2) pr(X - 2, Y - 2, 5, 5, '#ffffff'); },
  rays(f) { // 重擊：放射速度線
    const t = f.t / f.life, X = SX(f.x), Y = SY(f), g = seeded(Math.floor(f.a * 999) + 7), E = EMO[f.m]; for (let i = 0; i < 15; i++) { const a = f.a + i / 15 * TAU + g() * .3, r0 = 20 + t * 44 + g() * 10, r1 = r0 + (14 + g() * 24) * (1 - t); for (let r = r0; r < r1; r += 1) { const w = 2.6 * (1 - t) * (1 - (r - r0) / (r1 - r0)); if (w > .4) pr(X + Math.cos(a) * r, Y + Math.sin(a) * r * .8, w, w, i % 3 ? '#ffffff' : E.c); } } },
  dot(f) { const s = f.s * (1 - f.t / f.life * .7); if (f.s > 2.4 && !f.ink && Math.abs(f.vx) + Math.abs(f.vy) > 1.6) for (let i = 2; i > 0; i--) { const q = s * (1 - i * .28); pr(SX(f.x - f.vx * i * .9) - q / 2, f.z - (f.y - f.vy * i * .9) * YS - q / 2, q, q, f.c); } pr(SX(f.x) - s / 2, SY(f) - s / 2, s, s, f.c); },
  shard(f) { const s = f.s * (1 - f.t / f.life * .4), w = Math.abs(Math.sin(f.t * .35 + f.a)) * s; pr(SX(f.x) - w / 2, SY(f) - s / 2, w + 1, s, f.c); },
  star(f) { const t = f.t / f.life, E = EMO[f.m], X = SX(f.x), Y = SY(f); if (f.t < 4) { const s = f.r * (.36 - f.t * .06); for (let y = -s; y <= s; y++) { const w = (s - Math.abs(y)); pr(X - w, Y + y, w * 2, 1, f.t < 2 ? '#fff' : E.l); } } for (let i = 0; i < 8; i++) { const a = f.a + i * TAU / 8, L = f.r * (i % 2 ? .55 : .98), r0 = L * t, r1 = L * Math.min(1, t * 2.2 + .3); for (let r = r0; r < r1; r += 1) pr(X + Math.cos(a) * r, Y + Math.sin(a) * r, i % 2 ? 1 : 2 * (1 - t) + 1, i % 2 ? 1 : 2 * (1 - t) + 1, r > r1 * .7 ? '#fff' : i % 2 ? E.c : E.l); } },
  num(f) { if (f.big && f.t < 7) { const c = pixText('' + f.s, 24, '#ffffff', EMO[f.m].d, false, CUBIC, 400), s = 1 + (7 - f.t) * .1; cx.drawImage(c, Math.round(SX(f.x) - c.width * s / 2), Math.round(SY(f) - f.t - 26 - (s - 1) * 10), Math.round(c.width * s), Math.round(c.height * s)); return; } const t = f.t / f.life, y = SY(f) - (f.big ? 14 : 4) - Math.min(18, f.t * 1.8) + (t > .6 ? (t - .6) * 20 : 0), c = pixText('' + f.s, f.big ? 24 : 12, f.big ? EMO[f.m].l : f.sm ? '#dfe3e0' : '#ffffff', f.big ? EMO[f.m].d : '#10151a', false, CUBIC, 400); if (t < .85 || T % 2) cx.drawImage(c, Math.round(SX(f.x) - c.width / 2), Math.round(y - 12)); },
  word(f) { const n_ = tr(f.s).length, c = ((isEN ? n_ > 7 : n_ > 3) || !f.big && ST.on ? pixText(f.s, 12, f.c, '#10151a', false, CUBIC, 400) : pixText(f.s, 24, f.c, '#10151a')); cx.drawImage(c, Math.round(SX(f.x) - c.width / 2), Math.round(SY(f) - f.t * .4)); },
  crack(f) { const g = seeded(f.s * 97 + 3), o = f.t > f.life - 20 && T % 2; if (o) return; for (let i = 0; i < 9; i++) { let a = i / 9 * TAU + g() * .5, x = 0, y = 0; for (let k = 0; k < f.r / 3 * Math.min(1, f.t / 4 + .3); k++) { a += (g() - .5) * .9; x += Math.cos(a) * 3; y += Math.sin(a) * 1.1; pr(SX(f.x + x), f.z + y, 3, 1, f.t < 14 ? (k % 2 ? EMO[1].c : EMO[1].l) : '#05060c'); } } },
  blast(f) { const t = f.t / f.life, X = SX(f.x), Y = SY(f); for (let i = 0; i < 26; i++) { const a = (i / 26 - .5) * 2.4 * (1 - t * .4), L = f.r * (.55 + ((i * 37) % 11) / 16) * Math.min(1, .45 + t * 1.6), s = (1 - t) * 13 * (1 - Math.abs(a) / 2); if (s < 1) continue; for (let q = 0; q < 4; q++) { const l = L * (q + 1) / 4, z = s * (1 - q * .2); pr(X + Math.cos(a) * l * f.dir - z / 2, Y - Math.sin(a) * l - z / 2, z, z, t < .25 ? '#fff' : [EMO[1].l, '#ffb44a', EMO[1].c, EMO[1].d][Math.min(3, q + (t > .5 ? 1 : 0))]); } } },
  pillar(f) { columnF(f.x, f.z, ft(f) / f.life, f.r, f.h, 1); },
  fire(f) { const t = f.t / f.life; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = f.r * (.25 + (i * 37 % 13) / 15) * Math.min(1, t * 3), s = (1 - t) * (24 - i % 9), X = SX(f.x) + Math.cos(a) * d, Y = SY(f) - Math.abs(Math.sin(a)) * d * .8 - t * 26; if (s < 1) continue; pr(X - s / 2, Y - s / 2, s, s, t < .16 ? '#ffffff' : t < .4 ? (i % 3 ? '#ffd070' : '#fff4c8') : t < .65 ? (i % 2 ? '#e8782c' : '#c8402c') : i % 2 ? '#5a5f62' : '#3c4144'); } },
  pullin(f) { // 拉回來：五道弧線從遠處收進手裡，頭粗尾細
    const E = EMO[f.m], X = SX(f.x), Y = SY(f), u = f.t / f.life, far = 158 * Math.pow(1 - u, 1.5), tail = Math.min(70, 26 + far * .5); for (const pass of [0, 1]) for (let i = -2; i <= 2; i++) for (let s = 0; s <= tail; s += 2) { const d = far + s, q = d / 170, x = X + f.dir * d, y = Y + i * 11 * Math.sin(Math.min(1, q) * Math.PI * .72 + .1) - Math.sin(q * 5 + i) * 3, w = Math.max(1, (1 - s / tail) * (4.4 - Math.abs(i) * .7)); if (d > 172) continue; if (!pass) pr(x - 1, y - w / 2 - 1, 4, w + 2, '#07090c'); else pr(x, y - w / 2, 2, w, s < 5 ? '#ffffff' : s < tail * .4 ? E.l : s < tail * .75 ? E.c : E.d); } },
  streak(f) { const t = f.t / f.life; for (let i = -3; i <= 3; i++) { const w = (1 - t) * (3.5 - Math.abs(i)); pr(SX(Math.min(f.x, f.x1)), SY(f) + i * 5 * (1 - t), Math.abs(f.x1 - f.x), w, i % 2 ? EMO[f.m || 0].c : '#fff'); } },
  hook(f) { const t = f.t / f.life, L = f.len * (t < .4 ? t / .4 : 1 - (t - .4) / .6); for (let i = 0; i < L; i += 3) { const y = Math.sin(i * .16 + f.t) * 4 * (1 - i / f.len); pr(SX(f.x + f.dir * (14 + i)), SY(f) + y, 3, 2, i % 2 ? EMO[2].c : EMO[2].l); pr(SX(f.x + f.dir * (14 + i)), SY(f) - y, 2, 1, '#fff'); } const X = f.x + f.dir * (14 + L); pxRing(SX(X), SY(f), 7, 1, EMO[2].l, 2); },
  twist(f) { const t = f.t / f.life, E = EMO[f.m]; for (let y = 0; y < 70; y += 5) { const r = 8 + y * .4, k = f.t * .55 + y * .16; for (let i = 0; i < 9; i++) { const a = k + i * .24; if (t > .6 && (y + i) % 3 === 0) continue; pr(SX(f.x) + Math.cos(a) * r, f.z - y + Math.sin(a) * r * .28, 3, 2, i > 6 ? '#fff' : i > 3 ? E.l : E.c); } } },
  wave() {}, ...SK_FX, ...INK_FX,
};
function column(x, z, t, r, h, m) {
  const E = EMO[m], X = SX(x), H = h * .76 * Math.min(1, t * 4) * (t > .7 ? 1 - (t - .7) : 1), w = r * .84 * (t < .2 ? t * 5 : 1 - (t - .2) * 1.15); if (w < 1) return;
  for (let y = 0; y < H; y += 3) { const f = y / H, ww = w * (m === 2 ? .55 + f * .5 : 1 - f * .6) + Math.sin(y * .3 - T * .9 + x) * 2.5, o = Math.sin(y * .17 - T * .6 + x * .7) * 2.4; pr(X - ww + o, z - y - 3, ww * 2, 3, E.d); pr(X - ww * .78 + o, z - y - 3, ww * 1.56, 3, E.c); pr(X - ww * .46 + o, z - y - 3, ww * .92, 3, E.l); pr(X - ww * .2 + o, z - y - 3, ww * .4, 3, '#fff'); }
  if (m === 2) for (let i = -4; i <= 4; i++) { const yy = H + Math.sin(i * 2 + T * .4) * 5 - Math.abs(i) * 5; pr(X + i * w * .32, z - yy, 4, 5, i % 2 ? E.l : '#fff'); }
}
const SH = {
  tear(s) { const X = SX(s.x), Y = SY(s), a = Math.atan2(-s.vy, s.vx), c = Math.cos(a), n = Math.sin(a), E = EMO[2]; for (let i = 12; i >= -5; i--) { const w = i < 0 ? 5 + i : 5 * (1 - i / 13); pr(X - c * i - w, Y - n * i - w, w * 2, w * 2, E.d); } for (let i = 9; i >= -4; i--) { const w = i < 0 ? 4 + i : 3.6 * (1 - i / 11); pr(X - c * i - w, Y - n * i - w, w * 2, w * 2, i > 4 ? E.c : E.l); } pr(X + c * 1 - 1, Y - 2, 3, 2, '#fff'); },
  orb(s) { const X = SX(s.x), Y = SY(s), E = EMO[2], g = Math.min(1, s.t / 8) * (s.life - s.t < 8 ? (s.life - s.t) / 8 : 1), r = s.r * g; for (let y = -r; y <= r; y++) { const w = Math.sqrt(r * r - y * y) + Math.sin(y * .5 + T * .22) * 1.6; pr(X - w, Y + y, w * 2, 1, E.d); pr(X - w + 2, Y + y, Math.max(1, w * 2 - 4), 1, y > r * .4 ? E.d : E.c); if (y < r * .3) pr(X - w * .75, Y + y, w * .9, 1, y < -r * .3 ? '#ddc6ff' : '#c59dfe'); } pr(X - r * .5, Y - r * .6, 6, 3, '#fff'); pr(X - r * .62, Y - r * .4, 3, 5, '#fff'); for (let i = 0; i < 4; i++) { const a = T * .12 + i * 1.57; pr(X + Math.cos(a) * r * 1.2, Y + Math.sin(a) * r * .4, 3, 2, E.l); } },
  ...SK_SHOT, wave() {}, decoy(s) { const X = SX(s.x), E = EMO[2], g = s.t > s.life - 10 ? 1 + (s.t - s.life + 10) * .05 : 1; for (let y = 0; y < 44; y++) { const w = (y < 10 ? 5 + Math.sin(y * .3) : y < 21 ? 6 : Math.sqrt(Math.max(0, 130 - (y - 32) ** 2))) * g + Math.sin(y * .4 + T * .3) * 1.4; pr(X - w, s.z - y, w * 2, 1, E.d); pr(X - w + 1, s.z - y, w * 2 - 3, 1, y % 9 < 2 ? E.l : E.c); } },
  beam(s) { const E = EMO[2], X0 = SX(p.x + s.dir * 38), g = Math.min(1, s.t / 4, (s.life - s.t) / 6), L = 206 * Math.min(1, s.t / 5); for (let i = 0; i < L; i += 3) { const w = (9 + Math.sin(i * .11 - s.t * .9) * 3 + Math.sin(i * .31 + s.t * 1.3) * 2) * g * Math.min(1, .4 + i / 40), X = X0 + s.dir * i, Y = SY(s); pr(X - 2, Y - w, 4, w * 2, E.d); pr(X - 2, Y - w * .75, 4, w * 1.5, E.c); pr(X - 2, Y - w * .45, 4, w * .9, E.l); pr(X - 2, Y - w * .2, 4, w * .4, '#fff'); } pxRing(X0 + s.dir * L, SY(s), 14 * g + (s.t % 4) * 2, 1.2, E.l, 2); },
  fan(s) { const X = SX(s.x), Y = SY(s), E = EMO[3]; for (let q = 0; q < 3; q++) for (let r = 3; r < 17; r++) { const a = s.t * .7 + q * TAU / 3 + r * .07; pr(X + Math.cos(a) * r, Y + Math.sin(a) * r * .55, 3, 3, r > 13 ? '#fff' : r > 8 ? E.l : E.c); } pxRing(X, Y, 18, .55, E.d, 1); },
  ember(s) { const X = SX(s.x), Y = SY(s); pr(X - 4, Y - 4, 8, 8, '#c8502c'); pr(X - 3, Y - 3, 6, 6, '#f0a040'); pr(X - 1, Y - 1, 3, 3, '#fff4c8'); },
  bottle(s) { putSpr(s.spr || SPR.bottle, SX(s.x), SY(s), s.spr && s.spr.width > 24 ? 0 : s.t * .6, false, .5, .5); for (let i = 1; i < 6; i++) pr(SX(s.x) - Math.sign(s.vx) * i * 7, SY(s) - 1, 6, 6 - i, '#ffffff'); },
  needle(s) { const X = SX(s.x), Y = SY(s); pr(X - 1, Y - 22, 3, 24, EMO[2].c); pr(X, Y - 18, 1, 20, '#fff'); pr(X - 1, Y, 3, 3, EMO[2].l); },
  cloud(s) { const X = SX(s.x), Y = s.z - 108, g = Math.min(1, s.t / 10, (s.life - s.t) / 10); for (const [a, b, r] of [[-26, 2, 12], [-10, -4, 16], [10, -3, 15], [27, 3, 11], [0, 5, 13]]) { const q = r * g; for (let y = -q; y <= q; y += 2) { const w = Math.sqrt(q * q - y * y); pr(X + a - w, Y + b + y, w * 2, 2, y < -q * .3 ? '#9769d8' : y < q * .3 ? '#643e9c' : '#402766'); } } if (T % 23 < 3) for (let y = 0; y < 30; y++) pr(X + ((y * 7) % 9) - 4, Y + 14 + y, 2, 1, '#fff'); pxRing(SX(s.x), s.z, 34, .32, EMO[2].c, 1); },
  trap(s) { const X = SX(s.x), Z = s.z, E = EMO[2], g = Math.min(1, s.t / 8, (s.life - s.t) / 10); pxRing(X, Z, (84 - (s.t * 2.2) % 70) * g, .32, E.c, 2); pxRing(X, Z, (84 - (s.t * 2.2 + 35) % 70) * g, .32, E.l, 1); const w = 26 * g, H = 34 * g; pr(X - 1, Z - H, 2, H, '#b6c3e2'); for (let i = -w; i <= w; i++) { const f = i / w, h = Math.sqrt(1 - f * f) * 15 * g + 2, rb = Math.sin(f * 3 + s.t * .5) ; pr(X + i, Z - H - h + 4, 1, h, rb > .55 ? E.l : rb > -.4 ? E.c : E.d); } pr(X - 1, Z - H - 16 * g, 2, 4, '#fff'); for (let i = 0; i < 6; i++) { const a = s.t * .2 + i * 1.05; pr(X + Math.cos(a) * w * 1.1, Z - H + 6 + Math.sin(a) * 7, 2, 4, E.l); } },
  pillar(s) { if (!s.delay) column(s.x, s.z, clamp(s.t / 22, 0, 1), s.r, 92, 1); },
  geyser(s) { if (!s.delay) column(s.x, s.z, clamp(s.t / 24, 0, 1), s.r, 84, 2); },
};

Object.assign(SH, INK_SH);
/* ───────── 畫面 ───────── */
const drops = Array.from({ length: 210 }, () => ({ x: Math.random(), y: rnd(-40, 270), l: Math.random() })); const spl = [];
function rain(front) {
  const sp = scene === 'title' || !slowT ? 1 : slowK();
  for (const d of drops) { if ((d.l > .5) !== front) continue; const v = front ? 9 : 5.5; d.y += v * sp; let X = ((d.x * 900 - d.y * .22 - cam * (front ? 1.25 : .7)) % (W + 40) + W + 40) % (W + 40) - 20; pr(X, d.y, 1, front ? 11 : 6, front ? '#dfe9f27a' : '#c8d6e052'); pr(X - 1, d.y + (front ? 6 : 3), 1, front ? 7 : 4, front ? '#ffffff55' : '#e4ecee38'); if (d.y > (front ? 285 : 250)) { d.y = rnd(-60, -5); d.x = Math.random(); } }
}
function rig(e, pl) {
  const o = pl ? { m: p.m, bare: p.bare, slump: p.slump, act: (p.mv && p.mv.id !== 'sw') || p.chg || p.link > 0, uo: p.uo || 0, sash: p.bare ? ['#1b212b', '#1b212b', '#2d3542'] : [EMO[sashM(0)].d, EMO[sashM(0)].c, EMO[sashM(0)].l], ground: p.y <= 0, flash: p.flash > 2, open: p.ub ? Math.max(p.open || 0, clamp((p.ubT - 4) / 12, 0, 1)) : p.open, ub: p.ub && p.ubT > 3 && !p.bare, glow: p.glow > 8 || (p.chg && chgLv() > 1 && T % 8 < 4), chg: p.mv && p.m === 1 ? (p.chg ? chgLv() : /^ac/.test(p.mv.id) ? +p.mv.id[2] : (p.boost - 1) * 2) : 0, t: T } : e.ty === 'M' ? { ...bareO(), m: e.need > 0 ? e.need : 0, act: e.st === 'atk', ground: e.y <= 0, flash: e.flash > 1, t: T, shadow: 0 } : { shadow: 1, ty: e.ty, hd: e.ty === 'm' && !(e.hel > 0) ? 'n' : 0, sc: e.sc, ground: e.y <= 0, flash: e.flash > 1, ec: e.ec, ar: e.ar && e.st === 'atk', eye: e.st === 'atk' && e.t < e.wind + 6 && (e.t % 6 < 4) };
  e.J = drawRig(e.cur, o); const g = e.cv.getContext('2d'); g.clearRect(0, 0, BW, BH); g.drawImage(rigC, 0, 0);
}
function splitBlit(e, x, y) { // 沿刀口把身體錯開幾格，定格一結束就合起來
  const c = e.cut, s = Math.sin(c.a), k = Math.cos(c.a), d = c.d * Math.min(1, e.stop / Math.max(4, c.n * .6)), cy = y - c.y; for (const q of [1, -1]) { cx.save(); cx.beginPath(); cx.moveTo(x - k * 130, cy - s * 130); cx.lineTo(x + k * 130, cy + s * 130); cx.lineTo(x + k * 130 - s * 170 * q, cy + s * 130 + k * 170 * q); cx.lineTo(x - k * 130 - s * 170 * q, cy - s * 130 + k * 170 * q); cx.clip(); blit(e.cv, x + k * d * q, y + s * d * q, e.dir); cx.restore(); }
}
function blit(c, x, y, dir, fl, sq = 0) { cx.save(); cx.translate(Math.round(x), Math.round(y)); cx.scale(dir * (1 - sq), (fl ? -1 : 1) * (1 + sq * .6)); cx.drawImage(c, -OX, -OY); cx.restore(); }
function render() {
  const E = EMO[p.m]; cx.imageSmoothingEnabled = false; const sv = shake * power.v, sk = [Math.sin(T * 1.05 + shkP) * sv * .8 + camX * power.v, Math.cos(T * .83 + shkP) * sv * .55]; { const z = 1 + zoom * power.v; if (cv._z !== z) { cv._z = z; cv.style.transform = z > 1 ? `scale(${z.toFixed(4)})` : ''; } } const rc = cam; cam = Math.round(cam);
  rfBG(() => { cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(bgFar, -Math.round(cam * .16) - 10, 0); cx.setTransform(1, 0, 0, 1, Math.round(sk[0]), Math.round(sk[1]));
  drawStreet(); cx.globalCompositeOperation = 'lighter';
  for (const n of []) { const X = n.x - cam; if (X > W || X + n.w < 0) continue; const f = .1 + .05 * Math.sin(T * .06 + n.f * 20) + (n.f > .8 && T % 170 < 9 ? -.1 : 0); if (f <= 0) continue; cx.globalAlpha = f; cx.fillStyle = n.c; cx.fillRect(X - 5, n.y - 4, n.w + 10, n.h + 8); cx.fillRect(X - 11, n.y - 8, n.w + 22, n.h + 18); }
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; if (!INDOOR || ST.wet) rain(false);
  for (let y = 0; y < VH - HORIZON; y += 2) { const o = INDOOR ? 0 : Math.round(Math.sin(y * .5 + T * .07) * (y / 60) + Math.sin(y * .21 - T * .05) * 1.2 * (y / 90)); cx.drawImage(bgFloor, clamp(cam + o - 6, 0, WORLD - W - 12), y, W + 12, 2, -6, HORIZON + y, W + 12, 2); }
  if ((!INDOOR || ST.wet) && Math.random() < .95) for (let i = 0; i < 2; i++) spl.push({ x: cam + rnd(W), y: rnd(156, 268), t: 0 }); for (const s of spl) { s.t += .5; const r = s.t * 1.1; if (s.t < 2) pr(SX(s.x), s.y - 2, 1, 2, '#dbe8ffaa'); pr(SX(s.x) - r, s.y, 2, 1, '#b9cdff66'); pr(SX(s.x) + r, s.y, 2, 1, '#b9cdff66'); pr(SX(s.x) - r / 2, s.y + 1, r, 1, '#b9cdff44'); } while (spl.length && spl[0].t > 6) spl.shift();
  const lt = stage > 3 && !ST.wet ? .3 : 1; cx.fillStyle = '#0c131b'; cx.globalAlpha = .39 * lt; cx.fillRect(-20, -20, W + 40, HORIZON + 20); cx.globalAlpha = .4 * lt; cx.fillRect(-20, HORIZON, W + 40, VH - HORIZON + 20); cx.globalAlpha = 1; if (lt === 1) gloom(); if (ST.on && ST.dark) { cx.globalAlpha = ST.dark; cx.fillStyle = '#070b12'; cx.fillRect(-20, -20, W + 40, VH + 40); cx.globalAlpha = 1; }
  });
  // 情緒色腳下光
  if (!p.bare) { const gl = p.glow / 16, X = SX(p.x); cx.globalCompositeOperation = 'lighter'; for (let i = 3; i > 0; i--) { cx.globalAlpha = .022 + gl * .08; cx.fillStyle = E.c; const r = (16 + i * 13) * (1 + gl * .5); for (let y = -r * .3; y <= r * .3; y += 1) { const w = Math.sqrt(Math.max(0, 1 - (y / (r * .3)) ** 2)) * r; cx.fillRect(Math.round(X - w), Math.round(p.z + y), Math.round(w * 2), 1); } } cx.globalAlpha = .045; cx.fillRect(0, 0, W, VH); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; }
  p.vd = p.mv && p.mv.yaw && p.t >= p.mv.yaw[0] && p.t < p.mv.yaw[1] ? p.dir * (Math.floor(p.t / 3) % 2 ? -1 : 1) : p.dir;
  if (!p.J || T - p.rt > (p.mv || p.st !== 'free' ? 2 : 3) || p.flash || p.glow) { rig(p, true); p.rt = T; } for (const e of foes) if (!e.J || T - e.rt > (e.st === 'idle' ? 4 : 2) || e.flash) { rig(e, false); e.rt = T; }
  if (impF > 0 && power.v > 0) { cx.globalAlpha = impF > 2 ? .74 * Math.min(1, power.v + .3) : .4; cx.fillStyle = '#05070a'; cx.fillRect(-20, -20, W + 40, VH + 40); cx.globalAlpha = 1; }
  const ents = [...foes.map(e => ({ z: e.z, e })), { z: p.z + 7, e: p, pl: 1 }, ...shots.map(s => ({ z: s.z, s })), ...props.map(q => ({ z: q.z, pr: q })), ...items.map(i => ({ z: i.z, it: i })), ...bots.map(b => ({ z: b.z, bt: b })), ...ghosts.map(g => ({ z: g.z - 2, g })), ...npcs.map(n => ({ z: n.z, n }))].sort((a, b) => a.z - b.z);
  cx.globalAlpha = .2; for (const q of ents) if (q.e && SX(q.e.x) > -60 && SX(q.e.x) < W + 60) blit(q.e.cv, SX(q.e.x) + Math.sin(T * .1), q.e.z + q.e.y * YS, q.pl ? p.vd : q.e.dir, 1);
  cx.globalAlpha = .55; for (const q of ents) if (q.e) { const r = (15 - Math.min(8, q.e.y * .08)) * (q.e.sc || 1); for (let y = -4; y <= 4; y++) { const w = Math.sqrt(16 - y * y) / 4 * r; pr(SX(q.e.x) - w, q.e.z + y, w * 2, 1, '#04050b'); } } cx.globalAlpha = 1;
  const ground = f => f.k === 'crack' || f.k === 'stain' || (f.k === 'ring' && f.y < 2 && f.flat < .6); for (const f of fx) if (ground(f)) FX[f.k](f);
  zones.forEach(drawZone); drawMarks(); for (const q of ents) {
    if (q.g) { cx.globalAlpha = .4 * (1 - q.g.t / q.g.life); blit(q.g.c, SX(q.g.x), q.g.z - q.g.y * YS, q.g.dir); cx.globalAlpha = 1; }
    else if (q.s) { if (q.s.k === 'bottle') SH.bottle(q.s); } else if (q.pr) drawProp(q.pr); else if (q.it) drawItem(q.it); else if (q.bt) drawBot(q.bt); else if (q.n) drawNpc(q.n);
    else if (q.pl) { if (p.inv > 0 && p.st === 'free' && T % 4 < 2) cx.globalAlpha = .55; drawAura(false); if (p.rb && !p.bare) { drawSash(p.rb[1], 1.8); drawSash(p.rb[0], 2.4); } inkLayer(p.hT && p.hT.some(h => h.length > 1) ? [p] : [], handFlow); const j = p.stop > 0 && /hurt|down/.test(p.st) ? (T % 2 ? 2 : -2) : 0; blit(p.cv, SX(p.x) + j, SY(p), p.vd); cx.globalAlpha = 1; drawAura(true); }
    else { const e = q.e, j = e.stop > 0 ? Math.round((T % 4 < 2 ? 1 : -1) * (e.sv || 2) * Math.min(1, e.stop / 7)) : 0; if (SX(e.x) < -80 || SX(e.x) > W + 80) continue; rfAura(e); drawWard(e, SX(e.x) + j, 0); if (e.stop > 1 && e.cut) splitBlit(e, SX(e.x) + j, SY(e)); else blit(e.cv, SX(e.x) + j, SY(e), e.dir, 0, e.sqz > 0 ? e.sqz / 8 * .2 : 0); foeGear(e, SX(e.x) + j); drawTell(e, SX(e.x) + j); drawWeak(e, SX(e.x) + j); drawWard(e, SX(e.x) + j, 1); drawDizzy(e, SX(e.x) + j); if (e.hp < e.max && e.hp > 0 && !e.boss && !e.elite && !ST.talk) { const w = 30 * e.sc; pr(SX(e.x) - w / 2 - 1, e.z + 7, w + 2, 4, '#05060c'); pr(SX(e.x) - w / 2, e.z + 8, w * e.hp / e.max, 2, '#e6e2ff'); } if (e.st === 'atk' && e.t < e.wind) { pr(SX(e.x) - 1, SY(e) - 80 * e.sc, 3, 8, '#ff3850'); pr(SX(e.x) - 1, SY(e) - 80 * e.sc + 10, 3, 3, '#ff3850'); } if (e.st === 'bub') { const Y = SY(e) - 30; pxRing(SX(e.x), Y, 36 + Math.sin(T * .1) * 1.5, 1, EMO[2].c, 1); pxRing(SX(e.x), Y, 34, 1, EMO[2].d, 1); pr(SX(e.x) - 22, Y - 22, 8, 3, '#fff'); pr(SX(e.x) - 26, Y - 17, 3, 6, '#fff'); } }
  }
  inkLayer(shots.filter(s => s.k !== 'bottle' && !(s.k === 'wave') && SX(s.x) > -120 && SX(s.x) < W + 120), s => SH[s.k](s));
  const air = fx.filter(f => !ground(f)); for (const f of air) if (!inked(f) && !/num|word|wave|glint/.test(f.k)) FX[f.k](f); inkLayer(air.filter(inked), f => FX[f.k](f)); inkLayer(air.filter(f => f.k === 'glint'), f => FX.glint(f)); for (const f of air) if (/num|word/.test(f.k)) FX[f.k](f);
  drawFalling(); if (RF.m < 1) drawFront(); rfFront(); eyeTrail(); if (p.chg) chargeBar(); if (scene !== 'title') propLabel(); if (opt.box) boxes(); if (!INDOOR || ST.wet) rain(true); cx.setTransform(1, 0, 0, 1, 0, 0); bloom();
  if (flashA > .02) { cx.globalAlpha = Math.min(.6, flashA); cx.fillStyle = flashC; cx.fillRect(0, 0, W, VH); cx.globalAlpha = 1; }
  for (const f of fx) if (f.k === 'wave') { const c = pixText(f.s, isEN ? 26 : f.s.length > 5 ? 32 : 40, '#ffffff', '#1a1d3a'), a = f.t < 8 ? (8 - f.t) * 12 : f.t > 66 ? (66 - f.t) * 14 : 0; cx.drawImage(c, Math.round(W / 2 - c.width / 2 + a), 90); }
  if (scene !== 'title') { offscreen(); if (hurtT > 0 || p.hp < 26) { const a = Math.max(hurtT / 24 * .5, p.hp < 26 ? .18 + Math.sin(T * .12) * .08 : 0); for (let i = 0; i < 14; i++) { cx.globalAlpha = a * (1 - i / 14); cx.fillStyle = '#c0242c'; cx.fillRect(i, 0, 1, VH); cx.fillRect(W - 1 - i, 0, 1, VH); } cx.globalAlpha = 1; } }
  if (scene === 'title') title(); cam = rc;
}
// 敵人裝備：盾牌、鐵管、酒瓶
function foeGear(e, X) {
  if (!e.J || e.flash > 1) return; const h = e.J.haF, hx = X + h[0] * e.dir, hy = SY(e) - h[1]; gearX(e, X, hx, hy);
  if (e.sh) { const b = e.J.haB; putSpr(SPR.shield, X + Math.max(b[0], h[0], 14) * e.dir + 2 * e.dir, SY(e) - (b[1] + h[1]) / 2 + 13, e.st === 'block' ? Math.sin(e.t * 2) * .1 : 0); }
  if (e.ty === 'b') { const a = (e.cur[5] - e.cur[12]) * D2R; for (let i = -4; i < 19; i++) pr(hx + Math.sin(a) * i * e.dir - 1, hy + Math.cos(a) * i - 1, 3, 3, i > 15 || i % 9 === 0 ? '#c9ced0' : '#7d8589'); }
  if (e.ty === 'r' && !(e.st === 'atk' && e.t >= e.wind && e.t < e.wind + 28)) putSpr(SPR.bottle, hx, hy, -1.2 * e.dir, e.dir < 0, .3, .5);
  if (e.ty === 'f') { cx.globalAlpha = 1; const q = e.J.head; for (let i = 0; i < 9; i++) pr(X + (q[0] - 10 - i * 1.3) * e.dir, SY(e) - q[1] - 3 + Math.sin(T * .2 + i * .6) * i * .35, 3, 2, '#a8443c'); }
  if (e.st === 'hurt' && e.t < 0) for (let i = 0; i < 3; i++) { const a = T * .12 + i * TAU / 3; pr(X + e.J.head[0] * e.dir + Math.cos(a) * 12, SY(e) - e.J.head[1] - 11 + Math.sin(a) * 4, 3, 3, '#ffe9a0'); }
}
function chargeBar() { const l = chgLv(), X = SX(p.x) - 19, Y = SY(p) - 60, f = [0, 14, 40, 72]; for (let i = 0; i < 3; i++) { pr(X + i * 13 - 1, Y - 1, 13, 7, '#181d20'); const v = clamp((p.chgT - f[i]) / (f[i + 1] - f[i]), 0, 1); if (v > 0) pr(X + i * 13, Y, 11 * v, 5, l > i ? (l === 3 && T % 6 < 3 ? '#ffffff' : ['#ffb27a', '#ff7a4a', '#ff4030'][i]) : '#b9a9a0'); } }
function offscreen() { for (const e of foes) { const X = e.x - cam; if (X > -8 && X < W + 8) continue; const L = X < 0, x = L ? 7 : W - 7, y = clamp(e.z - 30, 70, 236), c = e.st === 'atk' ? '#ff3850' : '#20262a'; for (let i = 0; i < 7; i++) pr(L ? x + i - 1 : x - i, y - i, 1, i * 2 + 1, c); pr(L ? x + 7 : x - 16, y - 4, 9, 9, c); pr(L ? x + 9 : x - 14, y - 1, 2, 2, '#fff'); pr(L ? x + 12 : x - 11, y - 1, 2, 2, '#fff'); } }
// 陰天：低雲壓下來，只剩店裡的日光燈透出光
function gloom() {
  for (let i = 0; i < 20; i++) { cx.globalAlpha = .26 * (1 - i / 20); cx.fillStyle = '#0a1016'; cx.fillRect(0, i * 3, W, 3); } cx.globalCompositeOperation = 'lighter';
  SHOPX.forEach(([X, w], i) => { if (!LIT[i]) return; const L = X + 14 - cam, w0 = w - 28; if (L > W || L + w0 < 0) return; const fl = i === 1 && T % 260 < 8 ? .3 : 1; cx.fillStyle = LIT[i]; for (let k = 0; k < 5; k++) { cx.globalAlpha = .028 * fl; cx.fillRect(L + k * 5, 64 + k * 4, w0 - k * 10, 82 - k * 4); } for (let k = 0; k < 9; k++) { cx.globalAlpha = .03 * fl * (1 - k / 9); cx.fillRect(L - k * 3, 146 + k * 5, w0 + k * 6, 5); } });
  cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
}
/* 換面鬥氣：貼著身體輪廓往上燒。喜＝迸散、怒＝高焰、哀＝往下沉的霧、樂＝繞身的風 */
const auC = mkC(BW, BH), auX = auC.getContext('2d');
function drawAura(front) {
  if (!(p.aura > 0) || !p.J) return; const m = p.m, mx = i => EMO[p.mix ? p.mix[i % p.mix.length] : p.m], a = Math.min(1, p.aura / 26), born = Math.min(1, (p.auraN - p.aura) / 6), X = SX(p.x), Y = SY(p), t = T;
  if (!front) {
    cx.globalCompositeOperation = 'lighter';
    for (let L = 3; L > 0; L--) { auX.globalCompositeOperation = 'copy'; auX.drawImage(p.cv, 0, 0); auX.globalCompositeOperation = 'source-in'; auX.fillStyle = mx(L).c; auX.fillRect(0, 0, BW, BH); const rise = (m === 2 ? -1.5 : m === 1 ? 5 : 3) * L * born, gw = 1 + L * .11 * born; for (let y = 40; y < OY + 2; y += 2) { const h = (OY - y) / 80; cx.globalAlpha = a * [0, .46, .26, .14][L] * clamp(1.25 - h * .95, .1, 1); const wv = Math.sin(y * .22 + t * (m === 1 ? .5 : .32) + L * 2) * (1.2 + h * 3) * L * .55, w = BW * gw; cx.drawImage(auC, 0, y, BW, 2, Math.round(X - w / 2 + wv), Math.round(Y - (OY - y) * (1 + L * .05) - rise * (.4 + h)), Math.round(w), 3); } }
    cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  }
  const n = front ? 7 : 17; for (let i = 0; i < n; i++) { const E = mx(i); // 火舌
    const s = i * 2.399 + (front ? 9 : 0), ph = (t * (m === 1 ? .05 : .036) + i * .37) % 1, side = Math.sin(s) * (front ? 11 : 19), y0 = (i * 17 % 58), k = Math.sin(ph * Math.PI) * a * born; if (k < .08) continue;
    if (m === 3) { const an = t * .16 + i * TAU / n, rr = 17 + (i % 4) * 4, by = (i * 13 + t * 1.4) % 72; if ((Math.sin(an) > 0) !== front) continue; for (let q = 0; q < 9; q++) { const b = an - q * .11; pr(X + Math.cos(b) * rr, Y - by + Math.sin(b) * rr * .3, 2, q < 3 ? 2 : 1, q < 2 ? '#fff' : q < 5 ? E.l : E.c); } continue; }
    const H = (m === 1 ? 26 : m === 2 ? 15 : 18) * k, dirY = m === 2 ? .5 : 1; for (let q = 0; q < H; q += 2) { const f = q / H, w = Math.max(1, (front ? 3 : 7) * k * Math.min(1, .35 + f * 2.6) * (1 - f) * (m === 2 ? 1.3 : 1)), x = X + side * (1 + (m === 0 ? ph * .5 : 0)) + Math.sin(q * .28 + t * .3 + s) * 2.4 * f, y = Y - (m === 2 ? 54 - y0 * .5 - ph * 44 : y0 * .8 + ph * 18) * .72 - q * dirY * .8; pr(x - w / 2, y, w, 2, f < .45 ? E.l : f < .8 ? E.c : E.d); }
    if (m === 0 && i % 3 === 0) pr(X + side * (1 + ph * 1.6), Y - 20 - y0 * .7 - ph * 30, 2, 2, E.l);
  }
}
// 泛光（很淡，只讓招式亮起來）
const bl = mkC(8, 8), bx = bl.getContext('2d');
function bloom() { const w = Math.ceil(W / 5), h = 54; if (bl.width !== w) { bl.width = w; bl.height = h; } bx.globalCompositeOperation = 'copy'; bx.imageSmoothingEnabled = true; bx.drawImage(cv, 0, 0, w, h); bx.globalCompositeOperation = 'multiply'; bx.drawImage(bl, 0, 0); cx.imageSmoothingEnabled = true; cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .13; cx.drawImage(bl, 0, 0, W, VH); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.imageSmoothingEnabled = false; }
// 面具眼光殘影
const eyes = []; let eyT = -1;
function eyeTrail() { if (!p.J) return; if (p.after <= 0) { eyes.length = 0; return; } const d = p.vd || p.dir, x = p.x + (p.J.head[0] + 4) * d, y = p.y * YS + p.J.head[1] - 1; if (T !== eyT) { eyT = T; eyes.unshift({ x, y, z: p.z }); if (eyes.length > 4) eyes.pop(); } const E = EMO[p.m]; for (let i = 1; i < eyes.length; i++) { const a = eyes[i - 1], b = eyes[i], n = Math.hypot(a.x - b.x, a.y - b.y); if (n > 60 || n < 1.2) continue; for (let q = 0; q < n; q++) pr(SX(lerp(a.x, b.x, q / n)), a.z - lerp(a.y, b.y, q / n), 1, i < 3 ? 2 : 1, i < 3 ? E.l : E.c); } }
/* 標誌：中文是四個字中間夾一張面具，英文分兩行；面具輪流換 */
function logo(g, X, y, t, nar) {
  const m = Math.floor(t / 110) % 4, E = EMO[m], k = t % 110, sz = isEN ? (nar ? 30 : 46) : nar ? 42 : 56, mw = Math.round(sz * .68), mh = Math.round(mw * 36 / 32), sq = k < 5 ? [.2, .5, .8, 1.1, 1][k] : 1;
  const put = (L, y0) => { const G = L.map(q => typeof q === 'number' ? { o: (m + q) % 4, w: mw + 4 } : { c: pixText(q, sz, '#f3ead0', '#0a0b18'), d: pixText(q, sz, E.d, '#0a0b18') }), w = G.map(q => q.w || q.c.width - 5); let x = Math.round(X - w.reduce((a, b) => a + b, 0) / 2); G.forEach((q, i) => { if (q.c) { g.drawImage(q.d, x - 2, y0 + 3); g.drawImage(q.c, x - 3, y0); } else { const W0 = Math.round(mw * sq); g.drawImage(NOH[q.o], x + 2 + ((mw - W0) >> 1), y0 + Math.round((sz + 8 - mh) / 2), W0, mh); } x += w[i]; }); };
  if (isEN) { put(['NIGHTMARE'], y); put([0, 'RUSH', 2], y + sz - 2); } else put(['夢', '魘', 0, '快', '打'], y + 8);
  const s = pixText(isEN ? '夢　魘　快　打' : 'N I G H T M A R E   R U S H', 12, E.l, '#0a0b18', false, CUBIC, 400); g.drawImage(s, Math.round(X - s.width / 2), y + (isEN ? sz * 2 + 8 : sz + 18));
}
function title() {
  cx.fillStyle = '#20282d'; cx.globalAlpha = .38; cx.fillRect(0, 0, W, VH); cx.globalAlpha = 1; logo(cx, W / 2, W < 260 ? 16 : 24, T, W < 260);
  blit(p.cv, SX(p.x), SY(p), p.vd);
}
function boxes() {
  cx.lineWidth = 1; for (const e of foes) { cx.strokeStyle = e.inv ? '#888' : '#5cf09a'; cx.strokeRect(SX(e.x) - 9 * e.sc + .5 | 0, SY(e) - 60 * e.sc, 18 * e.sc, 60 * e.sc); }
  cx.strokeStyle = '#6ad0ff'; cx.strokeRect(SX(p.x) - 9, SY(p) - 60, 18, 60);
  if (p.mv) for (const h of p.mv.h) if (p.t >= h[0] && p.t < h[0] + h[1]) { const a = SX(p.x + (p.dir > 0 ? h[2] : -h[3])); cx.fillStyle = '#ff305055'; cx.fillRect(a, SY(p) - h[5], h[3] - h[2], h[5] - h[4]); cx.strokeStyle = '#ff3050'; cx.strokeRect(a, SY(p) - h[5], h[3] - h[2], h[5] - h[4]); }
  for (const s of shots) if (s.dmg && !s.delay) { cx.strokeStyle = '#ffb000'; cx.strokeRect(SX(s.x) - s.r, SY(s) - s.r, s.r * 2, s.r * 2); }
}

/* ───────── 介面 ───────── */
const maskCv = (m, el) => { el.width = 32; el.height = 36; el.getContext('2d').drawImage(NOH[m], 0, 0); };
const icon = NOH;
let nSw = -1; document.body.classList.toggle('nolog', !opt.log);
const set = (el, v) => { if (el._v !== v) { el._v = v; el.textContent = v; } }, tog = (el, c, v) => { if (el['_' + c] !== v) { el['_' + c] = v; el.classList.toggle(c, v); } }, sty = (el, k, v) => { if (el['$' + k] !== v) { el['$' + k] = v; el.style.setProperty(k, v); } };
let shown = -1, logSig = '', lastCombo = null, lcT = 0;
function hud() {
  const E = EMO[p.m]; if (shown !== p.m) { shown = p.m; nSw++; document.body.style.setProperty('--e', E.c); document.body.style.setProperty('--ed', E.d); maskCv(p.m, $('face')); brush($('emo'), E.n, 20, 1.34); skin(p.m); set($('role'), LIST[p.m].s); }
  sty($('hp'), '--v', (p.hp / 100).toFixed(3)); sty($('mp'), '--v', (p.mp / 100).toFixed(2)); tog($('mp'), 'no', p.noMp > 0);
  const dv = derive() && canSwitch();
  tog(document.querySelector('#btns .x'), 'gold', scene !== 'title' && !!p && armNear()); tog($('bM'), 'hot', dv); set($('mL'), nSw < 3 ? '按住換面' : '');
  set($('jL'), p.chg ? '蓄力 ' + chgLv() : p.pd > 0 || p.y <= 0 && p.fin && !p.chd && (p.hit || T - (p.lastHT ?? -99) < 44) ? '追擊' : '');
  const live = combo.n > 0, C = live ? combo : lcT > 0 ? lastCombo : null; if (!live && lcT > 0) lcT--; tog($('combo'), 'show', !!C && C.n > 0); if (C) { set($('cn'), '' + C.n); set($('cd'), C.dmg + ' 傷害'); sty($('cn'), '--s', combo.pop > 0 ? (1 + combo.pop * (combo.hv ? .026 : .014)).toFixed(3) : '1'); sty($('combo'), '--r', combo.pop > 5 && combo.hv ? '-5deg' : '0deg'); tog($('combo'), 'end', !live); const ms = EMO.map((_, i) => C.masks.has(i) ? 1 : 0).join(''); if ($('cm')._s !== ms) { $('cm')._s = ms; $('cm').innerHTML = EMO.map((e, i) => `<u style="background:${C.masks.has(i) ? e.c : '#ffffff22'}"></u>`).join(''); } }
  const cx_ = $('cx'), cq = C && C.cx && T - C.cxT < 150 ? C.cx : ''; if (cx_._v !== cq) { cx_._v = cq; cx_.textContent = cq; if (cq) { cx_.style.setProperty('--a', EMO[C.cxM[0]].c); cx_.style.setProperty('--b', EMO[C.cxM[C.cxM.length - 1]].c); cx_.classList.remove('in'); void cx_.offsetWidth; cx_.classList.add('in'); } }
  const lg = combo.log, sig = lg.map(l => l.n).join() + lg.length; if (sig !== logSig) { logSig = sig; $('log').innerHTML = lg.slice(-7).map(l => `<span class="${l.tr ? 'tr' : ''}" style="--c:${EMO[l.m].c}">${l.n}</span>`).join(''); }
}
const RANK = [[8, '丙'], [22, '乙'], [42, '甲'], [66, '優'], [95, '特優'], [135, '忘我']];
const BUFF = { atk: ['攻擊', 600], mp: ['情緒', 480], ward: ['平安', 0] };
function hud2() {
  const rk = combo.n > 1 ? RANK.filter(r => combo.sc + combo.n * .5 + combo.masks.size * 4 >= r[0]).pop() : null, el = $('rank'); if (combo.n || lcT <= 0) { if (el._r !== (rk && rk[1])) { { const o = RANK.findIndex(r => r[1] === el._r), q = rk ? RANK.indexOf(rk) : -1; if (q > o && q > 0) sfx('rank', q); } el._r = rk && rk[1]; brush(el, rk ? rk[1] : '', 24, innerHeight > innerWidth || innerHeight < 480 ? 1 : 1.34); el.classList.remove('pop'); void el.offsetWidth; if (rk) el.classList.add('pop'); } }
  const sh = tgt && tgtT > 0 && tgt.st !== 'dead'; tog($('tgt'), 'show', !!sh); if (sh) { set($('tn'), TYPES[tgt.ty].nm + (tgt.sh ? '・舉盾中' : tgt.brk > 0 ? '・破防' : '')); sty($('tb'), '--v', clamp(tgt.hp / tgt.max, 0, 1).toFixed(3)); sty($('tb'), '--l', clamp(tgt.lag / tgt.max, 0, 1).toFixed(3)); }
  p.lag = p.lag === undefined || p.lag < p.hp ? p.hp : Math.max(p.hp, p.lag - .5); sty($('hp'), '--l', (p.lag / 100).toFixed(3)); set($('hpn'), Math.ceil(p.hp) + ''); set($('shd'), scene === 'battle' ? '碎片 ' + shards : '');
  const bs = Object.keys(BUFF).filter(k => p.bf[k] > 0), sg = bs.map(k => k + (BUFF[k][1] ? Math.ceil(p.bf[k] / 30) : '')).join(); if ($('buffs')._s !== sg) { $('buffs')._s = sg; $('buffs').innerHTML = bs.map(k => `<span class="${k}">${BUFF[k][0]}${BUFF[k][1] ? `<u style="width:${Math.min(100, p.bf[k] / BUFF[k][1] * 100)}%"></u>` : ''}</span>`).join(''); }
  set($('mode'), scene === 'train' || ST.on ? '' : INF ? INF.n ? `第 ${INF.n} 波` : '' : wave ? wave >= STAGES[stage].w.length ? '頭目' : `第 ${wave} 波` : '');
}
function setFight(v) { opt.fight = v; $('o-fight').checked = v; $('foeT').textContent = v ? '敵人：反擊' : '敵人：木樁'; if (scene === 'train' && !demo) { foes.length = 0; const x = clamp(p.x, 160, WORLD - 220); if (v) { addFoe(x + 110, 214, 'n'); addFoe(x + 150, 196, 's'); addFoe(x - 120, 226, 'f'); addFoe(x + 200, 236, 'r'); setEm(foes[0], { m: 1 }); setEm(foes[1], { m: 2, ward: 1 }); } else { addFoe(x + 80, 214); addFoe(x + 128, 200); addFoe(x + 170, 226, 'b'); } } }
function onComboEnd(c) { scCombo(c); lastCombo = c; lcT = 70; }
function onDemo() { const b = $('banner'); $('menu').textContent = demo && SNAP ? '返回' : '選單'; b.hidden = !demo; if (demo) b.textContent = (SNAP && demo.pv ? '試看：' : '示範：') + demo.n + (SNAP ? '（按任意鍵返回）' : ''); }
function onEnd(win) { if (combo.n) scCombo(combo); if (ST.on) return stEnd(win); sfx(win ? 'win' : 'lose'); if (win) gainSh(8); setTimeout(() => { brush($('endT'), INF ? '天亮了' : win ? stage ? '雨停了' : '過關' : '面具碎了', 26, innerWidth < 480 || innerHeight < 480 ? 1.34 : 2); $('endD').textContent = INF ? infEnd() : win ? STAGES[stage].n + '，擊敗' + STAGES[stage].boss : `${STAGES[stage].n}，` + (wave >= STAGES[stage].w.length ? '倒在' + STAGES[stage].boss + '面前' : `撐到第 ${wave} 波`); nextSt = win && stage < 1 ? stage + 1 : stage; $('again').textContent = INF ? '再睡一次' : win && stage < 1 ? '下一關：' + STAGES[stage + 1].n : wave >= (STAGES[stage].w || []).length && !win ? '再挑戰頭目' : '再打一次'; { const tot = stat.use.reduce((a, b) => a + b, 0) || 1, s = Math.round(stat.t / 60); $('endS').innerHTML = [['時間', `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`], ['最高連擊', stat.best], ['碎片', '+' + gGot]].map(([a, b]) => `<div><b>${b}</b>${a}</div>`).join(''); $('endM').innerHTML = EMO.map((e, i) => `<div style="--c:${e.c}"><span>${e.n}</span><i><u style="width:${Math.round(stat.use[i] / tot * 100)}%"></u></i><em>${Math.round(stat.use[i] / tot * 100)}%</em></div>`).join(''); } scEnd(win); treeTxt(); $('end').hidden = false; }, win ? 900 : 1300); }
let nextSt = 0;
function go(mode, st = 0, boss) { INF = null; $('boon').hidden = true; SC = newSc(); gR = gGot = 0; audio(); stLeave(); $('chap').hidden = true; $('tree').hidden = true; lcT = 0; useStage(mode === 'battle' ? st : 0); demo = null; onDemo(); releaseAll(); $('title').hidden = true; $('end').hidden = true; panel(false); document.body.classList.add('play'); scene = mode; p = null; setup(mode); if (mode === 'battle') { if (boss) wave = STAGES[st].w.length - 1; add({ k: 'wave', s: STAGES[st].n, life: 80 }); waveT = 90; } document.body.classList.toggle('train', mode === 'train'); if (mode === 'train') setFight(opt.fight); }
function panel(on, set) { paused = on; $('panel').hidden = !on; if (!on) $('pause').hidden = true; releaseAll(); if (on) { $('panel').classList.toggle('set', !!set); brush(document.querySelector('#panel h1'), set ? '設定' : '出招表', 22, 1.67); if (!set) sheet(p ? p.m : 0); } }
function sheet(m) {
  $('tabs').innerHTML = LIST.map((l, i) => !ownM(i) ? '' : `<button data-tab="${i}" class="${i === m ? 'on' : ''}" style="--c:${EMO[i].c}"><b data-n="${l.t}">${l.t}</b><small>${l.s}</small></button>`).join('');
  document.querySelectorAll('#tabs b').forEach(b => brush(b, b.dataset.n, 22, 1.34)); $('moves').innerHTML = `<p>${LIST[m].d}</p><dl>` + LIST[m].r.map(r => { const k = Object.keys(LOCK).find(q => locked(q) && r[1].includes(MV[q].n)); return `<div class="${k ? 'lk' : ''}"><dt>${r[0]}</dt><dd>${r[1]}${k ? `<em>技能樹「${SK[LOCK[k]].n}」學會後可用</em>` : ''}</dd></div>`; }).join('') + '</dl>';
  $('rls').innerHTML = Object.values(RELAY).filter(r => ownM(r.m)).map(r => `<div style="--c:${EMO[r.m].c}"><small>${r.on}，換成 <b style="color:${EMO[r.m].c}">${EMO[r.m].n}</b></small><strong>${r.n}</strong><span>${r.d}</span></div>`).join('');
  $('cxs').innerHTML = compList().filter(q => q.own).map(q => `<div style="--c:${EMO[q.m[0]].c}"><small>${q.m.map(i => `<b style="color:${EMO[i].c}">${EMO[i].n}</b>`).join('＋')}　${q.c}</small><strong>${q.n}</strong><span>${q.d}。增幅：${q.b}</span></div>`).join('');
  const XR = XT.map(([k, n, D]) => `<h3>最後一下是「${n}」</h3>` + D.map((d, m) => ownM(m) ? `<div style="--c:${EMO[m].c}"><small>換成 <b style="color:${EMO[m].c}">${EMO[m].n}</b></small><strong>${MV['x' + m + k].n}</strong><span>${locked('x' + m + k) ? `技能樹「${SK[LOCK['x' + m + k]].n}」學會後可用` : d}</span></div>` : '').join('')).join('');
  $('trs').innerHTML = XR + '<h3>最後一下是「原地」</h3>' + TRANS.filter(([id]) => ownM(+id[1]) && ownM(+id[2])).map(([id, d]) => { const a = +id[1], b = +id[2]; return `<div style="--c:${EMO[b].c}"><small><b style="color:${EMO[a].c}">${EMO[a].n}</b> → <b style="color:${EMO[b].c}">${EMO[b].n}</b></small><strong>${MV[id].n}</strong><span>${locked(id) ? `技能樹「${SK[LOCK[id]].n}」學會後可用` : d}</span></div>`; }).join('');
}
$('demos').innerHTML = DEMOS.map((d, i) => `<button data-demo="${i}"><strong>${d.n}</strong><span>${d.d}</span></button>`).join('');
const OPTS = [['easy', '輕鬆模式：受傷減半，頭目沒有霸體'], ['guide', '右側顯示接下來能出的招'], ['full', '手機直式也顯示完整招式'], ['quip', '連擊時跳出評語'], ['log', '顯示招式紀錄'], ['fight', '敵人會反擊（練習模式）'], ['slow', '半速播放'], ['box', '顯示判定框'], ['snd', '聲音（音樂和音效）']];
$('opts').innerHTML = OPTS.map(([k, n]) => `<label><input type="checkbox" id="o-${k}" ${opt[k] ? 'checked' : ''}>${n}</label>`).join('');
$('opts').insertAdjacentHTML('beforeend', [['mus', '音樂音量'], ['fx', '打擊與動作音量'], ['amb', '雨聲音量']].map(([k, n]) => `<label class="vol">${n}<input type="range" id="v-${k}" min="0" max="100" value="${Math.round(vol[k] * 100)}"></label>`).join(''));
$('opts').insertAdjacentHTML('beforeend', `<label class="vol">畫面震動<input type="range" id="v-shk" min="0" max="100" value="${Math.round(power.v * 100)}"></label>`); $('v-shk').oninput = e => { power.v = e.target.value / 100; try { localStorage.setItem('yuye-shk', power.v); } catch (_) {} };
for (const k of ['mus', 'fx', 'amb']) { $('v-' + k).oninput = e => { vol[k] = e.target.value / 100; audio(); setSnd(); }; $('v-' + k).onchange = () => { if (k === 'fx') sfx('hit', { h: true, m: p.m }); }; }
OPTS.forEach(([k]) => $('o-' + k).onchange = e => { opt[k] = e.target.checked; if (k === 'fight') setFight(opt.fight); if (k === 'log') document.body.classList.toggle('nolog', !opt.log); if (k === 'snd') { audio(); setSnd(); } if (k === 'full') try { localStorage.setItem('nr-full', opt.full ? 1 : 0); } catch (_) {} if (k === 'easy') try { localStorage.setItem('nr-easy', opt.easy ? 1 : 0); } catch (_) {} if (k === 'quip') try { localStorage.setItem('nr-quip', opt.quip ? 1 : 0); } catch (_) {} if (k === 'guide') try { localStorage.setItem('pe-guide', opt.guide ? 1 : 0); } catch (_) {} });
$('panel').onclick = e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.tab) sheet(+t.dataset.tab); if (t.dataset.demo) { audio(); startPv(DEMOS[+t.dataset.demo], 'panel'); } };
$('bTrain').onclick = () => go('train'); $('bFight').onclick = () => go('battle', 0); $('bFight2').onclick = () => go('battle', 1); $('pBoss1').onclick = () => go('battle', 0, 1); $('pBoss2').onclick = () => go('battle', 1, 1); $('again').onclick = () => ST.on ? stAgain() : INF ? goInf() : go('battle', nextSt, scene === 'over' && wave >= STAGES[stage].w.length); $('toTrain').onclick = () => go('train');
$('bDemo').onclick = () => { audio(); startPv(DEMOS[0], 'chap'); };
$('foeT').onclick = () => { audio(); if (demo) stopDemo(); setFight(!opt.fight); }; $('bTree').onclick = $('eTree').onclick = () => { audio(); openTree(); }; $('close').onclick = () => subClose();
$('bStory').onclick = () => goStory(ST.max); $('bChap').onclick = () => { audio(); openChap(); }; $('cClose').onclick = () => { $('chap').hidden = true; }; $('bCred').onclick = () => { audio(); $('cred').hidden = false; $('cred').scrollTop = 0; }; $('rClose').onclick = () => { $('cred').hidden = true; }; $('cAll').onclick = () => { ST.all = 1; openChap(); }; $('cList').onclick = e => { const t = e.target.closest('button'); if (t && !t.disabled) goStory(+t.dataset.ch); }; titleTxt();
$('stage').addEventListener('pointerdown', e => { if (demo && SNAP) { if (!e.target.closest('button')) endPv(); return; } if (stBusy() && !paused && !e.target.closest('button')) { audio(); stAdvance(); } }); $('pad').addEventListener('pointerdown', () => { if (stBusy() && !paused) stAdvance(); }); $('dskip').onclick = () => { if (ST.talk) closeTalk(); };

const user = k => { if (demo && SNAP) { endPv(); return; } if (demo) stopDemo(); audio(); if (stBusy()) { if (/[JXLM]/.test(k)) stAdvance(); return; } if (p && scene !== 'title' && !paused) press(k); };
addEventListener('keydown', e => {
  if (e.code === 'F1') { e.preventDefault(); document.body.classList.toggle('dbg'); return; } // 測試功能：平常藏起來，按 F1 開關
  if (e.code === 'Escape') { e.preventDefault(); if (!escBack()) pauseMenu(true); return; } if (!$('tree').hidden || !$('cred').hidden || !$('chap').hidden) return;
  if (demo && SNAP) { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); endPv(); } return; } if (stBusy() && e.code === 'Enter') { stAdvance(); return; }
  if (INF && INF.pick && !paused && /^(Digit|Numpad)[123]$/.test(e.code)) { e.preventDefault(); takeBoon(+e.code.slice(-1) - 1); return; }
  if (e.code === 'Tab' && !paused && scene !== 'title') { e.preventDefault(); pauseMenu(true); return; }
  const k = KEY[e.code]; if (!k || e.ctrlKey || e.metaKey) return; document.body.classList.remove('touch');
  if (scene === 'title') { if (k === 'J' && !paused && $('chap').hidden) goStory(ST.max); return; } if (paused) return; e.preventDefault(); if (!e.repeat) user(k);
});
addEventListener('keyup', e => { const k = KEY[e.code]; if (k && !demo) release(k); }); addEventListener('blur', releaseAll); document.addEventListener('visibilitychange', releaseAll);
/* 手機連點不要放大：iPhone 不理會 viewport 的禁止縮放，只能把預設動作擋掉 */
{ let last = 0; const NP = { passive: false, capture: true }, el = e => e.target.closest ? e.target : document.body;
  document.addEventListener('touchstart', e => { if (el(e).closest('#pad') || e.touches.length > 1) e.preventDefault(); }, NP);
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, NP);
  document.addEventListener('touchend', e => { const t = el(e), n = e.timeStamp, fast = n - last < 360; last = n; if (!fast || !e.cancelable || t.closest('#pad,input')) return; e.preventDefault(); const b = t.closest('button,a,[onclick],[data-n]') || t; if (b.click) b.click(); }, NP); // 第二下照樣算點擊，只是不放大
  for (const ev of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(ev, e => e.preventDefault(), NP); }
addEventListener('contextmenu', e => { if (!e.target.closest('#panel')) e.preventDefault(); });
if (matchMedia('(pointer:coarse)').matches) document.body.classList.add('touch');
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { document.body.classList.add('touch'); fit(); } });
document.querySelectorAll('[data-k]').forEach(b => { const k = b.dataset.k; b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (_) {} b.classList.add('dn'); user(k); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { b.classList.remove('dn'); if (!demo) release(k); }); });
{ // 變：按住再推搖桿，或直接在鈕上往四個方向滑
  const b = $('bM'); let ox = 0, oy = 0, on = false, last = null;
  b.addEventListener('pointerdown', e => { ox = e.clientX; oy = e.clientY; on = true; last = null; });
  b.addEventListener('pointermove', e => { if (!on || !p) return; const x = e.clientX - ox, y = e.clientY - oy; if (Math.hypot(x, y) < 20) return; const d = Math.abs(x) > Math.abs(y) ? (x > 0 ? 'r' : 'l') : y > 0 ? 'd' : 'u'; if (d !== last) { last = d; if (DIRM[d] !== p.m) askMask(d); cons[d] = false; ox = e.clientX; oy = e.clientY; } });
  for (const ev of ['pointerup', 'pointercancel']) b.addEventListener(ev, () => { on = false; });
}
{ // 搖桿：推到底就是跑
  const s = $('stick'), n = $('nub'); let id = null, ox, oy; const upd = (x, y) => { const d = Math.hypot(x, y); stk.on = d > 13; stk.x = x; stk.y = y; const q = Math.min(d, 52); n.style.transform = `translate(${d ? x / d * q : 0}px,${d ? y / d * q : 0}px)`; const a = Math.atan2(y, x), w = d > 13 && held.M ? { r: x > Math.abs(y), l: -x > Math.abs(y), d: y >= Math.abs(x), u: -y >= Math.abs(x) } : d > 13 ? { r: Math.cos(a) > .42, l: Math.cos(a) < -.42, d: Math.sin(a) > .42, u: Math.sin(a) < -.42 } : {}; for (const k of 'lrud') if (w[k]) press(k); else if (held[k]) release(k); if (p) { if (d > 46 && (w.l || w.r)) p.run = w.r ? 1 : -1; else if (d < 34) p.run = 0; } };
  s.addEventListener('pointerdown', e => { e.preventDefault(); if (demo && SNAP) { endPv(); return; } if (demo) stopDemo(); audio(); id = e.pointerId; try { s.setPointerCapture(id); } catch (_) {} const r = n.parentElement.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; upd(e.clientX - ox, e.clientY - oy); });
  s.addEventListener('pointermove', e => { if (e.pointerId === id) upd(e.clientX - ox, e.clientY - oy); }); for (const ev of ['pointerup', 'pointercancel']) s.addEventListener(ev, e => { if (e.pointerId === id) { id = null; upd(0, 0); } });
}

/* ───────── 主迴圈 ───────── */
function fit() { const r = $('stage').getBoundingClientRect(); if (!r.height) return; W = clamp(Math.round(VH * r.width / r.height), 220, 640); if (cv.width !== W || cv.height !== VH) { cv.width = W; cv.height = VH; } }
new ResizeObserver(fit).observe($('stage'));
let last = 0, acc = 0;
function step(n = 1) { for (let i = 0; i < n; i++) { tick(); if (slowT > 0) slowT--; } }
function frame(now) {
  requestAnimationFrame(frame); let dt = Math.min(50, now - last); last = now;
  if (!paused && !(INF && INF.pick)) { acc += dt * (slowT > 0 ? slowK() : 1) * (opt.slow ? .5 : 1); while (acc >= 16.6) { acc -= 16.6; if (scene === 'title' && T % 110 === 109) { p.mv = null; changeMask((p.m + 1) % 4, false); } step(); if (demo && SNAP && demo.done) { endPv(); acc = 0; } } }
  AL = paused ? 0 : clamp(acc / 16.6, 0, 1); smooth(render); hud(); if (scene !== 'title') { hud2(); quip(); } stUI(); drawHUD(); musTick();
}
/* 慢動作時位置也補間，不會一格一格跳 */
function smooth(fn) { if (!(slowT > 0) || paused) return fn(); const L = [p, ...foes, ...shots].filter(q => q.lx !== undefined && Math.abs(q.lx - q.x) < 40 && Math.abs(q.ly - q.y) < 40), K = L.map(q => [q.x, q.y]); L.forEach(q => { q.x = lerp(q.lx, q.x, AL); q.y = lerp(q.ly, q.y, AL); }); const D0 = fx.filter(f => f.k === 'dot'), DK = D0.map(f => [f.x, f.y]); D0.forEach(f => { f.x += f.vx * AL; f.y += f.vy * AL; }); fn(); L.forEach((q, i) => { [q.x, q.y] = K[i]; }); D0.forEach((f, i) => { [f.x, f.y] = DK[i]; }); }
try { const s = localStorage.getItem('yuye-shk'); power.v = s !== null ? clamp(+s || 0, 0, 1) : matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1; $('v-shk').value = power.v * 100; } catch (e) {}
maskMenu(); { let q = 1; try { q = clamp(+(localStorage.getItem('pe-mask2') ?? 1) || 0, 0, 4); } catch (e) {} useMasks(q); } setTimeout(oniFrames, 1800); buildCity(); p = newPlayer(); setup('title'); p.x = 560; p.z = 188; fit(); cam = p.x - W / 2; step(); render(); requestAnimationFrame(frame);
fitType(); buildUI(); buildFrames(); addEventListener('resize', () => { fitType(); brushAll(); });
if (document.fonts && document.fonts.load) Promise.all([document.fonts.load("12px 'Cubic'", 'Nightmare0123'), document.fonts.load("24px 'Brush'", 'NIGHTMARE夢魘快打'), document.fonts.load("16px 'Uni'", '雨安街')]).then(() => { txtCache.clear(); if (scene === 'title') { buildCity(); LAY.length = 0; useStage(0); } brushAll(); }).catch(() => brushAll()); else brushAll();
