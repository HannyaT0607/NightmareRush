// engine.js：輸入、物理、判定、敵人、特效
const $ = id => document.getElementById(id);
const cv = $('game'), cx = cv.getContext('2d');
let W = 480, T = 0, cam = 300, camV = 0, shake = 0, slowT = 0, slowF = 1, flashA = 0, flashC = '#fff';
const opt = { log: false, slow: false, box: false, fight: false, snd: true, guide: true, quip: true, easy: false }; try { opt.easy = localStorage.getItem('nr-easy') === '1'; } catch (e) {} try { opt.full = localStorage.getItem('nr-full') === '1'; } catch (e) {} try { opt.quip = localStorage.getItem('nr-quip') !== '0'; } catch (e) {} try { opt.guide = localStorage.getItem('pe-guide') !== '0'; } catch (e) {}
let scene = 'title', paused = false, wave = 0, waveT = 0;

/* ───────── 輸入：方向＋攻J 閃L 技X 面具1-4 ───────── */
const held = {}, buf = {}; let dirT = -99, dirK = null, tap = { k: null, t: -99 };
const DIRM = { u: 3, d: 1, l: 2, r: 0 }, cons = {}; let MT = -99, mUsed = true, mRel = 0;
const curDir = () => held[dirK] ? dirK : ['u', 'd', 'l', 'r'].find(q => held[q]);
/* 教學裡按的每一下都照順序排隊，按太快也不會漏 */
const lsQ = (k, q) => { const S = ST.ls; if (!S || S.ok || !S.q || !(buf.J || buf.M || S.fifo.length)) return false; if (S.fifo.length < 8) S.fifo.push([k, q]); return true; };
const askMask = d => { mUsed = true; mRel = 0; cons[d] = true; p.swN = (p.swN || 0) + 1; if (lsQ('M', { t: T, t0: T, m: DIRM[d], hs: p.hs, n: p.swN })) return; buf.M = { t: T, t0: T, m: DIRM[d], hs: p.hs, n: p.swN }; };
const hdir = () => held.r && !cons.r ? 1 : held.l && !cons.l ? -1 : 0;
// 方向＋攻：n 原地 f 前 b 後 u 上 d 下。左右是前還是後，看敵人在哪一邊
const stk = { on: false, x: 0, y: 0 };
const inDir = () => { if (stk.on) return Math.abs(stk.y) > Math.abs(stk.x) * .85 ? (stk.y > 0 ? 'd' : 'u') : stk.x > 0 ? 'r' : 'l'; return held[dirK] || T - dirT < 9 ? dirK : ['u', 'd', 'l', 'r'].find(q => held[q]) || null; };
function aimDir(k) {
  if (!k) return { c: 'n', d: 0 }; if (k === 'u' || k === 'd') return { c: k, d: p.mv ? p.dir : 0 };
  const s = k === 'r' ? 1 : -1, has_ = q => foes.some(e => e.st !== 'dead' && e.hp > 0 && (e.x - p.x) * q > -4 && (e.x - p.x) * q < 140 && Math.abs(e.z - p.z) < 44);
  if (p.mv && s !== p.dir) return has_(-s) || !has_(s) ? { c: 'b', d: p.dir } : { c: 'f', d: s }; return !has_(s) && has_(-s) ? { c: 'b', d: -s } : { c: 'f', d: s };
}
const opp = { l: 'r', r: 'l', u: 'd', d: 'u' };
function press(k) {
  if (ST.on && (k === 'M' || '1234'.includes(k)) && ST.own.filter(Boolean).length < 2) return; // 只有一張面具時，換面鍵沒有作用
  if (stBusy()) return; if (p && p.bare && !opp[k]) return;
  if (held[k]) return; held[k] = true;
  if (k === 'M') { MT = T; mUsed = false; mRel = 0; const d = curDir(); if (d && DIRM[d] !== p.m) askMask(d); return; }
  if (opp[k] && (held.M || (mRel && T - mRel <= 9))) { dirK = k; askMask(k); return; }
  if (opp[k]) {
    if ((k === 'l' || k === 'r') && tap.k === k && T - tap.t < 16) p.run = k === 'r' ? 1 : -1;
    tap = { k, t: T }; dirT = T; dirK = k; return;
  }
  if (k === 'L') buf.L = { t: T };
  if (k === 'J' || k === 'X') { p.mashN = (p.mashN || 0) + 1; const q = { t: T, x: k === 'X', k: k === 'X' && ST.ls && ST.ls.L.neu ? null : inDir() }; if (!lsQ('J', q)) buf.J = q; } // 教學時按太快也不會漏掉
  if ('1234'.includes(k)) { p.swN = (p.swN || 0) + 1; if (lsQ('M', { t: T, t0: T, m: +k - 1, hs: p.hs, n: p.swN })) return; buf.M = { t: T, t0: T, m: +k - 1, hs: p.hs, n: p.swN }; }
}
function release(k) { held[k] = false; cons[k] = false; if (k === 'M' && !mUsed) mRel = T; if ((k === 'r' && p.run === 1) || (k === 'l' && p.run === -1)) p.run = 0; }
const releaseAll = () => { for (const k in held) held[k] = false; for (const k in cons) cons[k] = false; mUsed = true; mRel = 0; if (p) p.run = 0; };
const fresh = (k, n = 15) => buf[k] && T - buf[k].t <= n ? buf[k] : null;

/* ───────── 狀態 ───────── */
let p, foes = [], shots = [], fx = [], ghosts = [], combo, uid = 1, serial = 0;
const newPlayer = () => ({ id: 0, x: 420, y: 0, z: 212, vx: 0, vy: 0, vz: 0, dir: 1, m: 0, pm: 1, held: null, hp: 100, mp: 100, mv: null, t: 0, stop: 0, st: 'free', run: 0, ph: 0, cur: P.idle0.slice(), from: P.idle0.slice(), jumps: 0, dashes: 0, link: 0, hitAt: -99, hit: 0, inv: 0, glow: 0, chgT: 0, chg: false, bf: {}, boost: 1, open: 0, flash: 0, after: 0, cv: mkC(BW, BH), J: null, rb: null, idleT: 0 });
// n 混混：二連拳｜f 飛毛腿：跳踢｜b 大隻佬：震地、衝撞｜r 丟瓶仔：拋酒瓶｜s 盾牌仔：舉牌格擋
const TYPES = { n: { nm: '混混', hp: 90, sc: 1, sp: 1.15, dmg: 6, wind: 28, ec: 0xfff4eaff }, f: { nm: '飛毛腿', hp: 65, sc: .94, sp: 1.8, dmg: 8, wind: 22, ec: 0xffffe08a }, b: { nm: '大隻佬', hp: 230, sc: 1.26, sp: .8, dmg: 14, wind: 46, ec: 0xff50b0ff }, r: { nm: '丟瓶仔', hp: 60, sc: .97, sp: 1.3, dmg: 7, wind: 34, ec: 0xff90f0a0 }, s: { nm: '盾牌仔', hp: 110, sc: 1.05, sp: .95, dmg: 8, wind: 30, ec: 0xff60e8ff } };
function addFoe(x, z, ty = 'n') { const q = TYPES[ty]; foes.push({ id: uid++, x, y: 0, z, vx: 0, vy: 0, vz: 0, dir: -1, ty, ...q, max: q.hp, st: 'idle', t: 0, stop: 0, flash: 0, j: 0, ph: rnd(9), cur: P.idle1.slice(), inv: 0, cool: rnd(45, 110), cv: mkC(BW, BH), sh: ty === 's' ? 1 : 0, hel: ty === 'm' ? 5 : 0, big: 150, haste: 0, lag: q.hp, off: rnd(-14, 14), otg: 0, bnc: 0, trapT: 0 }); }
const resetCombo = () => combo = { sc: 0, seen: new Set(), n: 0, dmg: 0, t: 0, masks: new Set([p.m]), log: [], best: combo ? combo.best : 0 };
function setup(mode) {
  shake = camX = camVX = zoom = 0;
  const m = p ? p.m : 0; p = newPlayer(); p.m = m; setupProps(); marks = []; foes = []; shots = []; fx = []; queue = []; combo = null; resetCombo(); cam = p.x - W / 2; wave = 0; waveT = 40; for (const k in buf) buf[k] = null;
  if (mode === 'train') { addFoe(500, 214); addFoe(548, 200, 'n'); addFoe(590, 226, 'b'); }
}

/* ───────── 特效 ───────── */
const add = f => { f.t = 0; fx.push(f); return f; };
const ring = (x, y, z, c, r, life = 16, flat = .35) => add({ k: 'ring', x, y, z, c, r, life, flat });
function burst(x, y, z, n, cs, sp, o = {}) { for (let i = 0; i < n; i++) { const a = o.a !== undefined ? o.a + rnd(-o.sp, o.sp) : rnd(TAU), s = rnd(sp * .3, sp); add({ k: 'dot', x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s + (o.up || 0), g: o.g === undefined ? .16 : o.g, c: cs[Math.random() * cs.length | 0], s: rnd(1, o.s || 3), life: rnd(10, o.life || 26) }); } }
const emo = m => [EMO[m].c, EMO[m].l, EMO[m].d, '#ffffff'];
/* 打擊回饋
   定格 HS：輕擊 0.08 秒，中擊 0.15 秒，重擊 0.27～0.45 秒，連打型小招維持短定格才不會拖
   震動有預算：小於 2.5 不晃；0.45 秒內連續觸發會大幅減弱；閃光至少間隔半秒 */
const slowK = () => slowF + (1 - slowF) * .2; // 慢動作統一提速一點
const HS = s => s <= 3 ? 3 : s <= 5 ? 5 : s < 9 ? s + 2 : Math.min(27, Math.round(s * 1.2 + 5));
let camL = 0, impF = 0, impT = -99; // 重擊的「衝擊格」：背景瞬間壓黑，只留人和刀口
let shkT = -99, flT = -99, shkP = 0, camX = 0, camVX = 0, zoom = 0, power = { v: 1 }; // power：玩家設定的震動強度 0～1
const kick = (s, a = 0, c = '#fff') => {
  if (s >= 2.5) { const g = T - shkT, k = g < 12 ? .2 : g < 27 ? .5 : 1, q = Math.min(7.5, s * .72) * k; if (q > shake) { if (shake < 1) shkP = rnd(TAU); shake = q; if (k === 1) shkT = T; } }
  if (a) { const k = T - flT < 30 ? .3 : 1; if (a * k > flashA) { flashA = Math.min(.42, a * k); flashC = c; if (k === 1 && a > .1) flT = T; } }
};
function punchCam(dir, s) { camVX += dir * s * Math.max(.15, 1 - Math.abs(camX) / 5); camVX = clamp(camVX, -3, 3); } // 鏡頭順著打擊方向被推一下再彈回
function flesh(e, y, dir, lv, m, hx = e.x) { // 切開的一瞬間：刀口、身體錯位、順著刀勢噴出的墨
  const a = rnd(.35, lv > 1 ? 1.05 : .8) * (Math.random() < .68 ? -1 : 1) * dir; e.cut = lv > 0 ? { a, y: y - e.y, d: lv > 1 ? 4 : 2.4, n: e.stop || 1 } : null;
  if (lv) add({ k: 'cut', x: hx, y, z: e.z + 2, a, len: [17, 30, 46][lv], w: [2.4, 4, 6.5][lv], life: [7, 10, 14][lv], m });
  if (lv > 1) { add({ k: 'rays', x: hx, y, z: e.z + 1, dir, a: rnd(TAU), life: 9, m }); if (e.y < 12) { burst(e.x, 2, e.z, 12, ['#8d99a0', '#5d686f', '#c3ced4'], 4.6, { a: Math.PI / 2, sp: 1.35, s: 4, life: 30 }); ring(e.x, 0, e.z, '#dfe8ec', 46, 13); } }
  const n = [0, 6, 20][lv], aim = dir > 0 ? .35 : Math.PI - .35; for (let i = 0; i < n; i++) { const b = aim + rnd(-.45, .45), s = rnd(1.6, [3.4, 5.4, 7.6][lv]); add({ k: 'dot', ink: Math.random() < .3 ? 1 : 0, x: e.x, y, z: e.z + rnd(-3, 3), vx: Math.cos(b) * s, vy: Math.sin(b) * s + .8, g: .3, c: i % 5 ? '#07090c' : i % 2 ? '#232a30' : EMO[m].d, s: rnd(1.5, [2.6, 3.6, 5][lv]), life: rnd(18, 36) }); }
}
function impact(x, y, z, m, hv, dir, lite) {
  add({ k: 'glint', x, y, z, m, r: lite ? 10 : hv ? 25 : 15, life: lite ? 8 : hv ? 21 : 13 });
  if (lite) { add({ k: 'tick', x, y, z, m, a: rnd(-.5, .5), dir, life: 9 }); burst(x, y, z, 3, ['#ffffff', EMO[m].c], 2.6, { s: 1.8, life: 12, a: dir > 0 ? .3 : Math.PI - .3, sp: .7 }); return; }
  add({ k: 'star', x, y, z, m, r: hv ? 27 : 13, life: hv ? 17 : 11, a: rnd(TAU), dir }); burst(x, y, z, hv ? 11 : 4, emo(m), hv ? 5.4 : 3.4, { s: hv ? 4.4 : 3, a: dir > 0 ? .25 : Math.PI - .25, sp: 1.15 }); burst(x, y, z, hv ? 6 : 2, ['#ffffff', '#c9ccc6'], 4, { up: 1.5, s: 2, life: 26 });
}
const quake = (big) => { sfx(big ? 'boom' : 'quake', 0, p.x); kick(big ? 11 : 7, big ? .3 : .12, EMO[1].l); const X = p.x + p.dir * (big ? 0 : 22); ring(X, 0, p.z, EMO[1].c, big ? 90 : 54, 20); ring(X, 0, p.z, '#ffe9c8', big ? 66 : 36, 14); add({ k: 'crack', x: X, y: 0, z: p.z, r: big ? 66 : 40, life: 60, s: uid++ }); burst(X, 2, p.z, big ? 34 : 20, ['#9db4e8', '#dbe8ff', EMO[1].c, '#5a6288'], big ? 6 : 4.6, { a: Math.PI / 2, sp: 1.2, s: 4, life: 36 }); };
const boom = l => { const X = p.x + p.dir * 40, Y = p.y + 28; sfx('boom'); kick(5 + l * 4, .1 + l * .12, EMO[1].l); for (let i = 0; i < l; i++) ring(X + p.dir * i * 14, Y, p.z, i % 2 ? EMO[1].l : EMO[1].c, 24 + l * 16 + i * 10, 14 + i * 4, .9); add({ k: 'blast', x: X, y: Y, z: p.z, dir: p.dir, r: 30 + l * 18, life: 12 + l * 4 }); burst(X, Y, p.z, 14 * l, emo(1), 4 + l * 2, { s: 4 }); if (l === 3) { slowT = 14; slowF = .35; } };
function shot(o) { const s = Object.assign({ id: uid++, x: p.x, y: p.y + 30, z: p.z, vx: 0, vy: 0, vz: 0, g: 0, r: 7, dmg: 4, life: 60, t: 0, seen: {}, kx: .8, ky: 0, fl: '', stop: 3, dir: p.dir, m: p.m, mul: p.boost, tq: !!(p.mv && (p.mv.tech || p.mv.tr)), tk: !!(p.mv && p.mv.tech >= 3) }, o); shots.push(s); fire('shot', s); return s; }
function near(range, any) { let b = null, bd = 1e9; for (const e of foes) { if (e.st === 'dead') continue; const dx = (e.x - p.x) * p.dir, d = Math.abs(dx) + Math.abs(e.z - p.z) * 1.6; if ((any || dx > -12) && Math.abs(dx) < range && d < bd) { bd = d; b = e; } } return b; }
const muzzle = () => { const X = p.x + p.dir * 48, Y = p.y + 41; ring(X, Y, p.z, EMO[2].l, 13, 8, 1.2); burst(X, Y, p.z, 5, emo(2), 2.5, { s: 2 }); sfx('shot'); return [X - p.dir * 24, Y]; };
const EV = {
  quake: () => quake(false), quakeBig: () => quake(true), boom1: () => boom(1), boom2: () => boom(2), boom3: () => boom(3),
  after: () => { p.after = Math.max(p.after, 10); sfx('dash'); }, rush: () => { p.after = 4; burst(p.x + p.dir * 36, p.y + 34, p.z, 3, emo(0), 3); },
  wind: () => { sfx('wind'); ring(p.x, p.y, p.z, EMO[3].l, 38, 16); burst(p.x, p.y + 4, p.z, 14, emo(3), 3.4, { a: Math.PI / 2, sp: .9, g: .02, life: 34 }); },
  twister: () => { sfx('wind'); add({ k: 'twist', x: p.x, y: 0, z: p.z, life: 38, m: p.m, own: 1 }); burst(p.x, 6, p.z, 20, emo(p.m), 4, { a: Math.PI / 2, sp: 1.1, g: .03, life: 38 }); },
  erupt: () => { quake(true); add({ k: 'pillar', x: p.x + p.dir * 14, y: 0, z: p.z, life: 24, r: 26, h: 130 }); },
  pillars: () => { quake(false); [40, 82, 126, 172].forEach((d, i) => shot({ k: 'pillar', x: p.x + p.dir * d, y: 0, delay: i * 5, life: 22 + i * 5, r: 17, dmg: 11, ky: 5.6, kx: .8, fl: 'lo', stop: 6, pierce: 1 })); },
  geyser: () => { quake(false); [30, 64, 98, 134].forEach((d, i) => shot({ k: 'geyser', x: p.x + p.dir * d, y: 0, delay: i * 5, life: 24 + i * 5, r: 16, dmg: 6, ky: 5, kx: .4, fl: 'lo', stop: 4, pierce: 1 })); },
  tear: () => { const [x, y] = muzzle(); shot({ k: 'tear', x, y, vx: p.dir * 7, kx: .9 }); },
  tearHi: () => { const [x, y] = muzzle(); shot({ k: 'tear', x, y: y + 8, vx: p.dir * 7.4, kx: .9, ky: 0 }); },
  spread: () => { const [x, y] = muzzle(); kick(3); for (let i = -1; i < 2; i++) shot({ k: 'tear', x, y: y + i * 5, z: p.z + i * 3, vx: p.dir * 7.6, vy: i * .9, vz: i * .75, r: 8, dmg: 6, kx: 3.2, ky: 2.6, fl: 'k', pierce: 1, stop: 5, life: 46 }); },
  spreadDn: () => { muzzle(); for (let i = 0; i < 3; i++) shot({ k: 'tear', x: p.x + p.dir * 24, y: p.y + 30, vx: p.dir * 7, vy: -p.y / 26 + .6 - i * 1.3, z: p.z + (i - 1) * 5, r: 9, dmg: 6, kx: .8, ky: 2.6, stop: 5 }); },
  tearDn: () => { const e = near(220), dy = e ? clamp((e.y + 22 - p.y - 32) / Math.max(4, Math.abs(e.x - p.x) / 6.4), -7, 3) : -2.6; muzzle(); shot({ k: 'tear', x: p.x + p.dir * 30, y: p.y + 32, vx: p.dir * 6.4, vy: dy, z: p.z, vz: e ? clamp((e.z - p.z) / 14, -1.2, 1.2) : 0, dmg: 4, r: 9, kx: .6, ky: 2.5 }); },
  orb: () => { sfx('splash'); sfx('shot'); ring(p.x + p.dir * 40, p.y + 26, p.z, EMO[2].l, 26, 14, 1.1); shot({ k: 'orb', x: p.x + p.dir * 40, y: p.y + 24, vx: p.dir * 1.25, r: 19, dmg: 4, life: 150, rehit: 14, kx: .5, ky: 0, stop: 3, pierce: 1 }); },
  rain: () => { sfx('thunder'); kick(2, .2, EMO[2].l); const e = near(260); shot({ k: 'cloud', x: e ? e.x : p.x + p.dir * 110, y: 0, z: e ? e.z : p.z, tgt: e && e.id, life: 130, r: 0, dmg: 0 }); },
  trap: () => { sfx('splash'); const X = p.x + p.dir * 58; ring(X, 0, p.z, EMO[2].c, 60, 20); shots = shots.filter(s => s.k !== 'trap'); shot({ k: 'trap', x: X, y: 0, life: 190, r: 26, dmg: 2, rehit: 15, kx: 0, ky: 0, stop: 2, fl: 'o', pierce: 1 }); },
  needles: () => { sfx('shot'); const e = near(150); for (let i = 0; i < 3; i++) shot({ k: 'needle', x: (e ? e.x : p.x + p.dir * 50) + rnd(-26, 26), y: Math.max(p.y, 60) + 60 + rnd(20), z: (e ? e.z : p.z) + rnd(-8, 8), vy: -9, vx: p.dir * .8, r: 9, dmg: 3, ky: 0, kx: .4, life: 40, fl: 'o', stop: 2 }); },
  quakeBack: () => { p.dir = -p.dir; quake(false); p.dir = -p.dir; }, quake3: () => { quake(false); ring(p.x, 0, p.z, EMO[3].l, 70, 18); },
  meteor: () => { quake(true); boom(3); for (let i = -2; i < 3; i++) add({ k: 'pillar', x: p.x + i * 26, y: 0, z: p.z + Math.abs(i) * -3, life: 20 + (2 - Math.abs(i)) * 5, r: 15, h: 120 - Math.abs(i) * 26 }); },
  palm: () => { const X = p.x + p.dir * 46; sfx('boom'); for (let i = 0; i < 3; i++) ring(X + p.dir * i * 12, p.y + 42, p.z, i ? EMO[0].c : '#ffffff', 26 + i * 9, 12 + i * 3, 1.5); burst(X, p.y + 42, p.z, 18, emo(0), 6, { a: p.dir > 0 ? 0 : Math.PI, sp: .5, g: .02 }); },
  ctrFx: () => { sfx('guard'); ring(p.x, p.y + 32, p.z, EMO[0].l, 40, 22, 1); },
  roar: () => { sfx('boom'); sfx('thunder'); kick(9, .3, EMO[1].c); for (let i = 0; i < 4; i++) ring(p.x, p.y + 40, p.z, i % 2 ? EMO[1].l : EMO[1].c, 50 + i * 22, 14 + i * 5, .8); p.rage = 240; },
  wave: () => { sfx('boom'); shot({ k: 'wave', x: p.x + p.dir * 44, y: 0, vx: p.dir * 4.6, life: 46, r: 15, dmg: 10, ky: 5.2, kx: 1.4, fl: 'lo', stop: 7, pierce: 1 }); },
  beam: () => { sfx('thunder'); sfx('splash'); kick(5, .2, EMO[2].l); shot({ k: 'beam', x: p.x + p.dir * 132, y: p.y + 42, life: 34, r: 122, zr: 15, hr: 16, dmg: 3, rehit: 5, kx: .7, ky: 0, stop: 2, pierce: 1 }); },
  decoy: () => { shot({ k: 'decoy', x: p.x, y: 0, life: 44, r: 40, dmg: 0 }); ring(p.x, p.y + 26, p.z, EMO[2].l, 40, 16, 1); for (let i = 1; i < 5; i++) ghosts.push(mkGhost(p.x - p.dir * i * 20, p.y, 8 + i * 3)); p.x = clamp(p.x - p.dir * 100, 20, WORLD - 20); p.y = Math.max(p.y, 12); p.vy = 2.6; p.after = 8; },
  volley: () => { const X = p.x + p.dir * 48, Y = p.y + 41; sfx('shot'); shot({ k: 'tear', x: X - p.dir * 22, y: Y + rnd(-9, 9), z: p.z + rnd(-5, 5), vx: p.dir * rnd(7, 9), vy: rnd(-.5, .5), vz: rnd(-.5, .5), r: 9, dmg: 3, kx: .5, ky: 0, stop: 2, life: 40 }); ring(X, Y, p.z, EMO[2].l, 11, 6, 1.2); },
  boomer: () => { sfx('wind'); shot({ k: 'fan', x: p.x + p.dir * 40, y: p.y + 36, vx: p.dir * 7.4, life: 84, r: 17, dmg: 3, rehit: 9, kx: .3, ky: 1.6, stop: 2, pierce: 1 }); },
  gust: () => { sfx('wind'); for (let i = 0; i < 3; i++) add({ k: 'twist', x: p.x + p.dir * (30 + i * 40), y: 0, z: p.z, life: 26 + i * 6, m: 3 }); burst(p.x + p.dir * 50, 6, p.z, 26, emo(3), 6, { a: p.dir > 0 ? .5 : Math.PI - .5, sp: .6, g: .01, life: 34 }); },
  hookline: () => add({ k: 'hook', x: p.x, y: p.y + 32, z: p.z, dir: p.dir, life: 14, len: 150 }),
  blink: () => {
    const e = near(230, true), x0 = p.x; if (e) { p.dir = e.x >= p.x ? 1 : -1; p.x = clamp(e.x - p.dir * 30, 24, WORLD - 24); p.z = e.z + .5; p.y = Math.max(0, e.y - 4); p.vy = p.y > 0 ? 1.4 : 0; } else p.x = clamp(p.x + p.dir * 120, 24, WORLD - 24);
    for (let i = 0; i < 6; i++) if (p.J) ghosts.push(mkGhost(lerp(x0, p.x, i / 6), p.y, 12 + i * 2)); add({ k: 'streak', x: x0, x1: p.x, y: p.y + 30, z: p.z, life: 12, m: 0 }); sfx('dash');
  },
};

/* ───────── 玩家 ───────── */
function begin(id, o = {}) {
  const mv = MV[id]; dropHeld(); let d = o.d || 0; if (!d) d = hdir();
  if (d) p.dir = d; else { const f = near(90), b = near(46, true); if (!f && b) p.dir = b.x >= p.x ? 1 : -1; }
  const free = mv.mp && p.free; if (free) p.free = 0; else if (mv.mp && scene !== 'train') { if (p.mp < mv.mp) { p.noMp = 30; sfx('no'); return false; } p.mp -= mv.mp; }
  const wasG = p.y <= 0;
  p.loops = 0; p.mashN = 0; p.swN = 0; p.mv = mv; p.t = 0; p.from = p.cur.slice(); p.from[12] = ((p.from[12] + 180) % 360 + 360) % 360 - 180; p.hit = 0; p.seen = {}; p.chg = false; p.chgT = 0; p.rel = false; p.st = 'move'; serial++;
  p.tgt = near(mv.air || p.y > 0 ? 100 : 86); if (!o.keep) p.boost = o.boost || 1; p.addT = 0; if (p.rage > 0 && p.m === 1 && id !== 'aB') p.boost *= 1.3; if (free) p.boost *= 1.5;
  if (mv.air && wasG) { p.vy = 6.5; p.jumps = 1; const e = p.tgt; if (e) p.vx = clamp((e.x - p.dir * 24 - p.x) / 14, -3, 4); sfx('jump'); }
  else if (!wasG) p.vy = Math.max(p.vy, 1) > 3 ? p.vy : 1.1;
  if (wasG && !mv.air) p.vx *= .5;
  if (mv.inv) p.inv = Math.max(p.inv, mv.inv);
  if (mv.n && id !== 'sw') { combo.log.push({ n: mv.n, m: p.m, tr: mv.tr }); if (combo.log.length > 14) combo.log.shift(); if (ST.ls) { ST.ls.log.push({ n: mv.n, m: p.m, tr: mv.tr, tech: mv.tech }); if (ST.ls.log.length > 40) ST.ls.log.shift(); } }
  return true;
}
function changeMask(m, trans, perfect) {
  const kid = null, on_ = !!(p.mv || p.link > 0), cs0 = p.fin ? 1 : Math.min(p.cs || 0, 2); rl_ = trans ? relayOf(m) : null; p.rly = rl_ ? { ...rl_, t: T, from: p.m } : null; p.swr = 0; if (perfect) p.cn = (p.cn || 0) + 1; p.maskT = T; p.aura = p.auraN = perfect ? 84 : trans ? 46 : 74; p.mix = perfect ? [p.m, m] : null; if (!trans) sfx('aura', m); const from = p.pm = p.m, lvl = p.chg ? chgLv() : 0; p.m = m; p.glow = 16; if (scene !== 'title') fire('mask', from, m); sfx('mask', m);
  ring(p.x, 0, p.z, EMO[m].c, trans ? 58 : 44, 20); ring(p.x, 0, p.z, EMO[m].l, trans ? 40 : 28, 14);
  const hy = p.y + 56; for (let i = 0; i < 5; i++) add({ k: 'shard', x: p.x + p.dir * 4, y: hy, z: p.z, vx: rnd(-2.6, 2.6) - p.dir, vy: rnd(1, 4), g: .18, c: rnd() < .6 ? MASKPAL[from].M : MASKPAL[from].m, s: rnd(2, 5), life: rnd(22, 40), a: rnd(9) });
  burst(p.x, p.y + 26, p.z, 16, emo(m), 3.8, { up: 1, g: -.03, life: 34 }); flashA = Math.max(flashA, .14); flashC = EMO[m].c;
  const X = trans && p.cd && p.cd !== 'n' && !locked('x' + m + p.cd) ? 'x' + m + p.cd : 't' + from + m; p.res = null; p.cs = on_ ? Math.max(trans ? 1 : 0, cs0) : 0; if (!trans) p.cd = 'n'; p.fin = false; p.chd = 0; p.ca = 0; p.auN = p.adN = p.afN = 0; if (trans && !kid && locked('t' + from + m)) { p.boost = perfect ? 1.2 : 1; begin('sw', { d: p.dir, keep: 1 }); p.link = 24; p.after = 6; fire('sw', from, m, perfect); if (perfect) { sfx('perfect'); p.mp = Math.min(100, p.mp + 5); } } else if (trans) {
    p.boost = (perfect ? 1 : .8) * (1 + lvl * .35); begin(kid || X, { keep: 1, d: p.dir }); if (kid) compoundGo(kid); else if (X[0] === 'x') p.res = from; p.after = 8;
    fire('sw', from, m, perfect);
    if (perfect) { sfx('perfect'); p.mp = Math.min(100, p.mp + 5); slowT = 9; slowF = .3; ring(p.x, p.y + 28, p.z, '#ffffff', 60, 16, 1); }
  } else { p.boost = 1; begin('sw', { d: p.dir }); }
}
const chgLv = () => p.chgT >= 72 ? 3 : p.chgT >= 40 ? 2 : p.chgT >= 14 ? 1 : 0;
const canCancel = () => !p.held && (!p.mv || p.t >= p.mv.c || (p.hit && p.t >= p.mv.hc - (p.m === 0 && combo.n >= 10 && has('j5') ? 4 : 0) - (cbHas('k03') ? 4 : 0)));
const canSwitch = () => p.held ? false : p.mv ? p.chg || (p.mv.id === 'sw' ? p.t >= 5 : p.t >= p.mv.sw) : true;
const derive = () => (!combo.n || p.swr > 0) && p.st !== 'hurt' && p.st !== 'down' && ((p.mv && p.mv.id !== 'sw') || p.link > 0 || !!p.run || p.st === 'roll');
function act() { // 依優先順序處理輸入緩衝
  let b;
  if ((b = fresh('M', 20)) && canSwitch()) {
    if (b.m === p.m || !ownM(b.m)) { buf.M = null; }
    else { buf.M = null; const tr = derive(), t0 = b.t0 ?? b.t, pf = tr && p.hitAt > 0 && (t0 <= p.hitAt ? t0 >= p.hitAt - 7 : (b.hs ?? 99) <= 15); p.swOk = pf && (b.n ?? 1) === 1; changeMask(b.m, tr, pf); return true; }
  }
  if (p.rcd > 8) buf.L = null; // 剛閃完有一小段空窗，狂按不會接著滾
  if (p.chg) { if (!(p.rcd > 0) && (b = fresh('L', 10))) { buf.L = null; p.mv = null; p.st = 'free'; roll(); return true; } return false; }
  if ((b = fresh('L', 14)) && p.st !== 'roll' && !p.held) { // 閃：出招途中也能閃，空中是衝刺
    if (p.y <= 0) { if (!(p.rcd > 0) && (!p.mv || p.t >= 3 || canCancel())) { buf.L = null; roll(); return true; } }
    else if (canCancel()) { const max = (p.m === 3 ? 2 : 1) + (has('l2') ? 2 : 0); buf.L = null; if (p.dashes < max) { p.dashes++; if (held.l) p.dir = -1; if (held.r) p.dir = 1; begin('lad'); p.vx = p.dir * 6.2; p.vy = 1.6; return true; } } }
  if (!canCancel()) return false;
  const K = KIT[p.m], g = p.y <= 0, mv = p.mv;
  if ((b = fresh('J'))) {
    const a = b.c ? { c: b.c, d: b.c === 'b' ? p.dir : 0 } : aimDir(b.k), s0 = [p.cs, p.fin, p.chd, p.ca, p.auN, p.adN, p.cd, p.cn, p.em]; let id = null, chase = false, tq = null;
    if (b.x) { tq = techOf(a.c); id = tq.id; if (a.c !== 'n') p.cd = a.c; }
    else if (p.pd > 0 && tgtOf()) { id = CHN[p.m].c; p.pd = 0; chase = true; p.cs = 3; p.fin = true; p.chd = 1; }
    else id = pickMv(a.c, g); if (!id) { if (!mv || p.t >= mv.len - 3) buf.J = null; return false; }
    if (mv && mv === MV[id] && b.x && !p.hit && p.t < mv.len - 4) return false;
    buf.J = null; if (begin(id, { d: a.d, boost: tq ? TBOOST[tq.t] * (TX[tq.id] || 1) : 1 })) { p.run = 0; if (tq) techGo(tq); else { p.cn = (p.cn || 0) + 1; p.em = new Set([...(p.em || [])].filter(m => m !== p.m).concat(p.m)); p.swr = (p.swr || 0) + 1; } return true; } [p.cs, p.fin, p.chd, p.ca, p.auN, p.adN, p.cd, p.cn, p.em] = s0;
  }
  return false;
}
function pickMv(c, g) { // 這一下該接哪一招
  const C = CHN[p.m]; if (p.mv && p.mv.id === 'lC' && has('lm2') && c === 'n' && (p.chd || 0) < 3) { const o = p.lastE, e = foes.filter(q => q !== o && live(q) && Math.abs(q.x - p.x) < 260).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (e) { p.chd++; p.lastE = e; return 'lC'; } } if (!g) {
    if (c === 'd' && !p.adN) { p.adN = 1; p.cd = 'd'; return C.ad; } if (c === 'u' && !p.auN) { p.auN = 1; p.cd = 'u'; return C.au; } if (p.ca >= C.air.length) return null;
    if (c === 'f' && p.afN !== 1) { p.afN = 1; p.ca = (p.ca || 0) + 1; p.cd = 'f'; return C.af; } p.cd = 'n'; return C.air[(p.ca = (p.ca || 0) + 1) - 1];
  }
  if (p.run && !p.mv && !ST.ls && !near(54, true)) { // 旁邊有人就照一般連段出招：手機搖桿推到底也算跑
    p.cs = 1; p.fin = false; p.chd = 0; p.cd = 'f'; return KIT[p.m].run; }
  const near_ = p.hit > 0 || T - (p.lastHT ?? -99) < (ST.ls ? 120 : 44);
  if (p.fin) { if (near_ && (p.chd || 0) < 1) { p.chd = (p.chd || 0) + 1; p.cd = 'n'; return C.c; } if (p.mv) return null; resetCh(); }
  const L = C[c], i = Math.min(p.cs || 0, L.length - 1); p.cs = i + 1; p.fin = p.cs >= L.length; p.cd = c; return L[i];
}
const resetCh = keep => { p.cs = 0; p.fin = false; p.chd = 0; p.cd = 'n'; if (!keep) { p.cn = 0; p.em = new Set(); } };
function roll() { // 有推方向就往那邊閃；沒推就往後跳開
  const k = inDir(), v = held.r ? 1 : held.l ? -1 : 0; p.rx = v || (k ? 0 : -p.dir); p.rz = held.d ? 1 : held.u ? -1 : 0; if (p.rx && k) p.dir = p.rx; p.chg = false; resetCh(1); p.mv = null; p.st = 'roll'; p.t = 0; p.inv = Math.max(p.inv, 18); p.after = 12; p.run = 0; p.from = p.cur.slice(); serial++; sfx('roll'); }
function dropHeld() { const e = p && p.held; if (!e) return; p.held = null; e.st = 'air'; e.y = Math.max(e.y, .1); e.vy = 2; e.t = 0; }
function stepMove() {
  const mv = p.mv;
  if (p.chg) {
    p.chgT += has('a0') && T % 3 === 0 ? 2 : 1; const l = chgLv(); if (l > (p.chgL || 0) || p.chgT <= 2) p.chgL = p.chgT <= 2 ? 0 : p.chgL; if (l > (p.chgL || 0)) { p.chgL = l; sfx('charge', l); p.glow = 10; ring(p.x, 0, p.z, EMO[1].c, 30 + l * 14, 14); kick(l * 1.5, l === 3 ? .18 : 0, EMO[1].c); }
    if (p.chgT % 3 === 0) { const a = rnd(TAU), r = rnd(26, 48); add({ k: 'dot', x: p.x + Math.cos(a) * r, y: p.y + 26 + Math.sin(a) * r, z: p.z, vx: -Math.cos(a) * r / 12, vy: -Math.sin(a) * r / 12, g: 0, c: EMO[1].c, s: 1 + l, life: 12 }); }
    p.vy = Math.max(p.vy, -.25); p.vx *= .8; const ix = held.M ? 0 : hdir(); if (ix) { p.dir = ix; p.vx = ix * .5; }
    if (!held.J || p.chgT > 150) {
      const l = chgLv(); p.chg = false; p.rel = true;
      if (l && mv.id[0] === 'a' && /^a([123]|F1)$/.test(mv.id)) { begin('ac' + l); } else p.boost = 1 + l * .5;
    }
    return;
  }
  const slam = mv.slam && p.t === mv.slam && p.y > 0; const dv = mv.dive2 && p.t === 14 && p.y > 0;
  if (slam) p.vy = -11; else if (dv) p.vy = -8; else p.t++;
  if (mv.dive && p.t >= mv.dive && p.t < 30) { if (p.hit) { p.vy = 6; p.vx = p.dir * .8; p.t = 30; p.jumps = Math.min(p.jumps, 1); p.dashes = 0; } else if (p.t === 29 && p.y > 0) p.t = 28; }
  if (mv.id === 'jf' && p.t === 29 && p.mashN >= 2 && p.loops < 3) { p.t = 13; p.loops++; p.mashN = 0; for (const k in p.seen) if (+k.split('_')[0] < 6) delete p.seen[k]; p.glow = 5; buf.J = null; }
  const t = p.t;
  if (mv.chg === t && held.J && !p.rel) { p.chg = true; p.chgT = 0; if (has('ag') && gLv()) { p.chgT = [0, 14, 40, 72][gLv()]; p.chgL = gLv(); sfx('charge', gLv()); p.glow = 14; ring(p.x, 0, p.z, EMO[1].c, 56, 16); p.grudge = 0; } return; }
  // 起手時輕微校正深度與高度，讓連段不會因為幾個像素打空
  const f0 = mv.h[0] ? mv.h[0][0] : 6;
  if (p.tgt && t <= f0 + 1 && p.tgt.st !== 'dead') { const e = p.tgt; if (Math.abs(e.z - p.z) < 32) p.z += clamp((e.z - p.z) * .22, -2.4, 2.4); if (p.y > 0 && !mv.slam && !mv.dive && !mv.dive2 && Math.abs(e.y - p.y) < 64 && e.y > 8) p.y += clamp((e.y - 2 - p.y) * .14, -3.4, 3.4); }
  if ((mv.air || (p.y > 12 && !mv.slam && !mv.dive && !mv.dive2)) && p.tgt && t < f0 && !/^s|lad/.test(mv.id)) { const w = (p.tgt.x - p.x) * p.dir - 24; if (w > 0 && w < 70) p.vx = p.dir * Math.min(5, w / 5); else if (w < 0) p.vx *= .6; }
  if (mv.v) for (const [vt, vx, vy] of mv.v) if (vt === t && !slam) { let s = vx * p.dir; if (vx > 1 && p.tgt && p.y <= 0 && !/^(ac|ar|af|lf|t10|lF3|x[013]|aF[23]|jr)/.test(mv.id)) { const w = (p.tgt.x - p.x) * p.dir; if (w < 20) s *= .25; } p.vx = s; if (vy !== undefined) { p.vy = vy > 4 && p.y > 16 ? vy * clamp(1.1 - p.y / 130, .3, 1) : vy; if (vy > 0) p.y = Math.max(p.y, .1); } }
  if (mv.open && t === mv.open[0] + 1) sfx('umb');
  if (mv.a) for (const q of mv.a) if (q[0] === t && !slam) { add({ k: 'arc', q, m: mv.mm ? mv.mm[mv.a.indexOf(q) % mv.mm.length] : p.m, dir: p.dir, life: (q[8] || 11) + 2, x: p.x, y: p.y, z: p.z, big: p.boost > 1.2 }); sfx('swing', q[4] > 13); }
  if (!mv.a && mv.h[0] && mv.h[0][0] - 1 === t) sfx('swing', false);
  if (mv.ev && mv.ev[t] && !slam) EV[mv.ev[t]](); if (!slam) { fire('tick', mv, t); techTick(mv, t); }
  mv.h.forEach((h, i) => {
    if (t < h[0] || t >= h[0] + h[1]) return;
    { const a = p.x + p.dir * h[2], b = p.x + p.dir * h[3], x0 = Math.min(a, b), x1 = Math.max(a, b); if (!(h[10] || '').includes('p')) { if (swingProps(x0, x1, p.y + h[4], p.y + h[5], p.z, 18, serial + '_' + i, p.dir, h[9] >= 11)) { p.stop = Math.max(p.stop, Math.min(6, h[9])); kick(3); p.hit++; } reflect(x0, x1, p.y + h[4], p.y + h[5], p.z); } }
    for (const e of foes) {
      if (p.seen[i + '_' + e.id] || e.st === 'dead' || e.st === 'held' || e.inv > 0) continue; const fl = h[10] || '';
      if (e.st === 'down' && !(fl.includes('o') && e.otg < 2)) continue;
      const dx = (e.x - p.x) * p.dir, w = 9 * e.sc, dz = fl.includes('A') ? 34 : fl.includes('p') ? 40 : 17;
      if (dx + w < h[2] || dx - w > h[3] || Math.abs(e.z - p.z) > dz) continue;
      const lo = p.y + h[4], hi = p.y + h[5]; if (e.y > hi || e.y + 60 * e.sc < lo) continue;
      p.seen[i + '_' + e.id] = 1;
      if (fl.includes('p')) { e.pull = { x: p.x + p.dir * 34, z: p.z, t: 16 }; }
      const dir = fl.includes('A') ? (e.x >= p.x ? 1 : -1) : p.dir;
      strike(e, { dmg: h[6], kx: h[7], ky: h[8], stop: h[9], fl, dir, mul: p.boost, m: mv.mm ? mv.mm[i % mv.mm.length] : p.m, id: mv.id, ml: 1, yy: clamp(p.y + (h[4] + h[5]) / 2 + 4, e.y + 14, e.y + 50) });
      p.hit++; p.hitAt = T; p.hs = 0; p.stop = Math.max(p.stop, HS(h[9])); p.mp = Math.min(100, p.mp + mpHit(mv) * (1 + .25 * bn('mp'))); if (!mv.tr) combo.masks.add(p.m); p.jumps = Math.min(p.jumps, 1); p.dashes = 0; fire('hit', mv, e, h); relayHit(); if (p.res != null && mv.id[0] === 'x') residue(e);
      if (p.y > 0 && mv.air && !mv.slam) { p.vy = 1.5; }
    }
  });
  if (p.mv === mv && t >= mv.len) endMove();
}
function endMove() { const mv = p.mv; p.link = mv && (mv.id !== 'sw' || p.cn > 0) ? 24 : 0; p.mv = null; p.st = 'free'; p.boost = 1; p.cur[12] = ((p.cur[12] + 180) % 360 + 360) % 360 - 180; }
function posePlayer() {
  p.ub = p.m === 2 && !p.mv && p.y <= 0 && p.st === 'free' && !p.run; if (p.ub) { p.uo = 212 - p.cur[5]; p.ubT = (p.ubT || 0) + 1; } else { p.uo = 0; p.ubT = 0; } p.slump = lerp(p.slump || 0, !p.mv && p.y <= 0 && p.st === 'free' ? (p.run ? .5 : 1) : 0, p.mv ? .5 : .12);
  const mv = p.mv; let tg;
  if (mv) {
    let i = 0; while (i < mv.k.length && mv.k[i][0] < p.t) i++; const b = mv.k[Math.min(i, mv.k.length - 1)], a = i ? mv.k[i - 1] : [0, p.from]; let f = clamp((p.t - a[0]) / Math.max(1, b[0] - a[0]), 0, 1); f = 1 - (1 - f) * (1 - f);
    const end = mv.id === 'sw' && i === mv.k.length - 1 ? P['idle' + p.m] : b[1]; p.cur = a[1].map((v, n) => lerp(v, end[n], f)); if (p.chg) { const j = Math.sin(T * 1.9) * (1 + chgLv()); p.cur[4] += j * 2; p.cur[5] += j * 3; p.cur[0] += Math.sin(T * 2.6) * chgLv() * .5; p.cur[2] -= chgLv() * 3; }
    return;
  }
  if (p.st === 'roll') { const f = p.t / 24; tg = P.roll.slice(); tg[12] = f * (p.rx && p.rx !== p.dir ? -360 : 360); p.cur = p.cur.map((v, n) => n === 12 ? tg[12] : lerp(v, tg[n], .5)); return; }
  let r = .34; const base = p.bare ? P.bare : P['idle' + p.m], wk = P['wk' + p.m];
  if (p.st === 'hurt') { tg = p.t < 12 ? P.hurtA : P.idle1; r = .5; } else if (p.st === 'down') { tg = p.y > 0 ? P.air : p.t < 26 ? P.lie : P.getup; r = .4; }
  else if (p.y > 0) { tg = p.vy > 0 ? P.rise : P.fall; if (p.m === 2 && p.vy < 0) tg = P.floatP; }
  else if (p.landT > 0) { tg = P.land; r = .6; }
  else if (p.mvg) { const run = !!p.run; { const o = Math.floor(p.ph / Math.PI + .5); p.ph += run ? .3 : .19; if (Math.floor(p.ph / Math.PI + .5) !== o) sfx('step'); } tg = walkPose(wk, p.ph, run ? 50 : 25, run ? [36, 38, 40, 30][p.m] : 7, run ? 8 : 4); if (run) { const q = Math.sin(p.ph * 2) * 7; if (p.m === 2) { tg[4] = -11 + q; tg[5] = -2; } else { tg[4] = -52 + q; tg[5] = -34 + q * 1.6; } tg[6] = -40 - q; tg[7] = -22 - q * 1.6; tg[3] -= 12; } r = .4; }
  else { // 站著不動：重心靠後，只有呼吸和垂手的輕晃
    p.stand = (p.stand || 0) + 1; const ft = p.bare ? 0 : p.stand % 420, toy = ft > 330 && ft < 396; tg = (toy ? P['toy' + p.m] : base).slice(); const s = Math.sin(T * .034), s2 = Math.sin(T * .034 - 1.1), s3 = Math.sin(T * .017); if (p.m === 1) { tg[2] += Math.sin(T * .07) * 3; tg[4] += Math.sin(T * .07) * 5; } if (p.m === 3 && !toy) { const h = Math.abs(Math.sin(T * .085)); tg[1] += h * 3.4; tg[4] -= h * 12; tg[6] += h * 12; tg[11] -= h * 10; } tg[2] += s * 1.3 + s3; tg[3] -= s2 * 1.6 - s3 * 2.4; tg[4] += s2 * 2.6; tg[5] += Math.sin(T * .034 - 1.7) * 4.5; if (p.m === 1) { tg[6] += s2 * 3; tg[7] += Math.sin(T * .034 - 1.9) * 5; } r = toy ? .1 : p.stand < 26 ? .11 : .15; }
  if (p.mvg || p.mv || p.y > 0) p.stand = 0;
  if (p.st === 'free') { const ac = (p.vx - (p.pvx || 0)) * p.dir; p.swv = (p.swv || 0) * .93 - (p.sw || 0) * .035 - ac * 3.4; p.sw = clamp((p.sw || 0) + p.swv, -46, 46); const k = p.y > 0 ? .5 : 1; tg[4] += p.sw * k; tg[5] += p.sw * 1.5 * k; if (p.m === 1 || p.run || p.y > 0) { tg[6] += p.sw * .9 * k; tg[7] += p.sw * 1.4 * k; } } else p.sw = p.swv = 0; p.pvx = p.vx;
  p.cur[12] = ((p.cur[12] + 180) % 360 + 360) % 360 - 180;
  p.cur = p.cur.map((v, n) => lerp(v, tg[n], r));
}
function updPlayer() {
  cbTick(); p.aura > 0 && p.aura--; p.glow > 0 && p.glow--; p.flash > 0 && p.flash--; p.noMp > 0 && p.noMp--;
  if (p.stop > 0) { p.stop--; for (const k in buf) if (buf[k]) buf[k].t++; return; } // 定格期間按的鍵不會過期
  p.hs = (p.hs ?? 99) + 1; p.inv > 0 && p.inv--; p.pd > 0 && p.pd--; if (p.link > 0) p.link--; else if (!p.mv && p.st === 'free' && p.y <= 0 && !p.stop) resetCh(); p.landT > 0 && p.landT--;
  p.mp = Math.min(100, p.mp + (scene === 'train' ? .5 : .025));
  p.rage > 0 && p.rage--; const ix = held.M ? 0 : (held.r ? 1 : 0) - (held.l ? 1 : 0), iz = held.M ? 0 : (held.d ? 1 : 0) - (held.u ? 1 : 0); p.mvg = false;
  if (p.st === 'hurt' || p.st === 'down') {
    p.t++; if (p.y <= 0) p.vx *= .86; if (p.st === 'hurt' && p.t > 20) p.st = 'free'; if (p.st === 'down' && p.y <= 0 && p.t > 44) { p.st = 'free'; p.inv = 40; } if (p.st === 'down' && p.y > 0) p.t = Math.min(p.t, 10);
  } else if (!act()) {
    if (p.mv) stepMove();
    else if (p.st === 'roll') { p.t++; const q = p.t < 16 ? 4.6 : 2; p.vx = p.rx * q * (p.rz && p.rx ? .8 : 1); p.z += p.rz * q * .55; if (p.t > 23) { p.st = 'free'; p.rcd = p.pd > 0 ? 0 : 16; p.link = 12; p.cur[12] = 0; } }
    else {
      const K = KIT[p.m]; p.st = 'free'; if (p.run && ix !== p.run) p.run = 0;
      if (p.y <= 0) {
        { const s = (p.run ? K.run_ : K.spd) * (p.echo && p.echo.m === 3 && has('ch') || cbHas('k03') ? 1.25 : 1); p.vx = lerp(p.vx, ix * s, .5); p.z += iz * s * .62; if (ix) p.dir = ix; p.mvg = !!(ix || iz); if (p.run && T % 7 === 0) { burst(p.x - p.dir * 6, 1, p.z, 3, ['#9db4e8', '#dbe8ff'], 2, { a: Math.PI / 2, sp: .9, s: 2 }); } }
      } else { p.vx = lerp(p.vx, ix * (p.m === 3 ? 2.6 : 2.1), ix ? .12 : .02); p.z += iz * .9; if (ix) p.dir = ix; }
    }
  }
  // 物理
  if (p.mv && p.y <= 0 && !p.chg) p.vx *= .86; if (p.mv && p.y > 0 && !p.mv.dive2 && !p.mv.dive) p.vx *= .965;
  if (!p.mv && ix) { cons.l = cons.r = false; } p.x = clamp(p.x + p.vx, 18, WORLD - 18); p.z = clamp(p.z, 172, 258);
  if (p.y > 0 || p.vy > 0) {
    const mv = p.mv, hang = mv && !mv.slam && p.vy < 2 && !mv.dive && !mv.dive2; const flt = p.vy < 0 && held.L && (!mv && p.m === 2 || p.m === 3 && has('lh') && !(mv && (mv.slam || mv.dive || mv.dive2)));
    p.vy -= p.chg ? 0 : hang ? .13 : flt ? .06 : .33; if (p.y > 140 && p.vy > 0) p.vy *= .72; if (p.y > 185) p.vy = Math.min(p.vy, -1.5); p.y += p.vy;
    if (p.y <= 0) { p.y = 0; p.vy = 0; p.jumps = 0; p.dashes = 0; burst(p.x, 0, p.z, 6, ['#9db4e8', '#dbe8ff'], 2.4, { a: Math.PI / 2, sp: 1.3, s: 2 }); if (mv && (mv.air || mv.land) && !mv.slam && p.t > 4) { const h = p.hit; endMove(); p.link = 24; p.landT = h ? 3 : 7; p.vx *= .4; sfx('land'); } else if (!mv) { p.landT = 5; sfx('land'); } }
  } else { p.jumps = 0; p.dashes = 0; p.ca = 0; p.auN = p.adN = p.afN = 0; }
  posePlayer();
  const o = p.mv && p.mv.open; p.open = lerp(p.open, (o && p.t >= o[0] && p.t <= o[1]) || (p.m === 2 && !p.mv && ((p.y > 0 && p.vy < 0))) ? 1 : 0, p.mv ? .45 : .25);
  if (p.rcd > 0) p.rcd--;
  if (p.after > 0) { p.after--; if (p.after % 3 === 0 && p.J) ghosts.push(mkGhost(p.x, p.y, 13)); }
  if (p.glow && T % 3 === 0) add({ k: 'dot', x: p.x + rnd(-9, 9), y: p.y + rnd(4, 40), z: p.z - 1, vx: rnd(-.3, .3), vy: rnd(.4, 1.1), g: -.01, c: EMO[p.m].c, s: rnd(1, 2.6), life: rnd(16, 30) });
}
function mkGhost(x, y, life, gm = p.m) { const c = mkC(BW, BH), g = c.getContext('2d'); g.drawImage(p.cv, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = EMO[gm].c; g.fillRect(0, 0, BW, BH); return { c, x, y, z: p.z, dir: p.vd || p.dir, t: 0, life }; }
function perfectDodge(e) { // 完美閃避：時間變慢，接著按攻會直接追到對方面前
  if (T - (p.pdT ?? -99) < 50) return; p.pdT = T; p.pd = 70; p.pdE = e && e.hp > 0 ? e : null; slowT = 40; slowF = .35; p.mp = Math.min(100, p.mp + 20); p.inv = Math.max(p.inv, 24); p.rcd = 0; scAdd('dodge', 200); if (bn('dodge')) p.hp = Math.min(100, p.hp + 8 * bn('dodge')); sfx('perfect'); ring(p.x, p.y + 28, p.z, '#ffffff', 58, 18, 1); ring(p.x, 0, p.z, EMO[p.m].c, 74, 20); add({ k: 'word', s: '閃過', x: p.x, y: p.y + 78, z: p.z, c: '#ffffff', life: 44 }); }
function hurtPlayer(dmg, dir, heavy, e) {
  if (p.mv && p.mv.ctr && p.t >= p.mv.ctr[0] && p.t <= p.mv.ctr[1]) { p.dir = -dir; if (e) { e.st = 'hurt'; e.t = 0; e.stun = 40; } sfx('perfect'); slowT = 16; slowF = .3; flashA = .35; flashC = EMO[0].l; begin('jBx', { d: -dir }); fire('ctr', e); add({ k: 'word', s: '反擊', x: p.x, y: p.y + 74, z: p.z, c: EMO[0].l, life: 40 }); return; }
  if (p.inv > 0 && (p.st === 'roll' || p.mv && p.mv.id === 'lad') && !stBusy()) { perfectDodge(e); fire('evade', e); }
  if (p.inv > 0 || p.st === 'down' || scene === 'title' || stBusy()) return;
  if (p.chg && has('a4')) { p.hp = Math.max(1, p.hp - dmg / 2); p.chgT = [14, 40, 72, 100][chgLv()]; p.inv = 14; p.glow = 12; sfx('charge', 3); kick(6, .2, EMO[1].c); ring(p.x, p.y + 30, p.z, EMO[1].c, 54, 16, 1); add({ k: 'word', s: '更氣了', x: p.x, y: p.y + 86, z: p.z, c: EMO[1].l, life: 34 }); return; }
  if (p.bf.ward > 0) { p.bf.ward = 0; p.inv = 40; sfx('perfect'); ring(p.x, p.y + 32, p.z, '#ffe9a0', 54, 18, 1); add({ k: 'word', s: '平安', x: p.x, y: p.y + 78, z: p.z, c: '#ffe9a0', life: 40 }); return; }
  if (cbHas('k12')) dmg *= .65; dmg *= opt.easy ? .55 : ST.on ? [1, 1.15, 1.25, 1.35, 1][ST.ch] : INF ? infTake() : 1.25; p.hp -= dmg; if (scOn()) SC.hurt++; if (p.hp <= 0 && !p.rev && has('ci')) { p.rev = 1; p.hp = 35; p.inv = 100; dropHeld(); p.mv = null; p.chg = false; p.st = 'free'; p.stop = 8; hurtT = 24; sfx('brk'); sfx('boom'); kick(12, .4, '#ffffff'); slowT = 30; slowF = .3; for (let i = 0; i < 26; i++) add({ k: 'shard', x: p.x, y: p.y + 50, z: p.z, vx: rnd(-5, 5), vy: rnd(1, 6), g: .18, c: i % 3 ? MASKPAL[p.m].M : MASKPAL[p.m].m, s: rnd(3, 7), life: rnd(40, 70), a: rnd(9) }); for (let i = 0; i < 3; i++) ring(p.x, 20, p.z, i % 2 ? '#ffffff' : EMO[p.m].c, 80 + i * 30, 18 + i * 5, .5); area(p.x, p.z, 130, { dmg: 10, kx: 5, ky: 4.4, stop: 10, fl: 'k' }, 60); wd('碎了', p.m); return; } p.flash = 4; hurtT = 24; kick(heavy ? 8 : 4, .16, '#ff2030'); sfx('hurt', 0, p.x); impact(p.x, p.y + 30, p.z, 1, false, dir); if (cbHas('k12') && !heavy && p.hp > 0) { fire('took', dmg, 1); return; } if (p.mv && (p.mv.armor || p.m === 1 && !heavy && /^a[123]$/.test(p.mv.id) && has('ah')) && p.hp > 0) { fire('took', dmg, 1); return; }
  resetCh(); p.mv = null; p.chg = false; p.stop = 6; p.t = 0; p.run = 0; p.boost = 1; p.vx = dir * (heavy ? 3.4 : 1.8);
  if (heavy || p.y > 0 || p.hp <= 0) { p.st = 'down'; p.vy = 3.6; p.y = Math.max(p.y, .1); } else p.st = 'hurt';
  if (infRevive()) return; if (p.hp <= 0) { p.hp = 0; if (scene === 'battle') { scene = 'over'; onEnd(false); } else p.hp = 100; } else fire('took', dmg);
}

/* ───────── 敵人 ───────── */
function strike(e, a) {
  if (wardHit(e, a) || foeGuard(e, a)) return; a = armHit(e, a);
  // 盾牌仔：正面輕攻擊會被擋，重擊、往上打、背後可破防
  if (e.sh && !a.env && !/[HA]/.test(a.fl) && (a.dir > 0 ? e.dir < 0 : e.dir > 0) && e.y <= 0 && /idle|atk|block/.test(e.st)) {
    if (a.stop >= 9 || /[ls]/.test(a.fl)) { e.sh = 0; e.brk = 420; debris(e.x, 34, e.z, 14, ['#a83a34', '#e6e4dc', '#6b7176'], 5); sfx('brk', 0, e.x); add({ k: 'word', s: '破防', x: e.x, y: e.y + 78, z: e.z, c: '#ffd9a0', life: 40 }); slowT = 8; slowF = .4; }
    else { e.st = e.st === 'atk' ? 'atk' : 'block'; if (e.st === 'block') { e.t = 0; e.gd = (e.gd || 0) + 1; } e.vx = a.dir * 1.6; e.stop = 4; e.flash = 0; sfx('shield', 0, e.x); burst(e.x - a.dir * 16, e.y + 36, e.z + 1, 7, ['#ffffff', '#ffe9a0', '#c9d2d4'], 4); add({ k: 'num', s: '擋', x: e.x, y: e.y + 62, z: e.z, m: a.m, life: 24 }); if (e.gd >= 4 && e.st === 'block') { e.gd = 0; e.st = 'atk'; e.at = 'bash'; e.t = 8; e.wind = 18; e.did = 0; } return; }
  }
  if (!a.env && p.bf.atk > 0) a = { ...a, mul: (a.mul || 1) * ATKUP }; tgt = e; tgtT = 150; if (!a.env) { p.lastE = e; p.lastHT = T; cbHit(e); if (a.k && !a.sk && p.mv && p.mv.tr) { p.hit++; p.hitAt = T; p.hs = 0; relayHit(); } } /* 派生放出來的水柱、淚彈打中，也算這一招打中 */ { const k = skMul(a) * (e.slow > 0 ? 1.2 : 1) * emMul(e, a) * cbMul() * roleMul(e, a) * infMul(e, a); if (k !== 1) a = { ...a, mul: (a.mul || 1) * k }; }
  const sc = Math.max(p.mv && p.mv.tech ? .75 : .35, 1 - combo.n * .012), d = Math.max(1, Math.round(a.dmg * (a.mul || 1) * sc)), hv = a.stop >= 8, fl = a.fl, y = a.yy || e.y + 28;
  const kb = e.st === 'bub' && (a.m === 2 || a.stop <= 3 && a.m !== 1) && !a.env && !(fl.includes('p')), t0 = e.t; e.hp -= d; if (e.floor && e.hp < e.floor) e.hp = e.floor; if (e.frail && scene === 'train') { e.frail = 0; fire('kill', e, a); } fire('struck', e, a); e.flash = 3; e.stop = a.ml ? HS(a.stop) : a.stop; if (fl.includes('t')) e.mis = { t: 40, hit: {} };
  if (fl.includes('H') || (e.boss && e.st === 'atk' && e.t >= e.wind && e.hp > 0)) { if (e.boss) e.stop = Math.min(e.stop, 4); } else if (e.st === 'atk' && e.hvy && !hv && !/[lkws]/.test(fl)) { e.stop = 2; }
  else {
    const air = e.y > 0 || e.st === 'air' || e.st === 'down', wt = e.hvy ? .82 : 1; if (e.st === 'down') e.otg++; e.dir = -a.dir; e.vx = a.kx * a.dir * wt; e.t = 0; e.bnc = fl.includes('b') ? 1 : 0; e.wall = fl.includes('w') ? 1 : 0;
    if (a.ky < 0 && fl.includes('G') && e.y <= 6) { e.st = 'hurt'; e.stun = 66; } else if (a.ky < 0) { if (e.y > 6) { e.st = 'air'; e.vy = a.ky; e.bnc = 1; } else { e.st = 'air'; e.vy = 4.4; e.y = Math.max(e.y, .1); } }
    else if (a.ky > 0 && (air || /[lkbw]/.test(fl) || a.ky >= 3)) { e.st = 'air'; e.vy = a.ky * wt * Math.max(.72, 1 - e.j * .012) * (e.y > 16 ? clamp(1.12 - e.y / 135, .3, 1) : 1); e.y = Math.max(e.y, .1); }
    else if (air) { e.st = 'air'; e.vy = e.y > 105 ? 1.2 : 2.2; e.y = Math.max(e.y, .1); }
    else { e.st = 'hurt'; e.stun = fl.includes('S') ? 70 : hv ? 34 : 25; e.alt = !e.alt; }
    if (e.st === 'air') e.j++;
    if (kb) { e.st = 'bub'; e.vx = e.vy = 0; e.t = Math.max(0, t0 - 24); } // 哀的攻擊和小飛彈都不會把水泡打破
  }
  if (e.arB) { e.arB = 0; if (e.y <= 6 && e.hp > 0) { e.st = 'hurt'; e.stun = 80; e.y = 0; e.t = 0; } } emStun(e);
  const hx = a.ml ? e.x - a.dir * 8 * e.sc : e.x; e.sqz = 8; impact(hx, y, e.z + 1, a.m, hv, a.dir, a.stop < 6); sfx('hit', { h: hv, m: a.m }, e.x);
  { const lv = a.stop >= 9 ? 2 : a.stop >= 6 ? 1 : 0, dr = a.dir || 1; if (/idle|hurt|air|held/.test(e.st)) { const q = e.st === 'air' || e.st === 'held' ? P.air : e.alt ? P.hurtA : P.hurtB; e.cur = e.cur.map((v, n) => n === 12 ? v : lerp(v, q[n], e.boss && e.st === 'atk' ? 0 : lv > 1 ? .95 : a.ml ? .55 : .4)); } // 定格時就已經折成受擊姿勢
    flesh(e, y, dr, lv, a.m, hx); if (lv) sfx('slice', lv, e.x); e.sv = lv > 1 ? 5 : lv ? 2.4 : 1;
    if (a.ml && lv) punchCam(dr, lv > 1 ? 3 : .8); if (lv > 1) { kick(3 + a.stop * .32); if (a.ml && T - impT > 42) { impT = T; impF = 5; } } if (lv > 1 && a.stop >= 12 && T - (strike.z || -99) > 40) { strike.z = T; zoom = .022; if (MX) MX.duck(); } }
  add({ k: 'num', s: d, x: e.x + rnd(-8, 8), y: e.y + 62, z: e.z, m: a.m, big: hv, sm: a.stop < 6, life: hv ? 42 : 26 });
  combo.n++; { const key = a.env ? 'env' : p.mv ? p.mv.id : 's' + p.m; const fr_ = p.scK !== serial ? !combo.seen.has(key) : p.scF; p.scK = serial; p.scF = fr_; scHit(a, fr_, Math.min(d, Math.max(0, e.hp + d))); combo.sc += combo.seen.has(key) ? .6 : 4; combo.seen.add(key); } stat.use[a.m] = (stat.use[a.m] || 0) + d; stat.best = Math.max(stat.best, combo.n); combo.dmg += d; combo.t = 62 + 30 * bn('long'); combo.pop = hv ? 14 : 7; combo.hv = hv; combo.best = Math.max(combo.best, combo.n);
  bossEscape(e, a);
  if (e.hp <= 0 && e.st !== 'held') { if (scene === 'train') e.hp = e.max; else if (e.st !== 'dying') { e.dying = 1; fire('kill', e, a); if (e.st !== 'air') { e.st = 'air'; e.vy = 4; e.y = .1; e.vx = a.dir * 3; } if (foes.filter(q => q.hp > 0).length === 0) { sfx('ko'); const big = e.boss || e.elite; slowT = big ? 16 : 6; slowF = big ? .32 : .42; flashA = big ? .5 : .22; } } }
}
function updFoe(e) {
  e.flash > 0 && e.flash--; if (e.stop > 0) { e.stop--; return; } e.inv > 0 && e.inv--; e.t++; if (e.trapT > 0) e.trapT--; wardMind(e); foeMind(e);
  let tg = P['fi_' + e.ty], r = .3; const dx = p.x - e.x, dz = p.z - e.z, ad = Math.abs(dx), left = Math.max(20, cam + 10), right = Math.min(WORLD - 20, cam + W - 10);
  if (e.pull) { e.x += (e.pull.x - e.x) * .24; e.z += (e.pull.z - e.z) * .24; if (e.y > 0) e.vy = Math.max(e.vy, .4); if (--e.pull.t <= 0) { e.pull = null; e.vx = 0; } if (e.st === 'hurt') e.t = 0; }
  if (e.brk > 0 && --e.brk === 0 && e.ty === 's') { e.sh = 1; ring(e.x, 30, e.z, '#ffffff', 26, 12, 1); } if (e.lag > e.hp) e.lag = Math.max(e.hp, e.lag - e.max * .012); else e.lag = e.hp;
  if (e.st === 'block') { e.vx *= .8; tg = P.guard; r = .6; if (e.t > 24) { e.st = 'idle'; e.t = 0; e.gd = 0; } }
  if (e.st === 'held') { if (p.held !== e) { e.st = 'air'; e.vy = 1; } tg = P.air.slice(); tg[12] = e.hr || 0; e.cur = e.cur.map((v, n) => lerp(v, tg[n], n === 12 ? .7 : .35)); return; }
  if (e.st === 'bub') { e.y += (38 + Math.sin(e.t * .09) * 4 - e.y) * .1; e.vx = 0; tg = P.fall.slice(); tg[12] = Math.sin(e.t * .05) * 24; if (e.t > 110) { e.st = 'air'; e.vy = 1; e.t = 0; burst(e.x, e.y + 28, e.z, 14, emo(2), 3); sfx('splash'); } }
  else if (e.st === 'hurt') { e.vx *= .86; tg = e.alt ? P.hurtA : P.hurtB; r = .55; if (e.t > (e.stun || 25)) { e.st = 'idle'; e.t = 0; e.j = 0; } }
  else if (e.st === 'air') {
    if (e.mis) { if (--e.mis.t <= 0) e.mis = null; else for (const q of foes) if (q !== e && !e.mis.hit[q.id] && !/dead|down|held/.test(q.st) && Math.abs(q.x - e.x) < 24 && Math.abs(q.z - e.z) < 18 && Math.abs(q.y - e.y) < 46) { e.mis.hit[q.id] = 1; if (e.burn > 0) q.burn = 200; strike(q, { dmg: 8, kx: 3.4, ky: 4, stop: 8, fl: 'k', dir: Math.sign(e.vx) || p.dir, m: p.m }); if (!e.mis) break; } }
    if (e.flo > 0) { e.flo--; e.vy += .16; } e.vy -= .235 + Math.min(.13, e.j * .0045); e.y += e.vy; e.vx *= .985; tg = P.air.slice(); tg[12] = clamp(-50 - e.vy * 9, -110, 10); r = .35;
    if (e.wall && Math.abs(e.vx) > 2.6 && (e.x + e.vx < left || e.x + e.vx > right)) { e.vx *= -.42; e.vy = 4.2; e.wall = 0; e.stop = 7; kick(7); sfx('boom'); ring(e.x, e.y + 24, e.z, '#dbe8ff', 40, 14, 1.3); burst(e.x, e.y + 24, e.z, 14, ['#dbe8ff', '#8fb0e8'], 4.5); }
    if (e.y <= 0) { e.y = 0; kick(2); sfx('land', 0, e.x); burst(e.x, 1, e.z, 9, ['#9db4e8', '#dbe8ff'], 3.4, { a: Math.PI / 2, sp: 1.2 }); sfx('flop', 0, e.x); if (e.bomb) { e.bomb = 0; sfx('boom'); kick(10, .3, EMO[0].l); add({ k: 'fire', x: e.x, y: 16, z: e.z, r: 54, life: 22 }); for (let i = 0; i < 3; i++) ring(e.x, 0, e.z, i % 2 ? '#fff' : EMO[0].c, 50 + i * 20, 14 + i * 4); area(e.x, e.z, 70, { dmg: 16, ky: 6, stop: 10, m: 0 }, 40); return; } if (e.bnc) { e.bnc = 0; e.vy = 4.7; e.y = .1; ring(e.x, 0, e.z, '#dbe8ff', 34, 12); } else if (e.dying) { die(e); return; } else { e.st = 'down'; e.t = 0; e.vx *= .5; } }
  } else if (e.st === 'down') { e.vx *= .85; tg = P.lie; r = .5; if (e.t > 34) { tg = P.getup; r = .2; } if (e.t > 50) { e.st = 'idle'; e.t = 0; e.j = 0; e.otg = 0; e.inv = 10; e.cool = e.boss || e.elite ? rnd(6, 26) : rnd(24, 64); } }
  else if (e.st === 'atk') foeAttack(e, dx, dz, ad, (q, k) => { tg = q; r = k; });
  else if (e.st !== 'block') {
    e.vx = 0; const on = scene === 'battle' && !stBusy() || (scene === 'train' && opt.fight); e.dir = dx >= 0 ? 1 : -1; let mx = 0, mz = 0;
    const scared = on && p.chg && chgLv() >= 2 && ad < 130 && !e.hvy;
    if (scared) { mx = -e.dir; if (T % 30 === e.id % 30) add({ k: 'num', s: '！', x: e.x, y: e.y + 66, z: e.z, m: 1, life: 26 }); }
    else if (on) {
      e.cool--; const busy = foes.filter(q => q.st === 'atk').length, go = e.cool <= 0 && (busy < (scene === 'battle' && !opt.easy && (ST.on ? ST.ch >= 2 && foes.length > 3 : wave >= 3) ? INF && INF.n > 11 ? 4 : 3 : 2) || e.boss) && p.st !== 'down';
      const K = FK[e.ty], want = go ? K.keep && ad > 60 ? K.keep + e.off : K.far : (K.keep || 78) + e.off, sx = clamp(p.x - e.dir * want, 24, WORLD - 24); mx = Math.abs(sx - e.x) > 6 ? Math.sign(sx - e.x) : 0; const wz = go ? p.z : clamp(p.z + e.off * 2, 174, 256); mz = Math.abs(wz - e.z) > 4 ? Math.sign(wz - e.z) : 0;
      if (go) {
        if (foeAI(e, ad, dz)) mx = mz = 0;
      }
    } else if (scene !== 'title' && !stBusy() && (ad > 190 || e.x < 60 || e.x > WORLD - 60)) { mx = ad > 190 ? Math.sign(dx) : e.x < 60 ? 1 : -1; }
    if (scene === 'train' && !on && combo.t <= 0) e.hp = Math.min(e.max, e.hp + 2);
    { const v = e.sp * (e.slow > 0 ? .4 : 1) * (e.haste > 0 ? 1.4 : 1) * (e.rage ? 1.3 : 1); e.x += mx * v; e.z += mz * v * .6; }
    if (mx || mz) { { const o = Math.floor(e.ph / Math.PI); e.ph += .16 * e.sp; if (e.hvy && e.ty !== 'W' && Math.floor(e.ph / Math.PI) !== o) sfx('heavyStep', 0, e.x); } tg = walkPose(P['fi_' + e.ty], e.ph * (mx * e.dir < 0 ? -1 : 1), e.ty === 'f' ? 36 : 25, 3, 6); r = .5; } else if (e.rise) tg = P.rage; else { tg = P['fi_' + e.ty].slice(); const q = Math.sin(T * .07 + e.id); tg[2] += q * 1.6; tg[3] -= q * 2; tg[4] += q * 2.5; tg[5] += q * 3; tg[1] += e.ty === 'f' ? Math.abs(Math.sin(T * .12 + e.id)) * 2.4 : 0; }
    if (e.sh && (mx || mz)) { tg[4] = 72; tg[5] = 130; }
  }
  e.x = clamp(e.x + e.vx, 16, WORLD - 16); e.z = clamp(e.z, 172, 258);
  for (const q of foes) if (q !== e && q.st === e.st && Math.abs(q.x - e.x) < 16 && Math.abs(q.z - e.z) < 9 && e.st === 'idle') { e.x += (e.x < q.x || (e.x === q.x && e.id < q.id) ? -1 : 1) * .6; e.z += e.id < q.id ? -.4 : .4; }
  e.cur = e.cur.map((v, n) => lerp(v, tg[n], r));
}
function foeHit(e, reach, dmg, heavy, dzMax = 17, hiY = 50) { const f = (p.x - e.x) * e.dir; if (!e.did && f > -10 && f < reach && Math.abs(p.z - e.z) < dzMax && Math.abs(p.y - e.y) < hiY) { e.did = 1; hurtPlayer(dmg, e.dir, heavy, e); return true; } }
const foeArc = (e, r, a0, a1) => { sfx('swing', true, e.x); add({ k: 'arc', q: [0, r * e.sc, a0, a1, 12, 6, 36, .8], m: 4, dir: e.dir, life: 10, x: e.x, y: e.y, z: e.z }); };
function foeAttack(e, dx, dz, ad, pose) {
  const w = e.wind, t = e.t, wind = (q, turn = .6) => { pose(q, .22); if (t < w * turn) e.dir = dx >= 0 ? 1 : -1; }, end = (n, c = 60) => { if (t > n) { e.st = 'idle'; e.t = 0; e.cool = opt.easy ? rnd(c, c + 90) : e.boss ? rnd(c * .3, c * .75) * (e.rage || e.ph3 ? .7 : 1) : e.elite ? rnd(c * .5, c) : rnd(c * .7, c + 50); } };
  if (e.at !== 'leap' || t < w) e.vx *= .8; if (FA[e.at]) return FA[e.at](e, t, w, { pose, wind, end });
  if (e.at === 'punch') { // 二連拳
    if (t < w) wind(P.chg); else if (t < w + 14) pose(P.smashF, .6); else if (t < w + 20) pose(P.crossW, .5); else pose(P.cross, .6);
    if (t === w) { e.vx = e.dir * 3; foeArc(e, 38, -30, 110); } if (t >= w && t < w + 5) foeHit(e, 46, e.dmg, false); if (t === w + 19) { e.did = 0; e.vx = e.dir * 3.4; foeArc(e, 40, 20, 130); } if (t >= w + 20 && t < w + 25) foeHit(e, 48, e.dmg, false); end(w + 46);
  } else if (e.at === 'leap') { // 跳踢：可用閃避或對空招打下來
    if (t < w) wind(P.land); if (t === w) { e.vy = 4.6; e.y = .1; e.vx = e.dir * clamp(ad / 26, 2.4, 5); sfx('jump'); sfx('dash'); }
    if (t > w && e.y > 0) { e.vy -= .24; e.y += e.vy; pose(P.dive, .5); foeHit(e, 36, e.dmg, true, 16, 44); if (e.y <= 0) { e.y = 0; e.vx = 0; e.t = w + 60; burst(e.x, 0, e.z, 6, ['#dfe6e6', '#a9b3b8'], 2.6, { a: Math.PI / 2, sp: 1.2 }); } } else if (t > w) pose(P.land, .5); end(w + 90);
  } else if (e.at === 'bash') { if (t < w) wind(P.guard, .8); else pose(P.thr, .6); if (t === w) { e.vx = e.dir * 5.5; sfx('swing', true); } if (t >= w && t < w + 8 && foeHit(e, 42, e.dmg, true)) { sfx('guard'); e.vx = 0; } end(w + 34, 80); }
  else if (e.at === 'slam') { // 震地：閃開或人在空中就能躲
    if (t < w) wind(P.chgUp); else pose(P.over, .6); if (t === w) { sfx('boom'); kick(7); const X = e.x + e.dir * 28; foeArc(e, 46, 215, 30); ring(X, 0, e.z, '#ffffff', 92, 20); ring(X, 0, e.z, '#c9a53c', 70, 16); add({ k: 'crack', x: X, y: 0, z: e.z, r: 44, life: 60, s: uid++ }); debris(X, 2, e.z, 16, ['#8a8f92', '#dfe6e6'], 4); swingProps(X - 60, X + 60, 0, 40, e.z, 26, 'f' + e.id + T, e.dir, false); if (Math.abs(p.x - X) < 84 && Math.abs(dz) < 34 && p.y < 12) hurtPlayer(e.dmg, e.dir, true, e); } end(w + 44, 80);
  } else if (e.at === 'charge') { // 衝撞：撞空會撞上東西暈住
    if (t < w) { wind(P.chg, .9); if (t % 8 === 0) burst(e.x - e.dir * 14, 1, e.z, 4, ['#dfe6e6', '#a9b3b8'], 3, { a: Math.PI / 2, sp: 1 }); } else if (t < w + 44) { e.vx = e.dir * 5.2; e.ph += .4; const q = walkPose(P.tackle, e.ph, 46, 0, 10); pose(q, .6); foeHit(e, 34, e.dmg, true, 18); if (T % 4 === 0) burst(e.x, 1, e.z, 2, ['#dfe6e6'], 2.6, { a: Math.PI / 2, sp: 1 }); const hitP = props.find(q => q.st === 'ok' && !PK[q.k].hang && Math.abs(q.x - e.x) < 22 && Math.abs(q.z - e.z) < 20), wall = e.x < 24 || e.x > WORLD - 24; if (hitP || wall) { if (hitP) hitProp(hitP, e.dir, true); if (/^atk$/.test(e.st)) { e.st = 'hurt'; e.t = -50; e.vx = -e.dir * 2; kick(8); sfx('boom'); add({ k: 'word', s: '撞暈了', x: e.x, y: 84, z: e.z, c: '#ffe9a0', life: 60 }); } } } end(w + 74, 90);
  } else if (e.at === 'throw') { if (t < w) wind(P.chgUp, .95); else pose(P.over, .5); if (t === w) { sfx('toss', 0, e.x); const n = 34; bots.push({ x: e.x + e.dir * 14, y: 58, z: e.z, vx: clamp((p.x - e.x) / n, -7, 7), vy: (p.y + 30 - 58) / n + .17 * n / 2, vz: (p.z - e.z) / n, t: 0 }); } end(w + 30, 90); }
}
function die(e) { e.st = 'dead'; sfx('die', 0, e.x); stat.ko++; infDie(); scKo(e); gain(e.boss ? 6 : e.elite ? 3 : e.hvy ? 2 : 1); foeDied(e); if (Math.random() < DROP) items.push({ k: pickItem(), x: e.x, y: 10, z: e.z, vx: 0, vy: 3, vz: 0, t: 0 }); for (let i = 0; i < 40; i++) add({ k: 'dot', x: e.x + rnd(-22, 22), y: rnd(0, 14), z: e.z, vx: rnd(-.6, .6), vy: rnd(.3, 2.2), g: -.02, c: ['#0b0d10', '#23292e', '#59646c', '#0b0d10'][i % 4], s: rnd(2, 5), life: rnd(24, 60) }); }

/* ───────── 飛行物 ───────── */
function updShots() {
  for (const s of shots) {
    if (s.delay > 0) { s.delay--; if (!s.delay) { sfx(s.k === 'geyser' ? 'splash' : 'quake', 0, s.x); kick(3); } continue; }
    s.t++; if (s.sk || s.home) skShot(s); s.x += s.vx; s.y += s.vy; s.z += s.vz; s.vy -= s.g;
    if (s.k === 'wave' && s.t % 4 === 1) { add({ k: 'pillar', x: s.x, y: 0, z: s.z, life: 15, r: rnd(9, 15), h: rnd(34, 72) }); burst(s.x, 4, s.z, 2, emo(1), 3, { up: 1.5 }); }
    if (s.k === 'beam') { if (!p.mv || p.mv.id !== 'sA') { s.life = 0; continue; } s.x = p.x + p.dir * 132; s.y = p.y + 42; s.z = p.z; if (s.t % 3 === 0) { kick(2); burst(s.x + s.dir * 122, s.y, s.z, 3, emo(2), 5); } }
    if (s.k === 'fan') { const back = s.t > 20; if (back) { const dx = p.x - s.x, dy = p.y + 36 - s.y; s.vx += clamp(dx * .02, -.62, .62); s.vx = clamp(s.vx, -8, 8); s.y += clamp(dy * .06, -2, 2); s.z += clamp((p.z - s.z) * .08, -1.4, 1.4); if (s.t > 30 && Math.abs(dx) < 16) s.life = 0; } else s.vx *= .93; if (s.t % 3 === 0) add({ k: 'dot', x: s.x, y: s.y + rnd(-10, 10), z: s.z, vx: 0, vy: .3, g: 0, c: EMO[3].c, s: 2, life: 14 }); }
    if (s.k === 'decoy') { if (s.t === s.life - 1) { sfx('splash'); sfx('boom'); kick(5, .15, EMO[2].l); ring(s.x, 0, s.z, EMO[2].l, 70, 20); burst(s.x, 26, s.z, 30, emo(2), 6); for (const e of foes) if (!/dead|held/.test(e.st) && Math.abs(e.x - s.x) < 58 && Math.abs(e.z - s.z) < 30) strike(e, { dmg: 14, kx: 1.4, ky: 5.4, stop: 8, fl: 'l', dir: e.x >= s.x ? 1 : -1, m: 2 }); } continue; }
    if (s.k === 'tear' && s.t % 2 === 0) add({ k: 'dot', x: s.x, y: s.y, z: s.z, vx: -s.vx * .05, vy: rnd(-.3, .3), g: .02, c: EMO[2][s.t % 4 ? 'c' : 'l'], s: 2, life: 10 });
    if (s.k === 'orb' && s.t % 4 === 0) burst(s.x, s.y - 14, s.z, 1, emo(2), 1.4, { s: 2.5 });
    if (s.k === 'cloud') { const e = foes.find(f => f.id === s.tgt && f.st !== 'dead'); if (e) { s.x += clamp(e.x - s.x, -1.6, 1.6); s.z += clamp(e.z - s.z, -1, 1); } if (s.t > 8 && s.t % 5 === 0 && s.t < s.life - 6) shots.push({ id: uid++, k: 'needle', x: s.x + rnd(-30, 30), y: 128, z: s.z + rnd(-9, 9), vx: 0, vy: -8.5, vz: 0, g: 0, r: 10, dmg: 3, life: 30, t: 0, seen: {}, kx: .1, ky: 0, fl: 'o', stop: 2, dir: s.dir, m: 2, mul: s.mul }); }
    if (s.k === 'trap') for (const e of foes) { if (e.st === 'dead' || e.st === 'down' || Math.abs(e.x - s.x) > 84 || Math.abs(e.z - s.z) > 40 || e.y > 50) continue; e.x += clamp((s.x - e.x) * .07, -2.6, 2.6); e.z += clamp((s.z - e.z) * .07, -1.2, 1.2); }
    if ((s.y < 0 && s.vy < 0) || (s.x < cam - 60 || s.x > cam + W + 60) && s.k === 'tear') { s.life = 0; if (s.y < 0) { burst(s.x, 1, s.z, 5, ['#dbe8ff', EMO[2].c], 2.4, { a: Math.PI / 2, sp: 1, s: 2 }); ring(s.x, 0, s.z, EMO[2].c, 11, 9); } continue; }
    if (s.dmg && s.k !== 'ember' && s.k !== 'bottle' && s.k !== 'needle') { const wd = s.k === 'beam' ? s.r : Math.min(s.r, 20); if (swingProps(s.x - wd, s.x + wd, s.y - 10, s.y + (/pillar|geyser|wave/.test(s.k) ? 70 : 14), s.z, 14, 'sh' + s.id, s.dir, false) && !s.pierce) { s.life = 0; continue; } }
    if (s.k === 'ember' && s.t % 3 === 0) add({ k: 'dot', x: s.x, y: s.y, z: s.z, vx: 0, vy: .5, g: 0, c: '#f0a040', s: 3, life: 14 });
    if (s.dmg) for (const e of foes) {
      if (e.st === 'dead' || e.st === 'held' || e.inv > 0 || (e.st === 'down' && !(s.fl.includes('o') && e.otg < 2))) continue; const ls = s.seen[e.id]; if (ls !== undefined && !(s.rehit && s.t - ls >= s.rehit)) continue;
      const tall = s.k === 'pillar' || s.k === 'geyser' ? 90 : s.k === 'wave' ? 50 : s.k === 'trap' ? 46 : 0; if (Math.abs(e.x - s.x) > s.r + 9 * e.sc || Math.abs(e.z - s.z) > (s.zr || s.r * .6 + 9) || e.y > s.y + (s.hr || s.r) + tall || e.y + 60 * e.sc < s.y - (s.hr || s.r)) continue;
      s.seen[e.id] = s.t; strike(e, { ...s, yy: tall ? e.y + 26 : clamp(s.y, e.y + 8, e.y + 44), dir: s.k === 'orb' || s.k === 'tear' ? Math.sign(s.vx) || s.dir : s.dir }); if (!s.sk) p.hitAt = T; if (!s.sk && p.mv && (p.m === 2 || s.k === 'fan' || s.k === 'wave')) p.hit++;
      if (!s.tq && !s.sk && !s.env) { p.mp = Math.min(100, p.mp + 2.4); combo.masks.add(s.m); } if (s.k === 'orb') { e.vx = s.vx * 1.6; } if (!s.pierce) { s.life = 0; burst(s.x, s.y, s.z, 7, s.env ? ['#f0a040', '#ffffff', '#6fa07c'] : emo(s.m), 3); sfx('splash'); break; }
    }
    if (s.k === 'trap' && s.t === s.life - 1) { ring(s.x, 0, s.z, EMO[2].l, 60, 18); for (const e of foes) if (e.st !== 'dead' && Math.abs(e.x - s.x) < 44 && Math.abs(e.z - s.z) < 24) strike(e, { dmg: 8, kx: .4, ky: 5, stop: 7, fl: 'l', dir: s.dir, m: 2 }); }
  }
  const end = shots.filter(s => s.t >= s.life); shots = shots.filter(s => s.t < s.life); for (const s of end) if (!s.sk) fire('gone', s);
}

/* ───────── 每格更新 ───────── */
let demo = null;
function stepDemo() {
  if (!demo || demo.done) return; const d = demo; d.age++; if (d.up && --d.up.n <= 0) { release(d.up.k); d.up = null; } if (d.wait > 0) { d.wait--; return; }
  if (d.pend) { if (serial !== d.ser || ++d.pt > 34) d.pend = false; else return; }
  if (d.i >= d.s.length) { if (((combo.t <= 0 && !p.mv && !shots.length && !queue.length) || d.age > 1500) && ++d.end > (d.pv ? 60 : 30)) { d.done = 1; if (!SNAP) stopDemo(); } return; }
  const k = d.s[d.i]; if (k === 'E') { if (!canCancel()) return; buf.L = { t: T }; d.i++; d.wait = 14; return; } if (k[0] === 'w') { d.wait = +k.slice(1); d.i++; return; }
  if (k[0] === 'G') { const dx = +k.slice(1) - p.x, D = dx > 0 ? 'r' : 'l'; if (Math.abs(dx) < 7) { release('l'); release('r'); d.i++; d.wait = 6; } else if (!p.mv) { if (!held[D]) press(D); p.run = dx > 0 ? 1 : -1; } return; }
  if (k[0] === '!') { if (!(p.mv && p.hit && canSwitch()) || p.stop) { if (!p.mv && (d.tw = (d.tw || 0) + 1) > 90) { d.tw = 0; d.i++; } return; } d.tw = 0; press(k[1]); release(k[1]); d.i++; d.wait = 3; return; }
  const sw = '1234'.includes(k); if (p.stop || p.st === 'hurt') return;
  if (k[0] === 'C') { if (!d.c) { if (!canCancel()) return; press('J'); d.c = 1; return; } if (p.chg && chgLv() >= +k[1] && p.chgT >= [0, 16, 44, 78][+k[1]]) { release('J'); d.c = 0; d.i++; d.wait = 4; } return; }
  if (k[0] === 'H') { if (!d.c) { if (!canCancel()) return; press('J'); d.c = 1; d.ht = 0; return; } if (++d.ht > +k.slice(1)) { d.up = { k: 'J', n: 8 }; d.c = 0; d.i++; } return; }
  if (sw ? !canSwitch() || (p.mv && p.mv.id !== 'sw' && !p.chg && p.t < Math.min(p.mv.c, p.mv.hc)) : !canCancel()) return;
  if (!d.up || d.up.k !== k) release(k); d.ser = serial; d.pend = true; d.pt = 0; d.i++;
  if (/^[<>^v][JX]$/.test(k)) buf.J = { t: T, x: k[1] === 'X', c: { '<': 'b', '>': 'f', '^': 'u', v: 'd' }[k[0]] }; else if ('fudAB'.includes(k)) { buf.J = { t: T, x: true, c: { f: 'n', u: 'u', d: 'd', A: 'f', B: 'b' }[k] }; } else { held[k] = false; press(k); d.up = { k, n: 3 }; }
}
function playDemo(q) { const D = typeof q === 'object' ? q : DEMOS[q], i = 0; preview = D.pv || null; releaseAll(); scene = 'train'; opt.fight = false; useStage(0); p = null; setup('train'); if (D.pos) { p.x = D.pos; p.z = 188; cam = clamp(p.x - W / 2, 0, WORLD - W); } foes.length = 0; if (D.foes) D.foes.forEach(q => addFoe(...q)); else addFoe(457, 212); foes.length || 0; if (!D.foes) addFoe(474, 219); demo = { i: 0, s: D.s.split(' '), wait: 30, age: 0, end: 0, n: D.n, pv: D.pv }; onDemo(); }
function stopDemo() { if (!demo) return; demo = null; preview = null; releaseAll(); if (foes.length < 3) addFoe(clamp(p.x + 120, 60, WORLD - 60), 222, 'b'); onDemo(); }
let tgt = null, tgtT = 0, hurtT = 0;
function tick() {
  T++; for (const q of [p, ...foes, ...shots]) { q.lx = q.x; q.ly = q.y; if (q.sqz > 0) q.sqz--; } ambient(); if (mRel && T - mRel > 9) { if (!mUsed) buf.M = { t: T, m: p.pm }; mUsed = true; mRel = 0; } stepDemo(); updPlayer(); foes.forEach(updFoe); foes = foes.filter(e => e.st !== 'dead'); updShots(); updProps(); updBots(); updMarks(); updSkills(); updCloth(); updHands(); if (tgtT > 0) tgtT--; if (hurtT > 0) hurtT--;
  for (const f of fx) { f.t += fxRate(f); if (f.vx !== undefined) { f.x += f.vx; f.y += f.vy; f.vy -= f.g; if (f.y < 0 && f.g > 0) { if (f.ink) { f.ink = 0; add({ k: 'stain', x: f.x, y: 0, z: f.z, r: rnd(2, 6), life: 90 }); } f.y = 0; f.vy *= -.35; f.vx *= .6; } } if (f.own && p.mv) f.x = p.x; }
  fx = fx.filter(f => f.t < f.life); if (fx.length > 420) fx.splice(0, fx.length - 420);
  ghosts.forEach(g => g.t++); ghosts = ghosts.filter(g => g.t < g.life);
  if (combo.pop > 0) combo.pop--; const hot = foes.some(e => /hurt|air|held|bub/.test(e.st) || e.stop > 0); if (combo.n && !hot && --combo.t <= 0) { onComboEnd(combo); resetCombo(); } else if (!combo.n && !p.mv && ++p.idleT > 90) { combo.log.length = 0; p.idleT = 0; }
  if (ST.on) stTick(); else if (INF && scene === 'battle') infTick(); else if (scene === 'battle' && !foes.length && --waveT <= 0) { const WV = STAGES[stage].w; if (wave >= WV.length) { scene = 'win'; onEnd(true); } else { if (wave) gain(2); parseWave(WV[wave]).forEach((w, i) => { addFoe(clamp(i % 2 ? cam - 30 - i * 14 : cam + W + 30 + i * 14, 20, WORLD - 20), rnd(182, 248), w.ty); setEm(foes[foes.length - 1], w); }); wave++; waveT = 70; { const bs = wave === WV.length; p.hp = Math.min(100, p.hp + (bs ? 50 : 25)); sfx('wave'); add({ k: 'wave', s: bs ? STAGES[stage].boss : '第' + '一二三四五六'[wave - 1] + '波', life: bs ? 110 : 80 }); if (bs) for (const e of foes) { e.x = clamp(cam + W + 30 + (e.ty === 'W' ? 50 : 0), 60, WORLD - 40); if (e.x < cam + W) e.x = cam - 40; e.cool = 110; } } } }
  { // 鏡頭：趕路時人站在偏左三分之一，把前面讓出來；敵人靠近就慢慢移回正中央
    const fight = foes.some(e => e.hp > 0 && !e.tame && Math.abs(e.x - p.x) < W * .72), go_ = ST.on && ST.goal ? ST.gd : ST.on ? 1 : p.dir, e = fight && near(200, true), want = fight ? (e ? clamp((e.x - p.x) * .12, -14, 14) : 0) : go_ * W * .19; camL += clamp((want - camL) * .05, -1.7, 1.7);
    cam += (clamp((ST.fx ?? p.x + camL) - W / 2, 0, WORLD - W) - cam) * .14; }
  if (impF > 0) impF--; shake *= .85; flashA *= .8; if (shake < .4) shake = 0; camVX += -camX * .2; camVX *= .7; camX += camVX; if (Math.abs(camX) < .1 && Math.abs(camVX) < .1) camX = camVX = 0; zoom *= .8; if (zoom < .001) zoom = 0;
}
