// ward.js：情緒弱點與情緒護盾
/* 弱點 weak：胸口有同色的裂光。用同一種情緒打，傷害 1.6 倍、硬直更久、補情緒
   護盾 ward：整個人包在同色的殼裡。別的情緒打不動；同色輕擊扣 1、中擊扣 2、重擊和換面派生扣 3，道具直接扣 3。破掉後暈住，期間傷害 1.3 倍
   波次寫法：n 一般、n3 弱點哀、!n3 護盾哀（1 喜 2 怒 3 哀 4 樂）。玩家還沒拿到那張面具時，自動變回一般敵人 */
const parseWave = s => [...s.matchAll(/(!?)([A-Za-z])([1-4]?)/g)].map(q => ({ ty: q[2], m: q[3] ? +q[3] - 1 : -1, ward: !!q[1] }));
const abgr = h => { const n = parseInt(h.slice(1), 16); return ((255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; };
// 頭目和精英在血量掉到門檻時張開護盾：[血量比例, 情緒]
const BWARD = { H: [[.5, 1]], W: [[.35, 0]], Z: [[.55, 1], [.25, 0]], T: [[.5, 2], [.25, 1]], A: [[.6, 3], [.3, 2]], guard: [[.6, 1]], uncle: [[.55, 2]] };

function setEm(e, w) { if (w.m < 0 || !ownM(w.m)) return; if (w.ward) putWard(e, w.m, 3, 1); else { e.weak = w.m; e.ec = abgr(EMO[w.m].c); } }
function putWard(e, m, n, quiet) {
  e.ward = m; e.wh = e.wm = n; e.wt = 0; if (quiet) return; sfx('wardup', 0, e.x); ring(e.x, e.y + 30, e.z, EMO[m].c, 60, 18, 1); burst(e.x, e.y + 30, e.z, 12, emo(m), 3);
  if (ST.on && ownM(m) && p.m !== m) cue(m);
}
function wardMind(e) { // 頭目什麼時候張開護盾
  if (e.wt < 99) e.wt++; if (e.wbad > 0) e.wbad--; if (e.wgood > 0) e.wgood--; if (e.wkT > 0) e.wkT--; if (e.dz > 0) e.dz--;
  const L = BWARD[e.ek] || (e.elite ? null : BWARD[e.ty]); if (!L || e.wh > 0 || e.dz > 0 || e.st !== 'idle' || e.hp <= 0 || scene !== 'battle' || stBusy()) return; const i = e.wd || 0, q = L[i]; if (q && e.hp < e.max * q[0] && ownM(q[1])) { e.wd = i + 1; putWard(e, q[1], 7); }
}
const canWard = (e, a) => a.m === e.ward || a.env && a.stop >= 9;
function wardHit(e, a) { // 回傳 true：這一下被護盾吃掉
  if (!(e.wh > 0)) return false; const X = e.x - a.dir * 14, Y = e.y + 32; e.flash = 0; combo.t = Math.max(combo.t, 40);
  if (!canWard(e, a)) { e.stop = 2; e.vx = a.dir * .3; if (!(e.wbad > 6)) { sfx('shield', 0, e.x); burst(X, Y, e.z + 1, 4, ['#8d989a', '#c9ced0'], 2.6); } e.wbad = 12; if (T - (e.dull || -99) > 40) { e.dull = T; if (ownM(e.ward)) cue(e.ward); } return true; }
  const n = a.env && a.stop >= 9 || a.stop >= 9 || /^t\d/.test(a.id || '') ? 3 : a.stop >= 6 ? 2 : 1; e.wh -= n; e.wgood = 10; e.stop = 5; e.vx = a.dir * .8; combo.n++; combo.t = 62; combo.pop = 7; sfx('wardhit', 0, e.x); debris(X, Y, e.z, 4 + n, [EMO[e.ward].c, EMO[e.ward].l, EMO[e.ward].d], 3.4); add({ k: 'star', x: X, y: Y, z: e.z + 1, m: e.ward, r: 12 + n * 3, life: 11, a: rnd(TAU), dir: a.dir });
  if (e.wh <= 0) wardBreak(e, a); return true;
}
function wardBreak(e, a) {
  const m = e.ward, C = EMO[m]; e.wh = 0; e.ward = undefined; e.dz = e.boss ? 130 : 100; e.at = ''; e.inv = 0; e.esc = 0; e.t = 0; e.j = 0; if (e.st !== 'held') { if (e.y > 0) { e.st = 'air'; e.vy = 2; } else { e.st = 'hurt'; e.stun = e.dz; e.alt = true; } } e.vx = a.dir * 1.6; e.stop = 14; e.flash = 3; bots = bots.filter(b => b.k !== 'nag');
  sfx('wardbrk', 0, e.x); debris(e.x, e.y + 34, e.z, 26, [C.c, C.l, C.d, '#ffffff'], 6); burst(e.x, e.y + 32, e.z, 18, emo(m), 5.4, { s: 4 }); ring(e.x, e.y + 32, e.z, C.l, 84, 20, 1); ring(e.x, 0, e.z, C.c, 60, 16); add({ k: 'word', s: '破', x: e.x, y: e.y + 84 * Math.min(1.3, e.sc), z: e.z, c: C.l, life: 46 }); slowT = 14; slowF = .35; kick(8, .16, C.l); p.mp = Math.min(100, p.mp + 20); ST.wb = T;
}
function emMul(e, a) { // 傷害倍率，順便做弱點的回饋
  let k = e.dz > 0 ? 1.3 : 1; if (e.weak !== undefined && a.m === e.weak && e.hp > 0) { k *= 1.6; e.wkN = 1; e.wkT = 12; const C = EMO[e.weak]; sfx('weak', 0, e.x); ring(e.x, e.y + 34, e.z, C.l, 34, 12, 1); burst(e.x, e.y + 34, e.z, 7, emo(e.weak), 4.6, { s: 3 }); p.mp = Math.min(100, p.mp + 2); if (T - (e.wkS || -99) > 50) { e.wkS = T; add({ k: 'word', s: '弱點', x: e.x, y: e.y + 80, z: e.z, c: C.l, life: 32 }); } } return k;
}
function emStun(e) { if (e.st !== 'hurt') { e.wkN = 0; return; } if (e.wkN) { e.stun += 16; e.wkN = 0; } if (e.dz > 0) e.stun = Math.max(e.stun, e.dz); }
/* ── 畫面 ── */
const CRK = [[0, -8], [1, -7], [1, -6], [0, -5], [-1, -4], [-1, -3], [0, -2], [1, -1], [2, 0], [1, 1], [0, 2], [0, 3], [-1, 4], [-1, 5], [3, -1], [4, -2], [5, -3], [-2, 3], [-3, 2], [-4, 2], [2, -7], [3, -8]];
function drawWeak(e, X) { if (e.weak === undefined || !e.J || e.st === 'dead') return; const C = EMO[e.weak], c = e.J.chest, x = Math.round(X + c[0] * e.dir), y = Math.round(SY(e) - c[1] + 3), on = p.m === e.weak, k = .5 + .5 * Math.sin(T * .1 + e.id), hot = e.wkT > 0, r = (hot ? 17 : 9) + k * 3; cx.globalCompositeOperation = 'lighter'; cx.fillStyle = C.c; for (let i = 3; i; i--) { cx.globalAlpha = (on || hot ? .22 : .16) * (.7 + k * .3); const q = Math.round(r * i / 3); for (let j = -q; j <= q; j += 1) { const w = Math.round(Math.sqrt(q * q - j * j) * .8); cx.fillRect(x - w, y + j, w * 2, 1); } } cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
  if (!hot) { cx.globalAlpha = on ? .95 : .6 + k * .2; const q = tint(e, SOFT[e.weak].c); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) blit(q, X + a, SY(e) + b, e.dir); cx.globalAlpha = 1; blit(e.cv, X, SY(e), e.dir); }
  if (hot || on) { cx.globalAlpha = hot ? .55 : .1 + k * .1; blit(tint(e, C.c), X, SY(e), e.dir); cx.globalAlpha = 1; }
  for (const [a, b] of CRK) pr(x + a * e.dir - 1, y + b, 3, 1, '#07090c'); for (const [a, b] of CRK) pr(x + a * e.dir, y + b, hot ? 2 : 1, 1, hot || on && k > .55 ? '#ffffff' : C.l); for (let i = 5; i < 12; i++) pr(x + CRK[i][0] * e.dir - 1, y + CRK[i][1], 2, 1, hot ? '#ffffff' : C.c);
  for (let i = 0; i < 3; i++) { const u = (T * .012 + i / 3 + e.id * .37) % 1; pr(x + Math.sin(u * 7 + i * 2) * 5, y - 4 - u * 30, u < .5 ? 2 : 1, u < .5 ? 2 : 1, u < .4 ? C.l : C.c); } }
const tintC = mkC(BW, BH), tintG = tintC.getContext('2d');
const tint = (e, c) => { tintG.globalCompositeOperation = 'source-over'; tintG.clearRect(0, 0, BW, BH); tintG.drawImage(e.cv, 0, 0); tintG.globalCompositeOperation = 'source-in'; tintG.fillStyle = c; tintG.fillRect(0, 0, BW, BH); return tintC; };
const shell = (e, X, Y, c, r) => { const q = tint(e, c); for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r], [r - 1, r - 1], [1 - r, r - 1], [r - 1, 1 - r], [1 - r, 1 - r]]) blit(q, X + a, Y + b, e.dir); };
const blend = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
const SOFT = EMO.map(e => ({ c: blend(e.c, '#59626a', .24), l: blend(e.l, '#8d969a', .12), d: blend(e.d, '#2a3138', .2) })); // 殼的顏色收一點，不要像霓虹
// 面具碎片：5 種切角，用一列一列的寬度畫
const PLATE = [[[2, 5], [1, 7], [0, 8], [0, 8], [1, 7], [2, 6], [3, 4]], [[0, 5], [0, 7], [1, 8], [1, 8], [2, 8], [3, 7], [4, 5]], [[3, 8], [2, 8], [1, 8], [0, 7], [0, 6], [1, 5], [2, 4]], [[1, 6], [0, 8], [0, 8], [1, 8], [2, 7], [3, 6], [3, 4]], [[4, 7], [2, 8], [1, 8], [0, 8], [0, 6], [0, 4], [1, 3]]];
function plate_(x, y, k, C, w, lit) { const L = PLATE[k % 5], h = L.length; x = Math.round(x); y = Math.round(y); const q = v => Math.round((v - 4) * w); for (const [i, [a, b]] of L.entries()) pr(x + q(a) - 1, y + i - 1 - 3, q(b) - q(a) + 2, 3, '#07090c'); for (const [i, [a, b]] of L.entries()) { const l = q(a), r = q(b); pr(x + l, y + i - 3, Math.max(1, r - l), 1, lit ? '#ffffff' : i < 2 ? C.l : i > h - 3 ? C.d : C.c); if (!lit && i > 1 && i < h - 2 && r - l > 3) pr(x + l, y + i - 3, 1, 1, C.l); } }
function drawWard(e, X, front) { // 貼著身體的色殼＋環繞的碎片：剩幾片就是還要打幾下
  if (e.ty === 'M' && e.need !== undefined && e.J && T - (e.nb ?? -99) < 16) { const C = SOFT[e.need], Y = SY(e); if (!front) { shell(e, X, Y, '#07090c', 4); shell(e, X, Y, C.d, 3); shell(e, X - 1, Y - 1, C.c, 2); } else { cx.globalAlpha = .45 * (1 - (T - e.nb) / 16); blit(tint(e, C.l), X, Y, e.dir); cx.globalAlpha = 1; } return; } // 打錯面具：閃出他要的顏色
  if (!(e.wh > 0) || !e.J) return; const C = SOFT[e.ward], s = Math.min(e.sc, 1.5), Y = SY(e), up = Math.min(1, e.wt / 14), bad = e.wbad > 5, good = e.wgood > 5, on = p.m === e.ward;
  if (!front) { const w = 3 + (good ? 1 : 0); shell(e, X, Y, '#07090c', w + 1); shell(e, X, Y, bad ? '#6b7478' : good ? '#ffffff' : C.d, w); shell(e, X - 1, Y - 1, bad ? '#aab2b4' : good ? '#ffffff' : C.c, w - 1); }
  else { cx.globalAlpha = good ? .75 : bad ? .3 : .3 + Math.sin(T * .09 + e.id) * .06; blit(tint(e, bad ? '#9aa3a6' : good ? '#ffffff' : C.c), X, Y, e.dir); cx.globalAlpha = 1; }
  for (let i = 0; i < e.wh; i++) { const a = T * .035 + i / e.wm * TAU + e.id, back = Math.sin(a) < 0; if (back === front) continue; const k = i + e.id; plate_(X + Math.cos(a) * 25 * s * up, Y - 27 * s + Math.sin(a) * 6 + ((i * 5) % 3 - 1) * 9 * s, k, bad ? { l: '#c9ced0', c: '#8d989a', d: '#5b6467' } : C, .55 + Math.abs(Math.sin(a)) * .45, good); }
  if (front && (e.st !== 'atk' || e.t >= e.wind)) { const Y0 = Y - 60 * s - 9 + Math.round(Math.sin(T * .08) * 1.5); cx.globalAlpha = on || T % 50 < 34 ? 1 : .6; const z = 1 + .9 * clamp(1 - (T - (e.dull ?? -99)) / 20, 0, 1); cx.drawImage(NOH[e.ward], Math.round(X - 10 * z), Math.round(Y0 - 11 * z), Math.round(20 * z), Math.round(22 * z)); cx.globalAlpha = 1; }
}
function drawDizzy(e, X) { if (!(e.dz > 0) || !e.J || e.st === 'dead') return; const h = e.J.head; for (let i = 0; i < 4; i++) { const a = T * .1 + i * TAU / 4, x = X + h[0] * e.dir + Math.cos(a) * 14, y = SY(e) - h[1] - 13 + Math.sin(a) * 4; pr(x - 1, y - 1, 5, 5, '#07090c'); pr(x + 1, y, 1, 3, '#ffe9a0'); pr(x, y + 1, 3, 1, '#ffe9a0'); } }
function wardPips(q, x, y) { if (!(q.wh > 0)) return; const w = q.wm * 7 - 2, x0 = Math.round(x - w / 2); for (let i = 0; i < q.wm; i++) { hr(x0 + i * 7 - 1, y - 26, 7, 6, '#0a0e12'); hr(x0 + i * 7, y - 25, 5, 4, i < q.wh ? EMO[q.ward].c : '#2b363c'); } }

/* 不用文字的提示：用錯面具時，畫面邊緣泛起需要的顏色，頭上冒出那張面具和方向 */
const CUE = { m: 0, t: -999 }, cueOn = () => T - CUE.t < 84 && T >= CUE.t && p.m !== CUE.m;
function cue(m) { if (!cueOn() || CUE.m !== m) { CUE.t = T; CUE.m = m; } }
function drawCue() {
  if (!cueOn() || stBusy()) return; const u = T - CUE.t, E = EMO[CUE.m], a = Math.min(1, u / 8, (84 - u) / 20); for (let i = 0; i < 16; i++) { cx.globalAlpha = a * .3 * (1 - i / 16) ** 1.5; cx.fillStyle = E.c; cx.fillRect(i * 2, 0, 2, VH); cx.fillRect(W - 2 - i * 2, 0, 2, VH); }
  const d = Object.keys(DIRM).find(k => DIRM[k] === CUE.m), [vx, vy] = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] }[d], s = Math.round(Math.abs(Math.sin(u * .13)) * 3), X = clamp(Math.round(SX(p.x)), 40, W - 40), Y = Math.max(62, Math.round(SY(p) - 80)); cx.globalAlpha = a; cx.drawImage(NOH[CUE.m], X - 11, Y - 12, 21, 24);
  const x = X + vx * (18 + s), y = Y + vy * (20 + s); for (const [o, c] of [[2, '#0a0e12'], [0, E.l]]) for (let i = 0; i < 7 + o; i++) { const h = 7 + o - i, t = i - 3 - (o >> 1); vx ? pr(x + vx * t, y - h + 1, 1, h * 2 - 1, c) : pr(x - h + 1, y + vy * t, h * 2 - 1, 1, c); } cx.globalAlpha = 1;
}
