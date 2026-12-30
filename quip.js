// quip.js：連擊評語。每一格是 [中文, 英文]，門檻一到就從那一組裡抽一句
const QP = [
  [5, [['可以喔', 'Okay, okay'], ['有在練喔', 'Someone practiced'], ['先推再說', 'Upvoted'], ['暖身而已', 'Just warming up'], ['手感來了', 'Feeling it']]],
  [10, [['有料', 'Bro can cook'], ['笑死', 'LMAO'], ['是在哈囉', 'Excuse me??'], ['這我可以', "I'm here for this"], ['讓他煮', 'Let him cook']]],
  [16, [['太神啦', "He's him"], ['嚇到吃手手', 'Jaw on the floor'], ['這什麼操作', 'What is this tech'], ['好了啦', 'Okay we get it'], ['夭壽喔', 'Good lord']]],
  [24, [['樓下支援影片', 'Someone clip this'], ['對面還好嗎', 'Is he okay?'], ['真的會謝', "I can't even"], ['鍵盤要冒煙了', 'Your thumbs, sir'], ['他只是路過', 'He was just walking by']]],
  [34, [['芭比Q了', "He's cooked"], ['先不要', 'Sir, please'], ['母湯喔', 'Not like this'], ['影子也是會痛的', 'Shadows have feelings too'], ['下去領五百', 'Go collect your check']]],
  [48, [['你是不是開掛', 'Reported for hacking'], ['這款多久沒洗澡了', 'Go touch grass'], ['已截圖', 'Screenshotted'], ['建議轉職業', 'Go pro already'], ['他要去掛急診了', 'Someone call the ER']]],
  [66, [['封神', 'GOATED'], ['這不科學', 'Physics has left the chat'], ['我先跪', "I'm on my knees"], ['推爆', 'Straight to the front page']]],
  [90, [['夠了，他已經死了', "Stop, he's already dead"], ['隔壁棚也來看了', 'The whole block is watching'], ['請問有在收徒弟嗎', 'Teach me, sensei']]],
];
const QX = {
  four: [['情緒很穩定', 'Emotionally stable'], ['四張臉都用上了', 'Mood swings: maxed'], ['成年人全都要', 'Why not all four']],
  hurt: [['破防了', 'Emotional damage'], ['啊，斷了', 'Aaand dropped it'], ['哭啊', "I'm crying"], ['剛剛那個不算', "That one didn't count"]],
  same: [['一招打天下', 'One move, one dream'], ['我就爛，但有用', 'Spam it till it works'], ['按鍵只有一顆嗎', 'Is that your only button?']],
  end: [['下班', 'Clocking out'], ['散會', 'Meeting adjourned'], ['收工，吃宵夜', 'Done. Late-night snack?'], ['像極了愛情', 'Just like love: over']],
};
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
  if (Q.c !== C) { if (Q.c && Q.c.n >= 16 && !Q.end && T - Q.at > 50) qSay(QX.end); Q.c = C; Q.i = -1; Q.f4 = Q.sm = Q.end = 0; }
  if (C.n > 0 && C.n < 5 && el.textContent && Q.i < 0) el.textContent = '';
  if (!C.n || Q.end || T - Q.at < 45) return;
  if (!Q.f4 && C.masks.size === 4 && C.n >= 8) { Q.f4 = 1; return qSay(QX.four); }
  if (!Q.sm && C.n >= 9 && C.seen.size <= 2 && C.log.length >= 6) { Q.sm = 1; return qSay(QX.same); }
  let i = -1; QP.forEach((q, k) => { if (C.n >= q[0]) i = k; }); if (i > Q.i) { Q.i = i; qSay(QP[i][1]); }
}
