// props.js：場景互動物件、道具、敵人投擲物
/* k 種類｜hp 要打幾下｜n 顯示名稱
   sign 招牌掉落  ac 冷氣掉落  gas 瓦斯桶爆炸  scoot 機車骨牌  vend 販賣機掉飲料
   box 變電箱漏電  stove 金爐噴火星＋攻擊加成  stool/cone 打飛當投擲物 */
const PK = {
  sign: { n: '招牌', hp: 2, dmg: 30, hang: 78 }, ac: { n: '冷氣機', hp: 1, dmg: 22, hang: 134 }, gas: { n: '瓦斯桶', hp: 2, dmg: 34 }, scoot: { n: '機車', hp: 1, dmg: 16 },
  vend: { n: '販賣機', hp: 3 }, box: { n: '變電箱', hp: 2 }, stove: { n: '金爐', hp: 1 }, stool: { n: '塑膠椅', hp: 4, dmg: 9 }, cone: { n: '三角錐', hp: 4, dmg: 9 }, desk: { n: '課桌', hp: 3, dmg: 12 }, ext: { n: '滅火器', hp: 2, dmg: 12 }, chair: { n: '辦公椅', hp: 4, dmg: 10 }, crate: { n: '酒瓶箱', hp: 2, dmg: 16 }, copy: { n: '影印機', hp: 2 },
};
let LAYOUT = [['sign', 196, 172, 0], ['sign', 590, 172, 1], ['sign', 1188, 172, 2], ['sign', 1392, 172, 3], ['ac', 470, 172], ['ac', 890, 172], ['ac', 1300, 172], ['gas', 336, 186], ['gas', 1060, 188], ['scoot', 622, 181, 0], ['scoot', 649, 182, 2], ['scoot', 676, 181, 1], ['scoot', 703, 182, 3], ['scoot', 730, 181, 4], ['scoot', 1234, 181, 1], ['scoot', 1261, 182, 4], ['scoot', 1288, 181, 2], ['scoot', 1315, 182, 0], ['scoot', 1342, 181, 3],
  ['vend', 540, 170], ['vend', 1130, 170], ['box', 832, 171], ['stove', 960, 186], ['stool', 372, 196], ['stool', 400, 188], ['stool', 104, 200], ['cone', 880, 226], ['cone', 1450, 220], ['cone', 260, 238]];
let props = [], items = [], zones = [], bots = [], stat = null;
const newStat = () => ({ ko: 0, env: 0, best: 0, t: 0, use: [0, 0, 0, 0] });
const mkProp = ([k, x, z, v = 0]) => ({ id: uid++, k, x, z, v, x0: x, z0: z, y: PK[k].hang || 0, hp: PK[k].hp, st: 'ok', t: 0, vx: 0, vy: 0, rot: 0, sh: 0, dir: 1, hit: {} });
function setupProps() { props = LAYOUT.map(mkProp); items = []; zones = []; bots = []; stat = newStat(); }
const debris = (x, y, z, n, c, sp = 4) => burst(x, y, z, n, c, sp, { up: 1.5, s: 4, life: 46, g: .24 });
function envHit(e, o, x) { stat.env++; strike(e, { stop: 9, fl: 'k', kx: 2, ky: 4.5, dir: e.x >= x ? 1 : -1, m: p.m, env: 1, ...o }); }
const canEnv = e => !/dead|held/.test(e.st) && !e.dying;
function blast(x, z, r, dmg) {
  sfx('explode', 0, x); kick(13, .4, '#ffe2b0'); slowT = Math.max(slowT, 10); slowF = .4; add({ k: 'fire', x, y: 22, z, r, life: 26 }); ring(x, 0, z, '#ffd9a0', r * 1.4, 20); add({ k: 'crack', x, y: 0, z, r: r * .8, life: 90, s: uid++ }); debris(x, 20, z, 34, ['#ffb050', '#e0602c', '#4a4f52', '#fff0c8'], 7);
  for (const e of foes) if (canEnv(e) && Math.abs(e.x - x) < r && Math.abs(e.z - z) < r * .6) envHit(e, { dmg, kx: 4, ky: 6.2, stop: 14, fl: 'kwt' }, x);
  for (const q of props) if (q.st === 'ok' && Math.abs(q.x - x) < r && Math.abs(q.z - z) < 40) hitProp(q, q.x >= x ? 1 : -1, true);
  if (Math.abs(p.x - x) < r * .6 && Math.abs(p.z - z) < 26 && p.y < 50 && p.hp > 11) hurtPlayer(10, p.x >= x ? 1 : -1, true);
}
function hitProp(q, dir, heavy) {
  if (q.st !== 'ok' && !(/gas|ext/.test(q.k) && q.st === 'fuse')) return false;
  q.sh = 12; q.dir = dir; const top = q.y + { vend: 40, box: 26, scoot: 22, copy: 30 }[q.k] || q.y + 12; sfx({ sign: 'metal', ac: 'metal', gas: 'metal', scoot: 'scoot', vend: 'vend', box: 'metal', stove: 'stove', stool: 'plastic', cone: 'plastic', desk: 'plastic', ext: 'metal', chair: 'plastic', crate: 'glass', copy: 'metal' }[q.k], 0, q.x); if (heavy && q.hp > 1 && !/stool|cone|desk|chair/.test(q.k)) q.hp--; q.hp--;
  fire('prop', q); burst(q.x, q.y + (top - q.y || 14), q.z + 1, 8, ['#e8ebe4', '#9aa1a4', '#c9a53c'], 4);
  if (q.k === 'sign' || q.k === 'ac') { if (q.hp <= 0) { q.st = 'creak'; sfx('creak', 0, q.x); q.t = 0; q.fx = p.x + p.dir * 14; } }
  else if (/gas|ext/.test(q.k)) { if (q.st === 'fuse' || q.hp <= 0) boomGas(q); else { q.st = 'fuse'; sfx('hiss', 0, q.x); q.t = 0; q.vx = dir * 5.4; } }
  else if (q.k === 'scoot') { q.st = 'tip'; q.t = 0; q.hit = {}; }
  else if (q.k === 'vend') { if (q.hp <= 0) { q.st = 'broken'; q.t = 0; for (let i = Math.random() < .3 ? 2 : 1; i > 0; i--) items.push({ k: pickItem(1), x: q.x + rnd(-8, 8), y: 16, z: q.z + 6, vx: rnd(-1, 1), vy: 3.6, vz: 1.2, t: 0 }); } } // 打壞才掉，一台一樣，偶爾兩樣
  else if (q.k === 'box') { if (q.hp <= 0) { q.st = 'broken'; q.t = 0; sfx('zap', 0, q.x); sfx('thunder'); kick(6, .4, '#dff2ff'); zones.push({ x: q.x, z: 206, r: 92, t: 0, life: 260 }); } }
  else if (q.k === 'copy') { if (q.hp <= 0) { q.st = 'broken'; q.t = 0; sfx('vend', 0, q.x); kick(5); for (let i = 0; i < 40; i++) add({ k: 'shard', x: q.x + rnd(-14, 14), y: rnd(16, 44), z: q.z + rnd(2, 30), vx: rnd(-4, 4), vy: rnd(1, 5.4), g: .09, c: i % 4 ? '#f4f3ea' : '#c9ccc4', s: rnd(3, 7), life: rnd(50, 100), a: rnd(9) }); for (const e of foes) if (canEnv(e) && Math.abs(e.x - q.x) < 92 && Math.abs(e.z - q.z) < 62) envHit(e, { dmg: 10, kx: 1, ky: 0, stop: 8, fl: 'S' }, q.x); } }
  else if (q.k === 'stove') { q.st = 'broken'; q.t = 0; for (let i = 0; i < 6; i++) shot({ k: 'ember', x: q.x, y: 26, z: q.z + i * 7 - 6, vx: dir * rnd(2.4, 6), vy: rnd(1.5, 3.4), g: .16, vz: rnd(-.2, .9), r: 10, dmg: 6, kx: 1, ky: 2.6, stop: 4, life: 60, env: 1, mul: 1 }); buff('atk', 420, '火氣'); }
  else { q.st = 'fly'; q.t = 0; q.hit = {}; q.vx = dir * (heavy ? 9 : 7); q.vy = 2.8; q.y = Math.max(q.y, 14); sfx('swing', true, q.x); }
  return true;
}
function boomGas(q) { q.st = 'gone'; q.t = 0;
  if (q.k === 'ext') { sfx('hiss', 0, q.x); sfx('explode', 0, q.x); kick(7, .25, '#ffffff'); ring(q.x, 0, q.z, '#ffffff', 96, 22); for (let i = 0; i < 46; i++) add({ k: 'dot', x: q.x + rnd(-60, 60), y: rnd(0, 50), z: q.z + rnd(-16, 16), vx: rnd(-.8, .8), vy: rnd(0, .7), g: 0, c: ['#ffffff', '#dfe6e6', '#c3cccf'][i % 3], s: rnd(4, 9), life: rnd(40, 90) }); for (const e of foes) if (canEnv(e) && Math.abs(e.x - q.x) < 86 && Math.abs(e.z - q.z) < 44) envHit(e, { dmg: PK.ext.dmg, kx: 1, ky: 0, stop: 10, fl: 'S' }, q.x); return; } // 粉霧：不炸飛，但整片敵人會愣住
  blast(q.x, q.z, 78, PK.gas.dmg); }
function buff(k, t, w) { p.bf[k] = Math.max(p.bf[k] || 0, t); sfx('item'); p.glow = 14; add({ k: 'word', s: w, x: p.x, y: p.y + 84, z: p.z, c: '#ffffff', life: 46 }); }
/* 補給品：DROP 小兵掉落的機率，ATKUP 攻擊提升的倍率；平安符只有販賣機會掉 */
const DROP = .06, ATKUP = 1.2, pickItem = v => { const r = Math.random(); return v && r > .88 ? 'charm' : r < .4 ? 'tea' : r < .72 ? 'herb' : 'can'; };
const ITEM = {
  tea: ['珍奶 回血', () => { p.hp = Math.min(100, p.hp + 20); }], herb: ['青草茶 補一格情緒', () => { p.mp = Math.min(100, p.mp + BAR); }], can: ['提神飲料 攻擊提升', () => { p.bf.atk = Math.max(p.bf.atk || 0, 420); }], charm: ['平安符 擋一次傷害', () => { p.bf.ward = 99999; }],
};
function swingProps(x0, x1, lo, hi, z, dz, key, dir, heavy) { // 玩家攻擊框掃到物件
  let any = false; for (const q of props) {
    if (q.last === key || (q.st !== 'ok' && q.st !== 'fuse')) continue; const hang = PK[q.k].hang, w = { vend: 18, box: 18, copy: 22, scoot: 24, sign: 16, ac: 18 }[q.k] || 9;
    if (q.x + w < x0 || q.x - w > x1 || Math.abs(q.z - z) > dz + (q.z < 180 ? 16 : 6)) continue; if (hang ? hi < 52 : lo > ({ vend: 74, box: 48, scoot: 40, gas: 38, stove: 40 }[q.k] || 26)) continue;
    q.last = key; if (hitProp(q, dir, heavy)) any = true;
  } return any;
}
function updProps() {
  stat.t++; for (const k in p.bf) if (p.bf[k] > 0 && k !== 'ward') p.bf[k]--;
  for (const q of props) {
    if (q.sh > 0) q.sh--; if (q.st === 'ok') { for (const e of foes) if ((e.mis || (e.st === 'air' && Math.abs(e.vx) > 3.4)) && !(e.ph2 || {})[q.id] && Math.abs(e.x - q.x) < 24 && Math.abs(e.z - q.z) < 26 && e.y < (PK[q.k].hang ? 200 : 60) && (!PK[q.k].hang || e.y > 34)) { (e.ph2 = e.ph2 || {})[q.id] = 1; hitProp(q, Math.sign(e.vx) || 1, true); } continue; }
    q.t++;
    if (q.k === 'sign' || q.k === 'ac') {
      if (q.st === 'creak') { q.sh = 4; if (q.t > (q.k === 'ac' ? 8 : 16)) { q.st = 'drop'; q.t = 0; q.vy = 0; const e = near(120, true); q.tz = e ? clamp(e.z, 178, 226) : 192; q.tx = e && Math.abs(e.x - q.x) < 60 ? e.x : q.x; } }
      else if (q.st === 'drop') { q.vy -= .55; q.y += q.vy; q.z += (q.tz - q.z) * .16; q.x += (q.tx - q.x) * .1; q.rot += q.dir * .05; if (q.y <= 0) { q.y = 0; q.st = 'gone'; q.t = 0; sfx('crash', 0, q.x); kick(10, .12, '#fff'); ring(q.x, 0, q.z, '#f2f4ee', 60, 18); add({ k: 'crack', x: q.x, y: 0, z: q.z, r: 36, life: 70, s: uid++ }); debris(q.x, 10, q.z, 28, q.k === 'ac' ? ['#d6dad7', '#8a8f92', '#5d6368'] : ['#e8ebe4', '#a8443c', '#c9a53c', '#3a3d42'], 5.5); for (const e of foes) if (canEnv(e) && Math.abs(e.x - q.x) < 42 && Math.abs(e.z - q.z) < 28) envHit(e, { dmg: PK[q.k].dmg, ky: 5, stop: 13, fl: 'bo' }, q.x); } }
    } else if (/gas|ext/.test(q.k) && q.st === 'fuse') { q.x += q.vx; q.vx *= .955; q.z += (200 - q.z) * .03; q.rot += q.vx * .09; if (q.t % 3 === 0) burst(q.x, 30, q.z, 2, ['#f2f4ee', '#c9d2d4'], 2.4, { up: 1.4, g: 0 }); if (q.t > 52 || foes.some(e => canEnv(e) && Math.abs(q.vx) > 1.4 && Math.abs(e.x - q.x) < 16 && Math.abs(e.z - q.z) < 18 && e.y < 34)) boomGas(q); }
    else if (q.k === 'scoot' && q.st === 'tip') {
      q.rot = q.dir * Math.min(1.42, (q.t / 15) ** 2 * 1.42); if (q.t === 9) for (const o of props) if (o.k === 'scoot' && o.st === 'ok' && (o.x - q.x) * q.dir > 0 && Math.abs(o.x - q.x) < 48) hitProp(o, q.dir, false);
      if (q.t > 6 && q.t < 18) for (const e of foes) if (!q.hit[e.id] && canEnv(e) && (e.x - q.x) * q.dir > -14 && (e.x - q.x) * q.dir < 52 && Math.abs(e.z - q.z) < 27 && e.y < 40) { q.hit[e.id] = 1; envHit(e, { dmg: PK.scoot.dmg, kx: 3, ky: 3.6 }, q.x - q.dir * 9); }
      if (q.t === 16) { kick(5); sfx('scoot', 0, q.x); debris(q.x + q.dir * 20, 6, q.z, 10, ['#e8ebe4', '#8a8f92', '#c03a34'], 3.6); } if (q.t > 20) { q.st = 'broken'; q.t = 0; }
    } else if (q.st === 'fly') {
      q.vy -= .22; q.x += q.vx; q.y += q.vy; q.rot += q.vx * .06; if (q.x < 14 || q.x > WORLD - 14) q.vx *= -.5;
      if (Math.abs(q.vx) > 2) for (const e of foes) if (!q.hit[e.id] && canEnv(e) && e.st !== 'down' && Math.abs(e.x - q.x) < 18 && Math.abs(e.z - q.z) < 20 && e.y < q.y + 24 && e.y + 60 > q.y) { q.hit[e.id] = 1; envHit(e, { dmg: PK[q.k].dmg || 9, kx: 2.6, ky: 3, stop: 7 }, q.x - q.vx * 4); q.vx *= -.35; q.vy = 3; break; }
      if (q.y <= 0) { q.y = 0; if (Math.abs(q.vy) > 1.6) { q.vy *= -.45; q.vx *= .6; sfx('plastic', 0, q.x); } else { q.vx = q.vy = 0; q.rot = 0; q.st = q.hp > 0 ? 'ok' : 'gone'; q.t = 0; if (q.hp <= 0) debris(q.x, 8, q.z, 12, q.k === 'cone' ? ['#c9622f', '#e8e6de'] : ['#bb4a44', '#7d2b28'], 3); } }
    } else if (q.k === 'box' && q.t % 7 === 0 && q.t < 260) burst(q.x, 26, q.z + 1, 3, ['#dff2ff', '#8fd0ff', '#ffffff'], 4);
    else if (q.k === 'vend' && q.t % 26 === 0 && q.t < 300) burst(q.x + 10, 40, q.z + 1, 4, ['#ffe9a0', '#ffffff'], 3);
    if (q.t > (scene === 'train' ? 540 : 1300) && /gone|broken/.test(q.st)) { const n = mkProp([q.k, q.x0, q.z0, q.v]); Object.assign(q, n); ring(q.x, 0, q.z, '#f2f4ee', 30, 14); }
  }
  for (const i of items) { i.t++; if (i.y > 0 || i.vy > 0) { i.vy -= .24; i.x += i.vx; i.y += i.vy; i.z += i.vz; if (i.y <= 0) { i.y = 0; i.vy = i.vy < -1.5 ? -i.vy * .4 : 0; if (!i.vy) i.vx = i.vz = 0; } } if (i.t > 26 && Math.abs(i.x - p.x) < 20 && Math.abs(i.z - p.z) < 18 && p.y < 30) { const [w, f] = ITEM[i.k]; f(); buff('x', 0, w); i.t = 9999; burst(i.x, 14, i.z, 14, emo(p.m), 3.5, { up: 1 }); } }
  items = items.filter(i => i.t < 1200);
  for (const z of zones) { z.t++; if (!z.k && z.t % 26 === 1) { let any = 0; for (const e of foes) if (canEnv(e) && e.y <= 4 && e.st !== 'down' && Math.abs(e.x - z.x) < z.r && Math.abs(e.z - z.z) < 40) { envHit(e, { dmg: 4, kx: 0, ky: 0, stop: 5, fl: 'S' }, z.x); any = 1; } if (any) sfx('zap', 0, z.x); } } zones = zones.filter(z => z.t < z.life);
}
function reflect(x0, x1, lo, hi, z) { for (const b of bots) if (b.x > x0 - 8 && b.x < x1 + 8 && b.y > lo - 6 && b.y < hi + 6 && Math.abs(b.z - z) < 24) { b.dead = 2; b.t = 999; shot({ k: 'bottle', spr: botSpr(b), x: b.x, y: b.y, z: b.z, vx: p.dir * 10, vy: .6, g: .02, r: 12, dmg: b.k === 'slip' || b.k === 'ball' ? 24 : 18, kx: 3.6, ky: 3.6, fl: 'k', stop: 10, life: 60, env: 1, mul: 1 }); add({ k: 'word', s: b.k === 'nag' ? '頂嘴' : '打回去', x: p.x, y: p.y + 78, z: p.z, c: '#ffffff', life: 34 }); sfx('perfect'); p.stop = 6; } }

/* ───────── 描繪 ───────── */
function putSpr(c, x, y, rot, flip, ax = .5, ay = 1) { cx.save(); cx.translate(Math.round(x), Math.round(y)); if (rot) cx.rotate(rot); if (flip) cx.scale(-1, 1); cx.drawImage(c, -Math.round(c.width * ax), -Math.round(c.height * ay)); cx.restore(); }
function drawProp(q) {
  if (q.st === 'gone') return; const X = SX(q.x) + (q.sh ? Math.sin(q.sh * 2.2) * Math.min(3, q.sh * .4) : 0), Y = q.z - q.y; if (X < -60 || X > W + 60) return;
  if (PK[q.k].hang) { const c = q.k === 'ac' ? SPR.ac : SPR.sign[q.v], base = q.st === 'drop' ? Y : q.z - q.y + 6; if (q.st === 'drop') { cx.globalAlpha = .4; for (let y = -4; y <= 4; y++) { const w = Math.sqrt(16 - y * y) * 6; pr(SX(q.x) - w, q.z + y, w * 2, 1, '#22282c'); } cx.globalAlpha = 1; } putSpr(c, X, base, q.st === 'drop' ? q.rot : q.st === 'creak' ? Math.sin(q.t * .8) * .16 : q.hp < PK[q.k].hp ? .07 : 0, false, .5, q.st === 'drop' ? 1 : 1); return; }
  if (!/fly/.test(q.st) || q.y < 2) { cx.globalAlpha = .35; const w = { scoot: 1, vend: 20, box: 20, stove: 16 }[q.k] || 10; for (let y = -2; y <= 2; y++) pr(X - w + Math.abs(y) * 2, q.z + y, w * 2 - Math.abs(y) * 4, 1, '#22282c'); cx.globalAlpha = 1; }
  if (q.k === 'scoot') { if (q.rot) { const f = Math.abs(q.rot) / 1.42; cx.save(); cx.translate(Math.round(X + q.dir * 13 * f), Math.round(q.z + 3 * f)); cx.transform(1, q.dir * .1 * f, -q.dir * .55 * f, 1 - .5 * f, 0, 0); const c = SPR.scoot[q.v]; cx.drawImage(c, -(c.width >> 1), -c.height + 4); cx.restore(); } else putSpr(SPR.scoot[q.v], X, q.z + 4, 0); return; }
  if (/gas|ext/.test(q.k)) { putSpr(SPR[q.k], X, Y - (q.st === 'fuse' ? 9 : 0), q.st === 'fuse' ? q.rot + Math.PI / 2 : 0, false, .5, q.st === 'fuse' ? .5 : 1); if (q.st === 'fuse' && q.t % 6 < 3) pxRing(X, q.z - 10, 16, 1, '#e8483c', 2); return; }
  if (q.k === 'vend') return putSpr(SPR.vend[q.st === 'broken' ? 1 : 0], X, q.z, 0); if (q.k === 'box') return putSpr((q.v ? SPR.tv : SPR.box)[q.st === 'broken' ? 1 : 0], X, q.z, 0); if (q.k === 'copy') return putSpr(SPR.copy[q.st === 'broken' ? 1 : 0], X, q.z, 0);
  if (q.k === 'stove') { putSpr(SPR.stove, X, q.z, q.st === 'broken' ? .12 : 0); if (q.st !== 'broken') for (let i = 0; i < 7; i++) { const h = (T * .5 + i * 7) % 18; pr(X - 8 + (i * 5) % 16 + Math.sin(T * .2 + i) * 2, q.z - 38 - h, 3 - h / 9, 4 - h / 6, h < 6 ? '#ffe9a0' : h < 11 ? '#f0a040' : '#c8502c'); } return; }
  putSpr(SPR[q.k], X, Y - (q.st === 'fly' ? 8 : 0), q.rot, false, .5, q.st === 'fly' ? .6 : 1);
}
function drawItem(i) { if (i.t > 1000 && T % 6 < 3) return; const X = SX(i.x), Y = SY(i) - (i.y ? 0 : 3 + Math.sin(T * .1) * 2); pxRing(X, i.z, 11, .35, '#ffffff', 1); putSpr(SPR[i.k], X, Y, 0); }
function drawZone(z) { if (z.k) return drawSkZone(z); const a = Math.min(1, z.t / 10, (z.life - z.t) / 20); cx.globalAlpha = .2 * a; for (let y = -34; y <= 34; y++) { const w = Math.sqrt(1 - y * y / 1190) * z.r; pr(SX(z.x) - w, z.z + y, w * 2, 1, '#dff2ff'); } cx.globalAlpha = a; for (let k = 0; k < 4; k++) { if ((T + k * 5) % 11 > 6) continue; const g = seeded((T >> 2) * 31 + k * 97 + 5); let x = z.x + (g() - .5) * z.r * 1.6, y = z.z + (g() - .5) * 50; for (let i = 0; i < 12; i++) { const nx = x + (g() - .5) * 18, ny = y + (g() - .5) * 8; for (let q = 0; q < 1; q += .12) pr(SX(lerp(x, nx, q)), lerp(y, ny, q), 2, 1, i % 3 ? '#8fd0ff' : '#ffffff'); x = nx; y = ny; } } cx.globalAlpha = 1; }
function propLabel() { // 靠近時標出可打的東西
  let b = null, bd = 74; for (const q of props) { if (q.st !== 'ok') continue; const d = Math.abs(q.x - p.x) + Math.abs(q.z - p.z) * .8; if (d < bd) { bd = d; b = q; } } if (!b || demo || combo.n > 2 || stBusy()) return;
  if (Math.abs(b.x - p.x) < 44 && !PK[b.k].hang && !/vend|copy/.test(b.k)) return; // 不蓋住主角
  const h = PK[b.k].hang ? b.y - 8 : { vend: 76, box: 50, scoot: 40, gas: 40, ext: 36, stove: 40 }[b.k] || 28, y = Math.round(clamp(b.z - h - 8 + Math.sin(T * .1) * 1.5, 44, 240)); for (let i = -1; i < 5; i++) pr(SX(b.x) - 5 + i, y + i - 1, 11 - i * 2, 3, '#10151a'); for (let i = 0; i < 4; i++) pr(SX(b.x) - 3 + i, y + i, 7 - i * 2, 1, '#ffffff');
}
