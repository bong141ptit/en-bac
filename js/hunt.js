'use strict';
/* Truy kích: rượt đuổi không điểm dừng trong hẻm đá, dùng lại địch bay theo ray của chase.js.
   Mỗi đợt một kiểu, cứ sáu đợt gặp Quạ Thợ Rèn, ba đợt đổi một vùng hẻm. Kỷ lục nằm ở PROG.hunt = { w: số đợt đã qua, s: điểm }. */
const huntOk = () => PROG.all || !!PROG.stars[24];
const huntText = () => PROG.hunt && PROG.hunt.w > 0 ? 'Kỷ lục: qua ' + (PROG.hunt.w | 0) + ' đợt' : 'Vừa luồn hẻm vừa bắn, càng lâu càng nhanh';
const HUNT = [ // [tên đợt, các tốp theo số đợt w]
  ['Tốp chở hàng', w => [['jet', 2], ['jet', 2 + (w > 6)]]],
  ['Hàng rào Quạ con', w => [['drone', 4 + Math.min(3, w >> 2), 'face'], ['drone', 5, 'face'], ['jet', 1 + (w > 5)]]],
  ['Kẻ bám đuôi', w => [['jet', 2, 'tail'], [w > 7 ? 'ace' : 'jet', 2, 'tail']]],
  ['Bãi mìn', w => [['ace', 1 + (w > 8), 'mine'], ['drone', 4, 'face'], ['ace', 1, 'mine']]],
  ['Quạ Đỏ dẫn đầu', w => [['jet', 2], ['ace', 2 + (w > 10)]]]
];
function startHunt() {
  clearRadio(); const m = { n: 'Truy kích', ch: 6, par: 0, zone: 0, can: DUEL.on && DUEL.mi == 'hunt' ? DUEL.seed || 1 : 1 + (Math.random() * 9999 | 0), steps: [] };
  MI = { m, i: null, hunt: true, w: 0, rest: 0, k: -1, s: {}, t: 0, low: 1, ease: 1, rings: [], ally: null, det: 0, end: 0, win: false, why: '' };
  setDay(...GO_ZONE[0].sky); startChase(m); huntWave(); talk('lam', 'Hẻm đá đầy Quạ. Cứ bám theo, tôi đếm giúp cậu.');
}
function huntWave() {
  const w = ++MI.w, k = w - 1, d = DIFF[opt.diff], A = MI.gorge, late = Math.max(0, k - 9); G.wave = Math.min(4, 1 + (w >> 1));
  G.dd = { ...d, hp: d.hp * (1 + .07 * k + .012 * late * late) * (1 + .5 * gearPow()), dmg: d.dmg * (1 + .085 * k + .01 * late * late) * (1 + .3 * gearPow()), aim: d.aim * Math.min(1.6, 1 + .03 * k), mis: d.mis + (w > 8 ? 1 : 0) };
  A.cap = Math.min(1, .35 + .05 * k); A.gap = Math.max(4, 13 - k * .7); if (w > 4 && A.nextGust > 1e8) A.nextGust = A.d + 500;
  if (w > 1 && w % 3 == 1) { GO.zn = (GO.zn + 1) % GO_ZONE.length; MI.sky = 9; }
  const boss = w % 6 == 0, h = HUNT[(k - (k / 6 | 0)) % HUNT.length]; MI.k++; MI.c = 0; MI.rest = 0;
  MI.s = boss ? { smith: .55 + w * .03, g: 'Đợt ' + w + '   Hạ Quạ Thợ Rèn' } : { chase: h[1](w), g: 'Đợt ' + w }; if (!boss) say('Đợt ' + w, h[0], 2.2); SND.mood(boss ? 2 : 1); SND.play('wave');
}
const huntSpd = () => Math.min(62, (MI.w - 1) * 4);
function huntNext() { // qua một đợt: hồi sức, cứ hai đợt chọn một thẻ
  MI.rest = 2.2; ev('wave'); G.score += 250 + MI.w * 50; say('Xong đợt ' + MI.w, '', 1.8); SND.play('win'); PL.hp = Math.min(hero().hp, PL.hp + 28); PL.mis = hero().mis; PL.fl = hero().fl; for (const m of missiles) if (m.foe) m.tgt = null;
}
function updateHunt(dt) { // trả về true khi đang nghỉ giữa hai đợt
  if (MI.sky > 0 && (MI.sky -= dt) <= 0) { const z = GO_ZONE[GO.zn]; setDay(...z.sky); G.white = .35; say(z.n, '', 1.8); }
  if (!(MI.rest > 0)) return false; const M0 = MI; if ((MI.rest -= dt) <= 0) { if (MI.w % 2) huntWave(); else offerPerks(() => { if (MI !== M0) return; ev('perk'); huntWave(); PL.inv = Math.max(PL.inv, 1.2); }, 'Qua đợt ' + MI.w); } return true;
}
function finishHunt() {
  const n = MI.w - (MI.rest > 0 ? 0 : 1), old = PROG.hunt, best = n > 0 && (!old || !(old.w > 0) || n > old.w || n == old.w && G.score > old.s); if (best) PROG.hunt = { w: n, s: G.score }; addMas(Math.min(40, n * 4));
  const coin = Math.round(Math.min(900, n * 50 + G.score / 220) * [.8, 1, 1.3][opt.diff]); pay(coin); const got = n >= 6 ? loot(n >= 12) : '';
  $('oT').textContent = best && old ? 'Kỷ lục mới' : 'Rơi trong hẻm'; $('oS').hidden = false; $('oS').textContent = n + ' đợt'; $('oD').textContent = duelEnd(n > DUEL.v) + (deathWhy() || 'Máy bay đã rơi.') + ' Kỷ lục: ' + (PROG.hunt ? 'qua ' + PROG.hunt.w + ' đợt' : 'chưa có') + '.'; $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true;
  $('oL').textContent = [got, ...(G.notes || [])].filter(Boolean).slice(0, 3).join('. '); G.notes = []; $('oL').hidden = !$('oL').textContent; $('revive').hidden = true;
  $('again').textContent = 'Truy kích tiếp'; $('again').onclick = () => begin(false, null, 'hunt'); $('swap').onclick = () => openHangar({ mi: 'hunt' }); const seed = MI.m.can; $('share').onclick = () => shareCard(n + ' đợt', 'Truy kích trong hẻm đá', n ? '#thach=hunt.' + seed + '.' + n : ''); $('home').textContent = 'Về Thử sức'; $('home').onclick = () => { show('menu'); openPage('modes'); };
  show('over'); SND.mood(0);
}
