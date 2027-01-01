// foes.js：新敵人、頭目、敵人投擲物、地面預警圈
/* 雜兵　u 傘伯：長距離戳刺，正面撐傘擋飛行道具｜m 安全帽：頭盔沒破前打不退｜k 籃球仔：滾地球，打得回去
        c 值日生：掃把掃腿，要閃開｜j 柔道社：過肩摔，要閃開｜d 糾察：吹哨子讓同伴一起上，優先處理
   頭目　H 先生、W 太太：第一關，會合體｜T 導師：第二關，半血後加招 */
Object.assign(TYPES, {
  u: { nm: '傘伯', hp: 95, sc: 1, sp: .95, dmg: 8, ec: 0xffd8f0ff }, m: { nm: '安全帽', hp: 120, sc: 1.06, sp: 1.05, dmg: 10, ec: 0xff70a0ff },
  k: { nm: '籃球仔', hp: 75, sc: 1.02, sp: 1.35, dmg: 8, ec: 0xff60b0ff }, c: { nm: '值日生', hp: 85, sc: .96, sp: 1.15, dmg: 8, ec: 0xffc0ffe0 },
  j: { nm: '柔道社', hp: 130, sc: 1.1, sp: 1.1, dmg: 12, ec: 0xfff0f0ff }, d: { nm: '糾察', hp: 80, sc: 1, sp: 1.25, dmg: 6, ec: 0xff80e0ff },
  H: { nm: '路人先生', hp: 700, sc: 1.2, sp: 1.1, dmg: 13, ec: 0xff50c0ff, hvy: 1, boss: 1 }, W: { nm: '路人太太', hp: 580, sc: 1.02, sp: 1.4, dmg: 10, ec: 0xffd090ff, hvy: 1, boss: 1 },
  T: { nm: '導師', hp: 1450, sc: 1.2, sp: 1.2, dmg: 13, ec: 0xffffffff, hvy: 1, boss: 1 },
}); TYPES.b.hvy = 1;
Object.assign(P, {
  fi_u: [0, 0, 10, 8, 30, 74, -16, 6, -6, -12, 16, -2, 0], fi_m: [0, 0, 20, -6, 30, 104, -30, 60, -16, -24, 26, -4, 0], fi_k: [0, 0, 14, -4, 34, 62, -24, 40, -18, -36, 30, -8, 0],
  fi_c: [0, 0, 6, 6, 40, 84, 24, 70, -10, -16, 20, -4, 0], fi_j: [0, 0, 12, 0, 62, 100, 44, 84, -26, -36, 32, 2, 0], fi_d: [0, 0, -6, 4, 20, 128, -30, 70, -8, -12, 18, 0, 0],
  fi_H: [0, 0, -9, 12, -26, 14, -50, 8, -14, -18, 22, 6, 0], fi_W: [0, 0, 6, 0, 24, 8, -34, 78, -8, -12, 16, -2, 0], fi_T: [0, 0, -4, 6, 18, 74, -26, 62, -6, -12, 18, 2, 0],
});
const FK = { // far 出手前想站的距離｜keep 平常就保持的距離｜pick 依距離挑招
  n: { far: 32, pick: (e, a, z, l) => a < 42 && l && 'punch' }, f: { far: 84, pick: (e, a, z, l) => a > 52 && a < 128 && l ? 'leap' : a < 40 && l && 'punch' }, s: { far: 34, pick: (e, a, z, l) => a < 44 && l && 'bash' },
  b: { far: 40, pick: (e, a, z, l) => a < 62 && z < 20 ? 'slam' : a > 95 && a < 230 && l && 'charge' }, r: { far: 165, keep: 165, pick: (e, a) => a > 60 && a < 240 && onCam(e) && 'throw' },
  u: { far: 58, pick: (e, a, z, l) => a < 68 && l && 'poke' }, m: { far: 70, pick: (e, a, z, l) => a < 100 && l && 'butt' }, k: { far: 130, keep: 140, pick: (e, a, z, l) => a > 56 && a < 220 && l && onCam(e) ? 'ball' : a < 40 && l && 'punch' },
  c: { far: 40, pick: (e, a, z) => a < 50 && z < 18 && 'sweep' }, j: { far: 30, pick: (e, a, z, l) => a < 46 && l && 'judo' }, d: { far: 36, keep: 150, pick: (e, a, z, l) => foes.some(q => q !== e && q.hp > 0 && !(q.haste > 0)) && onCam(e) ? 'whistle' : a < 42 && l && 'punch' },
  H: { far: 48, pick: (e, a, z, l) => { const w = foes.find(q => q.ty === 'W' && q.st === 'idle'); if (w && e.big <= 0 && Math.abs(w.x - e.x) < 150) return 'toss'; if (a < 52 && l) return Math.random() < .6 ? 'slap' : 'belly'; if (a > 80 && a < 230 && l) return Math.random() < .55 ? 'slip' : 'belly'; } },
  W: { far: 44, pick: (e, a, z, l) => a < 60 && z < 20 ? 'bag' : a > 70 && a < 220 && onCam(e) && (l ? Math.random() < .6 ? 'nag' : 'veg' : 'veg') },
  T: { far: 62, pick: (e, a, z, l) => { if (e.big <= 0) { e.big = 420; return e.hp < e.max * .5 && Math.random() < .6 ? 'exam' : 'stand'; } return a < 78 && l ? 'ruler' : a > 96 && a < 260 && l && onCam(e) && 'chalk'; } },
};
const WIND = { punch: 28, leap: 22, bash: 30, slam: 46, charge: 40, throw: 32, poke: 28, butt: 34, ball: 32, sweep: 32, judo: 30, whistle: 40, toss: 54, slap: 24, belly: 34, slip: 30, bag: 26, nag: 34, veg: 28, ruler: 28, chalk: 26, stand: 38, exam: 44, call: 46 };
const onCam = e => e.x > cam && e.x < cam + W, say = (e, s, c = '#ffffff', l = 44) => add({ k: 'word', s, x: e.x, y: e.y + 84 * e.sc, z: e.z, c, life: l });
/* 出手：雜兵一次最多兩個，頭目不受限 */
function foeAI(e, ad, dz) { const at = (e.pk || FK[e.ty].pick)(e, ad, Math.abs(dz), Math.abs(dz) < 11); if (at) startAtk(e, at); return !!at; }
/* 霸體：頭目和小頭目隔幾秒會有一次打不斷的攻擊，身上發金光。收尾技、複合情緒、接力可以打破 */
const armGap = e => (e.elite ? 540 : e.rage || e.ph3 ? 330 : 420);
function armUp(e) { if (!(e.boss || e.elite) || e.ty === 'M' || opt.easy || scene !== 'battle' || ST.on && ST.ch < 1 || T < (e.arT || 0)) return; e.ar = 1; e.arH = 0; e.arT = T + armGap(e); sfx('charge', 2, e.x); ring(e.x, e.y + 32, e.z, '#ffd76a', 64, 18, 1); }
function armHit(e, a) { // 打在霸體上：回傳改過的攻擊；打破就讓他暈住
  if (!e.ar) return a; if (e.st !== 'atk') { e.ar = 0; return a; } const mv = p.mv;
  const tk = !a.env && (a.tk || !a.k && mv && mv.tech >= 3); if (tk) e.arH = (e.arH || 0) + (a.stop >= 8 ? 3 : 1); // 小傷害的收尾技打中三下也能破
  if (a.rl || tk && e.arH >= 3) { e.ar = 0; e.st = 'idle'; e.arT = T + armGap(e) * 1.4; sfx('brk', 0, e.x); sfx('perfect'); slowT = 10; slowF = .35; kick(8, .2, '#ffd76a'); debris(e.x, e.y + 34, e.z, 14, ['#ffd76a', '#fff2c0', '#b5862c'], 5); say(e, '破霸體', '#ffd76a', 50); e.arB = 1; return a; }
  return { ...a, fl: a.fl + 'H', stop: Math.min(a.stop, 5), mul: (a.mul || 1) * .7 };
}
function armFx(e) { if (!e.ar) return; if (e.st !== 'atk') { e.ar = 0; return; } if (T % 26 === 0) ring(e.x, e.y + 30, e.z, '#ffd76a', 40 * e.sc, 14, 1); if (T % 3 === 0) add({ k: 'dot', x: e.x + rnd(-16, 16) * e.sc, y: e.y + rnd(0, 60), z: e.z + 1, vx: 0, vy: rnd(.6, 1.6), g: -.01, c: rnd() < .5 ? '#ffd76a' : '#fff2c0', s: rnd(2, 3.4), life: 20 }); }
/* 頭目的重招：預備動作多給幾格，地上有一圈往腳下收的紅光，出手前全身閃一下。LAST 是連段最後那一記重擊在第幾格 */
const BIGW = { ruler: 16, heavy: 12, reel: 10, belly: 12, butt: 10, slap: 10, bag: 10, judo: 10, slam: 6, charge: 8 }, LAST = { ruler: 52, heavy: 42, reel: 42, slap: 46 };
const bigHit = e => (e.boss || e.elite) && BIGW[e.at];
function drawTell(e, X) {
  if (e.st !== 'atk' || !bigHit(e) || !e.J || e.hp <= 0) return; const u = e.t - e.wind, L = LAST[e.at], q = u < 0 ? u : L && u < L ? u - L : 1; if (q > 0) return; const Y = Math.round(SY(e)), C = '#ff4a3c';
  if (u < 0) { const k = e.t / e.wind, r = Math.round(lerp(52, 20, k) * Math.min(1.25, e.sc)); cx.globalAlpha = Math.min(1, e.t / 8) * .9; for (let i = 0, n = r * 7; i < n; i++) { const a = i / n * TAU; pr(X + Math.cos(a) * r, Math.round(e.z) + Math.sin(a) * r * .32, 2, 1, k > .7 ? '#ffb0a0' : C); } cx.globalAlpha = 1; }
  if (q >= -14) { cx.globalAlpha = q < -6 ? .5 : .78; blit(tint(e, q < -6 ? C : '#ffe2d8'), X, Y, e.dir); cx.globalAlpha = 1; const h = e.J.haF || e.J.head, x = Math.round(X + h[0] * e.dir), y = Math.round(Y - h[1]), s = Math.round(Math.sin((q + 14) / 14 * Math.PI) * 15); pr(x - s, y, s * 2 + 1, 1, '#ffffff'); pr(x, y - s, 1, s * 2 + 1, '#ffffff'); pr(x - 2, y - 2, 5, 5, '#ffffff'); }
}
function startAtk(e, at) { armUp(e); e.st = 'atk'; e.at = at; e.t = 0; e.did = 0; e.n = 0; e.wind = Math.round(WIND[at] * (e.rage ? .78 : e.haste > 0 ? .8 : 1)) + (bigHit(e) || 0); sfx('warn', 0, e.x); if (at === 'toss') e.big = 620; }
/* 攻擊前的防護：傘擋飛行道具、頭盔吸收傷害。回傳 true 表示完全擋下 */
function foeGuard(e, a) {
  if (e.ty === 'M' && e.need !== -1 && a.m !== e.need) { e.flash = 0; e.stop = 3; e.vx = a.dir * .4; sfx('shield', 0, e.x); burst(e.x - a.dir * 8, e.y + 30, e.z + 1, 4, ['#8d989a', '#c9ced0'], 2.6); if (T - (e.dull || -99) > 46) { e.dull = T; } e.nb = T; combo.t = Math.max(combo.t, 30); return true; } // 沒有反應：不是他缺的那一種
  const front = a.dir > 0 ? e.dir < 0 : e.dir > 0;
  if (e.ty === 'u' && a.k && !a.env && a.stop < 9 && front && e.y <= 0 && e.st === 'idle') { e.um = 34; e.vx = a.dir * .8; sfx('shield', 0, e.x); burst(e.x - a.dir * 18, e.y + 40, e.z + 1, 6, ['#ffffff', '#c9d2d4'], 3.4); add({ k: 'num', s: '擋', x: e.x, y: e.y + 66, z: e.z, m: a.m, life: 22 }); return true; }
  if (e.hel > 0 && !/H/.test(a.fl)) { e.hel -= a.stop >= 9 || a.env ? 9 : 1; if (e.hel <= 0) { sfx('brk', 0, e.x); debris(e.x, e.y + 62, e.z, 14, ['#a34a42', '#d08070', '#2a3a48'], 5); say(e, '破防', '#ffd9a0'); slowT = 6; slowF = .4; return false; } const d = Math.max(1, Math.round(a.dmg * (a.mul || 1) * .35)); e.hp = Math.max(1, e.hp - d); e.flash = 2; e.stop = 3; e.vx = a.dir * .5; sfx('shield', 0, e.x); burst(e.x - a.dir * 8, e.y + 60, e.z + 1, 5, ['#ffffff', '#ffd0a0'], 3.4); add({ k: 'num', s: d, x: e.x, y: e.y + 74, z: e.z, m: a.m, sm: 1, life: 20 }); combo.n++; combo.t = 62; combo.pop = 5; return true; }
  return false;
}
/* 頭目被連太久會掙脫，不能一路浮空到死 */
function bossEscape(e, a) { if (!e.boss && !e.elite || e.hp <= 0 || e.st === 'held' || e.dz > 0 || e.ar) return; e.esc = (e.esc || 0) + (a.stop >= 9 ? 2 : 1); if (e.esc < (opt.easy ? 26 : e.rage || e.ph3 ? 15 : 19)) return; e.esc = 0; e.inv = 45; e.brkout = 1; e.arT = 0; if (e.y > 0) e.vy = -5; sfx('quake', 0, e.x); kick(6, .15); ring(e.x, e.y + 30, e.z, '#ffffff', 70, 18, 1); say(e, '掙脫'); if (Math.abs(p.x - e.x) < 80 && !p.held) { p.vx = Math.sign(p.x - e.x || 1) * 5; p.stop = 4; } }
function foeMind(e) { armFx(e); if (e.haste > 0) e.haste--; if (e.um > 0) e.um--; if (e.big > 0) e.big--; if (e.st === 'idle') { e.esc = 0; if (e.brkout) { e.brkout = 0; e.cool = 0; } if (e.ty === 'T' && scene === 'battle' && !stBusy()) { const s = e.hp < e.max * .34 ? 2 : e.hp < e.max * .67 ? 1 : 0; if (s > (e.ph3 || 0)) { e.ph3 = s; startAtk(e, 'call'); e.inv = 60; } } } }
function foeDied(e) {
  if (e.ty === 'H' || e.ty === 'W') { const q = foes.find(f => f !== e && f.boss && f.st !== 'dead'); if (q) { q.rage = 1; q.cool = 30; say(q, e.ty === 'H' ? '老公！' : '老婆！', '#ff8a6a', 70); sfx('charge', 3); ring(q.x, q.y + 30, q.z, '#ff5030', 60, 20, 1); } }
  if (e.ty === 'T') { marks = []; bots = []; for (const q of foes) if (q !== e && q.st !== 'dead') die(q); }
}

/* ───────── 招式 ───────── */
const slash = (e, r, a0, a1) => foeArc(e, r, a0, a1);
const toss1 = (e, k, o = {}) => { sfx('toss', 0, e.x); bots.push({ k, x: e.x + e.dir * 16, y: 44 * e.sc, z: e.z, vx: e.dir * 5, vy: 0, vz: 0, t: 0, dir: e.dir, own: e, ...o }); };
const lob = (e, k, n = 36, ox = 0) => toss1(e, k, { y: 58, vx: clamp((p.x + ox - e.x) / n, -7, 7), vy: (p.y + 28 - 58) / n + .17 * n / 2, vz: (p.z - e.z) / n });
const FA = {
  poke(e, t, w, c) { if (t < w) c.wind(P.jabW); else c.pose(P.jab, .7); if (t === w) { e.vx = e.dir * 3; slash(e, 58, 70, 110); } if (t >= w && t < w + 7) foeHit(e, 72, e.dmg, true, 13); c.end(w + 34, 70); },
  butt(e, t, w, c) { if (t < w) c.wind(P.guard, .8); else c.pose(P.tackle, .6); if (t === w) sfx('dash'); if (t >= w && t < w + 18) { e.vx = e.dir * 6; if (foeHit(e, 34, e.dmg, true)) e.t = w + 18; } c.end(w + 48, 80); },
  ball(e, t, w, c) { if (t < w) c.wind(P.chgUp, .95); else c.pose(P.thr, .6); if (t === w) toss1(e, 'ball', { y: 40, vx: e.dir * 5.4, vy: -1.4, vz: clamp((p.z - e.z) / 40, -.6, .6) }); c.end(w + 34, 100); },
  sweep(e, t, w, c) { if (t < w) c.wind(P.sweepW); else c.pose(P.sweep, .5); if (t >= w && t < w + 18) { if (t % 6 === (w % 6)) e.dir *= -1; if (t === w || t === w + 9) { sfx('swing', true, e.x); ring(e.x, 0, e.z, '#cfe0d8', 56, 10); } if (Math.abs(p.x - e.x) < 54 && Math.abs(p.z - e.z) < 18 && p.y < 14 && !e.did) { e.did = 1; hurtPlayer(e.dmg, p.x >= e.x ? 1 : -1, true, e); } } c.end(w + 44, 80); },
  judo(e, t, w, c) { if (t < w) c.wind(P.reach, .8); else if (e.did) c.pose(P.over, .5); else c.pose(P.clinch, .5); if (t >= w && t < w + 10) { e.vx = e.dir * 3.4; const f = (p.x - e.x) * e.dir; if (!e.did && f > -8 && f < 32 && Math.abs(p.z - e.z) < 14 && p.y < 10 && p.st === 'roll') { e.did = 1; perfectDodge(e); } else if (!e.did && f > -8 && f < 32 && Math.abs(p.z - e.z) < 14 && p.y < 10 && p.inv <= 0) { e.did = 1; e.vx = 0; const h = p.hp; hurtPlayer(e.dmg, -e.dir, true, e); if (p.hp < h && p.st === 'down') { p.x = clamp(e.x - e.dir * 14, 16, WORLD - 16); p.vy = 5; say(e, e.ty === 'A' ? '過來' : '過肩摔'); kick(8); } } } c.end(w + 46, 80); },
  whistle(e, t, w, c) { c.pose(P.fi_d.map((v, i) => i === 4 ? 70 : i === 5 ? 168 : i === 2 ? -14 : v), .3); if (t === w) { sfx('whistle', 0, e.x); ring(e.x + e.dir * 8, 56, e.z, '#ffe9a0', 70, 20, 1); ring(e.x + e.dir * 8, 56, e.z, '#ffffff', 44, 16, 1); for (const q of foes) if (q !== e && !q.boss) { q.haste = 260; q.cool = Math.min(q.cool, 6); add({ k: 'num', s: '！', x: q.x, y: q.y + 70, z: q.z, m: 0, life: 30 }); } } c.end(w + 26, 200); },
  // 先生：巴掌連打後用肚子頂飛｜肚子衝撞｜藍白拖迴旋｜把太太丟過來
  slap(e, t, w, c) { const s = t - w; if (s < 0) c.wind(P.hookW); else c.pose(s < 12 ? P.hook : s < 20 ? P.chg : s < 30 ? P.smashF : s < 46 ? P.guard : P.floatP, .5); if (s === 0 || s === 20) { e.did = 0; e.vx = e.dir * 3; slash(e, 42, -30, 120); } if (s >= 0 && s < 5 || s >= 20 && s < 25) foeHit(e, 50, e.dmg * .7, false); if (s === 46) { e.did = 0; e.vx = e.dir * 5; sfx('dash'); } if (s >= 46 && s < 54) foeHit(e, 40, e.dmg, true); c.end(w + 82, 50); },
  belly(e, t, w, c) { if (t < w) { c.wind(P.guard, .9); if (t % 8 === 0) burst(e.x - e.dir * 12, 1, e.z, 3, ['#dfe6e6'], 2.6, { a: Math.PI / 2, sp: 1 }); } else if (t < w + 24) { e.vx = e.dir * 6; e.ph += .45; c.pose(walkPose(P.floatP, e.ph, 40, -16, 8), .6); if (foeHit(e, 34, e.dmg * 1.2, true, 18)) { kick(6); e.vx = -e.dir * 2; e.t = w + 24; } } else c.pose(P.fi_H, .2); c.end(w + 62, 60); },
  slip(e, t, w, c) { if (t < w) c.wind(P.thrW, .95); else c.pose(P.thr, .6); if (t === w) toss1(e, 'slip', { y: 38, vx: e.dir * 7.6, vz: clamp((p.z - e.z) / 24, -.8, .8) }); c.end(w + 40, 60); },
  toss(e, t, w, c) { const q = foes.find(f => f.ty === 'W' && f.st !== 'dead'); if (t === 1 && q) { q.st = 'atk'; q.at = 'tossed'; q.t = 0; q.wind = w; q.did = 0; say(e, '抓好！'); } if (t < w) c.wind(t < w * .5 ? P.reach : P.liftP); else c.pose(P.over, .6); c.end(w + 50, 90); },
  tossed(e, t, w, c) {
    const h = foes.find(f => f.ty === 'H' && f.st === 'atk' && f.at === 'toss');
    if (t < w) { if (!h) { e.st = e.y > 1 ? 'air' : 'idle'; e.vy = 1; e.t = 0; return; } e.vx = 0; const k = clamp(t / (w * .55), 0, 1); e.x += (h.x - h.dir * 6 - e.x) * .16; e.z += (h.z + .6 - e.z) * .2; e.y = k > .7 ? lerp(e.y, 58, .25) : 0; e.dir = h.dir; c.pose(k > .7 ? P.roll : P.land, .4); return; }
    if (t === w) { e.tx = p.x; e.tz = p.z; e.vy = 5.2; sfx('jump'); sfx('dash'); e.fl2 = 1; marks.push({ k: 'aim', x: e.tx, z: e.tz, r: 46, t: 0, d: 44, own: e }); }
    if (e.fl2) { const n = Math.max(1, 46 - (t - w)); e.vx = clamp((e.tx - e.x) / n, -9, 9); e.z += (e.tz - e.z) / n; e.vy -= .33; e.y += e.vy; const q = P.roll.slice(); q[12] = (t - w) * 26; c.pose(q, .9); if (e.y <= 0) { e.y = 0; e.vx = 0; e.fl2 = 0; e.t = w + 60; sfx('boom'); kick(9, .12); ring(e.x, 0, e.z, '#ffffff', 84, 20); ring(e.x, 0, e.z, '#d08aa0', 60, 16); add({ k: 'crack', x: e.x, y: 0, z: e.z, r: 46, life: 70, s: uid++ }); debris(e.x, 2, e.z, 16, ['#8a8f92', '#dfe6e6'], 4.5); if (Math.abs(p.x - e.x) < 56 && Math.abs(p.z - e.z) < 26 && p.y < 14) hurtPlayer(14, p.x >= e.x ? 1 : -1, true, e); } } else c.pose(P.land, .5);
    c.end(w + 96, 50);
  },
  // 太太：購物袋旋轉｜碎碎念（字會飛過來，扣情緒）｜丟高麗菜
  bag(e, t, w, c) { if (t < w) c.wind(P.hookW); else if (t < w + 44) { const s = t - w; e.dir = Math.floor(s / 5) % 2 ? -1 : 1; c.pose(P.spin, .5); e.vx = Math.sign(p.x - e.x) * 1.9; if (s % 11 === 0) { sfx('swing', true, e.x); ring(e.x, 26, e.z, '#e0a0b0', 46, 9, .4); e.did = 0; } if (!e.did && Math.abs(p.x - e.x) < 44 && Math.abs(p.z - e.z) < 18 && Math.abs(p.y - e.y) < 40) { e.did = 1; hurtPlayer(e.dmg * .8, p.x >= e.x ? 1 : -1, s > 30, e); } } else c.pose(P.hurtB, .15); c.end(w + 84, 50); },
  nag(e, t, w, c) { if (t < w) c.wind(P.fi_W.map((v, i) => i === 4 ? 60 : i === 5 ? 150 : i === 2 ? -10 : v), .95); else c.pose(P.fi_W.map((v, i) => i === 4 ? 84 : i === 5 ? 92 + Math.sin(t * .8) * 14 : i === 2 ? 16 : v), .5); const L = e.nagL || ['跟你說', '每次都這樣', '你看看你', '有沒有在聽']; if (t >= w && (t - w) % 21 === 0 && t < w + 84) { const i = (t - w) / 21; toss1(e, 'nag', { s: L[i], y: 40, vx: e.dir * 3.5, vz: clamp((p.z - e.z) / 50, -.5, .5) }); } c.end(w + 92, 70); },
  veg(e, t, w, c) { if (t < w) c.wind(P.chgUp, .95); else c.pose(P.over, .5); if (t === w) lob(e, 'veg'); if (t === w + 12) lob(e, 'veg', 44, 46 * e.dir); c.end(w + 40, 60); },
  // 導師：教鞭三連｜粉筆三發｜罰站（離開圈圈）｜點名叫人｜隨堂考（課桌從天而降）
  ruler(e, t, w, c) { const s = t - w; if (s < 0) c.wind(P.chg); else c.pose(s < 10 ? P.smashF : s < 17 ? P.backW : s < 28 ? P.back : s < 52 ? P.chgUp : P.over, .55); if (s === 0 || s === 17 || s === 52) { e.did = 0; e.vx = e.dir * (s === 52 ? 4.5 : 3); if (s === 17) slash(e, 66, 130, -20); else slash(e, 66, s ? 200 : -20, s ? 40 : 120); } if (s >= 0 && s < 5 || s >= 17 && s < 22) foeHit(e, 74, e.dmg * .7, false); if (s >= 52 && s < 58) foeHit(e, 74, e.dmg * 1.2, true); c.end(w + 94, 44); },
  chalk(e, t, w, c) { if (t < w) c.wind(P.thrW, .95); else c.pose((t - w) % 11 < 6 ? P.thr : P.thrW, .7); if (t >= w && t < w + 33 && (t - w) % 11 === 0) toss1(e, 'chalk', { y: 42, vx: e.dir * 7.4, vz: clamp((p.z - e.z) / 24, -.9, .9) }); c.end(w + 56, 44); },
  stand(e, t, w, c) { c.pose(P.fi_T.map((v, i) => i === 4 ? 88 : i === 5 ? 90 : i === 2 ? 4 : v), .3); if (t === 6) say(e, '罰站', '#ffe9a0', 60); if (t >= w && t < w + 66 && (t - w) % 22 === 0) { marks.push({ k: 'stand', x: p.x, z: p.z, r: 30, t: 0, d: 42 }); sfx('ui'); } c.end(w + 92, 40); },
  call(e, t, w, c) { c.pose(P.mask, .3); if (t === 4) say(e, '點名', '#ffe9a0', 70); if (t === w) { sfx('wave'); const L = e.ph3 > 1 ? 'jd' : 'ck'; [...L].forEach((ty, i) => { addFoe(clamp(i ? cam + W + 24 : cam - 24, 20, WORLD - 20), rnd(186, 244), ty); foes[foes.length - 1].cool = 90; }); } c.end(w + 30, 60); },
  exam(e, t, w, c) { c.pose(P.rage, .3); if (t === 6) say(e, '隨堂考', '#ffe9a0', 70); if (t >= w && t < w + 84 && (t - w) % 12 === 0) { const i = (t - w) / 12; marks.push({ k: 'desk', x: clamp(p.x + (i % 3 === 0 ? 0 : rnd(-110, 110)), 24, WORLD - 24), z: i % 3 === 0 ? p.z : rnd(180, 250), r: 26, t: 0, d: 46, rot: rnd(-.4, .4) }); } c.end(w + 112, 50); },
};

/* ───────── 敵人投擲物：每一種都打得回去 ───────── */
const BK = { bottle: { g: .17, dmg: 7, c: ['#6fa07c', '#3f6b4a', '#dfe8e0'], s: 'glass' }, ball: { g: .24, dmg: 8, c: ['#c9702f', '#e8a060'], s: 'ball', bn: 1 }, chalk: { g: 0, dmg: 5, c: ['#ffffff', '#d8dcd8'], s: 'plastic' }, slip: { g: 0, dmg: 8, c: ['#4a78b0', '#e8ecee'], s: 'plastic', back: 1 }, veg: { g: .17, dmg: 8, c: ['#8ab06a', '#5f8848', '#d0e0b0'], s: 'splash' }, nag: { g: 0, dmg: 4, c: ['#e0a0b0', '#ffffff'], s: 'plastic', w: 26 } };
function updBots() {
  for (const b of bots) {
    const K = BK[b.k || 'bottle']; b.t++; b.x += b.vx; b.y += b.vy; b.z += b.vz; b.vy -= K.g;
    if (K.back) { b.vx -= b.dir * .16; const o = b.own; if (b.vx * b.dir < 0) { b.z += clamp(((o ? o.z : b.z) - b.z) * .06, -1.6, 1.6); if (o && Math.abs(b.x - o.x) < 14) { b.dead = 3; continue; } } }
    if (b.k === 'nag' && b.t > 70) { b.dead = 3; continue; }
    if (b.y <= 5 && K.bn) { b.y = 5; b.vy = Math.max(2.4, -b.vy * .86); sfx('ball', 0, b.x); if (b.t > 130) { b.dead = 3; continue; } } else if (b.y <= 0) b.dead = 1;
    if (!b.dead && Math.abs(b.x - p.x) < (K.w || 12) && Math.abs(b.z - p.z) < 15 && b.y > p.y - 4 && b.y < p.y + 62 && p.st !== 'down') { if (p.st === 'roll' && p.m === 2 && has('sg')) { umbBack(b); perfectDodge(b.own); continue; } if (p.inv > 0) { if (p.st === 'roll' && !stBusy()) { perfectDodge(b.own); fire('evade', b.own); } continue; } b.dead = 1; if (b.k === 'nag') p.mp = Math.max(0, p.mp - 14); hurtPlayer(K.dmg, Math.sign(b.vx) || 1, false); }
    if (b.dead === 1) { sfx(K.s, 0, b.x); debris(b.x, Math.max(2, b.y), b.z, 9, K.c, 3); }
  }
  bots = bots.filter(b => !b.dead && b.t < 240);
}
function botSpr(b) { return b.k === 'nag' ? pixText(b.s, 12, b.hot ? '#ffb48c' : '#f0b8c4', '#241018', false, CUBIC, 400) : SPR[b.k || 'bottle']; }
function drawBot(b) { const X = SX(b.x), c = botSpr(b); pr(X - 5, b.z, 10, 2, '#22282c88'); if (b.k === 'nag') { const y = Math.sin(b.t * .3) * 3; cx.drawImage(c, Math.round(X - c.width / 2), Math.round(SY(b) - 8 + y)); } else putSpr(c, X, SY(b), b.k === 'chalk' ? 0 : b.t * (b.k === 'slip' ? .55 : .3) * (Math.sign(b.vx) || 1), false, .5, .5); }

/* ───────── 地面預警圈 ───────── */
let marks = [];
function updMarks() {
  for (const m of marks) { m.t++; if (m.k === 'three') { if (!m.own || m.own.st !== 'atk' || m.own.at !== 'three') m.t = m.d + 9; else { m.x = m.own.x; m.z = m.own.z; } } if (m.t !== m.d) continue; if (m.k === 'aim' || m.k === 'three') continue; const hit = Math.abs(p.x - m.x) < m.r + 4 && Math.abs(p.z - m.z) < m.r * .5 + 4 && p.y < 26;
    if (m.k === 'pyre') { sfx('explode', 0, m.x); kick(4, .08, EMO[m.m].c); ring(m.x, 0, m.z, EMO[m.m].c, 46, 14); RF.pil.push({ x: m.x, z: m.z, r: m.r, m: m.m, h: m.h, t: 0 }); if (hit) hurtPlayer(9, p.x >= m.x ? 1 : -1, true); }
    else if (m.k === 'stand') { sfx('quake', 0, m.x); kick(4); ring(m.x, 0, m.z, '#ffffff', 44, 14); burst(m.x, 8, m.z, 18, ['#ffffff', '#e0e6e2', '#ffe9a0'], 4.5, { up: 2.4 }); if (hit) hurtPlayer(10, p.x >= m.x ? 1 : -1, true); }
    else { sfx('crash', 0, m.x); kick(6); ring(m.x, 0, m.z, '#f2f4ee', 46, 14); debris(m.x, 10, m.z, 14, ['#b08a5a', '#7a5a3a', '#6f7a80'], 5); if (hit) hurtPlayer(11, p.x >= m.x ? 1 : -1, true); for (const e of foes) if (canEnv(e) && !e.boss && Math.abs(e.x - m.x) < 34 && Math.abs(e.z - m.z) < 20) envHit(e, { dmg: 16, ky: 5, stop: 10, fl: 'b' }, m.x); } }
  marks = marks.filter(m => m.t < m.d + (m.k === 'aim' ? 2 : 6));
}
function drawMarks() { for (const m of marks) { if (m.t < 0) continue; const X = SX(m.x), k = clamp(m.t / m.d, 0, 1), c = m.k === 'pyre' ? EMO[m.m].c : m.k === 'stand' ? '#ffffff' : '#ff5a48'; if (m.t > m.d) continue; cx.globalAlpha = .16 + k * .2; for (let y = -m.r * .45; y <= m.r * .45; y++) { const w = Math.sqrt(Math.max(0, 1 - (y / (m.r * .45)) ** 2)) * m.r * k; pr(X - w, m.z + y, w * 2, 1, c); } cx.globalAlpha = 1; pxRing(X, m.z, m.r, .45, k > .75 && T % 4 < 2 ? '#ffffff' : c, 1); if (m.k === 'stand') { const t = pixText(m.s || '站', 24, '#ffffff', '#10151a'); cx.drawImage(t, Math.round(X - t.width / 2), Math.round(m.z - 15)); } } }
function drawFalling() { for (const m of marks) if (m.k === 'desk' && m.t > m.d - 22 && m.t <= m.d) putSpr(SPR[m.spr || 'desk'], SX(m.x), m.z - (m.d - m.t) * 13, m.rot, false, .5, 1); }

/* ───────── 裝備 ───────── */
function stick(X, Y, ang, l0, l1, d, w, f) { const s = Math.sin(ang) * d, k = Math.cos(ang); for (let i = l0; i < l1; i++) { const c = f(i); if (c) pr(X + s * i - (w >> 1), Y + k * i - (w >> 1), w, w, c); } return [X + s * l1, Y + k * l1]; }
function gearX(e, X, hx, hy) {
  if (e.ty === 'M' && e.need >= 0 && !stBusy() && e.hp > 0) { const Y0 = SY(e) - 84 + Math.sin(T * .08) * 2, on = p.m === e.need; const z = 1 + .5 * clamp(1 - (T - (e.dull ?? -99)) / 20, 0, 1); cx.globalAlpha = on || z > 1 ? .95 : .6 + Math.sin(T * .16) * .3; cx.drawImage(NOH[e.need], Math.round(X - 10.5 * z), Math.round(Y0 - 12 * z), Math.round(21 * z), Math.round(24 * z)); cx.globalAlpha = 1; if (on) for (let i = -8; i <= 8; i += 2) pr(X + i, Y0 + 14, 2, 1, EMO[e.need].c); }
  const ang = (e.cur[5] - e.cur[12]) * D2R, Y = SY(e), J = e.J, at = e.st === 'atk' ? e.at : '', bj = k => [X + J[k][0] * e.dir, Y - J[k][1]];
  if (e.ty === 'u') { if (e.um > 0) { const cxx = X + 17 * e.dir, cy = Y - 22; for (let y = -18; y <= 18; y++) { const w = Math.round(Math.sqrt(324 - y * y) * .42); pr(e.dir > 0 ? cxx : cxx - w, cy + y, w, 1, y % 9 === 0 ? '#33404a' : y < -8 ? '#8a9aa4' : '#5f707c'); } pr(e.dir > 0 ? cxx - 12 : cxx, cy, 12, 2, '#c9ced0'); } else stick(hx, hy, at === 'poke' ? Math.PI / 2 : at ? ang : .12, -4, 21, e.dir, 3, i => i < 0 ? '#8a5a3c' : i > 18 ? '#c9ced0' : i % 8 === 7 ? '#33404a' : '#5f707c'); }
  if (e.ty === 'c') { const q = stick(hx, hy, at ? ang : .3, -9, 16, e.dir, 2, i => i % 9 ? '#b08a5a' : '#8a683e'); for (let i = 0; i < 9; i++) pr(q[0] - 5 + (i % 3) * 4, q[1] - 3 + (i / 3 | 0) * 3, 4, 4, i % 2 ? '#c9a868' : '#9a7a44'); }
  if (e.ty === 'k' && !(at === 'ball' && e.t >= e.wind) && !(e.cool > 60 && e.lastB)) { const d = e.st === 'idle' ? Math.abs(Math.sin(T * .13 + e.id)) : 0; putSpr(SPR.ball, hx + 3 * e.dir, e.st === 'idle' ? lerp(e.z - 6, hy + 4, d) : hy, 0, false, .5, .5); }
  if (e.ty === 'd') { const a = bj('elF'); pr(a[0] - 3, a[1] - 5, 7, 3, '#c0392f'); if (at === 'whistle') pr(X + (J.head[0] + 9) * e.dir, Y - J.head[1] + 6, 4, 3, '#e8c860'); }
  if (e.ty === 'j') { const a = bj('hip'); pr(a[0] - 6, a[1] - 3, 12, 2, '#15181a'); pr(a[0] + 2 * e.dir, a[1] - 2, 2, 5, '#15181a'); pr(a[0] - 1 * e.dir, a[1] - 2, 2, 4, '#15181a'); }
  if (e.ty === 'T') { stick(hx, hy, at === 'stand' ? Math.PI / 2 : at ? ang : .5, -3, 27, e.dir, 2, i => i < 2 ? '#5a3a26' : i > 24 ? '#e8e2d0' : '#c8a46a'); const a = bj('neck'), b = bj('waist'); for (let i = 0; i < 7; i++) pr(lerp(a[0], b[0], i / 7) + 2 * e.dir - 1, lerp(a[1], b[1], i / 7) + 1, i > 4 ? 3 : 2, 2, '#c23a34'); }
  if (e.ty === 'W') { const s = at === 'bag' && e.t >= e.wind, q = s ? [hx + 14 * e.dir, hy + 3] : stick(hx, hy, at ? ang * .5 : Math.sin(T * .06 + e.id) * .12, 0, 3, e.dir, 1, () => '#c8ccc8'); for (let i = 0; i < 10; i++) { const w = 7 + Math.min(i, 4); pr(q[0] - w / 2, q[1] + i, w, 1, (i % 4 < 2) ? '#c0504a' : '#e4e0d8'); } pr(q[0] - 2, q[1] - 5, 2, 7, '#7aa85a'); pr(q[0] + 1, q[1] - 7, 2, 9, '#9ac878'); }
  if (e.ty === 'H') { const b = bj('hip'); pr(b[0] - 8, b[1] - 1, 16, 2, '#33404a'); for (const k of ['toF', 'toB']) { if (k === 'toF' && at === 'slip' && e.t >= e.wind) continue; const q = bj(k); pr(q[0] - 5, q[1] + 1, 9, 2, '#e8ecee'); pr(q[0] - 1, q[1] - 2, 4, 3, '#4a78b0'); } }
  if (e.rage && T % 5 === 0) add({ k: 'dot', x: e.x + rnd(-12, 12), y: e.y + rnd(20, 70), z: e.z, vx: 0, vy: 1, g: 0, c: '#ff6a40', s: 2, life: 16 });
  if (e.haste > 0 && T % 20 < 10) { pr(X - 3, Y - 57 * e.sc, 7, 2, '#ffe9a0'); pr(X - 1, Y - 59 * e.sc, 3, 6, '#ffe9a0'); }
}
