// quip.js：連擊評語。每一格是 [中文, 英文]，門檻一到就換成那一句
const QP = [
  [6, [['有料', 'Bro can cook']]],
  [16, [['懂接', 'Clean links']]],
  [30, [['放開情緒！', 'Let it all out!']]],
];
const QX = { four: [['情緒很穩定', 'Emotionally stable']], hurt: [['破防了', 'Emotional damage']], same: [['我就爛，但有用', 'Spam it till it works']] };
const Q = { i: -1, c: null, at: -999, f4: 0, sm: 0, st: '', used: [], end: 0 };
const qSay = L => {
  let P = L.filter(q => !Q.used.includes(q[0])); if (!P.length) P = L; const q = P[Math.random() * P.length | 0]; Q.used.push(q[0]); if (Q.used.length > 22) Q.used.shift();
  const el = $('cq'); el.textContent = q[isEN ? 1 : 0]; el.classList.remove('in'); void el.offsetWidth; el.classList.add('in'); Q.at = T;
};
function quip() {
  const el = $('cq'), hurt = p.st === 'hurt' && Q.st !== 'hurt', C = combo; Q.st = p.st;
  // 教學，還有跟父親、跟自己打的時候不開玩笑
  if (!opt.quip || ST.ls || demo || (ST.on && foes.some(e => (e.ty === 'A' || e.ty === 'M') && e.hp > 0))) { if (el.textContent) el.textContent = ''; Q.c = C; Q.i = -1; return; }
  if (hurt && Q.c && Q.c.n >= 8 && !Q.end) { qSay(QX.hurt); Q.end = 1; if (Q.c === C) return; }
  if (Q.c !== C) { Q.c = C; Q.i = -1; Q.f4 = Q.sm = Q.end = 0; }
  if (C.n > 0 && C.n < 5 && el.textContent && Q.i < 0) el.textContent = '';
  if (!C.n || Q.end || T - Q.at < 45) return;
  if (!Q.f4 && C.masks.size === 4 && C.n >= 8) { Q.f4 = 1; return qSay(QX.four); }
  if (!Q.sm && C.n >= 9 && C.seen.size <= 2 && C.log.length >= 6) { Q.sm = 1; return qSay(QX.same); }
  let i = -1; QP.forEach((q, k) => { if (C.n >= q[0]) i = k; }); if (i > Q.i) { Q.i = i; qSay(QP[i][1]); }
}
