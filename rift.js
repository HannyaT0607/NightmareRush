// rift.js：最後一戰的場地崩毀。診所裂開、碎掉，露出後面燒著情緒顏色的火的地方
/* RF.m：現在的世界，-1 是原本的診所，0 是裂開的診所（喜），1 街道（怒）、2 學校（哀）、3 家（樂）的殘骸倒掛在天上
   t：轉場計時，-1 表示沒有在轉場。back：打完以後把碎片拼回去 */
const RF = { m: -1, n: -1, t: -1, back: 0, fl: 0, sh: null, ox: 0, o0: 800, pil: [], em: [], cl: [] }, RT = { crack: 46, end: 138, back: 96 };
/* 4：最後一條血，四種火一起燒，碎片來自每一個地方 */
const EM4 = { c: '#cfc4a8', l: '#fff6dc', d: '#5c5446' }, rfE = m => EMO[m] || EM4;
const RSRC = [4, 0, 1, 3], RW = {}, RSKY = [['#1d1a18', '#4b4030'], ['#160f12', '#54302b'], ['#12111b', '#3d3856'], ['#0e1718', '#2c4c49'], ['#121114', '#48423f']];
const rfTone = m => m === 1 ? FIRE : EP[m];
function rfSet(m) { Object.assign(RF, { m, n: m, t: -1, back: 0, fl: m < 0 ? 0 : 1, sh: null, pil: [], em: [], cl: [] }); }
function rfPrep() { const s = stage; for (const i of [0, 1, 3]) if (!LAY[i]) useStage(i); if (stage !== s) useStage(s); for (const m of [1, 2, 3, 4]) rfWorld(m); }
function rfGo(m, x) { RF.n = m; RF.t = 0; RF.back = 0; RF.sh = null; RF.cl = []; RF.ox = x; if (!m) RF.o0 = x; sfx('creak'); sfx('glass', 0, x); kick(4, .1, rfE(m).c); }
function rfEnd(x) { if (RF.m < 0) return; RF.n = -1; RF.t = 0; RF.back = 1; RF.sh = null; RF.ox = x; RF.pil = []; RF.cl = []; sfx('perfect'); }
function rfTick() {
  if (RF.m < 0 && RF.t < 0) return; const goal = RF.back ? 0 : RF.t >= 0 ? (RF.t < RT.crack ? (RF.m < 0 ? 0 : .5) : RF.t < RT.crack + 34 ? (RF.n ? 2.3 : 1.5) : 1) : RF.m === 4 ? .74 : RF.m ? .62 : 1; RF.fl += (goal - RF.fl) * (goal > 2 ? .16 : .05);
  if (RF.t >= 0) { const t = ++RF.t, x = RF.ox;
    if (RF.back) { if (t === 60) sfx('learn'); if (t >= RT.back) { rfSet(-1); return; } }
    else { if (t === 16 || t === 31) { sfx('glass', 0, x); sfx('creak'); kick(3 + t / 10, .06, rfE(RF.n).c); }
      if (t === RT.crack) { sfx('explode', 0, x); sfx('quake', 0, x); sfx('glass'); sfx('charge', 3); quake(true); kick(12, .42, rfE(RF.n).c); RF.m = RF.n; for (let i = 0; i < 4; i++) ring(x, 0, 212, RF.n > 3 ? EMO[i].c : i % 2 ? '#ffffff' : EMO[RF.n].c, 80 + i * 60, 22 + i * 7); }
      if (t === RT.crack + 14) sfx('crash'); if (t === RT.crack + 30) sfx('aura', RF.n & 3); if (t >= RT.end) { RF.t = -1; RF.sh = null; } } }
  if (T % 3 === 0 && RF.m >= 0 && RF.fl > .2 && RF.em.length < 14) RF.em.push({ x: cam + rnd(W), y: rnd(150, 276), v: rnd(.4, 1.3), s: rnd(TAU), t: 0, l: rnd(60, 130), m: RF.m > 3 ? rnd(4) | 0 : RF.m });
  for (const q of RF.em) { q.t++; q.y -= q.v; q.x += Math.sin(q.t * .06 + q.s) * .5; } RF.em = RF.em.filter(q => q.t < q.l); for (const q of RF.pil) q.t++; RF.pil = RF.pil.filter(q => q.t < 34); rfClones();
}
/* 一個世界的零件，只做一次：倒掛的建築塊、斷牆、裂開的地板 */
function rfWorld(m) {
  if (RW[m]) return RW[m]; const r = seeded(310 + m * 17), ALL = m > 3, LL = () => LAY[RSRC[ALL ? r() * 4 | 0 : m]], EX = x => ALL ? EMO[(x / 118 | 0) & 3] : EMO[m], C4 = LAY[4], [sk, hz] = RSKY[m], mul = (g, w, h, c, a) => { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
  const chunk = (src, x, w, y0, h, flip, dk) => { const c = mkC(w, h), g = c.getContext('2d'), J = [[], [], [], []]; g.imageSmoothingEnabled = false; const nT = 5, nS = 4; // 不規則的斷口
    const pts = [], ED = ALL ? EMO[r() * 4 | 0].d : EMO[m].d; for (let i = 0; i <= nT; i++) pts.push([w * i / nT, flip ? r() * 5 : r() * h * .3]); for (let i = 1; i < nS; i++) pts.push([w - r() * w * .16, h * i / nS]); for (let i = nT; i >= 0; i--) pts.push([w * i / nT, flip ? h - r() * h * .42 : h - (i % nT ? 0 : 0)]); for (let i = nS - 1; i > 0; i--) pts.push([r() * w * .16, h * i / nS]);
    g.beginPath(); pts.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](Math.round(q[0]), Math.round(q[1]))); g.closePath(); g.save(); g.clip(); g.fillStyle = fog(sk, hz, .7); g.fillRect(0, 0, w, h); if (flip) { g.translate(0, h); g.scale(1, -1); } g.drawImage(src, x, y0, w, h, 0, 0, w, h); g.restore(); mul(g, w, h, fog(sk, hz, .35), dk + (ALL ? .24 : 0));
    for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; if (flip ? a[1] < h * .5 : a[1] > h * .8) continue; const n = Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])); for (let q = 0; q < n; q++) { g.fillStyle = ED; g.fillRect(Math.round(lerp(a[0], b[0], q / n)), Math.round(lerp(a[1], b[1], q / n)) - (flip ? 1 : 0), 1, 2); } } return c; };
  const hang = [], wall = []; for (let x = 0; x < 1180;) { const w = Math.round(70 + r() * 80), h = Math.round(66 + r() * 40); hang.push({ x, y: -6 - r() * 12, c: chunk(LL().bgNear, Math.round(r() * (WORLD - w)), w, 146 - h, h, true, .2), a: r() * TAU, v: .012 + r() * .012 }); x += w + 6 + r() * 34; }
  for (let x = -20; x < WORLD;) { const w = Math.round(46 + r() * 90), h = Math.round(22 + r() * 42); wall.push({ x, c: chunk(C4.bgNear, clamp(Math.round(x), 0, WORLD - w), w, 150 - h, h, false, .34), h }); x += w + r() * 70; }
  const bits = Array.from({ length: 15 }, () => { const w = 8 + r() * 22 | 0, h = 6 + r() * 16 | 0; return { x: r() * 1100, y: 34 + r() * 78, c: chunk(r() < .5 ? C4.bgNear : LL().bgNear, r() * 1500 | 0, w, 30 + r() * 70 | 0, h, false, .34), a: r() * TAU, v: .01 + r() * .016, s: (r() - .5) * .006 }; });
  const fl = mkC(WORLD, VH - HORIZON), fg = fl.getContext('2d'), gl = mkC(WORLD, VH - HORIZON), gg = gl.getContext('2d'); fg.drawImage(C4.bgFloor, 0, 0); mul(fg, WORLD, 200, fog(sk, hz, .3), .66);
  const vein = (x, y, a, n, w) => { for (let i = 0; i < n; i++) { const b = a + (r() - .5) * 1.3, s = 8 + r() * 16, nx = x + Math.cos(b) * s, ny = y + Math.sin(b) * s * .42, ww = Math.max(1, Math.round(w * (1 - i / n * .75))), N = Math.ceil(s); for (let q = 0; q <= N; q++) { const X = Math.round(lerp(x, nx, q / N)), Y = Math.round(lerp(y, ny, q / N)); fg.fillStyle = '#08070a'; fg.fillRect(X - ww, Y - 1, ww * 2 + 1, ww > 1 ? 3 : 2); gg.fillStyle = i / n < .5 ? EX(X).l : EX(X).c; gg.fillRect(X - (ww >> 1), Y, ww, 1); } x = nx; y = ny; if (w > 1 && r() < .34) vein(x, y, a + (r() < .5 ? -1 : 1) * (.7 + r() * .8), 2 + r() * 4 | 0, w - 1); } };
  for (let i = 0; i < 17; i++) vein(i * 98 + r() * 60, 8 + r() * 92, r() * .9 - .45 + (i % 2 ? Math.PI : 0), 6 + r() * 6 | 0, 3);
  const cl = mkC(256, 76), cg = cl.getContext('2d'); for (let y = 0; y < 76; y++) for (let x = 0; x < 256; x++) { const n = nz(x + m * 60, y * 2.6) * .7 + nz(x * 3, y * 5 + 40) * .3, k = clamp((y / 76) * .85 + (n - .5) * .75, 0, 1), s = Math.min(5, k * 6 + (BY[(y & 3) << 2 | x & 3] - .5) * .7 | 0) / 5; cg.fillStyle = fog(sk, hz, clamp(s, 0, 1)); cg.fillRect(x, y, 1, 1); }
  return RW[m] = { hang, wall, bits, fl, gl, cl };
}
let rB = null, rI = null; const rC = mkC(8, 8), rX = rC.getContext('2d');
/* 一整排火。base 底線、H 高度、per 視差、d 密度 */
function rfFire(x0, x1, base, H, m, par, sp, seed, shape) {
  x0 = Math.max(0, Math.floor(x0)); x1 = Math.min(W, Math.ceil(x1)); const y0 = Math.max(0, Math.floor(base - H * 1.25)) & ~1, y1 = Math.min(VH, base); if (x1 - x0 < 2 || y1 - y0 < 2 || H < 2) return; if (rC.width !== W || !rB) { rC.width = W; rC.height = VH; rI = rX.createImageData(W, VH); rB = new Uint32Array(rI.data.buffer); }
  const P4 = m > 3 ? [0, 1, 2, 3].map(rfTone) : null, P1 = P4 ? null : rfTone(m), bw = shape ? 15 : 118, tm = (T + AL) * sp, off = Math.round(cam * par), s0 = (x0 + off) & 1; for (let x = x0 - s0; x < x1; x += 2) { const u = x + off, sv = shape ? shape(x) : 1, cut = shape ? base - (1 - sv) * 13 : y1, h = H * (.3 + nz(u * 1.1 + seed, tm * .35) * .62 + nz(u * 3.1 + seed * 2, tm * .8) * .32) * sv; if (h < 2) continue; const P = P1 || P4[(u / bw + nz(u * .5 + 9, tm * .06) * 1.1 + (shape ? tm * .02 : tm * .0015) | 0) & 3]; for (let y = y0; y < y1 && y <= cut; y += 2) { const q = (base - y) / h; if (q > 1.05) continue; const n = nz(u * 2.6 + Math.sin(y * .09 + tm * .05) * 5 + seed, y * 2.2 + tm * 2), v = 1.12 - q * .92 + (n - .5) * .85; if (v < .28) continue; const c = tone((v - .2) * (shape ? .82 : .66), x, y, P); for (let a = 0; a < 2; a++) if (x + a >= x0 && x + a < x1) { rB[y * W + x + a] = c; if (y + 1 < y1) rB[(y + 1) * W + x + a] = c; } } }
  rX.putImageData(rI, 0, 0, x0, y0, x1 - x0, y1 - y0); cx.drawImage(rC, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0); for (let y = y0; y < y1; y++) rB.fill(0, y * W + x0, y * W + x1);
}
function rfOther(m) { // 異世界的背景
  const Q = rfWorld(m), E = rfE(m), tt = T + AL; { const o = Math.floor(tt * .12 + cam * .1) % 512; for (let x = -o; x < W + 20; x += 512) cx.drawImage(Q.cl, x, 0, 512, HORIZON); }
  { const k = RF.t >= 0 && !RF.back ? clamp((RF.t - RT.crack - 10) / 60, 0, 1) : 1, s = 4, w = 32 * s, h = 36 * s, four = m > 3, X = Math.round(W * .5 - (cam - 640) * .12 - w / 2), Y = Math.round(-8 + Math.sin(tt * .018) * 4 + (1 - k) * 40); cx.globalAlpha = (four ? .22 : .27) * k; if (four) for (let i = 0; i < 4; i++) cx.drawImage(NOH[i], Math.round(X + w * .1 + (i - 1.5) * W * .25), Math.round(Y + 8 + Math.sin(tt * .018 + i * 1.7) * 5 + (i % 3 ? 0 : 12)), w * .8, h * .8); else cx.drawImage(NOH[m], X, Y, w, h); cx.globalAlpha = .5 * k; cx.globalCompositeOperation = 'source-atop'; cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1; } // 遠處浮著一張很大的面具
  for (const b of Q.bits) { const X = ((b.x - cam * .3) % 1100 + 1100) % 1100 - 60; if (X > W + 30) continue; cx.save(); cx.translate(Math.round(X), Math.round(b.y + Math.sin(tt * b.v + b.a) * 6)); cx.rotate(Math.round((Math.sin(tt * b.v * .7 + b.a) * .5) * 8) / 8); cx.drawImage(b.c, -b.c.width >> 1, -b.c.height >> 1); cx.restore(); }
  for (const b of Q.hang) { const X = ((b.x - cam * .45) % 1240 + 1240) % 1240 - 160; if (X > W) continue; cx.drawImage(b.c, Math.round(X), Math.round(b.y + Math.sin(tt * b.v + b.a) * 4)); }
  rfFire(-8, W + 8, HORIZON + 2, 52 * RF.fl, m, .7, 1.5, 11); for (const b of Q.wall) { const X = b.x - cam; if (X < W && X + b.c.width > 0) cx.drawImage(b.c, Math.round(X), HORIZON - b.h + 2); }
  cx.drawImage(Q.fl, -cam, HORIZON); cx.globalCompositeOperation = 'lighter'; cx.globalAlpha = .38 + Math.sin(tt * .05) * .12 + Math.max(0, RF.fl - 1) * .25; cx.drawImage(Q.gl, -cam, HORIZON); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 12; i++) { cx.globalAlpha = .16 * (1 - i / 12) * Math.min(1.5, RF.fl); cx.fillStyle = E.c; cx.fillRect(0, HORIZON + i * 3, W, 3); } cx.globalAlpha = 1; rfFire(-8, W + 8, HORIZON + 5, 20 * RF.fl, m, 1, 1.9, 77);
}
const CKW = 1000, CKS = {};
/* 裂痕畫在地圖上，不跟著鏡頭走；長好以後就不再重畫 */
function rfCrack(k, m, ox) { const q = CKS[m ? 1 : 0] || (CKS[m ? 1 : 0] = { c: mkC(CKW, VH), id: '' }), id = k.toFixed(3) + m; if (id !== q.id) { q.id = id; const g = q.c.getContext('2d'); g.clearRect(0, 0, CKW, VH); PC = g; rfCrackLines(k, m, 57 + m * 7); PC = cx; } cx.drawImage(q.c, Math.round(ox) - CKW / 2 - cam, 0); }
function rfCrackLines(k, m, seed) { // 從他站的地方往外裂開：直線、急轉、分岔
  const r = seeded(seed), X0 = CKW / 2, Y0 = 118, R = 430, line = (x, y, a, d, L, w, dep) => { while (d < L) { const s = 12 + r() * 26, b = a + (r() - .5) * 1.1, nx = x + Math.cos(b) * s, ny = y + Math.sin(b) * s * .8, fk = r(), fa = a + (r() < .5 ? -1 : 1) * (.5 + r() * .7), fl = r();
      if (d / R < k) { const n = Math.ceil(s), end = Math.min(1, (k * R - d) / s); for (let q = 0; q < n * end; q++) { const u = q / n, px = lerp(x, nx, u), py = lerp(y, ny, u); pr(px - w, py - (w > 1 ? 1 : 0), w * 2 + 1, w > 1 ? 3 : 2, '#0a090c'); } for (let q = 0; q < n * end; q++) { const u = q / n; pr(lerp(x, nx, u), lerp(y, ny, u), w > 1 ? 2 : 1, 1, d / R > k - .14 && k < 1 ? '#ffffff' : rfE(m).l); } }
      if (dep && fk < .42) line(nx, ny, fa, d + s, Math.min(L, d + s + 30 + fl * 90), 1, dep - 1); x = nx; y = ny; d += s; } };
  for (let i = 0; i < 11; i++) line(X0, Y0, i / 11 * TAU + (r() - .5) * .35, 0, R * (.55 + r() * .45), 2, 1); }
function rfShards(rev) { // 把現在的背景切成碎片
  const s = mkC(W, VH); s.getContext('2d').drawImage(cv, 0, 0); const r = seeded(W + RF.n * 9 + 5), nx = Math.max(5, Math.round(W / 58)), ny = 6, V = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V.push([i === 0 ? 0 : i === nx ? W : W * i / nx + (r() - .5) * 44, j === 0 ? 0 : j === ny ? VH : VH * j / ny + (r() - .5) * 30]);
  RF.sh = []; const X0 = clamp(RF.ox - cam, 0, W); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = [V[j * (nx + 1) + i], V[j * (nx + 1) + i + 1], V[(j + 1) * (nx + 1) + i + 1], V[(j + 1) * (nx + 1) + i]]; for (const t of r() < .5 ? [[q[0], q[1], q[2]], [q[0], q[2], q[3]]] : [[q[0], q[1], q[3]], [q[1], q[2], q[3]]]) {
    const x0 = Math.floor(Math.min(...t.map(v => v[0]))) - 1, y0 = Math.floor(Math.min(...t.map(v => v[1]))) - 1, w = Math.ceil(Math.max(...t.map(v => v[0]))) - x0 + 2, h = Math.ceil(Math.max(...t.map(v => v[1]))) - y0 + 2, c = mkC(w, h), g = c.getContext('2d'), path = () => { g.beginPath(); t.forEach((v, k) => g[k ? 'lineTo' : 'moveTo'](v[0] - x0, v[1] - y0)); g.closePath(); }; g.save(); path(); g.clip(); g.drawImage(s, -x0, -y0); g.restore(); const e = mkC(w, h), eg = e.getContext('2d'); eg.drawImage(c, 0, 0); eg.globalCompositeOperation = 'source-atop'; eg.fillStyle = '#ffffff66'; eg.fillRect(0, 0, w, 2); g.strokeStyle = '#ffffff70'; path(); g.stroke();
    const X = x0 + w / 2, Y = y0 + h / 2, d = Math.hypot(X - X0, (Y - 118) * 1.4); RF.sh.push({ c, X, Y, w, h, d: d * .07 + r() * 7, vx: (X - X0) / 90 + (r() - .5) * 1.6, vy: -1.6 - r() * 2.4, va: (r() - .5) * .13, g: .12 + r() * .07 }); } }
}
function rfDrawShards(t, back) { for (const s of RF.sh) { const u = back ? Math.max(0, (RT.back - 14 - t) * .82 - s.d * .3) : Math.max(0, t - s.d); const x = s.X + s.vx * u, y = s.Y + s.vy * u + s.g * u * u / 2; if (y > VH + 60 || x < -80 || x > W + 80) continue; const z = 1 + Math.min(.5, u * .008), fx_ = Math.cos(u * s.va * 1.7); cx.save(); cx.translate(x, y); cx.rotate(s.va * u); cx.scale(z * (Math.abs(fx_) < .15 ? .15 : fx_), z); cx.drawImage(s.c, -s.w / 2, -s.h / 2); cx.restore(); } }
/* 背景：回傳 true 表示診所那一套不用畫了 */
function rfBG(clinic) {
  if (RF.m < 0 && RF.t < 0) return clinic(); const t = RF.t;
  if (RF.back && !RF.sh) { clinic(); rfShards(1); }
  if (RF.m > 0) rfOther(RF.m); else { clinic(); if (RF.m === 0) { cx.globalAlpha = t < 0 ? .62 : 1; rfCrack(1, 0, RF.o0); cx.globalAlpha = 1; rfFire(-8, W + 8, HORIZON + 3, 15 * RF.fl, 0, 1, 1.4, 21); } }
  if (t < 0) return; if (RF.back) return rfDrawShards(t, 1);
  if (t < RT.crack) rfCrack(eo(t / RT.crack, 2), RF.n, RF.ox); else if (RF.sh && RF.n > 0) rfDrawShards(t - RT.crack, 0);
  if (t >= RT.crack - 2 && t < RT.crack && !RF.sh && RF.n > 0) rfShards(0);
}
function rfFront() { // 角色前面：火柱、低火、飄上來的火星
  if (RF.m < 0) return; const m = RF.m; for (const q of RF.pil) { const X = SX(q.x), k = q.t / 34, r = q.r; rfFire(X - r - 6, X + r + 6, q.z + 6, (q.h || 132) * eo(k * 3) * (k > .55 ? 1 - (k - .55) / .45 * .9 : 1), q.m, 1, 5, q.x | 0, x => { const v = Math.abs(x - X) / (r + 4); return v > 1 ? 0 : 1 - v * v * .8; }); }
  rfFire(-8, W + 8, VH, (m ? 10 : 7) * Math.min(2, RF.fl), m, 1.3, 1.8, 140); for (const q of RF.em) { const P = rfE(q.m); cx.globalAlpha = Math.min(1, (q.l - q.t) / 24); pr(SX(q.x), q.y, q.t % 14 < 7 ? 2 : 1, 2, q.t < q.l * .4 ? P.l : P.c); } cx.globalAlpha = 1;
}
function rfAura(e) { // 他身上的火
  if (e.ty !== 'M' || RF.m < 0 && RF.t < 0 || e.hp <= 0 || e.st === 'dead') return; const m = RF.n < 0 ? RF.m : RF.n, X = SX(e.x), big = RF.t >= 0 && !RF.back ? 1.5 : (e.st === 'atk' && e.t < e.wind ? 1 : e.st === 'idle' ? .62 : .34); if (m < 0 || X < -60 || X > W + 60) return; rfFire(X - 27, X + 27, Math.round(e.z - e.y * YS + 4), 96 * big * Math.min(1, .5 + RF.fl), m, 1, 3, 5 + m * 31, x => { const v = Math.abs(x - X) / 27; return v > 1 ? 0 : 1 - v * v; });
}
/* 招式：地上先亮圈，再衝出火柱。四種情緒擺法不同 */
WIND.pyre = 44; FA.pyre = (e, t, w, c) => {
  c.pose(P.rage, .3); const m = e.need || 0, put = (x, z, d) => marks.push({ k: 'pyre', m, x: clamp(x, 24, WORLD - 24), z: clamp(z, 178, 252), r: 24, t: -d, d: 44 });
  if (t === w) { sfx('charge', 3, e.x); kick(4); ring(e.x, 0, e.z, EMO[m].c, 90, 20);
    if (m === 0) for (let i = 0; i < 3; i++) put(p.x + (i - 1) * 62, p.z, i * 5); else if (m === 1) for (let i = 1; i < 8; i++) put(e.x + e.dir * i * 42, lerp(e.z, p.z, Math.min(1, i / 3)), i * 6); else if (m === 2) for (let i = 0; i < 9; i++) put(i % 3 ? p.x + rnd(-130, 130) : p.x, i % 3 ? rnd(180, 250) : p.z, i * 9); }
  if (m === 3 && t >= w && t < w + 60 && (t - w) % 20 === 0) for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + (t - w) * .05; put(p.x + Math.cos(a) * 62, p.z + Math.sin(a) * 26, 0); }
  c.end(w + 110, 60);
};
{ const pk = FK.M.pick; FK.M.pick = (e, a, z, l) => { if (RF.m >= 0 && e.big <= 0 && onCam(e)) { e.big = 460; return 'pyre'; } return pk(e, a, z, l); }; }
