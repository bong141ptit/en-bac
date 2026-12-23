'use strict';
/* Phi vụ tuần: mỗi tuần một kịch bản bốn chặng kèm một luật lạ, ai mở trò chơi trong tuần đó cũng gặp đúng kịch bản ấy, nên so được thời gian với nhau.
   Kịch bản dựng từ số thứ tự của tuần (đổi vào 0 giờ thứ hai theo giờ máy). Kỷ lục nằm ở PROG.week = { id: tuần, t: giây, m: huy chương }. */
const WEEKN = ['Chuyến hàng đêm trăng', 'Lưới lửa cửa vịnh', 'Tiếng gọi từ rạn đá', 'Đường bay thứ bảy', 'Bóng quạ trên mỏm đá', 'Sương tan lúc bảy giờ', 'Cánh buồm bị săn đuổi', 'Trận gió chướng', 'Đèn hiệu tắt', 'Khách từ chân trời'];
const WEEKS = { rings: 24, hunt: 48, bomb: 52, fleet: 55, nest: 62, zep: 48, hold: 64, guard: 69 }; // số giây một phi công khá cần cho từng kiểu chặng
const WEEKF = [
  { t: 62, s: { king: .95, g: 'Hạ đội trưởng tập trận', say: [['chua', 'Tuần này đến lượt ta canh cửa. Qua được ta thì về.']] } },
  { t: 95, s: { fort: 1, g: 'Hạ pháo đài tập trận', say: [['lam', 'Pháo đài tập trận đang nổi lên. Phá động cơ trước nhé!']] } },
  { t: 78, s: { foe: { zep: 2, ace: 3 }, g: 'Dọn đội khí cầu pháo', say: [['seu', 'Chặng cuối rồi. Hạ khí cầu trước hay dọn hộ vệ trước, tùy cháu.']] } }
];
const weekOk = () => PROG.all || !!PROG.stars[11];
const weekId = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5 + 3) / 7); };
const weekLeft = () => 7 - (new Date().getDay() + 6) % 7;
const weekNow = () => DUEL.on && DUEL.mi == 'week' ? DUEL.seed : weekId();
const weekMod = id => Object.keys(MODS)[(id * 7 + (id >>> 2)) % 4];
function weekGen(id) {
  const s = Math.imul(id, 2654435761) >>> 0, a = patrolGen(9, s), b = patrolGen(8, s ^ 0x5bd1e995), f = WEEKF[id % 3], L = [], seen = {}; let par = f.t;
  for (const [m, i] of [[a, 0], [a, 1], [b, 1], [a, 2], [b, 2]]) { const k = m.ks[i], st = m.steps[i]; if (!st || seen[k] || L.length > 2) continue; seen[k] = 1; const q = { ...st }; if (q.rings) delete q.limit; L.push(q); par += WEEKS[k] || WEEKS.rings; }
  return { n: WEEKN[id % WEEKN.length], ch: 2, th: a.th, day: a.day, fin: 1, par, ks: Object.keys(seen), steps: [...L, { ...f.s }] };
}
const weekMedal = (t, par) => t <= par * .6 ? 3 : t <= par * .9 ? 2 : 1;
const weekRec = () => { const r = PROG.week; return isObj(r) && r.id === weekId() && r.t > 0 ? { t: num(r.t, 1, 9999, 9999), m: Math.round(num(r.m, 1, 3, 1)) } : null; };
const weekText = () => { const id = weekId(), g = weekGen(id), r = weekRec(), d = weekLeft(); return g.n + ', ' + MODS[weekMod(id)].n.toLowerCase() + '. ' + (r ? 'Kỷ lục ' + secs(r.t) + (r.m < 3 ? ', ' + MEDAL[r.m + 1] + ' cần ' + clock(g.par * (r.m == 2 ? .6 : .9)) : '') : 'Bay xong lần đầu được 500 xu') + '. ' + (d > 1 ? 'Còn ' + d + ' ngày' : 'Hôm nay là ngày cuối'); };
function startWeek() {
  const id = weekNow(), m = weekGen(id); clearRadio(); MI = { m, i: null, week: id, k: -1, s: null, t: 0, low: 1, ease: 1, rings: [], ally: null, det: 0, end: 0, win: false, why: '' };
  G.wave = 2; G.loop = 0; setDay(m.day, m.th); SND.mood(1); say(m.n, DUEL.on ? 'Lời thách: xong dưới ' + duelVal() : MODS[G.mod].n + (isTouch && H < 250 ? '' : ': ' + MODS[G.mod].d.toLowerCase()), 4); SND.play('wave'); nextStep();
}
function finishWeek() {
  const { win, why, week: id, t, m, k } = MI, own = id === weekId(), old = own ? weekRec() : null, md = win ? weekMedal(t, m.par) : 0, best = win && own && (!old || t < old.t), du = duelEnd(win && t * 100 < DUEL.v);
  let coin = win ? own && !old ? 500 : 80 + md * 20 : 15 + k * 10; if (best) PROG.week = { id, t: Math.round(t * 100) / 100, m: md }; coin = Math.round(coin * [.8, 1, 1.3][opt.diff]); pay(coin); if (win) { ev('mis'); addMas(25); } const got = win && own && !old ? loot(true) : '';
  $('oT').textContent = !win ? 'Thất bại' : best && old ? 'Kỷ lục mới' : 'Xong phi vụ'; $('oS').hidden = false; $('oS').innerHTML = win ? secs(t) + `<i class="md" style="--c:${MCOL[md]}" title="Huy chương ${MEDAL[md]}"></i>` : 'Chặng ' + (k + 1) + '/' + m.steps.length;
  $('oD').textContent = du + (win ? (md < 3 ? 'Huy chương ' + MEDAL[md + 1] + ': dưới ' + clock(m.par * (md == 2 ? .6 : .9)) + '.' : 'Huy chương vàng!') : why ? why + '.' : deathWhy() || 'Máy bay đã rơi.');
  $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true; $('oL').textContent = [got, ...(G.notes || [])].filter(Boolean).slice(0, 3).join('. '); G.notes = []; $('oL').hidden = !$('oL').textContent; $('revive').hidden = true;
  $('again').textContent = 'Bay lại'; $('again').onclick = () => begin(false, null, 'week'); $('swap').onclick = () => openHangar({ mi: 'week' }); $('share').onclick = () => shareCard(win ? secs(t) : 'Chặng ' + (k + 1), 'Phi vụ tuần: ' + m.n, win ? '#thach=week.' + id + '.' + Math.round(t * 100) : '');
  $('home').textContent = 'Về Thử sức'; $('home').onclick = () => { show('menu'); openPage('modes'); }; show('over'); SND.mood(0);
}
