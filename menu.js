// menu.js：暫停選單，還有「試看完回到原來的地方」
/* 疊法：暫停選單在最底下，出招表、設定、技能樹、章節疊在上面；關掉一層就回到下面那層，全部關掉才繼續玩 */
const pauseOn = () => !$('pause').hidden;
function pauseMenu(on) {
  if (on && scene !== 'battle' && scene !== 'train') return; // 首頁和結算畫面沒有暫停
  paused = on; releaseAll(); $('pause').hidden = !on; $('panel').hidden = true; if (!on) return;
  const story = scene === 'battle' && ST.on, fight = scene === 'battle' && !ST.on;
  $('pWhere').textContent = story ? `${CHAP[ST.ch].n}　${CHAP[ST.ch].t}` : scene === 'train' ? '練習連段' : INF ? `無限模式　第 ${Math.max(1, INF.n)} 波` : `亂鬥　${STAGES[stage].n}`;
  $('pAgain').hidden = !fight; $('pChap').hidden = !story; $('pTree').textContent = canLearn() ? `技能樹（能學 ${canLearn()} 招）` : '技能樹'; askQuit(0);
}
/* 故事中途回標題，這一章會重來，所以多問一次 */
let quitT = 0; function askQuit(on) { clearTimeout(quitT); quitT = on ? setTimeout(() => askQuit(0), 3500) : 0; $('pTitle').textContent = on ? '再按一次，這章會重來' : '回到標題'; }
const subClose = () => { $('panel').hidden = true; releaseAll(); if (!pauseOn() && scene !== 'title') paused = false; };
function escBack() { // Esc：關掉最上面那一層。有處理就回 true
  if (!$('tree').hidden) closeTree(); else if (!$('cred').hidden) $('cred').hidden = true; else if (!$('chap').hidden) $('chap').hidden = true; else if (!$('panel').hidden) subClose(); else if (demo && SNAP) endPv(); else if (pauseOn()) pauseMenu(false); else return false;
  return true;
}
$('menu').onclick = () => { audio(); if (demo && SNAP) endPv(); else pauseMenu(true); };
$('pGo').onclick = () => pauseMenu(false);
$('pMoves').onclick = () => { audio(); panel(true); $('panel').scrollTop = 0; };
$('pSet').onclick = () => { audio(); panel(true, 1); $('panel').scrollTop = 0; };
$('pTree').onclick = () => { audio(); openTree(); };
$('pChap').onclick = () => { audio(); openChap(); };
$('pAgain').onclick = () => INF ? goInf() : go('battle', stage);
$('pTitle').onclick = () => { if (scene === 'battle' && ST.on && !quitT) return askQuit(1); askQuit(0); toTitle(); };

/* 試看和示範：先把現場整個收起來，看完原樣放回去，所以戰鬥打到一半也能看 */
let SNAP = null;
function startPv(q, back) {
  if (document.activeElement) document.activeElement.blur(); const cls = ['play', 'train', 'talk', 'blk', 'm1', 'bare', 'learn'], ids = ['title', 'end', 'dlg', 'boon', 'pause', 'chap', 'panel', 'tree'], B = document.body.classList; if (demo) return;
  SNAP = { back, v: [scene, stage, wave, waveT, cam, camV, shake, slowT, slowF, flashA, flashC, T, p, foes, shots, fx, ghosts, combo, camL, impF, impT, shkT, flT, shkP, camX, camVX, zoom, tgt, tgtT, hurtT, props, items, zones, bots, stat, queue, marks, npcs, INF, coldL, dirT, MT, mRel, mUsed, lastCombo, lcT, hpHit, hpPrev],
    st: { ...ST }, rf: { ...RF }, cue: { ...CUE }, q: { ...Q }, buf: { ...buf }, fight: opt.fight, cls: cls.map(c => B.contains(c)), hid: ids.map(i => $(i).hidden), top: $(back) ? $(back).scrollTop : 0 };
  ST.on = false; ST.talk = ST.card = ST.ls = null; ST.dark = 0; ST.fx = undefined; ST.goal = ST.tip = null; npcs = []; INF = null; lcT = 0; slowT = 0; impT = shkT = flT = -999; ids.forEach(i => $(i).hidden = true); cls.forEach(c => B.remove(c)); B.add('play', 'train', 'pv');
  paused = false; playDemo(q); own2ui(); if (q.pre) q.pre();
}
function endPv() {
  const s = SNAP; if (!s) return; SNAP = null; demo = null; preview = null; releaseAll(); const B = document.body.classList; if (stage !== s.v[1]) useStage(s.v[1]);
  [scene, stage, wave, waveT, cam, camV, shake, slowT, slowF, flashA, flashC, T, p, foes, shots, fx, ghosts, combo, camL, impF, impT, shkT, flT, shkP, camX, camVX, zoom, tgt, tgtT, hurtT, props, items, zones, bots, stat, queue, marks, npcs, INF, coldL, dirT, MT, mRel, mUsed, lastCombo, lcT, hpHit, hpPrev] = s.v;
  Object.assign(ST, s.st); Object.assign(RF, s.rf); Object.assign(CUE, s.cue); Object.assign(Q, s.q); Object.assign(buf, s.buf); opt.fight = s.fight; $('o-fight').checked = s.fight; $('foeT').textContent = s.fight ? '敵人：反擊' : '敵人：木樁'; onDemo();
  ['play', 'train', 'talk', 'blk', 'm1', 'bare', 'learn'].forEach((c, i) => B.toggle(c, s.cls[i])); B.remove('pv'); ['title', 'end', 'dlg', 'boon', 'pause', 'chap', 'panel', 'tree'].forEach((i, n) => $(i).hidden = s.hid[n]); setAmb();
  paused = scene !== 'title'; if (s.back === 'tree') openTree(); if ($(s.back)) $(s.back).scrollTop = s.top;
}
