// music.js：配樂。每個場景一首、每個頭目一首，按需要才載入。
/* 場景曲分兩軌：f 平靜（鋼琴、大提琴），f2 戰鬥（鼓、低音、弦樂）。兩軌同時播，敵人出現時才把 f2 推上來。
   a、b 是循環的起點與終點（秒）。換曲子：放進新的 mp3，改檔名和這兩個數字
   title、self 薩提〈Gymnopédie No.1〉(1888，公版) 改編；school、teacher 用了西敏寺鐘聲（公版）
   battle cynicmusic〈Battle Theme A〉(CC0)，精英戰用；其他都是為這個遊戲編的。樂器取樣 VSCO 2 Community Edition (CC0) */
const MUS = {
  title: { f: 'title.mp3', a: 1, b: 63.6087, s: 1, v: .8 }, battle: { f: 'battle.mp3', a: 0, b: 81.5, s: 0, v: .5 },
  office: { f: 'office.mp3', f2: 'office_b.mp3', a: .5, b: 46.2143, s: .5, v: .75, v2: .8 },
  street: { f: 'street.mp3', f2: 'street_b.mp3', a: .5, b: 42.2391, s: .5, v: .75, v2: .8 },
  school: { f: 'school.mp3', f2: 'school_b.mp3', a: .5, b: 38.9, s: .5, v: .75, v2: .8 },
  home: { f: 'home.mp3', f2: 'home_b.mp3', a: .5, b: 38.3947, s: .5, v: .75, v2: .8 },
  after: { f: 'after.mp3', a: .5, b: 58.6818, s: .5, v: 0.8 },
  landlord: { f: 'landlord.mp3', a: .5, b: 50.1552, s: .5, v: 0.75 },
  bully: { f: 'bully.mp3', a: .5, b: 43.4851, s: .5, v: 0.75 },
  teacher: { f: 'teacher.mp3', a: .5, b: 46.9516, s: .5, v: 0.75 },
  father: { f: 'father.mp3', a: .5, b: 40.5, s: .5, v: 0.75 },
  self: { f: 'self.mp3', a: .5, b: 49.5909, s: .5, v: 0.75 },
};
const SCM = ['street', 'school', 'office', 'home', null, null], BOSSM = { H: 'landlord', W: 'landlord', Z: 'bully', T: 'teacher', A: 'father', M: 'self' };
let musHold = 0, musSoft = 0, musNow = null, musF = 0, musLast = null;
function musWant() { // [曲名, 有沒有在打]
  if (scene === 'title') return ['title', 0]; if (scene !== 'battle' && scene !== 'train' || ST.on && ST.mute) return [null, 0];
  const L = foes.filter(e => e.hp > 0 && e.st !== 'dead' && !e.tame), bs = L.find(e => BOSSM[e.ty] && e.boss); if (bs) { musHold = 100; return [musLast = BOSSM[bs.ty], 1]; } if (L.some(e => e.elite)) { musHold = 100; return [musLast = 'battle', 1]; }
  if (ST.on && ST.mus !== undefined) return [ST.mus, 0]; const k = SCM[stage]; if (L.length) { musHold = 150; musLast = k; return [k, 1]; } if (musHold > 0 && !(ST.on && ST.talk)) { musHold--; return [musLast, 1]; } return [k, 0]; // 打完留兩秒再退回平靜的那一軌
}
function loadMus(k) { const M = MUS[k]; if (!M || M.buf || M.ld || !AC) return; M.ld = 1; const get = f => fetch(f).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, no) => AC.decodeAudioData(b, ok, no))); Promise.all([get(M.f), M.f2 ? get(M.f2) : null]).then(([b, c]) => { M.buf = b; M.buf2 = c; M.ld = 0; }).catch(() => { setTimeout(() => { M.ld = 0; }, 3000); }); }
function musPrep() { // 進場時先載入這一章會用到的，其他的放掉省記憶體
  const need = new Set([SCM[stage], ...(ST.on ? CHAP[ST.ch].steps.flatMap(s => s[0] === 'boss' ? BOSSM[s[1][0]] : s[0] === 'elite' ? 'battle' : s[0] === 'mus' ? s[1] : s[0] === 'scene' ? SCM[s[1]] : []) : scene === 'battle' ? [stage ? 'teacher' : 'landlord'] : [])]); for (const k in MUS) if (need.has(k)) loadMus(k); else if (!MUS[k].src) MUS[k].buf = MUS[k].buf2 = null; musKey = scene + stage + (ST.on ? ST.ch : ''); }
let musKey = '';
function musTick() {
  if (!MX) return; const [w, f] = musWant(), t = AC.currentTime; if (!MX.mus) { MX.mus = AC.createGain(); MX.lp = AC.createBiquadFilter(); MX.lp.type = 'lowpass'; MX.lp.frequency.value = 16000; MX.mus.gain.value = vol.mus; MX.mus.connect(MX.lp); MX.lp.connect(MX.master); }
  if (scene !== 'title' && scene !== 'win' && scene !== 'over' && musKey !== scene + stage + (ST.on ? ST.ch : '')) musPrep();
  const talk = ST.on && !!(ST.talk || ST.card) && scene !== 'title', soft = scene === 'title' ? 0 : paused || talk && f ? 2 : talk ? 1 : 0; if (soft !== musSoft) { musSoft = soft; MX.lp.frequency.setTargetAtTime(soft > 1 ? 600 : 16000, t, .18); MX.mus.gain.setTargetAtTime(vol.mus * [1, .75, .6][soft], t, .25); } // 打到一半講話或開選單：像隔一道牆
  if (w) loadMus(w);
  for (const k in MUS) { const M = MUS[k]; if (!M.buf) continue;
    if (k === w && !M.src) { const go = (b, v) => { const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.loop = true; s.loopStart = M.a; s.loopEnd = M.b; g.gain.value = 0; s.connect(g); g.connect(MX.mus); s.start(t + .02, M.s); g.gain.setTargetAtTime(v, t, f ? .12 : .8); return [s, g]; }; [M.src, M.g] = go(M.buf, M.v); if (M.buf2) { [M.src2, M.g2] = go(M.buf2, f ? M.v2 : 0); M.fi = f; } M.off = 0; }
    else if (k === w && M.off) { M.off = 0; M.g.gain.cancelScheduledValues(t); M.g.gain.setTargetAtTime(M.v, t, .3); M.fi = -1; }
    else if (k !== w && M.src && !M.off) { M.off = t; for (const g of [M.g, M.g2]) if (g) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, w ? .35 : .8); } }
    else if (M.off && t - M.off > 5) { for (const s of [M.src, M.src2]) if (s) try { s.stop(); } catch (e) {} M.src = M.g = M.src2 = M.g2 = null; M.off = 0; }
    if (k === w && M.g2 && M.fi !== f) { M.fi = f; M.g2.gain.cancelScheduledValues(t); M.g2.gain.setTargetAtTime(f ? M.v2 : 0, t, f ? .12 : .9); } }
  musNow = w; musF = f;
}
const setMus = () => { if (MX && MX.mus) MX.mus.gain.setTargetAtTime(vol.mus * [1, .75, .6][musSoft], AC.currentTime, .05); };
for (const ev of ['touchend', 'click', 'keydown']) addEventListener(ev, () => { if (!AC) audio(); }, true); // 瀏覽器規定要先碰一下畫面才能出聲
