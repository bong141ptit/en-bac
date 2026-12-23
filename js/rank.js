'use strict';
/* Quân hàm và hồ sơ phi công. Điểm quân hàm tính lại từ những gì đã làm (hạ địch, sao, trùm, thành tích, cấp Tuần tra, kỳ quan) nên bản lưu cũ có ngay bậc xứng đáng.
   PROG.rank chỉ nhớ bậc cao nhất đã nhận thưởng. */
const RANKS = [['Tân binh', 0], ['Hạ sĩ', 120], ['Trung sĩ', 320], ['Thượng sĩ', 650], ['Thiếu úy', 1100], ['Trung úy', 1700], ['Thượng úy', 2500], ['Đại úy', 3500], ['Thiếu tá', 4800], ['Trung tá', 6400], ['Thượng tá', 8400], ['Đại tá', 11000], ['Huyền thoại', 14500]];
const RK = { t: 0 };
const rankXp = () => { const t = PROG.tot || {}, n = k => num(t[k], 0, 1e7, 0); return Math.round(n('kill') * 3 + n('ace') * 5 + n('boss') * 30 + starSum() * 45 + Object.keys(PROG.hard || {}).length * 40 + Object.keys(PROG.feat || {}).length * 90 + ((PROG.patrol || {}).lv || 1) * 30 - 30 + SIGHTS.filter(s => (PROG.sight || {})[s.id]).length * 25 + num((PROG.war || {}).w, 0, 1e4, 0) * 30); };
const rankOf = () => { const x = rankXp(); let i = 0; while (i < RANKS.length - 1 && x >= RANKS[i + 1][1]) i++; return i; };
const rankPay = i => 50 + i * 50;
function rankIcon(i) { // hạ sĩ quan: vạch chữ V; cấp úy một gạch, cấp tá hai gạch kèm sao; trên cùng là đôi cánh
  const star = (x, y, r) => { let d = ''; for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, q = k % 2 ? r * .42 : r; d += (k ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return `<path d="${d}z"/>`; }; let h = '';
  if (i == 12) h = star(20, 15, 8) + '<path d="M11 22 1 15c1 8 6 13 14 15zM29 22l10-7c-1 8-6 13-14 15z"/>'; else if (i < 4) { for (let k = 0; k < Math.max(1, i); k++) h += `<path d="M8 ${25 - k * 7}l12-7 12 7v4.500l-12-7-12 7z"${i ? '' : ' opacity=".45"'}/>`; }
  else { const n = (i - 4) % 4 + 1, two = i > 7; h = `<path d="M5 29h30v3H5z"/>` + (two ? '<path d="M5 34h30v3H5z"/>' : ''); const P = [[[20, 17]], [[12, 17], [28, 17]], [[20, 9], [11, 20], [29, 20]], [[12, 9], [28, 9], [12, 21], [28, 21]]][n - 1]; for (const [x, y] of P) h += star(x, y, n == 1 ? 9 : n == 2 ? 7.5 : 6); }
  return `<svg class="rk" viewBox="0 0 40 40" aria-hidden="true">${h}</svg>`;
}
function rankInit() { if (!(PROG.rank >= 0)) PROG.rank = rankOf(); } // lần đầu có quân hàm: nhận bậc hiện tại, không trả thưởng dồn
function rankKill(e) { if (isBoss(e) && !e.par && !G.free) countFeat('boss', 1); }
function rankOver() { // gọi khi mở trang kết quả
  const t = PROG.tot = PROG.tot || {}; if (G.t < RK.t) RK.t = 0; t.fly = num(t.fly, 0, 1e9, 0) + Math.min(3600, G.t - RK.t); RK.t = G.t; rankInit(); const r = rankOf(); if (r <= PROG.rank) return saveProg(); let c = 0; for (let i = PROG.rank + 1; i <= r; i++) c += rankPay(i); PROG.rank = r; pay(c); drawCoin();
  const o = $(H < 260 ? 'oD' : 'oL'), q = o.textContent; o.innerHTML = `<b class="up">${rankIcon(r)}Thăng quân hàm ${RANKS[r][0]}, thưởng ${vn(c)} xu</b>`; if (q && H > 330) o.append(' ' + q); o.hidden = false; setTimeout(() => SND.play('win'), 500);
}
function rankBar() { const i = rankOf(), x = rankXp(), a = RANKS[i][1], b = i < 12 ? RANKS[i + 1][1] : a; return { i, n: RANKS[i][0], p: i < 12 ? (x - a) / (b - a) : 1, s: i < 12 ? `Còn ${vn(b - x)} điểm tới ${RANKS[i + 1][0]}, thưởng ${rankPay(i + 1)} xu` : 'Bậc cao nhất của Phi đội Én' }; }
function drawPilot() {
  rankInit(); const r = rankBar(), t = PROG.tot || {}, n = k => vn(num(t[k], 0, 1e9, 0)), m = Math.round(num(t.fly, 0, 1e9, 0) / 60), fav = HEROES.map((h, i) => [masXp(i), h.n, masRank(i)]).sort((a, b) => b[0] - a[0])[0], g = k => (PROG[k] && PROG[k].w | 0);
  const rows = [['Mục tiêu đã hạ', n('kill')], ['Quạ Đỏ đã hạ', n('ace')], ['Trùm đã hạ', n('boss')], ['Thời gian bay', m < 60 ? m + ' phút' : (m / 60 | 0) + ' giờ ' + m % 60 + ' phút'], ['Sao chiến dịch', starSum() + '/' + MIS.length * 3], ['Kỷ lục Vô tận', PROG.bestWave ? 'đợt ' + PROG.bestWave : 'chưa có'], ['Chiến cơ ruột', fav[0] ? fav[1] + ', bậc ' + fav[2] : 'chưa có'], ['Bay liều', n('risk') + ' lần'], ['Tuần tra', 'cấp ' + ((PROG.patrol || {}).lv || 1)], ['Hẻm Gió', PROG.gorge ? vn(PROG.gorge) + ' m' : 'chưa bay'], ['Giữ làng chài', g('vil') ? g('vil') + ' đợt' : 'chưa giữ'], ['Đại không chiến', g('war') ? 'thắng ' + g('war') + ' trận' : 'chưa thắng'], ['Kỳ quan đã thấy', SIGHTS.filter(s => (PROG.sight || {})[s.id]).length + '/' + SIGHTS.length], ['Đèn trời đã tìm', n('lamp')], ['Thành tích', Object.keys(PROG.feat || {}).length + '/' + FEATS.length]];
  $('pilL').innerHTML = `<div class="rkc">${rankIcon(r.i)}<p><b>${r.n}</b><u style="--p:${r.p}"></u><small>${r.s}</small></p></div><dl>${rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="rkl">${RANKS.map(([a], i) => `<span class="${i <= r.i ? 'on' : ''}">${rankIcon(i)}<small>${a}</small></span>`).join('')}</p>`;
}
function drawRankBtn() { rankInit(); const r = rankBar(); $('bRank').innerHTML = rankIcon(r.i); $('bRank').setAttribute('aria-label', 'Hồ sơ phi công, quân hàm ' + r.n); }
