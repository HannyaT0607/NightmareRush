// inf.js：無限模式。破關後開放，四張面具都在，打到倒下為止
/* 每五波一段：換一個場景，第五波是頭目。敵人越後面越硬、越痛。打完第二、四、五波可以三選一拿加成 */
let INF = null;
const ILEG = [ // 場景編號、會出現的人、頭目
  { st: 0, p: 'nnfrsub', boss: 'HW' }, { st: 1, p: 'nckdj', boss: 'Z' }, { st: 3, p: 'nvvl', boss: 'A' }, { st: 2, p: 'oonv', boss: ['late', 'uncle'] }, { st: 1, p: 'ckdjm', boss: 'T' }, { st: 0, p: 'frsubm', boss: ['biao', 'guard'] },
];
const IHV = { b: 2.2, s: 1.4, m: 1.4, j: 1.4, v: 1.3 };
/* 加成：可以重複拿。x 是一次加多少 */
const BOON = {
  joy: { m: 0, n: '多笑一點', d: '戴著喜的時候，傷害多 20%' }, rage: { m: 1, n: '不用忍了', d: '戴著怒的時候，傷害多 20%' }, sad: { m: 2, n: '哭完再打', d: '戴著哀的時候，傷害多 20%' }, fun: { m: 3, n: '今天很閒', d: '戴著樂的時候，傷害多 20%' },
  mp: { m: 3, n: '心情很滿', d: '打中人時，情緒多漲 25%' }, tech: { m: 1, n: '有始有終', d: '收尾技和複合情緒的傷害多 25%' }, relay: { m: 0, n: '換我來', d: '接力的傷害多 50%' }, def: { m: 2, n: '不往心裡去', d: '受到的傷害少 12%' },
  eat: { m: 0, n: '吃飽再說', d: '每打倒一個人，回復 3 點血' }, dodge: { m: 3, n: '關我什麼事', d: '完美閃避時，回復 8 點血' }, long: { m: 2, n: '再撐一下', d: '連擊中斷前，可以多等半秒' },
  nap: { m: 2, n: '睡了一覺', d: '馬上回復 60 點血', once: 1 }, life: { m: 1, n: '再來一次', d: '倒下的時候，會站起來一次', once: 1 },
};
const bn = k => INF ? INF.b[k] || 0 : 0;
function infMul(e, a) { if (!INF || a.env) return 1; return (1 + .2 * bn(['joy', 'rage', 'sad', 'fun'][a.m])) * (p.mv && p.mv.tech ? 1 + .25 * bn('tech') : 1) * (a.rl ? 1 + .5 * bn('relay') : 1); }
const infTake = () => (1.1 + .055 * INF.n + Math.max(0, INF.n - 15) * .04) * Math.pow(.88, bn('def'));
function infDie() { if (INF && bn('eat')) p.hp = Math.min(100, p.hp + 3 * bn('eat')); }
function infRevive() { if (!INF || !bn('life') || p.hp > 0) return false; INF.b.life--; p.hp = 50; p.inv = 140; sfx('perfect'); sfx('learn'); slowT = 20; slowF = .3; for (let i = 0; i < 4; i++) ring(p.x, p.y + 28, p.z, EMO[i].l, 60 + i * 24, 18 + i * 5, 1); add({ k: 'word', s: '再來一次', x: p.x, y: 90, z: p.z, c: '#ffd76a', life: 60 }); for (const e of foes) if (Math.abs(e.x - p.x) < 150 && !e.boss) khit(e, p.m, { dmg: 10, ky: 5, kx: 3 }); return true; }
function goInf() { go('battle', 0); INF = { n: 0, b: {}, pick: 0, done: 1, leg: 0 }; fx = fx.filter(f => f.k !== 'wave'); add({ k: 'wave', s: '無限模式', life: 80 }); }
const legOf = n => ILEG[Math.floor((n - 1) / 5) % ILEG.length];
function infMove(st) { const s = stat; useStage(st); foes = []; fx = []; shots = []; bots = []; marks = []; setupProps(); stat = s; p.x = WORLD / 2; p.y = 0; p.mv = null; p.st = 'free'; cam = p.x - W / 2; resetCh(); setAmb(); }
function infWave() { // 場上清空的時候叫一次
  const I = INF; if (!I.done && [2, 4, 0].includes(I.n % 5)) { I.done = 1; waveT = 40; openBoon(); return; }
  if (I.n) gain(I.n % 5 === 0 ? 4 : 1); I.n++; I.done = 0; wave = I.n; const L = legOf(I.n), bs = I.n % 5 === 0; if (L.st !== stage) { infMove(L.st); add({ k: 'wave', s: STAGES[L.st].n, life: 60 }); }
  const hpk = 1 + .1 * (I.n - 1), put = (e, i, k) => { e.max = e.hp = e.lag = Math.round(e.hp * k); e.cool = rnd(50, 110); e.x = clamp(i % 2 ? cam - 30 - i * 14 : cam + W + 30 + i * 14, 20, WORLD - 20); e.z = rnd(182, 248); };
  if (bs) { const Q = L.boss, k = .62 + .045 * I.n; [...Q].forEach((q, i) => { if (typeof Q === 'string') addFoe(0, 212, q); else addElite(q, 0, 212); const e = foes[foes.length - 1]; put(e, i, k * (typeof Q === 'string' ? 1 : 1.3)); e.cool = 110; }); }
  else { let c = 2.2 + (I.n % 5) * .55 + I.n * .11, i = 0; c = Math.min(c, 8); while (c > .6 && i < 7) { const ty = L.p[Math.random() * L.p.length | 0]; addFoe(0, 212, ty); const e = foes[foes.length - 1]; put(e, i, hpk); if (I.n > 2 && Math.random() < .42) setEm(e, { m: Math.random() * 4 | 0, ward: Math.random() < Math.min(.5, .12 + I.n * .015) }); c -= IHV[ty] || 1; i++; } }
  waveT = 70; p.hp = Math.min(100, p.hp + (bs ? 25 : 7)); sfx('wave'); add({ k: 'wave', s: bs ? '第 ' + I.n + ' 波　頭目' : '第 ' + I.n + ' 波', life: bs ? 110 : 70 });
}
function infTick() { for (const e of foes) if (e.ty === 'A' && e.hp > 0) { const s = e.hp < e.max * .34 ? 2 : e.hp < e.max * .67 ? 1 : 0; if (s > (e.ph3 || 0)) { e.ph3 = s; e.sc = s > 1 ? 1.04 : 1.38; sfx('boom'); kick(6); } } if (!foes.length && --waveT <= 0) infWave(); }
/* 三選一 */
function openBoon() {
  const K = Object.keys(BOON).filter(k => !(k === 'nap' && p.hp > 70) && !(k === 'life' && bn('life'))), P = []; while (P.length < 3) P.push(K.splice(Math.random() * K.length | 0, 1)[0]); INF.pick = P; INF.pt = performance.now(); releaseAll(); sfx('learn');
  $('bnL').innerHTML = P.map((k, i) => { const q = BOON[k]; return `<button data-i="${i}" style="--c:${EMO[q.m].c}"><small>${i + 1}</small><strong>${q.n}</strong><span>${q.d}</span>${bn(k) ? `<em>已經有 ${bn(k)} 個</em>` : ''}</button>`; }).join(''); $('boon').hidden = false;
}
function takeBoon(i) { if (!INF || !INF.pick || performance.now() - INF.pt < 450) return; const k = INF.pick[i]; if (!k) return; INF.pick = 0; $('boon').hidden = true; if (k === 'nap') p.hp = Math.min(100, p.hp + 60); else INF.b[k] = bn(k) + 1; sfx('charge', 3); ring(p.x, p.y + 28, p.z, EMO[BOON[k].m].l, 80, 20, 1); releaseAll(); }
$('bnL').onclick = e => { const b = e.target.closest('button'); if (b) { audio(); takeBoon(+b.dataset.i); } };
/* 結束 */
let infB = 0; try { infB = +localStorage.getItem('nr-inf') || 0; } catch (e) {}
function infEnd() { const n = INF.n, rec = n > infB; if (rec) { infB = n; try { localStorage.setItem('nr-inf', n); } catch (e) {} } return rec ? `撐到第 ${n} 波，新紀錄` : `撐到第 ${n} 波，最遠到過第 ${infB} 波`; }
function infBtn() { const b = $('bInf'); b.hidden = !GOLD; b.textContent = infB ? `無限模式：第 ${infB} 波` : '無限模式'; }
$('bInf').onclick = () => { audio(); goInf(); }; infBtn();
