// masks.js：能面的幾種風格化版本，可在遊戲裡切換。共通原則：不畫角、獠牙和裂口，情緒靠眉、眼、嘴的線條
const MSETS = [
  { n: '素面', d: '象牙白的光滑面，五官只用幾筆帶過，每張只有一道自己的顏色' },
  { n: '色面', d: '整張上色，用大塊的色面切開，顏色壓低成舊漆的感覺' },
  { n: '木雕', d: '看得到刀痕和木紋，顏料也有點剝落，是最樸拙的一套' },
  { n: '金繼', d: '碎過的白瓷，裂縫用情緒的顏色補起來' },
  { n: '舊版', d: '最早的設計，比較接近真正的能面' },
];
let mset = 1; const NOH0 = NOH.map(c => { const k = mkC(32, 36); k.getContext('2d').drawImage(c, 0, 0); return k; }), PAL0 = MASKPAL.map(o => ({ ...o }));
const WOODS = [['#f0cf92', '#dcb474', '#b98c50', '#8a6236', '#4a3018'], ['#e0a184', '#c98068', '#a45c48', '#783e32', '#40201a'], ['#dcd4dc', '#beb2c2', '#9a8ca2', '#70627c', '#382c42'], ['#ecdfb8', '#d2c594', '#a8a06e', '#787450', '#383824']];
const IVORY = ['#fffef8', '#f4eedf', '#dcd2bc', '#b7aa8e', '#2a2624'], CHINA = ['#ffffff', '#eef1f2', '#d0d8dc', '#a3b0b8', '#262c36'];
const tonesOf = (s, m) => s === 0 ? IVORY : s === 3 ? CHINA : s === 2 ? WOODS[m] : [['#f0d28a', '#d9ac4e', '#b3823a', '#7e5626', '#2c1c0e'], ['#d6806c', '#b64a42', '#8b3438', '#5c2228', '#220c10'], ['#c2b2e0', '#917abf', '#6a5398', '#46366c', '#1b1432'], ['#b4dccb', '#6fb39f', '#488a78', '#2d5e54', '#0f2420']][m];
const SEAM = [[[5, 10], [9, 13], [8, 16], [12, 20], [10, 24], [13, 31]], [[24, 5], [20, 9], [21, 13], [16, 17], [18, 23], [13, 28], [14, 33]], [[9, 4], [11, 10], [8, 15], [10, 21], [7, 26], [9, 30]], [[25, 10], [22, 14], [25, 19], [20, 23], [22, 28], [18, 32]]];
const plainMask = m => mset === 4 ? NOH0[m] : bigMask(mset, m);
function seam(g, m, x0, y0, k, put) { const P = SEAM[m]; let L = 0; const S = []; for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [e, f] = P[i + 1], n = Math.max(Math.abs(e - a), Math.abs(f - b)) * 2; for (let q = 0; q <= n; q++) S.push([Math.round(a + (e - a) * q / n), Math.round(b + (f - b) * q / n)]); } S.slice(0, Math.ceil(S.length * k)).forEach(([x, y], i) => { put(x0 + x + 1, y0 + y, '#8a5c1c'); put(x0 + x, y0 + y, i % 7 < 2 ? '#fff0b4' : '#e8bc50'); }); }
let GOLD = 0; try { GOLD = +localStorage.getItem('pe-gold') || 0; } catch (e) {}
/* 大面具 32×36 */
function bigMask(s, m) {
  const c = mkC(32, 36), g = c.getContext('2d'), C = 15.5, [L, M, S1, S2, K] = tonesOf(s, m), E = EMO[m], put = (x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, two = (dx, y, w, h, l, r = l) => { put(Math.floor(C - dx - w + 1), y, w, h, l); put(Math.ceil(C + dx), y, w, h, r); };
  const half = y => { const u = (y - 2) / 31; if (u < 0 || u > 1) return 0; const [w, k, e] = [[12, .4, 2.3], [12.6, .4, 3], [12.8, .43, 2.6], [12, .4, 2.3]][s]; let q = w * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u - k) / (u < k ? k + .04 : 1.02 - k), e))); if (m === 1 && u > .55) q *= 1 + (u - .55) * .16; if (m === 2 && u > .5) q *= 1 - (u - .5) * .2; return q; };
  for (let y = 2; y < 34; y++) { const w = half(y); if (w < 1) continue; for (let x = Math.ceil(C - w); x <= Math.floor(C + w); x++) { const u = (x - C) / w; let q = u > .84 ? S2 : u > .56 ? S1 : u < -.9 ? S1 : u < -.2 && u > -.66 && y < 12 && y > 4 ? L : M;
    if (s === 1) { const d = m === 0 ? y > 20 + Math.abs(x - C) * .28 : m === 1 ? y < 12 - Math.abs(x - C) * .45 : m === 2 ? x > C : (x - C) * .7 + (y - 18) > 5; if (d) q = u > .8 || m === 2 ? S2 : S1; else if (u > .84) q = S1; }
    if (s === 2) { const f = Math.abs(u); q = y < 13 && f < .55 ? (u < .1 ? L : M) : f > .8 ? S2 : y > 19 && f > .42 ? S1 : u > .3 ? S1 : M; if ((y + Math.round(Math.sin(x * .5 + m) * 1.4)) % 5 === 0 && f < .84 && (x * 7 + y * 3) % 11 > 2) q = q === L ? M : q === M ? S1 : S2; }
    put(x, y, 1, 1, q); } }
  const ink = s === 1 ? (m === 0 ? K : '#f0e6d2') : K, line = (P, q, w = 1) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [e, f] = P[i + 1], n = Math.max(Math.abs(e - a), Math.abs(f - b)) * 2 || 1; for (let k = 0; k <= n; k++) two(a + (e - a) * k / n, Math.round(b + (f - b) * k / n), 1, w, q); } }, mouth = (P, q, w = 1) => line(P, q, w);
  // 鼻：只留一條轉折
  put(14, 14, 1, 7, s === 1 ? S2 : S1); two(.5, 21, 1.4, 1, S2); if (s !== 1) put(17, 15, 1, 6, S1);
  if (m === 0) { // 喜：剛剛好的笑，眼睛瞇成細線
    two(4, 8, 4, 2, s === 0 ? S1 : s === 1 ? K : S2); line([[3, 17], [5, 15], [7, 15], [9, 17]], ink); line([[4, 16], [8, 16]], s === 1 ? ink : S1); mouth([[0, 27], [3, 27], [5.4, 25.4], [7, 23.4]], ink, 1); two(8, 22, 1, 2, S2);
    if (s === 0) { for (let y = -2; y <= 2; y++) put(16 - (2.6 - Math.abs(y) * .7), 7 + y, (2.6 - Math.abs(y) * .7) * 2, 1, E.c); two(8, 20, 2, 1, E.c); } if (s === 1) { two(8, 20, 2, 2, '#ecd9a8'); } if (s === 2) { two(7, 20, 3, 2, '#c8664a'); }
  } else if (m === 1) { // 怒：眉心鎖緊、嘴抿著，忍住的怒
    const bq = s === 0 ? E.c : s === 1 ? ink : ink; line([[1.5, 13], [4, 11.4], [8, 8], [10, 5]], bq, 2); line([[3, 11], [7, 8]], s === 0 ? E.d : s === 1 ? K : S2); line([[2.6, 17.6], [5, 16.6], [8.6, 14.6]], ink); line([[4, 18], [7.4, 16.6]], ink); two(5, 17, 1.4, 1, s === 1 ? K : '#fff8e8'); put(15, 9, 2, 3, S2);
    mouth([[0, 25], [4, 25.4], [6.4, 27.6]], ink, 2); two(7, 20, 1, 3, S1); two(2, 30, 2, 1, S1); if (s === 0) { put(15, 5, 2, 4, E.c); put(15, 4, 1, 1, E.c); } if (s === 2) { line([[8, 20], [9.4, 24]], '#b8382c', 1); }
  } else if (m === 2) { // 哀：眉頭往上、眼尾往下，一道淚
    line([[2.4, 8.6], [5, 10], [8, 12]], s === 1 ? ink : S2, 1); line([[3, 15.4], [5.4, 16.2], [9, 18.4]], ink); line([[4, 16.6], [8, 18.4]], s === 1 ? ink : S1); mouth([[0, 26], [2, 26], [4, 27.6]], ink); two(0, 28, 2, 1, S1);
    const tq = s === 1 ? '#f0e6d2' : s === 0 ? E.c : s === 2 ? '#7c5cb0' : E.c; if (s !== 3) { for (let y = 18; y < 30; y++) put(Math.floor(C - 6 - (y > 24 ? -1 : 0)), y, 1, 1, tq); put(8, 29, 3, 2, tq); if (s !== 0) for (let y = 19; y < 25; y++) put(22, y, 1, 1, tq); }
  } else { // 樂：眼睛彎起來，真的笑開了
    line([[3.4, 9], [5.4, 7.4], [8, 8.4]], s === 1 ? ink : S2); line([[2.6, 17.6], [4, 15.4], [6, 14.6], [8, 15.4], [9.4, 17.4]], ink); line([[4, 15.8], [6, 15], [8, 15.8]], ink); const w = [7.4, 7, 6, 4.4, 2.4]; w.forEach((q, i) => put(Math.round(16 - q), 23 + i, Math.round(q * 2), 1, i > 2 ? (s === 1 ? '#d8a090' : '#c85a4c') : s === 1 ? K : ink)); put(11, 23, 10, 1, '#fffaf0'); two(7.4, 22, 1, 1, ink);
    if (s === 0) { for (const [x, y] of [[-1, 0], [0, -1], [1, 0], [0, 1], [1, -1]]) two(9 + x, 20 + y, 1, 1, E.c); put(15, 5, 2, 1, E.c); put(14, 6, 1, 2, E.c); put(17, 6, 1, 2, E.c); put(15, 8, 2, 1, E.c); } if (s === 1) two(8, 19, 2, 2, '#dcecdf'); if (s === 2) two(7.6, 19, 3, 2, '#c8705a');
  }
  if (s === 3) { // 裂縫：每張碎的位置不一樣
    const CR = SEAM[m], BR = [[[12, 20], [18, 21], [22, 19]], [[16, 17], [10, 16], [5, 19]], [[10, 21], [15, 23], [21, 21], [26, 23]], [[20, 23], [13, 22], [9, 25]]][m];
    const cr = (P, w) => { for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [e, f] = P[i + 1], n = Math.max(Math.abs(e - a), Math.abs(f - b)) * 2; for (let k = 0; k <= n; k++) { const x = Math.round(a + (e - a) * k / n), y = Math.round(b + (f - b) * k / n); if (Math.abs(x - C) > half(y)) continue; if (w > 1) put(x + 1, y, 1, 1, E.d); put(x, y, 1, 1, (x + y) % 5 ? E.c : E.l); } } }; cr(CR, 2); cr(BR, 1);
  }
  return c;
}
/* 頭上的小面具：同一組表情，換材質 */
const MINI = [ // 半側面：和素顏同一個臉型、同一條中線，近側邊緣留一欄厚度
  ['.MMMMMMMMM.', 'mMMMMMMMMMM', 'mMMMMMMMMMM', 'mMMMMMMMMMM', 'mMMMMMMMMMM', 'mMKKMMMKKM.', 'mKMMKMKMMK.', 'mMMMMMMMMMM', 'mAMMMMmMMAM', 'mMKMMMMMKM.', '.mMKKKKKMM.', '..mmMMMMM..', '....mMMM...'],
  ['.MMMMMMMMM.', 'mMMMMMMMMMM', 'mMMMMMMMMMM', 'mBMMMMMMMMB', 'mBBBMMMMBBM', 'mMMBBMMBBM.', 'mMKKKMMKKM.', 'mMMKKMMKMMM', 'mMMMMMmMMMM', 'mMMMMMMMMM.', '.mMMKKKMMM.', '..mKMMMKM..', '....mMMM...'],
  ['.MMMMMMMMM.', 'mMMMMMMMMMM', 'mMMMMMMMMMM', 'mMMMMMMMMMM', 'mMMMMMMMMMM', 'mMMKKMMKKM.', 'mKKKMMMMKK.', 'mMTMMMMMMMM', 'mMTMMMmMMMM', 'mMTMMMMMMM.', '.mTMKKKMMM.', '..mKMMMKM..', '....mMMM...'],
  ['.MMMMMMMMM.', 'mMMMMMMMMMM', 'mMMMMMMMMMM', 'mMMMMMMMMMM', 'mMMMMMMMMMM', 'mMKKMMMKKM.', 'mKMMKMKMMK.', 'mMMMMMMMMMM', 'mAMMMMmMMAM', 'mMWWWWWWWM.', '.mMKRRRKMM.', '..mmKKKMM..', '....mMMM...']];
function miniPal(s, m) { const [L, M, S1, S2, K] = tonesOf(s, m), E = EMO[m], wh = s === 1 && m ? '#f0e6d2' : K; return { M: s === 0 ? '#faf5e8' : s === 3 ? '#f4f7f7' : M, m: S2, b: s === 1 ? wh : S1, K: wh, B: s === 0 ? E.c : wh, W: s === 1 && m ? K : '#ffffff', A: s === 0 ? E.c : s === 1 ? L : s === 2 ? '#c8664a' : S1, T: s === 1 ? '#ffffff' : s === 2 ? '#7c5cb0' : E.c, R: '#c85a4c', C: E.c }; }
const mixc = (c, k) => (0xff000000 | ((c >> 16 & 255) * k) << 16 | ((c >> 8 & 255) * k) << 8 | (c & 255) * k) >>> 0;
function useMasks(s) {
  mset = s; NOH.forEach((c, m) => { const g = c.getContext('2d'); g.clearRect(0, 0, 32, 36); g.drawImage(s === 4 ? NOH0[m] : bigMask(s, m), 0, 0); if (GOLD) seam(g, m, 0, 0, 1, (x, y, q) => { if (g.getImageData(x, y, 1, 1).data[3]) { g.fillStyle = q; g.fillRect(x, y, 1, 1); } }); });
  for (let m = 0; m < 4; m++) { MASKPAL[m] = s === 4 ? { ...PAL0[m] } : miniPal(s, m); const g = mkHead(s === 4 ? CFACE[m] : MINI[m], m, s === 4), set = (x, y, q) => { if (g[y] && g[y][x]) g[y][x] = u32(q); }, E = EMO[m];
    if (s === 0 && m < 1) { set(14, 11, E.c); set(15, 11, E.c); } if (s === 1) { const S = tonesOf(1, m)[2], M = u32(MASKPAL[m].M); for (let y = 8; y < 21; y++) for (let x = 8; x < 22; x++) if (g[y][x] === M && (m === 0 ? y > 17 : m === 1 ? y < 12 : m === 2 ? x > 13 : x + y > 32)) g[y][x] = u32(S); }
    if (s === 2) for (let y = 11; y < 20; y += 3) for (let x = 9 + (y % 2); x < 21; x += 1) if (g[y][x] === u32(MASKPAL[m].M) && x % 5 > 1) set(x, y, tonesOf(2, m)[2]);
    if (s === 3) for (const [x, y] of [[[11, 11], [12, 12], [12, 13], [13, 16], [14, 17], [13, 18]], [[18, 10], [17, 11], [17, 12], [16, 15], [15, 16], [16, 17], [15, 19]], [[13, 10], [14, 11], [14, 12], [14, 15], [13, 16], [14, 17]], [[19, 11], [18, 12], [19, 15], [18, 16], [19, 17]]][m]) if (inFace(x - 1, y)) set(x - 1, y, E.c);
    if (s < 4) { const sk = [u32(HP.S), u32(HP.s)]; for (let y = 9; y < 22; y++) for (let x = 5; x < 9; x++) if (sk.includes(g[y][x]) && g[y][x + 1] && !sk.includes(g[y][x + 1])) g[y][x] = u32('#8f5a46'); for (let x = 8; x < 16; x++) for (let y = 20; y < 22; y++) if (!g[y][x] && x > 9 && x < 15) g[y][x] = u32('#8f5a46'); } // 面具有厚度：邊緣在耳前與下巴底下壓出影子
    if (s < 4) for (let x = 8; x < 19; x++) for (let y = 9, n = 0; y < 17 && n < 2; y++) if (inFace(x, y) && g[y][x] && ![HP.H, HP.h, HP.i].some(q => u32(q) === g[y][x])) { g[y][x] = dim(g[y][x]); n++; } // 瀏海的影子
    for (let y = 15; y < 21; y++) for (let x = 17; x < 19; x++) if (s < 4 && inFace(x, y) && g[y][x]) g[y][x] = mixc(g[y][x], .84);
    CHEAD[m] = g; }
  if (typeof portC === 'object') for (const k in portC) delete portC[k]; if (typeof LAY === 'object' && LAY[4]) { delete LAY[4]; if (stage === 4) useStage(4); } if (typeof shown === 'number') shown = -1; document.querySelectorAll('[data-mset]').forEach(b => b.classList.toggle('on', +b.dataset.mset === s)); try { localStorage.setItem('pe-mask2', s); } catch (e) {}
}
function maskMenu() { document.querySelectorAll('.msets').forEach(d => { d.innerHTML = MSETS.map((q, i) => `<button data-mset="${i}"><canvas width="140" height="36"></canvas><strong>${q.n}</strong><span>${q.d}</span></button>`).join(''); d.querySelectorAll('canvas').forEach((c, i) => { const g = c.getContext('2d'); for (let m = 0; m < 4; m++) g.drawImage(i === 4 ? NOH0[m] : bigMask(i, m), m * 36, 0); }); d.onclick = e => { const b = e.target.closest('[data-mset]'); if (b) { e.stopPropagation(); useMasks(+b.dataset.mset); } }; }); }
