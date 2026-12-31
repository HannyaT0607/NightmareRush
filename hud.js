// hud.js：抬頭資訊，畫在與遊戲同解析度的像素畫布上
const hc = $('hc'), hx = hc.getContext('2d');
const hr = (x, y, w, h, c) => { hx.fillStyle = c; hx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
const hText = (s, x, y, c, al = 0) => { const t = pixText(s, 12, c, '#0a0e12', false, CUBIC, 400); hx.drawImage(t, Math.round(x - (al === 1 ? t.width : al === .5 ? t.width / 2 : 0)), Math.round(y)); return t.width; };
/* 一把刀：刀身是血量，刀背下緣那一道是情緒。兩者共用外框與同一條斜切刀尖 */
const HB = 8, HE = 6, HT = HB + 1 + HE, TIP = 1.5; // 血、分隔、情緒的列數
function gauge(x, y, L, hp, lag, mp, E, hit, noMp) {
  if (p.mpF > 0) p.mpF--;
  const end = j => L - j * TIP, low = hp < .26;
  for (let j = -1; j <= HT; j++) hr(x - 1, y + j, end(Math.max(j, 0)) + 3, 1, '#0a0e12');
  for (let j = 0; j < HT; j++) {
    const n = end(j); if (j === HB) continue; const e = j > HB, cut = v => clamp(L * v + (v < 1 ? (HT - j) * TIP - HT * TIP * .5 : 0) - (v < 1 ? 0 : j * TIP), 0, n);
    hr(x, y + j, n, 1, e ? (noMp ? '#7a2a22' : '#222b30') : '#2b363c');
    if (!e) { const l = lag > hp + .004 ? cut(lag) : 0, w = hp > 0 ? cut(hp) : 0; if (l > 0) hr(x, y + j, l, 1, '#b5402d'); if (w > 0) hr(x, y + j, w, 1, hit ? '#ffffff' : low ? (j < 2 ? '#ff8a6a' : j > 5 ? '#a82c20' : '#dc4a34') : j < 1 ? '#ffffff' : j > 5 ? '#c3b48e' : '#e9dfc4'); }
    else { const w = mp > .01 ? cut(mp) : 0; if (w > 0) hr(x, y + j, w, 1, j === HB + 1 ? E.l : E.c); const n3 = Math.floor((mp * 100 + .5) / BAR), k = Math.round(L * Math.min(3, n3) / 3); if (n3 < 3 && w > k) hr(x + k, y + j, w - k, 1, E.d); if (p.mpF > 0) hr(x, y + j, w, 1, '#ffffff'); else if (n3 >= 3 && (T + j * 2) % 50 < 9) hr(x + ((T + j * 2) % 50) / 9 * n, y + j, 8, 1, '#ffffff'); for (const q of [1, 2]) hr(x + Math.round(L * q / 3), y + j, 2, 1, '#0a0e12'); }
  }
}
/* 右側的派生表：照現在的狀態，算出每個按鍵接下去會出哪一招 */
const peek = c => { // 借用真正的選招規則，看完再把狀態放回去
  const s = [p.cs, p.fin, p.chd, p.ca, p.auN, p.adN, p.afN, p.cd, p.lastE, p.cn, p.em], id = pickMv(c, p.y <= 0); [p.cs, p.fin, p.chd, p.ca, p.auN, p.adN, p.afN, p.cd, p.lastE, p.cn, p.em] = s; return id && MV[id] ? MV[id].n : null;
};
const peekMask = m => { // 換成 m 會接出什麼：複合情緒、派生，或只是換面
  const plain = { n: '換成' + EMO[m].n }; if (!derive()) return plain; const r = relayOf(m); if (r) return { n: r.n, k: 1, d: 1 };
  const x = 'x' + m + p.cd, t = 't' + p.m + m; if (p.cd && p.cd !== 'n' && !locked(x) && MV[x]) return { n: MV[x].n, d: 1 }; return locked(t) || !MV[t] ? plain : { n: MV[t].n, d: 1 };
};
const DSC = ['', 'r', 'l', 'u', 'd'], DAR = { '': '', r: '→', l: '←', u: '↑', d: '↓' }, MSD = { r: 0, d: 1, l: 2, u: 3 }; let gdS = -1, gdRow = null, gdF = null, gdT = 0;
const pxW = s => pixText(s, 12, '#ffffff', '#0a0e12', false, CUBIC, 400).width, fitN = (s, max) => { s = tr(s); if (pxW(s) <= max) return s; const cut = isEN ? s.split(' ') : [...s]; while (cut.length > 1 && pxW(cut.join(isEN ? ' ' : '') + '…') > max) cut.pop(); return cut.join(isEN ? ' ' : '') + '…'; };
const GOLDC = { c: '#ffd76a', l: '#fff2c0', d: '#8a6420' }, armNear = () => ST.on && ST.ch === 1 && foes.some(e => e.ar && e.hp > 0 && Math.abs(e.x - p.x) < 200); // 對方發金光：該用技了
const gdK = new Map(); // 手機精簡版：剛消失的那幾行多留一下，才不會閃
function guide(por) {
  if (!opt.guide || ST.ls || demo) return; const touch = document.body.classList.contains('touch'), E = EMO[p.m], g = p.y <= 0, mini = touch && por && !opt.full, two = touch && !por, now = inDir(), hurt = p.st === 'hurt' || p.st === 'down', can = !hurt && canCancel(), sw = !hurt && canSwitch(), KJ = touch ? tr('攻') : keyN('J'), KM = touch ? tr('變') : keyN('M');
  const calm_ = !p.mv && !combo.n && !foes.some(e => e.hp > 0 && !e.tame && Math.abs(e.x - p.x) < W * .75), A = [], B = [], row = (k, n, o = {}) => ({ k, n, ...o });
  // 攻擊
  if (p.chg) A.push(row(tr('放開'), '蓄力 ' + chgLv(), { on: 1, hot: 1 }));
  else if (p.pd > 0 && tgtOf()) A.push(row(KJ, MV[CHN[p.m].c].n, { on: 1, hot: 1 }));
  else { const L = DSC.map(d => peek(aimDir(d || null).c)), same = L.every(n => n === L[0]); L.forEach((n, i) => { if (n && !(same && i)) A.push(row(DAR[DSC[i]] + KJ, n, { on: can, hot: same ? !!p.fin : (now || '') === DSC[i], slot: i })); }); }
  while (A.length < 5) A.push(null);
  // 技：原地那一招一定列出來；平常列出五個方向，打鬥中多列現在推的方向
  const S = [], seen = new Set(), hy = touch ? tr('技') : keyN('X');
  if (!p.chg) for (const d of calm_ && !two ? DSC : now ? ['', now] : ['']) { const q = techOf(aimDir(d || null).c), ok = canPay(q.cost * BAR); if (seen.has(q.id)) continue; seen.add(q.id); S.push(row(DAR[d] + hy, q.n, { on: can && ok, rl: ok && q.t >= 3, cost: q.cost, ok, ...(armNear() ? { c: GOLDC } : {}), hot: ok && (armNear() ? T % 12 < 8 : q.t === 4 ? T % 10 < 7 : q.t === 3), c2: q.t === 4 && q.cost < 3 ? MV[q.id].mm : null })); }
  // 換面
  for (const d of ['r', 'd', 'l', 'u']) { const m = MSD[d]; if (m === p.m || !ownM(m)) continue; const q = peekMask(m); B.push(row(KM + DAR[d], q.n, { on: sw, rl: q.k, c: EMO[m], hot: cueOn() && m === CUE.m ? T % 14 < 9 : q.k ? T % 8 < 5 : q.d && sw && p.hit > 0 && p.hs <= 15 })); }
  if (gdS !== serial) { gdS = serial; const hitR = gdRow && p.mv && gdRow.find(q => q && q.n === p.mv.n); gdF = hitR ? hitR.k : null; gdT = 10; } else if (gdT > 0) gdT--; gdRow = [...A, ...S, ...B]; let cols = two ? [A, [...S, ...B]] : [[...A, ...S, ...B]];
  if (mini) { // 手機直式只在接得到接力、收尾技、複合情緒的時候，才列出那一兩行
    for (const q of [...S, ...B]) if (q.rl) gdK.set(q.k, { q, t: T }); for (const [k, v] of gdK) if (T - v.t > 18 || T < v.t || v.q.c === E) gdK.delete(k); const L = [...S, ...B].map(q => gdK.has(q.k) ? gdK.get(q.k).q : null).filter(Boolean).slice(0, 4); if (!L.length) return; cols = [L]; }
  const H = por ? 13 : 14, mx = isEN ? (por ? 92 : 110) : 74; let R = W - 4; const y0 = por ? 56 : 54, gt = (s, x, y, c, al) => { const t = pixText(s, 12, c, null, false, CUBIC, 400); hx.drawImage(t, Math.round(x - (al ? t.width / 2 : 0)), Math.round(y)); };
  for (const C of cols.reverse()) { const kw = Math.max(...C.map(q => q ? pxW(q.k) : 0)) + 5, names = C.map(q => q && fitN(q.n, mx)), nw = Math.max(isEN ? 60 : 50, ...names.map((n, i) => n ? pxW(n) + (C[i].cost ? C[i].cost * 4 + 5 : 0) : 0)) + 5, X = R - kw - nw; R = X - 6;
    C.forEach((q, i) => { if (!q) return; const y = y0 + i * H, Z = q.c || E, fl = gdT > 0 && gdF === q.k; hx.globalAlpha = q.on || fl ? .8 : .66; hr(X, y, kw + nw, H - 1, fl ? Z.d : '#0a0e12'); hx.globalAlpha = q.on || fl ? 1 : .72; hr(X, y, kw, H - 1, q.hot || fl ? Z.c : '#2b363c'); gt(q.k, X + kw / 2, y - 2, q.hot || fl ? '#14181b' : Z.l, 1); gt(names[i], X + kw + 3, y - 2, q.hot || fl ? '#ffffff' : q.c ? Z.l : '#e9dfc4'); if (q.c2 && q.hot) { hr(X, y + H - 3, kw / 2, 2, EMO[q.c2[0]].l); hr(X + kw / 2, y + H - 3, kw / 2, 2, EMO[q.c2[1]].l); } if (q.cost) for (let c = 0; c < q.cost; c++) hr(X + kw + nw - 5 - c * 4, y + 3, 3, 6, q.ok ? E.l : '#7a3a30'); });
    if (!mini && C.includes(A[0]) && p.mv && p.mv.n && p.mv.id !== 'sw') { hx.globalAlpha = 1; hText(fitN(p.mv.n, kw + nw), X, y0 - 16, E.l); hr(X, y0 - 2, kw + nw, 1, E.c); } }
  hx.globalAlpha = 1;
}
/* 按住「變」才出現：四張面具圍在角色身邊，方向就是按的方向 */
const RAD = [[0, 47, -4], [1, 0, 44], [2, -47, -4], [3, 0, -46]]; let radT = 0;
function radial() {
  const on = held.M && T - MT > 4 && !paused; radT = clamp(radT + (on ? 1 : -2), 0, 6); if (!radT) return; const k = radT / 6, dv = derive() && canSwitch(), X = clamp(SX(p.x), 72, W - 72), Y = clamp(SY(p) - 25, 78, 196);
  for (const [m, dx, dy] of RAD) { if (!ownM(m)) continue; const cur = m === p.m, x = X + dx * k, y = Y + dy * k; hx.globalAlpha = k * (cur ? .4 : 1); { const z = !cur && cueOn() && m === CUE.m ? 1.12 + Math.sin(T * .3) * .12 : 1; hx.drawImage(NOH[m], Math.round(x - 16 * z), Math.round(y - 18 * z), Math.round(32 * z), Math.round(36 * z)); } if (dv && !cur && k === 1 && !locked('t' + p.m + m)) wrapT(MV['t' + p.m + m].n, 62).forEach((s, i, L) => hText(s, x, Math.min(y + 17, VH - 16 - (L.length - 1) * 11) + i * 11, EMO[m].l, .5)); } hx.globalAlpha = 1;
}
let hpHit = 0, hpPrev = 100, tgA = 0, shPrev = -1, shT = 0;
/* 血條在左下角；手機橫放時讓開搖桿。頭目血條在上面。對話時全部淡出 */
let hdA = 0;
function drawHUD() {
  if (hc.width !== W) { hc.width = W; hc.height = VH; } hx.clearRect(0, 0, W, VH); if (scene === 'title' || !$('end').hidden) return;
  { const hide = ST.on && (ST.card || ST.talk); hdA = clamp(hdA + (hide ? -.16 : .09), 0, 1); if (ST.on && (ST.card || p.bare) || hide && hdA <= 0) return stHud(); } stHud(); const por = W < 340, L = Math.round(por ? W * .46 : clamp(W * .3, 100, 160)), E = EMO[p.m], X0 = !por && document.body.classList.contains('touch') ? Math.round(160 * W / Math.max(1, hc.clientWidth)) : 0, Y0 = VH - 21, IY = Y0 - 15; hx.globalAlpha = hdA; if (p.hp < hpPrev - .5) hpHit = 10; hpPrev = p.hp; if (hpHit > 0) hpHit--;
  gauge(X0 + 28, Y0, L, clamp(p.hp / 100, 0, 1), (p.lag === undefined ? 100 : p.lag) / 100, clamp(p.mp / 100, 0, 1), E, hpHit > 7, p.noMp > 0 && T % 8 < 4); hx.drawImage(NOH[p.m], X0 + 5, Y0 - 13);
  if (has('ag') && p.grudge > 0) for (let i = 0; i < 3; i++) { hr(X0 + 30 + L + i * 7, Y0 + 1, 6, 6, '#0a0e12'); hr(X0 + 31 + L + i * 7, Y0 + 2, 4, 4, gLv() > i ? EMO[1].c : '#3a2a2c'); } if (p.free) hText('技', X0 + 34 + L, Y0 + 1, EMO[0].c);
  // 加成只留圖示，快結束時閃；碎片數量有變動才出現
  let q = X0 + 42; for (const [k, sp, mx] of [['atk', 'can', 600], ['mp', 'herb', 480], ['ward', 'charm', 0]]) if (p.bf[k] > 0) { const c = SPR[sp]; if (!(mx && p.bf[k] < 120 && T % 16 < 6)) hx.drawImage(c, Math.round(q), Math.round(IY - c.height / 2)); q += c.width + 5; }
  if (p.cb && !(p.cb.t < 90 && T % 14 < 6)) { const L = p.cb.m; for (let i = 0; i < 12; i++) hr(q + i * 2, IY - 3, 2, 7, EMO[L[Math.floor(i / 12 * L.length)]].c); hr(q - 1, IY + 5, 26, 3, '#0a0e12'); hr(q, IY + 6, Math.round(24 * p.cb.t / (L.length > 2 ? 480 : 360)), 1, '#e9dfc4'); q += 34; }
  if (scene === 'battle') { if (shPrev >= 0 && shards !== shPrev) shT = 110; shPrev = shards; if (shT > 0) { shT--; hText('碎片 ' + shards, q, IY - 8, '#e9dfc4'); } } else shPrev = -1;
  // 頭目血條在上面；兩個頭目就左右各一條；手機直放時靠左，讓開「出招表」
  const bs = scene === 'battle' ? [...foes.filter(f => (f.boss || f.elite) && f.st !== 'dead'), ...foes.filter(f => f.ty === 'b' && !f.elite && f.st !== 'dead')] : [], top = bs.filter(f => f.boss || f.elite), list = top.length ? top : bs.slice(0, 1); tgA = clamp(tgA + (list.length ? .1 : -.1), 0, 1);
  if (list.length && tgA > 0) { const N = list.length, full = Math.round(top.length ? (por ? W * .68 : W * .52) : W * (por ? .46 : .3)), w = N > 1 ? (full - 12) / 2 : full, y = 24, bx = por ? 9 : W / 2 - full / 2; hx.globalAlpha = tgA * hdA; list.sort((a, b) => a.id - b.id).forEach((q, n) => { const x = Math.round(bx + n * (w + 12)), v = clamp(q.hp / q.max, 0, 1), l = clamp(q.lag / q.max, 0, 1); hText(q.nm, x + w / 2, y - 17, q.rage ? '#ff9a7a' : '#e9dfc4', .5); wardPips(q, x + w / 2, y + 36); for (let j = -1; j <= 5; j++) { const s = Math.abs(j - 2) * 1.5, m = w - s * 2; hr(x + s - 1, y + j, m + 2, 1, '#0a0e12'); if (j < 0 || j > 4) continue; hr(x + s, y + j, m, 1, '#2b363c'); if (l > v) hr(x + s, y + j, m * l, 1, '#b5402d'); if (v > 0) hr(x + s, y + j, m * v, 1, j < 1 ? '#f2f5f2' : q.boss || q.elite ? (q.rage || q.ph3 > 1 ? '#d8604a' : '#c9b98e') : '#98a4aa'); } if (q.ty === 'T') for (const c of [.34, .67]) hr(x + w * c, y - 1, 1, 7, '#0a0e12'); }); hx.globalAlpha = 1; }
  hx.globalAlpha = 1; if (ST.on && ST.talk) return; guide(por); radial(); fuse();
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
