'use strict';
/* Tiến trình người chơi, chiến dịch, vô tận có thẻ sức mạnh, nhiệm vụ mỗi ngày.
   Lưu trong localStorage "enbac3d.prog". Không đổi thứ tự MIS và HERO_AT: bản lưu cũ dựa vào chúng. */

/* ---------- Tiến trình ---------- */
const HERO_AT = [0, 3, 8, 14, 20, 27]; // số sao để mở từng chiến cơ
const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const PROG = (() => {
  const old = store.get('prog'), had = store.get('best') || store.get('bag') || store.get('cp');
  // Người đã chơi bản trước giữ nguyên đủ sáu chiến cơ
  const p = Object.assign({ v: 1, coin: had ? 300 : 0, stars: {}, all: !!had, day: null, streak: 0, last: '', bestWave: 0 }, old);
  // Bản lưu hỏng hoặc bị sửa tay: mục nào sai kiểu thì bỏ riêng mục đó, phần còn lại giữ nguyên
  for (const k of ['coin', 'streak', 'bestWave']) p[k] = num(p[k], 0, 1e9, 0); for (const k of ['land', 'gorge']) if (p[k] != null) p[k] = num(p[k], 0, 1e6, 0); if (!isObj(p.stars)) p.stars = {}; if (p.rank != null) p.rank = num(p.rank, 0, 12, 0);
  for (const k of ['tot', 'feat', 'hard', 'sight', 'race', 'seen', 'paint', 'mix', 'fail', 'tips', 'patrol', 'rush', 'day', 'mas', 'vil', 'hunt', 'boss', 'season', 'war', 'week', 'echo', 'open']) if (p[k] != null && !isObj(p[k])) delete p[k];
  for (const k of ['paints', 'trails', 'top']) if (p[k] != null && !Array.isArray(p[k])) delete p[k]; if (p.top) p.top = p.top.filter(x => isObj(x) && isFinite(x.s)); if (p.race) for (const k in p.race) if (!isObj(p.race[k]) || !isFinite(p.race[k].t)) delete p.race[k];
  return p;
})();
const saveProg = () => store.set('prog', PROG);
const starSum = () => Object.values(PROG.stars).reduce((a, b) => a + b, 0);
const HERO_MI = { 6: 23, 7: 26 }; // chiến cơ mở bằng nhiệm vụ thay vì bằng sao
const heroOk = i => HERO_MI[i] !== undefined ? !!PROG.stars[HERO_MI[i]] : PROG.all || starSum() >= HERO_AT[i];
const nextMission = () => { const i = MIS.findIndex((_, i) => !PROG.stars[i]); return i < 0 ? MIS.length - 1 : i; };
const missionOk = i => i == 0 || !!PROG.stars[i - 1] || !!PROG.stars[i];
function pay(n) { PROG.coin += Math.round(n); saveProg(); }
const vn = n => Math.round(n).toLocaleString('vi');
const clock = s => { s = Math.max(0, Math.ceil(s)); return (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); };

// Giá mua và nâng cấp linh kiện
const buyCost = it => [150, 400, 900][it.t], upCost = (it, lv) => [120, 250, 450][it.t] * lv;
function buyItem(id) {
  const it = itemOf(id), lv = BAG.own[id] || 0, c = lv ? upCost(it, lv) : buyCost(it);
  if (lv >= 3) return false;
  if (PROG.coin < c) { toast('Cần thêm ' + vn(c - PROG.coin) + ' xu'); return false; }
  pay(-c); BAG.own[id] = lv + 1; HE = null; saveBag(); return true;
}

/* ---------- Nhân vật và bộ đàm ---------- */
const CAST = {
  lam: { n: 'Lam', f: 330, c: '#8fe3ff', i: 'M4 15c4 1 7-1 9-5 1-3 4-4 6-3l2 1-3 1c0 5-4 9-9 9l-3 3 1-4c-2 0-3-1-3-2z' },
  seu: { n: 'Bác Sếu', f: 165, c: '#fff4de', i: 'M3 17c5 1 8-1 9-5V6c0-2 3-3 4-1l5 2-5 1v5c0 4-3 7-7 7l-1 3-1-3c-2 0-3-1-4-3z' },
  chua: { n: 'Quạ Chúa', f: 105, c: '#ff6a4a', i: 'M2 9l6 1 3-4 2 3 3-3 1 4 5 2-6 2-2 5-3-3-4 3-1-5z' },
  ren: { n: 'Thợ Rèn', f: 88, c: '#ffa04a', i: 'M3 6h11c0 3-2 5-5 5v3h3l2 4H4l2-4V11C4 11 3 9 3 6zM15 6h5v3h-5z' },
  trang: { n: 'Quạ Trắng', f: 250, c: '#c9d2ff', i: 'M2 9l6 1 3-4 2 3 3-3 1 4 5 2-6 2-2 5-3-3-4 3-1-5z' }
};
const RADIO = { q: [], t: 0 };
const talk = (who, text) => RADIO.q.push([who, text]);
function clearRadio() { RADIO.q = []; RADIO.t = 0; $('radio').hidden = true; }
function updateRadio(dt) { if (CINE.ch && CINE.in > 0) return;
  const el = $('radio'), lo = ents.some(isBoss); if (lo != RADIO.lo) el.classList.toggle('low', RADIO.lo = lo); // thanh máu trùm vừa hiện thì thẻ bộ đàm nhích xuống ngay
  if (RADIO.t > 0 && (RADIO.t -= dt) > 0) return;
  if (RADIO.q.length && (G.msgT > .4 || !$('toast').hidden)) { el.hidden = true; return; } // chờ tiêu đề và thông báo tắt để khỏi chồng chữ
  const m = RADIO.q.shift();
  if (!m) { el.hidden = true; return; }
  const c = CAST[m[0]]; el.style.setProperty('--c', c.c);
  $('rI').firstChild.setAttribute('d', c.i); $('rN').textContent = c.n; $('rT').textContent = m[1];
  el.hidden = false; RADIO.t = Math.max(3.2, 1.6 + m[1].length * .055); SND.play('voice', { f: c.f, n: m[1].length });
}

/* ---------- Lời bộ đàm ngắn theo diễn biến trận đánh, thưa thôi để khỏi ồn ---------- */
const BARKS = {
  multi: [['lam', 'Liên tiếp luôn! Tôi ghi không kịp!'], ['seu', 'Giữ nhịp đó đi cháu.'], ['lam', 'Cả vịnh vừa reo lên kìa!'], ['seu', 'Tay lái này ta nhận ra. Giống ta hồi trẻ.'], ['lam', 'Khoan, bắn chậm thôi, tôi hết mực rồi!'], ['seu', 'Đừng đếm. Cứ bay.'], ['chua', 'Giờ thì ta hiểu sao mình thua.', 15], ['trang', 'Ngắm kìa. Đấy mới gọi là bay cặp với gió.', 16], ['ren', 'Hàn cả tháng, rơi trong ba giây.', 27]],
  low: [['lam', 'Vỏ mỏng lắm rồi! Giãn ra lấy lại sức đi!'], ['seu', 'Đừng liều. Chui vào mây cắt đuôi đã.'], ['lam', 'Khói đang ra từ cánh cậu đấy!'], ['seu', 'Bay về được mới là thắng. Nhớ lấy.'], ['lam', 'Lộn vòng đi, đừng để chúng ngắm!'], ['chua', 'Cánh ấy còn chịu được. Ta từng bay về với ít hơn thế.', 15], ['ren', 'Vỏ nứt rồi. Đừng cua gắt quá, để ta vá sau.', 27]],
  rock: [['seu', 'Nhìn khe trời, đừng nhìn vách.'], ['lam', 'Sát vách quá! Vào giữa hẻm đi!'], ['seu', 'Lái nhẹ thôi. Đá không tránh cháu đâu.'], ['lam', 'Vỏ mỏng lắm rồi! Nhìn xa hơn một chút!']],
  ace: [['seu', 'Hạ được Quạ Đỏ à. Khá.'], ['lam', 'Quạ Đỏ rơi rồi! Chúng đang rối loạn!'], ['seu', 'Hắn vòng đẹp đấy. Nhưng cháu vòng đẹp hơn.'], ['lam', 'Thêm một chiếc sơn đỏ xuống biển!'], ['seu', 'Nó rẽ trái trước khi bắn. Con nào cũng vậy.'], ['lam', 'Tôi vẽ thêm một vạch lên thân máy bay cậu nhé?'], ['chua', 'Đứa ấy ta dạy đấy. Dạy chưa kỹ.', 15]],
  big: [['lam', 'Trúng rồi! To thế mà cũng rơi!'], ['seu', 'Thấy chưa, càng to càng dễ ngắm.'], ['lam', 'Mặt biển sáng rực luôn!'], ['seu', 'Một cú đó chúng xây cả năm.'], ['lam', 'Trên bờ người ta đứng cả dậy xem kìa!'], ['ren', 'Chỗ ấy ta quên hàn. Mắt tinh đấy.', 27]],
  cloud: [['seu', 'Đúng rồi, mây che cho mình.'], ['lam', 'Chúng mất dấu cậu rồi!'], ['seu', 'Đếm tới ba rồi hãy ló ra.'], ['lam', 'Tôi cũng không thấy cậu đâu luôn!']]
};
const BRK = { cd: 10, last: '' };
function bark(k) {
  if (BRK.cd > 0 || G.free || G.over || G.mode != 'play' || RADIO.t > 0 || RADIO.q.length || MI && (MI.end || MI.rest > 0)) return;
  if (k == 'low' && MI && (MI.gorge || MI.cs)) k = 'rock'; const L = BARKS[k].filter(b => b[1] != BRK.last && (!b[2] || PROG.all || PROG.stars[b[2] - 1])), b = L[Math.random() * L.length | 0]; BRK.last = b[1]; BRK.cd = 16; talk(b[0], b[1]);
}

/* ---------- Chỉ dẫn đúng lúc: mỗi thao tác nhắc tới khi người chơi làm được một lần ---------- */
const tipT = (a, b) => () => isTouch ? a : b;
const TIPS = [
  { k: 'fl', b: 'tFl', t: tipT('Tên lửa đang tới, bấm Bẫy nhiệt', 'Tên lửa đang tới, bấm F thả bẫy nhiệt'), slow: 1.4, on: () => PL.fl >= 1 && missiles.some(m => m.foe && m.tgt === PL && m.p.distanceTo(PL.pos) < 800) },
  { k: 'mis', b: 'tMis', t: tipT('Đã khóa mục tiêu, bấm Tên lửa', 'Đã khóa mục tiêu, bấm chuột phải'), on: () => PL.lock >= 1 && PL.mis >= 1 },
  { k: 'sp', b: 'tSw', t: tipT('Đầy năng lượng, bấm Chiêu', 'Đầy năng lượng, bấm R tung tuyệt chiêu'), on: () => PL.sw >= 1 && !!PL.tgt },
  { k: 'hg', b: '', t: tipT('Địch ở sau lưng, đẩy cần hết cỡ để cua gắt', 'Địch ở sau lưng, rê chuột hết cỡ để cua gắt'), on: () => !(MI && MI.cs) && foes() > 0 && !ents.some(e => alive(e) && !e.dead && inFront(e, .3)) },
  { k: 'flip', b: 'tRoll', t: tipT('Đẩy cần lên hết rồi bấm Lộn để quay đầu', 'Ngóc mũi hết cỡ rồi bấm Q để quay đầu'), max: 3, on: () => !(MI && MI.gorge) && PROG.tips.hg && starSum() > 2 && PL.boost > .4 && PL.pos.y < 3000 && foes() > 0 && !ents.some(e => alive(e) && !e.dead && inFront(e, .2)) },
  { k: 'risk', b: '', t: () => 'Bay sát mặt biển để nạp nhanh Tăng tốc và Chiêu', on: () => PL.boost < .45 && PL.pos.y < 900 && foes() > 0 && starSum() > 2 },
  { k: 'weave', b: '', t: tipT('Ôm cua một vòng, về chạm vệt cánh cũ để giăng lưới', 'Ôm cua một vòng, về chạm vệt cánh cũ để giăng lưới bắt địch'), max: 4, on: () => weaveOk() && starSum() > 1 && foes() > 0 && ents.some(e => alive(e) && !e.dead && e.pos.distanceTo(PL.pos) < 500) },
  { k: 'bst', b: 'tBoost', t: tipT('Giữ Tăng tốc để bay nhanh', 'Giữ Shift để bay nhanh'), on: () => MI && MI.rings.length > 0 && MI.t > 5 && PL.boost > .5 }
];
const COACH = { on: null, t: 0, cd: 0, p: {} };
function coachOff() { if (COACH.on) $(COACH.on.b)?.classList.remove('hint'); COACH.on = null; }
// Chuyến bay đầu tiên: nút nào cần tới thì mới hiện, để người mới chỉ phải nhớ từng thứ một
const NEWB = { on: false, el: ['tMis', 'tFl', 'tSw', 'tRoll'], see: {} };
function newbie() {
  const on = isTouch && !!MI && MI.i === 0 && !starSum() && !PROG.all; if (on != NEWB.on) { NEWB.on = on; NEWB.see = {}; $('touch').classList.toggle('newb', on); for (const k of NEWB.el) $(k).classList.remove('seen'); } if (!on) return;
  const n = MI.rings.length > 0, w = { tMis: !n && MI.k > 0 && PL.lock > .5, tFl: missiles.some(m => m.foe && m.tgt === PL), tSw: !n && MI.k > 0 && PL.sw >= 1 }; for (const k in w) if (w[k] && !NEWB.see[k]) { NEWB.see[k] = 1; $(k).classList.add('seen'); }
}
function coach(dt) {
  newbie();
  BRK.cd -= dt; if (PL.hp < hero().hp * .3 && PL.hp > 0) { if (!BRK.low) { BRK.low = 1; bark('low'); } } else if (PL.hp > hero().hp * .6) BRK.low = 0;
  if (G.free || G.over) return coachOff(); const d = PROG.tips = PROG.tips || {}, p = COACH.p, did = { fl: PL.fl < p.fl, mis: PL.mis < p.mis, sp: PL.sw < p.sp - .5, bst: PL.bk > .6, hg: PL.hg > .9 }; COACH.p = { fl: PL.fl, mis: PL.mis, sp: PL.sw };
  for (const k in did) if (did[k] && !d[k]) { d[k] = 1; G.dirty = true; if (COACH.on && COACH.on.k == k) coachOff(); }
  if (COACH.on) { if ((COACH.t -= dt) < 0) { coachOff(); COACH.cd = 12; } return; } if ((COACH.cd -= dt) > 0) return;
  const s = TIPS.find(s => !d[s.k] && (s.slow || !(RADIO.t > 0)) && s.on()); if (s) { if (s.max && (d[s.k + 'N'] = (d[s.k + 'N'] || 0) + 1) >= s.max) d[s.k] = 1; COACH.on = s; COACH.t = 6; $(s.b)?.classList.add('hint'); if (s.slow) G.slow = Math.max(G.slow, s.slow); }
}

/* ---------- Chiến dịch ---------- */
const CHAP = ['Vịnh Đèn Trời', 'Biển Lửa', 'Giành lại bình minh', 'Tàn quân Quạ', 'Rồng dưới biển', 'Ngoài khơi xa'];
const byTouch = (a, b) => isTouch ? a : b;
/* Bước của nhiệm vụ:
   rings: số vòng phải bay qua (low: phải bay thấp, arch: vòng nằm trong cổng đá) | foe: hạ hết | limit: giới hạn giây
   twin: hai trùm bay cặp | ally: có đồng minh cần giữ | dur + wave: trụ đủ giây, địch tới theo từng tốp | king, fort: trùm
   isle: Đảo Sắt (hệ số máu), nằm trong js/isle.js
   drag: Rồng Thép { gem: số ngọc, hp: hệ số máu, flee: vỡ hết ngọc thì bỏ chạy } */
const MIS = [
  { n: 'Chuyến bay đầu tiên', ch: 0, day: .3, par: 50, b: 'Buổi bay tập trên vịnh. Nhưng sáng nay ra đa có vài chấm lạ.', out: ['lam', 'Hạ cánh thôi, Én Bạc. Mấy chiếc đó mang phù hiệu Quạ. Chúng chưa từng tới gần thế này.'], steps: [
    { rings: 5, g: 'Vòng sáng', say: [['lam', 'Én Bạc, đài chỉ huy đây. Làm nóng máy bằng năm vòng sáng nhé.'], ['lam', () => byTouch('Kéo cần bên trái để lái. Giữ Tăng tốc để bay nhanh hơn.', 'Rê chuột để lái. Giữ Shift để tăng tốc.')]] },
    { foe: { jet: 3 }, far: 1700, g: 'Hạ Quạ', say: [['lam', 'Khoan, ba máy bay lạ đang lao tới! Chúng nổ súng rồi!'], ['lam', () => byTouch('Đưa tâm ngắm vào địch, súng tự bắn. Khung chuyển đỏ thì bấm Tên lửa.', 'Chuột trái để bắn. Khi khung chuyển đỏ, bấm chuột phải phóng tên lửa.')]] }] },
  { n: 'Bóng đen từ mặt trời', ch: 0, day: .2, par: 58, b: 'Một phi đội Quạ bay ngược nắng để giấu mình. Chặn chúng trước khi tới làng chài.', out: ['seu', 'Bay ngược nắng là trò của Quạ Chúa. Ta biết hắn. Ngày xưa hắn bay cánh trái cho ta.'], steps: [
    { foe: { jet: 4 }, g: 'Hạ Quạ', say: [['lam', 'Bốn chiếc Quạ, hướng mặt trời. Đừng để chói mắt.'], ['seu', () => byTouch('Có tên lửa bám đuôi thì bấm Bẫy nhiệt, hoặc chui vào mây.', 'Có tên lửa bám đuôi thì bấm F thả bẫy nhiệt, hoặc chui vào mây.')]] },
    { foe: { jet: 2, ace: 1, drone: 5 }, g: 'Hạ tốp thứ hai', say: [['lam', 'Tốp thứ hai có Quạ con, chúng lao thẳng vào cậu! Bắn từ xa!'], ['lam', 'Còn chiếc sơn đỏ kia bay rất khác.']] }] },
  { n: 'Chặn oanh tạc', ch: 0, day: .35, par: 60, b: 'Ba oanh tạc cơ đang hướng vào bờ. Còn chưa đầy ba phút.', out: ['lam', 'Bờ biển an toàn. Cả làng đang thả đèn trời cảm ơn cậu đấy.'], steps: [
    { foe: { bomber: 3, jet: 2 }, limit: 170, only: 'bomber', g: 'Hạ oanh tạc cơ', fail: 'Oanh tạc cơ đã tới bờ', say: [['lam', 'Ba oanh tạc cơ! Bỏ qua lũ hộ tống, đánh máy bay lớn trước.'], ['seu', () => byTouch('Đủ năng lượng thì bấm Chiêu. Đừng để dành.', 'Đủ năng lượng thì bấm R tung tuyệt chiêu. Đừng để dành.')]] }] },
  { n: 'Hộ tống khinh khí cầu', ch: 0, day: .5, par: 80, b: 'Khinh khí cầu chở dân làng rời vịnh. Giữ nó còn nguyên cho tới khi ra khỏi vùng nguy hiểm.', out: ['seu', 'Quạ Chúa đánh cả dân thường. Vậy thì không còn đường lui nữa. Ra Biển Lửa thôi.'], steps: [
    { ally: 'ship', dur: 100, wave: [{ jet: 3 }, { jet: 2, drone: 4 }, { jet: 3 }, { jet: 2, ace: 1 }], g: 'Giữ khí cầu', fail: 'Khinh khí cầu đã rơi', say: [['lam', 'Hai trăm người trên khinh khí cầu. Đừng rời xa họ.'], ['lam', 'Mũi tên xanh chỉ hướng khí cầu. Bắn kẻ nào nhắm vào nó.']] }] },
  { n: 'Dưới tầm ra đa', ch: 1, day: .12, par: 95, b: 'Lẻn vào Biển Lửa. Bay sát mặt nước, lên cao là lộ.', out: ['lam', 'Ra đa của chúng mù rồi. Hạm đội Quạ ngay phía trước.'], steps: [
    { rings: 7, low: true, g: 'Bay thấp', say: [['lam', 'Ra đa quét trên hai trăm mét. Bám mặt nước mà bay.'], ['seu', 'Nhìn chân trời, đừng nhìn sóng. Nhẹ tay thôi.']] },
    { foe: { nest: 2, jet: 1 }, only: 'nest', g: 'Phá trạm ra đa', say: [['lam', 'Hai trạm ra đa trên đỉnh đảo kia! Ở dưới hai trăm mét là chúng mù. Tới gần rồi ngóc lên bắn!'], ['seu', 'Bay thẳng thì ăn cao xạ. Vòng theo sườn đảo mà vào.']] }] },
  { n: 'Hạm đội Quạ', ch: 1, day: .25, par: 75, b: 'Ba tàu chiến chắn cửa Biển Lửa. Bổ nhào từ trên cao, thả tên lửa rồi thoát.', out: ['chua', 'Én Bạc. Cái tên cũ đó mà cũng có đứa dám dùng lại sao?'], steps: [
    { foe: { ship: 3, jet: 2 }, only: 'ship', g: 'Đánh chìm tàu', say: [['lam', 'Ba tàu chiến, pháo phòng không dày đặc.'], ['seu', 'Đổi độ cao liên tục. Pháo thủ ghét nhất kẻ không bay thẳng.']] }] },
  { n: 'Phi đội Quạ Đỏ', ch: 1, day: .4, par: 80, b: 'Những phi công giỏi nhất của Quạ Chúa đang săn riêng cậu.', out: ['seu', 'Hạ cả Quạ Đỏ... Hồi bằng tuổi cháu, ta còn chưa làm được.'], steps: [
    { foe: { ace: 2 }, g: 'Hạ Quạ Đỏ', say: [['chua', 'Quạ Đỏ, mang cái đuôi con én đó về đây.'], ['lam', 'Hai chiếc đi trước, còn nữa phía sau!']] },
    { foe: { ace: 3 }, g: 'Hạ Quạ Đỏ', say: [['lam', 'Thêm ba chiếc! Chúng biết thả bẫy nhiệt, bắn súng chắc ăn hơn.']] },
    { foe: { ace: 2, jet: 4 }, g: 'Hạ tốp cứu viện', say: [['chua', 'Cả phi đội, cất cánh. Đừng để nó về tới tổ.'], ['seu', 'Hắn cuống rồi. Đánh nốt đi cháu.']] }] },
  { n: 'Quạ Chúa', ch: 1, day: .06, par: 105, b: 'Hắn đích thân cất cánh. Một mình cậu, một mình hắn. Chắc vậy.', out: ['chua', 'Khá lắm. Nhưng cứ nhìn lên trời đi, Én Bạc. Mặt trời của ngươi sắp tắt rồi.'], steps: [
    { king: 1, g: 'Hạ Quạ Chúa', say: [['chua', 'Sếu dạy ngươi bay ngược nắng chưa? Để ta dạy.'], ['seu', 'Bình tĩnh. Hắn luôn vòng trái trước khi phóng tên lửa.']] }] },
  { n: 'Bão tên lửa', ch: 2, day: .02, par: 86, b: 'Pháo đài Màn Đêm che kín mặt trời. Trụ lại đủ lâu để Lam tìm ra điểm yếu.', out: ['lam', 'Tìm ra rồi! Bốn động cơ nuôi lá chắn. Nhưng ta cần Bác Sếu.'], steps: [
    { dur: 90, wave: [{ jet: 3, drone: 4 }, { jet: 3, ace: 1 }, { bomber: 1, jet: 2 }, { ace: 2, drone: 6 }], g: 'Trụ vững', say: [['lam', 'Trời tối sầm rồi! Cho tôi chín mươi giây để quét pháo đài!'], ['seu', 'Mây là bạn. Tên lửa không nhìn xuyên mây được.']] }] },
  { n: 'Đón Bác Sếu', ch: 2, day: .1, par: 80, b: 'Bác Sếu tự lái chiếc máy bay cũ ra trận. Máy bay già, vỏ mỏng. Bay sát bác.', out: ['seu', 'Tay ta còn nóng. Đi, thầy trò mình lấy lại mặt trời.'], steps: [
    { ally: 'seu', dur: 95, wave: [{ jet: 3 }, { ace: 2 }, { jet: 3, drone: 3 }, { jet: 2, ace: 2 }], g: 'Giữ Bác Sếu', fail: 'Bác Sếu bị bắn hạ', say: [['seu', 'Hai mươi năm rồi ta mới nghe lại tiếng động cơ này.'], ['chua', 'Sếu già. Cuối cùng ông cũng chịu ra mặt.']] }] },
  { n: 'Tổng tấn công', ch: 2, day: .3, par: 115, b: 'Tất cả những gì Binh đoàn Quạ còn lại, trên trời lẫn dưới biển.', out: ['lam', 'Đường tới pháo đài đã trống. Cả vịnh đang nhìn lên trời, Én Bạc.'], steps: [
    { foe: { ship: 2, guard: 2 }, g: 'Phá vòng ngoài', say: [['lam', 'Vòng ngoài: hai tàu chiến và tốp Quạ Khiên hộ tống!']] },
    { foe: { bomber: 1, zep: 1, ace: 3 }, g: 'Phá vòng trong', say: [['seu', 'Khí cầu pháo kia chậm nhưng vỏ dày. Đánh từ dưới bụng lên!']] }] },
  { n: 'Pháo đài Màn Đêm', ch: 2, fin: 1, day: .0, par: 200, b: 'Phá bốn động cơ, đánh vào lõi, và trả mặt trời về cho vịnh.', out: ['lam', 'Bình minh rồi, Én Bạc. Bình minh thật rồi.'], steps: [
    { fort: 1, g: 'Phá pháo đài', say: [['lam', 'Nó đây rồi. Bốn động cơ, sáu tháp pháo. Phá động cơ trước!'], ['seu', 'Bay sát bụng nó, pháo khó xoay kịp.']] },
    { king: .75, day: .5, g: 'Trận cuối', say: [['chua', 'Pháo đài mất thì ta vẫn còn đôi cánh này!'], ['seu', 'Kết thúc đi, Én Bạc. Cho cả hắn nữa.']] }] },
  { n: 'Tín hiệu trong đêm', ch: 3, day: .3, par: 70, b: 'Một tín hiệu lạ phát ra từ vùng biển tối. Nó yếu dần, phải bay thật nhanh mới kịp.', out: ['chua', 'Khoan bắn. Ta gọi ngươi tới đây. Hai đứa học trò của ta đã cướp Binh đoàn, và đêm nay chúng sẽ đốt vịnh.'], steps: [
    { rings: 8, limit: 48, g: 'Bám tín hiệu', fail: 'Tín hiệu đã tắt', say: [['lam', 'Tín hiệu đang yếu dần! Bay qua các vòng trước khi nó tắt!'], ['lam', () => byTouch('Giữ Tăng tốc. Mỗi vòng sáng nạp đầy lại cho cậu.', 'Giữ Shift. Mỗi vòng sáng nạp đầy lại tăng tốc cho cậu.')]] },
    { foe: { jet: 1, night: 3, drone: 3 }, g: 'Hạ toán canh gác', say: [['lam', 'Có toán canh gác quanh nguồn phát. Dọn đường đi!']] }] },
  { n: 'Đêm thả đèn', ch: 3, day: .45, par: 85, b: 'Cả làng lên khinh khí cầu dự lễ thả đèn. Đúng lúc đó, phi đội phản loạn kéo tới.', out: ['seu', 'Hắn nói thật. Lần đầu tiên sau hai mươi năm, học trò cũ của ta nói thật.'], steps: [
    { ally: 'ship', dur: 100, wave: [{ drone: 6 }, { jet: 1, night: 2, drone: 2 }, { drone: 8 }, { zep: 1, ace: 1 }], g: 'Giữ khí cầu', fail: 'Khinh khí cầu đã rơi', say: [['lam', 'Quạ con, cả đàn, đang lao vào khí cầu! Bắn từ xa!'], ['trang', 'Đèn đẹp đấy. Tắt hết đi.']] }] },
  { n: 'Đôi cánh trái', ch: 3, th: 2, day: .1, par: 88, b: 'Quạ Chúa muốn dẫn đường tới sào huyệt. Tin hay không, đêm nay cậu phải giữ hắn sống.', out: ['chua', 'Ngươi vừa cứu mạng ta. Đừng bắt ta nói cảm ơn.'], steps: [
    { ally: 'chua', dur: 95, wave: [{ jet: 4 }, { ace: 2, jet: 1 }, { guard: 2, night: 1, drone: 2 }, { ace: 3 }], g: 'Giữ Quạ Chúa', fail: 'Quạ Chúa bị bắn hạ', say: [['chua', 'Bám sát ta. Và đừng có run tay.'], ['seu', 'Ngày xưa hắn bay cánh trái cho ta. Giờ thì cho cháu.']] }] },
  { n: 'Song sinh Quạ Trắng', ch: 3, day: .35, par: 170, fin: 1, b: 'Hai phi công, một cách nghĩ. Trận cuối dưới trăng, có kẻ thù cũ bay bên cạnh.', out: ['chua', 'Trời lại sáng rồi. Lần này ta nhìn nó cùng phía với các người.'], steps: [
    { ally: 'chua', tough: 900, foe: { ace: 2, drone: 5 }, g: 'Phá vòng gác', fail: 'Quạ Chúa bị bắn hạ', say: [['chua', 'Ta giữ sườn trái. Ngươi lo phía trước.'], ['trang', 'Thầy tới kìa. Mang theo cả con én.']] },
    { twin: .52, g: 'Hạ song sinh', fail: 'Quạ Chúa bị bắn hạ', say: [['trang', 'Một đứa bắn, một đứa vòng sau lưng. Thầy dạy vậy mà.'], ['chua', 'Đánh dồn một đứa trước. Chúng không quen bay một mình.']] }] },
  { n: 'Vệt sóng lạ', ch: 4, day: .8, par: 85, b: 'Một cái bóng rất dài lướt dưới mặt biển, ngay sát làng chài.', out: ['trang', 'Khoan bắn! Tín hiệu bọn ta phát đêm đó... nó đánh thức một thứ dưới đáy vịnh. Bọn ta không biết là nó còn sống.'], steps: [
    { rings: 7, low: true, arch: true, g: 'Lần theo vệt sóng', say: [['lam', 'Có gì đó dài lắm đang bơi dưới kia. Bám sát mặt nước giúp tôi.'], ['seu', 'Vịnh này ngày xưa có một cỗ máy bị chôn. Ta cứ tưởng là chuyện kể.']] },
    { foe: { night: 3, guard: 1, drone: 4 }, g: 'Hạ Quạ hoang', say: [['lam', 'Quạ, nhưng không có ai trong buồng lái! Có thứ gì đang điều khiển chúng!']] }] },
  { n: 'Đàn Quạ hoang', ch: 4, day: .95, par: 140, b: 'Những chiếc Quạ rơi năm xưa tự cất cánh, bay về làng chài.', out: ['chua', 'Máy bay của ta mà không nghe lời ta. Kẻ nào đang cầm lái, ta muốn gặp mặt.'], steps: [
    { foe: { guard: 3, drone: 5 }, g: 'Phá tường khiên', say: [['chua', 'Quạ Khiên do ta thiết kế. Lưng chúng mỏng như giấy, cứ vòng ra sau.']] },
    { foe: { zep: 1, jet: 2, drone: 3 }, g: 'Hạ khí cầu pháo', say: [['lam', 'Khí cầu pháo cũng tự bay à! Để dành bẫy nhiệt, nó phóng tên lửa từng cặp đấy.']] },
    { foe: { bomber: 2, night: 2, ace: 1 }, g: 'Chặn tốp ném bom', say: [['trang', 'Để bọn ta chỉ cho: Quạ Đêm giấu được thân, không giấu được khói cánh.'], ['lam', 'Tôi vẫn chưa quen được việc các người ở cùng phe đâu nhé.']] }] },
  { n: 'Bóng dài trong mây', ch: 4, day: .55, th: 2, par: 95, b: 'Nó trồi lên giữa cơn dông. Bắn vỡ ngọc, buộc nó lộ mặt.', out: ['seu', 'Rồng Thép. Người xưa rèn nó để giữ vịnh. Ngủ lâu quá, nó quên mất ai là bạn rồi.'], steps: [
    { foe: { jet: 3, night: 1 }, g: 'Dọn đường', say: [['lam', 'Mây dày quá, ra đa chỉ thấy một vệt dài. Rất dài.']] },
    { drag: { gem: 5, hp: 1, flee: true }, g: 'Bắn vỡ ngọc rồng', say: [['lam', 'Trời ơi. Đó là... một con rồng?'], ['seu', 'Ngọc trên lưng nuôi lá chắn của nó. Bám theo thân mà bắn!']] }] },
  { n: 'Rồng Thép', ch: 4, day: .7, par: 240, fin: 1, b: 'Nó đang tới làng chài. Phải đánh thức con rồng, bằng rất nhiều đạn.', out: ['lam', 'Lớp vỏ thép bong hết rồi, bên trong toàn ánh sáng! Nó tỉnh rồi. Tôi nghĩ từ nay nó gác vịnh cho mình ngủ.'], steps: [
    { ally: 'chua', tough: 900, foe: { guard: 2, night: 2 }, g: 'Phá vòng gác', fail: 'Quạ Chúa bị bắn hạ', say: [['chua', 'Rồng à. Cuối cùng cũng có đối thủ xứng tầm.'], ['trang', 'Bọn ta giữ làng chài. Lần này là thật.']] },
    { drag: { gem: 5, flee: true }, g: 'Bắn vỡ ngọc rồng', fail: 'Quạ Chúa bị bắn hạ', say: [['lam', 'Năm viên ngọc trên lưng! Vỡ hết là nó mất khiên!'], ['seu', 'Nó hít hơi là sắp phun lửa. Đừng bay thẳng trước mặt nó.']] },
    { foe: { jet: 3, ace: 1, drone: 5 }, g: 'Giữ làng chài', fail: 'Quạ Chúa bị bắn hạ', say: [['lam', 'Nó lặn mất rồi! Khoan, đàn Quạ hoang nhân lúc này ập vào làng!'], ['trang', 'Bọn ta chặn cánh trái. Cánh phải là của ngươi, Én Bạc.']] },
    { drag: { gem: 4, hp: .78 }, g: 'Đánh thức Rồng Thép', fail: 'Quạ Chúa bị bắn hạ', say: [['lam', 'Biển sôi lên kìa! Nó trồi lên lại, ngọc sáng rực!'], ['chua', 'Dồn hết vào nó. Bây giờ, hoặc không bao giờ.']] }] },
  { n: 'Hòn đảo biết đi', ch: 5, day: .6, par: 100, b: 'Sáng nay bản đồ thừa ra một hòn đảo. Chiều nay nó nằm chỗ khác.', out: ['chua', 'Không phải máy bay của ta. Không phải của bọn trẻ. Có kẻ khác ở ngoài kia.'], steps: [
    { rings: 6, arch: true, g: 'Dò luồng đá', say: [['lam', 'Bản đồ thừa một hòn đảo, Én Bạc. Luồn qua dãy cổng đá này để không ai thấy cậu.'], ['seu', 'Đảo mà biết đi thì không phải đảo.']] },
    { foe: { nest: 2, jet: 2 }, only: 'nest', g: 'Phá trạm gác', say: [['lam', 'Hai trạm ra đa mới tinh, sơn chưa khô. Phá chúng trước khi có kẻ biết mình tới.']] },
    { foe: { jet: 2, ace: 2 }, g: 'Hạ tốp tuần tiễu', say: [['trang', 'Máy bay kiểu Quạ, nhưng không có phù hiệu. Ai đã đóng chúng?']] }] },
  { n: 'Hạm đội không cờ', ch: 5, day: .22, par: 130, b: 'Tàu chiến không treo cờ, kéo theo những tấm lưới thép dài cả cây số.', out: ['lam', 'Tôi giải mã được rồi. Lưới thép, mồi ngọc, lồng dưới nước. Chúng tới bắt Cá Chình.'], steps: [
    { foe: { ship: 2, guard: 2 }, only: 'ship', g: 'Đánh chìm tàu', say: [['lam', 'Hai tàu chiến, không cờ, không trả lời điện đàm.'], ['chua', 'Kẻ giấu cờ là kẻ biết mình đang làm chuyện xấu. Ta rành mà.']] },
    { foe: { bomber: 2, night: 1, ace: 1, aid: 1 }, g: 'Chặn tốp tiếp viện', say: [['lam', 'Oanh tạc cơ từ ngoài khơi! Chúng cất cánh từ đâu, ngoài đó làm gì có sân bay?']] }] },
  { n: 'Lưới bắt rồng', ch: 5, day: .12, th: 2, par: 125, b: 'Cá Chình mắc lưới dưới đáy vịnh. Giữ bầu trời cho tới khi Lam cắt xong dây.', out: ['seu', 'Cá Chình thoát rồi. Còn hòn đảo kia vừa đổi hướng, và nó đang tiến về phía làng chài.'], steps: [
    { foe: { zep: 1, nest: 1, guard: 1 }, g: 'Cắt neo lưới', say: [['lam', 'Khí cầu và trạm trên đảo đang kéo hai đầu lưới. Hạ cả hai!']] },
    { dur: 75, wave: [{ guard: 1, drone: 4 }, { ace: 2, aid: 1 }, { night: 2, jet: 2 }], g: 'Trụ vững', say: [['lam', 'Lưới chùng rồi! Cho tôi hơn một phút để cắt nốt dây!'], ['chua', 'Một con rồng, một cô gái và một cái kìm. Ta già thật rồi.']] }] },
  { n: 'Đảo Sắt', ch: 5, day: .42, par: 220, fin: 1, b: 'Vỏ đá, ruột thép, bốn mắt ra đa. Kẻ săn rồng đang ở ngay trước cửa vịnh.', out: ['lam', 'Nó chìm rồi! Cá Chình lượn quanh chỗ đó hai vòng rồi mới lặn. Chắc là cảm ơn cậu đấy.'], steps: [
    { foe: { ace: 1, jet: 3 }, g: 'Phá vòng gác', say: [['lam', 'Hòn đảo ở ngay trước mặt. Tốp gác đang bay ra!'], ['seu', 'Cả vịnh ở sau lưng cháu. Bay cho thẳng, bắn cho chắc.']] },
    { isle: 1, g: 'Đánh chìm Đảo Sắt', say: [['lam', 'Bốn mắt ra đa trên bốn đỉnh đá! Bắn vỡ mắt là đá rụng!'], ['chua', 'Cả một con tàu đội lốt đảo. Ta mà nghĩ ra thì ngày xưa đã thắng.']] }] }
];
let MI = null;
const foes = k => ents.filter(e => !e.dead && !e.gone && !e.par && !e.gold && (!k || e.kind == k)).length;

// Luật riêng của thử thách mỗi ngày
const MODS = {
  gun: { n: 'Chỉ dùng súng', d: 'Không có tên lửa, bù lại chiêu nạp nhanh gấp đôi', h(h) { h.mis = 0; h.chg *= 2; } },
  glass: { n: 'Vỏ thủy tinh', d: 'Vỏ còn một nửa, sát thương gấp đôi', h(h) { h.hp = Math.round(h.hp / 2); h.gun = { ...h.gun, dmg: h.gun.dmg * 2 }; h.dmg *= 2; } },
  rain: { n: 'Mưa tên lửa', d: 'Mười tên lửa, nạp rất nhanh', h(h) { h.mis += 6; h.misR = 6; } },
  crowd: { n: 'Đàn quạ', d: 'Thêm một bầy Quạ con mỗi tốp địch', x: { drone: 6 } }
};
function dayDare() { // cùng một ngày thì mọi người gặp cùng một luật
  const d = rollDay(); let s = 7; for (const c of d.d) s = (s * 33 + c.charCodeAt(0)) >>> 0; const L = [1, 2, 3, 5, 6, 8, 9, 10, 13, 14, 17].filter(missionOk); if (!L.length) return null;
  return { mi: L[s % L.length], mod: Object.keys(MODS)[(s >>> 5) % 4] };
}
let again = null; // thua giữa chừng: { k: chặng, t: giờ đã bay }, dùng một lần cho lượt kế
function startMission(i, mod) {
  const m = MIS[i]; clearRadio(); MI = { m, i, k: -1, s: null, t: 0, low: 1, ease: 1 - Math.min(.45, .15 * ((PROG.fail || {})[i] || 0)), rings: [], ally: null, det: 0, end: 0, win: false, why: '' };
  G.wave = i ? 1 + m.ch : 0; setDay(m.day, m.th ?? m.ch); SND.mood(1); heatMission(i); say(m.n, mod ? 'Thử thách: ' + MODS[mod].n : 'Nhiệm vụ ' + (i + 1), 3.5); SND.play('wave');
  if (!again && !mod && !PROG.stars[i] && (!i || MIS[i - 1].ch != m.ch)) { CINE.ch = m.ch + 1; CINE.len = CINE.in = 3.8; PL.inv = 4.5; G.msgT = 1.6; }
  if (again) { const a = again; again = null; MI.k = a.k - 1; MI.t = a.t; MI.low = .45; const s = m.steps.slice(0, a.k).find(s => s.ally); if (s) MI.ally = makeAlly(s.ally, s.tough); G.sub = 'Bay tiếp từ chặng ' + (a.k + 1) + '/' + m.steps.length; }
  if (m.can) startChase(m); nextStep();
}
function nextStep() {
  if (MI.rush && MI.k >= 0 && MI.m.steps[MI.k + 1] && !MI.go) return rushRest(); MI.go = false; MI.solo = 0;
  const s = MI.s = MI.m.steps[++MI.k]; if (!s) return endMission(true);
  MI.kt = MI.t; MI.c = MI.wi = MI.det = MI.lw = 0; MI.more = false; for (const [w, t] of s.say || []) talk(w, typeof t == 'function' ? t() : t);
  if (MI.k) { PL.hp = Math.min(hero().hp, PL.hp + 30); PL.mis = hero().mis; PL.fl = hero().fl; }
  if (s.day !== undefined) { setDay(s.day, s.th || 0); G.white = .6; } if (MI.rush) say(s.n, s.g, 3.5);
  if (s.low && !MI.k) PL.pos.y = 170; if (s.rings) layRings(s.rings); if (s.foe) { formation(crowd(s.foe), s.far); if (MI.i > 2 || MI.patrol) maybeGold(.2); if (MI.patrol > 2) maybeEvent(.35); } if (s.ally && !MI.ally) MI.ally = makeAlly(s.ally, s.tough);
  if (s.king) { SND.mood(2); const p = PL.pos.clone().addScaledVector(PL.f, 2200).setY(clamp(PL.pos.y + 200, 600, 1800)), e = spawn('king', p, PL.f.clone().negate()); e.max = e.hp *= s.king; e.next = .66; MI.king = e; }
  if (s.fort) { SND.mood(2); spawnFort(); } if (s.isle) { SND.mood(2); spawnIsle({ hp: s.isle, story: MI.i === 23 }); } if (s.ring) { SND.mood(2); spawnRing({ hp: s.ring }); } if (s.drag) { SND.mood(2); spawnDragon(s.drag); }
  if (s.twin) { SND.mood(2); [-1, 1].forEach((k, i) => { const e = spawn('king', PL.pos.clone().addScaledVector(PL.f, 2200).addScaledVector(PL.r, k * 420).setY(clamp(PL.pos.y + 150, 600, 1800)), PL.f.clone().negate(), i ? 'twinB' : 'twinA'); e.max = e.hp *= s.twin; e.name = i ? 'Quạ Xám' : 'Quạ Trắng'; }); }
}
const crowd = l => MODS[G.mod] && MODS[G.mod].x ? { ...l, ...MODS[G.mod].x } : l;
function layRings(n) {
  const low = MI.s.low, arch = MI.s.arch, d = PL.f.clone().setY(0).normalize(), p = PL.pos.clone(); dropRings(); let y = p.y;
  for (let i = 0; i < n; i++) {
    let best = null; // thử vài hướng, chọn hướng không vướng đảo
    for (let q = 0; q < 14; q++) { const a = d.clone().applyAxisAngle(UP, rnd(-.42, .42) * (i ? 1 + q * .22 : .3 + q * .15)), b = p.clone().addScaledVector(a, i ? 620 : CINE.ch && CINE.in > 0 ? 1650 : 950); b.y = arch ? rnd(66, 100) : low ? rnd(70, 125) : clamp(y + rnd(-110, 110), 420, 1500); let ok = true; for (let t = .2; t <= 1.35; t += .19) { T1.copy(p).addScaledVector(a, 620 * t).setY(b.y); if (islandHit(T1, arch ? 215 : 95)) { ok = false; break; } } if (!best || ok) best = [a, b]; if (ok) break; }
    d.copy(best[0]); p.copy(best[1]); y = p.y; const m = new THREE.Mesh(GEO.ring, MAT.ring.clone()); m.position.copy(p); m.quaternion.setFromUnitVectors(v3(0, 0, 1), d); scene.add(m); MI.rings.push({ p: p.clone(), d: d.clone(), m });
  }
  if (arch) { dropGates(); raceGates(MI.rings); }
}
function dropRings() { for (const r of MI.rings) { scene.remove(r.m); r.m.material.dispose(); } MI.rings = []; }
const ALLY = { seu: { n: 'Bác Sếu', g: 'seu', s: 1.35, hp: 330 }, chua: { n: 'Quạ Chúa', g: 'king', s: 1.9, hp: 380 } };
function makeAlly(kind, hp) {
  const old = ALLY[kind], d = PL.f.clone().setY(0).normalize(), m = old ? jetMesh(GEO[old.g], true) : new THREE.Mesh(GEO.balloon, MAT.dull); if (old) m.scale.setScalar(old.s); scene.add(m);
  const p = PL.pos.clone().addScaledVector(d, 420).addScaledVector(PL.r, 60); p.y = Math.max(p.y, 950);
  hp = hp || (old ? old.hp : 420);
  return { kind, jet: old, name: old ? old.n : 'Khinh khí cầu', pos: p, d, vel: v3(), hp, max: hp, r: old ? 11 : 26, m, spd: old ? 150 : 58, gun: 2 };
}
function updateAlly(dt) {
  const a = MI.ally; if (!a || a.gone) return;
  if (a.jet) a.d.applyAxisAngle(UP, dt * .07);
  a.vel.copy(a.d).multiplyScalar(a.spd); a.pos.addScaledVector(a.vel, dt); a.pos.y = lerp(a.pos.y, 1000 + Math.sin(G.t * .3) * 25, dt * .3);
  TM.lookAt(T1.set(0, 0, 0), a.d, UP); a.m.quaternion.setFromRotationMatrix(TM); a.m.position.copy(a.pos);
  if (a.jet) { a.m.rotateZ(.18); a.m.flames.forEach(f => f.scale.set(.6, .6, 6)); if ((a.gun -= dt) < 0) { a.gun = .16; const e = ents.find(e => alive(e) && !e.dead && e.pos.distanceTo(a.pos) < 900); if (e) shoot(a.pos, T1.copy(e.pos).addScaledVector(e.vel, e.pos.distanceTo(a.pos) / 1200).sub(a.pos).normalize().multiplyScalar(1200).clone(), 1.6, false); else a.gun = .5; } }
  if (a.hp < a.max * .5 && Math.random() < dt * 22) puff(a.pos.x, a.pos.y + 4, a.pos.z, 0, 6, 0, 2.2, 4, 16, Math.random() < .3 ? FIRE : SMOKE, .2, .17, .2, .7, .6, 3);
  if (a.hp <= 0) { a.gone = true; explode(a.pos, a.vel, 3.5); snd3('boom', a.pos, 1, 6000); scene.remove(a.m); endMission(false, MI.s.fail); }
}
function hitAlly(n) { const a = MI && MI.ally; if (!a || a.gone || MI.end) return; a.hp -= n * D().dmg; a.hitT = G.t; if (!a.warn && a.hp < a.max * .4) { a.warn = 1; talk('lam', a.fixed ? 'Làng đang cháy! Quay về ngay, hạ chiếc gần nhất trước!' : a.jet ? 'Máy bay ' + a.name + ' đang cháy! Kéo địch ra chỗ khác!' : 'Khí cầu sắp không chịu nổi nữa! Quay lại ngay!'); } }
function updateMission(dt) {
  if (MI.echo) return updateEcho(dt); if (MI.war) return updateWar(dt); if (MI.cs) return updateChase(dt); if (MI.gorge) return updateGorge(dt); if (MI.land) return updateLand(dt); if (MI.race) return updateRace(dt); if (MI.village) { if (!(CINE.in > 0)) MI.t += dt; if (updateVillage(dt) && MI.end && (MI.end -= dt) <= 0) finishMission(); return; } if (MI.rush && updateRush(dt)) return;
  if (CINE.ch && CINE.in > 0) return; MI.t += MI.end ? 0 : dt; MI.low = Math.min(MI.low, PL.hp / hero().hp); updateAlly(dt);
  if (MI.end) { if (MI.win) for (const m of missiles) if (m.foe) m.tgt = null; if ((MI.end -= dt) <= 0) finishMission(); return; }
  const s = MI.s; MI.c += dt;
  if (s.limit && MI.c > s.limit) return endMission(false, s.fail);
  if (MI.gates) updateRaceGates(dt);
  if (s.rings) {
    MI.rings.forEach((r, i) => { const u = r.m.material.color; i ? u.setRGB(.9, .7, .45) : u.setRGB(4, 2.4, .8); r.m.material.opacity = i ? .5 : 1; r.m.scale.setScalar(i ? 1 : 1 + .05 * Math.sin(G.t * 6)); });
    const r = MI.rings[0], d = r.p.distanceTo(PL.pos);
    if (d < 58) { puff(r.p.x, r.p.y, r.p.z, 0, 0, 0, .7, 30, 90, RING, 5, 3, 1, .9); SND.play('lantern'); PL.boost = 1; G.score += 100; scene.remove(r.m); r.m.material.dispose(); MI.rings.shift(); if (!MI.rings.length) return nextStep(); }
    else if ((MI.miss = T1.copy(r.p).sub(PL.pos).normalize().dot(PL.f) < .35 ? (MI.miss || 0) + dt : 0) > 3.2 || d > 1300 && T1.dot(PL.f) < 0) { // lạc vòng quá ba giây thì đặt lại trước mũi, khỏi phải lượn vòng tìm
      MI.miss = 0; layRings(MI.rings.length); talk('lam', 'Lỡ vòng rồi. Tôi đặt lại phía trước cho cậu.'); }
    if (s.low) { MI.det = clamp(MI.det + (PL.pos.y > 200 ? dt / 2.6 : -dt / 3), 0, 1); if (MI.det >= 1) { MI.det = .25; if (!MI.seen) { MI.seen = 1; talk('lam', 'Lộ rồi! Xuống thấp ngay!'); } launch(T1.copy(PL.pos).addScaledVector(PL.f, 1300).addScaledVector(PL.r, rnd(-500, 500)).setY(20).clone(), UP, PL, true, 130, { coast: .8, dmg: 16 }); } }
    return;
  }
  if (s.king) { const e = MI.king; if (e.dead || e.gone) { for (const x of ents) if (x !== e && alive(x) && !x.par) { x.sc = 0; damage(x, 9999); } return nextStep(); } if (e.hp / e.max < e.next) { const first = e.next > .5; e.next = first ? .33 : -1; formation(first ? { jet: 3 } : { ace: 2 }, 2000); talk('chua', first ? 'Một mình? Ta có nói thế à?' : 'Không... Không thể là ngươi!'); } return; }
  if (s.twin) { const n = foes('king'); if (n == 1 && !MI.solo) { MI.solo = 1; talk('trang', 'Không! Ngươi... ngươi sẽ rơi cùng ta!'); formation({ drone: 4 }, 1800); } if (!n) { for (const x of ents) if (alive(x) && !x.par) { x.sc = 0; damage(x, 9999); } nextStep(); } return; }
  if (s.ring) { if (!ents.some(e => e.kind == 'ring' && !e.gone)) nextStep(); return; }
  if (s.isle) { if (!ents.some(e => e.kind == 'isle' && !e.gone)) nextStep(); return; }
  if (s.fort) { if (!ents.some(e => e.kind == 'fort' && !e.gone)) nextStep(); return; }
  if (s.drag) { if (!ents.some(e => e.kind == 'drag' && !e.gone)) { for (const x of ents) if (alive(x) && !x.par) { x.sc = 0; damage(x, 9999); } nextStep(); } return; }
  if (s.dur) { const n = s.wave.length; if (MI.wi < n && MI.c > MI.wi * s.dur * .8 / n + 2) { MI.lw = MI.c; formation(crowd(s.wave[MI.wi++]), 2000, MI.ally); } if (MI.wi < n && !foes() && MI.c > 8) MI.c = Math.max(MI.c, MI.wi * s.dur * .8 / n + 1);
    // Dọn sạch sớm: còn lâu thì gọi thêm một tốp, còn ít thì kết thúc luôn, không để người chơi bay chờ đồng hồ
    if (MI.wi >= n && !foes() && MI.c > MI.lw + 4 && MI.c < s.dur - 5) { if (s.dur - MI.c > 28 && !MI.more) { MI.more = true; MI.lw = MI.c; formation(crowd(s.wave[1] || s.wave[0]), 1800, MI.ally); G.note = { s: 'Tốp cuối tới rồi, hạ nốt là xong', t: 4 }; SND.play('wave'); } else MI.c = s.dur - 4; }
    if (MI.c > s.dur) nextStep(); return; }
  if (s.foe && !queue.length && !foes(s.only)) nextStep();
}
function endMission(win, why = '') {
  if (MI.end || G.over) return; MI.end = win ? 4.2 : 3; MI.win = win; MI.why = why; clearRadio(); if (win) { SND.mood(0); SND.play('win'); say('Hoàn thành nhiệm vụ', '', 4); if (MI.m.fin) { setDay(1); G.white = .8; } PL.inv = 9; for (const m of missiles) if (m.foe) m.tgt = null; } else { say('Nhiệm vụ thất bại', why, 3); }
}
function missionGoal() {
  if (MI.open) return owGoal(); if (MI.echo) return MI.end ? MI.m.n : echoGoal(); if (MI.war) return warGoal(); if (MI.cs) return csGoal(); if (MI.gorge) return gorgeGoal(); if (MI.land) return landGoal(); if (MI.race) return raceGoal(); if (MI.village) return MI.end ? 'Giữ làng chài' : MI.rest > 0 ? 'Đợt ' + MI.w + ' đã xong' : `Đợt ${MI.w}   Còn ${foes()}   Làng ${Math.ceil(100 * MI.ally.hp / MI.ally.max)}%`;
  const s = MI.s; if (MI.end || !s) return MI.m.n;
  if (s.rings) return s.g + ' ' + (s.rings - MI.rings.length) + '/' + s.rings + (s.limit ? '  ' + clock(s.limit - MI.c) : '');
  if (s.dur) return s.g + ' ' + clock(s.dur - MI.c);
  if (s.king || s.fort || s.drag || s.isle || s.ring) return s.g; if (s.twin) return s.g + ': còn ' + foes('king');
  return s.g + ': còn ' + foes(s.only) + (s.limit ? '  ' + clock(s.limit - MI.c) : '');
}
function clearMission() { if (!MI) return; clearEcho(); clearOpen(); clearGorge(); clearLand(); clearWar(); clearRace(); dropRings(); if (MI.ally && !MI.ally.gone) scene.remove(MI.ally.m); MI = null; clearRadio(); }
function finishMission() {
  if (MI.war) return finishWar(); if (MI.echo) return finishEcho();
  if (MI.gorge && !MI.cs) return finishGorge(); if (MI.land) return finishLand(); if (MI.race) return finishRace(); if (MI.rush) return finishRush(); if (MI.patrol) return finishPatrol(); if (MI.village) return finishVillage(); if (MI.hunt) return finishHunt(); if (MI.arena) return finishArena(); if (MI.week) return finishWeek();
  const { m, i, win, why } = MI, fast = MI.t <= m.par, safe = MI.low >= .5, st = win ? 1 + fast + safe : 0, old = PROG.stars[i] || 0, before = HEROES.map((_, h) => heroOk(h));
  let coin = win ? (old ? 45 : 110 + i * 15) + Math.max(0, st - old) * 50 : 0; coin = Math.round((coin + Math.min(120, G.score / 80)) * [.8, 1, 1.3][opt.diff]);
  // Thua nhiều lần cùng một nhiệm vụ thì địch bắn nhẹ dần, thắng thì trở lại như cũ
  PROG.fail = PROG.fail || {}; PROG.fail[i] = win ? 0 : Math.min(3, (PROG.fail[i] || 0) + 1);
  const dare = G.mod, first = dare && win && !rollDay().dare; if (dare) { coin = first ? 200 : 30; if (first) PROG.day.dare = true; } else if (st > old) { PROG.stars[i] = st; if (!old) mateNews(i); } pay(coin); if (win) addMas(20); if (win && !dare) { ev('mis'); if (st == 3) ev('star'); }
  // Qua nhiệm vụ ở mức Khó thì nhận huy hiệu, mỗi nhiệm vụ một lần
  const med = win && !dare && opt.diff == 2 && !(PROG.hard || {})[i]; if (med) { (PROG.hard = PROG.hard || {})[i] = 1; coin += 100; pay(100); }
  const got = win && (!old || Math.random() < .3) ? loot(m.steps.some(s => s.king || s.fort || s.twin || s.drag || s.isle || s.ring || s.smith)) : ''; const un = HEROES.filter((_, h) => !before[h] && heroOk(h)).map(h => h.name), next = win && !dare && !m.fin, chap = m.fin && win && !old && MIS[i + 1];
  $('oT').textContent = win ? 'Hoàn thành' : 'Thất bại'; $('oS').innerHTML = win ? starRow(st) : ''; $('oS').hidden = !win; $('oD').textContent = win ? `${clock(MI.t)} so với mốc ${clock(m.par)}, vỏ thấp nhất ${Math.round(MI.low * 100)}%` : why ? why + '.' : deathWhy() || 'Máy bay đã rơi. Thử đổi chiến cơ hoặc nâng cấp linh kiện.'; if (!win) $('oD').textContent += ' Lượt sau địch bắn nhẹ hơn.';
  $('oC').textContent = '+' + vn(coin) + ' xu'; $('oL').textContent = [chap && 'Mở chương mới: ' + CHAP[chap.ch], win && !old && !dare && { 1: 'Mở Hạ cánh tàu sân bay trong Thử sức', 2: 'Mở Hẻm Gió trong Thử sức', 3: 'Mở Vòng lặp bình minh trong Thử sức', 4: 'Mở chế độ Giữ làng chài trong Thử sức', 5: 'Mở chế độ Tuần tra trong Thử sức', 7: 'Mở chế độ Đấu trùm trong Thử sức', 24: 'Mở chế độ Truy kích trong Thử sức' }[i], med && 'Nhận huy hiệu Khó', un.length && 'Mở khóa ' + un.join(', '), got, ...(G.notes || [])].filter(Boolean).slice(0, 3).join('. '); G.notes = []; $('oL').hidden = !$('oL').textContent;
  $('oQ').hidden = !win; if (win) $('oQ').innerHTML = `<b style="color:${CAST[m.out[0]].c}">${CAST[m.out[0]].n}</b> ${m.out[1]}`;
  const end = win && !dare && m.fin; $('again').textContent = next ? 'Nhiệm vụ tiếp' : end ? 'Bay giữa bình minh' : 'Bay lại'; $('again').onclick = () => end ? epilogue(m.ch) : begin(false, null, next ? i + 1 : i, dare);
  const k = !win && !dare ? Math.min(MI.k, m.steps.length - 1) : 0, kt = MI.kt; $('revive').hidden = !k; $('again').classList.toggle('sub', !!k); if (k) { $('revive').textContent = `Bay tiếp chặng ${k + 1}/${m.steps.length}`; $('revive').onclick = () => { again = { k, t: kt }; begin(false, null, i); }; $('again').textContent = 'Bay từ đầu'; } $('share').onclick = () => shareCard(win ? st + ' sao' : vn(G.score) + ' điểm', `Nhiệm vụ ${i + 1}: ${m.n}`); $('swap').onclick = () => openHangar({ mi: next ? i + 1 : i, mod: dare }); $('home').textContent = 'Bản đồ'; $('home').onclick = () => { show('menu'); openPage('camp', next || chap ? i + 1 : i); };
  show('over'); if (un.length) { const h = HEROES.findIndex(x => x.name == un.at(-1)); setTimeout(() => showGain(h, { mi: next ? i + 1 : i }), 1500); } if (!win) SND.mood(0); else for (let k = 0; k < st; k++) setTimeout(() => G.mode == 'over' && SND.play('kill', { n: 2 + k * 2 }), 250 + k * 300); // tiếng chuông theo từng ngôi sao
}
// Đoạn kết: bay tự do trên vịnh đã yên, ba người nói lời cuối
function epilogue(ch = 2) {
  begin(true); setDay(1); G.msgT = 0; say(ch == 7 ? 'Mưa xuống ruộng muối' : ch == 6 ? 'Xưởng rèn đóng cửa' : ch == 5 ? 'Biển lại rộng' : ch == 4 ? 'Vịnh có rồng gác' : ch == 3 ? 'Bốn đôi cánh' : 'Bình minh thật', 'Vịnh Đèn Trời, sáng hôm sau', 5);
  for (const [w, t] of ch == 7 ? [['lam', 'Gió đổi hướng rồi. Ba ngày nay tôi mới thấy lại đường chân trời.'], ['ren', 'Máy gọi mưa mới đây. To bằng cái nồi. Có khóa, chìa ta đưa cậu giữ.'], ['trang', 'Mưa nhỏ xuống ruộng làng kìa. Đúng chỗ, đúng giờ.'], ['chua', 'Thầy ta lần đầu đóng một thứ không ai phải bắn hạ.'], ['seu', 'Bay chậm thôi, Én Bạc. Sáng nay trời đẹp như ngày đầu cháu cất cánh.']] : ch == 6 ? [['lam', 'Hẻm đá im rồi. Chỉ còn tiếng gió, nghe như ai thổi sáo.'], ['chua', 'Ta tìm được thầy ta rồi. Ông ấy còn sống, và rất bực mình.'], ['ren', 'Cánh trái cậu lệch hai phân. Bay thế mà cũng hạ được ta à.'], ['seu', 'Vịnh này đang thiếu người sửa thuyền đấy, ông thợ.'], ['ren', 'Thuyền thì quá dễ. Đưa cái máy bay kia đây ta xem.'], ['lam', 'Vậy là nhận lời rồi! Én Bạc, bay một vòng ăn mừng đi!'], ['lam', 'Mà này, cơn bão ngoài khơi lạ lắm. Nó đứng yên một chỗ. Tôi đánh dấu lại rồi.']] : ch == 5 ? [['lam', 'Bản đồ lại đúng số đảo như cũ. Tôi đếm ba lần rồi.'], ['seu', 'Ngoài kia còn người đóng những con tàu như thế. Nhưng không phải sáng nay.'], ['chua', 'Sáng nay ta đi câu. Ai đi cùng thì đừng nói nhiều.'], ['trang', 'Ông vừa rủ bọn ta đấy à?'], ['lam', 'Cá Chình ngoi lên kìa! Bay cạnh nó một vòng đi, Én Bạc.']] : ch == 4 ? [['lam', 'Ra đa có một vệt dài nằm yên dưới đáy vịnh. Tôi đặt tên cho nó rồi.'], ['chua', 'Để ta đoán. Một cái tên dễ thương.'], ['lam', 'Cá Chình.'], ['trang', 'Con rồng mạnh nhất vịnh này tên là Cá Chình.'], ['seu', 'Ngủ ngon nhé, Cá Chình. Sáng mai cả vịnh lại bay.']] : ch == 3 ? [['lam', 'Không còn tín hiệu lạ nào. Lần này tôi kiểm tra ba lần rồi.'], ['seu', 'Cánh trái của ta về rồi. Già cả, cộc cằn, nhưng về rồi.'], ['chua', 'Ông bay chậm hơn trước đấy, Sếu.'], ['seu', 'Còn anh thì nói nhiều hơn.'], ['lam', 'Cả vịnh lại thả đèn. Có một chiếc màu đen, họ thả cho Quạ Chúa đấy.'], ['lam', 'À, sáng nay dân chài thấy một vệt sóng dài lạ lắm. Tôi đánh dấu trên bản đồ rồi.']] : [['lam', 'Ra đa sạch bóng. Lần đầu tiên tôi được tắt còi báo động.'], ['seu', 'Ta từng nghĩ hai chữ Én Bạc đã rơi cùng ta năm ấy.'], ['seu', 'Hóa ra nó chỉ chờ một đôi cánh khác.'], ['lam', 'Cả vịnh đang thả đèn trời. Bay một vòng cho họ xem đi.'], ['chua', 'Én Bạc... Trời còn rộng lắm. Ta sẽ còn quay lại.'], ['lam', 'Khoan, tôi vừa bắt được một tín hiệu lạ. Tôi đánh dấu trên bản đồ Chiến dịch rồi nhé.']]) talk(w, t);
}
const starRow = n => [0, 1, 2].map(k => `<svg class="st${k < n ? ' on' : ''}" viewBox="0 0 24 24"><path d="M12 2l3 7 7 .6-5.300 4.800 1.600 7.200L12 17.800 5.700 21.600l1.600-7.200L2 9.600 9 9z"/></svg>`).join('');

/* ---------- Thẻ sức mạnh ở chế độ vô tận ---------- */
const PERKS = {
  gun: { n: 'Đạn nung đỏ', d: 'Pháo mạnh thêm 25%', max: 6 }, rate: { n: 'Nòng quay nhanh', d: 'Bắn nhanh thêm 18%', max: 5 },
  mis: { n: 'Kho tên lửa', d: 'Thêm 2 tên lửa, nạp nhanh hơn', max: 4 }, dmg: { n: 'Đầu đạn nặng', d: 'Tên lửa mạnh thêm 35%', max: 5 },
  hp: { n: 'Vỏ dày', d: 'Thêm 30 vỏ và hồi đầy', max: 6 }, reg: { n: 'Kim loại sống', d: 'Hồi 2 vỏ mỗi giây', max: 4 },
  turn: { n: 'Gió thuận', d: 'Xoay trở nhanh thêm 12%', max: 4 }, bst: { n: 'Phổi thép', d: 'Hồi tăng tốc nhanh gấp rưỡi, bay nhanh thêm 6%', max: 3 },
  chg: { n: 'Lõi khát', d: 'Tuyệt chiêu nạp nhanh thêm 40%', max: 4 }, leech: { n: 'Hút sinh khí', d: 'Mỗi lần hạ địch hồi 6 vỏ', max: 4 },
  chain: { n: 'Nổ dây chuyền', d: 'Địch nổ gây sát thương cho kẻ ở gần', max: 4 }, wing: { n: 'Én con', d: 'Máy bay phụ tự phóng tên lửa nhỏ', max: 4 }
};
function withPerks(h) {
  const w = MODS[G.mod]; if (w && w.h) w.h(h);
  const p = G.perks || {}; if (!Object.keys(p).length) return h; const g = k => p[k] || 0;
  h.gun = { ...h.gun, dmg: h.gun.dmg * (1 + .25 * g('gun')), cd: h.gun.cd / (1 + .18 * g('rate')) }; h.mis += 2 * g('mis'); h.misR = 1 + .5 * g('mis'); h.dmg *= 1 + .35 * g('dmg'); h.hp += 30 * g('hp'); h.reg += 2 * g('reg'); h.turn *= 1 + .12 * g('turn'); h.bst *= 1 + .5 * g('bst'); h.spd *= 1 + .06 * g('bst'); h.chg *= 1 + .4 * g('chg'); return h;
}
function offerPerks(then, title) {
  const c = Object.keys(PERKS).filter(k => (G.perks[k] || 0) < PERKS[k].max), pickd = []; while (pickd.length < 3 && c.length) pickd.push(c.splice(Math.random() * c.length | 0, 1)[0]); if (!pickd.length) return then();
  $('perks').innerHTML = pickd.map((k, i) => { const n = G.perks[k] || 0; return `<button type="button" id="perk${i}" data-k="${k}"><b>${PERKS[k].n}</b><span>${PERKS[k].d}</span><i>${n ? 'Đang có ' + n + ', lên ' + (n + 1) : 'Mới'}</i></button>`; }).join('');
  $('perkT').textContent = title || 'Qua đợt ' + (G.loop * 6 + G.wave + 1); show('perk');
  const at = performance.now(); $('perks').onclick = e => { const b = e.target.closest('button'); if (!b || performance.now() - at < 350) return; takePerk(b.dataset.k); $('perks').onclick = null; show('play'); then(); }; if (!isTouch) $('perk0').focus({ preventScroll: true });
}
function takePerk(k) { G.perks[k] = (G.perks[k] || 0) + 1; HE = null; const h = hero(); if (k == 'hp') PL.hp = h.hp; PL.mis = h.mis; SND.play('lantern'); if (k == 'wing') dressWings(); }
function dressWings() { const n = G.perks.wing || 0; for (const w of PL.wings || []) w.removeFromParent(); PL.wings = []; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1, m = new THREE.Mesh(heroGeo(opt.hero), MAT.body); m.scale.setScalar(.3); m.position.set(s * (11 + (i >> 1) * 4), 1.5, 5 + (i >> 1) * 4); PL.mesh.add(m); PL.wings.push(m); } }
function updatePerks(dt) { const n = G.perks.wing || 0; if (!n) return; if ((G.wt = (G.wt || 0) - dt) > 0) return; G.wt = 2.4 / n; let b = null, bd = 1600; for (const e of ents) if (alive(e) && !e.dead && !e.shield) { const d = e.pos.distanceTo(PL.pos); if (d < bd && inFront(e, .1)) { bd = d; b = e; } } if (!b) return; const w = PL.wings && PL.wings[Math.random() * PL.wings.length | 0], o = w ? w.getWorldPosition(v3()) : PL.pos.clone(); launch(o, PL.f, b, false, PL.spd + 80, { dmg: 22 + 4 * (G.loop * 6 + G.wave), turn: 3.6 }); }
function perkKill(e) { const p = G.perks; if (p.leech) PL.hp = Math.min(hero().hp, PL.hp + 6 * p.leech); if (p.chain && !e.par) { const at = e.pos.clone(), n = 45 * p.chain; puff(at.x, at.y, at.z, 0, 0, 0, .6, 20, 300, RING, 4, 2, .8, .8); queue.push({ t: .12, f() { for (const x of ents) if (alive(x) && !x.dead && x.pos.distanceTo(at) < 320 + x.r) damage(x, n); } }); } }

/* ---------- Nhiệm vụ mỗi ngày ---------- */
const TASKS = [
  { k: 'kill', n: 20, t: 'Hạ 20 mục tiêu', c: 120 }, { k: 'mis', n: 2, t: 'Hoàn thành 2 nhiệm vụ chiến dịch', c: 120 }, { k: 'wave', n: 5, t: 'Vượt 5 đợt vô tận', c: 140 },
  { k: 'lamp', n: 5, t: 'Tìm 5 đèn trời', c: 100 }, { k: 'spec', n: 5, t: 'Tung tuyệt chiêu 5 lần', c: 100 }, { k: 'ace', n: 4, t: 'Hạ 4 Quạ Đỏ', c: 140 }, { k: 'perk', n: 4, t: 'Chọn 4 thẻ sức mạnh', c: 100 },
  { k: 'risk', n: 6, t: 'Bay liều 6 lần', c: 120 }, { k: 'skim', n: 40, t: 'Lướt sát sóng 40 giây', c: 120 },
  { k: 'hold', n: 4, t: 'Giữ làng chài 4 đợt', c: 140, ok: () => vilOk() }, { k: 'crane', n: 1, t: 'Bay cùng đàn sếu khi ngắm cảnh', c: 100 },
  { k: 'canyon', n: 5, t: 'Bay 5 km trong Hẻm Gió', c: 130, ok: () => gorgeOk() }, { k: 'war', n: 1, t: 'Thắng một trận Đại không chiến', c: 150, ok: () => warOk() }
];
function rollDay() {
  const d = today(); if (PROG.day && PROG.day.d == d) return PROG.day; const y = new Date(); y.setDate(y.getDate() - 1); const yd = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
  let s = 0; for (const c of d) s = (s * 31 + c.charCodeAt(0)) >>> 0; const pool = TASKS.map((_, i) => i).filter(i => !TASKS[i].ok || TASKS[i].ok()), t = []; while (t.length < 3) { s = (s * 1103515245 + 12345) >>> 0; t.push(pool.splice((s >>> 8) % pool.length, 1)[0]); }
  PROG.streak = PROG.last == yd ? Math.min(7, PROG.streak + 1) : 1; PROG.last = d; PROG.day = { d, t, p: {}, got: {}, gift: false }; saveProg(); return PROG.day;
}
function ev(k, n = 1) { if (WR.by) return; countFeat(k, n); const d = rollDay(); for (const i of d.t) { const t = TASKS[i]; if (t.k == k && (d.p[k] || 0) < t.n) { d.p[k] = (d.p[k] || 0) + n; if (d.p[k] >= t.n) { note('Xong nhiệm vụ ngày: ' + t.t); } G.dirty = true; } } }
const giftOf = () => 40 + 20 * PROG.streak, dayReady = () => { const d = rollDay(); return !d.gift || d.t.some(i => (d.p[TASKS[i].k] || 0) >= TASKS[i].n && !d.got[i]); };
function dareRow() { const x = dayDare(); if (!x) return ''; const m = MODS[x.mod], g = PROG.day.dare; return `<button type="button" class="task" id="dare"><span><b>Thử thách: ${m.n}</b><small>${MIS[x.mi].n}. ${m.d}</small></span><em>${g ? 'Chơi lại' : 'Chơi, thưởng 200 xu'}</em></button>`; }
function drawDay() {
  const d = rollDay(); $('dayS').innerHTML = [1, 2, 3, 4, 5, 6, 7].map(i => `<i class="${i <= PROG.streak ? 'on' : ''}">${i}</i>`).join('');
  $('dayL').innerHTML = `<button type="button" class="task" id="gift" ${d.gift ? 'disabled' : ''}><span><b>Điểm danh ngày ${PROG.streak}</b><small>${d.gift ? 'Mai quay lại nhận ' + (40 + 20 * Math.min(7, PROG.streak + 1)) + ' xu' : 'Thưởng tăng dần đến ngày thứ bảy'}</small></span><em>${d.gift ? 'Đã nhận' : 'Nhận ' + giftOf() + ' xu'}</em></button>` + seasonRow() + dareRow() + d.t.map(i => { const t = TASKS[i], p = Math.min(t.n, d.p[t.k] || 0), ok = p >= t.n, g = d.got[i]; return `<button type="button" class="task" id="task${i}" data-i="${i}" ${ok && !g ? '' : 'disabled'}><span><b>${t.t}</b><u style="--p:${p / t.n}"></u></span><em>${g ? 'Đã nhận' : ok ? 'Nhận ' + t.c + ' xu' : p + '/' + t.n}</em></button>`; }).join('') + drawFeats() + drawSave(); drawCoin();
}

/* Nâng cấp ngay ở trang kết quả: món đáng tiền nhất mà đủ xu. Vị trí còn trống thì mua, món đang lắp thì nâng. */
function upTip() {
  const e = fitted(), L = []; for (const s of SLOTS) { const it = itemOf(e[s.k]); if (!it) { const b = ITEMS.filter(i => i.s == s.k && !BAG.own[i.id] && buyCost(i) <= PROG.coin).pop(); if (b) L.push({ it: b, c: buyCost(b), lv: 1, v: 9 + b.t }); } else { const lv = BAG.own[it.id] || 1; if (lv < 3 && upCost(it, lv) <= PROG.coin) L.push({ it, c: upCost(it, lv), lv: lv + 1, v: it.t * 2 - lv + (it.s == 'gun' ? .5 : it.s == 'arm' ? .3 : 0) }); } }
  return L.sort((a, b) => b.v - a.v)[0];
}
function drawUp() {
  const b = $('upgo'), t = upTip(); b.hidden = !t; $('swap').hidden = !!t && !$('revive').hidden; if (!t) return;
  b.innerHTML = `${t.lv > 1 ? 'Nâng' : 'Mua'} ${t.it.n}<small>${t.lv > 1 ? 'Lên cấp ' + t.lv + ', ' : ''}${vn(t.c)} xu</small>`;
  b.onclick = () => { if (!buyItem(t.it.id)) return; if (fitted()[t.it.s] != t.it.id) equip(t.it.id); SND.play('weld'); toast(t.it.n + ': ' + modText(t.it, BAG.own[t.it.id])); drawUp(); };
}

/* ---------- Trang bản đồ chiến dịch và trang mỗi ngày ---------- */
let page = '', selM = 0;
function drawCoin() { for (const e of document.querySelectorAll('.coin')) e.textContent = vn(PROG.coin) + ' xu'; $('bDay').classList.toggle('dot', dayReady() || featNew()); $('bModes').classList.toggle('dot', weekOk() && opt.wk !== weekId()); }
function openPage(p, i) { page = p; toastOff(); $('menu').hidden = !!p; $('camp').hidden = p != 'camp'; $('daily').hidden = p != 'daily'; $('modes').hidden = p != 'modes'; $('pilot').hidden = p != 'pilot'; if (p == 'pilot') drawPilot(); if (p == 'modes') drawModes(); if (p == 'camp') { selM = i ?? nextMission(); drawCamp(); } if (p == 'daily') drawDay(); if (!p && G.mode == 'menu' && !G.hangar) { drawMenu(); if (!isTouch) $('go').focus({ preventScroll: true }); } }
function drawCamp() {
  $('cSum').textContent = starSum() + '/' + MIS.length * 3 + ' sao';
  $('cList').innerHTML = CHAP.map((c, k) => `<h3>${c}</h3><div>` + MIS.map((m, i) => m.ch != k ? '' : `<button type="button" id="mis${i}" data-i="${i}" ${missionOk(i) ? '' : 'disabled'} aria-pressed="${i == selM}" ${(PROG.hard || {})[i] ? 'class="hard"' : ''}><b>${i + 1}</b><span>${missionOk(i) ? m.n : 'Chưa mở'}</span><i>${starRow(PROG.stars[i] || 0)}</i></button>`).join('') + '</div>').join('');
  const m = MIS[selM], s = PROG.stars[selM] || 0; $('cN').textContent = m.n; $('cB').textContent = m.b; $('cG').innerHTML = `<li>Hoàn thành nhiệm vụ</li><li>Xong trong ${clock(m.par)}</li><li>Vỏ không xuống dưới 50%</li>`; $('cR').textContent = s ? 'Bay lại: 45 xu, thêm 50 xu mỗi sao mới' + ((PROG.hard || {})[selM] ? '' : '. Mức Khó: huy hiệu và 100 xu') : 'Thưởng ' + (110 + selM * 15) + ' xu, 50 xu mỗi sao, 1 linh kiện';
  $('mis' + selM).scrollIntoView({ block: 'nearest' });
}
function drawMenu() { seasonHello();
  const i = nextMission(), n = starSum(), cp = store.get('cp'); $('go').innerHTML = `Vịnh Thất Lạc<small>${openText()}</small>`; $('bCamp').textContent = n ? 'Nhiệm vụ ' + (i + 1) : 'Nhiệm vụ'; const run = cp && (cp.wave || cp.loop); $('endless').innerHTML = `<span><b>Vô tận</b><small>${run ? 'Bay tiếp từ đợt ' + (cp.loop * 6 + cp.wave + 1) : 'Từng đợt Quạ nối nhau, chọn thẻ sức mạnh giữa hai đợt'}</small></span><em>${run ? 'Tiếp' : 'Bay'}</em>`;
  const b = store.get('best', 0); $('best').textContent = n >= MIS.length * 3 ? 'Phi công huyền thoại của Vịnh Đèn Trời' : b ? `Kỷ lục vô tận ${vn(b)} điểm` : 'Giành lại bình minh trên Vịnh Đèn Trời'; drawCoin(); drawRankBtn();
}
function bindStory() {
  bindRush();
  $('cList').onclick = e => { const b = e.target.closest('button'); if (!b) return; SND.init(); SND.play('click'); selM = +b.dataset.i; drawCamp(); }; $('cGo').onclick = () => { page = ''; openHangar({ mi: selM }); };
  for (const b of document.querySelectorAll('.back')) b.onclick = () => { SND.play('click'); openPage(''); }; $('bRank').onclick = () => { SND.init(); SND.play('click'); openPage('pilot'); }; $('bDay').onclick = () => { SND.init(); SND.play('click'); openPage('daily'); };
  $('dayL').onclick = e => { const b = e.target.closest('button'); if (!b) return; const d = rollDay(); SND.init(); if (b.id == 'svOut') return copySave(); if (b.id == 'svGo') return loadSave(); if (b.id == 'dare') { const x = dayDare(); page = ''; return openHangar({ mi: x.mi, mod: x.mod }); } if (b.dataset.f) takeFeat(b.dataset.f); else if (b.id == 'gift') { if (d.gift) return; d.gift = true; pay(giftOf()); } else { const i = +b.dataset.i; if (d.got[i]) return; d.got[i] = true; pay(TASKS[i].c); } SND.play('lantern'); drawDay(); };
  addEventListener('keydown', e => { if (e.code == 'Escape' && page) openPage(''); });
}
