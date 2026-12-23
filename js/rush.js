'use strict';
/* Đấu trùm: năm trận trùm nối tiếp, giữa hai trận chọn một thẻ sức mạnh. Dùng chung khung nhiệm vụ (MI) với chiến dịch.
   Kỷ lục nằm ở PROG.rush = { n: số trùm đã hạ, t: giây }. */
const RUSH = { n: 'Đấu trùm', ch: 2, fin: 1, par: 0, steps: [
  { n: 'Quạ Chúa', king: .55, day: .3, th: 0, g: 'Trùm 1/5', say: [['chua', 'Tập dượt thôi, Én Bạc. Đừng nghĩ ta sẽ nương tay.']] },
  { n: 'Song sinh Quạ Trắng', twin: .45, day: .35, th: 3, g: 'Trùm 2/5', say: [['trang', 'Nghe nói ngươi thích đánh hai chọi một.']] },
  { n: 'Pháo đài Màn Đêm', fort: 1, day: .05, th: 1, g: 'Trùm 3/5', say: [['lam', 'Chúng dựng lại pháo đài! Vẫn bài cũ, phá động cơ trước!']] },
  { n: 'Song sinh nổi giận', twin: .9, day: .5, th: 2, g: 'Trùm 4/5', say: [['trang', 'Lần này bọn ta không chờ nhau nữa.']] },
  { n: 'Quạ Chúa toàn lực', king: 1.45, day: .1, th: 1, g: 'Trùm 5/5', say: [['chua', 'Đủ rồi. Giờ thì ta bay thật.']] }
] };
const rushOk = () => PROG.all || !!PROG.stars[7]; // qua nhiệm vụ 8 là đã biết đánh Quạ Chúa
function startRush() {
  clearRadio(); MI = { m: RUSH, i: null, rush: true, rest: 0, k: -1, s: null, t: 0, low: 1, ease: 1, rings: [], ally: null, det: 0, end: 0, win: false, why: '' };
  G.wave = 3; SND.play('wave'); nextStep();
}
// Hạ xong một trùm: nghỉ một nhịp, hồi máy bay rồi chọn thẻ
function rushRest() {
  MI.rest = 3; SND.mood(0); SND.play('win'); ev('wave'); say('Hạ xong ' + MI.s.n, 'Còn ' + (RUSH.steps.length - MI.k - 1) + ' trùm', 2.8); clearRadio();
  PL.hp = Math.min(hero().hp, PL.hp + 40); PL.inv = Math.max(PL.inv, 2); for (const m of missiles) if (m.foe) m.tgt = null; for (const x of ents) if (alive(x) && !x.dead && !x.par) { x.sc = 0; damage(x, 9999); }
}
function updateRush(dt) { // trả về true khi đang nghỉ giữa hai trùm
  if (!(MI.rest > 0)) return false; const M0 = MI;
  if ((MI.rest -= dt) <= 0) { MI.rest = 0; offerPerks(() => { if (MI != M0) return; ev('perk'); MI.go = true; nextStep(); }, 'Hạ ' + (MI.k + 1) + '/' + RUSH.steps.length + ' trùm'); }
  return true;
}
const rushText = r => r.n >= RUSH.steps.length ? 'hạ đủ ' + r.n + ' trùm trong ' + clock(r.t) : 'hạ ' + r.n + ' trùm';
function finishRush() {
  const N = RUSH.steps.length, n = MI.win ? N : MI.k, t = MI.t, old = PROG.rush, best = n > 0 && (!old || n > old.n || n == old.n && t < old.t); if (best) PROG.rush = { n, t: Math.round(t * 10) / 10 };
  const coin = Math.round((n * 70 + (MI.win ? 250 : 0) + Math.min(100, G.score / 200)) * [.8, 1, 1.3][opt.diff]); pay(coin); const got = MI.win ? loot(true) : '';
  $('oT').textContent = MI.win ? 'Hạ trọn năm trùm' : best && old ? 'Kỷ lục mới' : 'Rơi máy bay'; $('oS').hidden = false; $('oS').textContent = MI.win ? clock(t) : n + '/' + N;
  $('oD').textContent = (MI.win ? 'Kỷ lục: ' : `Gục trước ${MI.s ? MI.s.n : 'trùm'}. Kỷ lục: `) + (PROG.rush ? rushText(PROG.rush) : 'chưa có') + '. ' + (MI.win ? '' : deathWhy()); $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true;
  $('oL').textContent = [got, ...(G.notes || [])].filter(Boolean).slice(0, 3).join('. '); G.notes = []; $('oL').hidden = !$('oL').textContent; $('revive').hidden = true;
  $('again').textContent = 'Đấu lại'; $('again').onclick = () => begin(false, null, 'rush'); $('swap').onclick = () => openHangar({ mi: 'rush' }); $('share').onclick = () => shareCard(MI && MI.win || n == N ? clock(t) : n + '/' + N + ' trùm', 'Chế độ Đấu trùm'); $('home').textContent = 'Về Thử sức'; $('home').onclick = () => { show('menu'); openPage('modes'); };
  show('over'); SND.mood(0);
}
function bindRush() {
  $('bModes').onclick = () => { if (weekOk()) { opt.wk = weekId(); saveOpt(); } SND.init(); SND.play('click'); openPage('modes'); };
  $('modeL').onclick = e => { const b = e.target.closest('button'); if (!b) return; SND.init(); SND.play('click'); if (b.dataset.go == 'duel') return startDuel(); if (b.dataset.go == 'rush' && !rushOk()) return toast('Qua nhiệm vụ 8 để mở Đấu trùm'); if (b.dataset.go == 'echo') { if (!echoOk()) return toast('Qua nhiệm vụ 4 để mở Vòng lặp bình minh'); EC.pick = null; } if (b.dataset.go == 'week' && !weekOk()) return toast('Qua nhiệm vụ 12 để mở Phi vụ tuần'); if (b.dataset.go == 'arena') return arenaOk() ? openCodex(arenaPage()) : toast('Qua nhiệm vụ 8 để mở Tái đấu trùm'); if (b.dataset.go == 'war' && !warOk()) return toast('Qua nhiệm vụ 8 để mở Đại không chiến'); if (b.dataset.go == 'patrol' && !patrolOk()) return toast('Qua nhiệm vụ 6 để mở Tuần tra'); if (b.dataset.go == 'gorge' && !gorgeOk()) return toast('Qua nhiệm vụ 3 để mở Hẻm Gió'); if (b.dataset.go == 'hunt' && !huntOk()) return toast('Qua nhiệm vụ 25 để mở Truy kích'); if (b.dataset.go == 'land' && !landOk()) return toast('Qua nhiệm vụ 2 để mở Hạ cánh tàu sân bay'); if (b.dataset.go == 'village' && !vilOk()) return toast('Qua nhiệm vụ 5 để mở Giữ làng chài'); b.dataset.go == 'codex' ? openCodex(Math.max(0, CODEX.findIndex(codexOk))) : openHangar({ mi: b.dataset.go }); };
}
