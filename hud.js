// hud.js：抬頭資訊，畫在與遊戲同解析度的像素畫布上
const hc = $('hc'), hx = hc.getContext('2d');
const hr = (x, y, w, h, c) => { hx.fillStyle = c; hx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
const hText = (s, x, y, c, al = 0) => { const t = pixText(s, 12, c, '#0a0e12', false, CUBIC, 400); hx.drawImage(t, Math.round(x - (al === 1 ? t.width : al === .5 ? t.width / 2 : 0)), Math.round(y)); return t.width; };
/* 一把刀：刀身是血量，刀背下緣那一道是情緒。兩者共用外框與同一條斜切刀尖 */
const HB = 8, HE = 4, HT = HB + 1 + HE, TIP = 1.5; // 血、分隔、情緒的列數
function gauge(x, y, L, hp, lag, mp, E, hit, noMp) {
  const end = j => L - j * TIP, low = hp < .26;
  for (let j = -1; j <= HT; j++) hr(x - 1, y + j, end(Math.max(j, 0)) + 3, 1, '#0a0e12');
  for (let j = 0; j < HT; j++) {
    const n = end(j); if (j === HB) continue; const e = j > HB, cut = v => clamp(L * v + (v < 1 ? (HT - j) * TIP - HT * TIP * .5 : 0) - (v < 1 ? 0 : j * TIP), 0, n);
    hr(x, y + j, n, 1, e ? (noMp ? '#7a2a22' : '#222b30') : '#2b363c');
    if (!e) { const l = lag > hp + .004 ? cut(lag) : 0, w = hp > 0 ? cut(hp) : 0; if (l > 0) hr(x, y + j, l, 1, '#b5402d'); if (w > 0) hr(x, y + j, w, 1, hit ? '#ffffff' : low ? (j < 2 ? '#ff8a6a' : j > 5 ? '#a82c20' : '#dc4a34') : j < 1 ? '#ffffff' : j > 5 ? '#c3b48e' : '#e9dfc4'); }
    else { const w = mp > .01 ? cut(mp) : 0; if (w > 0) hr(x, y + j, w, 1, j === HB + 1 ? E.l : E.c); }
  }
}
/* 簡易招式表：十字排開，左右會照敵人的位置換成前或後。開打後淡到很淺，打完再浮回來 */
const GUIDE = [{ n: '連打', f: '打飛', b: '甩後', u: '升空', d: '踩彈' }, { n: '蓄力', f: '撞飛', b: '扯砸', u: '噴火', d: '震地' }, { n: '射淚', f: '連射', b: '勾回', u: '湧泉', d: '漩渦' }, { n: '抓飛', f: '穿過', b: '捲回', u: '飛高', d: '踩跳' }];
let gdA = 0, gdL = ['f', 'f'];
function guide(por) {
  const fight = scene === 'battle' && foes.some(e => e.hp > 0 && !e.tame && Math.abs(e.x - p.x) < W * .75), want = !opt.guide || combo.n || ST.ls || demo || held.M ? 0 : fight ? .16 : .95; gdA += clamp(want - gdA, -.03, .025); if (gdA < .03) return;
  const G = GUIDE[p.m], E = EMO[p.m], X = 60, Y = por ? 118 : 72, k = inDir(), on = held.J || p.mv ? k || 'c' : k, c = q => on === q ? E.l : '#e9dfc4'; if (!p.mv) gdL = foes.some(e => e.hp > 0 && Math.abs(e.x - p.x) < 140) ? [aimDir('l').c, aimDir('r').c] : p.dir > 0 ? ['b', 'f'] : ['f', 'b']; // 沒有敵人時照面向
  hx.globalAlpha = gdA * .5; for (let j = -27; j <= 27; j++) { const w = 57 - Math.max(0, Math.abs(j) - 9) * 1.5; hr(X - w, Y + j, w * 2, 1, '#0a0e12'); } hx.globalAlpha = gdA; hr(X - 9, Y - 9, 18, 18, '#0a0e12'); hr(X - 8, Y - 8, 16, 16, E.c); hr(X - 7, Y - 7, 14, 14, '#141b1f'); hText('攻', X, Y - 8, E.l, .5);
  hText('↑' + G.u, X, Y - 25, c('u'), .5); hText('↓' + G.d, X, Y + 10, c('d'), .5); hText(G[gdL[0]] + '←', X - 12, Y - 8, c('l'), 1); hText('→' + G[gdL[1]], X + 12, Y - 8, c('r')); hx.globalAlpha = 1;
}
/* 按住「變」才出現：四張面具圍在角色身邊，方向就是按的方向 */
const RAD = [[0, 47, -4], [1, 0, 44], [2, -47, -4], [3, 0, -46]]; let radT = 0;
function radial() {
  const on = held.M && T - MT > 4 && !paused; radT = clamp(radT + (on ? 1 : -2), 0, 6); if (!radT) return; const k = radT / 6, dv = derive() && canSwitch(), X = clamp(SX(p.x), 72, W - 72), Y = clamp(SY(p) - 25, 78, 196);
  for (const [m, dx, dy] of RAD) { if (!ownM(m)) continue; const cur = m === p.m, x = X + dx * k, y = Y + dy * k; hx.globalAlpha = k * (cur ? .4 : 1); hx.drawImage(NOH[m], Math.round(x - 16), Math.round(y - 18)); if (dv && !cur && k === 1 && !locked('t' + p.m + m)) wrapT(MV['t' + p.m + m].n, 62).forEach((s, i, L) => hText(s, x, Math.min(y + 17, VH - 16 - (L.length - 1) * 11) + i * 11, EMO[m].l, .5)); } hx.globalAlpha = 1;
}
let hpHit = 0, hpPrev = 100, tgA = 0, shPrev = -1, shT = 0;
function drawHUD() {
  if (hc.width !== W) { hc.width = W; hc.height = VH; } hx.clearRect(0, 0, W, VH); if (scene === 'title' || !$('end').hidden) return;
  if (ST.on && (ST.card || ST.talk || p.bare)) return stHud(); stHud(); const por = W < 340, L = Math.round(por ? W * .46 : clamp(W * .3, 100, 160)), E = EMO[p.m]; if (p.hp < hpPrev - .5) hpHit = 10; hpPrev = p.hp; if (hpHit > 0) hpHit--;
  gauge(28, 14, L, clamp(p.hp / 100, 0, 1), (p.lag === undefined ? 100 : p.lag) / 100, clamp(p.mp / 100, 0, 1), E, hpHit > 7, p.noMp > 0 && T % 8 < 4); hx.drawImage(NOH[p.m], 5, 3);
  if (has('ag') && p.grudge > 0) for (let i = 0; i < 3; i++) { hr(30 + L + i * 7, 15, 6, 6, '#0a0e12'); hr(31 + L + i * 7, 16, 4, 4, gLv() > i ? EMO[1].c : '#3a2a2c'); } if (p.free) hText('技', 34 + L, 22, EMO[0].c);
  // 加成只留圖示，快結束時閃；碎片數量有變動才出現
  let q = 42; for (const [k, sp, mx] of [['atk', 'can', 600], ['mp', 'herb', 480], ['ward', 'charm', 0]]) if (p.bf[k] > 0) { const c = SPR[sp]; if (!(mx && p.bf[k] < 120 && T % 16 < 6)) hx.drawImage(c, Math.round(q), Math.round(36 - c.height / 2)); q += c.width + 5; }
  if (p.cb && !(p.cb.t < 90 && T % 14 < 6)) { const L = p.cb.m; for (let i = 0; i < 12; i++) hr(q + i * 2, 30, 2, 7, EMO[L[Math.floor(i / 12 * L.length)]].c); hr(q - 1, 38, 26, 3, '#0a0e12'); hr(q, 39, Math.round(24 * p.cb.t / (L.length > 2 ? 480 : 360)), 1, '#e9dfc4'); q += 34; }
  if (scene === 'battle') { if (shPrev >= 0 && shards !== shPrev) shT = 110; shPrev = shards; if (shT > 0) { shT--; hText('碎片 ' + shards, q, 28, '#e9dfc4'); } } else shPrev = -1;
  // 頭目血條在下方；兩個頭目就左右各一條
  const bs = scene === 'battle' ? [...foes.filter(f => (f.boss || f.elite) && f.st !== 'dead'), ...foes.filter(f => f.ty === 'b' && !f.elite && f.st !== 'dead')] : [], top = bs.filter(f => f.boss || f.elite), list = top.length ? top : bs.slice(0, 1); tgA = clamp(tgA + (list.length ? .1 : -.1), 0, 1);
  if (list.length && tgA > 0) { const N = list.length, full = Math.round(top.length ? (por ? W * .8 : W * .52) : W * (por ? .46 : .3)), w = N > 1 ? (full - 12) / 2 : full, y = VH - (por ? 14 : 18); hx.globalAlpha = tgA; list.sort((a, b) => a.id - b.id).forEach((q, n) => { const x = Math.round(W / 2 - full / 2 + n * (w + 12)), v = clamp(q.hp / q.max, 0, 1), l = clamp(q.lag / q.max, 0, 1); hText(q.nm, x + w / 2, y - 17, q.rage ? '#ff9a7a' : '#e9dfc4', .5); wardPips(q, x + w / 2, y); for (let j = -1; j <= 5; j++) { const s = Math.abs(j - 2) * 1.5, m = w - s * 2; hr(x + s - 1, y + j, m + 2, 1, '#0a0e12'); if (j < 0 || j > 4) continue; hr(x + s, y + j, m, 1, '#2b363c'); if (l > v) hr(x + s, y + j, m * l, 1, '#b5402d'); if (v > 0) hr(x + s, y + j, m * v, 1, j < 1 ? '#f2f5f2' : q.boss || q.elite ? (q.rage || q.ph3 > 1 ? '#d8604a' : '#c9b98e') : '#98a4aa'); } if (q.ty === 'T') for (const c of [.34, .67]) hr(x + w * c, y - 1, 1, 7, '#0a0e12'); }); hx.globalAlpha = 1; }
  guide(por); radial(); fuse();
}
/* 連擊剩餘時間：和血條同一種斜切 */
const fz = $('ct'), fc = fz.getContext('2d');
function fuse() {
  const w = 60, h = 5, C = combo.n > 0 ? clamp(combo.t / 62, 0, 1) : 0, E = EMO[p.m]; if (fz.width !== w) { fz.width = w; fz.height = h; } fc.clearRect(0, 0, w, h); if (C <= 0) return;
  for (let j = 0; j < h; j++) { const s = (4 - j) * TIP; fc.fillStyle = '#0a0e12'; fc.fillRect(Math.round(s), j, w, 1); if (j > 0 && j < 4) { const x = Math.round(s + 1 + (w - s - 2) * (1 - C)); fc.fillStyle = j === 1 ? E.l : E.c; fc.fillRect(x, j, w - 1 - x, 1); } }
}
/* 九宮格框：墨框帶雲頭角飾；紙札邊緣不整齊 */
function frame9(kind, col, k) {
  const n = 30, c = mkC(n, n), x = c.getContext('2d'), r = seeded(kind === 'ink' ? 5 : 11), f = (a, b, w, h, q) => { x.fillStyle = q; x.fillRect(a, b, w, h); };
  if (kind === 'ink') { f(1, 1, 28, 28, '#0a0e12'); f(2, 2, 26, 26, '#141b1f'); const L = col; f(5, 1, 20, 1, L); f(5, 28, 20, 1, L); f(1, 5, 1, 20, L); f(28, 5, 1, 20, L); for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const px1 = (i, j) => f(a ? 29 - i : i, b ? 29 - j : j, 1, 1, L); for (const [i, j] of [[4, 2], [3, 3], [2, 4], [5, 4], [4, 5], [5, 5]]) px1(i, j); } for (const [a, b] of [[0, 0], [29, 0], [0, 29], [29, 29]]) x.clearRect(Math.min(a, 27), Math.min(b, 27), 3, 1), x.clearRect(Math.min(a, 29), Math.min(b, 27), 1, 3); }
  else { f(1, 0, 28, 30, '#0a0e12'); f(0, 1, 30, 28, '#0a0e12'); f(1, 1, 28, 28, col); f(1, 27, 28, 2, k || '#b9a878'); for (const [a, b] of [[1, 1], [28, 1], [1, 28], [28, 28]]) f(a, b, 1, 1, '#0a0e12'); }
  const z = mkC(60, 60), y = z.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, 60, 60); return `url(${z.toDataURL()}) 16 fill / 16px / 0 round`;
}
function buildFrames() {
  const S = document.documentElement.style, st = (w, h, fn) => { const c = mkC(w, h), x = c.getContext('2d'); fn((a, b, q, e, col) => { x.fillStyle = col; x.fillRect(a, b, q, e); }, x); const z = mkC(w * 2, h * 2), y = z.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, w * 2, h * 2); return `url(${z.toDataURL()})`; };
  S.setProperty('--fi', frame9('ink', '#6b7a82')); S.setProperty('--fb', frame9('ink', '#e9dfc4')); S.setProperty('--fp', frame9('paper', '#e9dfc4')); S.setProperty('--fs2', frame9('paper', '#b5402d', '#7a2418'));
  EMO.forEach((e, i) => { S.setProperty('--fh' + i, frame9('paper', e.c, e.d)); S.setProperty('--fo' + i, frame9('paper', '#e9dfc4', e.d)); });
}
