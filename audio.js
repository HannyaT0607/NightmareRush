// audio.js：音效。全部在瀏覽器裡即時合成，不載入音檔。
// 想調聲音就改 SND 裡的配方；每個聲音先算成緩衝再播放，手機上很省。
const SR = 32000;
/* ───────── 合成工具 ───────── */
const Syn = {
  buf: d => new Float32Array(Math.ceil(d * SR)),
  // 濾波噪音：f 為 [起,迄] 或 [起,中,迄] 截止頻率；ty: lp / bp / hp
  noise(b, t0, d, { f = [1000, 1000], q = 1, g = 1, a = .002, k = 5, ty = 'bp', am }) {
    const n0 = t0 * SR | 0, n = d * SR | 0; let lo = 0, bd = 0; const R0 = 1 / q;
    for (let i = 0; i < n && n0 + i < b.length; i++) {
      const u = i / n, s = i / SR, fc = f.length === 3 ? (u < .4 ? f[0] * Math.pow(f[1] / f[0], u / .4) : f[1] * Math.pow(f[2] / f[1], (u - .4) / .6)) : f[0] * Math.pow(f[1] / f[0], u), w = 2 * Math.sin(Math.PI * Math.min(fc, SR * .155) / SR);
      const x = Math.random() * 2 - 1; lo += w * bd; const hi = x - lo - R0 * bd; bd += w * hi; const e = Math.min(1, s / a) * Math.exp(-k * u) * (1 - u); b[n0 + i] += (ty === 'lp' ? lo : ty === 'hp' ? hi : bd * R0) * g * e * (am ? am(s) : 1);
    } return b;
  },
  tone(b, t0, d, { f = [200, 100], g = 1, a = .001, k = 5, wave = 'sin', c = 1, vib = 0, vr = 6 }) {
    const n0 = t0 * SR | 0, n = d * SR | 0; let ph = 0;
    for (let i = 0; i < n && n0 + i < b.length; i++) { const u = i / n, s = i / SR, fr = f[1] + (f[0] - f[1]) * Math.exp(-u * 5 * c); ph += fr * (1 + vib * Math.sin(s * vr * 6.283)) / SR; const p = ph % 1, v = wave === 'sin' ? Math.sin(p * 6.283) : wave === 'saw' ? p * 2 - 1 : wave === 'sq' ? (p < .5 ? .7 : -.7) : Math.abs(p * 4 - 2) - 1; b[n0 + i] += v * g * Math.min(1, s / a) * Math.exp(-k * u) * (1 - u); } return b;
  },
  modal(b, t0, L, g = 1) { const n0 = t0 * SR | 0; for (const [f, d, a] of L) { const n = Math.min(b.length - n0, d * 6 * SR | 0), w = f * 6.283 / SR, p = Math.random() * .4; for (let i = 0; i < n; i++) b[n0 + i] += Math.sin(w * i + p) * a * g * Math.exp(-i / (d * SR)) * Math.min(1, i / 16); } return b; },
  crackle(b, t0, d, rate, g, f0 = 1500, f1 = 6000) { const n = rate * d | 0; for (let i = 0; i < n; i++) { const u = Math.random(); Syn.modal(b, t0 + u * d, [[f0 + Math.random() * (f1 - f0), .001 + Math.random() * .003, g * (1 - u * .7) * (.3 + Math.random())]]); } return b; },
  drops(b, t0, d, n, g) { for (let i = 0; i < n; i++) { const f = 700 + Math.random() * 1900; Syn.tone(b, t0 + Math.random() * d, .05, { f: [f * .7, f * 1.5], c: .6, g: g * (.3 + Math.random() * .7), k: 4 }); } return b; },
  clip(b, d) { for (let i = 0; i < b.length; i++) b[i] = Math.tanh(b[i] * d); return b; },
  norm(b, p) { let m = 0, dc = 0; for (let i = 0; i < b.length; i++) m = Math.max(m, Math.abs(b[i])); if (m) for (let i = 0; i < b.length; i++) b[i] *= p / m; const n = Math.min(b.length, 200); for (let i = 0; i < n; i++) b[b.length - 1 - i] *= i / n; return b; },
};
const { buf: B_, noise: N_, tone: O_, modal: M_, crackle: CR, drops: DR, clip: CL } = Syn;
const plate = (f, d, g = 1) => [1, 1.51, 2.27, 2.92, 3.88, 5.13, 6.4].map((k, i) => [f * k * (1 + Math.random() * .02), d / (1 + i * .35), g / (1 + i * .55)]);
const bell = (f, d) => [[f, d, 1], [f * 1.004, d * .9, .5], [f * 2.01, d * .6, .5], [f * 2.76, d * .45, .45], [f * 5.4, d * .22, .22]];
const clack = f => [[f, .012, 1], [f * 2.32, .008, .7], [f * 3.9, .005, .4]];               // 拍子木、面具木聲
const taiko = (b, t, f, g, d = .5) => { O_(b, t, d, { f: [f * 1.7, f], c: 3, g, k: 5 }); O_(b, t, d * .6, { f: [f * 4.4, f * 3], c: 3, g: g * .42, k: 6 }); /* 泛音，手機喇叭才聽得到 */ N_(b, t, .05, { f: [1200, 300], ty: 'lp', g: g * .7 }); };
const tsuzumi = (b, t, f, g) => { O_(b, t, .34, { f: [f * .82, f * 1.12], c: 1.1, g, k: 5 }); O_(b, t, .2, { f: [f * 1.9, f * 1.7], g: g * .3, k: 7 }); N_(b, t, .02, { f: [2400, 900], g: g * .6 }); }; // 小鼓「砰」，音高往上揚
const flute = (b, t, d, f0, f1, g) => { O_(b, t, d, { f: [f0, f1], c: .5, g, a: .05, k: 1.6, vib: .012, vr: 5.5 }); O_(b, t, d, { f: [f0 * 2, f1 * 2], c: .5, g: g * .28, a: .06, k: 2 }); N_(b, t, d, { f: [f0 * 1.5, f1 * 1.5], q: 4, g: g * .5, a: .04, k: 1.8 }); };

/* ───────── 音效配方 ─────────
   名稱: [峰值音量, 殘響量, 變化數, 產生函式] */
// 輕擊：短、脆、偏高，一下就收。重擊：先一聲裂開，再沉到底，尾巴拖長
const punch = (b, h) => {
  if (h) { N_(b, 0, .016, { f: [4800, 2400], g: 1.3, k: 1 }); O_(b, .008, .46, { f: [230, 36], c: 2.2, g: 1.25, k: 3.6 }); O_(b, .008, .24, { f: [520, 120], c: 2, g: .55, k: 4 }); N_(b, .012, .3, { f: [2600, 150], ty: 'lp', g: 1.15, k: 3.6 }); M_(b, .03, [[310, .03, .5], [720, .014, .4]]); CL(b, 2.3); }
  else { N_(b, 0, .012, { f: [5000, 3600], g: .7, k: 1 }); O_(b, 0, .055, { f: [430, 190], c: 2, g: .8, k: 4 }); N_(b, 0, .035, { f: [4200, 1800], g: .6, k: 4 }); CL(b, 1.3); }
  return b; };
const ignite = (f0, f1, d, cr) => { const b = B_(d + .1); N_(b, 0, .05, { f: [f1 * 1.3, f0], ty: 'lp', g: .9, a: .006, k: 2 }); N_(b, .012, d, { f: [f0, f1, f0 * .8], q: .9, g: 1, a: .045, k: 2.6 }); N_(b, .012, d, { f: [f0 * .8, f0 * 1.6, f0 * .5], ty: 'lp', g: .9, a: .03, k: 2.4 }); return CR(b, .05, d * .8, cr, .12, 1800, 5000); };
const flame = (f, d, cr, fl) => { let r = 0; const w = s => (r += ((Math.random() - .5) * .5 - r) * .004, .72 + .2 * Math.sin(s * fl * 6.28 + Math.sin(s * 23) * 1.4) + r * 9); const b = N_(B_(d), 0, d, { f: [f, f * 1.7, f * .6], q: .8, g: 1, a: .12, k: 1.7, am: w }); N_(b, 0, d, { f: [f * .5, f * .35], ty: 'lp', g: .8, a: .1, k: 1.7, am: w }); return CR(b, .1, d * .75, cr, .1, 1500, 4800); }; // 火焰的呼呼聲，帶不規則抖動
const SND = {
  swing0: [0.32, .05, 3, () => N_(B_(.16), 0, .15, { f: [700 + Math.random() * 300, 3900, 1500], q: 1.6, a: .04, k: 1.6 })],
  swing1: [0.44, .1, 2, () => { const b = B_(.34); N_(b, 0, .32, { f: [190, 1500, 380], q: 1.5, a: .09, k: 1.4 }); N_(b, .04, .2, { f: [2200, 3600], g: .14, a: .06, k: 2 }); return b; }],
  // 打擊：四張面具用不同的材質，閉著眼睛也分得出來。喜＝木頭「叩」、怒＝低鼓「咚」帶火星、哀＝水「啵」、樂＝竹片「啪」加風
  hit00: [.4, .05, 5, () => { const f = 820 + Math.random() * 160, b = M_(B_(.16), 0, [[f, .026, 1], [f * 1.52, .018, .6], [f * 2.7, .008, .4]]); N_(b, 0, .01, { f: [5200, 3000], g: .8, k: 2 }); O_(b, 0, .05, { f: [330, 200], g: .5, k: 4 }); return CL(b, 1.3); }],
  hit01: [.95, .32, 3, () => { const b = punch(B_(.6), 1); M_(b, 0, [[540, .07, 1.5], [815, .05, 1], [1460, .02, .6]]); M_(b, .05, clack(980), .7); tsuzumi(b, .01, 240 + Math.random() * 40, .9); return CL(b, 1.4); }],
  hit10: [.46, .06, 5, () => { const b = B_(.2); O_(b, 0, .16, { f: [190 + Math.random() * 30, 62], c: 2, g: 1.3, k: 4 }); N_(b, 0, .05, { f: [1300, 380], ty: 'lp', g: 1, k: 3 }); CL(b, 2.2); return CR(b, .02, .13, 130, .2, 1500, 4200); }],
  hit11: [1, .42, 3, () => { const b = punch(B_(1), 1); taiko(b, .01, 50 + Math.random() * 8, 1.4, .75); N_(b, .03, .6, { f: [260, 1100, 200], ty: 'lp', g: .7, a: .05, k: 2.6 }); CL(b, 2); return CR(b, .06, .75, 90, .2); }],
  hit20: [.4, .12, 5, () => { const f = 420 + Math.random() * 160, b = O_(B_(.2), 0, .11, { f: [f, f * 2.3], c: .7, g: 1, k: 3.4 }); N_(b, 0, .09, { f: [2600, 900], q: 1.2, g: .6, k: 4 }); return DR(b, .03, .1, 2, .35); }],
  hit21: [.92, .42, 3, () => { const b = B_(.9); O_(b, 0, .4, { f: [210, 44], c: 2, g: 1.2, k: 4 }); N_(b, 0, .62, { f: [3600, 420], g: 1.2, k: 3.2 }); O_(b, .05, .2, { f: [260, 620], c: .6, g: .6, k: 3 }); CL(b, 1.6); return DR(b, .12, .6, 9, .3); }],
  hit30: [.36, .05, 5, () => { const f = 1900 + Math.random() * 500, b = N_(B_(.14), 0, .025, { f: [6000, 3000], g: .8, k: 3 }); O_(b, 0, .06, { f: [520, 240], c: 1.6, g: .6, k: 4 }); M_(b, 0, [[f, .012, .7], [f * 1.9, .006, .5]]); return N_(b, .01, .1, { f: [1500, 4600], q: 3, g: .5, a: .02, k: 2.5 }); }],
  hit31: [.9, .34, 3, () => { const b = B_(.7); N_(b, 0, .04, { f: [7000, 2600], g: 1.5, k: 2 }); O_(b, 0, .22, { f: [300, 80], c: 2, g: .9, k: 4 }); N_(b, .01, .5, { f: [900, 5200, 1400], q: 2.2, g: 1.2, a: .03, k: 2.4 }); M_(b, .02, [[2350, .05, .5], [3520, .035, .35]]); return CL(b, 1.5); }],
  // 切肉：先一下脆的破口，再一段濕黏的撕開，重擊多一層骨感
  slice0: [.34, .03, 4, () => { const b = B_(.15); N_(b, 0, .03, { f: [5200, 2600], g: 1, k: 2 }); return N_(b, .006, .11, { f: [1900, 620], q: 1.8, g: .9, k: 3, am: s => Math.random() < .5 + .5 * Math.sin(s * 520) ? 1 : .15 }); }],
  slice1: [.5, .06, 3, () => { const b = B_(.26); N_(b, 0, .05, { f: [5200, 1900], g: 1.1, k: 2 }); N_(b, .01, .2, { f: [1500, 380], q: 1.8, g: 1.2, k: 3, am: s => Math.random() < .5 + .5 * Math.sin(s * 400) ? 1 : .1 }); O_(b, .004, .09, { f: [240, 90], g: .7 }); return CL(b, 1.5); }],
  slice2: [.66, .14, 3, () => { const b = B_(.42); N_(b, 0, .07, { f: [5200, 1500], g: 1.2, k: 2 }); N_(b, .014, .32, { f: [1250, 240], q: 1.7, g: 1.5, k: 3, am: s => Math.random() < .5 + .5 * Math.sin(s * 300) ? 1 : .08 }); M_(b, .012, [[540, .014, .9], [1270, .009, .7], [2130, .006, .5]]); M_(b, .034, [[430, .012, .6], [980, .008, .5]]); O_(b, 0, .2, { f: [170, 48], g: 1 }); return CL(b, 1.8); }],
  guard: [.42, .1, 2, () => { const b = B_(.2); O_(b, 0, .1, { f: [300, 140], g: .7 }); N_(b, 0, .05, { f: [2600, 1200], g: .8 }); return M_(b, 0, clack(1500), .5); }],
  wardup: [.5, .4, 1, () => { const b = B_(.9); [392, 587, 880].forEach((f, i) => M_(b, i * .06, plate(f, .16), .6)); return N_(b, 0, .5, { f: [500, 3200], q: 2, g: .4, a: .2, k: 1.5 }); }], // 護盾張開
  wardhit: [.5, .2, 3, () => { const b = M_(B_(.4), 0, plate(980 + Math.random() * 90, .07)); N_(b, 0, .05, { f: [6500, 3000], g: 1, k: 3 }); return O_(b, 0, .07, { f: [340, 150], g: .7 }); }],
  wardbrk: [.95, .5, 1, () => { const b = punch(B_(1.5), 1); for (let i = 0; i < 34; i++) M_(b, Math.pow(Math.random(), 2) * .6, [[1500 + Math.random() * 5200, .012 + Math.random() * .05, .2 + Math.random() * .35]]); M_(b, 0, plate(420, .25), .8); return b; }],
  weak: [.42, .15, 3, () => { const b = O_(B_(.3), 0, .16, { f: [880, 1500], c: .6, g: .5, k: 3 }); N_(b, 0, .12, { f: [5200, 1400], g: .9, k: 3 }); return M_(b, 0, plate(700, .05), .6); }],
  shield: [.5, .2, 2, () => { const b = M_(B_(.6), 0, plate(560 + Math.random() * 40, .11)); return N_(b, 0, .03, { f: [5000, 3000], g: 1.2 }); }],
  brk: [.8, .3, 1, () => { const b = punch(B_(.95), 1); M_(b, 0, plate(330, .2), .8); return CR(b, .04, .7, 70, .25, 900, 5000); }],
  perfect: [.24, .3, 1, () => M_(M_(B_(1), 0, bell(1568, .2)), 0, clack(1900), .4)],
  // 換面：小鼓＋面具木聲＋各自的樂器
  // 換面＝點火：短促的引燃＋一口氣放出來。四張只差在火的性格
  mask0: [.62, .16, 2, () => ignite(420, 2300, .42, 26)],
  mask1: [.7, .18, 2, () => ignite(130, 1100, .55, 46)],
  mask2: [.58, .24, 2, () => ignite(520, 1500, .6, 6)],
  mask3: [.56, .2, 2, () => ignite(620, 3000, .42, 10)],
  aura0: [.3, .16, 2, () => flame(700, .95, 34, 9)],
  aura1: [.4, .18, 2, () => flame(330, 1.15, 60, 7)],
  aura2: [.27, .24, 2, () => flame(560, 1.15, 5, 4)],
  aura3: [.26, .2, 2, () => flame(950, .95, 10, 12)],
  charge1: [.34, .15, 1, () => CR(O_(B_(.5), 0, .45, { f: [60, 105], wave: 'saw', g: .6, a: .03, k: 2.5 }), 0, .4, 60, .3)],
  charge2: [.46, .2, 1, () => { const b = O_(B_(.6), 0, .55, { f: [80, 150], wave: 'saw', g: .6, a: .02, k: 2.5 }); taiko(b, 0, 80, .8, .3); return CR(b, 0, .5, 90, .3); }],
  charge3: [.62, .35, 1, () => { const b = O_(B_(.9), 0, .8, { f: [110, 220], wave: 'saw', g: .5, a: .02, k: 2.4 }); taiko(b, 0, 66, 1.2, .5); M_(b, .02, bell(880, .12), .3); CL(b, 1.5); return CR(b, 0, .8, 130, .3); }],
  boom: [0.74, .5, 2, () => { const b = B_(1.2); O_(b, 0, .7, { f: [140, 30], c: 2.4, g: 1.2, k: 4 }); N_(b, 0, .9, { f: [2400, 90], ty: 'lp', g: 1.2, k: 4 }); CL(b, 2); return CR(b, .1, .8, 50, .18, 500, 2600); }],
  quake: [0.66, .35, 2, () => { const b = B_(.9); taiko(b, 0, 50, 1.3, .6); N_(b, 0, .5, { f: [1500, 120], ty: 'lp', g: 1, k: 4 }); CL(b, 1.8); return CR(b, .05, .6, 80, .25, 300, 2000); }],
  explode: [0.84, .7, 1, () => { const b = B_(2.2); N_(b, 0, .02, { f: [6000, 2000], g: 2, k: 1 }); O_(b, 0, 1, { f: [170, 24], c: 2.2, g: 1.5, k: 3 }); N_(b, 0, 1.9, { f: [3800, 70], ty: 'lp', g: 1.5, k: 5 }); CL(b, 2.4); return CR(b, .2, 1.7, 45, .16, 1200, 6000); }],
  thunder: [.7, .6, 2, () => { const b = B_(2.6); N_(b, 0, .16, { f: [5000, 900], g: 1, k: 4 }); let r = 0; N_(b, .04, 2.5, { f: [700, 60], ty: 'lp', g: 1.7, k: 3.4, am: () => (r += (Math.random() - .5) * .02, r *= .999, .7 + Math.max(-.6, Math.min(.6, r * 3))) }); return CL(b, 1.6); }],
  lamp: [.5, .25, 1, () => { const b = B_(1); for (const [t, g] of [[0, 1], [.3, .8], [.62, .6]]) { M_(b, t, clack(620), g); O_(b, t, .1, { f: [160, 70], g: g * .8 }); } return b; }], // 走廊的燈一段一段關掉
  zap: [.45, .25, 3, () => { const b = B_(.4); N_(b, 0, .34, { f: [2600, 5200], g: 1, k: 2, am: s => (Math.sin(s * 377 * 2) > .2 ? 1 : .1) * (Math.random() < .93 ? 1 : 0) }); return O_(b, 0, .3, { f: [120, 118], wave: 'sq', g: .25, k: 2 }); }],
  shot: [0.4, .15, 3, () => { const b = O_(B_(.16), 0, .1, { f: [520 + Math.random() * 120, 1500], c: .8, g: 1, k: 3 }); return N_(b, 0, .1, { f: [5000, 2500], g: .3, k: 5 }); }],
  splash: [.3, .1, 3, () => (N_(B_(.4), 0, .3, { f: [3400, 800], g: 1, k: 5 }))],
  wind: [.36, .2, 2, () => N_(B_(.7), 0, .65, { f: [320, 1900, 500], q: 2.6, a: .1, k: 1.3 })],
  jump: [0.3, .05, 2, () => O_(N_(B_(.18), 0, .15, { f: [500, 2100], a: .02, k: 3 }), 0, .1, { f: [120, 210], g: .4 })],
  land: [.42, .06, 2, () => (N_(O_(B_(.24), 0, .1, { f: [130, 60], g: 1 }), 0, .16, { f: [2600, 700], g: .6, k: 5 }))],
  // 腳步跟著地板走：濕柏油、學校磁磚、辦公室地毯、老家磨石子、診所木地板
  stepw: [.27, .05, 7, () => { const b = O_(B_(.22), 0, .05, { f: [140 + Math.random() * 50, 70], g: .6 }), f = 1000 + Math.random() * 1300; N_(b, .004, .08 + Math.random() * .05, { f: [f, f * 2.2], g: .6, k: 3.4 }); return Math.random() < .5 ? DR(b, .03, .12, 2, .3) : b; }],
  stept: [.24, .09, 5, () => { const f = 760 + Math.random() * 180, b = M_(B_(.14), 0, [[f, .012, .8], [f * 2.4, .006, .5]]); O_(b, 0, .04, { f: [190, 95], g: .6 }); return N_(b, .004, .04, { f: [3200, 1700], g: .35, k: 4 }); }],
  stepc: [.24, 0, 5, () => { const b = O_(B_(.13), 0, .07, { f: [115 + Math.random() * 25, 58], g: 1 }); return N_(b, 0, .07, { f: [700, 260], ty: 'lp', g: .6, a: .008, k: 3.4 }); }],
  steps: [.24, .07, 5, () => { const b = N_(B_(.15), 0, .025, { f: [2400, 1100], g: 1, k: 3 }); M_(b, .002, [[470 + Math.random() * 90, .016, .8]]); return N_(b, .035, .05, { f: [1700, 2600], q: 2, g: .22, a: .01, k: 2 }); }],
  stepf: [.28, .05, 5, () => { const f = 176 + Math.random() * 34, b = M_(B_(.2), 0, [[f, .04, 1], [f * 2.3, .024, .6], [f * 4.1, .01, .3]]); return N_(b, 0, .02, { f: [1500, 700], g: .5, k: 3 }); }],
  thud: [.5, .08, 3, () => { const b = O_(B_(.34), 0, .2, { f: [120, 44], c: 1.8, g: 1.2, k: 4 }); N_(b, 0, .12, { f: [1400, 300], ty: 'lp', g: .9, k: 4 }); return N_(b, .05, .16, { f: [900, 500], q: 1.4, g: .25, a: .02, k: 2.5 }); }],
  heavyStep: [0.34, .06, 2, () => N_(O_(B_(.2), 0, .15, { f: [95, 42], g: 1 }), 0, .1, { f: [1500, 500], g: .4 })],
  dash: [0.36, .08, 2, () => N_(B_(.24), 0, .22, { f: [420, 3300, 1300], q: 1.4, a: .02, k: 2.4 })],
  roll: [0.36, .05, 2, () => N_(N_(B_(.4), 0, .2, { f: [500, 1600], a: .03, k: 2 }), .14, .24, { f: [1500, 500], a: .03, k: 3, g: .8 })],
  grab: [.42, .08, 2, () => { const b = N_(B_(.2), 0, .09, { f: [900, 2800], a: .012, k: 2 }); O_(b, .03, .12, { f: [180, 80], g: .9 }); return M_(b, .03, clack(620), .3); }],
  umb: [0.42, .1, 2, () => { const b = M_(B_(.3), 0, clack(2100), .4); N_(b, .02, .2, { f: [260, 900], ty: 'lp', g: 1.4, a: .012, k: 4 }); return b; }],
  hurt: [.62, .1, 2, () => { const b = punch(B_(.34), 1); return O_(b, 0, .25, { f: [150, 60], wave: 'saw', g: .25 }); }],
  warn: [0.36, .2, 1, () => N_(M_(M_(B_(.34), 0, clack(1320)), .07, clack(1320), .7), .08, .24, { f: [1200, 4200], q: 3, g: .2, a: .16, k: .5 })],
  whistle: [.2, .2, 1, () => O_(O_(B_(.34), 0, .11, { f: [2150, 2250], c: .3, g: .6, a: .015, k: 1, vib: .04, vr: 30 }), .14, .18, { f: [2150, 2050], c: .3, g: .7, a: .015, k: 1, vib: .04, vr: 30 })],
  ball: [.3, .08, 2, () => M_(O_(B_(.2), 0, .12, { f: [150, 85], g: 1 }), 0, [[420, .02, .4]])],
  die: [.4, .4, 2, () => { const b = N_(B_(1), 0, .9, { f: [1900, 180], q: 1.8, a: .04, k: 2.4 }); return O_(b, 0, .7, { f: [160, 48], g: .4, a: .03, k: 3 }); }],
  ko: [0.8, .9, 1, () => { const b = B_(1.8); taiko(b, 0, 52, 1.3, 1.1); M_(b, 0, clack(700), .8); N_(b, 0, .8, { f: [2000, 90], ty: 'lp', g: .8, k: 5 }); return CL(b, 1.5); }],
  toss: [.22, .05, 2, () => N_(B_(.4), 0, .38, { f: [700, 1300], q: 3, a: .05, k: 1, am: s => .5 + .5 * Math.sin(s * 88) })],
  glass: [0.62, .3, 3, () => { const b = N_(B_(.6), 0, .05, { f: [7000, 4000], ty: 'hp', g: .8, k: 3 }); for (let i = 0; i < 22; i++) M_(b, Math.pow(Math.random(), 2) * .32, [[2400 + Math.random() * 6500, .008 + Math.random() * .035, .2 + Math.random() * .3]]); return b; }],
  metal: [.46, .2, 2, () => N_(M_(B_(.7), 0, plate(215 + Math.random() * 40, .12)), 0, .03, { f: [3500, 1500], g: 1.2 })],
  creak: [.3, .2, 1, () => O_(O_(B_(.5), 0, .45, { f: [340, 520], c: .3, wave: 'saw', g: .5, a: .05, k: 1, vib: .16, vr: 31 }), 0, .45, { f: [905, 1300], c: .3, g: .3, a: .05, k: 1, vib: .16, vr: 31 })],
  crash: [0.76, .5, 1, () => { const b = B_(1.5); taiko(b, 0, 55, 1.1, .5); M_(b, 0, plate(150, .28), .9); M_(b, .05, plate(410, .16), .5); N_(b, 0, .5, { f: [4200, 300], ty: 'lp', g: 1, k: 5 }); CL(b, 1.5); for (let i = 0; i < 26; i++) M_(b, .06 + Math.random() * .8, [[1800 + Math.random() * 5000, .02, .2 * Math.random()]]); return b; }],
  scoot: [.66, .25, 3, () => { const b = B_(.8); M_(b, 0, plate(190 + Math.random() * 60, .1), .7); N_(b, 0, .2, { f: [2600, 400], ty: 'lp', g: 1, k: 4 }); O_(b, 0, .15, { f: [120, 55], g: .8 }); M_(b, .09, [[2650, .12, .16], [2683, .12, .12]]); return CR(b, .05, .4, 40, .2, 700, 3500); }],
  hiss: [.3, .1, 1, () => { const b = N_(B_(1), 0, .98, { f: [5200, 3600], ty: 'hp', g: 1, a: .01, k: 1.1 }); return M_(b, 0, plate(420, .1), 1.2); }],
  vend: [.55, .15, 2, () => { const b = B_(.9); M_(b, 0, plate(96, .06), 1); N_(b, 0, .06, { f: [1800, 500], g: 1 }); for (const t of [.2, .27, .38]) { O_(b, t, .07, { f: [190, 95], g: .8 }); M_(b, t, plate(640, .035), .35); } return b; }],
  stove: [.6, .3, 1, () => { const b = M_(B_(1), 0, plate(270, .13)); N_(b, .03, .8, { f: [160, 1700, 300], g: 1.4, a: .06, k: 2 }); return CR(b, .1, .8, 110, .3); }],
  plastic: [.4, .06, 3, () => M_(N_(B_(.2), 0, .03, { f: [2400, 1200], g: 1 }), 0, [[310 + Math.random() * 50, .03, 1], [690, .02, .6], [1130, .012, .4]])],
  crackle: [0.24, .05, 3, () => CR(N_(B_(.5), 0, .45, { f: [500, 300], ty: 'lp', g: .4, a: .1, k: 1 }), 0, .45, 60, .7, 900, 5000)],
  item: [.36, .3, 1, () => M_(M_(M_(B_(.8), 0, bell(1175, .09)), .07, bell(1568, .1)), .14, bell(2093, .13))],
  learn: [.5, .6, 1, () => { const b = B_(1.8); tsuzumi(b, 0, 300, 1); [784, 988, 1175, 1568].forEach((f, i) => M_(b, .08 + i * .085, bell(f, .24), .6)); return b; }],
  ui: [.16, 0, 2, () => M_(B_(.07), 0, clack(1250 + Math.random() * 80))],
  no: [.24, 0, 1, () => M_(M_(B_(.2), 0, clack(420)), .08, clack(360))],
  rank: [.36, .3, 1, () => { const b = B_(.6); tsuzumi(b, 0, 300, 1); return M_(b, 0, clack(1400), .5); }],
  wave: [.7, .7, 1, () => { const b = B_(2); let t = 0, g = .34; while (g > .045) { M_(b, t, clack(1180), .8); t += g; g *= .76; } M_(b, t + .06, clack(1100), 1.1); taiko(b, t + .06, 60, 1, .6); return b; }],
  win: [.7, .7, 1, () => { const b = B_(3); [0, .28, .42, .56, .98].forEach((t, i) => taiko(b, t, i === 4 ? 56 : 78, i === 4 ? 1.3 : .8, .5)); [784, 988, 1175].forEach((f, i) => M_(b, .98 + i * .06, bell(f, .4), .4)); flute(b, 1.05, 1.5, 1175, 1568, .3); return b; }],
  lose: [.7, .8, 1, () => { const b = B_(3); taiko(b, 0, 46, 1.2, 1.2); M_(b, 0, plate(98, .7), .5); flute(b, .3, 1.9, 988, 659, .32); return b; }],
};
const floorK = () => ST.on && ST.wet ? 'w' : 'wtcsfc'[stage] || 'w';
/* 舊事件名對應到聲音 */
const MAPS = { step: () => 'step' + floorK(), flop: () => floorK() === 'w' ? 'splash' : 'thud', slice: l => 'slice' + l, swing: h => 'swing' + (h ? 1 : 0), hit: a => 'hit' + (a && a.m !== undefined ? a.m : p.m) + ((a && a.h !== undefined ? a.h : a) ? 1 : 0), mask: m => 'mask' + m, aura: m => 'aura' + m, charge: l => 'charge' + Math.max(1, l || 1) };
const RATE = { swing0: .1, swing1: .07, stepw: .12, stept: .1, stepc: .08, steps: .1, stepf: .08, rank: 0, perfect: 0, wave: 0, win: 0, lose: 0, learn: 0, item: 0 };

/* ───────── 播放引擎（即時與離線共用） ───────── */
const cache = {}; const sample = (n, v) => { const k = n + v; if (!cache[k]) cache[k] = Syn.norm(SND[n][3](), 1); return cache[k]; };
let rainD = null; setTimeout(() => { if (!rainD) rainD = rainBuf(); }, 1100); // 首頁先算好，第一次點擊才不會頓
const RSR = 16000; // 雨聲只有中低頻，用一半的取樣率就夠
function rainBuf() { // 44 秒一輪的陰雨天。很淡的雨一陣一陣飄過，中間幾乎沒有聲音；屋簷三個地方零星滴水；帶一點騎樓的回音
  const L = 44, n = L * RSR, out = [new Float32Array(n), new Float32Array(n)], wet = new Float32Array(n), lp = f => 1 - Math.exp(-6.283 * f / RSR), sm = u => u * u * (3 - 2 * u);
  const gust = [[2, 9, .8], [16, 7, .5], [28, 11, 1]], env = s => { let v = .1; for (const [a, d, g] of gust) { const u = (s - a) / d; if (u > 0 && u < 1) v = Math.max(v, .1 + (g - .1) * sm(Math.min(1, u / .4, (1 - u) / .5))); } return v; };
  const ka = lp(1250), kb = lp(1700), kh = lp(260); for (const o of out) { let p0 = 0, p1 = 0, p2 = 0, a = 0, c = 0, h = 0; for (let i = -4000; i < n; i++) { const w = Math.random() * 2 - 1; p0 = .99765 * p0 + w * .099; p1 = .963 * p1 + w * .2965; p2 = .57 * p2 + w * 1.0527; a += ((p0 + p1 + p2 + w * .18) * .2 - a) * ka; c += (a - c) * kb; h += (c - h) * kh; if (i >= 0) o[i] = (c - h) * env(i / RSR) * .22; } }
  const drop = (s, pan, f0, g) => { const at = s * RSR | 0, m = .07 * RSR | 0, gl = g * Math.cos((pan + 1) * .785), gr = g * Math.sin((pan + 1) * .785), f2 = f0 * (1.62 + Math.random() * .2), tau = 1 / (.0055 + Math.random() * .003); let ph = 0, p2 = 0; // 清脆小小的一聲「滴」：很短、偏高，沒有水泡的咚
    for (let k = 0; k < m; k++) { const q = k / RSR; ph += f0 * (1 + .1 * Math.min(1, q / .012)) / RSR; p2 += f2 / RSR; const y = (Math.sin(ph * 6.283) * Math.exp(-q * tau) + Math.sin(p2 * 6.283) * .3 * Math.exp(-q * tau * 2.1) + (Math.random() * 2 - 1) * .22 * Math.exp(-q * 1400)) * Math.min(1, q / .0005), z = (at + k) % n; out[0][z] += y * gl; out[1][z] += y * gr; wet[z] += y * g * .5; } };
  for (const [per, pan, f0, g] of [[3.8, -.5, 2350, .17], [6.6, .45, 1950, .13], [10.8, .1, 2900, .07]]) { const N = Math.round(L / per); for (let q = 0; q < N; q++) { if (Math.random() < .14) continue; drop(((q + .5 + (Math.random() - .5) * .62) * L / N + L) % L, pan, f0 * (.86 + Math.random() * .3), g * (.55 + Math.random() * .6)); } }
  for (const [d, g, c] of [[.083, .34, 0], [.119, .3, 1], [.171, .24, 0], [.233, .18, 1]]) { const D = d * RSR | 0, y = new Float32Array(n), k = lp(1300); let l = 0; for (let r = 0; r < 2; r++) for (let i = 0; i < n; i++) { const b = i - D < 0 ? i - D + n : i - D; l += (wet[b] + y[b] * .46 - l) * k; y[i] = l; } for (let i = 0; i < n; i++) { out[c][i] += y[i] * g; out[1 - c][i] += y[i] * g * .4; } }
  return out;
}
function mixer(ctx, vol) {
  const g = (v, to) => { const q = ctx.createGain(); q.gain.value = v; q.connect(to); return q; }, comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .002; comp.release.value = .14; const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .06; const out = ctx.createGain(); out.gain.value = .62; comp.connect(lim); lim.connect(out); out.connect(ctx.destination);
  const master = g(.8, comp), fx = g(vol.fx, master), amb = g(vol.amb, master), wet = ctx.createConvolver(), IR = ctx.sampleRate, ir = ctx.createBuffer(2, IR * 1.1 | 0, IR); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; l += ((Math.random() * 2 - 1) - l) * (.55 - u * .4); d[i] = l * Math.exp(-u * 6) * (i < IR * .012 ? 0 : 1) * .5; } } wet.buffer = ir; wet.connect(fx); // 騎樓街道的短殘響
  const bufs = {}, toBuf = f => { const q = ctx.createBuffer(1, f.length, SR); q.getChannelData(0).set(f); return q; };
  const m = { ctx, master, fx, amb, live: 0,
    play(n, { v = 1, r = 1, pan = 0, at = ctx.currentTime, vi } = {}) {
      const S = SND[n]; if (!S || m.live > 30) return; vi = vi === undefined ? Math.random() * S[2] | 0 : vi; const k = n + vi, s = ctx.createBufferSource(), a = ctx.createGain(); s.buffer = bufs[k] || (bufs[k] = toBuf(sample(n, vi))); s.playbackRate.value = r; a.gain.value = S[0] * v; let o = a; if (ctx.createStereoPanner) { o = ctx.createStereoPanner(); o.pan.value = pan; a.connect(o); } s.connect(a); o.connect(fx); if (S[1]) { const w = ctx.createGain(); w.gain.value = S[1]; o.connect(w); w.connect(wet); } m.live++; s.onended = () => { m.live--; }; s.start(at);
    },
    rain(at = 0) { const R = rainD || (rainD = rainBuf()), b = ctx.createBuffer(2, R[0].length, RSR), s = ctx.createBufferSource(); R.forEach((d, c) => b.getChannelData(c).set(d)); s.buffer = b; s.loop = true; s.connect(amb); s.start(at); const h = ctx.createOscillator(), hg = g(.0015, amb), h2 = ctx.createOscillator(); h.frequency.value = 60; h2.frequency.value = 120; h.connect(hg); h2.connect(hg); h.start(at); h2.start(at); }, // 雨＋日光燈低鳴
    duck() { if (!ctx.createGain) return; const t = ctx.currentTime, q = amb.gain; q.cancelScheduledValues(t); const L = typeof ambLv === 'function' ? ambLv() : vol.amb; q.setTargetAtTime(L * .25, t, .012); q.setTargetAtTime(L, t + .22, .16); }, // 重擊瞬間壓低雨聲
    warm() { const Q = Object.keys(SND).flatMap(n => Array.from({ length: SND[n][2] }, (_, v) => [n, v])); const go = () => { const t = performance.now(); while (Q.length && performance.now() - t < 7) { const [n, v] = Q.shift(); if (!bufs[n + v]) bufs[n + v] = toBuf(sample(n, v)); } if (Q.length) setTimeout(go, 24); }; go(); } };
  return m;
}
const vol = { fx: .9, amb: .3, mus: .32, v: 3 }; try { const o = JSON.parse(localStorage.getItem('yuye-vol') || 'null'); if (o) { vol.fx = clamp(+o.fx, 0, 1) || 0; if (o.v >= 3 || Math.abs(o.amb - .5) > .001) vol.amb = clamp(+o.amb, 0, 1) || 0; if (o.mus !== undefined && (o.v >= 2 || Math.abs(o.mus - .6) > .001)) vol.mus = clamp(+o.mus, 0, 1) || 0; } } catch (e) {}
let AC = null, MX = null, lastAt = {}, sndLog = null, sndClock = 0, farT = 900;
let acOld = 0; const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.platform || '') && navigator.maxTouchPoints > 1;
/* iPhone 切去別的 App 再回來，舊的音訊常常說自己還活著卻沒有聲音，也叫不醒，只能丟掉重開。解碼好的音樂可以留著用 */
function acDrop() {
  const o = AC; AC = null; MX = null; lastAt = {}; for (const k in MUS) { const M = MUS[k]; M.src = M.g = M.src2 = M.g2 = null; M.off = 0; M.fi = -1; if (!M.buf) M.ld = 0; } musSoft = 0; try { o && o.close().catch(() => {}); } catch (e) {}
}
function acBack() { // 回到畫面上：先試著叫醒；iPhone，或過一下時間還是沒在走，就等玩家碰畫面時重建
  if (!AC || document.hidden) return; const c = AC; try { c.resume().catch(() => {}); } catch (e) {} if (IOS) { acOld = 1; return; }
  const t = c.currentTime; setTimeout(() => { if (AC === c && !document.hidden && (c.state !== 'running' || c.currentTime - t < .05)) acOld = 1; }, 700);
}
function audio() {
  if (acOld) { acOld = 0; acDrop(); } // 切出去再回來：第一次碰畫面時整個重建
  if (AC) { if (AC.state !== 'running' && !document.hidden) AC.resume().catch(() => {}); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); MX = mixer(AC, vol); setSnd(); MX.rain(); MX.warm(); AC.resume && AC.resume().catch(() => {}); } catch (e) { AC = null; MX = null; }
}
const setSnd = () => { if (MX) { MX.master.gain.value = opt.snd ? .8 : 0; MX.fx.gain.value = vol.fx; if (typeof setAmb === 'function') setAmb(); if (typeof setMus === 'function') setMus(); } try { localStorage.setItem('yuye-vol', JSON.stringify(vol)); } catch (e) {} };
for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, () => { if (AC) audio(); }, true); // iOS 要在放開手指時才准發聲
document.addEventListener('visibilitychange', () => { if (!AC) return; if (document.hidden) { try { AC.suspend().catch(() => {}); } catch (e) {} } else acBack(); }); addEventListener('pageshow', e => { if (e.persisted) acBack(); });
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('#panel button,#tree button,#title button,#end button,#top button'); if (b) { audio(); sfx('ui'); } });
function sfx(n, a, x) { // n 事件名、a 參數、x 世界座標（決定左右聲道）
  if (scene === 'title' && !/^(ui|learn|no)$/.test(n)) return; const id = MAPS[n] ? MAPS[n](a) : n; if (!SND[id]) return; const now = sndLog ? sndClock : AC ? AC.currentTime : 0; if (!sndLog && !(MX && opt.snd)) return;
  const gap = /^(hit|slice|step|splash|shot|glass)/.test(id) ? .028 : .05; if (now - (lastAt[id] ?? -9) < gap) return; lastAt[id] = now;
  const o = { pan: x === undefined ? 0 : clamp((x - cam - W / 2) / (W / 2), -1, 1) * .65, r: n === 'rank' ? 1 + (a || 0) * .11 : 1 + (Math.random() * 2 - 1) * (RATE[id] ?? .045), v: slowT > 0 && !/perfect|mask|aura/.test(id) ? .9 : 1 }; if (n === 'hit' && combo && combo.n > 1) { if (id.endsWith('1')) o.r *= .94; else o.r *= 1 + Math.min(.2, combo.n * .006); } // 輕擊越連越高，重擊永遠沉
  if (sndLog) sndLog.push([id, sndClock, o]); else MX.play(id, o);
  if (n === 'land' || n === 'heavyStep') { const k = 'step' + floorK(), q = { pan: o.pan, r: .68, v: n === 'land' ? 1.3 : .8 }; if (sndLog) sndLog.push([k, sndClock, q]); else MX.play(k, q); } // 落地和重步疊一層地板的聲音
}
function ambient() { if (--farT <= 0) { farT = 2700 + Math.random() * 3600; if (scene !== 'title' && !stDry()) { const o = { v: .13 + Math.random() * .08, r: .5 + Math.random() * .15, pan: Math.random() * 1.2 - .6 }; if (sndLog) sndLog.push(['thunder', sndClock, o]); else if (MX && opt.snd) MX.play('thunder', o); } } } // 遠雷
