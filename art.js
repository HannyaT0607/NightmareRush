// art.js：像素骨架角色、面具、武器、台灣街景
const EMO = [
  { n: '喜', c: '#ffc531', d: '#b8560c', l: '#fff4b8' },
  { n: '怒', c: '#f42a34', d: '#780a1e', l: '#ffb48c' },
  { n: '哀', c: '#b583fe', d: '#5c1fb4', l: '#f3eaff' },
  { n: '樂', c: '#3cf0cc', d: '#0a7478', l: '#e0fff6' },
];
const TAU = Math.PI * 2, D2R = Math.PI / 180;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const mkC = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const u32 = h => (h.length === 4 && (h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]), 255 << 24 | parseInt(h.slice(5, 7), 16) << 16 | parseInt(h.slice(3, 5), 16) << 8 | parseInt(h.slice(1, 3), 16)) >>> 0;
const ramp = (...a) => a.map(u32);

/* ───────── 姿勢 ─────────
   [x, 離地y, 前傾, 頭, 近臂上,近臂下, 遠臂上,遠臂下, 近腿上,近腿下, 遠腿上,遠腿下, 全身旋轉]
   角度：0 垂直向下、90 向前、180 向上、負值向後 */
const P = {
  // 站姿跟著面具走：喜＝後仰插口袋；怒＝躬身垂爪、膝蓋彎著；哀＝縮肩低頭、傘靠在肩上；樂＝踮腳張手、輕輕彈
  wk0: [0, 0, -18, 17, -20, -6, 24, -40, 1, -23, 30, 8, 0], wk1: [1, 0, 42, -32, 4, 34, 36, 56, 1, -25, 33, 10, 0], wk2: [0, 0, 14, 18, 26, 122, 8, 18, 1, -16, 20, 4, 0], wk3: [0, 0, -8, 0, -38, -20, 46, 66, 0, -22, 34, 16, 0], // 走、跑的底
  idle0: [0, 0, -12, 13, -16, -5, 27, -37, 2, -19, 25, 5, 0],
  idle1: [1, 0, 44, -34, 6, 40, 40, 62, -22, -46, 58, -8, 0],
  idle2: [0, 0, 15, 20, 26, 122, 8, 22, 3, -9, 12, 2, 0],
  idle3: [0, 0, -7, -5, -46, -30, 56, 78, 4, 0, 26, -48, 0],
  toy0: [0, 0, -10, 5, 58, 166, 27, -37, 2, -19, 25, 5, 0],
  toy1: [1, 0, 52, -8, 14, 52, 52, 86, -22, -46, 58, -8, 0],
  toy2: [0, 0, 6, -16, 26, 122, 34, 70, 3, -9, 12, 2, 0],
  toy3: [0, 4, -12, -8, 150, 176, -60, -96, 6, 2, 40, -70, 0],
  fi_n: [0, 0, 17, 4, -40, 42, -36, 46, -12, -18, 21, -3, 0],
  fi_f: [0, 1, 8, -6, 26, 118, 48, 128, -20, -44, 30, -14, 0],
  fi_b: [0, 0, 8, 4, 26, 170, -20, 8, -20, -21, 24, 10, 0],
  fi_r: [0, 0, -9, 10, 30, 104, -40, 44, -10, -10, 24, -8, 0],
  fi_s: [0, 0, 4, 4, 34, 94, 18, 84, -20, -27, 28, -2, 0],
  rise: [0, 0, 8, -10, -16, -4, 6, 14, -4, -34, 44, -30, 0],
  fall: [0, 0, -4, 14, 62, 104, -58, -88, 12, -22, 28, -16, 0],
  land: [0, 0, 14, 10, -16, 2, 20, 34, 2, -62, 62, -22, 0],
  guard: [-2, 0, -14, 12, -14, -4, 60, 152, -8, -28, 26, 0, 0],
  roll: [0, 0, 60, 30, 60, 110, 50, 120, 100, -30, 110, -20, 0],
  dash: [4, 4, 58, -40, -70, -50, -60, -40, -66, -80, 30, -50, 0],
  mask: [0, 0, -8, -6, 118, 172, -36, -8, -24, -34, 26, 0, 0],
  hurtA: [-3, 0, -24, -22, 40, 70, -40, -10, -24, -40, 30, 4, 0],
  hurtB: [-2, 0, 30, 24, 10, 40, 30, 60, -28, -44, 24, -10, 0],
  air: [0, 0, -30, -20, 100, 130, -60, -40, 40, 10, 60, 10, -48],
  lie: [0, 0, 0, 0, -20, -30, 20, 10, 6, 0, -6, -4, -90],
  getup: [0, 0, 44, 10, 30, 10, -10, 0, -20, -88, 78, -20, 0],
  // 喜
  jabW: [-1, 0, -6, 0, -44, 84, 60, 118, -22, -32, 24, -2, 0],
  jab: [6, 0, 16, -2, 90, 91, 16, 116, -36, -42, 36, 2, 0],
  crossW: [0, 0, 2, 0, 20, 116, -50, 70, -20, -30, 24, 0, 0],
  cross: [9, 0, 24, -6, -20, 96, 90, 90, -46, -50, 42, 0, 0],
  hookW: [2, 0, -14, 4, -84, 0, 60, 120, -20, -44, 34, -10, 0],
  hook: [8, 0, 28, -4, 70, 140, -30, 60, -46, -46, 48, -4, 0],
  kickW: [0, 0, -4, 0, -20, 60, 40, 120, 64, -46, 4, -4, 0],
  kick: [7, 0, -34, 22, -50, -30, 30, 100, 98, 94, 6, -6, 0],
  upkickW: [0, 0, 26, 0, 30, 70, -40, 20, 30, -50, 40, -40, 0],
  upkick: [4, 3, -48, 22, -70, -60, 20, 60, 158, 150, 6, -6, 0],
  upperW: [0, 0, 44, -10, -30, 30, 40, 100, -10, -70, 66, -20, 0],
  upper: [4, 6, -12, -16, 168, 176, -40, 10, -14, -34, 56, -46, 0],
  sweepW: [0, 0, 20, 0, -20, 30, 50, 110, 20, -80, 70, -30, 0],
  sweep: [4, 0, -28, 14, -70, -90, 50, 110, 86, 88, 58, -62, 0],
  knee: [6, 6, 8, -4, -50, 30, 70, 120, 104, 4, -40, -70, 0],
  rushA: [9, 0, 26, -6, 88, 90, -10, 100, -46, -54, 46, 4, 0],
  rushB: [9, 0, 30, -6, -10, 100, 92, 88, -46, -54, 46, 4, 0],
  // 怒
  chg: [-6, 0, -20, 14, -104, -140, 66, 110, -34, -46, 42, 0, 0],
  chgUp: [-4, 0, -22, -6, 196, 214, 70, 120, -36, -46, 40, 0, 0],
  smashF: [12, 0, 34, -14, 92, 92, -60, -40, -56, -58, 58, 0, 0],
  backW: [0, 0, 32, 0, 70, 20, 20, 70, -36, -40, 40, 0, 0],
  back: [4, 0, -14, 6, 100, 96, -70, -90, -40, -46, 40, 4, 0],
  over: [12, 0, 60, -24, 52, 34, -60, -50, -50, -72, 70, -14, 0],
  rage: [2, 5, -16, -20, 172, 180, -50, -20, -20, -30, 50, -40, 0],
  tackle: [8, 0, 50, -34, 66, 150, -70, -40, -60, -74, 62, -24, 0],
  stompW: [0, 2, -14, 0, 130, 170, 120, 160, 96, 0, -4, -4, 0],
  stomp: [4, 0, 38, -10, 40, 30, 36, 26, 40, -10, -40, -76, 0],
  airH: [0, 0, -30, -4, 200, 220, 190, 214, -20, -80, 20, -70, 0],
  airS: [4, 0, 54, -20, 40, 20, 30, 10, -40, -70, -10, -70, 0],
  // 哀
  aim: [-1, 0, -4, 4, 88, 90, 64, 92, -24, -32, 24, 0, 0],
  aimK: [-6, 0, -16, 6, 96, 102, 74, 100, -30, -34, 32, 6, 0],
  aimUp: [0, 0, -10, -18, 170, 176, -30, -10, -18, -22, 18, 0, 0],
  plant: [3, 0, 36, -4, 44, 10, -40, -20, -20, -70, 66, -20, 0],
  thrW: [-6, 0, -10, 6, -60, 80, 60, 100, -20, -40, 34, 0, 0],
  thr: [12, 0, 38, -20, 90, 90, -70, -60, -58, -60, 60, 0, 0],
  airD: [0, 0, 20, 10, 58, 56, -60, -90, -30, -70, 10, -50, 0],
  floatP: [0, 0, -4, -10, 168, 178, -50, -30, -14, -30, 14, -14, 0],
  hookP: [-8, 0, -26, 8, 40, 130, 40, 120, -30, -40, 44, 10, 0],
  // 樂
  fan1W: [0, 2, -10, 0, -80, -110, 80, 130, -10, -30, 30, -20, 0],
  fan1: [6, 2, 18, -8, 100, 104, -80, -100, -40, -60, 20, 0, 0],
  fan2: [6, 3, 20, 0, -80, -96, 100, 98, 60, 10, -20, -50, 0],
  spin: [2, 5, 0, 0, 92, 92, -92, -92, 4, -30, 30, -60, 0],
  axeW: [0, 4, -40, 20, -80, -100, 60, 90, 160, 164, -10, -30, 0],
  axe: [4, 0, 26, -10, -90, -100, 50, 40, 50, 48, -40, -80, 0],
  dive: [6, 0, -36, 26, -80, -110, -50, -90, 52, 50, 80, -40, 0],
  split: [2, 0, 4, -6, 110, 110, -110, -110, 92, 92, -88, -92, 0],
  flip: [0, 0, 20, 20, 60, 120, 50, 110, 80, -40, 90, -30, 0],
  // 指令投、搓招
  reach: [8, 0, 24, -6, 92, 92, 84, 90, -40, -46, 44, 0, 0],
  clinch: [2, 0, 10, 6, 70, 112, 58, 108, -24, -34, 30, 0, 0],
  cknee: [5, 2, -14, 8, 60, 120, 50, 118, 112, 0, -6, -10, 0],
  liftP: [-2, 0, -12, -10, 138, 150, 20, 70, -32, -40, 36, 2, 0],
  slamB: [-3, 0, -36, 4, -96, -84, 44, 96, -40, -52, 46, 0, 0],
  roar: [0, 0, -24, -18, -66, -112, 72, 118, -38, -46, 42, 0, 0],
  counter: [-4, 0, -12, 10, 26, 150, 96, 168, -30, -42, 30, 0, 0],
  beamP: [-5, 0, 8, 2, 89, 90, 66, 92, -46, -52, 48, 0, 0],
  hug: [0, 0, 12, 0, 82, 124, 78, 120, -12, -44, 14, -44, 0],
  kickA: [0, 0, -16, 16, -80, -112, 80, 112, 24, 12, 78, -30, 0],
  kickB: [0, 0, -16, 16, 80, 112, -80, -112, 78, -30, 24, 12, 0],
};
const walkPose = (base, ph, amp, lean, armAmp) => {
  const o = base.slice(), s = Math.sin(ph), c = Math.cos(ph);
  o[1] = Math.abs(c) * (amp > 34 ? 3 : 1); o[2] += lean;
  o[8] = s * amp; o[9] = o[8] - 8 - Math.max(0, c) * amp * 1.5;
  o[10] = -s * amp; o[11] = o[10] - 8 - Math.max(0, -c) * amp * 1.5;
  o[4] -= s * armAmp; o[5] -= s * armAmp; o[6] += s * armAmp; o[7] += s * armAmp;
  return o;
};

/* ───────── 頭部與面具點陣 ───────── */
// 頭部分四層，由下往上：後髮 → 皮膚（耳、下頷、頸）→ 側臉面具 → 瀏海與鬢角
const HAIRB = [
  '....HH.HH.....', '..HHhhHhhHH...', '.HhhiihhhhhH..', 'HhhiihhhihhhH.', 'HhhhhhhhhihhH.', 'HhhhhhhhHhhHh.', '.HhhhhhhH.....',
  '.Hhhhhhh......', '.HhhhhH.......', '..HhhhH.......', '..HHhH........', '...HH.........'];
const SKIN = [[8, 5, 'SSs'], [9, 5, 'sSSs'], [10, 5, 'HsSSs'], [11, 5, 'sSSSs'], [12, 4, 'ssSSs']];
const HAIRF = [[4, 7, 'hihhhH'], [5, 6, 'hhhH.hH'], [6, 6, 'hhH'], [7, 6, 'hH'], [8, 7, 'H']];
const MASKH = [ // 側臉能面，左緣貼著鬢角、右緣是鼻樑側影：翁、般若、泥眼、小面。從第 5 列、第 8 欄起
  ['mMMMM.', 'mMWWM.', 'mMKKM.', 'mMMMMM', 'mMMMM.', 'mMKKK.', 'mWWWW.', '.WWW..', '..W...'],
  ['mMMMM.', 'mKMMM.', 'mMKCK.', 'mMMMMM', 'mMMMM.', 'mKKKKK', 'mKWKWK', '.mMMM.'],
  ['mMMMM.', 'mMMMM.', 'mMMKK.', 'mMKCMM', 'mMMCM.', 'mMMRR.', '.mMMM.', '..mM..'],
  ['mMMMM.', 'mMmmM.', 'mMKKM.', 'mMMMMM', 'mMCMM.', 'mMRRR.', '.mMMM.', '..mM..']];
const MASKPAL = [
  { M: '#f0d596', m: '#a8823e', K: '#2e1c0c', W: '#fffdf0', C: '#fffdf0', R: '#a03a28' },
  { M: '#cf5a40', m: '#7c2018', K: '#1e0807', W: '#f4d98a', C: '#ffd54a', R: '#7a1410' },
  { M: '#e8e0f3', m: '#a18dbe', K: '#291b3e', W: '#ffffff', C: '#a96dff', R: '#8c3a44' },
  { M: '#e9ecd2', m: '#9aa67c', K: '#1d2418', W: '#ffffff', C: '#dba088', R: '#b03a34' }];
/* 介面用的大面具，32×36，左右對稱雕刻、右側打暗 */
const NOH = [0, 1, 2, 3].map(m => {
  const c = mkC(32, 36), g = c.getContext('2d'), P0 = MASKPAL[m], C = 15.5, px1 = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); }, two = (dx, y, w, h, l, r = l) => { px1(Math.floor(C - dx - w + 1), y, w, h, l); px1(Math.ceil(C + dx), y, w, h, r); };
  const pal = [['#fbeabb', '#f0d596', '#d2ac62', '#a8823e', '#6e5024'], ['#ee8a63', '#cf5a40', '#a83a2a', '#7c2018', '#4a100c'], ['#fbf9ff', '#e8e0f3', '#c8bbdb', '#a18dbe', '#715895'], ['#fbfbec', '#e9ecd2', '#c6cda6', '#9aa67c', '#5f6e48']][m], [L, M, S1, S2, S3] = pal;
  const half = y => { const u = (y - 3) / 28; return m === 1 ? 12.5 * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u - .42) / .62, 2.6))) : (m === 3 ? 12 : m === 2 ? 11 : 12) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(u - .4) / .62, m === 3 ? 2.4 : 2.1))); };
  for (let y = 3; y < 33; y++) { const w = half(y); if (w < 1) continue; for (let x = Math.ceil(C - w); x <= Math.floor(C + w); x++) { const u = (x - C) / w; px1(x, y, 1, 1, u > .82 ? S2 : u > .5 ? S1 : u < -.86 ? S1 : u < -.1 && u > -.6 && y < 13 ? L : M); } }
  px1(15, 14, 1, 7, L); px1(17, 13, 1, 8, S1); two(1, 20, 2, 1, S2); two(1.5, 21, 1, 1, S3); // 鼻樑
  const INK = P0.K, arc = (y0, a, r, n, col, s = 1) => { for (let i = 0; i <= n; i++) { const u = i / n, y = Math.round(y0 + a * s * Math.sin(u * Math.PI)); two(r + i, y, 1, 1, col); } };
  if (m === 0) { // 翁：絨球眉、彎月眼、切顎、長鬚
    for (const y of [6, 8, 10]) for (let i = 0; i < 9; i++) two(i, y + Math.round(Math.sin(i * .5) * .8), 1, 1, y === 8 ? S2 : S1);
    two(4, 9, 5, 3, '#fffdf0', '#e4dcc4'); two(5, 8, 3, 1, '#fffdf0'); two(5, 12, 3, 1, '#cfc4a4');
    arc(16, 2, 3, 6, INK, -1); arc(17, 2, 3, 6, S3, -1); two(9, 17, 2, 1, S2); two(10, 19, 1, 3, S2); arc(20, 2, 5, 4, S2); two(5, 23, 1, 3, S2);
    px1(9, 24, 14, 1, INK); px1(10, 25, 12, 2, '#5a1c14'); px1(11, 25, 4, 1, '#fffdf0'); px1(18, 25, 3, 1, '#fffdf0'); two(6, 23, 2, 1, INK); two(7, 26, 2, 1, S3); // 笑口與切顎線
    for (let i = -3; i <= 3; i++) for (let k = 0; k < 7 - Math.abs(i); k++) px1(15 + i, 29 + k, 1, 1, (i + k) % 3 ? '#fffdf0' : '#d8cfb4'); two(3, 28, 4, 1, '#fffdf0', '#d8cfb4');
  } else if (m === 1) { // 般若：雙角、金眼、裂口獠牙
    for (let i = 0; i < 9; i++) { const w = Math.max(1, 4 - i * .42); two(6 + i * .5, Math.max(0, Math.round(6 - i * .8)), w, 1, i > 5 ? '#fff0c0' : '#e6c070', i > 5 ? '#e6c070' : '#a87c38'); }
    for (let i = 0; i < 8; i++) two(i, 4 + (i % 3 ? 0 : 1), 1, i % 2 ? 3 : 2, INK); two(10, 8, 2, 9, INK); two(12, 12, 1, 7, INK);
    for (let i = 0; i < 9; i++) { two(1 + i, 12 - Math.round(i * .45), 1, 2, S3); two(1 + i, 11 - Math.round(i * .45), 1, 1, L, M); } px1(14, 9, 1, 4, S3); px1(17, 9, 1, 4, S3);
    two(3, 14, 6, 4, INK); two(4, 14, 4, 3, '#ffd54a', '#e0aa30'); two(5, 15, 2, 2, INK); two(2, 19, 3, 2, S2); two(3, 21, 7, 1, S3); arc(20, 1, 6, 4, L, -1);
    for (let y = 23; y < 30; y++) { const w = [10, 10, 9, 9, 8, 7, 5][y - 23]; px1(16 - w, y, w * 2, 1, y === 23 || y === 29 ? '#3a0a08' : '#7a1410'); } for (let i = 0; i < 6; i++) { two(i, 24, 1, i % 2 ? 2 : 1, '#f4d98a', '#d8b464'); two(i, 28, 1, 1, i % 2 ? '#c89c4c' : '#7a1410'); } two(6, 24, 2, 4, '#fff0c0', '#e6c070'); two(4, 25, 1, 1, '#f4d98a'); two(5, 26, 2, 3, '#fff0c0', '#e6c070'); two(9, 21, 2, 3, S3);
  } else { // 女面共同：中分黑髮、高位淡眉
    for (let y = 2; y < 11; y++) { const w = Math.max(half(Math.max(3, y)), 6), k = Math.max(0, y - 4) * 1.55; for (let x = Math.ceil(C - w); x <= Math.floor(C + w); x++) if (Math.abs(x - C) > k) px1(x, y, 1, 1, Math.abs(x - C) % 3 < 1 ? '#39415a' : INK); }
    for (let y = 10; y < 25; y++) { const w = half(y); two(w - 1.2, y, 1 + (y < 18 ? 1 : 0), 1, INK); } px1(15, 2, 2, 3, S1);
    if (m === 2) { // 泥眼：垂目、凹頰、淚痕
      two(4, 10, 4, 1, S2); two(5, 9, 3, 1, S1); for (let i = 0; i < 7; i++) { const y = 15 + Math.round(i * .42); two(2 + i, y, 1, 1, INK); two(2 + i, y - 1, 1, 1, S2); if (i > 0 && i < 6) two(2 + i, y + 1, 1, 1, i === 3 ? INK : '#c8a860'); } two(3, 18, 5, 1, S1);
      two(7, 20, 2, 6, S1, S2); two(6, 22, 1, 4, S1, S2); two(4, 18, 1, 2, '#c9abf4'); two(4, 21, 1, 1, '#c9abf4'); px1(13, 25, 6, 1, '#4a1c26'); px1(13, 26, 6, 1, '#a04c54'); px1(12, 26, 1, 1, INK); px1(19, 26, 1, 1, INK); px1(14, 28, 4, 1, S1);
    } else { // 小面：細目含笑、豐頰、朱唇黑齒
      two(4, 9, 4, 2, '#8d9678'); two(5, 9, 2, 1, '#5f6e48'); for (let i = 0; i < 7; i++) { const y = 15 - Math.round(Math.sin(i / 6 * Math.PI) * 1.2); two(2 + i, y, 1, 1, INK); if (i > 1 && i < 5) two(2 + i, y + 1, 1, 1, INK); } two(9, 14, 1, 1, INK); two(3, 17, 5, 1, S1);
      two(6, 20, 3, 2, '#e6b39c', '#cf9a84'); two(7, 19, 2, 1, '#eec4ae', '#d8a892'); px1(12, 24, 8, 1, '#b03a34'); px1(13, 25, 6, 1, INK); px1(13, 26, 6, 1, '#c9524a'); px1(14, 27, 4, 1, '#8c2824'); two(4, 23, 1, 1, '#8c2824'); px1(14, 29, 4, 1, S1); two(11, 11, 2, 3, '#3cf0cc', '#1a8f8a');
    }
  }
  return c;
});
const HP = { H: '#0c0d18', h: '#24263c', i: '#565c86', S: '#f2c49c', s: '#bd8264' };
const HGW = 17, HGH = 20;
const HEADS = MASKH.map((mk, m) => {
  const g = Array.from({ length: HGH }, () => Array(HGW).fill(0)), T0 = 6;
  const put = (y, x, s, pal) => [...s].forEach((ch, k) => { if (ch !== '.') g[y + T0][x + k] = u32(pal[ch]); });
  HAIRB.forEach((r, y) => put(y, 0, r, HP)); SKIN.forEach(([y, x, s]) => put(y, x, s, HP)); mk.forEach((r, y) => put(y + 5, 8, r, MASKPAL[m]));
  g[7 + T0][5] = u32(EMO[m].d); g[7 + T0][4] = u32(EMO[m].c); // 綁繩繞到腦後，被頭髮蓋住大半
  HAIRF.forEach(([y, x, s]) => put(y, x, s, HP));
  if (m === 1) [[4, 10, 0], [4, 11, 0], [3, 11, 1], [2, 12, 1], [1, 12, 2], [4, 13, 0], [3, 14, 1]].forEach(([y, x, k]) => { g[y + T0][x] = u32(['#a87c38', '#e6c070', '#fff0c0'][k]); }); // 般若角從瀏海間穿出來，遠側那支只露一截
  return g;
});

// 敵人頭型剪影：K 暗 D 中 L 亮 E 眼 R 紅
const FHEAD = {
  n: ['...KKKK....', '..KDDDDK...', '.KDLLDDDK..', '.KLLDDDKKK.', 'KDLDDKKKKK.', 'KDLDKKKKKK.', 'KDDDKEKKEE.', 'KDDDKKEKKK.', 'KDDDDKKKKK.', '.KDDDDKKK..', '.KKDDDDDK..', '..KKKKK....'],
  f: ['....KKKK...', '..KKDDKKK..', '.KDDKKKKKK.', '.KDKKKKKKK.', 'RRRRRRRRRR.', '.RRRRRRRRR.', '.KDKEKKKEE.', '.KDKKEKKKK.', '..KDKKKKK..', '...KDKKKK..', '....KKKK...'],
  s: ['...DDDDD...', '..DLLDDDD..', '.DLLDDDDDD.', '.DLDDDDDDDK', '.KKKKDDDDDDD', '.KDKKKKKKK.', '.KDKEKKKEE.', '.KDKKEKKKK.', '..KDKKKKK..', '...KDDKKK..', '....KKKK...'],
  r: ['...DDDDDD..', '..DLLLDDDD.', '.DLLDDDDDDD', '.DLDDDDDDDD', '.DDDDDDDDDD', '.DDKKKKKKKK', '.DDKEKKKEEK', '.DDKKEKKKKK', '.KDDKKKKKK.', '..KDDKKKK..', '....KKKK...'],
  b: ['..DKDKDKD..', '..DDDDDDK..', '..KDDKKKKK.', '.KDDKKKKKK.', '.KDKEKKKEE.', '.KDKKEEKKK.', '.KDDKKKKKKK', '.KDDDKKKKK.', '.KDDDDKKKK.', '..KDDDDDK..', '...KKKKK...'] };
Object.assign(FHEAD, {
  u: ['...WWWWW...', '..WWWWWWW..', '..WWWWWWWW.', '.VVVVVVVVVV', '.KDKKKKKKK.', '.KDKEKKKEE.', '.KDKKEKKKK.', '.KDDKKKKK..', '..KDDKKK...', '...KKKK....'],
  m: ['...YYYYYY..', '..YOYYYYYY.', '.YOYYYYYYYY', '.YYYYYYYYYY', '.YYGGGGGGGG', '.YYGGEGGGEE', '.YYGGGGGGGG', '.YYYYYYYYY.', '..YYYYYYY..', '...KKKK....'],
  k: ['..K.KK.K...', '.KKDKDKDK..', '.KDDDKDKKK.', '.KDKKKKKKK.', 'ZZZZZZZZZZ.', '.KDKKKKKKK.', '.KDKEKKKEE.', '.KDKKEKKKK.', '..KDKKKKK..', '...KDKKK...', '....KKK....'],
  c: ['...KKKKK...', '..KDDDKKK..', '.KDLDKKKKK.', '.KDDKKKKKKK', '.KDKKKKKKKK', '.KKKKKKKKKK', '.KDKEKKKEE.', '.KDKKEKKKK.', '..KDKKKKK..', '...KKKKK...'],
  j: ['....KKKK...', '..KKDDKKK..', '.KDDKKKKKK.', '.KDKKKKKKK.', '.ZZZZZZZZZ.', '.KDKKKKKKK.', '.KDKEKKKEE.', '.KDKKEKKKK.', '..KDKKKKK..', '...KDKKKK..', '....KKKK...'],
  d: ['...BBBBB...', '..BABBBBBB.', '.BABBBBBBB.', '.BBBBZZBBBB', '.KKKKKBBBBBB', '.KDKKKKKKK.', '.KDKEKKKEE.', '.KDKKEKKKK.', '..KDKKKKK..', '...KKKK....'],
  H: ['...KDDDK...', '..DLLDDDD..', '.DLLDDDDDD.', '.KDDDDDDDD.', '.KKDKKKDKK.', '.KKDDDDDDD.', '.KDDEDDDEE.', '.KDDDEDDDD.', '.KDDKKKKKD.', '.KDDDDDDDD.', '..KDDDDDK..', '...KKKKK...'],
  W: ['....PPPPPP.....', '..PPQPPQPPPP...', '.PQPPPPPQPPPP..', '.PPPQPPPPPPQP..', 'PPQPPPKKKKPPP..', 'PPPPPKKKKKKPP..', 'PQPPDKEKKKEEP..', '.PPPKDKKEKKKP..', '.PQPKDKKKKKK...', '..PPPKDKKKK....', '...PP.KDKKK....'],
  T: ['...SSSSSS..', '..SXXSSSSS.', '.SXXSSSSSSS', '.SSSKKKKKKS', '.SSKKKKKKK.', '.SKKGGGKGGG', '.KKKGEGKGEG', '.KDKGGGKGGG', '.KDKKKKKKK.', '..KDKKKKK..', '...KDKKK...', '....KKK....'],
});
const HC = { R: 0xff3c44a8, W: u32('#8a8672'), V: u32('#5c5946'), Y: u32('#8f4038'), O: u32('#c47a6a'), G: u32('#24313c'), Z: u32('#c9cec8'), B: u32('#33495f'), A: u32('#5f7f9c'), P: u32('#4c3342'), Q: u32('#7a5668'), S: u32('#59636a'), X: u32('#8b979e') };
const HOF = { W: 2 }; // 頭髮特別寬的，往後挪
const TOR = { u: ramp('#3a3826', '#5f5c42', '#857f5e', '#aaa47e'), m: ramp('#3a1f1a', '#5a2e26', '#7d4034', '#a15a48'), k: ramp('#14202c', '#22384c', '#345572', '#53799a'), c: ramp('#343a3e', '#596267', '#7e888c', '#a3adb0'), d: ramp('#343a3e', '#596267', '#7e888c', '#a3adb0'), j: ramp('#4a4e4c', '#7f8580', '#aeb3ae', '#d6d9d3'), H: ramp('#4a4e4c', '#7d827d', '#a5aaa4', '#c9cdc6'), W: ramp('#3a1c26', '#5e2f3e', '#874a5c', '#b0707f'), T: ramp('#3c4652', '#66727f', '#929eaa', '#bcc6cf') };
const LEG = { j: [TOR.j, ramp('#3a3e3c', '#666b67', '#8f948f', '#b0b5b0')] }, BARE = { H: 1, k: 1, W: 1 }; // BARE：短袖或背心，手臂維持影子色
// 體型：肩寬、手臂、腿、褲管
const FBODY = { n: [1.12, 1.12, 1.1, 1.15], f: [.94, .88, .92, .8], s: [1.08, 1.05, 1.05, 1.05], r: [1, .96, 1, 1.25], b: [1.42, 1.42, 1.2, 1.1], u: [1, .95, 1, 1.05], m: [1.18, 1.15, 1.08, 1.05], k: [1, 1, .98, 1.2], c: [.95, .9, .95, 1.05], j: [1.22, 1.2, 1.12, 1.35], d: [1, .95, .98, 1], H: [1.34, 1.25, 1.12, 1.25], W: [1.08, 1.02, .92, .85], T: [1.05, .92, 1, 1.02] };

/* ───────── 像素骨架描繪 ───────── */
const BW = 220, BH = 176, OX = 110, OY = 134;
const rigC = mkC(BW, BH), rigX = rigC.getContext('2d', { willReadFrequently: true });
const img = rigX.createImageData(BW, BH), px = new Uint32Array(img.data.buffer);
let bx0, by0, bx1, by1;
function cap(x0, y0, r0, x1, y1, r1, rp, sep = true) {
  const mr = Math.max(r0, r1) + 1.2;
  const ax = Math.max(1, Math.floor(Math.min(x0, x1) - mr)), bx = Math.min(BW - 2, Math.ceil(Math.max(x0, x1) + mr));
  const ay = Math.max(1, Math.floor(Math.min(y0, y1) - mr)), by = Math.min(BH - 2, Math.ceil(Math.max(y0, y1) + mr));
  if (ax < bx0) bx0 = ax; if (bx > bx1) bx1 = bx; if (ay < by0) by0 = ay; if (by > by1) by1 = by;
  const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1e-6;
  for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) {
    const t = clamp(((x - x0) * dx + (y - y0) * dy) / L2, 0, 1);
    const ex = x - x0 - dx * t, ey = y - y0 - dy * t, d = Math.sqrt(ex * ex + ey * ey), r = r0 + (r1 - r0) * t;
    if (d <= r) {
      const s = (ex * -.45 + ey * -.75) / r + (d < r * .35 ? .12 : 0);
      px[y * BW + x] = rp[s > .42 ? 3 : s > -.18 ? 2 : s > -.62 ? 1 : 0];
    } else if (sep && d <= r + .9 && px[y * BW + x]) px[y * BW + x] = rp[0];
  }
}
function dot(x, y, c) { x = Math.round(x); y = Math.round(y); if (x > 0 && y > 0 && x < BW - 1 && y < BH - 1) { px[y * BW + x] = c; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; } }
function lineP(x0, y0, x1, y1, c, w = 1) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)) || 1; for (let i = 0; i <= n; i++) for (let k = 0; k < w; k++) dot(lerp(x0, x1, i / n), lerp(y0, y1, i / n) + k, c); }

const R = {
  coat: ramp('#161d36', '#37446c', '#586898', '#a6b8de'),
  coatB: ramp('#0e1324', '#1d2541', '#2f3a5c', '#4a5882'),
  shirt: ramp('#6f7a94', '#b3bdd1', '#e7ebf4', '#ffffff'), shirtB: ramp('#3c4459', '#77829c', '#98a4bc', '#b9c3d6'),
  skinB: ramp('#5c382f', '#97654e', '#c08f70', '#d9aa8a'),
  pant: ramp('#0c0f15', '#1b212b', '#2d3542', '#4b5566'),
  pantB: ramp('#090b10', '#12161d', '#1c222c', '#2d3542'),
  skin: ramp('#7c4a3e', '#c58966', '#f2c49c', '#ffe2c2'),
  solB: ramp('#4a5168', '#8f97ad', '#aab2c6', '#c7cede'),
  sole: ramp('#7c84a0', '#c7cede', '#ffffff', '#ffffff'),
  shadow: ramp('#07090b', '#151a1f', '#252d33', '#55626a'),
  shadowB: ramp('#06080a', '#0d1013', '#14181c', '#22292e'),
  white: ramp('#ffffff', '#ffffff', '#ffffff', '#ffffff'),
  steel: ramp('#2a3050', '#66739c', '#b6c3e2', '#ffffff'),
};
const OGRE = ramp('#4c0a18', '#a01a2a', '#e63a2c', '#ff9058');
const ER = EMO.map(e => ramp(e.d, e.d, e.c, e.l));
const OUT = EMO.map(e => u32(e.d)), OUTD = u32('#0a0b16');

// 塊面：肢段用硬邊兩面分色，不再是一節一節的圓球
const ringBuf = new Uint8Array(BW * BH);
function segs(list, rp, ring = true) { // list: [[x0,y0,r0,x1,y1,r1],...] 同一條肢體一起畫，關節不留線
  let ax = BW, ay = BH, bx = 0, by = 0; const pts = [];
  for (const [x0, y0, r0, x1, y1, r1] of list) {
    const m = Math.max(r0, r1) + 1.2, xa = Math.max(1, Math.floor(Math.min(x0, x1) - m)), xb = Math.min(BW - 2, Math.ceil(Math.max(x0, x1) + m)), ya = Math.max(1, Math.floor(Math.min(y0, y1) - m)), yb = Math.min(BH - 2, Math.ceil(Math.max(y0, y1) + m));
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1e-3, nx = -dy / L, ny = dx / L, sd = nx * -.35 + ny * -.8 >= 0 ? 1 : -1;
    for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const t = clamp(((x - x0) * dx + (y - y0) * dy) / (L * L), 0, 1), ex = x - x0 - dx * t, ey = y - y0 - dy * t, d = Math.sqrt(ex * ex + ey * ey), r = r0 + (r1 - r0) * t; if (d <= r) pts.push(y * BW + x, ((ex * nx + ey * ny) * sd) / r); else if (ring && d <= r + .9 && px[y * BW + x]) pts.push(-(y * BW + x), 0); }
    ax = Math.min(ax, xa); ay = Math.min(ay, ya); bx = Math.max(bx, xb); by = Math.max(by, yb);
  }
  for (let i = 0; i < pts.length; i += 2) if (pts[i] < 0) px[-pts[i]] = rp[0];
  for (let i = 0; i < pts.length; i += 2) if (pts[i] > 0) { const v = pts[i + 1]; px[pts[i]] = rp[v > .5 ? 3 : v > -.25 ? 2 : 1]; }
  if (ax < bx0) bx0 = ax; if (bx > bx1) bx1 = bx; if (ay < by0) by0 = ay; if (by > by1) by1 = by;
}
function poly(v, tone) { // 多邊形填色；tone 可為顏色或 (x,y)=>顏色
  let ya = BH, yb = 0; for (const q of v) { ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]); }
  for (let y = Math.max(1, Math.round(ya)); y <= Math.min(BH - 2, Math.round(yb)); y++) { const X = []; for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; if ((a[1] <= y) !== (b[1] <= y)) X.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.round(X[i]); x <= Math.round(X[i + 1]); x++) { const c = typeof tone === 'function' ? tone((x - X[i]) / (X[i + 1] - X[i] || 1), y) : tone; dot(x, y, c); } }
}
/* ═ Q 版：約兩頭身。判定沿用原本的世界座標，畫面高度乘上 YS ═ */
const YS = .66, SY = q => q.z - q.y * YS;
const CW = 24, CH = 25, CFACE = [ // 3/4 側的大頭面具：翁、般若、泥眼、小面
  ['..MMMMMMMMMM..', '.mMMMMMMMMMMM.', 'mMMWWWMMMWWWMM', 'mMWWWWMMMWWWMM', 'mMMMMMMMMMMMMM', 'mMMKKKMMMKKKMM', 'mMKMMMKMKMMMKM', 'mMMMMMMMmMMMMM', 'mMCMMMMMmmMMCM', '.mMKKKKKKKKKM.', '..mMRWWWWRKM..', '...mMRRRRMM...', '....mWWWWW....', '.....WWWW.....', '......WW......'],
  ['..MMMMMMMMMM..', '.mMMMMMMMMMMM.', 'mKKMMMMMMMMKKM', 'mMKKKMMMMKKKMM', 'mMMKKKMMKKKMMM', 'mMKCCKMMKCCKMM', 'mMMCCKMMKCCMMM', 'mMMMMMMmMMMMMM', 'mMMMMMmmmMMMMM', 'mKKKKKKKKKKKKM', '.KWKWWKWWKWWK.', '.mKRRRRRRRRKM.', '..mKWKRRKWKM..', '....mMMMMM....'],
  ['..MMMMMMMMMM..', '.mMMMMMMMMMMM.', 'mMMMmmMMmmMMMM', 'mMmmMMMMMMmmMM', 'mMMMMMMMMMMMMM', 'mMMMKKMMMKKMMM', 'mMKKKMMMMMKKKM', 'mMMCMMMmMMMCMM', 'mMMCMMMmMMMCMM', '.mMCMMMMMMMCM.', '..mCMMRRRMMM..', '...mMRMMMRM...', '.....mMMMM....'],
  ['..MMMMMMMMMM..', '.mMMMMMMMMMMM.', 'mMMmmmMMMmmmMM', 'mMMMMMMMMMMMMM', 'mMMMMMMMMMMMMM', 'mMMKKKMMMKKKMM', 'mMKKKKMMMKKKKM', 'mMMMMMMmMMMMMM', 'mCCMMMMmMMMCCM', '.mCMRMMMMMRMM.', '..mMMRRRRRMM..', '...mMMRRRMM...', '.....mMMM.....'],
  ['.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMM.', 'MMXXXMMXXM.', 'MMMMMMMMMMM', 'MMMMMMMLmMM', 'mMMMMMMMMM.', '.mMMMMKKMM.', '..mmMMMMM..', '....mMMM...'],
  ['.MMMMMMMMM.', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMMM', 'MMMMMMMMMM.', 'MMXXXMMXXM.', 'MMMMMMMMMMM', 'MMMTMMMRRMM', 'mMMTMMMMKM.', '.mMMMMKKMM.', '..mmMMMMM..', '....mMMM...']];
const BAREP = { M: '#f2c49c', m: '#c58966', L: '#ffe2c0', D: '#ad7663', X: '#7c4c4a', K: '#5e3632', R: '#dc8070', T: '#d4ecf4', b: '#5c4238', W: '#ffffff' };
/* 半側面的頭：後腦在左、臉在右。FC 是臉的外形（每列左右界）：額頭→眼窩內收→顴骨→斜下到下巴；中線在第 14 欄 */
const FC = { 8: [9, 17], 9: [8, 18], 10: [8, 18], 11: [8, 18], 12: [8, 18], 13: [8, 17], 14: [8, 17], 15: [8, 18], 16: [8, 18], 17: [8, 17], 18: [9, 17], 19: [10, 16], 20: [12, 15] }, inFace = (x, y) => FC[y] && x >= FC[y][0] && x <= FC[y][1];
const faceRow = r => r.length > 11 ? [0, 1, 2, 3, 4, 5, 6, 8, 9, 11, 12].map(k => r[k]).join('') : r, skull = (x, y, f = 1, t = 1) => { const u = (x - 10.2) / (8.9 * f), v = (y - 11) / (9.2 * t); return u * u + v * v < 1; };
function headBase(set, S, s) { // 脖子在下顎線後面，耳朵在臉和後腦的交界
  for (let y = 18; y < 23; y++) for (let x = 8; x < 13; x++) set(x, y, s); for (let y = 13; y < 18; y++) for (let x = 6; x < 9; x++) set(x, y, S); set(6, 17, s); set(7, 17, s); set(6, 14, s); set(7, 15, s); set(6, 15, s);
}
/* 臉上的光：光從左上來，瀏海的影子蓋住眼睛，影子邊緣往臉前方斜下去；顴骨、鼻尖和下巴受光 */
function faceLight(g, P) {
  const M = u32(P.M), D = u32(P.D), X = u32(P.X), m = u32(P.m); for (let y = 8; y < 21; y++) for (let x = 5; x < 19; x++) { if (!g[y] || g[y][x] !== M) continue; if (y < 12) g[y][x] = m; else if (y <= 14 + (x > 12 ? 1 : 0) && x > 7) g[y][x] = D; else if (x > 16 && y > 15 || y > 18 && x > 13) g[y][x] = m; }
}
const mkHead = (mk, m, horn = true) => {
  const g = Array.from({ length: CH }, () => Array(CW).fill(0)), E = EMO[m] || { c: HP.h, d: HP.H }, set = (x, y, c) => { if (x >= 0 && y >= 0 && x < CW && y < CH) g[y][x] = u32(c); };
  const hair = skull, tone = (x, y) => { const u = (x - 8) / 11, v = (y - 9) / 10, q = u * .55 + v; return q < -.42 && q > -.68 && (x + (y >> 1)) % 5 !== 0 ? HP.i : q > .5 || x < 3 ? HP.H : HP.h; };
  for (let y = 1; y < 20; y++) for (let x = 0; x < 22; x++) if (hair(x, y) && !(x > 7 && y > 17)) set(x, y, tone(x, y));
  for (const [x, y] of [[1, 7], [2, 17], [3, 19], [6, 2], [7, 1], [11, 1], [12, 1], [15, 2], [2, 6]]) set(x, y, HP.H); // 翹起的髮尾
  headBase(set, HP.S, HP.s);
  mk.forEach((r, y) => [...faceRow(r)].forEach((ch, x) => { if (ch !== '.' && inFace(x + 8, y + 8)) set(x + 8, y + 8, (MASKPAL[m] || BAREP)[ch]); }));
  (m > 3 ? [15, 13, 12, 12, 13, 13, 12, 12, 13, 13, 12, 12, 13] : [15, 13, 11, 10, 11, 12, 10, 9, 10, 11, 10, 9, 11]).forEach((b, k) => { const x = k + 7; for (let y = 5; y < b; y++) if (hair(x, y) || y < 11 && x < 18 && y > 5) set(x, y, y === b - 1 ? HP.H : tone(x, y)); }); // 瀏海與鬢角壓在面具上
  if (m > 3) { faceLight(g, BAREP); return g; }
  for (let x = 3; x < 7; x++) if (x !== 5) set(x, 13, E.d); set(1, 13, E.c); set(2, 13, E.c); set(1, 14, E.d); set(1, 15, E.c); // 綁繩
  if (m === 1 && horn) for (const [x, y, k] of [[11, 7, 0], [12, 7, 0], [11, 6, 1], [12, 6, 1], [12, 5, 1], [13, 5, 0], [13, 4, 1], [13, 3, 2], [14, 2, 2], [18, 7, 0], [19, 7, 0], [19, 6, 1], [20, 5, 1], [20, 4, 1], [21, 3, 2], [21, 2, 2]]) set(x, y, ['#a87c38', '#e6c070', '#fff0c0'][k]);
  return g;
};
const CHEAD = CFACE.map((mk, m) => mkHead(mk, m));
/* 敵人頭型放大一倍並修圓角（scale2x） */
const X2 = {}; function big2(k) { if (X2[k]) return X2[k]; const g = FHEAD[k], at = (x, y) => (g[y] && g[y][x]) || '.', w = Math.max(...g.map(r => r.length)), o = []; for (let y = 0; y < g.length; y++) { const a = [], b = []; for (let x = 0; x < w; x++) { const P0 = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1), e = P0 === 'E'; a.push(!e && C === A && C !== D && A !== B ? A : P0, !e && A === B && A !== C && B !== D ? B : P0); b.push(!e && D === C && D !== B && C !== A ? C : P0, !e && B === D && B !== A && D !== C ? D : P0); } o.push(a, b); } 
  if (k !== 'T') { const v0 = o.findIndex(r => r.includes('E')); if (v0 >= 0) { for (const r of o) r.forEach((c, x) => { if (c === 'E') r[x] = k === 'm' ? 'G' : k === 'H' ? 'D' : 'K'; }); const h = (HOF[k] || 0) * 2, put = (x, y) => { if (o[y] && o[y][x + h] && o[y][x + h] !== '.') o[y][x + h] = 'E'; }; for (const [x, y] of [[11, 1], [12, 2], [13, 2], [17, 2]]) put(x, v0 + y - 1); } } // 斜吊的 Q 版大眼
  return X2[k] = o; }
/* ═ 身體：骨架只是底稿。每一群部位先合成一塊剪影，再用同一個光源平塗兩到三階，
   前後部位之間只在交疊處壓一道影子，不各自描邊 ═ */
const tmpM = new Uint8Array(BW * BH), dim = c => (0xff000000 | (((c >> 16 & 255) * .68) << 16) | (((c >> 8 & 255) * .66) << 8) | ((c & 255) * .66)) >>> 0;
function part(shapes, pick, o = {}) { // shapes：{c:[x0,y0,r0,x1,y1,r1]} 膠囊或 {p:[[x,y]..]} 多邊形；pick(形狀序號, 進度 0~1) 回傳色階 [最暗,暗,中,亮]
  const L = [], idx = new Map(), put = (x, y, k, t) => { if (x < 2 || y < 2 || x > BW - 3 || y > BH - 3) return; const i = y * BW + x, e = idx.get(i); if (e) { e[1] = k; e[2] = t; } else { const q = [i, k, t]; idx.set(i, q); L.push(q); tmpM[i] = 1; } };
  shapes.forEach((sh, k) => {
    if (sh.c) { const [x0, y0, r0, x1, y1, r1] = sh.c, m = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, l = dx * dx + dy * dy || 1e-6; for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) { const t = clamp(((x - x0) * dx + (y - y0) * dy) / l, 0, 1), rr = r0 + (r1 - r0) * t; if ((x - x0 - dx * t) ** 2 + (y - y0 - dy * t) ** 2 <= rr * rr) put(x, y, k, t); } }
    else { const v = sh.p; let ya = 1e9, yb = -1e9; for (const q of v) { ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]); } for (let y = Math.round(ya); y <= Math.round(yb); y++) { const X = []; for (let n = 0; n < v.length; n++) { const a = v[n], b = v[(n + 1) % v.length]; if ((a[1] <= y) !== (b[1] <= y)) X.push(a[0] + (y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((a, b) => a - b); for (let n = 0; n + 1 < X.length; n += 2) for (let x = Math.round(X[n]); x <= Math.round(X[n + 1]); x++) put(x, y, k, (y - ya) / (yb - ya || 1)); } }
  });
  if (!o.fl) for (const [i] of L) for (const n of [i + 1, i + BW]) if (!tmpM[n] && px[n]) { if (!o.shade || !o.shade.has(n)) { px[n] = dim(px[n]); o.shade && o.shade.add(n); } } // 交疊的影子
  for (const [i, k, t] of L) { const rp = pick(k, t), open = tmpM[i - 1] && tmpM[i - BW], sd = !tmpM[i + 1] || !tmpM[i + BW + 1]; px[i] = rp[sd ? 1 : o.lit && !open && tmpM[i + 1] && tmpM[i + 2] ? 3 : 2]; const x = i % BW, y = i / BW | 0; if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  for (const [i] of L) tmpM[i] = 0;
}
const snap = (v, q) => Math.round(v / q) * q;
function drawRig(ps, o) {
  // o: {m, shadow, ty, flash, sc, ground, open, glow, chg, eye}
  ps = ps.map((v, i) => i < 2 ? v : i === 2 || i === 3 ? snap(v, 5) : i === 12 ? snap(v, 15) : snap(v, 10)); // 角度分格，動作才像一張一張畫的
  px.fill(0); bx0 = BW; by0 = BH; bx1 = by1 = 0;
  const sc0 = o.sc || 1, sc = sc0, S = Math.sin, K = Math.cos, m = o.m || 0, sh = o.shadow, fl = o.flash, [bS, bA, bL, bH] = sh ? FBODY[o.ty || 'n'] : [1, 1, 1, 1];
  const rot = ps[12] * D2R, cr = K(rot), sr = S(rot), ln = ps[2] * .8 * D2R;
  const seg = (p, a, l) => { const r = a * D2R; return [p[0] + S(r) * l * sc, p[1] + K(r) * l * sc]; }, st = (a, b, k) => Math.abs(a - b) < 34 && Math.abs(a) > 48 ? k : 1; // 打直伸出去的手腳會拉長
  const up = (l, off = 0) => [S(ln) * l * sc + K(ln) * off * sc, -K(ln) * l * sc + S(ln) * off * sc];
  const hip = [0, 0], hipF = [1.7 * sc, .3], hipB = [-1.7 * sc, .3], sl = o.slump || 0, waist = up(4), chest = up(8.4), neck = up(12.4), shF = up(9.8 - sl * .7, -3.1 * bS), shB = up(9.8 - sl * .7, 3.1 * bS), wB = up(3.4, -3), wF = up(3.4, 3);
  const ha = (ps[2] * .3 + ps[3]) * .8 * D2R, head = [neck[0] + S(ha) * 8.6 * (.4 + sc0 * .6), neck[1] - K(ha) * 8.6 * (.4 + sc0 * .6)], aF = st(ps[4], ps[5], 1.22), aB = st(ps[6], ps[7], 1.2), lF = st(ps[8], ps[9], 1.16), lB = st(ps[10], ps[11], 1.14);
  const elF = seg(shF, ps[4], 6.2 * aF), haF = seg(elF, ps[5], 6 * aF), elB = seg(shB, ps[6], 6.2 * aB), haB = seg(elB, ps[7], 6 * aB);
  const knF = seg(hipB, ps[8], 8.6 * lF), anF = seg(knF, ps[9], 8.4 * lF), knB = seg(hipF, ps[10], 8.6 * lB), anB = seg(knB, ps[11], 8.4 * lB);
  const foot = (an, a) => seg(an, Math.abs(a) < 45 && o.ground !== false ? 90 : a + 72, 3.4), toF = foot(anF, ps[9]), toB = foot(anB, ps[11]);
  const J = { hip, hipF, hipB, waist, chest, neck, shF, shB, wB, wF, head, elF, haF, elB, haB, knF, anF, knB, anB, toF, toB };
  for (const k in J) { const q = J[k]; J[k] = [q[0] * cr - q[1] * sr, q[0] * sr + q[1] * cr]; }
  let low = 0; if (o.ground !== false) for (const k of ['anF', 'anB', 'knF', 'knB', 'hip', 'toF', 'toB', 'head', 'chest']) low = Math.max(low, J[k][1] + (k === 'head' ? 10 : k === 'hip' || k === 'chest' ? 4 : /to|an/.test(k) ? 1.6 : 1.8) * sc); else low = 19 * sc;
  const X = OX + ps[0] * sc * .8, Y = OY - low - ps[1] * .7 * sc; for (const k in J) { J[k][0] += X; J[k][1] += Y; }
  const er = ER[m], c = v => fl ? R.white[0] : v;
  const act = !sh && o.act, hc = !fl && HANDC[o.ty], W4 = R.white, rc = fl ? W4 : sh ? TOR[o.ty] || R.shadow : R.shirt, rcB = fl ? W4 : sh ? (TOR[o.ty] ? TOR[o.ty].map(v => dim(v)) : R.shadowB) : R.shirtB, lgF = fl ? W4 : LEG[o.ty] ? LEG[o.ty][0] : sh ? R.shadow : R.pant, lgB = fl ? W4 : LEG[o.ty] ? LEG[o.ty][1] === LEG[o.ty][0] ? LEG[o.ty][0].map(v => dim(v)) : LEG[o.ty][1] : sh ? R.shadowB : R.pantB;
  const hnF = fl ? W4 : hc || (sh ? R.shadow : R.skin), hnB = fl ? W4 : hc ? hc.map(v => dim(v)) : sh ? R.shadowB : R.skinB, bare = sh && BARE[o.ty], O = { fl }, C6 = (a, b, ra, rb) => ({ c: [a[0], a[1], ra * sc, b[0], b[1], rb * sc] });
  if (act && m === 3) fan(J.haB, ps[7] - ps[12], er, o.t || 0);
  if (!sh && m === 2 && o.ub) umbrella(J.haF, ps[5] - ps[12] + (o.uo || 0), o.open || 0, er, fl);
  // 手臂：袖子捲到前臂中段，和手畫成同一塊
  const arm = (a, b, d, sl4, hn, w) => part([C6(a, b, 2.1 * w, 1.85 * w), C6(b, d, 1.85 * w, 1.6 * w), C6(d, d, 1.85 * w, 1.85 * w)], (k, t) => bare ? (k ? hn : t < .3 ? sl4 : hn) : k === 0 || k === 1 && t < (sh ? .8 : .42) ? sl4 : hn, O);
  // 腿和鞋：一條長褲收進鞋口，鞋底是平的
  const SHOE = fl ? W4 : sh ? ('nfr'.includes(o.ty) ? ramp('#3a444a', '#5d6a71', '#8b979d', '#a7b4ba') : R.shadowB) : ramp('#565e74', '#8b94aa', '#dfe4ee', '#ffffff'), leg = (h, k, a, to, rp, w) => { const fx = to[0] - a[0], fy = to[1] - a[1], fl2 = Math.abs(fy) < 1.2 * sc, dir1 = Math.sign(fx) || 1; part([C6(h, k, 2.7 * bL * w, 2.1 * bL * w), C6(k, a, 2.1 * bL * w, 1.7 * bH * w), fl2 ? { p: [[a[0] - 1.9 * sc * dir1, a[1] - .4 * sc], [a[0] + 1.6 * sc * dir1, a[1] - .6 * sc], [a[0] + 4.2 * sc * dir1, a[1] + .8 * sc], [a[0] + 4.2 * sc * dir1, a[1] + 1.9 * sc], [a[0] - 1.9 * sc * dir1, a[1] + 1.9 * sc]] } : C6(a, to, 1.6, 1.2)], n => n === 2 ? (rp === lgF ? SHOE : SHOE.map(v => fl ? v : dim(v))) : rp, O); };
  arm(J.shB, J.elB, J.haB, rcB, hnB, bA * .96); if (act && m === 1) oniClaw(J.elB, J.haB, (ps[7] - ps[12]) * D2R, .9, fl, 0);
  leg(J.hipF, J.knB, J.anB, J.toB, lgB, .97); leg(J.hipB, J.knF, J.anF, J.toF, lgF, 1);
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], r = (n, b) => fl ? R.white : sh ? (b ? R.shadowB : R.shadow) : n, ex = (a, b, d) => { const x = a[0] - b[0], y = a[1] - b[1], l = Math.hypot(x, y) || 1; return [a[0] + x / l * d * sc, a[1] + y / l * d * sc]; };
  // 軀幹：斜肩、收腰，褲頭接在同一塊
  { const n0 = mix(J.shF, J.shB, .5), ax = [J.neck[0] - J.chest[0], J.neck[1] - J.chest[1]], al = Math.hypot(ax[0], ax[1]) || 1, u = [ax[0] / al, ax[1] / al], v = [-u[1], u[0]], P0 = (l, w) => [J.hip[0] + (u[0] * l + v[0] * w) * sc, J.hip[1] + (u[1] * l + v[1] * w) * sc], b2 = (bS + 1) / 2, sr1 = [...(o.ty === 'H' || o.ty === 'A' ? [{ c: [...P0(4.4, 1.2), (o.ty === 'H' ? 4.9 : 4.1) * sc, ...P0(6.4, .6), 4 * sc] }] : [])];
    part([{ p: [P0(-1.6, -2.9 * b2), P0(-1.6, 2.9 * b2), P0(2.6, 3 * b2), P0(2.6, -3 * b2)] }, { p: [P0(2, -2.9 * b2), P0(2, 2.9 * b2), P0(8, 4.1 * bS), P0(10.6, 3.5 * bS), P0(12.2, 1.5), P0(12.2, -1.5), P0(10.6, -3.5 * bS), P0(8, -4.1 * bS)] }, ...sr1], k => k ? rc : lgF, { fl, lit: 1 });
    if (SKIRT[o.ty] && !fl) { const k = mix(J.knF, J.knB, .5), d = Math.max(4.4, Math.abs(J.knF[0] - J.knB[0]) * .5 + 2.6) * sc; part([{ p: [P0(3, -3 * b2), P0(3, 3 * b2), [k[0] + d, k[1] + 1.4], [k[0] - d, k[1] + 1.4]] }], () => TOR[o.ty], { lit: 1 }); }
    if (sh && !fl && !SKIRT[o.ty]) { const a = P0(2.2, -2.7 * b2), b = P0(2.2, 2.7 * b2); lineP(a[0], a[1], b[0], b[1], rc[0]); }
    if (!sh) { const a = P0(11.6, 1.6), b = P0(8.6, 1.4), d = P0(3, 1.2); poly([P0(12, -.2), P0(12, 2.4), P0(9, 1.5)], fl ? W4[0] : R.skin[1]); lineP(b[0], b[1], d[0], d[1], fl ? W4[0] : R.shirt[1]); const cl = fl ? [W4[0], W4[0]] : o.sash ? [u32(o.sash[1]), u32(o.sash[0])] : [er[2], er[1]]; for (const [l, h2, q] of [[2.1, 1.6, 1], [2.9, .8, 0]]) poly([P0(l - h2 / 2, -3 * b2), P0(l - h2 / 2, 3 * b2), P0(l + h2 / 2, 3 * b2), P0(l + h2 / 2, -3 * b2)], cl[q]); } }
  const px0 = px.slice();
  // 大頭
  const a = ha + rot, ca = K(-a), sa = S(-a), cx0 = J.head[0], cy0 = J.head[1], hs = sh || fl && o.shadow;
  const nh = sh && NH[o.ty]; if (nh) { const q = (sc0 - 1) * .55 + .88, Rr = Math.ceil(18 * q); for (let y = -Rr; y <= Rr; y++) for (let x = -Rr; x <= Rr; x++) { const u = Math.round((x * ca - y * sa) / q + 11), v = Math.round((x * sa + y * ca) / q + 12), k = nh[v] && nh[v][u]; if (k) dot(cx0 + x, cy0 + y, fl ? R.white[0] : k === 1 ? (o.eye ? 0xff4038ff : o.ec || 0xfff4eaff) : k); } }
  else if (sh) {
    const hk = o.hd || o.ty || 'n', g = big2(hk), hof = (HOF[hk] || 0) * 2, rs = r(0), q = (sc0 - 1) * .55 + .88, Rr = Math.ceil(17 * q); for (let y = -Rr; y <= Rr; y++) for (let x = -Rr; x <= Rr; x++) { const u = Math.round((x * ca - y * sa) / q + 10.6) + hof, v = Math.round((x * sa + y * ca) / q + 12.4), ch = g[v] && g[v][u]; if (!ch || ch === '.') continue; dot(cx0 + x, cy0 + y, fl ? R.white[0] : ch === 'E' ? (o.eye ? 0xff4038ff : o.ec || 0xfff4eaff) : HC[ch] ? HC[ch] : rs[ch === 'K' ? 1 : ch === 'D' ? 2 : 3]); }
  } else { const g = CHEAD[o.bare ? 3 + o.bare : m], a1 = Math.sign(a) * Math.max(0, Math.abs(a) - .14), ca = K(-a1), sa = S(-a1); /* 小角度不轉，五官才不會碎 */ for (let y = -18; y <= 18; y++) for (let x = -18; x <= 18; x++) { const u = Math.round(x * ca - y * sa + 11), v = Math.round(x * sa + y * ca + 12); if (v >= 0 && v < CH && u >= 0 && u < CW && g[v][u]) dot(cx0 + x, cy0 + y, c(g[v][u])); } }
  if (!fl) for (let x = bx0; x <= bx1; x++) for (let y = by1 - 1; y > by0; y--) { const i = y * BW + x; if (px[i] !== px0[i] && px0[i + BW] && px[i + BW] === px0[i + BW]) { px[i + BW] = dim(px[i + BW]); if (px0[i + 2 * BW]) px[i + 2 * BW] = dim(px[i + 2 * BW]); break; } } // 頭的影子落在領口和肩上
  // 近臂與武器
  const wa = ps[5] - ps[12]; if (!sh && m === 2 && !o.ub) umbrella(J.haF, wa + (o.uo || 0), o.open || 0, er, fl);
  arm(J.shF, J.elF, J.haF, rc, hnF, bA);
  if (act && m === 1) oniClaw(J.elF, J.haF, wa * D2R, .92 + (o.chg || 0) * .07, fl, 1); else if (act && m === 0) { // 喜：纏著金布的拳頭
    const a = wa * D2R, X0 = J.haF[0] + S(a) * .5, Y0 = J.haF[1] + K(a) * .5; part([{ c: [lerp(J.elF[0], X0, .6), lerp(J.elF[1], Y0, .6), 1.9, X0, Y0, 2.6] }], () => fl ? W4 : er, O); for (let n = -2; n <= 2; n += .5) dot(X0 - S(a) * 2.6 + K(a) * n, Y0 - K(a) * 2.6 - S(a) * n, c(er[0]));
  }
  if (act && m === 3) fan(J.haF, wa, er, o.t || 0);
  const L0 = o.npc ? u32('#1a1c24') : sh ? u32(o.ar ? '#ffd76a' : o.eye ? '#d8323c' : '#a7b4ba') : OUTD, R0 = o.npc ? OUTD : sh ? u32(o.ar ? '#a8762a' : o.eye ? '#8a1c28' : '#1a1f23') : OUTD, gl = u32(EMO[m].c), gk = u32(EMO[m].l);
  bx0 = Math.max(1, bx0 - 1); by0 = Math.max(1, by0 - 1); bx1 = Math.min(BW - 2, bx1 + 1); by1 = Math.min(BH - 2, by1 + 1);
  const M1 = 0x01000000, M2 = 0x01000001, lim = 0x02000000;
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) { const i = y * BW + x; if (px[i]) continue; const a = px[i + 1] > lim, b = px[i - 1] > lim, c = px[i + BW] > lim, d = px[i - BW] > lim; if (a || b || c || d) px[i] = sh ? (c && !d ? M2 : M1) : (a && !b || (c && !b)) ? M2 : M1; }
  for (let y = by0; y <= by1; y++) for (let x = bx0; x <= bx1; x++) { const i = y * BW + x; if (px[i] === M1) px[i] = o.glow ? gk : R0; else if (px[i] === M2) px[i] = o.glow ? gl : L0; }
  rigX.putImageData(img, 0, 0);
  const rel = {}; for (const k in J) rel[k] = [J[k][0] - OX, OY - J[k][1]]; return rel;
}
/* 怒的重手：磚紅色的大拳套。塊面和面具同一套，沒有爪子 */
const GLV = ramp('#5c2228', '#8b3438', '#b64a42', '#d6806c'), GLB = ramp('#3a161c', '#5c2228', '#7e3034', '#9c4a44');
function oniClaw(el, h, a, g, fl, near) { // 只比拳頭大一圈：護腕、拳面、一道米白鑲邊
  const S = Math.sin, K = Math.cos, rp = fl ? R.white : near ? GLV : GLB, q = (l, n) => [h[0] + (S(a) * l + K(a) * n) * g, h[1] + (K(a) * l - S(a) * n) * g], cr = fl ? R.white[0] : u32(near ? '#f0e6d2' : '#b7a98f');
  part([{ c: [...q(-4.6, 0), 2.1 * g, ...q(-2, 0), 2.3 * g] }, { c: [...q(0, 0), 2.9 * g, ...q(1.2, 0), 3 * g] }], () => rp, { fl }); for (let n = -2; n <= 2; n += .5) { const b = q(-2.4, n); dot(b[0], b[1], cr); }
}
function umbrella(h, ang, open, er, fl) { // 紙傘：收起時有折痕，打開是分瓣的傘面、垂邊與傘骨
  const a = ang * D2R, tx = Math.sin(a), ty = Math.cos(a), W1 = R.white[0], c = v => fl ? W1 : v, at = (d, n = 0) => [h[0] + (tx * d - ty * n) * .82, h[1] + (ty * d + tx * n) * .82], put = (d, n, v) => { const q = at(d, n); dot(q[0], q[1], c(v)); }, deep = u32('#241433'), wood = u32('#c99a5c'), wd = u32('#7a4a2a'), sd = tx * -.6 + 0 >= 0 ? 1 : -1;
  for (let d = -10; d < 31; d += .5) { put(d, .5, wd); put(d, -.3, d < 3 ? wood : R.steel[2]); } for (let g = 0; g < 3.4; g += .3) put(-10 - Math.sin(g) * 2.6, 2.6 - Math.cos(g) * 2.6, wood); // 彎柄
  if (open < .3) { for (let d = 4; d < 30; d += .45) { const u = (d - 4) / 26, w = u < .16 ? 1.6 + u * 13 : 3.7 * (1 - (u - .16) / .84) ** .8 + .5; for (let n = -w; n <= w; n += .45) { const f = n / w, pl = ((d * .55 + n * 1.5) % 4 + 4) % 4; put(d, n, u > .1 && u < .15 ? er[3] : pl < .8 ? er[0] : f * sd > .45 ? er[3] : f * sd > -.25 ? er[2] : er[1]); } } put(31, 0, wood); put(32, 0, wood); return; }
  const w = 23 * open; for (let n = -w; n <= w; n += .45) { const f = n / w, top = 30.5 - f * f * 13 - Math.abs(f) ** 5 * 3, p5 = (f + 1) * 3, k = p5 % 1, bot = 17.2 + Math.sin(k * Math.PI) * 2.6 - f * f * 3; for (let d = bot; d <= top; d += .45) { const v = (d - bot) / (top - bot), edge = d < bot + 1.5; put(d, n, k < .1 || k > .94 ? er[0] : edge ? er[3] : v > .86 ? er[3] : Math.floor(p5) * 2 < 6 + sd * 2 * (v - .5) ? (sd > 0 ? er[1] : er[2]) : (sd > 0 ? er[2] : er[1])); } }
  for (const f of [-.66, -.33, .33, .66]) for (let u = 0; u < 1; u += .08) put(lerp(11, 18, u), f * w * u, deep); put(31.5, 0, wood); put(32.5, 0, wood);
}
function fan(h, ang, er, t) { // 風爪：護腕加三道貼著指節的短刃
  const a0 = ang * D2R, wh = u32('#ffffff'), dk = u32('#07383e'), S = Math.sin, K = Math.cos; segs([[h[0] - S(a0) * 3, h[1] - K(a0) * 3, 2.4, h[0] + S(a0) * .8, h[1] + K(a0) * .8, 2.9]], [dk, er[1], er[2], wh], false); for (const n of [-1.8, 0, 1.8]) dot(h[0] - S(a0) * 2.4 + K(a0) * n, h[1] - K(a0) * 2.4 - S(a0) * n, wh);
  for (let i = -1; i <= 1; i++) { const L = 8.6 - Math.abs(i) * 1.4, wob = S(t * .42 + i * 1.7) * .06; let x = h[0] + S(a0) * 2.6 + K(a0) * i * 2.4, y = h[1] + K(a0) * 2.6 - S(a0) * i * 2.4; for (let s = 0; s <= 1; s += .05) { const a = a0 + i * .42 + wob + .3 - s * .7; x += S(a) * L * .05; y += K(a) * L * .05; dot(x, y, s > .55 ? wh : er[3]); if (s < .4) dot(x + K(a) * .8, y - S(a) * .8, er[2]); } }
}

/* ───────── 像素字 ───────── */
const txtCache = new Map();
/* 場景裡的招牌字：用自帶的點陣字照原尺寸畫（14 級以上用 16 格的 Unifont，再小用 12 格的俐方體），不靠玩家電腦的字型，也不加粗，筆畫才不會黏在一起 */
/* 店裡和教室裡的字：室內那層每一格都會縮放，字跟著縮會掉筆畫，所以另外記下位置，畫的時候照原尺寸貼上去 */
const roomTag = (cv, r, x, y, c) => (cv.tag = cv.tag || []).push({ r, x, y, c });
function signText(s, size, col, vert) {
  const k = ['sign', s, size, col, vert].join('|'); let c = txtCache.get(k); if (c) return c; const g = size >= 14 ? 16 : 12, gap = vert ? 2 : size > 16 ? 2 : 1, L = [...s], st = g + gap, n = L.length, t = mkC(vert ? Math.max(size, g) + 6 : st * n - gap + 6, vert ? Math.ceil(size * 1.08 * n) + 8 : size + 8), x = t.getContext('2d', { willReadFrequently: true });
  const one = mkC(20, 20), y = one.getContext('2d', { willReadFrequently: true }), sh = document.createElement('canvas').getContext('2d'); sh.fillStyle = col; const [R, Gg, Bb] = [1, 3, 5].map(i => parseInt(sh.fillStyle.slice(i, i + 2), 16)), dark = R + Gg + Bb > 380; // 亮字底下墊一點影子，暗字不用
  L.forEach((ch, i) => { y.clearRect(0, 0, 20, 20); y.font = `400 ${g}px ${g > 12 ? "'Uni'," : ''}'Cubic',${SANS}`; y.textBaseline = 'alphabetic'; y.fillStyle = '#fff'; y.fillText(ch, 1, g > 12 ? 15 : 11); const d = y.getImageData(0, 0, 20, 20).data, ox = vert ? Math.round((t.width - g) / 2) - 1 : 2 + i * st, oy = vert ? 3 + Math.round(i * size * 1.08) : 3 + Math.round((size - g) / 2); for (const q of dark ? [1, 0] : [0]) { x.fillStyle = q ? '#0000005c' : col; for (let j = 0; j < 400; j++) if (d[j * 4 + 3] > 105) x.fillRect(ox + j % 20 + q, oy + (j / 20 | 0) + q, 1, 1); } });
  txtCache.set(k, t); return t;
}
function pixText(s, size, col, out, vert, fam = "'Brush','Cubic',serif", wt = 400) {
  s = tr(s); if (fam.endsWith(SANS)) return signText(s, size, col, vert);
  const k = [s, size, col, out, vert, fam].join('|'); let c = txtCache.get(k); if (c) return c;
  const n = [...s], t = mkC(vert ? size + 6 : Math.ceil(size * n.length * 1.15) + 6, vert ? Math.ceil(size * 1.08 * n.length) + 8 : size + 8), x = t.getContext('2d', { willReadFrequently: true });
  x.font = `${wt} ${size}px ${fam}`; x.textBaseline = 'top'; x.fillStyle = '#fff';
  if (!vert) t.width = Math.min(t.width, Math.ceil(x.measureText(s).width) + 6), x.font = `${wt} ${size}px ${fam}`, x.textBaseline = 'top', x.fillStyle = '#fff';
  if (vert) n.forEach((ch, i) => x.fillText(ch, 3, 3 + i * size * 1.08)); else x.fillText(s, 3, 3);
  const w = t.width, h = t.height, im = x.getImageData(0, 0, w, h), d = new Uint32Array(im.data.buffer), src = im.data.slice(), cc = u32(col), oc = out ? u32(out) : 0, on = (i) => src[i * 4 + 3] > 105;
  for (let i = 0; i < d.length; i++) { const xx = i % w; d[i] = on(i) ? cc : oc && ((xx && on(i - 1)) || (xx < w - 1 && on(i + 1)) || (i >= w && on(i - w)) || (i < d.length - w && on(i + w)) || (i >= 2 * w && on(i - 2 * w))) ? oc : 0; }
  x.putImageData(im, 0, 0); if (txtCache.size > 160) txtCache.clear(); txtCache.set(k, t); return t;
}

/* ───────── 雨天的台北老街：陰天、灰調、招牌與騎樓 ───────── */
const WORLD = 1600, HORIZON = 152, VH = 270;
let bgFar, bgMid, bgNear, bgFloor, bgIn, bgFront; let LIT = ['#ffb060', '#ff9ac0', '#a8f0d8', '', '#a8c8f0', '#d8a0e0', '#c0f0e8', '']; let ALLEY = [[336, 400], [740, 800], [1400, 1460]], SHOPX = [[0, 200], [200, 136], [400, 200], [600, 140], [800, 200], [1000, 200], [1200, 200], [1460, 140]]; const SPR = {};
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const SANS = '"Noto Sans TC","Noto Sans CJK TC","PingFang TC","Microsoft JhengHei",sans-serif';
let gx; const F = (c, a, b, w, h) => { gx.fillStyle = c; gx.fillRect(Math.round(a), Math.round(b), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
const grad = (a, b, w, h, c0, c1) => { const g = gx.createLinearGradient(0, b, 0, b + h); g.addColorStop(0, c0); g.addColorStop(1, c1); gx.fillStyle = g; gx.fillRect(a, b, w, h); };
const spr = (w, h, f) => { const c = mkC(w, h); gx = c.getContext('2d'); f(gx); return c; };

/* 可互動物件的圖，錨點在底部中央 */
function buildSprites() {
  SPR.scoot = [scooter('#a34a42'), scooter('#4c6f96', { box: 1 }), scooter('#cfd2cf', { bag: 1 }), scooter('#4d8272', { helm: '#c9a03c' }), scooter('#c39a48', { cover: 1 })];
  const sign = (t, b, f) => { const n = [...t].length, h = n * 18 + 10; return spr(26, h + 6, x => { F('#3a3d42', 11, 0, 2, 6); F('#2c2e33', 0, 5, 26, h + 1); F(b, 2, 7, 22, h - 3); F('#ffffff50', 2, 7, 22, 2); F('#00000028', 20, 7, 4, h - 3); F('#6b5a4a55', 2, h - 6, 22, 8); x.drawImage(pixText(t, 16, f, '', true, SANS, 700), 2, 8); }); };
  SPR.sign = [sign('牙醫', '#dcdfda', '#2f5f94'), sign('卡拉ＯＫ', '#a8485a', '#f0e6c8'), sign('理髮', '#d8d6cc', '#a03a3a'), sign('當舖', '#c8a548', '#8a2a26')];
  SPR.ac = spr(34, 22, () => { F('#7c8286', 0, 0, 34, 21); F('#b9bebd', 1, 1, 32, 18); F('#d6dad7', 1, 1, 32, 2); F('#5d6368', 4, 5, 15, 12); for (let i = 0; i < 6; i++) F('#8f9598', 4, 6 + i * 2, 15, 1); F('#8a5a3c', 22, 12, 9, 6); F('#7c8286', 22, 5, 9, 1); F('#7c8286', 22, 8, 9, 1); });
  SPR.gas = spr(18, 38, x => { F('#33383a', 6, 0, 6, 3); F('#7d8580', 4, 2, 2, 7); F('#7d8580', 12, 2, 2, 7); F('#5f6a66', 2, 8, 14, 29); F('#8b9893', 3, 7, 12, 29); F('#aab6b0', 4, 9, 3, 24); F('#4d5753', 13, 9, 3, 27); F('#b0413a', 3, 18, 12, 9); F('#efe9d8', 5, 21, 8, 1); F('#efe9d8', 5, 23, 6, 1); F('#3e4643', 2, 35, 14, 3); });
  const vend = on => spr(38, 74, () => { F('#2d4a66', 0, 0, 38, 73); F(on ? '#4f7fa6' : '#4a5a68', 1, 1, 36, 70); F('#ffffff40', 1, 1, 36, 2); F(on ? '#e4efec' : '#39434b', 4, 8, 24, 38); const r = seeded(5); for (let a = 0; a < 3; a++) { for (let b = 0; b < 5; b++) { const c = ['#c04a40', '#4a8a5c', '#d0a040', '#4a6fa8', '#e8e4d8'][r() * 5 | 0]; F(on ? c : '#59636b', 6 + b * 4.4, 11 + a * 12, 3, 8); } F(on ? '#9fb2b4' : '#20272c', 4, 20 + a * 12, 24, 1); } F('#1f2f3e', 30, 14, 5, 12); F('#c9ced0', 31, 30, 3, 5); F('#16212c', 5, 52, 24, 9); F('#8fa4b4', 5, 52, 24, 1); F('#e6e2d2', 4, 64, 22, 4); F('#1c2a38', 2, 71, 6, 3); F('#1c2a38', 30, 71, 6, 3); });
  SPR.vend = [vend(true), vend(false)];
  const box = b => spr(38, 48, () => { F('#3f5a50', 0, 2, 38, 45); F(b ? '#55685f' : '#6f8e80', 1, 1, 36, 44); F('#9ab5a8', 1, 1, 36, 2); F('#3f5a50', 18, 4, 1, 40); F('#d2b03c', 5, 10, 9, 8); F('#2a2c2e', 9, 11, 2, 4); F('#2a2c2e', 9, 16, 2, 1); F('#4d6a5e', 23, 9, 10, 1); F('#4d6a5e', 23, 12, 10, 1); F('#4d6a5e', 23, 15, 10, 1); F('#d8d4c4', 23, 24, 9, 11); F('#a04a40', 24, 26, 7, 2); F('#555b5e', 0, 45, 38, 3); if (b) { F('#14181a', 12, 14, 14, 20); F('#c9ced0', 15, 18, 2, 9); F('#c03a34', 20, 16, 1, 13); F('#d2b03c', 22, 20, 1, 11); } });
  SPR.box = [box(0), box(1)];
  SPR.stove = spr(30, 40, () => { F('#5a2f28', 3, 8, 24, 28); F('#9a4a3c', 4, 7, 21, 28); F('#bd6a54', 6, 8, 4, 26); F('#6d342a', 22, 8, 4, 27); F('#40221e', 1, 5, 28, 4); F('#b9854a', 2, 5, 26, 1); for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) F('#2a1210', 7 + i * 5, 16 + k * 8, 3, 4); F('#caa24e', 11, 28, 8, 5); F('#40221e', 4, 36, 4, 4); F('#40221e', 22, 36, 4, 4); });
  SPR.stool = spr(20, 20, () => { F('#7d2b28', 1, 1, 18, 4); F('#bb4a44', 1, 0, 18, 3); F('#d8746c', 2, 0, 15, 1); F('#a23c38', 3, 4, 3, 16); F('#a23c38', 14, 4, 3, 16); F('#7d2b28', 7, 4, 2, 13); F('#7d2b28', 11, 4, 2, 13); F('#bb4a44', 3, 10, 14, 2); });
  SPR.cone = spr(20, 28, () => { for (let y = 0; y < 24; y++) { const w = 2 + y * .5; F(y > 7 && y < 13 || y > 17 && y < 21 ? '#e8e6de' : '#c9622f', 10 - w / 2, y, w, 1); F('#00000030', 10 + w / 2 - 2, y, 2, 1); } F('#8a4322', 1, 24, 18, 4); F('#c9622f', 1, 24, 18, 1); });
  SPR.shield = spr(24, 30, x => { F('#6b7176', 11, 20, 3, 10); for (let y = -11; y <= 11; y++) { const w = Math.min(11, 16 - Math.abs(y)); F('#e6e4dc', 12 - w, 11 + y, w * 2, 1); if (Math.abs(y) < 10) F('#a83a34', 12 - w + 2, 11 + y, w * 2 - 4, 1); } x.drawImage(pixText('慢', 14, '#f2efe4', '', false, SANS, 900), 2, 1); });
  SPR.bottle = spr(12, 5, () => { F('#3f6b4a', 0, 0, 8, 5); F('#6fa07c', 1, 1, 6, 1); F('#3f6b4a', 8, 1, 4, 3); F('#d8d4c4', 3, 2, 3, 3); });
  SPR.tea = spr(12, 17, () => { F('#d8604a', 7, 0, 2, 7); F('#e9e6da', 1, 4, 10, 2); F('#c99a6c', 2, 6, 8, 10); F('#e0b98c', 2, 6, 3, 9); for (const [a, b] of [[3, 14], [5, 13], [7, 14], [8, 12], [4, 11]]) F('#2c1a14', a, b, 2, 2); });
  SPR.herb = spr(10, 17, () => { F('#3a4a34', 3, 0, 4, 3); F('#4f7a4a', 1, 3, 8, 14); F('#7aa86c', 2, 4, 2, 12); F('#ece6cc', 1, 8, 8, 5); F('#3f6a3c', 4, 9, 2, 3); });
  SPR.can = spr(10, 15, () => { F('#b9bebd', 1, 0, 8, 15); F('#c8962c', 1, 2, 8, 11); F('#f0d070', 2, 2, 2, 11); F('#a8302a', 4, 5, 3, 3); F('#a8302a', 3, 7, 3, 4); });
  SPR.charm = spr(10, 16, () => { F('#c8a548', 4, 0, 2, 3); F('#a8302a', 1, 3, 8, 12); F('#d0584c', 2, 4, 2, 10); F('#e8cf7c', 4, 6, 3, 6); });
}
function buildCity() {
  buildSprites(); schoolSprites(); for (const k of ['ext', 'desk', 'scoot', 'sign', 'ac', 'gas', 'vend', 'box', 'stove', 'stool', 'cone']) for (const c of [].concat(SPR[k])) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .3; g.fillStyle = '#0c131b'; g.fillRect(0, 0, c.width, c.height); } // 配合陰天壓暗
  const r = seeded(77), sans = SANS; let x;
  // 遠景：雲層、山影、公寓與頂樓加蓋
  bgFar = mkC(1000, HORIZON); x = gx = bgFar.getContext('2d'); grad(0, 0, 1000, HORIZON, '#8b949b', '#bfc3c1');
  for (let i = 0; i < 150; i++) F(r() < .5 ? '#a9b0b328' : '#79838b26', r() * 1000 - 60, r() * 70, 60 + r() * 150, 3 + r() * 7);
  for (let a = 0; a < 1000; a++) { const h = 40 + Math.sin(a * .008) * 20 + Math.sin(a * .023 + 2) * 9 + Math.sin(a * .07) * 2; F('#a3abad', a, HORIZON - h - 28, 1, h + 28); }
  // 中景兩層：越遠越淡、越小
  const row = (c, hMin, hVar, cols, win, roofA) => { for (let a = -20; a < 1300;) { const w = 34 + r() * 46, h = hMin + r() * hVar, y = HORIZON - h, k = cols[r() * cols.length | 0]; F(k, a, y, w, h); F('#ffffff22', a, y, w, 1); F('#00000014', a + w - 5, y, 5, h); for (let i = y + 7; i < HORIZON; i += 10) for (let j = a + 4; j < a + w - 8; j += 10) { F(win, j, i, 6, 5); if (r() < .3) F('#ffffff26', j, i, 6, 1); } if (r() < .6) { F(roofA, a + 3, y - 8, w * .6, 8); F('#00000022', a + 3, y - 2, w * .6, 2); } if (r() < .55) { F('#b3b9b8', a + w * .72, y - 11, 8, 8); F('#8d9596', a + w * .72, y - 3, 1, 3); F('#8d9596', a + w * .72 + 7, y - 3, 1, 3); } if (r() < .3) F('#8d9596', a + w * .3, y - 20, 1, 14); a += w + r() * 8; } };
  row(bgFar, 78, 40, ['#a4abad', '#a9aeac', '#9fa7aa'], '#959ea1', '#9caba6');
  bgMid = mkC(1300, HORIZON); x = gx = bgMid.getContext('2d'); midCity(r); handmade(bgMid, HORIZON, 900, r); grad(0, 0, 1300, HORIZON, '#a9b1b300', '#a9b1b388');
  bgNear = mkC(WORLD, HORIZON); x = gx = bgNear.getContext('2d');
  const shops = [['阿好麵店', '#a8443c', '#f2e6c4', 'noodle'], ['春雨夾娃娃', '#c9828e', '#fbf4e8', 'claw'], ['永安藥局', '#dfe2dc', '#3f7a60', 'drug'], ['小月鐘錶', '#4c5560', '#cdbd8c', 'shut'], ['金鎚機車行', '#45688f', '#f0ead4', 'moto'], ['好眠旅社', '#7c5a6c', '#f0e0d8', 'hotel'], ['日夜商店', '#4d8a80', '#f4f4ea', 'store'], ['晨光早餐', '#c79a42', '#6a2c22', 'shut2']];
  const wall = [['#8f887d', '#9d968a'], ['#838b8a', '#929a98'], ['#9a9b96', '#a9aaa4'], ['#7f7a78', '#8e8886'], ['#88928d', '#97a19b'], ['#94867f', '#a2948c'], ['#8b9094', '#9aa0a3'], ['#978f80', '#a59d8d']];
  // 室內先畫在暫存層，統一降彩度
  const inC = mkC(WORLD, HORIZON);
  shops.forEach(([nm, bc, tc, ty], i) => {
    const [X, SW] = SHOPX[i]; x = gx = bgNear.getContext('2d'); HOUSE[i](r, X, SW); F('#5d6262', X, 39, SW, 3); F('#b9bdb8', X, 39, SW, 1);
    x = gx = inC.getContext('2d'); F('#1d2224', X, 62, 200, 84); const inn = X + 14, iw = 172;
    if (ty === 'noodle') {
      grad(inn, 64, iw, 82, '#8a3a1c', '#2c1016'); for (let q = 0; q < 8; q++) { F('#f4dca8', inn + 8 + q * 20, 70, 14, 20); F('#8a2018', inn + 10 + q * 20, 73, 10, 2); F('#8a2018', inn + 10 + q * 20, 78, 7, 1); F('#8a2018', inn + 10 + q * 20, 82, 9, 1); }
      F('#3a4260', inn + 6, 112, 78, 32); F('#a9b6d2', inn + 6, 112, 78, 2); F('#20243c', inn + 10, 120, 70, 1); for (const [q, w, h] of [[12, 20, 14], [40, 16, 10], [62, 18, 16]]) { F('#6a7396', inn + q, 112 - h, w, h); F('#c4cee6', inn + q, 112 - h, w, 1); F('#ffffff50', inn + q + 2, 114 - h, 2, h - 4); } F('#1a0e14', inn + 28, 84, 11, 28); F('#1a0e14', inn + 29, 76, 9, 9); F('#d8d0c8', inn + 27, 73, 13, 5); // 老闆剪影
      F('#5a3a28', inn + 100, 118, 62, 3); F('#2a1a18', inn + 104, 121, 2, 23); F('#2a1a18', inn + 156, 121, 2, 23); for (const q of [98, 122, 146]) { F('#b02a30', inn + q, 128, 14, 3); F('#5c1420', inn + q + 2, 131, 2, 13); F('#5c1420', inn + q + 10, 131, 2, 13); } F('#e8d8a8', inn + 124, 112, 8, 6); F('#c03020', inn + 138, 108, 3, 10);
      for (const q of [6, 160]) { F('#ff4a30', inn + q, 64, 13, 16); F('#ffa050', inn + q + 3, 65, 5, 14); F('#ffd878', inn + q + 3, 63, 7, 1); F('#ffd878', inn + q + 3, 80, 7, 1); F('#ffd878', inn + q + 6, 81, 1, 4); }
    } else if (ty === 'claw') for (let q = 0; q < 5; q++) { const a = inn + 2 + q * 34, c = ['#ff3f9c', '#38b8ff', '#ffd23f', '#a05aff', '#35f0b4'][q]; F('#140f28', a, 66, 31, 78); F(c, a, 66, 31, 9); F('#ffffffb0', a + 4, 69, 23, 2); grad(a + 3, 78, 25, 36, c + '66', '#0a0a20'); F('#d8e0f4', a + 14, 78, 1, 10); F('#d8e0f4', a + 11, 88, 7, 1); F('#d8e0f4', a + 11, 88, 1, 4); F('#d8e0f4', a + 17, 88, 1, 4); for (let u = 0; u < 9; u++) F(['#ff9a7a', '#fff2d8', '#ffd23f', '#6ad0ff', '#ff6fb8'][(u + q) % 5], a + 4 + (u * 5) % 22, 104 + (u % 3) * 3, 5, 5); F('#ffffff38', a + 5, 79, 2, 32); F(c, a, 114, 31, 1); F('#28224a', a + 3, 118, 25, 6); F('#ff3a50', a + 6, 117, 3, 3); F('#e8ecff', a + 14, 116, 2, 5); F('#07070f', a + 5, 128, 12, 9); F(c, a, 142, 31, 1); }
    else if (ty === 'drug') { grad(inn, 64, iw, 82, '#1c625c', '#081a24'); for (let a = 0; a < 4; a++) { for (let b = 0; b < 26; b++) if (r() < .85) F(['#d85a6a', '#3f8fd0', '#e0b048', '#48b088', '#d8e8f0', '#9a68b8'][r() * 6 | 0], inn + 6 + b * 6.2, 72 + a * 13, 5, 8); F('#a8e8dc', inn + 4, 81 + a * 13, 164, 1); } F('#0c2430', inn + 60, 76, 44, 70); F('#d8fff4', inn + 78, 80, 8, 24); F('#d8fff4', inn + 70, 88, 24, 8); F('#35f0b4', inn + 80, 82, 4, 20); F('#35f0b4', inn + 72, 90, 20, 4); F('#1c5450', inn + 44, 118, 78, 28); F('#d8fff4', inn + 44, 118, 78, 2); }
    else if (ty === 'moto') { grad(inn, 64, iw, 82, '#1c3c60', '#0a1020'); F('#ffffff14', inn + 6, 70, 78, 34); for (let q = 0; q < 9; q++) { F('#6a88b0', inn + 10 + q * 8, 73, 2, 12 + (q * 5) % 14); F('#a8c4e0', inn + 9 + q * 8, 72, 4, 3); } for (let q = 0; q < 4; q++) for (let u = 0; u < 2; u++) { F('#05060c', inn + 100 + q * 17, 68 + u * 18, 15, 15); F('#24344e', inn + 104 + q * 17, 72 + u * 18, 7, 7); F('#05060c', inn + 106 + q * 17, 74 + u * 18, 3, 3); } F('#a02838', inn + 130, 112, 34, 32); for (let q = 0; q < 4; q++) { F('#5c1422', inn + 132, 118 + q * 7, 30, 1); F('#d8c8d0', inn + 144, 115 + q * 7, 6, 1); } F('#3a4a68', inn + 20, 132, 70, 3); F('#24304a', inn + 30, 135, 4, 9); F('#24304a', inn + 76, 135, 4, 9); x.drawImage(SPR.scoot[1], inn + 28, 92); }
    else if (ty === 'hotel') { grad(inn, 64, iw, 82, '#5a1a5c', '#180a24'); F('#0c0616', inn + 58, 70, 56, 76); grad(inn + 62, 74, 48, 72, '#c84a9c', '#3a1040'); F('#0c0616', inn + 85, 74, 2, 72); F('#ffd0f0', inn + 80, 108, 2, 9); F('#ffd0f0', inn + 90, 108, 2, 9); for (let q = 0; q < 5; q++) F('#2a1036', inn + 62, 126 + q * 4, 48, 1); for (const q of [10, 124]) { F('#0c0616', inn + q, 74, 38, 30); F('#ff48c8', inn + q + 2, 76, 34, 1); F('#ff48c8', inn + q + 2, 101, 34, 1); F('#ff48c8', inn + q + 2, 76, 1, 26); F('#ff48c8', inn + q + 35, 76, 1, 26); } for (const [s, q] of [['住宿', 29], ['休息', 143]]) roomTag(inC, inn, q, 89, pixText(s, 12, '#cfa8c4', '', false, sans, 700)); F('#4a2a30', inn + 20, 134, 14, 11); F('#1f6a50', inn + 16, 112, 22, 23); F('#38a078', inn + 20, 114, 6, 14); }
    else if (ty === 'store') { grad(inn, 64, iw, 82, '#8fd0c8', '#2a646c'); for (let q = 0; q < 4; q++) { F('#0f3040', inn + 4 + q * 20, 72, 18, 56); grad(inn + 5 + q * 20, 73, 16, 54, '#68d8ff', '#1c5a80'); for (let u = 0; u < 5; u++) for (let v = 0; v < 4; v++) F(['#ff6a5a', '#ffd23f', '#5cf09a', '#fff', '#ff8ac8'][r() * 5 | 0], inn + 6 + q * 20 + v * 4, 76 + u * 10, 3, 6); } F('#0f3040', inn + 90, 68, 2, 78); F('#0f3040', inn + 126, 68, 2, 78); F('#0f3040', inn + 90, 68, 38, 2); F('#ffffff60', inn + 96, 74, 3, 60); for (let u = 0; u < 3; u++) { F('#5aa0a0', inn + 132, 88 + u * 16, 38, 2); for (let v = 0; v < 8; v++) F(['#d86a4a', '#e8c048', '#4888c0', '#58a868'][r() * 4 | 0], inn + 133 + v * 4.6, 80 + u * 16, 4, 8); } F('#e85a4a', inn, 128, 88, 2); F('#2a7080', inn, 130, 88, 16); F('#2a7080', inn + 130, 130, 42, 16); }
    else { grad(inn, 66, iw, 80, '#34375a', '#161830'); for (let q = 68; q < 145; q += 4) { F('#14162c', inn, q, iw, 1); F('#4a4e78', inn, q + 1, iw, 1); } const c = ty === 'shut' ? ['#7a3a9c', '#2c8ca8'] : ['#b04a5c', '#c89038']; for (let q = 0; q < 26; q++) { const t = q / 26; F(c[0] + 'a0', inn + 26 + q * 3.4, 118 - Math.sin(t * 7) * 15, 7, 6); F(c[1] + 'a0', inn + 40 + q * 3, 110 + Math.cos(t * 6) * 12, 5, 5); } F('#d8d0c0', inn + 124, 92, 26, 18); F('#a02838', inn + 127, 95, 20, 2); F('#444', inn + 127, 100, 20, 1); F('#444', inn + 127, 104, 13, 1); F('#0c0d1c', inn + 82, 140, 12, 3); }

    grad(X, 62, 200, 84, '#1a202455', '#1a202488');
  });
  { const c = inC.getContext('2d'), im = c.getImageData(0, 62, WORLD, 84), d = im.data; for (let i = 0; i < d.length; i += 4) { const g = d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15; for (let k = 0; k < 3; k++) d[i + k] = (d[i + k] * .55 + g * .45) * .82 + [22, 26, 28][k]; } c.putImageData(im, 0, 62); bgIn = inC; x = gx = bgNear.getContext('2d'); }
  handmade(bgNear, 40, 0, r); gx = bgNear.getContext('2d');
  shops.forEach(([nm, bc, tc, ty], i) => {
    const [X, SW] = SHOPX[i]; gx.clearRect(X + 14, 62, SW - 28, 83);
    frontage(r, i, X, SW, nm, bc, tc);
  });
  for (const [a, b] of ALLEY) gx.clearRect(a, 0, b - a, HORIZON);
  grad(0, 144, WORLD, 7, '#a3a7a4', '#7d8281'); F('#c6cac6', 0, 144, WORLD, 1); for (let a = 0; a < WORLD; a += 14) F('#80858433', a, 145, 1, 6); for (let a = 0; a < WORLD; a += 14) if (r() < .4) F('#8d6f6640', a, 145, 13, 5); F('#4b5053', 0, 151, WORLD, 1);
  clutter(r); handmade(bgNear, 1, 2600, r); gx = x;
  for (const a of [408, 940, 1540]) { F('#8d9190', a, 0, 7, 150); F('#b4b8b4', a, 0, 2, 150); F('#6c7171', a + 5, 0, 2, 150); for (let q = 118; q < 142; q += 8) { F('#c9a53c', a, q, 7, 4); F('#33373a', a, q + 4, 7, 4); } F('#666b6b', a - 14, 5, 36, 2); F('#7c8280', a + 7, 10, 13, 20); F('#a3a8a4', a + 7, 10, 3, 20); }
  F('#7d8281', 1396, 60, 3, 88); F('#3f7a5c', 1398, 62, 58, 16); F('#e8ebe4', 1399, 63, 56, 1); { const t = pixText('雨安街', 13, '#f0f2ea', '', false, SANS, 700); x.drawImage(t, 1427 - t.width / 2 | 0, 61); }
  for (const [a, b] of [[-200, 412], [412, 944], [944, 1544], [1544, 2000]]) for (let k = 0; k < 4; k++) for (let q = Math.max(0, a); q < Math.min(WORLD, b); q++) F('#33393d', q, 5 + k * 3 + Math.sin((q - a) / (b - a) * Math.PI) * (12 + k * 5), 1, 1);
  // 濕柏油：綠色標線人行道、紅線、停車格、柔和倒影
  bgFloor = mkC(WORLD, VH - HORIZON); x = gx = bgFloor.getContext('2d'); const fh = VH - HORIZON; grad(0, 0, WORLD, fh, '#646b70', '#565d63'); F('#5d7d6d', 0, 2, WORLD, 17); F('#d8dad2', 0, 19, WORLD, 1); F('#a8504a', 0, 0, WORLD, 2);
  x.fillStyle = '#d8dad2'; for (const [a, n] of [[604, 6], [1216, 6]]) { for (let q = 0; q <= n; q++) for (let y = 4; y < 34; y++) x.fillRect(a + q * 27 + (y - 4) * 1.5 - 22 | 0, y, 2, 1); F('#d8dad2', a - 22, 4, n * 27, 1); F('#d8dad2', a + 23, 33, n * 27 + 2, 1); }
  x.globalAlpha = .55; for (let k = 0; k < 6; k++) for (let y = 22; y < fh; y++) F('#d3d6d0', 1000 + k * 32 - (y - 60) * .35, y, 17, 1); x.globalAlpha = .6; for (let a = 30; a < WORLD; a += 170) if (a < 860 || a > 1220) for (let q = 0; q < 3; q++) F('#d3d6d0', a - q, 72 + q, 74, 1); x.globalAlpha = 1;
  for (let k = 0; k < 6; k++) { x.save(); x.globalAlpha = .075; x.translate(0, fh * .98 + k * 6); x.scale(1, -fh * (1 + k * .06) / HORIZON); x.drawImage(inC, 0, 0); x.drawImage(bgNear, 0, 0); x.restore(); }
  for (let i = 0; i < 7000; i++) { const y = r() * fh; F(r() < .5 ? '#454c5230' : '#c3cccf1c', r() * WORLD, y, 3 + r() * 10 * (y / fh + .4), 1); }
  for (let i = 0; i < 16; i++) { const a = r() * WORLD, b = 40 + r() * 70, w = 26 + r() * 40; for (let y = -5; y <= 5; y++) { const q = Math.sqrt(1 - y * y / 30) * w; F('#a9b3b838', a - q, b + y, q * 2, 1); } } // 積水
  for (const [a, b] of [[250, 78], [880, 58], [1390, 84]]) for (let y = -6; y <= 6; y++) { const w = Math.sqrt(36 - y * y) * 3.4; F(Math.abs(y) > 4 ? '#7d8487' : y % 2 ? '#4a5055' : '#6a7175', a - w, b + y, w * 2, 1); }
  // 地面縱深：遠處偏亮帶霧、近處壓暗
  grad(0, 0, WORLD, 34, '#c3cacb40', '#c3cacb00'); grad(0, fh - 46, WORLD, 46, '#1c222600', '#1c222670');
  // 前景剪影：護欄、電線（捲動比角色快）
  bgFront = mkC(2300, VH); x = gx = bgFront.getContext('2d'); const D0 = '#1d2327', D1 = '#2a3236';
  for (const [a, w] of [[60, 230], [1000, 180], [1760, 260]]) { F(D0, a, 246, w, 4); F(D1, a, 246, w, 1); F(D0, a, 260, w, 3); for (let q = 0; q <= w; q += 44) { F(D0, a + q, 242, 6, 30); F(D1, a + q, 242, 1, 30); } }
  for (let k = 0; k < 2; k++) for (let q = 0; q < 2300; q++) F('#3a4348', q, 1 + k * 4 + Math.abs(Math.sin(q * .0042 + k)) * 14, 1, 1);
}
/* 真透視的街道：消失點在畫面中央 */
const fog = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], t)).toString(16).padStart(2, '0')).join(''); };
const FOGW = Array.from({ length: 25 }, (_, i) => [fog('#6d7370', '#a9b0b1', i / 24), fog('#51585a', '#a0a8aa', i / 24), fog('#7c827e', '#b3b9b8', i / 24), fog('#3c4447', '#98a0a3', i / 24)]);
function drawStreet() {
  const vx = W / 2, Rr = (x, y, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
  cx.drawImage(bgMid, -Math.round(cam * .4) - 10, INDOOR ? 0 : 4); if (INDOOR && !stDry()) rain(false);
  for (const [a, b] of ALLEY) { // 巷子：兩側牆面往消失點收
    const XL = a - cam, XR = b - cam; if (XR < -4 || XL > W + 4) continue; cx.save(); cx.beginPath(); cx.rect(XL, 0, b - a, HORIZON); cx.clip();
    const N = 24, vy = 104, pj = (x, s) => vx + (x - vx) * s, py = (y, s) => vy + (y - vy) * s, sk = i => 1 / (1 + i * .055), se = sk(N);
    Rr(pj(XL, se), py(150, se), (XR - XL) * se, 60, '#a3aaab'); // 盡頭起霧的路口
    Rr(pj(XL, se) + 4, py(150, se) - 26, 6, 26, '#949c9e'); Rr(pj(XL, se) + 14, py(150, se) - 20, 9, 20, '#8c9597');
    for (let i = N - 1; i >= 0; i--) { const s0 = sk(i), s1 = sk(i + 1), y0 = py(150, s0), y1 = py(150, s1); Rr(pj(XL, s0) - 40, y1, (XR - XL) * s0 + 80, y0 - y1 + 1, FOGW[i][i % 3 ? 1 : 0]); if (i % 4 === 1) Rr(pj(lerp(XL, XR, .4), s0), y1, (XR - XL) * .22 * s0, 1, '#c3cacb');
      for (const [X, side] of [[XL, 0], [XR, 1]]) { const xa = pj(X, s0), xb = pj(X, s1); if (side ? xb >= xa : xb <= xa) continue; const l = Math.min(xa, xb), w = Math.abs(xb - xa) + 1, H0 = (side ? 14 : -10) + (i > 11 ? 22 : 0), c = FOGW[i]; Rr(l, py(H0, s0), w, py(150, s0) - py(H0, s0), c[side ? 2 : 0]); if (i % 5 === 2 || i % 5 === 3) for (const h of [26, 70]) Rr(l, py(h, s0), w, 24 * s0, c[3]); if (i % 7 === 5) { Rr(l, py(52, s0), w + 3 * s0, 11 * s0, c[2]); Rr(l, py(56, s0), w + 2 * s0, 4 * s0, c[3]); } if (i % 6 === 0) Rr(l, py(H0, s0), Math.max(1, w * .3), py(150, s0) - py(H0, s0), c[1]); }
      if (i === 5 || i === 13) { const L = pj(XL, s0), Q = pj(XR, s0), y = py(34, s0); Rr(L, y, Q - L, 1, '#3c4447'); for (let q = 0; q < 4; q++) Rr(lerp(L, Q, .16 + q * .2), y, 7 * s0, (11 + q % 2 * 5) * s0, ['#b9807c', '#d3d3c8', '#7893a8', '#c2ad7c'][q]); } }
    Rr(XL, 0, 4, HORIZON, '#1c222655'); Rr(XR - 4, 0, 4, HORIZON, '#1c222655'); cx.restore();
  }
  SHOPX.forEach(([X, w], i) => { // 騎樓：店面退到柱子後面一個走道深
    const L = X + 14 - cam, w0 = w - 28; if (L > W || L + w0 < 0) return; cx.save(); cx.beginPath(); cx.rect(L, 62, w0, 84); cx.clip(); const s = .84, pj = x => vx + (x - vx) * s, a = pj(L), b = pj(L + w0), t = 71, f = 133;
    Rr(L, 62, w0, 84, '#30373a'); // 側牆
    for (let k = 0; k < 9; k++) { const q = k / 9, y = lerp(62, t, q), g = lerp(1, s, q); Rr(vx + (L - vx) * g, y, w0 * g, 2, fog('#2a3134', '#4c5558', q)); } for (let k = 0; k <= 13; k++) { const q = k / 13, y = lerp(146, f, q), g = lerp(1, s, q); Rr(vx + (L - vx) * g, y - 1, w0 * g, 2, fog('#8b918e', '#565d5e', q)); }
    for (let k = 0; k <= 9; k++) { const x0 = L + w0 * k / 9; for (let q = 0; q < 13; q++) Rr(vx + (x0 - vx) * lerp(1, s, q / 13), 145 - q, 1, 1, '#5d6464'); } for (const q of [3, 8]) Rr(vx + (L - vx) * lerp(1, s, q / 13), 145 - q, w0 * lerp(1, s, q / 13), 1, '#666d6c');
    cx.drawImage(bgIn, X + 14, 62, w0, 84, Math.round(a), t, Math.round(b - a), f - t); for (const l of bgIn.tag || []) if (l.r === X + 14) cx.drawImage(l.c, Math.round(Math.round(a) + l.x / w0 * (b - a) - l.c.width / 2), Math.round(t + (l.y - 62) / 84 * (f - t) - l.c.height / 2)); Rr(a, t, 1, f - t, '#14181a'); Rr(b - 1, t, 1, f - t, '#14181a'); Rr(a, f - 1, b - a, 2, '#1c2225');
    if (LIT[i]) for (let k = 0; k < Math.round(w0 / 58); k++) { const x = vx + (L + 30 + k * 56 - vx) * .93; Rr(x - 11, 66, 22, 2, '#f2f5ec'); Rr(x - 15, 68, 30, 3, '#f2f5ec33'); }
    for (let k = 0; k < 5; k++) Rr(L, 62 + k * 2, w0, 2, `rgba(16,20,22,${.42 - k * .08})`); cx.restore();
  });
  cx.drawImage(bgNear, -cam, 0); if (stage === 4 && ST.gold) { ST.gold = Math.min(1, ST.gold + .008); [796, 836, 932, 972].forEach((a, m) => seam(cx, m, a - cam, 38, ST.gold, (x, y, q) => Rr(x, y, 1, 1, q))); }
  for (const [X, w] of SHOPX) for (const q of [14, w - 14]) { const x = X + q - cam, d = (vx - x) * .045; if (x > -10 && x < W + 10 && (q === 14 ? d > 0 : d < 0)) Rr(Math.min(x, x + d), 62, Math.abs(d), 84, '#4c5354'); } // 柱子側面
}
function drawFront() { if (INDOOR && ST.talk) return; cx.drawImage(bgFront, -Math.round(cam * 1.38), 0); }
