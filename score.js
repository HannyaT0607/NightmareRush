// score.js：分數。只是記好玩的，不影響劇情和能力，過關才統計
/* 連擊越高倍率越高（最多三倍）；同一套連段裡重複同一招只拿一半；其他全是加成 */
const SCL = { hit: '打中', ko: '擊倒', combo: '長連段', relay: '接力', tech: '收尾技', comp: '複合情緒', dodge: '完美閃避', env: '借用場景', bonus: '過關獎勵' };
const newSc = () => ({ p: {}, n: {}, base: 0, hurt: 0, fall: 0 }); let SC = newSc();
const cpSc = s => ({ ...s, p: { ...s.p }, n: { ...s.n } }), scSum = s => Object.values(s.p).reduce((a, b) => a + b, 0);
const scOn = () => scene === 'battle' && !ST.ls && !demo; // 練習、教學、示範都不算
const scMul = () => 1 + Math.min(2, combo.n / 25);
function scAdd(k, v, mul = 1) { if (!scOn()) return; SC.p[k] = (SC.p[k] || 0) + Math.round(v * mul / 10) * 10; SC.n[k] = (SC.n[k] || 0) + 1; }
function scHit(a, fresh, d) { if (!scOn()) return; SC.base += d; if (a.env) return scAdd('env', 60, scMul()); scAdd('hit', a.stop >= 9 ? 40 : 20, scMul() * (fresh ? 1 : .5)); }
function scKo(e) { if (!scOn()) return; scAdd('ko', e.boss ? 3000 : e.elite ? 1200 : e.hvy ? 500 : 250, scMul()); }
const scTech = t => { if (t === 3) scAdd('tech', 200, scMul()); else if (t === 4) scAdd('comp', combo.cx === '五味雜陳' ? 2500 : 900, scMul()); };
const scCombo = c => { if (c.n >= 10) scAdd('combo', Math.min(4000, c.n * c.n * 1.2)); };
/* 評等：總分和打出的總傷害相比，所以每一關的標準一樣 */
const SCG = [[0, '丙'], [15, '乙'], [26, '甲'], [38, '優'], [52, '特優'], [72, '忘我']];
const scGrade = s => SCG.filter(g => scSum(s) / Math.max(60, s.base) >= g[0]).pop()[1];
let SCB = {}; try { SCB = JSON.parse(localStorage.getItem('nr-score') || '{}') || {}; } catch (e) {}
const scKey = () => INF ? 'inf' : ST.on ? 'c' + ST.ch : 's' + stage, fmt = n => String(n).replace(/\B(?=(\d{3})+$)/g, ',');
function scEnd(win) { // 結算，畫在過關畫面上
  const el = $('endP'); if (!win && ST.on) { el.innerHTML = ''; return; }
  if (win) { const add_ = (v, n) => { SC.p.bonus = (SC.p.bonus || 0) + v; SC.bn = [...(SC.bn || []), n]; }; add_(1000, '過關'); if (!SC.fall) add_(2000, '一次過關'); if (!SC.hurt) add_(5000, '完全沒受傷'); else if (SC.hurt <= 3) add_(1500, '幾乎沒受傷'); }
  const tot = scSum(SC), g = scGrade(SC), k = scKey(), old = SCB[k], rec = !old || tot > old.s; if (rec) { SCB[k] = { s: tot, g }; try { localStorage.setItem('nr-score', JSON.stringify(SCB)); } catch (e) {} }
  el.innerHTML = `<div class="sct"><strong id="scG"></strong><div><b id="scT">0</b><small>${rec && old ? '新紀錄' : old ? '最高 ' + fmt(old.s) : '分'}</small></div></div><dl>` + Object.keys(SCL).filter(q => SC.p[q]).map((q, i) => `<div style="animation-delay:${i * 90 + 200}ms"><dt>${SCL[q]}${SC.n[q] ? `<i>×${SC.n[q]}</i>` : ''}</dt><dd>${fmt(SC.p[q])}</dd></div>`).join('') + '</dl>' + (SC.bn ? `<p>${SC.bn.map(q => `<span>${q}</span>`).join('')}</p>` : '');
  brush($('scG'), g, 34, 2); $('scG').classList.toggle('hi', SCG.findIndex(q => q[1] === g) >= 4);
  const t0 = performance.now(), run = () => { const f = Math.min(1, (performance.now() - t0) / 1100), e = $('scT'); if (!e) return; e.textContent = fmt(Math.round(tot * (1 - (1 - f) ** 3) / 10) * 10); if (f < 1) requestAnimationFrame(run); else e.textContent = fmt(tot); }; run();
}
