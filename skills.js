// skills.js：技能樹。節點以改變招式行為為主，數值節點每支只有一個。
/* c 花費碎片｜p 位置 [欄 0~2, 列]｜q 前置（任一即可）｜s 試看用的示範指令
   掛勾：hit 打中｜tick 招式進行到第 t 格｜evade 閃過攻擊｜sw 換面派生｜ctr 當身成功｜shot 飛行物生成｜gone 飛行物消失｜prop 打到場景物件｜mul 傷害倍率 */
let queue = []; const later = (t, f) => queue.push({ t, f });
const tickDmg = (e, d, m) => { if (e.st === 'dead' || e.dying || e.wh > 0 && e.ward !== m) return; if (e.hp - d <= 0 && scene !== 'train') { strike(e, { dmg: d + 1, kx: 1, ky: 3, stop: 3, fl: 'k', dir: -e.dir, m, env: 1 }); return; } e.hp = Math.max(1, e.hp - d); e.flash = 2; if (combo.n) { combo.dmg += d; combo.t = Math.max(combo.t, 30); } add({ k: 'num', s: d, x: e.x + rnd(-8, 8), y: e.y + 56, z: e.z, m, life: 24 }); };
const live = e => !/dead|held/.test(e.st) && !e.dying;
const once = (k, f) => { const q = serial + k; if (p.once !== q) { p.once = q; f(); } };
function homing(n, m, o = {}) { // 追蹤飛彈：先往外飛，再咬住最近的敵人
  sfx('shot'); const X = o.x ?? p.x, Y = o.y ?? p.y + 40, Z = o.z ?? p.z, L = foes.filter(live).sort((a, b) => Math.abs(a.x - X) - Math.abs(b.x - X));
  for (let i = 0; i < n; i++) { const a = (o.a ?? Math.PI * .5) + (i - (n - 1) / 2) * .62 + rnd(-.12, .12); shot({ k: 'hom', x: X, y: Y, z: Z, vx: Math.cos(a) * 4.6 * (o.flip ?? -p.dir), vy: Math.sin(a) * 4.2, vz: rnd(-.5, .5), life: 130, r: 10, dmg: o.dmg || 5, kx: .6, ky: o.ky || 0, stop: 3, m: Array.isArray(m) ? m[i % m.length] : m, sk: 1, mul: 1, tid: L.length ? L[i % L.length].id : 0, trail: [] }); }
}
function area(x, z, r, a, dz = 34) { for (const e of foes) if (live(e) && Math.abs(e.x - x) < r && Math.abs(e.z - z) < dz && e.y < 80) strike(e, { kx: 1, ky: 5, stop: 7, fl: 'l', dir: e.x >= x ? 1 : -1, m: p.m, mul: 1, env: 1, ...a }); }
const fireAt = (x, z, r = 34, life = 170) => { zones.push({ k: 'fire', x, z, r, t: 0, life }); };
const BR = [
  { n: '喜', t: '四張裡出手最快。往前是貼身連打，往上會帶人起飛，往下掃腿，往後把人甩到身後。' }, { n: '怒', t: '動作慢，但下手很重，按住「攻」可以蓄力。往前把人撞開，往上攔下空中的人，往下震地，往後扯回來再砸。' }, { n: '哀', t: '可以站得遠遠地打。往前連刺，往上湧出泉水，往下開出漩渦，往後把人勾回來再退開。' }, { n: '樂', t: '主要在空中打。往上帶人升空後可以繼續按「攻」，往前穿過敵人，往後把人捲回來。' }, { n: '面', t: '讓換面本身變成武器。按住「變」再推方向，出招途中也能換。' }];
const SK = {
  // ── 喜
  j0: { b: 0, p: [1, 0], c: 3, n: '拳頭變重', d: '每一條連段的最後一下，傷害提高 35%。', q: [], s: 'J J J J w40 >J >J >J', mul: a => /^j(4|[FUDB]3)$/.test(a.id) ? 1.35 : 1 },
  j1: { b: 0, p: [1, 1], c: 5, n: '笑彈', d: '「笑門踢」和「推心掌」打中之後，背後會飛出三枚追蹤笑彈。', q: ['j0'], s: 'J J J J', hit: mv => { if (/^(j4|jF3)$/.test(mv.id)) once('j1', () => homing(3, 0)); } },
  j2: { b: 0, p: [2, 2], c: 5, n: '慢半拍', d: '刺拳、直拳、鉤拳和往前的肘擊打中後，殘影會在原地補上同一拳。', q: ['jh'], s: 'J J J', hit: (mv, e) => { if (!/^j([123]|F[12]|U1)$/.test(mv.id)) return; once('j2', () => { const g = mkGhost(p.x, p.y, 26); ghosts.push(g); later(15, () => { if (!live(e)) return; g.x += g.dir * 8; sfx('swing'); if (Math.abs(e.x - g.x) < 74) strike(e, { dmg: 3, kx: .3, ky: 0, stop: 3, fl: '', dir: g.dir, m: 0, mul: 1 }); }); }); } },
  j3: { b: 0, p: [1, 2], c: 8, n: '笑到噴淚', d: '「笑拳連環」每打三拳，就會多飛出一枚追蹤笑彈，打得越久飛得越多。', q: ['j1'], s: 'f', tick: (mv, t) => { if (mv.id === 'jf' && [13, 21, 29].includes(t)) homing(1, 0, { a: rnd(1, 2.2), dmg: 4 }); } },
  j4: { b: 0, p: [2, 3], c: 8, n: '眾人皆笑', d: '「皮笑肉不笑」反擊成功時，附近每個敵人都會吃到一枚笑彈。', q: ['j2'], r: 'jm1', s: 'B', pre: () => later(46, () => hurtPlayer(5, -1, false, foes[0])), ctr: () => homing(Math.min(6, Math.max(2, foes.length)), 0, { dmg: 7, ky: 2.6 }) },
  j5: { b: 0, p: [1, 3], c: 10, n: '越笑越快', d: '連擊超過 10 下之後，喜的每一招都能更早接下一招，拳頭還會帶出殘影。', q: ['j3'], s: 'f J J J J J J J J', tick: () => { if (p.m === 0 && combo.n >= 10) p.after = Math.max(p.after, 4); } },
  j6: { b: 0, p: [1, 4], c: 15, n: '笑裡有炸', d: '被「追打」打中的人，落地時會爆開，把周圍的人一起炸上天。', q: ['j5'], r: 'jm2', s: '>J >J >J J', foes: [[457, 212], [480, 216], [560, 210]], hit: (mv, e, h) => { if (mv.id === 'jC' && h[6] > 10) e.bomb = 1; } },
  // ── 怒
  a0: { b: 1, p: [1, 0], c: 3, n: '急性子', d: '蓄力速度加快三分之一，「怒拳・滿」的傷害提高 25%。', q: [], s: '2 w20 C3', mul: a => a.id === 'ac3' ? 1.25 : 1 },
  a1: { b: 1, p: [1, 1], c: 5, n: '火氣很大', d: '蓄力到第二階以上再出拳，會放出追蹤火團：第二階兩團，蓄滿四團。', q: ['a0'], s: '2 w20 C2 w40 C3', tick: (mv, t) => { if (t === 4 && /^ac[23]$/.test(mv.id)) homing(mv.id === 'ac3' ? 4 : 2, 1, { dmg: 8 }); } },
  a2: { b: 1, p: [2, 2], c: 5, n: '餘燼未熄', d: '砸地和跺地之後會留下一片火，站在上面的敵人會持續受傷。', q: ['ah'], s: '2 w20 vJ vJ vJ', tick: (mv, t) => { const h = { a3: 18, aB3: 15, aD3: 14, ac2: 5, ac3: 5, t01: 15, t31: 18, aa1: 17, aAd: 17 }[mv.id]; if (h === t) fireAt(p.x + p.dir * (mv.id === 'aD3' ? 0 : 46), p.z, mv.id === 'ac3' ? 64 : 50); } },
  a3: { b: 1, p: [1, 2], c: 8, n: '燒進骨頭', d: '怒的重擊會讓敵人著火。用「破門而入」把著火的人打飛，撞到誰，誰就跟著燒起來。', q: ['a1'], s: '2 w20 >J >J >J', foes: [[457, 212], [560, 214], [600, 210]], hit: (mv, e, h) => { if (p.m === 1 && h[9] >= 9) e.burn = 200; } },
  a4: { b: 1, p: [2, 3], c: 8, n: '越打越氣', d: '蓄力時被打到不會中斷，受到的傷害減半，而且蓄力直接升一階。', q: ['a2'], s: '2 w20 C3', pre: () => { later(62, () => hurtPlayer(6, -1, false, foes[0])); later(84, () => hurtPlayer(6, -1, false, foes[0])); } },
  a5: { b: 1, p: [1, 3], c: 10, n: '還有餘震', d: '砸地和「震天動地」過半拍會再震一次，範圍更大，還會把倒地的人重新彈起來。', q: ['a3'], s: '2 w20 vJ vJ vJ', tick: (mv, t) => { if ((mv.id === 'a3' && t === 17) || (/^a(d|D3)$/.test(mv.id) && t === 13)) { const x = p.x + p.dir * 16, z = p.z; later(24, () => { sfx('boom'); kick(9); for (let i = 0; i < 3; i++) ring(x, 0, z, i % 2 ? '#fff' : EMO[1].c, 70 + i * 30, 16 + i * 4); add({ k: 'crack', x, y: 0, z, r: 88, life: 70, s: uid++ }); area(x, z, 118, { dmg: 9, ky: 5.6, fl: 'lo', m: 1 }, 44); }); } } },
  a6: { b: 1, p: [1, 4], c: 15, n: '第二隻手', d: '「追上去砸」落地之後，地底會伸出一隻大手，連旁邊的人一起掀飛。', q: ['a5'], r: 'am2', s: '2 w20 >J >J >J J', foes: [[457, 212], [500, 216], [560, 208]], tick: (mv, t) => { if (mv.id === 'aC' && t === 17) { const x = p.x + p.dir * 14, z = p.z; later(20, () => { add({ k: 'bighand', x, y: 0, z, life: 46 }); sfx('boom'); sfx('thunder'); kick(14, .3, EMO[1].c); area(x, z, 84, { dmg: 26, ky: 7, stop: 14, fl: 'lok', m: 1 }, 46); fireAt(x, z, 60, 200); }); } } },
  // ── 哀
  s0: { b: 2, p: [1, 0], c: 3, n: '雨勢變大', d: '所有淚彈和水柱的傷害提高 25%。', q: [], s: '3 w20 J J J', mul: a => /tear|beam|needle|orb/.test(a.k || '') ? 1.25 : 1 },
  s1: { b: 2, p: [1, 1], c: 5, n: '淚會找人', d: '淚彈會轉彎追著敵人跑，站得前面或後面一點都躲不掉。', q: ['s0'], s: '3 w20 J J J', foes: [[600, 186], [640, 240]], shot: s => { if (s.k === 'tear' && !s.sk) { s.home = 1; s.life = 80; } } },
  s2: { b: 2, p: [2, 2], c: 5, n: '地上積水', d: '雨和淚彈落地後會留下水窪。踩到的敵人會變慢，受到的傷害也多兩成。', q: ['sh'], s: '3 w20 u w90 J J', gone: s => { if (/needle|tear/.test(s.k) && s.y <= 3 && zones.filter(z => z.k === 'pud').length < 7 && !zones.some(z => z.k === 'pud' && Math.abs(z.x - s.x) < 26)) zones.push({ k: 'pud', x: s.x, z: s.z, r: 30, t: 0, life: 260 }); } },
  s3: { b: 2, p: [1, 2], c: 8, n: '忍不住了', d: '「嘆息水球」消失的時候會爆開，散成六枚追蹤淚彈。', q: ['s1'], s: '3 w20 f', gone: s => { if (s.k === 'orb') { sfx('splash'); ring(s.x, s.y, s.z, EMO[2].l, 50, 16, 1); homing(6, 2, { x: s.x, y: s.y, z: s.z, dmg: 5, ky: 2 }); } } },
  s4: { b: 2, p: [2, 3], c: 8, n: '傘不離身', d: '用過「傘花三連」或「開傘上頂」之後，會有一把水傘繞著你轉，靠近的敵人都會被削到。', q: ['s2'], s: '3 w20 J J J w40', tick: (mv, t) => { if (/^(s3|sU2)$/.test(mv.id) && t === 12) { shots = shots.filter(s => s.k !== 'umbo'); shot({ k: 'umbo', life: 230, r: 17, zr: 22, dmg: 4, rehit: 16, kx: .8, ky: 0, stop: 3, pierce: 1, sk: 1 }); } } },
  s5: { b: 2, p: [1, 3], c: 10, n: '把傘收起來', d: '「傘陣」結束時會收起來，對附近每個敵人各射出一枚追蹤水彈。', q: ['s3'], r: 'sm0', s: '3 w20 d w200', foes: [[457, 212], [500, 220], [560, 190]], gone: s => { if (s.k === 'trap') homing(Math.max(3, Math.min(6, foes.filter(live).length * 2)), 2, { x: s.x, y: 50, z: s.z, dmg: 7, ky: 2.4 }); } },
  s6: { b: 2, p: [1, 4], c: 15, n: '真的打雷了', d: '「午後雷陣雨」下雨的時候會落下四道雷，被劈到的人會麻痺。', q: ['s5'], r: 'sm0', s: '3 w20 u w110', tick: (mv, t) => { if (mv.id === 'su' && t === 12) for (let i = 0; i < 4; i++) later(16 + i * 26, () => { const L = foes.filter(e => live(e) && Math.abs(e.x - p.x) < 280); if (!L.length) return; const e = L[i % L.length]; add({ k: 'bolt', x: e.x, y: e.y, z: e.z, life: 14, s: uid++ }); sfx('thunder', 0, e.x); sfx('zap', 0, e.x); kick(7, .3, '#dff2ff'); strike(e, { dmg: 11, kx: 0, ky: 0, stop: 9, fl: 'S', dir: p.dir, m: 2, mul: 1, env: 1 }); }); } },
  // ── 樂
  l0: { b: 3, p: [1, 0], c: 3, n: '人來瘋', d: '離地越高，打得越痛，傷害最多提高 40%。', q: [], s: '4 w20 J J J J J J J', mul: () => p.m === 3 && p.y > 0 ? 1 + Math.min(.4, p.y / 200) : 1 },
  l1: { b: 3, p: [1, 1], c: 5, n: '跟屁風', d: '「落花踵」打中之後，會有兩道風刃追著掉下去的敵人打。', q: ['l0'], s: '4 w20 J J J J J J J', hit: mv => { if (mv.id === 'la4') once('l1', () => homing(2, 3, { dmg: 7, ky: 3.4 })); } },
  l2: { b: 3, p: [2, 2], c: 5, n: '再一下下', d: '在空中可以多衝刺兩次，戴哪張面具都有效。', q: ['lh'], s: '4 w20 ^J ^J ^J E w6 E w6 E w6 J' },
  l3: { b: 3, p: [1, 2], c: 8, n: '一路割過去', d: '空中衝刺會在路上留下風刃，碰到的敵人都會被割傷。', q: ['l1'], s: '4 w20 J J J J J E', tick: (mv, t) => { if (mv.id === 'lad' && [3, 7, 11].includes(t)) shot({ k: 'slash', y: p.y + 30, life: 30, r: 20, hr: 26, dmg: 5, kx: .5, ky: 2.6, stop: 3, pierce: 1, sk: 1, a: rnd(-.5, .5) }); } },
  l4: { b: 3, p: [2, 3], c: 8, n: '颱風尾', d: '「旋風步」和「龍捲笑」結束的時候，會放出一道往前走的小龍捲，把人捲起來。', q: ['l2'], s: '4 w20 f w60', tick: (mv, t) => { if ((mv.id === 'lf' && t === 24) || (mv.id === 'lu' && t === 26)) { sfx('wind'); shot({ k: 'torn', x: p.x + p.dir * 24, y: 0, vx: p.dir * 1.9, life: 100, r: 22, hr: 60, dmg: 3, rehit: 13, kx: .5, ky: 3.6, stop: 2, pierce: 1, sk: 1, fl: 'l' }); } } },
  l5: { b: 3, p: [1, 3], c: 10, n: '踩上癮', d: '用「踩著跳起」和「踩笑穴」連續踩、不落地，會一次比一次重，第三下還會震開周圍的人。', q: ['l3'], r: 'lm0', s: '4 w20 d w6 d w6 d', mul: a => /^(ld|lD3|x3d)$/.test(a.id) ? 1 + Math.min(1.2, (p.stomp || 0) * .4) : 1, hit: (mv, e) => { if (/^(ld|lD3|x3d)$/.test(mv.id)) once('l5', () => { p.stomp = (p.stomp || 0) + 1; if (p.stomp % 3 === 0) { const x = e.x, z = e.z; sfx('boom'); kick(9); ring(x, e.y, z, EMO[3].l, 90, 18); ring(x, 0, z, EMO[3].c, 100, 22); area(x, z, 90, { dmg: 12, ky: 5.4, m: 3 }); } }); } },
  l6: { b: 3, p: [1, 4], c: 15, n: '腳不沾地', d: '在空中每打中五下，就會放出一枚追蹤風刃，並補滿空中衝刺的次數。', q: ['l5'], s: '4 w20 J J J J J J J', hit: () => { if (p.y > 0) { p.airN = (p.airN || 0) + 1; if (p.airN % 5 === 0) { homing(1, 3, { dmg: 8, ky: 2.6 }); p.jumps = 0; p.dashes = 0; ring(p.x, p.y + 20, p.z, EMO[3].l, 34, 14, 1); } } } },
  // ── 面
  c0: { b: 4, p: [1, 0], c: 5, n: '面具殘響', d: '換面派生的時候，上一張面具的殘影會留在原地，慢一拍再補一擊。', q: [], s: 'J J 2 J 4 J J', sw: (from) => { const g = mkGhost(p.x, p.y, 34, from), x = p.x, y = p.y, z = p.z, d = p.dir; ghosts.push(g); later(18, () => { add({ k: 'arc', q: [0, 46, -30, 170, 16, 6, 34, .8], m: from, dir: d, life: 11, x, y, z, fixd: 1 }); sfx('swing', true); for (const e of foes) if (live(e) && (e.x - x) * d > -20 && (e.x - x) * d < 84 && Math.abs(e.z - z) < 24 && Math.abs(e.y - y) < 70) strike(e, { dmg: 7, kx: .6, ky: e.y > 0 ? 2.6 : 0, stop: 5, fl: '', dir: d, m: from, mul: 1 }); }); } },
  c1: { b: 4, p: [0, 1], c: 8, n: '四色彈', d: '換面的時機抓得剛剛好時，會有四種顏色的飛彈一起追出去。', q: ['c0'], s: 'J J 2 J 4', sw: (f, m, perf) => { if (perf) homing(4, [0, 1, 2, 3], { dmg: 6 }); } },
  c2: { b: 4, p: [2, 1], c: 8, n: '借花獻佛', d: '打中場景裡的東西時，碎片會自己飛去打敵人。', q: ['c0'], s: 'J w40 J', pos: 356, foes: [[450, 214], [480, 206]], prop: q => { homing(3, 2, { x: q.x, y: 26, z: q.z, dmg: 6, ky: 2 }); } },
  c3: { b: 4, p: [1, 2], c: 15, n: '百感交集', d: '在同一套連段裡，四張面具都打中過人的瞬間，情緒會一次爆開，把畫面內的敵人全部震上天。每套連段只有一次。', q: ['c1', 'c2'], s: 'J J 2 J 4 J 3 J', foes: [[457, 212], [474, 219], [560, 200], [360, 226]], hit: () => { if (combo.masks.size === 4 && !combo.burst) { combo.burst = 1; const x = p.x, z = p.z; later(8, () => { sfx('boom'); sfx('perfect'); kick(14, .5, '#ffffff'); slowT = 18; slowF = .3; for (let i = 0; i < 4; i++) { ring(x, 26, z, EMO[i].c, 90 + i * 45, 22 + i * 5, .5); burst(x, 30, z, 14, emo(i), 8, { life: 40, s: 5 }); } area(x, z, 260, { dmg: 18, ky: 6, stop: 12 }, 90); }); } } },
  // ── 招式節點：故事模式要先學才能用；練習和亂鬥全部開放
  jm0: { b: 0, p: [0, 0], c: 3, n: '上下開弓', d: '上＋技是「昇天笑」，起手無敵，能把人帶上天。下＋技是「掃堂腿」，能把人絆倒，也打得到躺在地上的人。', q: [], s: '>J vX w20 ^X', mv: ['ju', 'jd'] },
  jx: { b: 0, p: [0, 1], c: 4, n: '換成喜', d: '出招途中換成喜，會接出專屬的招式，由最後一下的方向決定：前是連打，上是帶上天，下是滑鏟，後是拉過來。', q: ['jm0'], s: '2 >J 1 w70 2 ^J 1 w80 2 vJ 1 w70 2 <J 1', mv: ['t10', 't20', 't30', 'x0f', 'x0u', 'x0d', 'x0b'] },
  jm1: { b: 0, p: [0, 2], c: 6, n: '笑臉迎人', d: '前＋技是「崩笑」，把人推去撞牆。後＋技是「皮笑肉不笑」，架住對方的攻擊再還手。', q: ['jx'], s: 'J J >X w50 <X', mv: ['jA', 'jB'], pre: () => later(150, () => hurtPlayer(5, -1, false, foes[0])) },
  jm2: { b: 0, p: [0, 3], c: 8, n: '還沒完', d: '「追打」的最後一下改成把人踢上天，自己也跟著飛上去，可以在空中再接一整套。', q: ['jm1'], s: '>J >J >J J J J J', hit: (mv, e, h) => { if (mv.id !== 'jC' || h[6] < 10) return; e.st = 'air'; e.bnc = 0; e.vy = e.boss ? 4.4 : 6.4; e.vx = p.dir * .4; e.y = Math.max(e.y, 2); p.y = Math.max(p.y, 4); p.vy = 5.6; p.ca = 0; p.auN = p.adN = p.afN = 0; ring(e.x, e.y + 20, e.z, EMO[0].l, 50, 14, 1); } },
  ji: { b: 0, p: [0, 4], c: 10, n: '我沒事', d: '戴著喜挨打的時候，會馬上站好，並補回一半失去的血。每十秒一次。', q: ['jm2'], s: 'J J w30 J J', pre: () => later(60, () => hurtPlayer(20, -1, true, foes[0])), took: d => { if (p.m !== 0 || T - (p.okT ?? -999) < 600 || p.hp <= 0) return; p.okT = T; p.st = 'free'; p.y = 0; p.vy = 0; p.stop = 4; p.inv = 46; p.hp = Math.min(100, p.hp + d * .5); p.glow = 14; sfx('perfect'); ring(p.x, p.y + 28, p.z, EMO[0].l, 46, 16, 1); wd('沒事', 0); } },
  jg: { b: 0, p: [2, 0], c: 4, n: '笑場', d: '戴著喜每打滿 12 下，下一次用「技」不會消耗情緒，傷害也多五成。', q: [], s: 'f J J J J f', struck: () => { if (p.m === 0 && !p.free && (combo.n + 1) % 12 === 0) { p.free = 1; sfx('item'); wd('笑場', 0); ring(p.x, p.y + 28, p.z, EMO[0].c, 40, 16, 1); } } },
  jh: { b: 0, p: [2, 1], c: 5, n: '接話', d: '戴著喜完美閃避時，會自動回敬對方一記上勾拳。', q: ['jg'], s: 'J w60 J', pre: () => later(70, () => { roll(); hurtPlayer(6, -1, false, foes[0]); }), evade: e => { if (p.m !== 0 || !e || T - (p.anT ?? -99) < 50) return; p.anT = T; later(10, () => { if (p.st === 'free' || p.st === 'roll') { p.mv = null; p.lastE = e; begin('jBx', { d: e.x >= p.x ? 1 : -1 }); p.x = clamp(e.x - p.dir * 30, 20, WORLD - 20); p.z = e.z + .5; } }); } },
  am0: { b: 1, p: [0, 0], c: 3, n: '上火跺腳', d: '上＋技是「怒火柱」，往前燒出四道火。下＋技是「震腳」，把周圍的人全部震起來。', q: [], s: '2 w20 vX w20 ^X', mv: ['au', 'ad'] },
  ax: { b: 1, p: [0, 1], c: 4, n: '換成怒', d: '出招途中換成怒，會接出專屬的招式，由最後一下的方向決定：前是撞開，上是跳起來往下砸，下是跺出火，後是扯過來砸。', q: ['am0'], s: '>J 2 w80 1 ^J 2 w80 1 vJ 2 w80 1 <J 2', mv: ['t01', 't21', 't31', 'x1f', 'x1u', 'x1d', 'x1b'] },
  am1: { b: 1, p: [0, 2], c: 6, n: '大聲一點', d: '前＋技是「燎原」，推出一道火浪。後＋技是「怒吼」，震住附近的人，自己的攻擊也會提高一陣子。', q: ['ax'], s: '2 w20 >X w50 <X J J', mv: ['aA', 'aB'] },
  am2: { b: 1, p: [0, 3], c: 8, n: '用力壓下去', d: '「追上去砸」的震波變大一倍，連旁邊的人也會被震起來。', q: ['am1'], s: '2 w20 >J >J >J J', foes: [[457, 212], [540, 216], [620, 208]], tick: (mv, t) => { if (mv.id === 'aC' && t === 16) { for (let i = 0; i < 3; i++) ring(p.x, 0, p.z, i % 2 ? '#fff' : EMO[1].c, 80 + i * 34, 18 + i * 4); area(p.x, p.z, 130, { dmg: 10, ky: 5.8, stop: 8, fl: 'lo', m: 1 }, 50); } } },
  ai: { b: 1, p: [0, 4], c: 10, n: '遷怒', d: '戴著怒打倒敵人的時候，怒氣會炸開來，燒到旁邊的人。', q: ['am2'], s: '2 w20 C3', foes: [[457, 212], [500, 216], [520, 206]], pre: () => { foes[0].frail = 1; }, kill: (e, a) => { if (p.m !== 1 || a.anger) return; const x = e.x, z = e.z; later(4, () => { sfx('explode', 0, x); kick(8, .2, EMO[1].c); add({ k: 'fire', x, y: 18, z, r: 60, life: 22 }); ring(x, 0, z, EMO[1].c, 90, 18); area(x, z, 92, { dmg: 14, ky: 5, m: 1, anger: 1 }, 44); }); } },
  ag: { b: 1, p: [2, 0], c: 4, n: '先忍著', d: '每次挨打都會存下火氣，最多三格。下一次按住「攻」，就直接從存下的那一階開始蓄力。', q: [], s: '2 w90 C2', pre: () => { later(30, () => hurtPlayer(12, -1, false, foes[0])); later(64, () => hurtPlayer(12, -1, false, foes[0])); }, took: d => { const o = gLv(); p.grudge = Math.min(100, (p.grudge || 0) + d * 3.4); if (gLv() > o) { sfx('charge', gLv()); p.glow = 10; if (p.m === 1) wd('忍', 1); } } },
  ah: { b: 1, p: [2, 1], c: 5, n: '不會退讓', d: '出「重手」「反手撕」「砸地」的時候，被輕攻擊打到不會中斷。', q: ['ag'], s: '2 w20 J J J', pre: () => { later(44, () => hurtPlayer(4, -1, false, foes[0])); later(70, () => hurtPlayer(4, -1, false, foes[0])); } },
  sm0: { b: 2, p: [0, 0], c: 3, n: '雨和陷阱', d: '上＋技是「午後雷陣雨」，雨會追著敵人下。下＋技是「傘陣」，把附近的人吸過去。', q: [], s: '3 w20 vX w40 ^X', mv: ['su', 'sd'] },
  sx: { b: 2, p: [0, 1], c: 4, n: '換成哀', d: '出招途中換成哀，會接出專屬的招式，由最後一下的方向決定：前是水柱，上是湧泉，下是漩渦，後是勾回來關住。', q: ['sm0'], s: '>J 3 w90 1 ^J 3 w90 1 vJ 3 w110 1 <J 3', mv: ['t02', 't12', 't32', 'x2f', 'x2u', 'x2d', 'x2b'] },
  sm1: { b: 2, p: [0, 2], c: 6, n: '淚流成河', d: '前＋技是「淚流成河」，射出長長的水柱。後＋技是「傘遁」，留下替身，自己往後退。', q: ['sx'], s: '3 w20 >X w60 <X', mv: ['sA', 'sB'] },
  sm2: { b: 2, p: [0, 3], c: 8, n: '水牢', d: '「別走」把人拉回來之後，會直接關進水泡裡。頭目關不住，會改成變慢。', q: ['sm1'], s: '3 w20 >J >J >J J', hit: (mv, e) => { if (mv.id !== 'sC') return; later(9, () => { if (!live(e) || e.wh > 0) return; sfx('splash'); ring(e.x, e.y + 30, e.z, EMO[2].l, 46, 16, 1); if (e.boss || e.elite) e.slow = 220; else { e.st = 'bub'; e.t = 0; e.vx = e.vy = 0; } }); } },
  si: { b: 2, p: [0, 4], c: 10, n: '淚痕', d: '同一個敵人被淚彈打中五次，就會被水泡包住。頭目關不住，會改成變慢並受到一次重擊。', q: ['sm2'], s: '3 w20 J J J J J J', struck: (e, a) => { if (a.k !== 'tear' || e.st === 'bub' || (e.tearN = (e.tearN || 0) + 1) < 5) return; e.tearN = 0; later(2, () => { if (!live(e)) return; sfx('splash'); ring(e.x, e.y + 30, e.z, EMO[2].l, 46, 16, 1); if (e.boss || e.elite) { e.slow = 200; tickDmg(e, 14, 2); } else { e.st = 'bub'; e.t = 0; e.vx = e.vy = 0; } }); } },
  sg: { b: 2, p: [2, 0], c: 4, n: '撐著傘', d: '戴著哀閃避時，傘會張開，把飛過來的東西全部彈回去，每次還會補一點情緒。', q: [], s: '3 w20 J J', pre: () => [60, 100].forEach(t => later(t, () => { roll(); bots.push({ k: 'bottle', x: p.x + 14, y: 30, z: p.z, vx: -4, vy: 0, vz: 0, t: 0, dir: -1 }); })) },
  sh: { b: 2, p: [2, 1], c: 5, n: '不要靠近我', d: '戴著哀的時候，只要有人貼到身邊，就會自動濺出水花把他推開。每四秒一次。', q: ['sg'], s: '3 w20 J J J J', foes: [[440, 212], [560, 212]] },
  lm0: { b: 3, p: [0, 0], c: 3, n: '上捲下踩', d: '上＋技是「龍捲笑」，捲著周圍的人一起升空。下＋技是「踩笑穴」，踩到人會再彈起來。', q: [], s: '4 w20 ^X w30 vX', mv: ['lu', 'ld'] },
  lx: { b: 3, p: [0, 1], c: 4, n: '換成樂', d: '出招途中換成樂，會接出專屬的招式，由最後一下的方向決定：前是穿過去，上是龍捲，下是踩著跳，後是後翻捲風。', q: ['lm0'], s: '>J 4 w80 1 ^J 4 J J w90 1 vJ 4 w80 1 <J 4', mv: ['t03', 't13', 't23', 'x3f', 'x3u', 'x3d', 'x3b'] },
  lm1: { b: 3, p: [0, 2], c: 6, n: '風箏線', d: '前＋技是「風箏線」，丟出會自己飛回來的風輪。後＋技是「起風了」，把前面一整排的人吹上天。', q: ['lx'], s: '4 w20 >X w60 <X K J J', mv: ['lA', 'lB'] },
  lm2: { b: 3, p: [0, 3], c: 8, n: '下一個換你', d: '「追風」之後再按「攻」，會飛去追旁邊的另一個人，最多可以連追三個。', q: ['lm1'], s: '4 w20 >J >J >J J J J', foes: [[457, 212], [520, 216], [580, 206]] },
  li: { b: 3, p: [0, 4], c: 10, n: '帶你飛', d: '戴著樂在空中按「攻」，會自己飛到最近的浮空敵人旁邊，不用自己算距離。', q: ['lm2'], s: '4 w20 ^J ^J ^J J J J', foes: [[540, 212], [560, 218]], pre: () => later(46, () => foes.forEach(e => { e.st = 'air'; e.vy = 6.4; e.y = 20; e.vx = 0; })), tick: (mv, t) => { if (mv.id !== 'la1' || t !== 1 || near(46)) return; const e = foes.filter(q => live(q) && q.y > 14 && Math.abs(q.x - p.x) < 190 && Math.abs(q.z - p.z) < 50).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (!e) return; const x0 = p.x; p.dir = e.x >= p.x ? 1 : -1; p.x = clamp(e.x - p.dir * 30, 20, WORLD - 20); p.y = Math.max(8, e.y - 2); p.z = e.z; p.vy = 1.6; for (let i = 0; i < 5; i++) if (p.J) ghosts.push(mkGhost(lerp(x0, p.x, i / 5), p.y, 8 + i * 2)); sfx('dash'); sfx('wind'); } },
  lg: { b: 3, p: [2, 0], c: 4, n: '順風', d: '完美閃避時多補 20 點情緒，接下來三秒傷害提高 25%。', q: [], s: '4 w60 J J J', pre: () => later(44, () => { roll(); hurtPlayer(5, -1, false, foes[0]); }), mul: () => T - (p.wdT ?? -999) < 180 ? 1.25 : 1, evade: () => { if (T - (p.evT ?? -999) < 90) return; p.evT = p.wdT = T; p.mp = Math.min(100, p.mp + 20); ring(p.x, p.y + 26, p.z, EMO[3].l, 60, 18, 1); wd('順風', 3); } },
  lh: { b: 3, p: [2, 1], c: 5, n: '輕飄飄', d: '戴著樂在空中按住「閃」，會慢慢飄下來，空中連段更好接。', q: ['lg'], s: '4 w20 ^J ^J ^J J J w90', pre: () => later(130, () => { held.L = true; later(100, () => { held.L = false; }); }) },
  // ── 面
  cg: { b: 4, p: [0, 0], c: 3, n: '順手一擊', d: '換面之後的一秒半內，攻擊傷害提高 20%。', q: [], s: 'J J 2 J J', mask: () => { p.sharp = 90; }, mul: () => p.sharp > 0 ? 1.2 : 1 },
  ch: { b: 4, p: [2, 0], c: 6, n: '餘情未了', d: '換面之後，上一張面具還會再幫你三秒。喜：打中會補情緒；怒：傷害提高 15%；哀：打中會讓敵人變慢；樂：跑得更快。', q: [], s: '3 w10 1 J J J J', mask: from => { p.echo = { m: from, t: 200 }; }, mul: () => p.echo && p.echo.m === 1 ? 1.15 : 1, struck: e => { if (!p.echo) return; if (p.echo.m === 0) p.mp = Math.min(100, p.mp + 2); if (p.echo.m === 2) e.slow = Math.max(e.slow || 0, 70); } },
  ci: { b: 4, p: [2, 2], c: 12, n: '碎了也好', d: '快要倒下的時候，臉上的面具會替你碎掉，保住 35% 的血，並震開周圍的人。每次挑戰只有一次。', q: ['c1', 'c2'], s: 'J J w40 J J', pre: () => later(60, () => { p.hp = 5; hurtPlayer(20, -1, true, foes[0]); }) },
};
const wd = (s, m) => add({ k: 'word', s, x: p.x, y: p.y + 84, z: p.z, c: EMO[m].l, life: 40 }), gLv = () => { const g = p.grudge || 0; return g >= 95 ? 3 : g >= 60 ? 2 : g >= 25 ? 1 : 0; };
const umbBack = b => { reflect(b.x - 2, b.x + 2, b.y - 2, b.y + 2, p.z); p.mp = Math.min(100, p.mp + 5); ring(p.x + p.dir * 16, p.y + 28, p.z, EMO[2].l, 30, 12, 1); };
/* 招式鎖：只有故事模式要先學 */
const LOCK = {}; for (const id in SK) if (SK[id].mv) for (const q of SK[id].mv) LOCK[q] = id;
const locked = id => ST.on && LOCK[id] && !has(LOCK[id]);
for (const id in SK) SK[id].id = id;

/* ───────── 狀態與存檔 ───────── */
const KEYS = 'yuye-skill-v2'; let own = new Set(), shards = 6, preview = null, paid = new Set(), GL = null, gR = 0, gF = 0, gGot = 0; // paid 花碎片買的；GL 每一章、每一關已經領過多少；gR 這一趟累計
const XN = ['jx', 'ax', 'sx', 'lx'];
try { const v1 = localStorage.getItem('yuye-skill-v1'), o = JSON.parse(localStorage.getItem(KEYS) || 'null') || (v1 ? (q => ({ own: q.own, sh: (+q.sh || 0) + 20 }))(JSON.parse(v1)) : null); if (o) { own = new Set((o.own || []).filter(i => SK[i])); shards = +o.sh || 0; paid = new Set(o.pd ? o.pd.filter(i => own.has(i)) : [...own].filter(i => !XN.includes(i))); GL = o.gl || null; } } catch (e) {}
const saveSk = () => { try { localStorage.setItem(KEYS, JSON.stringify({ own: [...own], sh: shards, pd: [...paid], gl: GL || {} })); } catch (e) {} };
const has = id => preview === id || own.has(id);
const fire = (h, ...a) => { for (const id in SK) if (SK[id][h] && has(id)) SK[id][h](...a); };
const skMul = a => { let m = 1; for (const id in SK) if (SK[id].mul && has(id)) m *= SK[id].mul(a); return m; };
/* 碎片：第一次打到的部分全額，之前已經領過的部分（重玩、死掉重來）只給一半 */
function gainSh(n) {
  if (!GL) { GL = {}; for (let i = 0; i < ST.max + (GOLD ? 1 : 0); i++) GL['c' + i] = 999; } // 舊存檔：過關的章節都算領過
  const k = scKey(), prev = GL[k] || 0, full = clamp(gR + n - Math.max(prev, gR), 0, n); gR += n; GL[k] = Math.max(prev, gR); gF += full + (n - full) * .5; const w = Math.floor(gF); gF -= w; shards += w; gGot += w; saveSk();
}
const gain = n => { if (scene === 'battle') gainSh(n); };
const giftSk = k => { if (paid.has(k)) { paid.delete(k); shards += SK[k].c; } own.add(k); saveSk(); }; // 劇情送的；自己先買了就退回碎片
/* 技能樹只放現在用得到的：故事裡看身上的面具，其他時候看故事走到哪。只有一張面具時沒得換，「換成喜」先收起來，後面的招改成直接接在它前面那招 */
const hasM = m => !m || (ST.on ? !!ST.own[m] : !!(GOLD || ST.all) || CHAP[ST.max].own.includes(m) || Object.values(SK).some(s => s.b === m && own.has(s.id)));
const oneM = () => [0, 1, 2, 3].filter(hasM).length < 2, showB = b => b < 4 ? hasM(b) : !oneM(), showN = s => showB(s.b) && !(s.id === 'jx' && oneM()), preQ = s => oneM() ? s.q.flatMap(k => k === 'jx' ? SK.jx.q : [k]) : s.q;
const canLearn = () => Object.values(SK).filter(s => showN(s) && canBuy(s)).length;
const treeTxt = () => { const n = canLearn(); $('eTree').textContent = n ? `技能樹（能學 ${n} 招）` : '技能樹'; };
const canBuy = s => !own.has(s.id) && shards >= s.c && (!s.q.length || preQ(s).some(q => own.has(q))) && (!s.r || own.has(s.r));
function updSkills() {
  for (const q of queue) q.t--; const go = queue.filter(q => q.t <= 0); queue = queue.filter(q => q.t > 0); go.forEach(q => q.f()); if (p.y <= 0) { p.stomp = 0; p.airN = 0; } if (p.sharp > 0) p.sharp--; if (p.echo && --p.echo.t <= 0) p.echo = null;
  if (p.m === 2 && !p.bare && has('sh') && !stBusy() && T - (p.pushT ?? -999) > 240 && p.st !== 'down') { const e = foes.find(q => live(q) && q.st !== 'down' && !(q.inv > 0) && Math.abs(q.x - p.x) < 34 && Math.abs(q.z - p.z) < 16 && Math.abs(q.y - p.y) < 30); if (e) { p.pushT = T; sfx('splash'); burst(p.x, p.y + 20, p.z, 22, emo(2), 5); ring(p.x, 0, p.z, EMO[2].l, 60, 16); area(p.x, p.z, 52, { dmg: 5, kx: 6, ky: 2.6, stop: 5, fl: 'k', m: 2 }, 26); } }
  for (const e of foes) if (e.burn > 0) { e.burn--; if (e.burn % 26 === 0) tickDmg(e, 2, 1); if (T % 3 === 0) add({ k: 'dot', x: e.x + rnd(-9, 9), y: e.y + rnd(6, 54), z: e.z + 1, vx: rnd(-.3, .3), vy: rnd(.8, 1.8), g: -.02, c: ['#ffe08a', '#ff9a40', '#e8482c'][T % 3 | 0], s: rnd(2, 4.5), life: 18 }); }
  for (const z of zones) { if (z.k === 'fire') { if (z.t % 34 === 2) sfx('crackle', 0, z.x); if (z.t % 24 === 5) for (const e of foes) if (live(e) && e.y < 6 && Math.abs(e.x - z.x) < z.r && Math.abs(e.z - z.z) < 20) tickDmg(e, 3, 1); } else if (z.k === 'pud') for (const e of foes) if (e.y < 4 && Math.abs(e.x - z.x) < z.r + 6 && Math.abs(e.z - z.z) < 18) e.slow = 6; }
  for (const e of foes) if (e.slow > 0) e.slow--;
}
function skShot(s) { // 技能飛行物的移動
  if (s.k === 'hom') {
    s.trail.unshift([s.x, s.y, s.z]); if (s.trail.length > 9) s.trail.pop(); let e = foes.find(q => q.id === s.tid && live(q)); if (!e && s.t % 6 === 0) { let bd = 1e9; for (const q of foes) if (live(q)) { const d = Math.abs(q.x - s.x) + Math.abs(q.z - s.z); if (d < bd) { bd = d; e = q; } } if (e) s.tid = e.id; }
    if (e && s.t > 10) { const dx = e.x - s.x, dy = e.y + 30 - s.y, dz = e.z - s.z, l = Math.hypot(dx, dy, dz) || 1, k = Math.min(.24, .05 + s.t * .004), v = 7.4; s.vx += (dx / l * v - s.vx) * k; s.vy += (dy / l * v - s.vy) * k; s.vz += (dz / l * v - s.vz) * k; if (e.st === 'down') s.fl = 'o'; } else { s.vx *= .95; s.vy *= .95; } if (s.y < 6) { s.y = 6; s.vy = Math.abs(s.vy) * .4; }
  } else if (s.k === 'umbo') { const a = s.t * .11; s.x = p.x + Math.cos(a) * 58; s.z = p.z + Math.sin(a) * 20; s.y = p.y + 34; }
  else if (s.home) { const e = near(260); if (e && s.t > 3) { s.vy += clamp((e.y + 28 - s.y) * .02, -.5, .5); s.vy *= .9; s.vz += clamp((e.z - s.z) * .03, -.5, .5); s.vz *= .9; } }
}

/* ───────── 描繪 ───────── */
function drawSkZone(z) {
  const a = Math.min(1, z.t / 8, (z.life - z.t) / 24), X = SX(z.x);
  if (z.k === 'pud') { cx.globalAlpha = .5 * a; for (let y = -10; y <= 10; y++) { const w = Math.sqrt(1 - y * y / 110) * z.r; pr(X - w, z.z + y, w * 2, 1, y < -4 ? '#cfe6f8' : '#c197fe'); } cx.globalAlpha = a; pxRing(X, z.z, (z.t * .6) % z.r, .33, '#ffffff', 1); cx.globalAlpha = 1; return; }
  cx.globalAlpha = .45 * a; for (let y = -12; y <= 12; y++) { const w = Math.sqrt(1 - y * y / 150) * z.r; pr(X - w, z.z + y, w * 2, 1, '#3a1410'); } cx.globalAlpha = 1;
  for (let i = 0; i < z.r / 2.4; i++) { const g = Math.sin(i * 12.9) * 43758 % 1, u = Math.abs(g) * 2 - 1, v = ((i * 7) % 11) / 5.5 - 1, h = (6 + Math.abs(Math.sin(T * .16 + i * 1.7)) * 15) * a * (1 - Math.abs(u) * .4), x = X + u * z.r * .9, y = z.z + v * 9; for (let k = 0; k < h; k += 2) { const w = Math.max(1, (1 - k / h) * 5); pr(x - w / 2 + Math.sin(T * .3 + k * .4 + i) * 1.4, y - k - 2, w, 2, k < h * .25 ? '#fff0b0' : k < h * .55 ? '#ffab48' : k < h * .8 ? '#ef5a2c' : '#a82a20'); } }
}
const SK_SHOT = {
  hom(s) { const E = EMO[s.m] || EMO[0]; for (let i = s.trail.length - 1; i > 0; i--) { const [x, y, z] = s.trail[i], w = 6 * (1 - i / s.trail.length); pr(SX(x) - w / 2, z - y * YS - w / 2, w, w, i > 5 ? E.d : E.c); } const X = SX(s.x), Y = SY(s); if (s.m === 1) { for (let i = 0; i < 5; i++) pr(X - 3 + i + Math.sin(T * .5 + i) * 1.5, Y - 8 - (T + i * 3) % 6, 3, 4, '#ff9a40'); } pr(X - 4, Y - 4, 9, 9, E.d); pr(X - 3, Y - 4, 7, 8, E.c); pr(X - 2, Y - 2, 4, 4, '#ffffff'); if (s.m === 3) for (let r = 0; r < 9; r++) { const a = T * .6 + r * .16; pr(X + Math.cos(a) * (4 + r), Y + Math.sin(a) * (4 + r) * .6, 2, 2, E.l); pr(X - Math.cos(a) * (4 + r), Y - Math.sin(a) * (4 + r) * .6, 2, 2, E.l); } },
  umbo(s) { const X = SX(s.x), Y = SY(s), E = EMO[2]; for (let y = -8; y <= 8; y++) { const w = Math.sqrt(1 - y * y / 70) * 19; pr(X - w, Y + y, w * 2, 1, y < -3 ? E.l : y < 3 ? E.c : E.d); } for (let k = 0; k < 6; k++) { const a = T * .35 + k * TAU / 6; for (let r = 2; r < 19; r += 1.5) pr(X + Math.cos(a) * r, Y + Math.sin(a) * r * .42, 1, 1, '#ffffff'); } },
  slash(s) { const X = SX(s.x), Y = SY(s), g = 1 - s.t / s.life, E = EMO[3]; for (let i = -18; i <= 18; i++) { const w = (1 - Math.abs(i) / 18) * 6 * g; if (w > .6) pr(X + i * .5 + s.a * i, Y + i, w, 1, Math.abs(i) < 9 ? '#ffffff' : E.c); } },
  torn(s) { FX.twist({ x: s.x, z: s.z, t: s.t, life: s.life, m: 3 }); },
};
const SK_FX = {
  bolt(f) { const g = seeded(f.s * 57 + 3), X = SX(f.x); let x = X + 20; for (let y = 0; y < SY(f); y += 6) { const nx = X + (g() - .5) * 26 * (1 - y / (SY(f))); for (let q = 0; q < 6; q++) { const w = f.t < 5 ? 5 : 2; pr(lerp(x, nx, q / 6) - w / 2 - 1, y + q, w + 2, 1, '#d3b6fd'); pr(lerp(x, nx, q / 6) - w / 2, y + q, w, 1, '#ffffff'); } x = nx; } pxRing(X, f.z, f.t * 4, .35, '#dff2ff', 2); },
};

/* ───────── 介面 ───────── */
let tabB = 0, selN = null;
function openTree(b) { paused = true; releaseAll(); $('tree').hidden = false; $('panel').hidden = true; if (b !== undefined) tabB = b; drawTree(); }
const closeTree = () => { $('tree').hidden = true; treeTxt(); if (scene !== 'title' && $('pause').hidden) paused = false; };
function drawTree() {
  const show = showB; if (!show(tabB)) tabB = [0, 1, 2, 3].find(hasM) ?? 0;
  const col = tabB < 4 ? EMO[tabB].c : '#f0ede2', L = Object.values(SK).filter(s => s.b === tabB && showN(s)), rows = Math.max(...L.map(s => s.p[1])) + 1; if (!selN || !L.includes(SK[selN])) selN = L[0].id; $('tree').style.setProperty('--c', col);
  $('tSh').textContent = shards; $('tTabs').innerHTML = BR.map((b, i) => !show(i) ? '' : `<button data-b="${i}" class="${i === tabB ? 'on' : ''}" style="--c:${i < 4 ? EMO[i].c : '#f0ede2'}"><b data-n="${b.n}">${b.n}</b><small>${Object.values(SK).filter(s => s.b === i && showN(s) && own.has(s.id)).length}／${Object.values(SK).filter(s => s.b === i && showN(s)).length}</small></button>`).join('');
  document.querySelectorAll('#tTabs b').forEach(b => brush(b, b.dataset.n, isEN && innerWidth < 760 ? 15 : 22, 1.34)); $('tTag').textContent = BR[tabB].t; const x = s => s.p[0] * 33.33 + 16.67, y = s => (s.p[1] + .5) / rows * 100;
  const rec = [...L].sort((a, b) => a.p[1] - b.p[1] || a.p[0] - b.p[0]).find(q => !own.has(q.id) && (!q.q.length || preQ(q).some(k => own.has(k))) && (!q.r || own.has(q.r))); if (rec) $('tTag').insertAdjacentHTML('beforeend', `<em>推薦下一個：${rec.n}</em>`);
  $('tMap').style.height = rows * 86 + 'px'; $('tMap').innerHTML = `${tabB < 4 ? '<div id="tCol"><i>招式</i><i>加強</i><i>特性</i></div>' : ''}<svg viewBox="0 0 100 100" preserveAspectRatio="none">${L.flatMap(s => [...preQ(s), ...(s.r ? [s.r] : [])].filter(q => L.includes(SK[q])).map(q => `<line x1="${x(SK[q])}" y1="${y(SK[q])}" x2="${x(s)}" y2="${y(s)}" class="${own.has(q) ? (own.has(s.id) ? 'on' : 'near') : ''}"/>`)).join('')}</svg>` + L.map(s => `<button data-n="${s.id}" class="nd ${own.has(s.id) ? 'own' : canBuy(s) ? 'can' : ''} ${s.id === selN ? 'sel' : ''} ${s.c >= 15 ? 'ult' : ''} ${s.mv ? 'mv' : ''} ${rec && rec.id === s.id ? 'rec' : ''}" style="left:${x(s)}%;top:${y(s)}%"><b>${s.n}</b></button>`).join('');
  const s = SK[selN], o = own.has(s.id), miss = s.r && !own.has(s.r), Q0 = preQ(s), lock = miss || Q0.length && !Q0.some(q => own.has(q)); $('tInfo').innerHTML = `<h3>${s.n}</h3><p>${s.d}${s.mv ? '<small>在故事模式裡要先學會才能用，練習和亂鬥則是直接開放。</small>' : ''}</p><div><button id="tTry">試看效果</button><button id="tBuy" ${o || !canBuy(s) ? 'disabled' : ''}>${o ? '已經學會了' : lock ? '先學會 ' + (miss && !(Q0.length && !Q0.some(q => own.has(q))) ? SK[s.r].n : Q0.map(q => SK[q].n).join(' 或 ')) : shards < s.c ? `碎片不足，需要 ${s.c}` : `學習，花 ${s.c} 碎片`}</button></div>`;
}
$('tree').onclick = e => {
  const t = e.target.closest('button'); if (!t) return; audio(); if (t.dataset.b) { tabB = +t.dataset.b; drawTree(); } else if (t.dataset.n) { selN = t.dataset.n; drawTree(); }
  else if (t.id === 'tBuy') { const s = SK[selN]; if (canBuy(s)) { own.add(s.id); paid.add(s.id); shards -= s.c; saveSk(); sfx('learn'); drawTree(); } }
  else if (t.id === 'tTry') { const s = SK[selN]; startPv({ n: s.n, s: s.s, foes: s.foes, pos: s.pos, pv: s.id, pre: s.pre && (() => s.pre()) }, 'tree'); }
  else if (t.id === 'tAll') { own = new Set(Object.keys(SK)); saveSk(); drawTree(); } else if (t.id === 'tNone') { for (const i of paid) if (own.has(i)) shards += SK[i].c; own = new Set(XN.filter(i => own.has(i) && !paid.has(i))); paid.clear(); saveSk(); drawTree(); } else if (t.id === 'tClose') closeTree();
};
