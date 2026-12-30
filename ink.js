// ink.js：特效畫風。所有招式特效先畫在獨立圖層，外圍加粗墨線、內部硬邊平塗，再蓋回灰調街景上
let PC = cx; const layC = mkC(8, 8), layX = layC.getContext('2d'), sumC = mkC(8, 8), sumX = sumC.getContext('2d');
const INK_K = new Set(['arc', 'cut', 'tick', 'star', 'blast', 'pillar', 'fire', 'streak', 'hook', 'twist', 'bolt', 'bighand']);
const inked = f => INK_K.has(f.k) || (f.k === 'ring' && f.r < 60) || (f.k === 'dot' && f.s * (1 - f.t / f.life * .7) > 2.8);
/* 時間：特效有自己的流速，命中停頓時放慢但不停；AL 是兩次模擬之間的小數格，讓慢動作和高更新率螢幕也連續 */
let AL = 0; const FXR = { arc: .72, star: .8, cut: .62, tick: .75, glint: .8, blast: .7, fire: .75, rays: .7 }, fxRate = f => (FXR[f.k] || 1) * (p && p.stop > 0 && FXR[f.k] ? .72 : 1), ft = f => f.t + AL * fxRate(f);
/* 流體場：逐像素計算亮度，再分成五階色，用網點過渡。流動來自一張可循環的雜訊 */
const NT = (() => { const r = seeded(91), o = new Float32Array(65536), oct = [[16, .5], [32, .3], [64, .2]].map(([n, w]) => ({ n, w, g: Float32Array.from({ length: n * n }, () => r()) })), s = v => v * v * (3 - 2 * v); let lo = 1, hi = 0; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) { let v = 0; for (const { n, w, g } of oct) { const k = n / 256, fx0 = x * k, fy0 = y * k, a = fx0 | 0, b = fy0 | 0, u = s(fx0 - a), q = s(fy0 - b), a1 = (a + 1) % n, b1 = (b + 1) % n; v += w * lerp(lerp(g[b * n + a], g[b * n + a1], u), lerp(g[b1 * n + a], g[b1 * n + a1], u), q); } o[y * 256 + x] = v; if (v < lo) lo = v; if (v > hi) hi = v; } return o.map(v => (v - lo) / (hi - lo)); })();
const nz = (u, v) => NT[((v & 255) << 8) | (u & 255)], BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16), by4 = (x, y) => BY[(y >> 1 & 3) << 2 | (x + cam >> 1 & 3)];
const pal = (d, c, l) => [shade(d, -.12), d, c, l, '#ffffff'].map(u32), EP = [0, 1, 2, 3, 4].map(m => { const E = m === 4 ? { c: '#a9b4b6', d: '#39434a', l: '#eef3f0' } : EMO[m]; return pal(E.d, E.c, E.l); }), FIRE = ['#8a1c1c', '#d8402a', '#ff8a30', '#ffd468', '#fffbe0'].map(u32), SMOKE = ['#2a2d33', '#43484e', '#62696f', '#868e93', '#a9b0b3'].map(u32);
const tone = (k, x, y, P) => P[k <= 0 ? 0 : Math.min(4, Math.max(0, (k * 5 + (by4(x, y) - .5) * .42) | 0))];
let FB = null, fbI = null, fbC = mkC(8, 8), fbX = fbC.getContext('2d'), dx0, dy0, dx1, dy1;
function field(a, b, c, d, fn) { a = Math.max(0, Math.floor(a)); b = Math.max(0, Math.floor(b)); c = Math.min(W - 1, Math.ceil(c)); d = Math.min(VH - 1, Math.ceil(d)); if (c < a || d < b) return; dx0 = Math.max(0, Math.min(dx0, a - 1)); dy0 = Math.max(0, Math.min(dy0, b - 1)); dx1 = Math.min(W - 1, Math.max(dx1, c + 2)); dy1 = Math.min(VH - 1, Math.max(dy1, d + 2)); a -= (a + cam) & 1; if (a < 0) a += 2; b &= ~1; for (let y = b; y <= d; y += 2) for (let x = a, i = y * W + a; x <= c; x += 2, i += 2) { const q = fn(x, y); if (!q) continue; const e = x + 1 < W, h = y + 1 < VH; FB[i] = q; if (e) FB[i + 1] = q; if (h) { FB[i + W] = q; if (e) FB[i + W + 1] = q; } } }
function inkLayer(list, draw, col = '#0c0911') {
  if (!list.length) return; if (layC.width !== W || !FB) { for (const c of [layC, sumC, fbC]) { c.width = W; c.height = VH; } fbI = fbX.createImageData(W, VH); FB = new Uint32Array(fbI.data.buffer); } layX.clearRect(0, 0, W, VH); layX.imageSmoothingEnabled = false; dx0 = W; dy0 = VH; dx1 = dy1 = -1; PC = layX; for (const q of list) draw(q); PC = cx;
  if (dx1 >= 0) { const w = dx1 - dx0 + 1, h = dy1 - dy0 + 1; fbX.putImageData(fbI, 0, 0, dx0, dy0, w, h); layX.drawImage(fbC, dx0, dy0, w, h, dx0, dy0, w, h); for (let y = dy0; y <= dy1; y++) FB.fill(0, y * W + dx0, y * W + dx1 + 1); }
  sumX.globalCompositeOperation = 'copy'; sumX.drawImage(layC, 0, 0); sumX.globalCompositeOperation = 'source-in'; sumX.fillStyle = col; sumX.fillRect(0, 0, W, VH);
  for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, -1], [-1, 1], [1, 1], [0, 2], [1, 2]]) cx.drawImage(sumC, a, b); cx.drawImage(layC, 0, 0);
}
const hsh = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
function iPoly(v, c) { let a = 1e9, b = -1e9; for (const q of v) { a = Math.min(a, q[1]); b = Math.max(b, q[1]); } for (let y = Math.round(a); y <= b; y++) { const X = []; for (let i = 0; i < v.length; i++) { const p0 = v[i], p1 = v[(i + 1) % v.length]; if ((p0[1] <= y) !== (p1[1] <= y)) X.push(p0[0] + (y - p0[1]) / (p1[1] - p0[1]) * (p1[0] - p0[0])); } X.sort((m, n) => m - n); for (let i = 0; i + 1 < X.length; i += 2) pr(X[i], y, X[i + 1] - X[i] + 1, 1, c); } }
function iDisc(x, y, r, c, sq = 1) { const R = r * sq; for (let q = -Math.floor(R); q <= R; q++) { const w = Math.sqrt(Math.max(0, 1 - (q / (R + .01)) ** 2)) * r; pr(x - w, y + q, w * 2, 1, c); } }
const spikes = (X, Y, R, n, a, k, sd) => Array.from({ length: n * 2 }, (_, i) => { const g = a + i * Math.PI / n, r = i % 2 ? R * k : R * (.72 + hsh(sd + i) * .5); return [X + Math.cos(g) * r, Y + Math.sin(g) * r * .86]; });
/* 火舌：由外到內三層，尖端會甩 */
function tongue(x, y, a, L, w, cols, ph) { cols.forEach((c, k) => { const l = L * (1 - k * .24), ww = w * (1 - k * .28), A = [], B = []; for (let i = 0; i <= 7; i++) { const u = i / 7, q = ww * Math.sin(Math.min(1, u * 1.25 + .22) * Math.PI) * (1 - u * .35), bend = Math.sin(u * 3.2 + ph) * L * .13 * u, cxx = x + Math.cos(a) * l * u - Math.sin(a) * bend, cy = y + Math.sin(a) * l * u + Math.cos(a) * bend; A.push([cxx - Math.sin(a) * q, cy + Math.cos(a) * q]); B.unshift([cxx + Math.sin(a) * q, cy - Math.cos(a) * q]); } iPoly([...A, ...B], c); }); }
const eo = (v, n = 3) => 1 - (1 - clamp(v, 0, 1)) ** n;
/* 由下往上（或由左往右）沖的水柱、火柱 */
function columnF(x, z, t, r, h, m) {
  const X = SX(x), P = m === 1 ? FIRE : EP[m], H = h * .8 * eo(t * 3.2), fade = t > .6 ? (t - .6) / .4 : 0, w = r * .8 * eo(t * 4) * (1 - fade * .55), tm = (T + AL) * 7, sd = Math.floor(x * 7); if (w < 1) return;
  field(X - w * 1.7, z - H - 10, X + w * 1.7, z + 4, (px0, y) => { const q = (z - y) / H, dx = px0 - X, n = nz(dx * 3 + sd, y * 1.8 + tm), n2 = nz(dx * 4.5 + sd * 3, y * 2.4 + tm * 1.5); if (q > .72 + n * .42 || (fade && n2 < fade * 1.05)) return 0; const ww = w * (m === 2 ? .62 + q * .45 : 1.12 - q * .5) * (.7 + n * .62), v = Math.abs(dx + Math.sin(y * .11 + tm * .05) * 2.4) / ww; if (v > 1 || (q < 0 && v > .8)) return 0; return tone(1.08 - v * .95 - q * .22 + (n2 - .5) * .42 - fade * .4, px0, y, P); });
}
const INK_FX = {
  arc(f) { // 刀光：像潑出去的水，鋒面在外、內緣翻浪、尾端撕開
    const [, r0, a0, a1, w0, ox, oy, ry] = f.q, P = EP[f.m] || EP[4], t = Math.min(1, ft(f) / f.life), hd = eo(t * 1.75 + .14), tl = clamp((t - .14) / .86, 0, 1) ** 1.4; if (hd <= tl) return; const own = f.m !== 4 && !f.fixd && p.mv, mx = own ? p.x : f.x, my = own ? p.y : f.y, r = r0 * (f.big ? 1.15 : .96), w = w0 * 1.12 * (1 - t * .3) * (f.big ? 1.3 : 1), KY = Math.max(.14, ry * .82), X = SX(mx) + ox * f.dir, Y = f.z - (my + oy) * YS, sg = a1 > a0 ? 1 : -1, A = Math.abs(a1 - a0), fl = (T + AL) * 5, sd = Math.floor(r0 * 13), R = r + 5;
    field(X - R, Y - R * KY - 1, X + R, Y + R * KY + 1, (x, y) => { const sx = (x - X) * f.dir, sy = (y - Y) / KY, rr = Math.sqrt(sx * sx + sy * sy); if (rr > r + 4 || rr < r - w - 1) return 0; const dl = (((Math.atan2(sx, sy) / D2R - a0) * sg) % 360 + 360) % 360; let s = dl / A; if (A > 360 && s + 360 / A <= hd) s += 360 / A; if (s > hd || s < tl) return 0; const u = (s - tl) / (hd - tl), n = nz(s * A * 1.1 - fl, rr * 6 + sd), th = w * Math.pow(u, .5) * (u > .92 ? Math.sqrt((1 - u) / .08) : 1), v = (r - rr + (n - .5) * 5 * (1 - u)) / th; if (v < 0 || v > .5 + n * .62) return 0; if (n > .3 + u * 1.3 + (1 - t) * .28) return 0; return tone(1.1 - v * 1.15 - (1 - u) * .3 - t * .16 + (n - .5) * .4, x, y, P); });
  },
  star(f) { // 命中：從落點往受力方向潑開，中間先白、再被撐開成環
    const t = Math.min(1, ft(f) / f.life), P = EP[f.m] || EP[4], X = SX(f.x), Y = SY(f), R = f.r * 1.5, sd = Math.floor(f.a * 40), g = eo(t * 1.6 + .3), hole = clamp((t - .2) / .8, 0, 1) ** .85, D = f.dir || 1, tm = ft(f) * 6;
    field(X - R * 1.5, Y - R * 1.3, X + R * 1.5, Y + R * 1.3, (x, y) => { const dx = (x - X) * D, dy = (y - Y) * 1.12, rr = Math.sqrt(dx * dx + dy * dy); if (rr > R * 1.5) return 0; const a = Math.atan2(dy, dx), a8 = (a / TAU + 1) * 256, n1 = nz(a8 * 2, sd + t * 14), c = Math.cos(a), rad = R * g * (.3 + n1 * n1 * 1.15) * (.6 + (c > 0 ? c * c * .62 : 0)), v = rr / rad; if (v > 1) return 0; const n2 = nz(a8 * 3, rr * 5 - tm); if (v < hole * (.72 + n2 * .5)) return 0; if (t > .42 && n2 < (t - .42) * 1.9) return 0; return tone(1.22 - v * .85 - t * .62 + (n2 - .5) * .35, x, y, P); });
  },
  glint(f) { // 落點記號：打在哪裡就亮在哪裡
    const t = Math.min(1, ft(f) / f.life), X = SX(f.x), Y = SY(f), s = t < .08 ? .8 + t * 5.6 : (1 - (t - .08) / .92) ** 1.7 * 1.25, L = f.r * s, w = Math.max(1, L * .2), l = EMO[f.m] ? EMO[f.m].l : '#ffffff'; if (L < 2) return; const st = (Lx, Ly, c) => iPoly([[X - Lx, Y], [X - w * .5, Y - w * .5], [X, Y - Ly], [X + w * .5, Y - w * .5], [X + Lx, Y], [X + w * .5, Y + w * .5], [X, Y + Ly], [X - w * .5, Y + w * .5]], c); st(L * 1.25, L * .86, l); st(L * .95, L * .62, '#ffffff'); iDisc(X, Y, L * .2 + .6, '#ffffff');
  },
  tick(f) { INK_FX.star({ ...f, r: 9, a: f.a + 2, life: f.life }); },
  cut(f) { const t = Math.min(1, ft(f) / f.life), E = EMO[f.m] || EMO[0], X = SX(f.x), Y = SY(f), L = f.len * .85, s = Math.sin(f.a), k = Math.cos(f.a), a = lerp(-L, L, clamp((t - .3) / .7, 0, 1) ** 1.6), b = lerp(-L, L, eo(t * 2.6)); if (b - a < 2) return; const W0 = f.w * .62 * (1 - t * .5); for (const [q, c] of [[1, E.c], [.55, '#ffffff']]) { const A = [], B = []; for (let i = 0; i <= 8; i++) { const u = i / 8, d = lerp(a, b, u), w = Math.sin(Math.pow(u, .8) * Math.PI) * W0 * q; A.push([X + k * d - s * w, Y + s * d + k * w]); B.unshift([X + k * d + s * w, Y + s * d - k * w]); } iPoly([...A, ...B], c); } },
  blast(f) { const t = Math.min(1, ft(f) / f.life), X = SX(f.x), Y = SY(f), L = f.r * 1.2 * eo(t * 2 + .2), tm = ft(f) * 17, D = f.dir; field(X - (D < 0 ? L * 1.2 : 8), Y - f.r * .8, X + (D > 0 ? L * 1.2 : 8), Y + f.r * .8, (x, y) => { const dx = (x - X) * D, dy = y - Y, u = dx / L; if (u < -.12 || u > 1.15) return 0; const n = nz(dx * 1.4 - tm, dy * 2.4 + 40), n2 = nz(dx * 2.2 - tm * 1.5, dy * 4), wv = f.r * (.16 + Math.max(0, u) * .5) * (.75 + n * .6), v = Math.abs(dy) / wv, k = 1.2 - v * v * .7 - Math.max(0, u) * .55 + (n2 - .5) * .7 - t * .95; return k > .06 && v < 1 && u < .75 + n * .4 ? tone(k, x, y, FIRE) : 0; }); },
  fire(f) { const t = Math.min(1, ft(f) / f.life), X = SX(f.x), Y = SY(f) - t * 20, R = f.r * (.35 + eo(t * 2.4) * .85), tm = ft(f) * 5, sd = Math.floor(f.x); field(X - R * 1.3, Y - R * 1.4, X + R * 1.3, Y + R, (x, y) => { const dx = x - X, dy = y - Y, n = nz(dx * 1.5 + sd, dy * 1.5 + tm), n2 = nz(dx * 2.6 + sd, dy * 2.6 + tm * 1.7), d = Math.sqrt(dx * dx + dy * dy * (dy > 0 ? 2 : .85)) / (R * (.62 + n * .62)); if (d > 1 || n2 < (t - .45) * 1.9) return 0; const k = 1.35 - d * .7 + (n2 - .5) * .55 - t * 1.5; return k > .12 ? tone(k, x, y, FIRE) : tone(.9 - d * .6 + (n2 - .5) * .5 - t * .3, x, y, SMOKE); }); },
  bighand(f) { // 大手：破地、張開、抓緊、沉回去
    const F0 = oniFrames(), t = ft(f), N = F0.length - 1, X = Math.round(SX(f.x)), up = t < 10 ? eo(t / 10, 3) + Math.sin(t / 10 * Math.PI) * .05 : t > 34 ? 1 - ((t - 34) / 12) ** 2 : 1, cl = t < 11 ? .06 * Math.sin(t * .6) : t < 19 ? eo((t - 11) / 8, 2.4) : t < 33 ? 1 - Math.abs(Math.sin((t - 19) * .55)) * .07 : 1 - eo((t - 33) / 13) * .45, c = F0[clamp(Math.round(cl * N), 0, N)], h = Math.round(c.height * clamp(up, 0, 1)), sh = t > 18 && t < 27 ? Math.sin(t * 2.4) * (27 - t) * .3 : 0, Z = Math.round(f.z);
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * .3, x = X + (i - 3) * 11; tongue(x, Z + 2, a, (20 + hsh(i) * 20) * Math.min(1, up * 1.2) * (.8 + Math.sin((T + AL) * .32 + i * 2) * .22), 6, ['#7a1018', '#ee4a2c', '#ffc060'], (T + AL) * .26 + i); }
    if (t > 16 && t < 25) { const g = 46 + (t - 16) * 5; iPoly(spikes(X, Z - 86, g, 13, .3, .62 + (t - 16) * .025, 5), '#ee4a2c'); iPoly(spikes(X, Z - 86, g * .84, 13, .3, .64 + (t - 16) * .025, 5), t < 20 ? '#fff6d8' : '#ffc060'); }
    if (h > 2) PC.drawImage(c, 0, 0, c.width, h, Math.round(X - (c.width >> 1) + sh), Z - h + 3, c.width, h);
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, r = 25 + hsh(i) * 7, s = 4 + hsh(i + 9) * 5; if (Math.sin(a) < -.2) continue; const x = X + Math.cos(a) * r, y = Z + Math.sin(a) * 7; iPoly([[x - s, y + 2], [x - s * .4, y - s * up], [x + s * .5, y - s * .7 * up], [x + s, y + 2]], '#3a3438'); iPoly([[x - s * .4, y - s * up], [x + s * .5, y - s * .7 * up], [x, y]], '#6d6468'); }
  },
};
/* 大手：骨節、筋肉、護腕，用角色骨架同一套塊面畫法 */
let oniC = null;
function oniFrames() {
  if (oniC) return oniC; const RED = ramp('#4a1a20', '#8b3438', '#b64a42', '#d6806c'), DK = ramp('#3a161c', '#5c2228', '#8b3438', '#b05a50'), lin = (a, b, c, w) => lineP(a[0], a[1], b[0], b[1], u32(c), w || 1), bl = (x0, y0, r0, x1, y1, r1, rp, ring) => segs([[x0, y0, r0, x1, y1, r1]], rp, ring);
  const claw = () => {};
  oniC = Array.from({ length: 15 }, (_, i) => i / 14).map(c => {
    px.fill(0); bx0 = BW; by0 = BH; bx1 = by1 = 0; const R2 = a => a * D2R, fin = (bx, by, sd, l, r0, back) => { const a = [sd * (1.1 + c * 1.1), sd * (1.0 - c * 1.3), lerp(sd, Math.sign(sd) * -152, c)], ls = [l * 1.05, l * (.9 - c * .1), l * (.72 - c * .06)]; let P0 = [bx, by]; const S0 = []; const pts = [P0]; for (let k = 0; k < 3; k++) { const g = R2(a[k]), P1 = [P0[0] + Math.sin(g) * ls[k], P0[1] - Math.cos(g) * ls[k]]; S0.push([P0[0], P0[1], r0 - k * .9, P1[0], P1[1], r0 - (k + 1) * .9]); P0 = P1; pts.push(P0); } segs(S0, back ? DK : RED); for (let k = 1; k < 3; k++) { bl(pts[k][0], pts[k][1], r0 - k * .7, pts[k][0] + .5, pts[k][1] - 1, r0 - k * .9, back ? DK : RED, false); lin([pts[k][0] - 3, pts[k][1] + 2], [pts[k][0] + 3, pts[k][1] + 3], '#5e0f20'); } claw(P0[0], P0[1], R2(a[2]) - Math.PI / 2, 17, 4.6); };
    // 前臂
    segs([[110, 176, 17, 109, 146, 15], [109, 146, 15, 108, 124, 11.5]], RED); bl(100, 164, 8, 102, 140, 6, RED); bl(119, 170, 7, 116, 146, 5, DK); for (const [a, b] of [[[104, 170], [107, 132]], [[112, 172], [110, 134]], [[96, 158], [103, 134]]]) lin(a, b, '#7c1424'); for (const q of [[[114, 160], [120, 152]], [[120, 152], [117, 144]], [[99, 150], [94, 143]]]) lin(q[0], q[1], '#ffb060');
    for (let y = -4; y <= 4; y++) for (let x = -17; x <= 17; x++) dot(108 + x, 130 + y + (x * x) / 90, u32(Math.abs(y) === 4 ? '#4a1a20' : y < -1 ? '#f0e6d2' : '#d8ccb2')); // 護腕鑲邊
    fin(90, 82, -27, 21, 8, false); fin(127, 82, 27, 20, 7.6, false); fin(102, 75, -9, 25, 8.4, false); fin(116, 75, 9, 24.5, 8.2, false);
    segs([[108, 112, 16, 108, 92, 20], [108, 92, 20, 108, 86, 19]], RED); bl(94, 106, 9, 92, 92, 7, RED, false); bl(122, 104, 8, 123, 92, 7, DK, false); for (const [a, b] of [[[95, 84], [98, 92]], [[108, 80], [108, 86]], [[121, 84], [118, 92]], [[96, 112], [104, 118]]]) lin(a, b, '#7c1424');
    { const q = [[90, 106], [lerp(70, 80, c), lerp(98, 92, c)], [lerp(60, 90, c), lerp(80, 78, c)]]; segs([[q[0][0], q[0][1], 9, q[1][0], q[1][1], 7.4], [q[1][0], q[1][1], 7.4, q[2][0], q[2][1], 5.8]], RED); claw(q[2][0], q[2][1], lerp(-2.0, -.2, c), 15, 4.4); } // 拇指
    for (const [a, b] of [[[98, 96], [106, 103]], [[106, 103], [112, 103]], [[112, 103], [120, 96]]]) lin(a, b, '#f0e6d2', 2);
    rigX.putImageData(img, 0, 0); const o = mkC(120, 176), g = o.getContext('2d'); g.drawImage(rigC, 48, 0, 120, 176, 0, 0, 120, 176); return o;
  }); return oniC;
}

/* 覆寫直線型投射物：水炮一路往前沖 */
const INK_SH = {
  beam(s) { const X0 = SX(p.x + s.dir * 38), Y = SY(s), t = s.t + AL, g = Math.min(1, t / 4, (s.life - t) / 7), L = 214 * eo(t / 7), P = EP[2], tm = (T + AL) * 13; field(s.dir > 0 ? X0 : X0 - L - 10, Y - 26, s.dir > 0 ? X0 + L + 10 : X0, Y + 26, (x, y) => { const dx = (x - X0) * s.dir, dy = y - Y, n = nz(dx * 1.4 - tm, dy * 3 + 90), n2 = nz(dx * 2 - tm * 1.5, dy * 6), end = clamp((L - dx) / 14, 0, 1), w = (7 + Math.sin(dx * .09 - tm * .05) * 1.6 + n * 7) * g * Math.min(1, .35 + dx / 34) * (.55 + end * .45) + (dx > L - 16 ? 7 * n2 : 0), v = Math.abs(dy) / w; return v > 1 || dx > L + n * 8 ? 0 : tone(1.12 - v * .95 + (n2 - .5) * .4, x, y, P); }); },
  pillar(s) { if (!s.delay) columnF(s.x, s.z, clamp((s.t + AL) / 22, 0, 1), s.r, 92, 1); }, geyser(s) { if (!s.delay) columnF(s.x, s.z, clamp((s.t + AL) / 24, 0, 1), s.r, 84, 2); },
};

/* 手上的流體：記住手走過的路，沿路拖出火、風、金光或淚 */
function updHands() {
  const on = p.J && ((p.mv && p.mv.id !== 'sw') || p.chg), d = p.vd || p.dir; if (!p.hT || p.hM !== p.m) { p.hT = [[], []]; p.hM = p.m; } if (p.stop > 0) return;
  ['haF', 'haB'].forEach((k, i) => { const h = p.hT[i]; if (on && (i === 0 || p.m !== 2)) { h.unshift([p.x + p.J[k][0] * d, p.z - p.y * YS - p.J[k][1]]); if (h.length > 8) h.pop(); } else { h.pop(); h.pop(); } });
}
function handFlow() {
  const m = p.m, P = m === 1 ? FIRE : EP[m], R0 = [3.2, 5.6 + (p.chg ? chgLv() * 1.8 : 0), 4, 2.6][m], tm = (T + AL) * [6, 8, 5, 11][m];
  for (const h of p.hT) { if (h.length < 2) continue; let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const Q = h.map(([x, y]) => { const X = SX(x); a = Math.min(a, X); c = Math.max(c, X); b = Math.min(b, y); d = Math.max(d, y); return [X, y]; }), n0 = Q.length - 1;
    field(a - R0 - 4, b - R0 * 2.4, c + R0 + 4, d + R0 * 1.8, (x, y) => { let v = 9; for (let i = 0; i < n0; i++) { const A = Q[i], B = Q[i + 1], ex = B[0] - A[0], ey = B[1] - A[1], l = ex * ex + ey * ey || 1, u = clamp(((x - A[0]) * ex + (y - A[1]) * ey) / l, 0, 1), px1 = x - A[0] - ex * u, py1 = y - A[1] - ey * u, yy = m === 1 ? (py1 < 0 ? py1 * .5 : py1 * 1.2) : m === 2 ? (py1 > 0 ? py1 * .6 : py1 * 1.2) : py1, r = R0 * (1 - (i + u) / (n0 + 1) * .85), q = Math.sqrt(px1 * px1 + yy * yy) / r; if (q < v) v = q; } if (v > 1.25) return 0; const n = m === 3 ? nz(x * 1.2 - tm, y * 7 + cam) : nz((x + cam) * 2.4, y * 2.2 + (m === 2 ? -tm : tm)), k = 1 - v * .95 + (n - .5) * (m === 3 ? 1.3 : .95); return k > .12 ? tone(k * .95, x, y, P) : 0; }); }
}
