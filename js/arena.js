'use strict';
/* Tái đấu: mở Sổ tay, chọn một trùm đã gặp rồi thách nó. Thắng một bậc thì lần sau nó mạnh hơn một bậc, không có bậc cuối.
   Kỷ lục nằm ở PROG.boss[id] = { l: bậc cao nhất đã thắng, t: giây của bậc đó }. */
const ARENA = {
  king: { s: { king: 1 }, day: .3, th: 1, say: ['chua', 'Muốn đấu lại à? Được. Lần này ta không nhường đâu.'] },
  twin: { s: { twin: .8 }, day: .4, th: 3, say: ['trang', 'Hai chọi một. Luật cũ nhé.'] },
  fort: { s: { fort: 1 }, day: .05, th: 1, say: ['lam', 'Pháo đài tập trận đã nổi lên. Phá động cơ trước!'] },
  drag: { s: { drag: { gem: 5, hp: 1 } }, day: .6, th: 2, say: ['lam', 'Cá Chình muốn chơi đấy. Bắn vào ngọc thôi, nó không đau đâu.'] },
  isle: { s: { isle: 1 }, day: .5, th: 0, say: ['ren', 'Ta dựng lại Đảo Sắt cho cậu tập. Nhớ bốn mắt ra đa.'] },
  smith: { s: { smith: 1 }, day: .5, th: 2, can: 5, say: ['ren', 'Bắt được ta trong hẻm này đi rồi hãy nói chuyện.'] },
  ring: { s: { ring: 1 }, day: .3, th: 2, say: ['ren', 'Vành tập trận quay rồi. Phá sáu cột sét trước!'] }
};
const arRec = id => { const r = (PROG.boss || {})[id]; return isObj(r) ? { l: Math.round(num(r.l, 0, 999, 0)), t: num(r.t, 0, 9999, 0) } : { l: 0, t: 0 }; };
const arPay = l => Math.min(900, 140 + l * 60);
function startArena(id) {
  const a = ARENA[id], c = CODEX.find(x => x.id == id), l = arRec(id).l + 1, k = l - 1, d = DIFF[opt.diff], g = gearPow(), n = c.n + ' bậc ' + l;
  clearRadio(); const m = { n, ch: 2, fin: 1, par: 0, can: a.can, steps: [{ ...a.s, g: n, say: [a.say] }] };
  MI = { m, i: null, arena: id, lv: l, rest: 0, k: -1, s: null, t: 0, low: 1, ease: 1, rings: [], ally: null, det: 0, end: 0, win: false, why: '' };
  G.dd = { ...d, hp: d.hp * (1 + .14 * k) * (1 + .5 * g), dmg: d.dmg * (1 + .08 * k) * (1 + .3 * g), aim: d.aim * Math.min(1.8, 1 + .05 * k), mis: d.mis + Math.min(3, k / 3 | 0) };
  G.wave = 3; SND.play('wave'); setDay(a.day, a.th); if (a.can) startChase(m); nextStep();
}
function finishArena() {
  const id = MI.arena, win = MI.win, l = MI.lv, c = CODEX.find(x => x.id == id), first = win && l > arRec(id).l; if (first) { PROG.boss = isObj(PROG.boss) ? PROG.boss : {}; PROG.boss[id] = { l, t: Math.round(MI.t * 10) / 10 }; }
  const coin = Math.round((win ? arPay(l) : Math.min(60, G.score / 200)) * [.8, 1, 1.3][opt.diff]); pay(coin); if (win) addMas(15); const got = win && l % 3 == 0 ? loot(true) : '';
  $('oT').textContent = win ? 'Thắng bậc ' + l : 'Chưa hạ được'; $('oS').hidden = false; $('oS').textContent = win ? clock(MI.t) : c.n; $('oD').textContent = win ? 'Lần sau ' + c.n + ' sẽ mạnh hơn một bậc.' : (deathWhy() || 'Máy bay đã rơi.') + ' Mẹo: ' + c.tip; $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true;
  $('oL').textContent = [got, ...(G.notes || [])].filter(Boolean).slice(0, 3).join('. '); G.notes = []; $('oL').hidden = !$('oL').textContent; $('revive').hidden = true;
  $('again').textContent = win ? 'Đấu bậc ' + (l + 1) : 'Đấu lại'; $('again').onclick = () => begin(false, null, 'boss:' + id); $('swap').onclick = () => openHangar({ mi: 'boss:' + id }); $('share').onclick = () => shareCard(win ? 'Bậc ' + l : 'Bậc ' + (l - 1), 'Tái đấu ' + c.n);
  $('home').textContent = 'Về Sổ tay'; $('home').onclick = () => { show('menu'); openCodex(CODEX.indexOf(c)); }; show('over'); SND.mood(0);
}
function drawArenaBtn(c, ok) { // nút trong Sổ tay, chỉ có ở trang trùm đã mở
  let b = $('cxGo'); if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'cxGo'; b.className = 'main'; $('hangar').append(b); } b.hidden = !(ok && ARENA[c.id]); if (b.hidden) return;
  b.innerHTML = `Tái đấu bậc ${arRec(c.id).l + 1}<small>thưởng ${vn(arPay(arRec(c.id).l + 1))} xu</small>`; b.onclick = () => openHangar({ mi: 'boss:' + c.id });
}
// Hàng trong trang Thử sức: mở Sổ tay ở trùm vừa gặp gần nhất mà bậc còn thấp nhất
const arenaList = () => CODEX.filter(c => ARENA[c.id] && codexOk(c)), arenaOk = () => arenaList().length > 0;
const arenaText = () => { const L = arenaList(), m = Math.max(...L.map(c => arRec(c.id).l)); return m ? 'Bậc cao nhất đã thắng: ' + m : 'Chọn một trùm đã gặp, thắng một bậc thì nó mạnh thêm'; };
const arenaPage = () => { const L = arenaList(), m = Math.min(...L.map(c => arRec(c.id).l)); return CODEX.indexOf(L.filter(c => arRec(c.id).l == m).pop()); };
