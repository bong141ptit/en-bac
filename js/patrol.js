'use strict';
/* Tuần tra: nhiệm vụ ghép ngẫu nhiên từ các chặng có sẵn, khó dần theo cấp. Thua thì gặp lại đúng chuyến đó, thắng thì sang chuyến mới.
   Tiến độ nằm ở PROG.patrol = { lv: cấp đang bay, s: hạt giống, f: số lần thua liên tiếp }. */
const PATROL_AT = [['Hòn Mắt Mèo', 0], ['Rạn Đuôi Phượng', 0], ['Eo Gió Ngược', 2], ['Bãi Tàu Đắm', 1], ['Hòn Khói', 1], ['Vụng Đèn Mờ', 3], ['Dải Cát Bay', 0], ['Hang Sóng Vỗ', 4], ['Mỏm Cá Voi', 4], ['Cửa Trăng', 3], ['Đảo Không Tên', 2], ['Luồng Đá Ngầm', 1]];
const patrolOk = () => PROG.all || !!PROG.stars[5];
function patrolState() {
  const p = PROG.patrol && typeof PROG.patrol == 'object' ? PROG.patrol : (PROG.patrol = {});
  p.lv = clamp(Math.round(+p.lv) || 1, 1, 999); p.s = (+p.s >>> 0) || 1 + (Math.random() * 1e9 | 0); p.f = clamp(+p.f || 0, 0, 3); return p;
}
function patrolGen(lv, seed) {
  let z = (seed + lv * 7919) >>> 0; const R = () => { z = (z + 0x6D2B79F5) >>> 0; let t = z; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }, one = L => L[R() * L.length | 0], n = (a, b) => a + (R() * (b - a + 1) | 0);
  const [at, th] = one(PATROL_AT), power = Math.min(8.5, 2.8 + lv * .32), COST = { jet: 1, ace: 2, guard: 1.6, night: 1.6, aid: 1.4, drone: .35 };
  // Tốp địch theo sức mạnh cho trước; kiểu khó chỉ xuất hiện khi cấp đủ cao
  const group = p => { const f = {}; let k = 0; while (p > .3 && k < 9) { const c = one(['jet', 'jet', 'drone', 'drone', lv > 2 ? 'ace' : 'jet', lv > 4 ? 'guard' : 'jet', ...(lv > 9 ? ['aid'] : []), lv > 6 ? 'night' : 'drone']); if (COST[c] > p + .4) { p -= .4; continue; } const q = c == 'drone' ? 3 : 1; f[c] = (f[c] || 0) + q; k += q; p -= COST[c] * q; } return k ? f : { jet: 1 }; };
  const KIND = {
    rings: () => ({ rings: n(5, 7), g: 'Vòng tuần tra', say: [['lam', one(['Bay hết các vòng để quét khu vực này nhé.', 'Ra đa cần một đường bay chuẩn. Theo vòng sáng.'])]] }),
    dash: () => ({ rings: 7, limit: 46, g: 'Bám tín hiệu', fail: 'Tín hiệu đã tắt', say: [['lam', 'Có tín hiệu cầu cứu, yếu lắm! Bay nhanh lên!']] }),
    low: () => ({ rings: n(5, 6), low: true, g: 'Bay thấp', say: [['lam', 'Khu này còn ra đa cũ của Quạ. Giữ dưới hai trăm mét.']] }),
    arch: () => ({ rings: n(5, 7), low: true, arch: true, g: 'Luồn cổng đá', say: [['seu', one(['Luồn qua mấy vòm đá kia đi. Ra đa không nhìn thấu đá được đâu.', 'Đường này ta bay hồi trẻ. Nhẹ tay, vòm rộng hơn cháu tưởng.'])]] }),
    hunt: () => ({ foe: group(power), g: 'Hạ tốp địch', say: [[one(['lam', 'seu', 'chua'].slice(0, PROG.stars[15] ? 3 : 2)), one(['Có khách không mời. Tiễn họ về nhé.', 'Tốp này đi lẻ, đánh nhanh rồi rút.', 'Chúng đang vòng ra sau. Coi chừng lưng.'])]] }),
    bomb: () => ({ foe: { bomber: n(1, lv > 7 ? 3 : 2), ...group(power * .4) }, limit: 170, only: 'bomber', g: 'Hạ oanh tạc cơ', fail: 'Oanh tạc cơ đã tới bờ', say: [['lam', 'Oanh tạc cơ đang hướng vào bờ! Đánh chiếc lớn trước!']] }),
    fleet: () => ({ foe: { ship: n(1, lv > 7 ? 3 : 2), ...group(power * .4) }, only: 'ship', g: 'Đánh chìm tàu', say: [['seu', 'Tàu chiến. Bổ từ cao xuống, thả tên lửa rồi thoát.']] }),
    nest: () => ({ foe: { nest: n(1, lv > 7 ? 3 : 2), ...group(power * .35) }, only: 'nest', g: 'Phá trạm ra đa', say: [['lam', one(['Trạm ra đa trên đỉnh đảo. Bay thấp dưới hai trăm mét là nó mù.', 'Phá mấy cái chảo kia đi, cho chúng khỏi nhìn trộm.'])]] }),
    zep: () => ({ foe: { zep: 1, ...group(power * .5) }, only: 'zep', g: 'Hạ khí cầu pháo', say: [['seu', 'Khí cầu pháo. Chậm nhưng vỏ dày, đánh từ dưới bụng lên.']] }),
    hold: () => ({ dur: 60, wave: [group(power * .6), group(power * .6), group(power * .7)], g: 'Trụ vững', say: [['lam', 'Giữ vùng trời này một phút, tôi quét nốt dữ liệu!']] }),
    guard: () => ({ ally: 'ship', dur: 65, wave: [group(power * .6), group(power * .6), group(power * .7)], g: 'Giữ khí cầu', fail: 'Khinh khí cầu đã rơi', say: [['lam', 'Khinh khí cầu dân đi lạc vào đây. Đừng để ai chạm tới nó.']] })
  };
  const BOSS = [{ king: Math.min(1.3, .5 + lv * .03), g: 'Hạ Quạ Chúa giả', say: [['lam', 'Máy bay của Quạ Chúa? Không, không ai trong buồng lái cả!']] }, { twin: Math.min(.9, .34 + lv * .02), g: 'Hạ cặp song sinh giả', say: [['trang', 'Hai chiếc đó sao y máy bay bọn ta. Đánh dồn một chiếc trước.']] }, { drag: { gem: 4, hp: .8, flee: true }, g: 'Bắn vỡ ngọc rồng', say: [['lam', 'Cá Chình lại mộng du rồi! Bắn vỡ ngọc cho nó tỉnh!']] }, { isle: Math.min(1, .55 + lv * .01), g: 'Đánh chìm đảo sắt giả', say: [['lam', 'Lại một hòn đảo thừa trên bản đồ! Bắn mắt ra đa trước!']] }];
  const boss = lv % 5 == 0, open = ['rings', 'low', 'dash', 'arch', 'hunt'], mid = ['hunt', 'bomb', 'fleet', 'zep', 'hold', 'guard', 'nest'], ks = [one(open)]; if (lv > 3 && !boss) ks.push(one(mid)); let last = one(mid); while (ks.includes(last)) last = one(mid); if (!boss) ks.push(last);
  const steps = ks.map(k => KIND[k]()); if (boss) steps.push(BOSS[(lv / 5 - 1) % (PROG.stars[23] || PROG.all ? 4 : PROG.stars[19] ? 3 : 2)]);
  return { n: at, th, day: .05 + R() * .85, ch: Math.min(3, 1 + lv / 6 | 0), fin: 0, boss, steps, par: 0, ks };
}
const PATROL_D = { rings: 'quét vòng sáng', dash: 'bám tín hiệu', low: 'bay thấp', arch: 'luồn cổng đá', hunt: 'săn tốp địch', bomb: 'chặn oanh tạc', fleet: 'đánh tàu', nest: 'phá trạm ra đa', zep: 'hạ khí cầu pháo', hold: 'trụ vững', guard: 'hộ tống' };
const patrolText = () => { const p = patrolState(), m = patrolGen(p.lv, p.s); return m.n + ': ' + [...m.ks.map(k => PATROL_D[k]), m.boss && 'đánh trùm'].filter(Boolean).join(', rồi '); };
const patrolPay = lv => Math.min(400, 60 + lv * 10) + (lv % 5 ? 0 : 150);
function startPatrol() {
  const p = patrolState(), m = patrolGen(p.lv, p.s); clearRadio(); MI = { m, i: null, patrol: p.lv, k: -1, s: null, t: 0, low: 1, ease: 1 - .15 * p.f, rings: [], ally: null, det: 0, end: 0, win: false, why: '' };
  G.wave = m.ch; G.loop = Math.min(4, p.lv / 7 | 0); setDay(m.day, m.th); SND.mood(1); say(m.n, 'Tuần tra cấp ' + p.lv, 3.5); SND.play('wave'); nextStep();
}
function finishPatrol() {
  const { win, why, patrol: lv, t, low } = MI, p = patrolState(); let coin = Math.round((win ? patrolPay(lv) : 10) * [.8, 1, 1.3][opt.diff]);
  if (win) { p.lv = lv + 1; p.s = 1 + (Math.random() * 1e9 | 0); p.f = 0; ev('mis'); addMas(20); } else p.f = Math.min(3, p.f + 1); pay(coin); const got = win && (lv % 5 == 0 || Math.random() < .35) ? loot(lv % 5 == 0) : '';
  $('oT').textContent = win ? 'Tuần tra xong' : 'Thất bại'; $('oS').hidden = false; $('oS').textContent = 'Cấp ' + lv; $('oD').textContent = win ? `${clock(t)}, vỏ thấp nhất ${Math.round(low * 100)}%. Chuyến sau: ${patrolText()}.` : (why ? why + '.' : deathWhy() || 'Máy bay đã rơi.') + ' Chuyến này vẫn chờ, lượt sau địch bắn nhẹ hơn một chút.';
  $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true; $('oL').textContent = [got, ...(G.notes || [])].filter(Boolean).slice(0, 3).join('. '); G.notes = []; $('oL').hidden = !$('oL').textContent; $('revive').hidden = true;
  $('again').textContent = win ? 'Bay cấp ' + (lv + 1) : 'Bay lại'; $('again').onclick = () => begin(false, null, 'patrol'); $('swap').onclick = () => openHangar({ mi: 'patrol' }); $('share').onclick = () => shareCard('Cấp ' + lv, win ? 'Vừa xong một chuyến Tuần tra' : 'Đang bay Tuần tra'); $('home').textContent = 'Về Thử sức'; $('home').onclick = () => { show('menu'); openPage('modes'); };
  show('over'); SND.mood(0);
}
