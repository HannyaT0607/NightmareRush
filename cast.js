// cast.js：劇情人物的造型、新敵人與頭目的招式
/* 現在認識的人有膚色；記憶裡的人只剩影子。阿嬤例外，是褪色的照片色 */
const NH = {}, SKIRT = { W: 1 }, HANDC = {};
const FACES = { // 半側面。眼睛都在影子裡，只留眼窩；黑影則是兩點微光
  flat: ['.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMM.', 'MMXXXMMXXM.', 'MMMMMMMMMMM', 'MMMMMMMLmMM', 'mMMMMMMMMM.', '.mMMMMKKMM.', '..mmMMMMM..', '....mMMM...'],
  glass: ['.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MGGWGMGWGM.', 'GGWGGGWGGM.', 'MGGGGMGGGMM', 'MMMMMMMLmMM', 'mMMMMMMMMM.', '.mMMMMKKMM.', '..mmMMMMM..', '....mMMM...'],
  girl: ['.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMM.', 'MMXXXMMXXM.', 'MMMMMMMMMMM', 'MMRRMMMLmMM', 'mMMMMMMMMM.', '.mMMMrrMMM.', '..mmMMMMM..', '....mMMM...'],
  soft: ['.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMM.', 'MMXXXMMXXM.', 'MMMMMMMMMMM', 'MMMMMMMLmMM', 'mMMMMMMMKM.', '.mMMMKKKMM.', '..mmMMMMM..', '....mMMM...'],
  none: ['.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMM.', 'MMXXXMMXXM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'mMMMMMMMMM.', '.mMMMXXMMM.', '..mmMMMMM..', '....mMMM...'],
  shade: ['.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMM.', 'MMMEEMMEMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'mMMMMMMMMM.', '.mMMMMMMMM.', '..mmMMMMM..', '....mMMM...'],
  tired: ['.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMM.', 'MMMEMMMEMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'mMMMMMMMMM.', '.mMMMMMMMM.', '..mmMMMMM..', '....mMMM...'],
  brow: ['.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMEMMMMMEM.', 'MMMEEMMEMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'mMMMMMMMMM.', '.mMMXXXXMM.', '..mXMMMMX..', '....mMMM...'],
};
const SKP = { ...BAREP, r: '#b85a50', G: '#23282e', W: '#c9d6dc' }, SHP = { M: '#2b343a', m: '#1b2126', L: '#39444b', D: '#12171b', X: '#090c0e', K: '#090c0e', E: 1 };
function mkNH(k, o) { // o：hair [暗,中,亮]、face、pal、len 後髮長度、frg 瀏海、more 額外描點
  const g = Array.from({ length: 26 }, () => Array(26).fill(0)), set = (x, y, c) => { if (x >= 0 && y >= 0 && x < 26 && y < 26) g[y][x] = c === 1 ? 1 : c ? u32(c) : 0; }, [H, h, i] = o.hair, fat = o.fat || 1;
  const inH = (x, y) => skull(x, y, fat, o.tall || 1), tone = (x, y) => { const q = (x - 8) / 11 * .55 + (y - 9) / 10; return q < -.4 && q > -.7 && (x + (y >> 1)) % 5 !== 0 ? i : q > .5 || x < 2 ? H : h; };
  if (!o.bald) for (let y = 0; y < 20; y++) for (let x = 0; x < 24; x++) if (inH(x, y) && !(x > 7 && y > 17)) set(x, y, tone(x, y));
  if (o.len) for (let y = 12; y < 12 + o.len; y++) for (let x = 1; x < 9 - Math.max(0, y - 20); x++) set(x, y, x < 3 || (x + y) % 6 === 0 ? H : h);
  headBase(set, o.pal.M, o.pal.m);
  o.face.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.' && o.pal[ch] && inFace(x + 8, y + 8)) set(x + 8, y + 8, o.pal[ch]); }));
  if (o.frg) o.frg.forEach((b, q) => { const x = q + 7; for (let y = 4; y < b; y++) if (inH(x, y) || y < 11 && x < 18 && y > 5) set(x, y, y === b - 1 ? H : tone(x, y)); });
  faceLight(g, o.pal); if (o.more) o.more(set, inH); NH[k] = g;
}
const HB1 = ['#0c0d18', '#24263c', '#565c86'], HS1 = ['#07090b', '#14181c', '#39444c'];
function buildCast() {
  mkNH('xie', { hair: ['#141416', '#2e2c30', '#5c5a62'], face: FACES.glass, pal: SKP, frg: [14, 12, 10, 9, 9, 9, 9, 10, 10, 10, 10, 9, 10, 11] });
  mkNH('xuan', { hair: ['#3a1f18', '#6e4030', '#a8705a'], face: FACES.girl, pal: SKP, len: 13, frg: [17, 14, 13, 12, 11, 11, 11, 12, 13, 12, 11, 11, 12, 13], more: s => { s(3, 12, '#e8c878'); s(4, 12, '#e8c878'); s(3, 13, '#e8c878'); } });
  mkNH('wen', { hair: ['#4a4648', '#85807e', '#c4beb8'], face: FACES.soft, pal: { ...SKP, M: '#f0c8a4' }, len: 8, frg: [16, 14, 13, 12, 11, 11, 11, 12, 12, 12, 12, 12, 12, 13] });
  mkNH('gran', { hair: ['#8a7a5c', '#c4b48c', '#efe2bc'], face: FACES.soft, pal: { M: '#e6c794', m: '#b99464', L: '#fbe6ba', D: '#9c7846', X: '#6e5230', K: '#7a4a2c', T: '#fff' }, frg: [14, 13, 12, 11, 11, 10, 10, 10, 11, 11, 11, 11, 11, 12], more: s => { for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) if (x * x + y * y < 11) s(2 + x, 5 + y, x + y < -1 ? '#efe2bc' : '#c4b48c'); } });
  mkNH('mom', { hair: HS1, face: FACES.none, pal: SHP, frg: [15, 12, 10, 9, 9, 8, 8, 8, 8, 9, 9, 10, 11, 12], more: s => { for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) if (x * x + y * y < 17) s(2 + x, 15 + y, x + y < -3 ? '#39444c' : '#14181c'); s(4, 12, '#8a6a72'); s(4, 13, '#8a6a72'); } });
  mkNH('o', { hair: HS1, face: FACES.shade, pal: SHP, frg: [14, 10, 8, 7, 7, 8, 8, 9, 9, 8, 8, 8, 8, 9], more: s => { for (const x of [8, 9, 10, 11, 12, 14, 15, 16, 17]) s(x, 13, '#4d585e'); s(13, 14, '#4d585e'); } });
  mkNH('v', { hair: HS1, face: FACES.tired, pal: { ...SHP, M: '#33363a' }, frg: [12, 9, 6, 9, 5, 8, 5, 8, 5, 9, 6, 8, 5, 8], more: s => { s(14, 16, '#a85a50'); s(15, 16, '#a85a50'); for (let x = 11; x < 17; x++) if (x % 2) s(x, 19, '#0a0d10'); } });
  mkNH('l', { hair: ['#2a1a24', '#4c3342', '#7a5668'], face: FACES.shade, pal: SHP, fat: 1.06, frg: [15, 13, 11, 10, 11, 9, 11, 9, 11, 9, 11, 10, 12, 13], more: s => { for (let q = 0; q < 26; q++) { const a = q * .52 + 1.6, X = 9.6 + Math.cos(a) * 10, Y = 10 - Math.abs(Math.sin(a)) * 9; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if (X < 17.5) s(Math.round(X + x), Math.round(Y + y), x + y < 0 ? '#7a5668' : '#4c3342'); } s(6, 17, '#d8c890'); s(6, 18, '#d8c890'); } });
  mkNH('Z', { hair: HS1, face: FACES.brow, pal: SHP, frg: [13, 9, 11, 7, 10, 6, 9, 6, 9, 6, 9, 7, 9, 10], more: s => { for (const [x, y] of [[4, 0], [7, 0], [8, 0], [12, 0], [15, 0], [16, 0], [17, 2], [1, 5], [0, 9]]) { s(x, y, '#14181c'); s(x + 1, y + 1, '#39444c'); } s(6, 17, '#e0b860'); s(6, 18, '#e0b860'); } });
  mkNH('A', { hair: HS1, face: FACES.brow, pal: SHP, frg: [12, 8, 7, 6, 6, 6, 6, 6, 6, 6, 6, 6, 7, 8], more: s => { for (let x = 9; x < 18; x++) for (let y = 17; y < 21; y++) if ((x + y) % 2 && inFace(x, y) && (y > 18 || x < 12)) s(x, y, '#0a0d10'); } });
  const T = (k, a, f, l) => { TOR[k] = a; FBODY[k] = f; if (l) LEG[k] = [l, l]; };
  T('xie', ramp('#3c4a58', '#6a7f92', '#93a9ba', '#c0d0da'), [1.05, 1, 1, 1], R.pant); T('xuan', ramp('#5a4436', '#96765c', '#c4a284', '#e6cdb2'), [.86, .85, .84, .8], R.pant); T('wen', ramp('#5c5648', '#968c76', '#c2b8a0', '#e6dfcb'), [.92, .95, .84, .8], ramp('#7c4a3e', '#c58966', '#e0b48c', '#f2c8a4'));
  T('gran', ramp('#5c4630', '#94744c', '#c09c6a', '#e6cc98'), [.88, .85, .84, .85], ramp('#4a3826', '#7a5e3c', '#9c7c50', '#bc9c6c')); T('mom', ramp('#2c2a30', '#4c4850', '#6c6670', '#8c8690'), [.9, .88, .84, .8]);
  T('o', ramp('#262e36', '#424e58', '#62707a', '#8a98a0'), [1, .96, .98, 1]); T('v', ramp('#4a4a44', '#7f7e74', '#a8a698', '#cccaba'), [1.12, 1.08, 1.02, 1.2]); T('l', ramp('#2e2438', '#4e3e5c', '#705c80', '#988aa8'), [1.06, 1.05, .92, .85]); T('Z', ramp('#1c2836', '#34485c', '#4e6a84', '#7a98b0'), [1.14, 1.1, 1.04, 1.15]); T('A', ramp('#4a4a46', '#83827a', '#acaaa0', '#d2d0c4'), [1.3, 1.24, 1.12, 1.2]);
  Object.assign(BARE, { v: 1, A: 1 }); Object.assign(SKIRT, { wen: 1, mom: 1, gran: 1, l: 1 }); for (const k of ['xie', 'xuan', 'wen']) HANDC[k] = R.skin; HANDC.gran = ramp('#7a5a38', '#b08a5c', '#e0bf8c', '#f4dcb0');
}
buildCast();

/* ───────── 新敵人 ───────── */
Object.assign(TYPES, {
  o: { nm: '加班的人', hp: 80, sc: 1, sp: 1.05, dmg: 6, ec: 0xffd8f0e8 }, v: { nm: '酒瓶影', hp: 115, sc: 1.08, sp: .9, dmg: 9, ec: 0xff80c8f0 }, l: { nm: '親戚', hp: 85, sc: .98, sp: 1, dmg: 6, ec: 0xffd8c0f0 },
  M: { nm: '沒有表情的人', hp: 1700, sc: 1, sp: 1.6, dmg: 8, ec: 0xffffffff, hvy: 1, boss: 1 }, Z: { nm: '曾柏諺', hp: 780, sc: 1.12, sp: 1.55, dmg: 10, ec: 0xff60c0ff, hvy: 1, boss: 1 }, A: { nm: '父親', hp: 1700, sc: 1.76, sp: 1.05, dmg: 13, ec: 0xffe8f0ff, hvy: 1, boss: 1 },
});
Object.assign(P, {
  fi_o: [0, 0, 8, 10, 16, 54, -10, 30, -4, -10, 14, 0, 0], fi_v: [0, 0, 14, 12, 12, 26, -26, -8, -14, -20, 18, -6, 0], fi_l: [0, 0, 2, 2, 40, 128, -24, 70, -4, -8, 12, 0, 0], fi_Z: [0, 0, 4, -8, -20, 26, -34, 20, -16, -24, 26, 0, 0], fi_A: [0, 0, 6, 10, -14, 8, -22, 10, -12, -14, 18, 2, 0],
  n_std: [0, 0, -2, 2, -8, 2, 8, 6, -3, -4, 6, 2, 0], n_arms: [0, 0, -4, 4, 36, 118, 30, 112, -3, -4, 6, 2, 0], n_cup: [0, 0, 2, 12, 22, 96, 10, 84, -3, -4, 6, 2, 0], n_sit: [0, 0, 24, 26, 34, 62, 26, 58, 78, 4, 70, 0, 0], bare: [0, 0, -2, 14, -6, 0, 8, 4, 1, -5, 8, 2, 0],
});
P.fi_M = P.bare; const MW = ['都可以', '還好', '沒關係', '早點休息'];
Object.assign(FK, {
  M: { far: 46, keep: 96, pick: (e, a, z, l) => { const k = e.need || 0; e.nagL = MW; if (a < 56 && z < 18) return ['slap', 'heavy', 'sweep', 'bag'][k]; if (a > 84 && a < 240 && onCam(e)) return Math.random() < .4 && l ? 'nag' : k === 2 ? 'stand' : l && ['butt', 'charge', 0, 'leap'][k]; } },
  o: { far: 120, keep: 130, pick: (e, a, z, l) => a > 60 && a < 230 && l && onCam(e) ? 'memo' : a < 40 && l && 'punch' },
  v: { far: 40, pick: (e, a, z, l) => a < 60 && l ? 'reel' : a > 110 && a < 230 && onCam(e) && 'throw' },
  l: { far: 110, keep: 120, pick: (e, a, z, l) => a > 40 && a < 210 && l && onCam(e) ? 'nag' : a < 40 && l && 'bash' },
  Z: { far: 60, keep: 100, pick: (e, a, z, l) => { if (e.big <= 0) { e.big = 460; return 'gang'; } return a < 52 && l ? (Math.random() < .5 ? 'slap' : 'sweep') : a > 90 && a < 260 && l && onCam(e) ? (Math.random() < .6 ? 'ball3' : 'butt') : a < 90 && l && 'butt'; } },
  A: { far: 58, pick: (e, a, z, l) => { if (e.big <= 0) { e.big = e.ph3 > 1 ? 9999 : 560; return 'three'; } if (a < 48 && l && Math.random() < .3) return 'judo'; if (a < 64 && l) return 'heavy'; if (a > 70 && a < 240 && onCam(e)) return Math.random() < .4 ? 'plates' : Math.random() < .55 ? 'shout' : e.ph3 ? 'chairs' : 'shout'; } },
});
Object.assign(WIND, { memo: 30, reel: 30, gang: 40, ball3: 30, three: 24, heavy: 34, plates: 34, shout: 36, chairs: 44, papers: 38 });
Object.assign(BK, { memo: { g: 0, dmg: 5, c: ['#f4f3ea', '#b5402d', '#9aa0a0'], s: 'plastic' }, plate: { g: .17, dmg: 8, c: ['#eef0e8', '#aeb6b4', '#4a78b0'], s: 'glass' } });
Object.assign(FA, {
  memo(e, t, w, c) { if (t < w) c.wind(P.thrW, .95); else c.pose(P.thr, .6); if (t === w) toss1(e, 'memo', { y: 40, vx: e.dir * 4.6, vz: clamp((p.z - e.z) / 36, -.8, .8) }); c.end(w + 40, 90); },
  papers(e, t, w, c) { if (t < w) c.wind(P.chgUp, .95); else c.pose(P.thr, .5); if (t === 4) say(e, '這份今天要', '#ffe9a0', 50); if (t === w || t === w + 16) for (let i = -2; i <= 2; i++) toss1(e, 'memo', { y: 40, vx: e.dir * (5.2 - Math.abs(i) * .4), vz: i * .62 + (t > w ? .3 : 0) }); c.end(w + 60, 70); },
  reel(e, t, w, c) { const s = t - w; if (s < 0) { c.wind(P.hookW); e.vx = Math.sin(t * .5) * 1.2; } else c.pose(s < 14 ? P.hook : s < 34 ? P.hurtB : s < 40 ? P.chgUp : P.over, .4); if (s === 0) { e.vx = e.dir * 3.6; e.did = 0; slash(e, 44, -20, 120); } if (s >= 0 && s < 6) foeHit(e, 50, e.dmg * .7, false); if (s === 36) { e.did = 0; e.vx = e.dir * 4.4; e.z += clamp(p.z - e.z, -14, 14); slash(e, 48, 200, 40); } if (s >= 36 && s < 42) foeHit(e, 54, e.dmg, true); c.end(w + 76, 80); },
  ball3(e, t, w, c) { if (t < w) c.wind(P.chgUp, .95); else c.pose((t - w) % 16 < 8 ? P.thr : P.chgUp, .6); const s = t - w; if (s === 0 || s === 16 || s === 32) toss1(e, 'ball', { y: 40, vx: e.dir * [5.6, 4.2, 7][s / 16], vy: [-1.4, 1.6, -.6][s / 16], vz: clamp((p.z - e.z) / 36, -.8, .8) }); c.end(w + 66, 50); },
  gang(e, t, w, c) { c.pose(P.fi_d.map((v, i) => i === 4 ? 96 : i === 5 ? 96 : v), .3); if (t === 4) say(e, '圍起來', '#ffb0a0', 60); if (t === w) { sfx('ui'); const o = Math.random() * 5 | 0; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; if (i === o) continue; marks.push({ k: 'stand', s: '笑哭啊看喂'[i], x: clamp(p.x + Math.cos(a) * 58, 24, WORLD - 24), z: clamp(p.z + Math.sin(a) * 24, 176, 254), r: 26, t: -i * 5, d: 46 }); } marks.push({ k: 'stand', s: '哭', x: p.x, z: p.z, r: 26, t: -34, d: 46 }); } c.end(w + 84, 44); },
  heavy(e, t, w, c) { const s = t - w; if (s < 0) c.wind(P.chg, .8); else c.pose(s < 14 ? P.smashF : s < 34 ? P.chgUp : P.over, .5); if (s === 0) { e.vx = e.dir * 3.4; e.did = 0; slash(e, 50, -30, 120); } if (s >= 0 && s < 6) foeHit(e, 40 + 26 * e.sc, e.dmg * .8, false); if (s === 36) { e.did = 0; e.vx = e.dir * 3; slash(e, 56, 205, 30); kick(5); ring(e.x + e.dir * 34, 0, e.z, '#ffffff', 60, 14); } if (s >= 36 && s < 42) foeHit(e, 46 + 26 * e.sc, e.dmg * 1.2, true); c.end(w + 80, 54); },
  plates(e, t, w, c) { if (t < w) c.wind(P.chgUp, .95); else c.pose((t - w) % 13 < 7 ? P.over : P.chgUp, .5); const s = t - w; if (s >= 0 && s < 39 && s % 13 === 0) lob(e, 'plate', 34 + s * .3, [0, 34, -30][s / 13] * e.dir); c.end(w + 66, 50); },
  shout(e, t, w, c) { if (t < w) c.wind(P.chgUp.map((v, i) => i === 3 ? -20 : i > 3 && i < 8 ? v * .5 : v), .9); else c.pose(P.rage, .4); const s = t - w; if (s === 0) { sfx('quake', 0, e.x); kick(6); const L = ['幾點了', '那什麼臉', '講話啊']; ring(e.x, 44, e.z, '#ffffff', 80, 16, 1); e.shN = (e.shN || 0) + 1; for (let i = -1; i <= 1; i++) toss1(e, 'nag', { s: L[(e.shN + i + 3) % 3], y: 40, vx: e.dir * (4.4 - Math.abs(i) * .5), vz: i * .66 + clamp((p.z - e.z) / 60, -.5, .5), hot: 1 }); } c.end(w + 60, 50); },
  chairs(e, t, w, c) { c.pose(P.rage, .3); if (t === 6) say(e, '翻桌', '#ffb0a0', 60); if (t >= w && t < w + 72 && (t - w) % 12 === 0) { const i = (t - w) / 12; marks.push({ k: 'desk', spr: i % 2 ? 'seat' : 'stool', x: clamp(p.x + (i % 3 === 0 ? 0 : rnd(-100, 100)), 24, WORLD - 24), z: i % 3 === 0 ? p.z : rnd(180, 250), r: 26, t: 0, d: 46, rot: rnd(-.8, .8) }); } c.end(w + 100, 50); },
  three(e, t, w, c) { // 數到三：離遠，或在「三」的那一刻閃過
    c.pose(P.fi_A.map((v, i) => i === 4 ? 74 : i === 5 ? 104 : i === 2 ? 10 : v), .2); const s = t - w, r = Math.min(124, 104 * e.sc / 1.2); if (s === 0) marks.push({ k: 'three', x: e.x, z: e.z, r, t: 0, d: 138, own: e }); for (let i = 0; i < 3; i++) if (s === i * 46) { sfx('boom', 0, e.x); kick(3 + i); add({ k: 'word', big: 1, s: '一二三'[i], x: e.x, y: 118 * e.sc, z: e.z, c: ['#ffffff', '#ffd9a0', '#ff8a6a'][i], life: 40 }); }
    if (s === 138) { sfx('crash', 0, e.x); sfx('boom', 0, e.x); kick(12, .3); for (let i = 0; i < 3; i++) ring(e.x, 0, e.z, i ? '#ff8a6a' : '#ffffff', r * (.7 + i * .2), 16 + i * 4); if (Math.abs(p.x - e.x) < r && Math.abs(p.z - e.z) < r * .5 && p.y < 60) hurtPlayer(24, p.x >= e.x ? 1 : -1, true, e); } c.end(s > 138 ? w + 170 : 9999, 40); },
});
/* 精英：有名字、有血條、會掙脫，換一套出招 */
const ELITE = {
  late: { ty: 'o', nm: '最後下班的人', hp: 360, sc: 1.18, pk: (e, a, z, l) => a < 60 && l ? 'butt' : a < 260 && onCam(e) && (Math.random() < .6 ? 'papers' : l && 'memo') },
  biao: { ty: 'b', nm: '收租的阿彪', hp: 530, sc: 1.3, pk: (e, a, z, l) => a < 62 && z < 20 ? (Math.random() < .6 ? 'slam' : 'slap') : a > 90 && a < 250 && l && (Math.random() < .5 ? 'charge' : 'belly') },
  guard: { ty: 'd', nm: '糾察隊長 江敏哲', hp: 400, sc: 1.12, pk: (e, a, z, l) => foes.some(q => q !== e && q.hp > 0 && !(q.haste > 0)) && onCam(e) && a > 70 ? 'whistle' : a < 44 && l ? (Math.random() < .5 ? 'judo' : 'punch') : a < 90 && l && 'poke' },
  uncle: { ty: 'v', nm: '大伯 林國安', hp: 550, sc: 1.24, pk: (e, a, z, l) => a < 62 && l ? (Math.random() < .6 ? 'reel' : 'belly') : a > 80 && a < 250 && onCam(e) && (l && Math.random() < .5 ? 'nag' : 'plates') },
};
function addElite(k, x, z) { const E = ELITE[k]; addFoe(x, z, E.ty); const e = foes[foes.length - 1]; Object.assign(e, { nm: E.nm, hp: E.hp, max: E.hp, lag: E.hp, sc: E.sc, pk: E.pk, elite: 1, hvy: 1, ec: 0xff50a0ff, cool: 90 }); return e; }
function eliteFx(e) { if (e.elite && T % 6 === 0 && e.hp > 0) add({ k: 'dot', x: e.x + rnd(-14, 14), y: e.y + rnd(0, 60), z: e.z - 1, vx: rnd(-.2, .2), vy: rnd(.5, 1.2), g: -.01, c: ['#0b0d10', '#5a2a22', '#23292e'][T / 6 % 3 | 0], s: rnd(2, 4), life: 26 }); }

/* ───────── 站在場景裡的人 ───────── */
let npcs = []; const bareO = () => ({ m: 0, bare: 1, sash: ['#1b212b', '#1b212b', '#2d3542'] });
const addNpc = (id, ty, x, z, o = {}) => { const n = { id, ty, x, z, y: 0, dir: o.dir || -1, pose: o.pose || 'n_std', sc: o.sc || (ty === 'A' || ty === 'T' ? 1.1 : 1), a: o.fade ? 0 : 1, cv: mkC(BW, BH), cur: P[o.pose || 'n_std'].slice(), sit: 0, ...o }; npcs.push(n); return n; };
function updNpcs() { for (const n of npcs) { n.a = clamp(n.a + (n.bye ? -.03 : .04), 0, 1); const q = P[n.pose].slice(), s = Math.sin(T * .035 + n.x); q[2] += s * 1.2; q[3] -= s * 1.4; q[5] += s * 2; n.cur = n.cur.map((v, i) => lerp(v, q[i], .14)); } npcs = npcs.filter(n => n.a > 0 || !n.bye); }
function drawNpc(n) {
  if (n.a <= 0 || SX(n.x) < -60 || SX(n.x) > W + 60) return; if (!n.J || T - n.rt > 2) { n.J = drawRig(n.cur, { ...(n.ty === 'M' ? bareO() : { shadow: 1, npc: !!HANDC[n.ty] }), ty: n.ty, sc: n.sc, ground: true, ec: TYPES[n.ty] ? TYPES[n.ty].ec : 0xffe8f0f4 }); const g = n.cv.getContext('2d'); g.clearRect(0, 0, BW, BH); g.drawImage(rigC, 0, 0); n.rt = T; }
  cx.globalAlpha = .5 * n.a; if (n.z > 150) for (let y = -3; y <= 3; y++) { const w = Math.sqrt(9 - y * y) / 3 * 13; pr(SX(n.x) - w, n.z + y, w * 2, 1, '#04050b'); } cx.globalAlpha = n.a; blit(n.cv, SX(n.x), n.z + n.sit, n.dir);
  if (n.ty === 'wen') { const h = n.J.haF, X = SX(n.x) + h[0] * n.dir, Y = n.z - h[1]; for (let i = -4; i < 17; i++) pr(X + i * .12, Y + i, i < 0 ? 2 : i < 13 ? 4 : 2, 1, i < 0 ? '#c99a5c' : i % 7 === 5 ? '#6a6458' : '#4a4640'); } // 收好的傘，一滴水都沒有
  if (n.ty === 'xuan' && n.pose === 'n_cup') { const h = n.J.haF; pr(SX(n.x) + h[0] * n.dir - 2, n.z - h[1] - 5, 5, 6, '#e6dcc4'); pr(SX(n.x) + h[0] * n.dir - 2, n.z - h[1] - 5, 5, 1, '#8a5a3c'); }
  cx.globalAlpha = 1;
}
