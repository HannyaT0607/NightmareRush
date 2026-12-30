// compound.js：複合情緒。派生打中的瞬間再換一張面具，兩種情緒會混在一起
/* 指令：按住「變」，照順序推方向（右喜 下怒 左哀 上樂），每一下都要等上一招打中再推。
   攻 → 變A（派生）→ 變B（打中瞬間）＝複合情緒 k＋兩張面具的號碼 → 變C（打中瞬間，四張都用到）＝五味雜陳
   時機沒抓準就只是普通派生。同一種複合情緒，一套連段只出一次。打完會留下幾秒的增幅 */
const COMP = {
  k01: { n: '冷笑', d: '一步穿過所有人，等你回過頭，他們才一起裂開', b: '傷害提高 25%' },
  k02: { n: '苦笑', d: '八枚笑彈和淚彈一起追出去，自己也恢復一點血量', b: '打中敵人會回血' },
  k03: { n: '狂喜', d: '貼到面前不停連打，一路打上天', b: '出招銜接更快，跑得也更快' },
  k12: { n: '委屈', d: '往左右兩邊爆開，火柱和水柱輪流衝出來', b: '被輕攻擊打到不會中斷，受到的傷害減少 35%' },
  k13: { n: '失控', d: '兩道火龍捲往左右捲過去', b: '打中的敵人會著火' },
  k23: { n: '懷念', d: '時間慢了下來，附近的人全都輕輕浮起', b: '情緒會持續恢復' },
  k4: { n: '五味雜陳', d: '四個自己輪流出手，最後一起爆開', b: '上面六種效果全部都有' },
};
const ARW = ['→', '↓', '←', '↑'];
Object.assign(MV, {
  k01: { len: 52, c: 40, hc: 37, inv: 34, k: [[3, 'land'], [6, 'dash'], [14, 'backW'], [24, 'counter'], [38, 'counter'], [52, 'idle0']], h: [[5, 5, -10, 60, -8, 80, 5, 0, 0, 4, 'A']], ev: { 5: 'coldDash', 26: 'coldCut' } },
  k02: { len: 48, c: 34, hc: 31, inv: 20, open: [8, 34], k: [[5, 'land'], [10, 'aimUp'], [30, 'aimUp'], [48, 'idle0']], h: [[8, 5, -54, 58, -8, 86, 9, .8, 4.6, 7, 'Al']], ev: { 9: 'bitter' } },
  k03: { len: 60, c: 47, hc: 42, inv: 20, land: 1, yaw: [6, 36], k: [[3, 'dash'], [7, 'rushA'], [11, 'spin'], [15, 'rushB'], [19, 'split'], [23, 'rushA'], [27, 'spin'], [32, 'upkickW'], [37, 'upkick'], [48, 'flip:-360'], [60, 'fall:-360']], h: ts([6, 9, 12, 15, 18, 21, 24, 27], [2, -34, 48, -20, 84, 3, .2, 2.9, 3, 'Alo']).concat([[35, 5, -34, 50, -20, 96, 14, .5, 6.6, 11, 'Al']]), v: [[4, .4, 4.4], [14, .3, 2.6], [24, .3, 2.4], [34, .6, 5]], ev: { 2: 'seek', 6: 'rush', 14: 'rush', 22: 'rush', 35: 'joy' }, a: [[6, 44, 0, 360, 9, 0, 26, .4, 12], [14, 44, 180, 540, 9, 0, 40, .4, 12], [22, 46, 0, 360, 9, 0, 30, .4, 12], [34, 52, 20, 210, 17, 2, 30, 1]] },
  k12: { armor: 1, len: 58, c: 44, hc: 38, k: [[7, 'stompW'], [12, 'stomp'], [18, 'clinch'], [24, 'roar'], [42, 'roar'], [58, 'idle1']], h: [[12, 5, -60, 64, -10, 60, 14, .4, 5.4, 12, 'Alo'], [24, 5, -80, 84, -10, 110, 12, 1.4, 5, 10, 'Al']], ev: { 12: 'grieve', 24: 'roarS' } },
  k13: { armor: 1, len: 54, c: 40, hc: 34, yaw: [5, 30], k: [[5, 'land'], [8, 'spin'], [30, 'spin'], [38, 'rage'], [54, 'idle1']], h: ts([8, 13, 18, 23], [3, -44, 48, -8, 86, 6, .3, 4, 5, 'Alo']), ev: { 10: 'wild', 24: 'wild2' }, a: [[7, 48, 0, 360, 12, 0, 14, .35, 14], [13, 50, 180, 540, 12, 0, 34, .35, 14], [19, 52, 0, 360, 12, 0, 54, .35, 14]] },
  k23: { inv: 24, len: 56, c: 42, hc: 38, land: 1, open: [6, 46], k: [[5, 'plant'], [10, 'floatP'], [40, 'floatP'], [56, 'idle2']], h: [[10, 4, -60, 60, -8, 90, 6, 0, 3, 5, 'Al']], v: [[8, 0, 4.4]], ev: { 11: 'recall', 30: 'needles' } },
  k4: { inv: 130, len: 118, c: 104, hc: 104, sw: 104, k: [[6, 'chg'], [14, 'cross'], [24, 'smashF'], [38, 'thr'], [52, 'spin'], [66, 'clinch'], [78, 'roar'], [98, 'roar'], [118, 'idle0']], h: [], ev: { 4: 'fourIn', 16: 'four0', 28: 'four1', 40: 'four2', 52: 'four3', 78: 'fourEnd' } },
});
for (const id in COMP) { Object.assign(MV[id], { n: COMP[id].n, tr: 1, mm: id === 'k4' ? [0, 1, 2, 3] : [+id[1], +id[2]] }); cook(id); }
const foesIn = (r, dz = 60) => foes.filter(e => live(e) && !(e.inv > 0) && Math.abs(e.x - p.x) < r && Math.abs(e.z - p.z) < dz);
const khit = (e, m, o) => strike(e, { dmg: 10, kx: .6, ky: 3, stop: 7, fl: 'lo', dir: e.x >= p.x ? 1 : -1, m, ml: 1, mul: p.boost, id: p.mv && p.mv.id, ...o });
let coldL = [];
Object.assign(EV, {
  coldDash: () => { const L = foes.filter(e => live(e) && (e.x - p.x) * p.dir > -30 && (e.x - p.x) * p.dir < 210 && Math.abs(e.z - p.z) < 40), x0 = p.x, y0 = p.y, far = Math.max(90, ...L.map(e => (e.x - p.x) * p.dir + 46)); coldL = L; p.x = clamp(p.x + p.dir * far, 20, WORLD - 20); zip(x0, y0); for (const e of L) { e.stop = 26; e.vx = 0; } add({ k: 'streak', x: x0, x1: p.x, y: 26, z: p.z, life: 16, m: 1 }); kick(3); },
  coldCut: () => { if (!coldL.length) return; sfx('perfect'); slowT = 12; slowF = .4; coldL.forEach((e, i) => { if (!live(e)) return; e.stop = 0; for (let q = 0; q < 3; q++) add({ k: 'cut', x: e.x, y: e.y + 20 + q * 12, z: e.z + 2, a: -.9 + q * .8, len: 48, w: 6, life: 14, m: q % 2 }); khit(e, i % 2, { dmg: 14, ky: 0, stop: 4 }); khit(e, 1 - i % 2, { dmg: 16, ky: 5, kx: 1.4, stop: 12, dir: p.dir }); }); coldL = []; },
  bitter: () => { homing(8, [0, 2], { dmg: 6, ky: 2.2 }); p.hp = Math.min(100, p.hp + 5); sfx('item'); for (let i = 0; i < 3; i++) ring(p.x, p.y + 24, p.z, EMO[i % 2 ? 2 : 0].l, 40 + i * 16, 14 + i * 4, .8); },
  joy: () => { kick(8); burst(p.x, p.y + 40, p.z, 20, emo(0), 6); burst(p.x, p.y + 40, p.z, 20, emo(3), 6); ring(p.x, p.y + 30, p.z, EMO[0].l, 60, 16, 1); ring(p.x, p.y + 30, p.z, EMO[3].l, 80, 20, 1); },
  grieve: () => { quake(true); [46, 88, 130, 172].forEach((d, i) => { for (const s of [1, -1]) { const w = (i + (s > 0 ? 0 : 1)) % 2; shot({ k: w ? 'geyser' : 'pillar', m: w ? 2 : 1, x: p.x + s * d, y: 0, delay: i * 6, life: 24 + i * 6, r: 18, dmg: 9, ky: 5.6, kx: .4, fl: 'lo', stop: 5, pierce: 1, dir: s }); } }); },
  roarS: () => { sfx('boom'); sfx('thunder'); kick(9, .24, EMO[1].c); for (let i = 0; i < 4; i++) ring(p.x, p.y + 40, p.z, EMO[i % 2 ? 2 : 1].l, 54 + i * 24, 14 + i * 5, .8); },
  wild: () => { sfx('wind'); sfx('boom'); add({ k: 'twist', x: p.x, y: 0, z: p.z, life: 40, m: 1 }); add({ k: 'twist', x: p.x, y: 0, z: p.z, life: 34, m: 3 }); fireAt(p.x, p.z, 60, 140); },
  wild2: () => { for (const s of [1, -1]) for (const m of [3, 1]) shot({ k: 'torn', m, x: p.x + s * 26, y: 0, vx: s * (m === 1 ? 2.3 : 2.7), life: 110, r: 24, hr: 64, dmg: 4, rehit: 13, kx: .5, ky: 3.7, stop: 2, pierce: 1, sk: 1, fl: 'l', dir: s }); kick(7); sfx('wind'); },
  recall: () => { slowT = 46; slowF = .35; sfx('splash'); sfx('wind'); for (let i = 0; i < 4; i++) ring(p.x, 10, p.z, EMO[i % 2 ? 2 : 3].l, 70 + i * 46, 18 + i * 6, .5); for (const e of foesIn(270, 90)) { khit(e, 2, { dmg: 7, ky: 0, stop: 4, fl: 'o' }); if (e.wh > 0) continue; if (e.boss || e.elite) { e.slow = 260; khit(e, 3, { dmg: 12, ky: 0 }); } else { e.st = 'bub'; e.t = 0; e.vx = e.vy = 0; } burst(e.x, e.y + 30, e.z, 8, emo(3), 3); } },
  fourIn: () => { sfx('charge', 3); slowT = 20; slowF = .4; kick(4, .3, '#ffffff'); for (let i = 0; i < 4; i++) { ring(p.x, p.y + 28, p.z, EMO[i].l, 44 + i * 20, 16 + i * 5, 1); burst(p.x, p.y + 30, p.z, 8, emo(i), 5); } },
  fourEnd: () => { sfx('explode'); sfx('wardbrk'); kick(15, .5, '#ffffff'); slowT = 30; slowF = .3; impF = 6; for (let i = 0; i < 4; i++) { ring(p.x, 26, p.z, EMO[i].c, 90 + i * 50, 22 + i * 6, .5); burst(p.x, 30, p.z, 16, emo(i), 9, { life: 42, s: 5 }); } for (const e of foesIn(300, 100)) for (let i = 0; i < 4; i++) khit(e, i, { dmg: 11, ky: i === 3 ? 7 : 0, stop: i === 3 ? 15 : 2 }); },
});
for (let i = 0; i < 4; i++) EV['four' + i] = () => { // 四個自己：每一下從不同方向穿過去
  const L = foesIn(300, 90), e = L[i % Math.max(1, L.length)], X = e ? e.x : p.x + p.dir * 60, Y = e ? e.y : 0, d = i % 2 ? -1 : 1; for (let q = 0; q < 6; q++) if (p.J) { const g = mkGhost(X - d * (70 - q * 26), Y, 10 + q * 3, i); g.dir = d; ghosts.push(g); } add({ k: 'arc', q: [0, 62, -40, 190, 20, 4, 34, .7, 14], m: i, dir: d, life: 16, x: X - d * 16, y: Y, z: (e ? e.z : p.z) + 1, fixd: 1 }); add({ k: 'streak', x: X - 90, x1: X + 90, y: Y + 30, z: p.z, life: 10, m: i }); sfx('swing', true); sfx('mask', i); kick(5); for (const q of L) if (Math.abs(q.x - X) < 90) khit(q, i, { dmg: 9, ky: 1.4, kx: .2, stop: 6 });
};
/* 換面時決定要不要出複合情緒。回傳招式編號，或 null（照一般派生） */
function compound(from, m, perfect) {
  const inTr = p.mv && p.mv.tr && p.hit > 0, kNow = inTr && p.mv.id[0] === 'k'; const path = p.path && inTr ? p.path : [from]; p.path = [...path, m]; combo.used = combo.used || new Set(); if (!inTr || !perfect || !p.swOk || p.mv.id === 'k4') { p.path = [from, m]; return null; }
  if (kNow && new Set(p.path).size === 4 && !combo.used.has('k4')) return 'k4'; const id = 'k' + Math.min(from, m) + Math.max(from, m); return combo.used.has(id) ? null : id;
}
function compoundGo(id) { combo.used.add(id); combo.cx = COMP[id].n; combo.cxT = T; combo.cxM = MV[id].mm; p.mix = MV[id].mm; p.aura = p.auraN = 96; const all = id === 'k4'; p.cb = { s: new Set(all ? ['k01', 'k02', 'k03', 'k12', 'k13', 'k23'] : [...(p.cb ? p.cb.s : []), id]), t: all ? 480 : 360, m: all ? [0, 1, 2, 3] : MV[id].mm }; combo.sc += all ? 40 : 16; if (ST.on) gain(all ? 4 : 1); }
const cbHas = id => !!(p.cb && p.cb.t > 0 && p.cb.s.has(id)), cbMul = () => cbHas('k01') ? 1.25 : 1;
function cbTick() { if (p.aura <= 0) p.mix = null; if (!p.cb) return; if (cbHas('k23')) p.mp = Math.min(100, p.mp + .4); if (--p.cb.t <= 0) p.cb = null; }
function cbHit(e) { if (cbHas('k02')) p.hp = Math.min(100, p.hp + .35); if (cbHas('k13')) e.burn = Math.max(e.burn || 0, 100); }
/* 出招表的指令說明 */
const compList = () => Object.keys(COMP).map(id => { const M = MV[id].mm; return { id, m: M, own: M.every(ownM), n: COMP[id].n, d: COMP[id].d, b: COMP[id].b, c: id === 'k4' ? '再接著推第四張面具' : `變 ${ARW[M[0]]}${ARW[M[1]]} 或 ${ARW[M[1]]}${ARW[M[0]]}` }; });
