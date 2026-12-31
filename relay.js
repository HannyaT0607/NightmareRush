// relay.js：四張面具的分工，以及換面時的「接力」
/* 喜＝起手：出手快、把人帶上天，打中多賺一半情緒
   怒＝終結：自己打不上去，但打浮空、被關住的人特別痛；重擊會讓人著火
   哀＝控場：把人托在空中、弄濕變慢，自己留在地上
   樂＝空戰：跟著敵人上天，離地越打越順；在地上比較輕
   接力：換面派生打出去的那一刻，看敵人正處在什麼狀態，換對面具就會多出一記專屬的攻擊 */
const RELAY = {
  smash: { m: 1, n: '擊落', on: '浮空的人', d: '從空中直接砸到地上，震倒旁邊的人' },
  burst: { m: 1, n: '捏爆', on: '關在水泡裡的人', d: '水泡炸開，附近全部一起受傷' },
  chase: { m: 3, n: '追上天', on: '浮空的人', d: '瞬間飛到他身邊，兩個人一起再升高，空中連段重新開始' },
  spread: { m: 3, n: '助燃', on: '著火的人', d: '風把火捲開，附近的人全部燒起來' },
  hold: { m: 2, n: '接住', on: '浮空的人', d: '用水泡把人接在半空中，等下一張面具來打' },
  steam: { m: 2, n: '蒸氣', on: '著火的人', d: '火被澆熄，蒸氣讓附近的人都暈住' },
  rush: { m: 0, n: '趁虛而入', on: '變慢或暈住的人', d: '一口氣補上六拳，情緒大漲' },
  lift: { m: 0, n: '拉你一把', on: '倒在地上的人', d: '把倒地的人直接勾起來打上天' },
};
const stOf = e => ({ bub: e.st === 'bub', air: e.st === 'air' && e.y > 6 || e.y > 14, burn: e.burn > 0, slow: e.slow > 0, down: e.st === 'down', stun: e.dz > 0 || e.st === 'hurt' && e.stun >= 60 });
function relayOf(m) { // 現在換成 m，對眼前這個敵人會接出哪一種
  const cage = m === 1 && foes.find(q => q.st === 'bub' && live(q) && Math.abs(q.x - p.x) < 210 && Math.abs(q.z - p.z) < 60), e = cage || (p.lastE && live(p.lastE) && Math.abs(p.lastE.x - p.x) < 210 ? p.lastE : near(120, true)); if (!e || !live(e) || e.inv > 0 || e.wh > 0) return null; const s = stOf(e);
  const k = m === 1 ? s.bub ? 'burst' : s.air ? 'smash' : null : m === 3 ? s.air ? 'chase' : s.burn ? 'spread' : null : m === 2 ? s.burn ? 'steam' : s.air ? 'hold' : null : s.down ? 'lift' : s.bub || s.slow || s.stun ? 'rush' : null;
  return k && { k, e, n: RELAY[k].n };
}
const RGO = {
  smash: e => { e.st = 'air'; e.y = Math.max(e.y, 8); khit(e, 1, { rl: 1, dmg: 26, ky: -11, kx: .6, stop: 14, fl: 'sb', mul: 1 }); e.vy = -12; const x = e.x, z = e.z; later(7, () => { sfx('explode', 0, x); quake(true); kick(12, .24, EMO[1].c); for (let i = 0; i < 3; i++) ring(x, 0, z, i % 2 ? '#ffffff' : EMO[1].c, 60 + i * 34, 16 + i * 5); for (const q of foes) if (q !== e && live(q) && Math.abs(q.x - x) < 110 && Math.abs(q.z - z) < 50 && q.y < 30) khit(q, 1, { dmg: 14, ky: 4.6, stop: 7, mul: 1 }); }); },
  burst: e => { const x = e.x, y = e.y + 30, z = e.z; e.st = 'air'; e.vy = 3; sfx('splash', 0, x); sfx('explode', 0, x); kick(13, .3, EMO[1].l); burst(x, y, z, 26, emo(2), 8, { s: 5 }); burst(x, y, z, 26, emo(1), 7, { s: 5 }); for (let i = 0; i < 4; i++) ring(x, y, z, EMO[i % 2 ? 1 : 2].l, 50 + i * 26, 14 + i * 5, .9); for (const q of foes) if (live(q) && Math.abs(q.x - x) < 130 && Math.abs(q.z - z) < 60) khit(q, 1, { dmg: q === e ? 38 : 22, ky: 5.4, kx: 1.6, stop: q === e ? 15 : 8, dir: q.x >= x ? 1 : -1, mul: 1 }); },
  chase: e => { const x0 = p.x, y0 = p.y; p.dir = e.x >= p.x ? 1 : -1; p.x = clamp(e.x - p.dir * 28, 20, WORLD - 20); p.z = e.z + .5; p.y = Math.max(p.y, e.y); p.vy = 5; p.ca = 0; p.auN = p.adN = p.afN = 0; p.dashes = 0; zip(x0, y0); e.j = 0; e.flo = 70; khit(e, 3, { rl: 1, dmg: 9, ky: 5.6, kx: 0, stop: 6, mul: 1 }); add({ k: 'twist', x: e.x, y: 0, z: e.z, life: 40, m: 3 }); sfx('wind'); },
  spread: e => { sfx('wind'); sfx('boom'); add({ k: 'twist', x: e.x, y: 0, z: e.z, life: 46, m: 1 }); add({ k: 'twist', x: e.x, y: 0, z: e.z, life: 38, m: 3 }); for (const q of foes) if (live(q) && Math.abs(q.x - e.x) < 180 && Math.abs(q.z - e.z) < 70) { q.burn = 260; khit(q, 1, { dmg: 13, ky: 4.8, stop: 6, mul: 1 }); } fireAt(e.x - 50, e.z, 54, 160); fireAt(e.x + 50, e.z, 54, 160); },
  hold: e => { sfx('splash', 0, e.x); ring(e.x, e.y + 30, e.z, EMO[2].l, 60, 18, 1); burst(e.x, e.y + 30, e.z, 18, emo(2), 4); khit(e, 2, { rl: 1, dmg: 8, ky: 0, stop: 6, fl: 'o', mul: 1 }); if (e.boss || e.elite) { e.slow = 240; e.flo = 90; } else { e.flo = 60; e.st = 'bub'; e.t = 0; e.vx = e.vy = 0; } },
  steam: e => { sfx('splash', 0, e.x); sfx('boom'); for (let i = 0; i < 26; i++) add({ k: 'dot', x: e.x + rnd(-60, 60), y: rnd(6, 50), z: e.z + rnd(-14, 14), vx: rnd(-1, 1), vy: rnd(.6, 2.2), g: -.01, c: ['#ffffff', '#d8dde0', EMO[2].l][i % 3], s: rnd(3, 7), life: rnd(26, 50) }); for (const q of foes) if (live(q) && Math.abs(q.x - e.x) < 130 && Math.abs(q.z - e.z) < 60) { q.burn = 0; q.slow = 200; khit(q, 2, { dmg: 13, ky: 0, stop: 9, fl: 'S', mul: 1 }); if (q.st === 'hurt') q.stun = 100; } },
  rush: e => { if (e.st === 'bub') { e.st = 'air'; e.vy = 2; } for (let i = 0; i < 6; i++) later(2 + i * 4, () => { if (!live(e)) return; const d = i % 2 ? -1 : 1; if (p.J) { const g = mkGhost(e.x - d * 34, p.y, 14, 0); g.dir = d; ghosts.push(g); } khit(e, 0, { rl: 1, dmg: i === 5 ? 14 : 5, ky: i === 5 ? 5.4 : 0, kx: .2, stop: i === 5 ? 11 : 3, dir: d, mul: 1 }); sfx('swing', i > 4); }); p.mp = Math.min(100, p.mp + 14); },
  lift: e => { e.st = 'air'; e.y = 4; khit(e, 0, { rl: 1, dmg: 11, ky: 7, kx: 0, stop: 10, fl: 'lo', mul: 1 }); ring(e.x, 0, e.z, EMO[0].l, 50, 16); add({ k: 'arc', q: [0, 50, 10, 200, 16, 4, 30, 1], m: 0, dir: p.dir, life: 14, x: e.x - p.dir * 24, y: 0, z: e.z + 1, fixd: 1 }); },
};
/* 換面派生一打中就引爆；太久沒打中就算了 */
function relayHit() {
  const r = p.rly; if (!r || T - r.t > 60) return; p.rly = null; if (!live(r.e)) return; const from = r.from, m = p.m;
  later(1, () => { if (!live(r.e)) return; RGO[r.k](r.e); }); p.cn = (p.cn || 0) + 1; p.mp = Math.min(100, p.mp + 8); combo.sc += 10; scAdd('relay', 500, scMul()); combo.rel = (combo.rel || 0) + 1; combo.cx = r.n; combo.cxT = T; combo.cxM = [from, m];
  add({ k: 'word', s: r.n, x: r.e.x, y: Math.min(150, r.e.y + 88), z: r.e.z, c: EMO[m].l, life: 56 }); sfx('perfect'); sfx('learn'); slowT = Math.max(slowT, 10); slowF = .35; zoom = .03; for (const [i, q] of [[0, from], [1, m]]) ring(r.e.x, r.e.y + 30, r.e.z, EMO[q].l, 44 + i * 26, 14 + i * 4, 1); if (ST.ls) ST.ls.log.push({ n: r.n, m, tr: 1 });
}
/* 每張面具本來就擅長的事 */
function roleMul(e, a) {
  if (a.env) return 1; const s = stOf(e); if (a.m === 1) { if (a.stop >= 11 && !(e.wh > 0)) e.burn = Math.max(e.burn || 0, 170); return s.air || s.bub ? 1.35 : 1; }
  if (a.m === 2) { e.slow = Math.max(e.slow || 0, 80); return 1; } if (a.m === 3) return p.y > 8 ? 1.25 : .9; return 1;
}
EV.holdUp = () => { sfx('splash'); for (const e of foesIn(150, 60)) if (e.y > 4 || e.st === 'air') { e.flo = 80; e.j = 0; e.vy = Math.max(e.vy, 2.4); ring(e.x, e.y + 20, e.z, EMO[2].l, 34, 14, .5); } };
