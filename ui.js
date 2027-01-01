// ui.js：像素介面素材。字級對齊裝置像素、毛筆字點陣化、按鈕與紙紋都在這裡產生
const CUBIC = "'Cubic',\"PingFang TC\",\"Noto Sans TC\",sans-serif", BRUSH = "'Brush','Cubic',serif";
const UNI = `'Uni',${CUBIC}`;
function fitType() { // 點陣字只有放大整數倍才銳利。大字用俐方體（12 格）；中文內文優先用 Unifont（16 格，筆畫多的字比較分得開），看螢幕密度挑最接近的一種
  const d = Math.max(1, window.devicePixelRatio || 1), S = document.documentElement.style, por = innerHeight > innerWidth, short = innerHeight < 480, fx = t => { let n = Math.max(1, Math.round(t * d / 12)); if (n * 12 / d < t * .85) n += d < 1.5 ? .5 : 1; return n * 12 / d; };
  for (const [k, v] of [['fl', 24], ['fx', 36], ['fn', por ? 60 : short ? 48 : 84]]) S.setProperty('--' + k, fx(v) + 'px');
  const near = (g, t) => Math.max(1, Math.round(t * d / g)) * g / d, err = g => [15, 17].reduce((a, t) => a + Math.abs(near(g, t) / t - 1), 0), uni = !isEN && near(16, 15) >= 14 && err(16) < err(12) + .3, big = innerWidth > 900 && innerHeight > 520, f = t => uni ? near(16, t) : fx(t);
  S.setProperty('--fs', f(15) + 'px'); S.setProperty('--fm', f(17) + 'px'); S.setProperty('--tx', uni ? UNI : CUBIC); S.setProperty('--fd', big ? near(12, 22) + 'px' : f(17) + 'px'); S.setProperty('--td', big || !uni ? CUBIC : UNI); // 大螢幕的對白用大一級的字
}
const brushC = new Map();
function brush(el, s, cell, k) { // 用遮罩上色，所以顏色能跟著 CSS 變
  if (s) s = tr(s); if (isEN && s && s.length > 9) cell = Math.round(cell * .62); if (!el || el._br === s + cell + k) return; el._br = s + cell + k; const d = Math.max(1, window.devicePixelRatio || 1), q = Math.max(1, Math.round(k * d)), key = s + cell + '_' + q; let o = brushC.get(key);
  if (!o && s) { const c = pixText(s, cell, '#ffffff', '', false, BRUSH, 400), t = mkC(c.width * q, c.height * q), x = t.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, t.width, t.height); o = { u: `url(${t.toDataURL()})`, w: t.width, h: t.height }; brushC.set(key, o); }
  el.classList.add('br'); el.textContent = ''; if (s) el.setAttribute('aria-label', s); const w = o ? o.w / d : 0, h = o ? o.h / d : 0; Object.assign(el.style, { width: w + 'px', height: h + 'px' }); for (const p of ['webkitMaskImage', 'maskImage']) el.style[p] = o ? o.u : ''; for (const p of ['webkitMaskSize', 'maskSize']) el.style[p] = w + 'px ' + h + 'px';
}
const disc = (n, fill, o = {}) => { // 像素圓鈕：外框、亮邊、暗邊
  const c = mkC(n, n), x = c.getContext('2d'), r = n / 2 - .5; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = i - r, dy = j - r, d = Math.hypot(dx, dy); if (d > r + .3) continue; let f = typeof fill === 'function' ? fill(dx, dy) : fill; if (d > r - 1) f = o.rim || '#0a0e12'; else if (d > r - 2) f = o.edge || f; else { x.fillStyle = f; x.fillRect(i, j, 1, 1); if (d > r - 4) { f = dy + dx * .4 < -r * .35 ? '#ffffff48' : dy - dx * .2 > r * .45 ? '#00000050' : '#0000'; } else continue; } x.fillStyle = f; x.fillRect(i, j, 1, 1); } return `url(${c.toDataURL()})`;
};
function buildUI() {
  const S = document.documentElement.style, r = seeded(9), tile = (w, h, f) => { const c = mkC(w, h), x = c.getContext('2d'); f((col, a, b, ww, hh) => { x.fillStyle = col; x.fillRect(a | 0, b | 0, ww, hh); }); const k = mkC(w * 2, h * 2), y = k.getContext('2d'); y.imageSmoothingEnabled = false; y.drawImage(c, 0, 0, w * 2, h * 2); return `url(${k.toDataURL()})`; };
  S.setProperty('--dbase', disc(43, '#1a2226cc', { edge: '#566269' })); S.setProperty('--dk', disc(23, '#2b363c', { edge: '#738087' }));
  S.setProperty('--dm', disc(27, (x, y) => Math.hypot(x, y) < 8.6 ? '#141b20' : Math.abs(x) > Math.abs(y) ? (x > 0 ? '#e0a51e' : '#9c59fc') : y > 0 ? '#d0202e' : '#28c8ac', { edge: '#e9dfc4' }));
  window._dj = EMO.map(e => [disc(29, e.c, { edge: '#fff6dc' }), disc(21, e.c, { edge: '#fff6dc' })]); skin(0);
}
const skin = m => { const S = document.documentElement.style; if (window._dj) { S.setProperty('--dj', _dj[m][0]); S.setProperty('--dnub', _dj[m][1]); } };
function brushAll() { // 字型載入後，把固定的毛筆字換上
  brushC.clear(); document.querySelectorAll('.br').forEach(e => e._br = 0); brush($('emo'), EMO[p ? p.m : 0].n, 20, 1.34); document.querySelectorAll('#btns button').forEach(b => { let q = b.querySelector('b'); if (q && isEN) q.textContent = tr(q.dataset.n); else if (q) brush(q, q.dataset.n, b.classList.contains('j') ? 22 : b.classList.contains('m') ? 26 : 17, b.classList.contains('m') ? 1.34 : 1.67); });
  brush(document.querySelector('#panel h1'), $('panel').classList.contains('set') ? '設定' : '出招表', 22, 1.67); brush(document.querySelector('#chap h1'), '章節', 22, 1.67); brush(document.querySelector('#pause h1'), '暫停', 22, 1.67); brush(document.querySelector('#tree h1'), '技能樹', 22, 1.67); brush(document.querySelector('#cred h1'), '製作名單', 22, 1.67); document.querySelectorAll('#tabs b,#tTabs b').forEach(b => brush(b, b.dataset.n, 22, 1.34));
}
