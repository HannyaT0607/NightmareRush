// tech.js：連段收尾技。打幾下、推哪個方向、混了哪些情緒，決定「技」會出哪一招
/* 段數 p.cn：這一套連段已經出了幾下（換面不會歸零）。0~1 下＝起手技，2 下＝加強版，3 下以上＝收尾技（c＋面具＋方向，共 20 招）
   混情緒 p.em：這一套裡，戴著哪些面具出過手。三下以上、混了兩種，原地按技＝複合情緒；四種都有＝五味雜陳
   情緒條分三格：技一格、複合情緒兩格、五味雜陳三格。只有連段打中才會漲 */
const BAR = 33;
const POSE = (...L) => L.map(s => { const i = s.indexOf(' '); return [+s.slice(0, i), s.slice(i + 1)]; });
Object.assign(MV, {
  /* ── 喜 ── */
  c0n: { n: '笑個不停', inv: 10, len: 72, c: 58, hc: 52, k: POSE('4 hookW', '7 rushA', '11 rushB', '15 rushA', '19 rushB', '23 rushA', '27 rushB', '31 rushA', '35 rushB', '41 hookW', '47 hook', '58 hook', '72 idle0'), h: ts([6, 10, 14, 18, 22, 26, 30, 34], [3, -8, 58, 0, 66, 5, .6, 0, 3]).concat([[46, 5, -8, 70, -6, 80, 26, 8, 4.4, 16, 'kwt']]), v: [[5, 4], [14, 2], [24, 2], [44, 6]], ev: { 6: 'rush', 14: 'rush', 22: 'rush', 30: 'rush', 44: 'after', 46: 'laughs' }, a: [[45, 48, 0, 170, 18, 12, 32, .9]] },
  c0f: { n: '笑倒一排', inv: 14, len: 50, c: 38, hc: 26, k: POSE('6 crossW', '9 cross', '26 cross', '50 idle0'), h: [[8, 10, -20, 66, -6, 76, 36, 9.5, 3.8, 17, 'kwt']], v: [[7, 14], [13, 10]], ev: { 7: 'after', 8: 'palm', 10: 'after', 13: 'palm', 16: 'laughs' }, a: [[8, 48, 60, 120, 18, 16, 40, .7]] },
  c0u: { n: '笑破天際', inv: 18, land: 1, len: 56, c: 42, hc: 34, k: POSE('5 upperW', '9 upper', '15 spin', '20 upkickW', '25 upkick', '36 flip:-360', '56 fall:-360'), h: [[7, 4, -20, 50, -4, 84, 12, .4, 6, 7, 'Al'], [14, 4, -26, 50, -10, 90, 12, .4, 5.6, 7, 'Al'], [24, 5, -44, 58, -14, 112, 26, .6, 7.4, 16, 'Al']], v: [[6, .8, 6.6], [22, .5, 4]], ev: { 7: 'after', 24: 'joy' }, a: [[7, 44, 20, 210, 15, 4, 30, 1], [14, 44, 0, 360, 10, 0, 34, .4, 12], [23, 54, 10, 220, 20, 2, 32, 1]] },
  c0d: { n: '笑到打滾', armor: 1, len: 52, c: 40, hc: 32, yaw: [4, 24], k: POSE('4 sweepW', '7 sweep', '23 sweep', '27 stompW', '31 stomp', '40 stomp', '52 idle0'), h: ts([6, 12, 18], [3, -72, 76, -8, 42, 8, .3, 2.6, 5, 'Alo']).concat([[30, 5, -96, 100, -10, 64, 24, .5, 6.8, 15, 'Alo']]), ev: { 30: 'quakeBig' }, a: [[6, 62, 0, 360, 12, 0, 8, .35, 13], [12, 66, 180, 540, 12, 0, 8, .35, 13], [18, 70, 0, 360, 14, 0, 10, .35, 13]] },
  c0b: { n: '冷面笑匠', inv: 16, len: 54, c: 42, hc: 34, k: POSE('5 reach', '10 clinch', '18 hookW', '23 back', '36 back', '54 idle0'), h: [[22, 5, -70, 72, -10, 92, 36, 5, 5.4, 17, 'Akwo']], ev: { 5: 'gather', 22: 'boom2', 24: 'laughs' }, a: [[21, 58, 0, 360, 19, 4, 32, .5, 14]] },
  /* ── 怒 ── */
  c1n: { n: '忍無可忍', armor: 1, len: 60, c: 48, hc: 32, k: POSE('12 chg', '17 smashF', '36 smashF', '60 idle1'), h: [[16, 6, -16, 116, -10, 92, 54, 9, 5, 22, 'Akwo']], v: [[14, 11]], ev: { 14: 'after', 16: 'boom3', 18: 'after', 22: 'wave' }, a: [[15, 72, -80, 130, 27, 12, 32, .6], [17, 56, 220, 20, 17, 16, 32, 1]] },
  c1f: { n: '怒不可遏', armor: 1, len: 66, c: 52, hc: 42, k: POSE('6 chg', '9 tackle', '17 tackle', '20 smashF', '26 chg', '32 smashF', '46 smashF', '66 idle1'), h: [[8, 5, -10, 52, -6, 66, 14, 2.4, 0, 8, 'A'], [19, 5, -10, 58, -6, 70, 16, 2.4, 0, 9, 'A'], [31, 6, -16, 92, -8, 84, 34, 9.5, 5, 19, 'Akwto']], v: [[7, 10], [18, 9], [30, 12]], ev: { 8: 'boom1', 12: 'after', 19: 'boom2', 22: 'after', 31: 'boom3' }, a: [[30, 64, -70, 120, 24, 10, 30, .55]] },
  c1u: { n: '火山爆發', armor: 1, len: 60, c: 46, hc: 34, k: POSE('10 chgUp', '15 rage', '38 rage', '60 idle1'), h: [[14, 7, -54, 64, -10, 124, 26, .4, 7.6, 17, 'Alo']], ev: { 14: 'volcano' }, a: [[13, 62, 0, 200, 23, 4, 30, 1]] },
  c1d: { n: '天崩地裂', armor: 1, len: 68, c: 54, hc: 46, k: POSE('10 stompW', '15 stomp', '24 stomp', '30 chgUp', '35 over', '50 over', '68 idle1'), h: [[15, 6, -130, 130, -10, 48, 24, .4, 5.4, 14, 'Alo'], [34, 6, -190, 190, -10, 66, 28, .4, 7, 17, 'Alo']], ev: { 15: 'quakeBig', 34: 'crack' } },
  c1b: { n: '壓垮一切', armor: 1, len: 64, c: 50, hc: 42, k: POSE('5 reach', '12 clinch', '22 chgUp', '28 over', '46 over', '64 idle1'), h: [[27, 5, -30, 74, -12, 84, 24, .5, 5.6, 15, 'Abo']], ev: { 5: 'gather', 28: 'crush' }, a: [[26, 62, 215, 30, 23, 4, 32, 1]] },
  /* ── 哀 ── */
  c2n: { n: '淚海', len: 54, c: 38, hc: 30, open: [6, 40], k: POSE('7 aimUp', '12 plant', '32 plant', '54 idle2'), h: [[12, 5, -60, 62, -8, 84, 12, .4, 5, 9, 'Alo']], ev: { 12: 'sea', 20: 'tears6' } },
  c2f: { n: '決堤', len: 64, c: 52, hc: 48, k: POSE('7 thrW', '12 beamP', '46 beamP', '64 idle2'), h: [[10, 4, 0, 52, 0, 66, 8, 1.4, 0, 6]], ev: { 12: 'beamS', 14: 'geyser', 30: 'beamS', 34: 'geyser' } },
  c2u: { n: '傾盆大雨', len: 50, c: 32, open: [5, 44], k: POSE('7 aimUp', '34 aimUp', '50 idle2'), h: [], ev: { 9: 'rain', 14: 'needles', 18: 'storm', 22: 'needles', 28: 'needles' } },
  c2d: { n: '沉到底', len: 50, c: 34, k: POSE('7 chgUp', '12 plant', '34 plant', '50 idle2'), h: [[12, 4, -90, 94, -10, 50, 10, .2, 0, 8, 'Ao']], ev: { 12: 'swirl', 16: 'sink' } },
  c2b: { n: '全部關起來', len: 54, c: 38, open: [18, 46], k: POSE('4 thr', '12 hookP', '21 aimUp', '38 aimUp', '54 idle2'), h: [], ev: { 5: 'gather', 24: 'cage' } },
  /* ── 樂 ── */
  c3n: { n: '群魔亂舞', inv: 12, len: 58, c: 44, hc: 36, yaw: [4, 34], k: POSE('4 fan1W', '7 spin', '34 spin', '44 split', '58 idle3'), h: ts([7, 13, 19, 25], [3, -62, 64, -8, 88, 8, .3, 3.8, 4, 'Alo']).concat([[32, 5, -76, 78, -10, 96, 22, 1.4, 6.4, 14, 'Alo']]), ev: { 7: 'wind', 12: 'torn2', 32: 'gust' }, a: [[7, 58, 0, 360, 12, 0, 20, .35, 14], [14, 62, 180, 540, 12, 0, 36, .35, 14], [22, 64, 0, 360, 12, 0, 50, .35, 14], [31, 72, 180, 540, 16, 0, 30, .4, 14]] },
  c3f: { n: '颳過整條街', inv: 26, len: 50, c: 36, hc: 34, k: POSE('4 land', '7 dash', '16 fan1', '34 fan1', '50 idle3'), h: [], ev: { 6: 'gale', 22: 'galeCut' } },
  c3u: { n: '直上雲霄', inv: 14, land: 1, len: 56, c: 42, hc: 34, yaw: [5, 36], k: POSE('5 land', '8 spin', '36 spin', '56 fall'), h: ts([8, 14, 20], [3, -72, 74, -8, 92, 7, .2, 4.8, 4, 'Alo']).concat([[27, 5, -84, 86, -10, 110, 24, .4, 7.8, 14, 'Al']]), v: [[7, .5, 6.2], [20, .4, 4.4]], ev: { 8: 'twister', 14: 'gust', 27: 'updraft' }, a: [[8, 50, 0, 360, 11, 0, 14, .35, 14], [15, 58, 180, 540, 11, 0, 36, .35, 14], [23, 64, 0, 360, 14, 0, 58, .35, 14]] },
  c3d: { n: '落地生風', inv: 12, len: 52, c: 40, hc: 28, slam: 15, k: POSE('5 flip:180', '10 airH:360', '15 airS:360', '20 stomp:360', '34 stomp:360', '52 idle3:360'), h: [[17, 7, -112, 112, -10, 62, 34, .5, 6.8, 16, 'Alo']], v: [[2, 1, 5]], ev: { 17: 'quakeBig', 18: 'torn2' } },
  c3b: { n: '回頭一笑', inv: 14, len: 50, c: 36, hc: 26, k: POSE('4 upkickW', '8 flip:-120', '16 flip:-360', '20 fan1:-360', '36 fan1:-360', '50 idle3:-360'), h: [[5, 5, -14, 52, -8, 84, 14, .4, 5.4, 9, 'Al'], [19, 6, -30, 150, -10, 96, 18, -2, 5.8, 10, 'Alo']], v: [[5, -4.2]], ev: { 18: 'fans4', 20: 'gust' }, a: [[4, 48, 20, 220, 13, 2, 30, 1], [18, 62, 0, 200, 16, 6, 32, .9]] },
});
Object.assign(EV, {
  laughs: () => { homing(5, 0, { dmg: 8, ky: 2.4 }); ring(p.x, p.y + 30, p.z, EMO[0].l, 60, 16, 1); },
  gather: () => { sfx('wind'); sfx('swing', true); const E = EMO[p.m]; for (let i = 0; i < 34; i++) { const a = i % 2 ? 1 : -1, d = rnd(70, 220); add({ k: 'dot', x: p.x + a * d, y: p.y + rnd(6, 70), z: p.z + rnd(-14, 14), vx: -a * d / 14, vy: 0, g: 0, c: [E.c, E.l, E.d][i % 3], s: rnd(2, 4), life: 14 }); } for (const e of foesIn(230, 80)) { khit(e, p.m, { dmg: 4, ky: 0, kx: 0, stop: 4, fl: 'o' }); if (!(e.wh > 0) && !e.boss) e.pull = { x: p.x + p.dir * 34 + rnd(-8, 8), z: p.z + rnd(-5, 5), t: 18 }; } },
  volcano: () => { EV.erupt(); kick(10, .24, EMO[1].c); [44, 88, 134, 180].forEach((d, i) => { for (const s of [1, -1]) shot({ k: 'pillar', x: p.x + s * d, y: 0, delay: 3 + i * 6, life: 26 + i * 6, r: 20, dmg: 15, ky: 6, kx: .4, fl: 'lo', stop: 6, pierce: 1, dir: s }); }); },
  crack: () => { quake(true); EV.quakeBack(); sfx('explode'); kick(14, .3, EMO[1].c); for (let i = 0; i < 4; i++) ring(p.x, 0, p.z, i % 2 ? '#ffffff' : EMO[1].c, 90 + i * 44, 18 + i * 5); fireAt(p.x - 90, p.z, 60, 170); fireAt(p.x + 90, p.z, 60, 170); },
  crush: () => { const x = p.x + p.dir * 38, z = p.z; quake(true); later(6, () => { add({ k: 'bighand', x, y: 0, z, life: 46 }); sfx('boom'); sfx('thunder'); kick(14, .3, EMO[1].c); area(x, z, 104, { dmg: 34, ky: 7.2, stop: 15, fl: 'lok', m: 1 }, 56); fireAt(x, z, 70, 200); }); },
  sea: () => { quake(false); EV.splashR(); [44, 88, 132, 176, 220].forEach((d, i) => { for (const s of [1, -1]) shot({ k: 'geyser', x: p.x + s * d, y: 0, delay: i * 5, life: 26 + i * 5, r: 20, dmg: 12, ky: 5.8, kx: .3, fl: 'lo', stop: 5, pierce: 1, dir: s }); }); },
  tears6: () => homing(6, 2, { dmg: 7, ky: 2 }),
  storm: () => { for (let i = 0; i < 5; i++) later(4 + i * 13, () => { const L = foesIn(290, 100); if (!L.length) return; const e = L[i % L.length]; add({ k: 'bolt', x: e.x, y: e.y, z: e.z, life: 14, s: uid++ }); sfx('thunder', 0, e.x); sfx('zap', 0, e.x); kick(7, .3, '#dff2ff'); strike(e, { dmg: 13, kx: 0, ky: 0, stop: 9, fl: 'S', dir: p.dir, m: 2, mul: 1, env: 1 }); }); },
  sink: () => { const L = foesIn(170, 80); EV.splashR(); for (const e of L) { e.slow = 260; if (!e.boss && !(e.wh > 0)) e.pull = { x: p.x + p.dir * 54, z: p.z, t: 18 }; } later(34, () => { for (const e of L) if (live(e)) shot({ k: 'geyser', m: 2, x: e.x, z: e.z, y: 0, life: 26, r: 20, dmg: 18, ky: 7, kx: .2, fl: 'lo', stop: 9, pierce: 1, mul: 1.15 }); sfx('splash'); }); },
  cage: () => { sfx('splash'); for (let i = 0; i < 3; i++) ring(p.x + p.dir * 30, p.y + 30, p.z, EMO[2].l, 60 + i * 30, 18 + i * 5, .8); for (const e of foesIn(130, 70)) { khit(e, 2, { dmg: 16, ky: 0, stop: 8, fl: 'o' }); if (!live(e) || e.wh > 0) continue; if (e.boss || e.elite) { e.slow = 260; khit(e, 2, { dmg: 14, ky: 0 }); } else { e.st = 'bub'; e.t = 0; e.vx = e.vy = 0; } } homing(4, 2, { dmg: 6 }); },
  torn2: () => { sfx('wind'); for (const s of [1, -1]) shot({ k: 'torn', m: 3, x: p.x + s * 30, y: 0, vx: s * 2.4, life: 100, r: 24, hr: 64, dmg: 5, rehit: 13, kx: .5, ky: 3.7, stop: 2, pierce: 1, sk: 1, fl: 'l', dir: s }); },
  gale: () => { const L = foesIn(280, 60).filter(e => (e.x - p.x) * p.dir > -30), x0 = p.x, y0 = p.y; coldL = L; p.x = clamp(p.x + p.dir * Math.max(130, ...L.map(e => (e.x - p.x) * p.dir + 50)), 20, WORLD - 20); zip(x0, y0); sfx('wind'); for (let i = 0; i < 5; i++) add({ k: 'twist', x: lerp(x0, p.x, i / 4), y: 0, z: p.z, life: 26 + i * 4, m: 3 }); kick(4); },
  galeCut: () => { sfx('perfect'); kick(8); coldL.forEach((e, i) => { if (!live(e)) return; for (let q = 0; q < 3; q++) { add({ k: 'cut', x: e.x, y: e.y + 18 + q * 13, z: e.z + 2, a: -1 + q * .9, len: 52, w: 6, life: 14, m: 3 }); khit(e, 3, { dmg: q > 1 ? 18 : 10, ky: q > 1 ? 6.6 : 0, stop: q > 1 ? 13 : 3 }); } p.hit++; p.hitAt = T; }); coldL = []; },
  updraft: () => { sfx('wind'); kick(7); for (let i = 0; i < 4; i++) ring(p.x, 10 + i * 26, p.z, i % 2 ? '#ffffff' : EMO[3].l, 60 + i * 16, 16 + i * 5, .5); for (const e of foesIn(170, 80)) khit(e, 3, { dmg: 12, ky: 7.6, kx: 0, stop: 6 }); },
  fans4: () => { EV.boomer(); later(5, () => EV.boomer()); later(10, () => EV.boomer()); later(15, () => EV.boomer()); },
});
const DN = { n: 'n', f: 'f', b: 'b', u: 'u', d: 'd' }, KSLOT = { n: 'f', f: 'A', b: 'B', u: 'u', d: 'd' };
for (let m = 0; m < 4; m++) for (const c in DN) { const q = MV['c' + m + c]; q.mp = BAR; q.tech = 3; cook('c' + m + c); MV[KIT[m][KSLOT[c]]].mp = BAR; MV[KIT[m][KSLOT[c]]].tech = 1; }
for (const id in COMP) { MV[id].mp = id === 'k4' ? BAR * 3 : BAR * 2; MV[id].tech = 4; }
/* 加強版多出來的一下 */
const ADDON = [() => homing(3, 0, { dmg: 7, ky: 2 }), () => { fireAt(p.x + p.dir * 50, p.z, 60, 150); later(5, () => { quake(true); area(p.x + p.dir * 40, p.z, 70, { dmg: 12, ky: 4.6, stop: 8, fl: 'lo', m: 1 }); }); }, () => EV.spring(), () => { sfx('wind'); shot({ k: 'torn', m: 3, x: p.x + p.dir * 30, y: 0, vx: p.dir * 2.2, life: 90, r: 22, hr: 60, dmg: 5, rehit: 13, kx: .5, ky: 3.6, stop: 2, pierce: 1, sk: 1, fl: 'l' }); }];
const tierOf = () => (p.cn || 0) >= 3 ? 3 : (p.cn || 0) >= 2 ? 2 : 1, canPay = c => !!p.free || scene === 'train' || p.mp >= c;
/* 現在按「技」會出什麼。c 是方向代號 */
function techOf(c) {
  const t = tierOf(), E = [...(p.em || [])];
  if (c === 'n' && t === 3 && E.length > 1) { if (E.length === 4 && canPay(BAR * 3)) return { id: 'k4', t: 4, n: MV.k4.n, cost: 3 }; const [a, b] = E.slice(-2), id = 'k' + Math.min(a, b) + Math.max(a, b); if (canPay(BAR * 2)) return { id, t: 4, n: MV[id].n, cost: 2 }; }
  let id = KIT[p.m][KSLOT[c]]; if (locked(id)) { id = KIT[p.m].f; c = 'n'; }
  if (t === 3) return { id: 'c' + p.m + c, t, n: MV['c' + p.m + c].n, cost: 1 }; return { id, t, n: MV[id].n + (t === 2 ? '・強' : ''), cost: 1 };
}
const TBOOST = [1, 1.35, 1.6, 1.15, 2.1], TX = { jd: 2.4, ju: 1.3, ld: 2.4, lu: 1.4, lA: 1.4, lB: 1.4, aB: 1.6 }; // TX：底子太弱的起手技另外補
function techGo(q) { // 出手的瞬間：越後面的技，停頓和光越重
  p.cn = 0; p.em = new Set(); p.cs = 0; p.fin = false; p.chd = 0; p.swr = 1; p.mpF = 16; p.addT = q.t === 2 ? ((MV[q.id].h[0] || [0])[0] || +Object.keys(MV[q.id].ev || { 10: 0 })[0]) + 3 : 0;
  sfx('charge', Math.min(3, q.t)); p.glow = 10 + q.t * 4; ring(p.x, p.y + 28, p.z, EMO[p.m].l, 30 + q.t * 16, 12 + q.t * 3, 1); burst(p.x, p.y + 28, p.z, 6 + q.t * 6, emo(p.m), 3 + q.t);
  if (q.t >= 3) { slowT = q.t === 4 ? 14 : 8; slowF = .35; zoom = .03; kick(4, .16, EMO[p.m].c); p.aura = p.auraN = 70; p.inv = Math.max(p.inv, 12); } if (q.t === 4) compoundGo(q.id); scTech(q.t);
}
/* 連段打中才會漲情緒，越後面的一下漲越多；換面派生和技本身不漲 */
function mpHit(mv) { if (mv.tech || mv.tr || p.gs === serial) return 0; p.gs = serial; return [6, 8, 10, 12][clamp((p.cn || 1) - 1, 0, 3)] * (p.m === 0 ? 1.5 : 1); }
function techTick(mv, t) { if (p.addT && t === p.addT) { p.addT = 0; ADDON[p.m](); } }
/* 出招表 */
const LIST = [['喜', '起手', '出手最快，會把人帶上天，打中多賺一半情緒。適合開頭。'], ['怒', '終結', '動作慢，但打起來很痛，打浮空的人更痛。沒辦法自己把人打上天，適合收尾。原地和往前的攻擊可以按住蓄力，分成三個階段。'], ['哀', '控場', '站得遠也打得到，會讓人變慢，還能把人勾回來、托在空中、關起來，留給下一張面具打。'], ['樂', '空戰', '最會跟著敵人上天，在空中打得最久也最痛。在地上比較輕。']].map(([t, s, d], m) => { const C = CHN[m], q = 'jasl'[m]; return { t, s, d, r: [
  ['連按「攻」', nm(C.n)], ['前＋攻', nm(C.f)], ['後＋攻', nm(C.b)], ['上＋攻', nm(C.u)], ['下＋攻', nm(C.d)], ['收尾之後再按一次「攻」', '追擊：' + MV[C.c].n], ['跑步中按「攻」', MV[q + 'r'].n], ['空中按「攻」', nm([...new Set(C.air)])], ['空中 上／前／下＋攻', [C.au, C.af, C.ad].map(i => MV[i].n).join('、')],
...[['技', 'n'], ['前＋技', 'f'], ['後＋技', 'b'], ['上＋技', 'u'], ['下＋技', 'd']].map(([k, c]) => [k, MV[KIT[m][KSLOT[c]]].n + '→' + MV['c' + m + c].n]), ...(m === 1 ? [['按住攻', '怒拳 一／二／滿']] : []), ...(m === 3 ? [['空中按「閃」', '掠燕（空中衝刺）']] : [])] }; });
