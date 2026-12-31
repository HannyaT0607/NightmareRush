// finale.js：最後一條血。沒有面具護甲，什麼情緒都打得到；四種火一起燒，他也四種招式一起用
const HP2 = 1500;
const fMark = (m, x, z, d, r = 22) => marks.push({ k: 'pyre', m, x, z, r, h: 74, t: -d, d: 42 });
Object.assign(WIND, { four: 24, wheel: 44, tide: 40, echo: 34 });
Object.assign(FA, {
  /* 四連換面：喜快拳、怒砸地、哀在你腳下噴、樂跳過來 */
  four(e, t, w, c) {
    const s = t - w, k = clamp(Math.floor(s / 38), 0, 3), u = s < 0 ? s + 38 - 18 : s - k * 38, C = EMO[k]; if (s >= 152) { c.pose(P.hurtB, .15); e.y = 0; c.end(w + 216, 40); return; }
    if (t === 1 || s > 0 && u === 0) { ring(e.x, e.y + 32, e.z, C.c, 46, 14, 1); burst(e.x, e.y + 34, e.z, 7, emo(k), 3); sfx('aura', k, e.x); e.did = 0; e.dir = p.x >= e.x ? 1 : -1; if (k === 3) { e.tx = p.x; e.x0 = e.x; e.tz = p.z; e.z0 = e.z; } }
    if (u < 18) { (k === 3 ? c.pose : c.wind)([P.jabW, P.chg, P.aimUp, P.land][k], .6); if (k < 2 && Math.abs(p.x - e.x) > 44) e.vx = e.dir * 3.2; e.z += clamp(p.z - e.z, -1, 1); return; }
    const v = u - 18; c.pose([v % 8 < 4 ? P.jab : P.cross, P.smashF, P.plant, v < 14 ? P.airD : P.stomp][k], .7);
    if (k === 0) { if (v % 8 === 0 && v < 16) { e.did = 0; e.vx = e.dir * 3; slash(e, 48, 40, 110); } if (v < 14) foeHit(e, 54, 5, false); }
    if (k === 1) { if (v === 0) { e.vx = e.dir * 2; sfx('quake', 0, e.x); kick(6, .06, C.c); ring(e.x + e.dir * 26, 0, e.z, C.c, 62, 16); debris(e.x + e.dir * 30, 4, e.z, 9, [C.c, C.d, '#2a2422'], 4); } if (v < 5) foeHit(e, 74, 10, true, 20, 26); }
    if (k === 2 && v === 0) for (let i = -1; i <= 1; i++) fMark(2, clamp(p.x + i * 46, 24, WORLD - 24), p.z, 0);
    if (k === 3) { const q = Math.min(1, v / 16); if (v <= 16) { e.x = lerp(e.x0, e.tx, q); e.z = lerp(e.z0, e.tz, q); e.y = Math.sin(q * Math.PI) * 58; e.vx = 0; } if (v === 16) { e.y = 0; sfx('boom', 0, e.x); kick(7, .08, C.c); ring(e.x, 0, e.z, C.c, 60, 16); if (Math.abs(p.x - e.x) < 42 && Math.abs(p.z - e.z) < 20 && p.y < 20) { if (p.inv > 0) { if (p.st === 'roll') perfectDodge(e); } else hurtPlayer(11, p.x >= e.x ? 1 : -1, true, e); } } }
  },
  /* 風車：四條不同顏色的火繞著他轉，跟著空隙走就好 */
  wheel(e, t, w, c) {
    c.pose(t < w + 100 ? P.rage : P.hurtB, .2); if (t === 1) e.sd = p.x >= e.x ? 1 : -1; const N = e.rage ? 6 : 5, s = t - w; if (t === 8) { sfx('wind', 0, e.x); for (let i = 0; i < 4; i++) ring(e.x, 0, e.z, EMO[i].c, 40 + i * 30, 20 + i * 3); }
    if (s >= 0 && s % 24 === 0 && s / 24 < N) { sfx('charge', 1, e.x); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + e.sd * s / 24 * TAU / 18 + .35; for (let q = 1; q < 5; q++) { const x = e.x + Math.cos(a) * q * 44, z = e.z + Math.sin(a) * q * 20; if (z > 174 && z < 256 && x > 20 && x < WORLD - 20) fMark(i, x, z, q * 2, 19); } } }
    c.end(w + N * 24 + 84, 40);
  },
  /* 火浪：從一邊推到另一邊，留一條路 */
  tide(e, t, w, c) {
    c.pose(t < w ? P.chgUp : t < w + 70 ? P.over : P.hurtB, .25); const N = e.rage ? 2 : 1; for (let n = 0; n < N; n++) if (t === w + n * 74) { sfx('charge', 3, e.x); kick(4); const L = Math.ceil(W / 38) + 1, fl = (e.x > cam + W / 2) !== !!n; let g = rnd(3) | 0; for (let i = 0; i < L; i++) { const x = cam + (fl ? W - i * 38 : i * 38); if (i && i % 4 === 0) g = clamp(g + (g === 0 ? 1 : g === 2 ? -1 : rnd() < .5 ? 1 : -1), 0, 2); if (x < 16 || x > WORLD - 16) continue; for (let z = 0; z < 3; z++) if (z !== g) fMark(i & 3, x, 186 + z * 29, i * 7, 21); } }
    c.end(w + (N - 1) * 74 + 150, 40);
  },
  /* 四個分身：四種顏色的影子輪流從兩邊衝過來 */
  echo(e, t, w, c) {
    c.pose(t < w ? P.mask : t < w + 130 ? P.tackle : P.hurtB, .25); if (t === w) { sfx('perfect'); ring(e.x, e.y + 32, e.z, '#ffffff', 70, 18, 1); const o = rnd(4) | 0; for (let i = 0; i < 4; i++) RF.cl.push({ m: (i + o) & 3, s: i % 2 ? 1 : -1, t: -i * (e.rage ? 22 : 28), x: 0, z: 0, own: e }); }
    c.end(w + 178, 40);
  },
});
function rfClones() {
  for (const q of RF.cl) { q.t++; if (q.t < 0) continue; const e = q.own; if (q.t === 0) { q.x = clamp(p.x + q.s * 118, cam + 14, cam + W - 14); if (Math.abs(q.x - p.x) < 70) { q.s *= -1; q.x = clamp(p.x + q.s * 118, cam + 14, cam + W - 14); } q.z = p.z; burst(q.x, 30, q.z, 8, emo(q.m), 3); sfx('aura', q.m, q.x); }
    if (q.t < 20) q.z += clamp(p.z - q.z, -1.4, 1.4); if (q.t === 30) { sfx('dash', 0, q.x); q.did = 0; } if (q.t >= 30 && q.t < 50) { q.x -= q.s * 12; if (q.t % 2) add({ k: 'dot', x: q.x, y: rnd(8, 54), z: q.z, vx: q.s * 1.4, vy: 0, g: 0, c: EMO[q.m].c, s: rnd(2, 4), life: 14 });
      if (!q.did && Math.abs(q.x - p.x) < 20 && Math.abs(q.z - p.z) < 14 && p.y < 46 && !stBusy()) { q.did = 1; if (p.inv > 0) { if (p.st === 'roll') perfectDodge(e); } else hurtPlayer(9, -q.s, true, e); } } }
  RF.cl = RF.cl.filter(q => q.t < 58 && q.own.hp > 0 && q.own.st !== 'dead');
}
function drawClones(e) { if (!RF.cl.length || !e.J) return; for (const q of RF.cl) { if (q.t < 0) continue; const X = Math.round(SX(q.x)), Y = Math.round(q.z), C = EMO[q.m], a = q.t < 10 ? q.t / 10 : q.t > 48 ? (58 - q.t) / 10 : 1; if (q.t < 30) { cx.globalAlpha = .3 * a; pr(q.s > 0 ? X - 236 : X, Y - 2, 236, 4, C.c); } cx.globalAlpha = a; const c0 = tint(e, '#07090c'); for (const [i, j] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) blit(c0, X + i, Y + j, -q.s); const c1 = tint(e, C.c); for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) blit(c1, X + i, Y + j, -q.s); blit(tint(e, q.t % 8 < 4 && q.t < 30 ? C.c : C.d), X, Y, -q.s); cx.globalAlpha = 1; cx.drawImage(NOH[q.m], X - 9 - q.s * 2, Y - 68, 18, 20); } cx.globalAlpha = 1; }
{ const pk = FK.M.pick; FK.M.pick = (e, a, z, l) => { if (e.need !== -1) return pk(e, a, z, l); if (e.hp < e.max / 2 && !e.rage) { e.rage = 1; e.big = 0; }
  if (e.big <= 0 && onCam(e)) { e.big = e.rage ? 330 : 420; e.sq = (e.sq || 0) + 1; return ['wheel', 'echo', 'tide', 'four'][(e.sq - 1) % 4]; }
  if (a < 56 && z < 18) return ['slap', 'heavy', 'sweep', 'bag'][rnd(4) | 0]; if (a > 84 && a < 240 && l && onCam(e)) return ['four', 'butt', 'charge', 'leap'][rnd(4) | 0]; }; }
{ const ra = rfAura; rfAura = e => { ra(e); if (e.ty === 'M') drawClones(e); }; }
