// keys.js：按鍵設定。主要按鍵可以改，方向鍵、Z X C、1 2 3 4 是備用鍵，被改去別的用途時就讓開
const ACTS = [['u', '上', 'KeyW'], ['d', '下', 'KeyS'], ['l', '左', 'KeyA'], ['r', '右', 'KeyD'], ['J', '攻擊', 'KeyJ'], ['L', '閃避', 'KeyK'], ['M', '切換情緒（按住再推方向）', 'KeyI'], ['X', '技能', 'Space']];
const SPARE = { ArrowLeft: 'l', ArrowRight: 'r', ArrowUp: 'u', ArrowDown: 'd', KeyZ: 'J', KeyX: 'L', KeyC: 'X', KeyV: 'M', Digit1: '1', Digit2: '2', Digit3: '3', Digit4: '4' };
const BIND = Object.fromEntries(ACTS.map(a => [a[0], a[2]])); let KEY = {}, askKey = null;
try { const o = JSON.parse(localStorage.getItem('nr-keys') || '{}'); if (o.K) { if (o.L === 'KeyL') o.L = o.K; delete o.K; } for (const k in BIND) if (typeof o[k] === 'string') BIND[k] = o[k]; /* 舊存檔還有「跳」：那顆鍵改給閃避 */ } catch (e) {}
const codeN = c => { const N = { Space: isEN ? 'Space' : '空白', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Enter: 'Enter', Backspace: 'Back', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`', CapsLock: 'Caps' }; return N[c] || c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num').replace(/^(Shift|Control|Alt).*/, (a, b) => b === 'Control' ? 'Ctrl' : b); };
const keyN = k => codeN(BIND[k]), keyT = s => s.replace(/\{([JLMX])\}/g, (a, k) => keyN(k));
const moveN = () => { const L = ['u', 'l', 'd', 'r'].map(keyN); return L.every(q => q.length === 1) ? L.join('') : L.join(' '); };
function bindAll() {
  const B = {}; for (const k in BIND) B[BIND[k]] = k; KEY = { ...SPARE, ...B };
  const h = [[moveN(), '移動，連按兩下跑'], [keyN('J'), '攻（可加方向）'], [keyN('L'), '閃'], [(isEN ? 'Hold ' : '按住 ') + keyN('M') + (isEN ? ' + direction' : '＋方向'), '換面', 'sw'], [keyN('X'), '技']];
  $('keys').innerHTML = h.map(([k, t, c]) => `<span class="${c || ''}"><kbd></kbd>${t}</span>`).join(''); [...$('keys').querySelectorAll('kbd')].forEach((e, i) => e.textContent = h[i][0]);
  $('kNote').textContent = isEN ? `${moveN()} or the arrow keys to move. ${keyN('J')}: Hit. ${keyN('L')}: Dodge. ${keyN('X')}: Skill. ` : `${moveN()} 或方向鍵移動，${keyN('J')} 是攻，${keyN('L')} 是閃，${keyN('X')} 是技，`;
  $('kNote2').textContent = isEN ? `Hold ${keyN('M')} with a direction to switch masks, or press 1 2 3 4. ` : `按住 ${keyN('M')} 再加方向可以換面，也可以用 1 2 3 4 直接指定喜怒哀樂，`;
  drawBinds();
}
function drawBinds() { $('binds').innerHTML = ACTS.map(([k, n]) => `<div><span>${n}</span><button data-b="${k}" class="${askKey === k ? 'on' : ''}"></button></div>`).join(''); $('binds').querySelectorAll('button').forEach(b => b.textContent = askKey === b.dataset.b ? '請按一個鍵' : codeN(BIND[b.dataset.b])); }
const saveBinds = () => { try { localStorage.setItem('nr-keys', JSON.stringify(BIND)); } catch (e) {} bindAll(); };
$('binds').onclick = e => { const b = e.target.closest('button'); if (!b) return; askKey = askKey === b.dataset.b ? null : b.dataset.b; drawBinds(); };
$('bReset').onclick = () => { askKey = null; ACTS.forEach(a => BIND[a[0]] = a[2]); saveBinds(); };
addEventListener('keydown', e => { // 等玩家按新的鍵；Esc 取消；鍵已經有人用就互換
  if (!askKey) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; const c = e.code, k = askKey;
  if (c === 'Escape') { askKey = null; drawBinds(); return; } if (!c || /^(Tab|F\d+|Meta.*|ContextMenu|Digit[1-4])$/.test(c)) return;
  for (const q in BIND) if (q !== k && BIND[q] === c) BIND[q] = BIND[k]; BIND[k] = c; askKey = null; releaseAll(); saveBinds();
}, true);
bindAll();
/* 從頭開始：要按兩次才算數 */
{ let arm = 0; const b = $('bWipe'); b.onclick = () => { if (!arm) { arm = setTimeout(() => { arm = 0; b.textContent = '從頭開始'; }, 3500); b.textContent = '再按一次就會清除'; return; } clearTimeout(arm); arm = 0; b.textContent = '從頭開始'; own.clear(); paid.clear(); shards = 6; GL = {}; gR = gF = gGot = 0; saveSk(); ST.max = 0; try { localStorage.setItem('pe-story', 0); } catch (e) {} toTitle(); }; }
