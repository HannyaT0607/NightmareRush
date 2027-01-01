// school.js：關卡資料與校園場景
const STAGES = [
  { n: '雨夜街道', w: ['nnf', 'un2r4', 's!n3n1', 'b2f4u', 'm!r4s!f1n3', 'HW'], boss: '路人夫妻' },
  { n: '夜間校園', w: ['ck4n', 'kd1!c2', 'j3c!k4', 'd!k1j2c3', 'b!j3d1!k2', 'T'], boss: '導師' },
  { n: '沒有人的辦公室', w: ['oon', 'ooo'], boss: '' }, { n: '四樓', w: ['vl', 'vlv'], boss: '' }, { n: '診間', w: [], boss: '' }, { n: '星期一', w: [], boss: '' },
];
const SCHOOL = [['sign', 600, 172, 4], ['sign', 800, 172, 5], ['ac', 330, 172], ['ac', 1060, 172], ['ext', 196, 182], ['ext', 1010, 184], ['vend', 700, 170], ['box', 1130, 171], ['scoot', 1262, 180, 5], ['scoot', 1288, 181, 6], ['scoot', 1314, 180, 7], ['scoot', 1340, 181, 5],
  ['desk', 70, 194], ['desk', 372, 188], ['desk', 404, 198], ['desk', 880, 196], ['desk', 912, 188], ['cone', 540, 238], ['cone', 1440, 228], ['cone', 1480, 206]];
let stage = 0; const LAY = [], STREET = LAYOUT.slice();
function useStage(i) {
  if (typeof RF === 'object' && i !== stage) rfSet(-1);
  stage = i; INDOOR = i > 1; if (!LAY[0]) LAY[0] = { bgMid, bgNear, bgFloor, bgIn, bgFront, ALLEY, SHOPX, LIT }; if (i && !LAY[i]) { [0, buildSchool, buildOffice, buildHome, buildClinic, () => buildOffice(1)][i](); LAY[i] = { bgMid, bgNear, bgFloor, bgIn, bgFront, ALLEY, SHOPX, LIT }; }
  ({ bgMid, bgNear, bgFloor, bgIn, bgFront, ALLEY, SHOPX, LIT } = LAY[i]); LAYOUT = [STREET, SCHOOL, OFFICE, HOME, CLINIC, OFFICE][i]; if (typeof setAmb === 'function') setAmb();
}
function schoolSprites() {
  SPR.scoot.push(bicycle('#3f6f8a'), bicycle('#8a4a44'), bicycle('#b9b9ae'));
  const sign = (t, b, f) => { const h = t.length * 18 + 10; return spr(26, h + 6, x => { F('#3a3d42', 11, 0, 2, 6); F('#2c2e33', 0, 5, 26, h + 1); F(b, 2, 7, 22, h - 3); F('#ffffff50', 2, 7, 22, 2); F('#00000028', 20, 7, 4, h - 3); x.drawImage(pixText(t, 16, f, '', true, SANS, 700), 2, 8); }); };
  SPR.sign.push(sign('福利社', '#c79a42', '#4a2018'), sign('保健室', '#d8dcd8', '#a03a3a'));
  SPR.desk = spr(30, 28, () => { F('#7a5a3a', 0, 2, 30, 4); F('#b08a5a', 0, 0, 30, 3); F('#d0ac7a', 1, 0, 28, 1); F('#6f7a80', 2, 6, 26, 6); F('#4c555a', 4, 7, 22, 4); F('#e8e4d4', 8, 7, 9, 2); F('#8d979c', 2, 12, 2, 16); F('#8d979c', 26, 12, 2, 16); F('#5d666b', 7, 12, 2, 13); F('#5d666b', 21, 12, 2, 13); F('#5d666b', 4, 22, 22, 1); });
  SPR.ext = spr(14, 34, () => { F('#22262a', 3, 0, 8, 3); F('#c9ced0', 6, 3, 3, 4); F('#22262a', 11, 2, 2, 14); F('#7d2622', 1, 7, 12, 27); F('#b83a32', 2, 7, 10, 26); F('#e07a6a', 3, 9, 2, 22); F('#ece8dc', 3, 16, 8, 8); F('#b83a32', 5, 18, 4, 1); F('#444', 5, 20, 4, 1); });
  SPR.ball = spr(13, 13, () => { for (let y = -6; y <= 6; y++) { const w = Math.round(Math.sqrt(42 - y * y)); F(y < -2 ? '#e08a48' : y > 3 ? '#9a4c22' : '#c9702f', 6 - w, 6 + y, w * 2 + 1, 1); } F('#3a1c10', 0, 6, 13, 1); F('#3a1c10', 6, 0, 1, 13); F('#3a1c10', 2, 2, 1, 9); F('#3a1c10', 10, 2, 1, 9); F('#ffd0a0', 3, 2, 2, 1); });
  SPR.chalk = spr(11, 4, () => { F('#9aa29e', 0, 0, 11, 4); F('#ffffff', 0, 1, 10, 2); });
  SPR.slip = spr(20, 9, () => { F('#1c2226', 0, 3, 20, 6); F('#e8ecee', 1, 4, 18, 3); F('#b8c0c4', 1, 7, 18, 1); F('#2c4f7c', 9, 0, 8, 5); F('#4a78b0', 10, 1, 6, 3); });
  SPR.veg = spr(15, 14, () => { for (let y = -6; y <= 6; y++) { const w = Math.round(Math.sqrt(48 - y * y)); F(y < 0 ? '#a8c888' : '#7aa05c', 7 - w, 7 + y, w * 2, 1); } F('#5f8848', 3, 4, 1, 6); F('#d8ecc0', 6, 2, 2, 9); F('#d8ecc0', 4, 6, 7, 1); F('#5f8848', 11, 4, 1, 6); });
}
function buildSchool() {
  const r = seeded(41); let x; ALLEY = []; SHOPX = [[0, 200], [200, 200], [400, 200], [600, 200], [800, 200], [1000, 200]]; LIT = ['', '#d8f0e8', '#ffe0b0', '#ffd8a0', '#dce8ff', ''];
  const tree = (a, b, s, c) => { F(c[0], a - 2 * s, b - 34 * s, 4 * s, 34 * s); for (let q = 0; q < 46; q++) { const g = r() * TAU, d = Math.sqrt(r()) * 22 * s, w = (5 + r() * 8) * s; F(c[1 + (r() * 2 | 0) + (Math.sin(g) < -.2 ? 1 : 0)], a + Math.cos(g) * d * 1.25 - w / 2, b - 46 * s + Math.sin(g) * d * .8, w, w * .55); } };
  // 中景：對面校舍、操場邊的樹、照明燈
  bgMid = mkC(1300, HORIZON); x = gx = bgMid.getContext('2d');
  for (const [a, w, h] of [[40, 330, 74], [470, 250, 92], [830, 380, 70]]) { const y = 138 - h; F('#8d9592', a, y, w, h); F('#a7aeaa', a, y, w, 2); F('#6f7876', a + w - 8, y, 8, h); for (let f = 0; f < 3; f++) { const v = y + 8 + f * (h / 3); F('#5d676a', a + 4, v, w - 16, h / 3 - 13); F('#a7aeaa', a, v + h / 3 - 13, w, 4); for (let q = a + 14; q < a + w - 12; q += 22) { F('#8d9592', q, v, 4, h / 3 - 12); if (r() < .13) F('#d8cfa0', q + 6, v + 3, 12, 8); } } F('#9aa29f', a + w * .4, y - 14, 34, 14); F('#7d8684', a + w * .4 + 26, y - 14, 8, 14); }
  for (let q = 0; q < 12; q++) tree(20 + q * 112 + r() * 40, 146, .8 + r() * .5, ['#4d5450', '#5c6b60', '#697a6c', '#778879']);
  for (const a of [430, 1000]) { F('#6f7876', a, 18, 3, 124); F('#6f7876', a - 12, 16, 27, 3); for (let q = 0; q < 4; q++) F('#e8ead8', a - 11 + q * 7, 11, 5, 5); } grad(0, 0, 1300, HORIZON, '#a9b1b300', '#a9b1b370'); F('#7f8a80', 0, 138, 1300, 14);
  // 走廊內側
  bgIn = mkC(WORLD, HORIZON); x = gx = bgIn.getContext('2d');
  SHOPX.forEach(([X], i) => {
    const a = X + 14, w = 172, win = (q, y, ww, h, lit) => { F('#c3c9c6', a + q - 2, y - 2, ww + 4, h + 4); F(lit ? '#b9d8cc' : '#2b3539', a + q, y, ww, h); if (lit) { grad(a + q, y, ww, h, '#d8ece0', '#8fb0a4'); } else F('#3d4a50', a + q + 2, y + 1, 6, h - 2); for (let k = ww / 3; k < ww; k += ww / 3) F('#c3c9c6', a + q + k, y, 2, h); }, plate = t => { const c = pixText(t, 12, '#c9cbc4', '', false, SANS, 700), q = mkC(48, 14), y = q.getContext('2d'); y.fillStyle = '#2a4257'; y.fillRect(0, 0, 48, 14); y.drawImage(c, 24 - (c.width >> 1), -2); roomTag(bgIn, a, 86, 72, q); };
    F('#8f9a92', a, 62, w, 84); F('#5d7a6c', a, 112, w, 34); F('#d0d6d0', a, 111, w, 1); F('#4a6256', a, 142, w, 4);
    if (i < 2) { const l = i === 1; win(6, 82, 58, 28, l); win(108, 82, 58, 28, l); F('#c3c9c6', a + 70, 80, 32, 66); F(l ? '#7fa294' : '#33413c', a + 72, 82, 28, 64); F(l ? '#d0e4da' : '#26302f', a + 76, 86, 20, 20); F('#c9a53c', a + 94, 116, 3, 4);
      if (l) { F('#2f5a48', a + 112, 86, 34, 14); F('#8a6a44', a + 112, 100, 34, 1); F('#ffffff70', a + 115, 89, 16, 1); F('#ffffff50', a + 115, 93, 22, 1); for (let q = 0; q < 4; q++) F('#5d6c64', a + 8 + q * 14, 102, 11, 8); F('#ffffff', a + 10, 84, 20, 1); F('#ffffff', a + 38, 84, 20, 1); } plate(l ? '一〇二' : '一〇一'); F('#a8855a', a + 8, 118, 44, 18); F('#c8a878', a + 9, 119, 42, 1); for (let q = 0; q < 6; q++) F(['#e8e4d4', '#c86a5a', '#d8c070', '#7aa0b8'][r() * 4 | 0], a + 11 + q * 7, 121 + r() * 4, 5, 7); }
    else if (i === 2) { grad(a, 62, w, 84, '#a5adad', '#8b948f'); F('#7f8987', a + 20, 92, 60, 40); for (let q = 0; q < 5; q++) F('#5f696b', a + 24 + q * 11, 98, 7, 9); for (let q = 0; q < 5; q++) F(q === 2 ? '#d8cfa0' : '#5f696b', a + 24 + q * 11, 114, 7, 9); for (const q of [100, 132, 160]) tree(a + q, 136, .62, ['#4d5450', '#56655a', '#637466', '#718274']); F('#6d7a70', a, 132, w, 14); F('#c9ccc4', a, 136, w, 1); for (const q of [0, w - 10]) { F('#7c8380', a + q, 62, 10, 84); F('#6b4438', a + q, 118, 10, 28); } }
    else if (i === 3) { grad(a, 62, w, 84, '#c8a878', '#5a4030'); for (let s = 0; s < 3; s++) { F('#7a5a3c', a + 6, 84 + s * 14, 84, 2); for (let q = 0; q < 14; q++) F(['#c85a4a', '#e0b850', '#5a9a70', '#4a80b0', '#e8e0d0'][r() * 5 | 0], a + 7 + q * 6, 76 + s * 14, 5, 8); } F('#8a6a48', a, 122, 100, 24); F('#d8b888', a, 121, 100, 2); F('#e8e0c8', a + 12, 126, 30, 11); F('#b04a3c', a + 15, 129, 22, 1); F('#b04a3c', a + 15, 132, 16, 1); F('#dfe6e4', a + 112, 76, 40, 70); F('#5a8aa0', a + 115, 80, 34, 56); for (let s = 0; s < 4; s++) for (let q = 0; q < 6; q++) F(['#e8f0e8', '#d86a5a', '#e0c050', '#6ab080'][r() * 4 | 0], a + 117 + q * 5, 83 + s * 13, 4, 9); F('#3a2c26', a + 62, 92, 11, 30); F('#3a2c26', a + 63, 84, 9, 9); }
    else if (i === 4) { F('#b9c4c4', a, 62, w, 50); win(6, 82, 70, 28, 1); for (let q = 0; q < 12; q++) F(q % 2 ? '#eef2ee' : '#cfd8d4', a + 7 + q * 5, 82, 5, 28); F('#c3c9c6', a + 88, 80, 32, 66); F('#e4e8e4', a + 90, 82, 28, 64); F('#c0483c', a + 101, 88, 6, 16); F('#c0483c', a + 96, 93, 16, 6); win(130, 82, 36, 28, 1); F('#e4e8e4', a + 132, 98, 32, 12); plate('保健室'); }
    else { win(6, 82, 58, 28, 0); win(108, 82, 58, 28, 0); F('#e0c070', a + 30, 98, 9, 5); F('#c3c9c6', a + 70, 80, 32, 66); F('#4a3a30', a + 72, 82, 28, 64); F('#c9a53c', a + 94, 116, 3, 4); plate('教務處'); F('#2f5a48', a + 8, 116, 52, 22); F('#a8855a', a + 7, 115, 54, 1); F('#a8855a', a + 7, 138, 54, 1); for (let q = 0; q < 4; q++) F('#ffffff60', a + 12, 120 + q * 4, 16 + r() * 26, 1); F('#e4e2d8', a + 122, 118, 13, 17); F('#e4e2d8', a + 140, 116, 13, 17); F('#b04a3c', a + 124, 120, 9, 2); }
    grad(a, 62, w, 84, '#1a202430', '#1a202470');
  });
  { const im = x.getImageData(0, 62, WORLD, 84), d = im.data; for (let i = 0; i < d.length; i += 4) { const g = d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15; for (let k = 0; k < 3; k++) d[i + k] = (d[i + k] * .7 + g * .3) * .86 + [14, 18, 20][k]; } x.putImageData(im, 0, 62); }
  // 近景：校舍立面
  bgNear = mkC(WORLD, HORIZON); x = gx = bgNear.getContext('2d'); F('#424c4f', 0, 0, 1204, 30);
  SHOPX.forEach(([X], i) => {
    for (const q of [20, 74, 128]) { F('#a9b0ad', X + q, 0, 48, 22); F(i === 4 && q === 74 ? '#cfc48c' : '#2c363a', X + q + 2, 0, 44, 20); F('#a9b0ad', X + q + 23, 0, 2, 20); F('#465359', X + q + 4, 0, 7, 19); } F('#2e3639', X, 22, 200, 6);
    F('#b3b5ab', X, 27, 200, 32); F('#d3d5cb', X, 27, 200, 2); F('#8e9189', X, 55, 200, 4); for (let q = 0; q < 200; q += 5) for (let b = 32; b < 54; b += 4) F(['#93a99c', '#8aa194', '#9db2a5'][r() * 3 | 0], X + q, b, 4, 3); F('#666b6b', X, 59, 200, 4); F('#c3c7c3', X, 59, 200, 1);
    for (let q = 0; q < 9; q++) F('#3f454626', X + r() * 196, 29, 2 + r() * 3, 8 + r() * 22);
    for (let q = 0; q < 3; q++) if (r() < .7) { const a = X + 24 + r() * 150; F('#8a5a44', a, 23, 8, 5); F('#5d7a56', a - 3, 16, 13, 8); F('#7a9a6c', a, 14, 6, 4); }
    if (i === 2) { F('#3a4245', X + 26, 32, 148, 23); F('#d8d4c4', X + 28, 34, 144, 19); const t = pixText('雨安高中', 17, '#5a3028', '', false, SANS, 900); x.drawImage(t, X + 100 - (t.width >> 1), 32); } else { const t = '禮義＿廉恥＿'[i]; if (t !== '＿') { for (let y = -11; y <= 11; y++) { const w = Math.round(Math.sqrt(124 - y * y)); F('#e0ddd0', X + 100 - w, 43 + y, w * 2, 1); if (Math.abs(y) < 10) F('#3f6080', X + 100 - w + 2, 43 + y, w * 2 - 4, 1); } const c = pixText(t, 15, '#f2f2ea', '', false, SANS, 900); x.drawImage(c, X + 100 - (c.width >> 1), 32); } }
    x.clearRect(X + 14, 63, 172, 82); for (const q of [0, 186]) { F('#a5a79d', X + q, 0, 14, 146); F('#c6c8be', X + q, 0, 3, 146); F('#7c7f77', X + q + 11, 0, 3, 146); for (let b = 112; b < 146; b += 4) { F('#5a3830', X + q, b, 14, 4); for (let k = 0; k < 14; k += 7) F(r() < .5 ? '#8a584a' : '#7c4e42', X + q + k + (b % 8 ? 0 : -3), b, 6, 3); } if (r() < .5) { F('#e4e2d8', X + q + 3, 84, 8, 12); F('#b04a3c', X + q + 4, 86, 6, 2); F('#777', X + q + 4, 90, 6, 1); } }
  });
  // 右側操場：矮牆、鐵絲網、司令台、升旗桿、籃框、老榕樹
  F('#7c7f77', 1200, 0, 5, 146); for (let a = 1206; a < WORLD; a += 5) for (let b = 84; b < 128; b += 5) F('#8d969455', a + (b % 10 ? 0 : 2), b, 1, 3); for (let a = 1206; a < WORLD; a += 66) { F('#7f8886', a, 80, 3, 66); F('#a9b0ad', a, 80, 1, 66); } F('#9aa29f', 1206, 80, 394, 2); F('#9a9c92', 1206, 126, 394, 20); F('#bcbeb4', 1206, 126, 394, 2); for (let a = 1206; a < WORLD; a += 14) F('#7f8279', a, 129, 1, 16);
  { F('#6b706c', 1244, 38, 168, 8); F('#9fa49c', 1240, 34, 176, 6); F('#c6cac0', 1240, 34, 176, 1); F('#565d5b', 1254, 46, 148, 62); F('#4a5250', 1254, 46, 148, 8); for (const q of [1254, 1392]) { F('#a5a79d', q, 46, 10, 62); F('#c6c8be', q, 46, 2, 62); } F('#7a3a34', 1270, 52, 116, 14); const t = pixText('友愛互助', 13, '#f0e2b8', '', false, SANS, 700); x.drawImage(t, 1328 - (t.width >> 1), 50); F('#8a5a3c', 1316, 84, 24, 24); F('#aa7a54', 1314, 82, 28, 4); F('#8e9189', 1236, 108, 184, 38); F('#b3b5ab', 1236, 108, 184, 3); for (let q = 0; q < 184; q += 8) for (let b = 114; b < 144; b += 6) F(r() < .5 ? '#93a99c' : '#879d90', 1236 + q, b, 7, 5); for (let q = 0; q < 4; q++) { F('#a9aba1', 1300 - q * 0, 122 + q * 6, 56, 3); F('#6f726b', 1300, 125 + q * 6, 56, 3); } }
  F('#9aa29f', 1452, 0, 4, 146); F('#c6cac6', 1452, 0, 1, 146); for (let b = 0; b < 130; b += 3) F('#6f7775', 1458 + Math.sin(b * .03) * 3, b, 1, 2); F('#8e9189', 1442, 138, 24, 8);
  F('#5f6866', 1506, 40, 5, 106); F('#5f6866', 1494, 52, 14, 3); F('#e4e6de', 1478, 22, 34, 26); F('#8d9592', 1478, 46, 34, 2); F('#b04a3c', 1488, 31, 14, 1); F('#b04a3c', 1488, 41, 14, 1); F('#b04a3c', 1488, 31, 1, 11); F('#b04a3c', 1501, 31, 1, 11); F('#c9622f', 1486, 49, 16, 2); for (let q = 0; q < 5; q++) F('#d8dcd6', 1487 + q * 3.4, 51, 1, 10);
  { const T0 = ['#3f3a34', '#4c5c4c', '#5a6c58', '#6a7e66']; F('#3f3a34', 1562, 60, 18, 86); F('#5a5248', 1563, 60, 4, 86); for (let q = 0; q < 6; q++) F('#4a443c', 1548 + q * 9, 58, 1, 30 + r() * 40); for (let q = 0; q < 120; q++) { const g = r() * TAU, d = Math.sqrt(r()) * 46, w = 8 + r() * 10; F(T0[1 + (r() * 3 | 0)], 1570 + Math.cos(g) * d * 1.3 - w / 2, 34 + Math.sin(g) * d * .75, w, w * .5); } }
  handmade(bgNear, 1, 2200, r); gx = x;
  grad(0, 144, WORLD, 7, '#a3a7a4', '#7d8281'); F('#c6cac6', 0, 144, WORLD, 1); for (let a = 0; a < WORLD; a += 20) F('#80858433', a, 145, 1, 6); F('#4b5053', 0, 151, WORLD, 1);
  // 地面：排水溝、磨石子連鎖磚，右半是球場與跑道
  bgFloor = mkC(WORLD, VH - HORIZON); x = gx = bgFloor.getContext('2d'); const fh = VH - HORIZON; grad(0, 0, WORLD, fh, '#6d7371', '#5b6262'); F('#4a5152', 0, 3, WORLD, 7); for (let a = 0; a < WORLD; a += 4) F('#7f8785', a, 4, 2, 5);
  for (let j = 0, y = 14; y < fh; j++) { const h = 7 + j * 1.6; for (let a = -40; a < 1180; a += 26 + j * 5) { const sl = (y - 14) * .18; F('#00000018', a + (j % 2) * (13 + j * 2) - sl, y, 1, h); if (r() < .16) F(r() < .5 ? '#ffffff0c' : '#0000000e', a + (j % 2) * (13 + j * 2) - sl + 1, y, 25 + j * 5, h); } F('#00000020', 0, y, 1190, 1); y += h; }
  for (let y = 11; y < fh; y++) { const L = 1186 - y * .4; F(y < 84 ? '#4f6d63' : '#7a4e44', L, y, WORLD - L, 1); F('#d8dad2', L, y, 2, 1); } F('#d8dad2', 1180, 18, 420, 1); F('#d8dad2', 1155, 84, 445, 2); F('#d8dad2', 1150, 104, 450, 1);
  for (let q = 0; q < 300; q++) { const g = q / 300 * TAU, a = 1500 + Math.cos(g) * 92, b = 40 + Math.sin(g) * 30; if (b > 18) F('#d8dad2', a, b, 2, 1); } for (let y = 18; y < 48; y++) { F('#d8dad2', 1466 - y * .2, y, 1, 1); F('#d8dad2', 1530 - y * .2, y, 1, 1); } F('#d8dad2', 1457, 48, 64, 1);
  for (let k = 0; k < 6; k++) { x.save(); x.globalAlpha = .075; x.translate(0, fh * .98 + k * 6); x.scale(1, -fh * (1 + k * .06) / HORIZON); x.drawImage(bgIn, 0, 0); x.drawImage(bgNear, 0, 0); x.restore(); }
  for (let i = 0; i < 6500; i++) { const y = r() * fh; F(r() < .5 ? '#454c5230' : '#c3cccf1a', r() * WORLD, y, 3 + r() * 10 * (y / fh + .4), 1); }
  for (let i = 0; i < 18; i++) { const a = r() * WORLD, b = 36 + r() * 74, w = 26 + r() * 44; for (let y = -5; y <= 5; y++) { const q = Math.sqrt(1 - y * y / 30) * w; F('#a9b3b838', a - q, b + y, q * 2, 1); } }
  grad(0, 0, WORLD, 34, '#c3cacb40', '#c3cacb00'); grad(0, fh - 46, WORLD, 46, '#1c222600', '#1c222670');
  // 前景：樹枝與花圃剪影
  bgFront = mkC(2300, VH); x = gx = bgFront.getContext('2d'); const D0 = '#1a2222', D1 = '#263130';
  for (const [a, w] of [[40, 210], [900, 260], [1700, 300]]) { for (let q = 0; q < w; q += 5) F(r() < .5 ? D0 : D1, a + q, 252 - r() * 10, 9, 20); F(D0, a - 4, 262, w + 14, 8); }
  for (const [a, w] of [[-20, 190], [760, 150], [1500, 240]]) for (let q = 0; q < 70; q++) { const d = r(); F(r() < .6 ? D0 : D1, a + d * w, r() * 20 * Math.sin(d * Math.PI) - 2, 10 + r() * 12, 5); }
}
