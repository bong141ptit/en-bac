'use strict';
/* Màu sơn, thành tích, thẻ khoe điểm. Dữ liệu nằm chung trong PROG (localStorage "enbac3d.prog"). */

/* ---------- Màu sơn ---------- */
// Giữ nguyên id: bản lưu dựa vào chúng. c = [thân, bụng, viền 1, viền 2]; mi: mở bằng cách qua nhiệm vụ
const PAINTS = [
  { id: 'goc', n: 'Nguyên bản', d: 'Màu xuất xưởng', cost: 0 },
  { id: 'sen', n: 'Sen hồng', d: 'Dịu mà vẫn dữ', cost: 200, c: ['#f7c6d0', '#8a4a63', '#e0457b', '#ffe9b8'] },
  { id: 'bien', n: 'Xanh vịnh', d: 'Màu nước lúc nắng lên', cost: 200, c: ['#2f7fb5', '#17405f', '#ffd25e', '#ffffff'] },
  { id: 'rung', n: 'Rừng già', d: 'Sơn lính cũ của Bác Sếu', cost: 350, c: ['#5f7346', '#39452b', '#c9b27a', '#e8dfc0'] },
  { id: 'dem', n: 'Đêm sao', d: 'Thân tím than, viền xanh lạnh', cost: 500, c: ['#2b2348', '#120d22', '#8fe3ff', '#c58bff'] },
  { id: 'vang', n: 'Vàng ròng', d: 'Dành cho người dư xu', cost: 1200, c: ['#f0b93a', '#9a6412', '#fff2c4', '#d6402a'] },
  { id: 'qua', n: 'Quạ Chúa', d: 'Chiến lợi phẩm', mi: 7, c: ['#15111d', '#07060b', '#a63cff', '#ffcf5a'] },
  { id: 'binh', n: 'Bình minh', d: 'Phần thưởng của người giải phóng vịnh', mi: 11, c: ['#ff9a5c', '#a63d4f', '#ffe08a', '#fff4de'] },
  { id: 'rong', n: 'Vảy rồng', d: 'Quà của người đánh thức Rồng Thép', mi: 19, c: ['#3f8f84', '#1d3a3c', '#e8b84a', '#c23a28'] },
  { id: 'da', n: 'Vân đá', d: 'Màu vỏ đá của Đảo Sắt', mi: 23, c: ['#b9a58f', '#4c4650', '#ff7a3c', '#7fb08a'] },
  { id: 'tu', n: 'Tự phối', d: 'Chọn bốn màu theo ý bạn, mỗi chiếc một kiểu', cost: 300 }
];
const paintOf = i => PAINTS.find(p => p.id == ((PROG.paint || {})[i] || 'goc')) || PAINTS[0];
const paintOk = p => p.mi !== undefined ? !!PROG.stars[p.mi] : !p.cost || (PROG.paints || []).includes(p.id);
const paintGeo = {};
function heroGeo(i) {
  const p = paintOf(i); if (p.id == 'tu') return mixGeo(i); if (!p.c) return GEO.players[i];
  const k = i + p.id; return paintGeo[k] || (paintGeo[k] = jetGeo({ ...HEROES[i].shape, c: p.c }));
}
const paintCss = c => `linear-gradient(120deg,${c[0]} 45%,${c[2]} 45% 65%,${c[3]} 65% 78%,${c[1]} 78%)`;
function drawPaints() {
  const cur = paintOf(opt.hero);
  return '<h3 class="keep">Màu sơn</h3>' + PAINTS.filter(seasonShow).map(p => { const c = p.id == 'tu' ? mixOf(opt.hero) : p.c || HEROES[opt.hero].shape.c, ok = paintOk(p), on = p == cur; return `<div class="it${ok ? '' : ' no'}" style="--t:var(--cream)"><button type="button" id="pt-${p.id}" aria-pressed="${on}"><s style="background:${paintCss(c)}"></s><span><b>${p.n}</b><small>${p.d}</small></span><em>${ok ? (on ? 'Đang sơn' : 'Sơn') : p.mi !== undefined ? 'Qua nhiệm vụ ' + (p.mi + 1) : p.ss ? seasonNeed(p) : 'Mua ' + p.cost}</em></button></div>${on && p.id == 'tu' ? mixRow() : ''}`; }).join('');
}
function takePaint(id) {
  const p = PAINTS.find(x => x.id == id);
  if (!paintOk(p)) { if (p.mi !== undefined) { toast('Hoàn thành nhiệm vụ ' + (p.mi + 1) + ' để mở'); return false; } if (p.ss) { toast(seasonNeed(p) + ' để mở'); return false; } if (PROG.coin < p.cost) { toast('Cần thêm ' + vn(p.cost - PROG.coin) + ' xu'); return false; } (PROG.paints = PROG.paints || []).push(id); pay(-p.cost); }
  (PROG.paint = PROG.paint || {})[opt.hero] = id; saveProg(); return true;
}

/* ---------- Vệt cánh và lửa động cơ: c = màu vệt, f = màu lửa; r: đổi màu theo thời gian ---------- */
const TRAILS = [
  { id: 'may', n: 'Hơi nước', d: 'Vệt trắng tự nhiên', cost: 0, c: [1, .95, .9], f: [1.2, 2.6, 6] },
  { id: 'lua', n: 'Đuôi lửa', d: 'Đỏ cam như than hồng', cost: 800, c: [2.2, .26, .05], f: [6, 1.1, .2] },
  { id: 'luc', n: 'Lân tinh', d: 'Xanh lục như đom đóm vịnh', cost: 800, c: [.35, 1.9, .75], f: [.9, 5.4, 1.8] },
  { id: 'tim', n: 'Tử điện', d: 'Tím sáng, hợp trời đêm', cost: 1500, c: [1.35, .5, 2.5], f: [3.4, 1.1, 6.4] },
  { id: 'kim', n: 'Kim tuyến', d: 'Vàng óng, thấy từ xa', cost: 2500, c: [2.3, 1.6, .4], f: [5.6, 3.5, .8] },
  { id: 'cau', n: 'Cầu vồng', d: 'Đổi màu liên tục', cost: 5000, c: [2, 1.2, 2], f: [4, 3, 5], r: 1 }
];
const trailOk = t => !t.cost || (PROG.trails || []).includes(t.id), trailOf = () => { const t = TRAILS.find(x => x.id == PROG.trail); return t && trailOk(t) ? t : TRAILS[0]; };
function applyTrail() { const t = trailOf(); U.uTr.value.set(...t.c, t == TRAILS[0] ? 0 : t.r ? 2 : 1); MAT.flame.uniforms.uC.value.setRGB(...t.f); }
function tickTrail() { if (U.uTr.value.w < 2) return; const h = U.uT.value * .35, c = k => .5 + .5 * Math.cos(6.2832 * (h + k)); MAT.flame.uniforms.uC.value.setRGB(1 + c(0) * 5, 1 + c(.33) * 4, 1 + c(.67) * 5); }
function drawTrails() {
  const cur = trailOf(), css = c => { const m = Math.max(...c); return `rgb(${c.map(v => Math.round(255 * Math.pow(v / m, .6))).join(' ')})`; };
  return '<h3 class="keep">Vệt cánh và lửa động cơ</h3>' + TRAILS.filter(seasonShow).map(t => { const ok = trailOk(t), on = t == cur; return `<div class="it${ok ? '' : ' no'}" style="--t:var(--cream)"><button type="button" id="tr-${t.id}" aria-pressed="${on}"><s style="background:${t.r ? 'linear-gradient(120deg,#ff5a5a,#ffd35a,#5aff8c,#5ac8ff,#b45aff)' : `linear-gradient(120deg,${css(t.c)} 40%,${css(t.f)})`}"></s><span><b>${t.n}</b><small>${t.d}</small></span><em>${ok ? (on ? 'Đang dùng' : 'Dùng') : t.ss ? seasonNeed(t) : 'Mua ' + vn(t.cost)}</em></button></div>`; }).join('');
}
function takeTrail(id) {
  const t = TRAILS.find(x => x.id == id); if (!trailOk(t)) { if (t.ss) { toast(seasonNeed(t) + ' để mở'); return false; } if (PROG.coin < t.cost) { toast('Cần thêm ' + vn(t.cost - PROG.coin) + ' xu'); return false; } (PROG.trails = PROG.trails || []).push(id); pay(-t.cost); }
  PROG.trail = id; saveProg(); applyTrail(); return true;
}

/* ---------- Thành tích: k = bộ đếm trong PROG.tot, hoặc hàm v ---------- */
const FEATS = [
  { id: 'k1', t: 'Tân binh', d: 'Hạ 25 mục tiêu', k: 'kill', n: 25, c: 80 }, { id: 'k2', t: 'Phi công át chủ bài', d: 'Hạ 200 mục tiêu', k: 'kill', n: 200, c: 250 }, { id: 'k3', t: 'Nỗi sợ của Binh đoàn Quạ', d: 'Hạ 1.000 mục tiêu', k: 'kill', n: 1000, c: 800 },
  { id: 'a1', t: 'Thợ săn Quạ Đỏ', d: 'Hạ 30 Quạ Đỏ', k: 'ace', n: 30, c: 250 }, { id: 'l1', t: 'Người giữ đèn', d: 'Tìm 30 đèn trời', k: 'lamp', n: 30, c: 200 }, { id: 's1', t: 'Tay chơi chiêu', d: 'Tung tuyệt chiêu 50 lần', k: 'spec', n: 50, c: 200 },
  { id: 'w1', t: 'Bền bỉ', d: 'Tới đợt 7 vô tận', v: () => PROG.bestWave || 0, n: 7, c: 200 }, { id: 'w2', t: 'Không biết mệt', d: 'Tới đợt 15 vô tận', v: () => PROG.bestWave || 0, n: 15, c: 600 },
  { id: 'm1', t: 'Giải phóng vịnh', d: 'Hoàn thành 12 nhiệm vụ', v: () => Object.keys(PROG.stars).length, n: 12, c: 500 }, { id: 'h1', t: 'Cánh thép', d: 'Đủ 12 huy hiệu Khó', v: () => Object.keys(PROG.hard || {}).length, n: 12, c: 1000 }, { id: 'm2', t: 'Huyền thoại', d: 'Đủ 36 sao', v: starSum, n: 36, c: 1000 },
  { id: 'm3', t: 'Kẻ thù cũ, bạn mới', d: 'Hoàn thành chương Tàn quân Quạ', v: () => [12, 13, 14, 15].filter(i => PROG.stars[i]).length, n: 4, c: 600 },
  { id: 'm7', t: 'Dẹp xưởng rèn', d: 'Hoàn thành chương Lối tắt trong đá', v: () => [24, 25, 26].filter(i => PROG.stars[i]).length, n: 3, c: 700 },
  { id: 'b1', t: 'Kẻ săn trùm', d: 'Hạ trọn năm trùm ở Đấu trùm', v: () => PROG.rush ? PROG.rush.n : 0, n: 5, c: 800 },
  { id: 'r1', t: 'Tay đua vịnh', d: 'Lấy ba huy chương vàng ở Đua vòng sáng', v: () => Object.values(PROG.race || {}).filter(r => r.m == 3).length, n: 3, c: 600 },
  { id: 'p1', t: 'Người gác vịnh', d: 'Bay xong 10 cấp Tuần tra', v: () => ((PROG.patrol || {}).lv || 1) - 1, n: 10, c: 600 }, { id: 'p2', t: 'Mắt thần của vịnh', d: 'Bay xong 25 cấp Tuần tra', v: () => ((PROG.patrol || {}).lv || 1) - 1, n: 25, c: 1500 },
  { id: 'z1', t: 'Cánh chạm sóng', d: 'Lướt sát mặt biển tổng cộng 5 phút', k: 'skim', n: 300, c: 400 }, { id: 'z2', t: 'Tim thép', d: 'Bay liều 60 lần: lướt sóng, lách vách đá, sượt qua địch', k: 'risk', n: 60, c: 500 },
  { id: 'z3', t: 'Xỏ kim giữa vịnh', d: 'Bay xuyên cổng đá 15 lần trong trận', k: 'gate', n: 15, c: 500 },
  { id: 'z4', t: 'Lật kèo', d: 'Quay đầu 20 lần khi có địch bám sau', k: 'flip', n: 20, c: 250 },
  { id: 'z6', t: 'Nghệ nhân dệt trời', d: 'Bắt 40 kẻ địch bằng vòng vệt cánh', k: 'weave', n: 40, c: 600 },
  { id: 'z5', t: 'Bịt mắt ra đa', d: 'Phá 12 trạm ra đa', k: 'nest', n: 12, c: 400 },
  { id: 'y1', t: 'Bậc thầy', d: 'Đưa một chiến cơ lên bậc 5', v: () => Math.max(...HEROES.map((_, i) => masRank(i))), n: 5, c: 600 },
  { id: 'y2', t: 'Lái gì cũng được', d: 'Đưa ba chiến cơ lên bậc 3', v: () => HEROES.filter((_, i) => masRank(i) > 2).length, n: 3, c: 800 },
  { id: 'q1', t: 'Chim én trong hẻm', d: 'Bay 5.000 m trong Hẻm Gió', v: () => PROG.gorge | 0, n: 5000, c: 300 }, { id: 'q2', t: 'Gió cũng phải nể', d: 'Bay 12.000 m trong Hẻm Gió', v: () => PROG.gorge | 0, n: 12000, c: 800 },
  { id: 'd1', t: 'Đáp êm như ru', d: 'Đạt 205 điểm hạ cánh tàu sân bay', v: () => PROG.land | 0, n: 205, c: 500 },
  { id: 'v1', t: 'Đèn làng còn sáng', d: 'Giữ làng chài 5 đợt', v: () => PROG.vil ? PROG.vil.w : 0, n: 5, c: 400 },
  { id: 'v2', t: 'Người của làng', d: 'Giữ làng chài 12 đợt', v: () => PROG.vil ? PROG.vil.w : 0, n: 12, c: 1000 },
  { id: 't1', t: 'Thợ săn trong hẻm', d: 'Qua 6 đợt Truy kích', v: () => PROG.hunt ? PROG.hunt.w | 0 : 0, n: 6, c: 500 }, { id: 'k5', t: 'Khắc tinh', d: 'Thắng một trùm ở bậc 5 trong Tái đấu', v: () => Math.max(0, ...Object.keys(ARENA).map(k => arRec(k).l)), n: 5, c: 900 }, { id: 't2', t: 'Không lối thoát', d: 'Qua 14 đợt Truy kích', v: () => PROG.hunt ? PROG.hunt.w | 0 : 0, n: 14, c: 1000 },
  { id: 'g1', t: 'Săn vàng', d: 'Hạ 10 Quạ Vàng', k: 'gold', n: 10, c: 400 },
  { id: 'x1', t: 'Nhà thám hiểm', d: 'Tìm đủ 6 kỳ quan khi bay ngắm cảnh', v: () => SIGHTS.filter(s => (PROG.sight || {})[s.id]).length, n: 6, c: 300 },
  { id: 'x2', t: 'Bạn của trời và biển', d: 'Tìm 8 kỳ quan, bay cùng đàn sếu và gặp cá heo', v: () => { const k = PROG.sight || {}, n = SIGHTS.filter(s => k[s.id]).length; return Math.min(8, n) + Object.keys(k).length - n; }, n: 10, c: 600 },
  { id: 'x12', t: 'Người vẽ bản đồ', d: 'Tìm đủ 12 kỳ quan khi bay ngắm cảnh', v: () => SIGHTS.filter(s => (PROG.sight || {})[s.id]).length, n: 12, c: 600 }
];
const featV = f => Math.min(f.n, f.v ? f.v() : (PROG.tot || {})[f.k] || 0), featNew = () => FEATS.some(f => featV(f) >= f.n && !(PROG.feat || {})[f.id]);
// Tin vui: đang bay thì hiện nhỏ ở mép dưới để khỏi che trận đánh, hết trận thì nằm trong bảng kết quả
// Tin cùng loại gộp một dòng cho bảng kết quả khỏi lặp chữ
function logNote(s) { const L = G.notes = G.notes || [], h = 'Sổ tay có thêm ', i = s.startsWith(h) ? L.findIndex(x => x.startsWith(h)) : -1; if (i < 0) L.push(s); else L[i] += ', ' + s.slice(h.length); }
function note(s) { SND.play('lantern'); if (G.mode != 'play') return toast(s); G.note = { s, t: 4 }; logNote(s); }
function countFeat(k, n) {
  const t = PROG.tot = PROG.tot || {}, o = t[k] || 0; t[k] = o + n; G.dirty = true;
  for (const f of FEATS) if (f.k == k && o < f.n && t[k] >= f.n) { note('Thành tích mới: ' + f.t); }
}
function drawFeats() {
  return '<h3>Thành tích</h3>' + FEATS.map(f => { const v = featV(f), ok = v >= f.n, g = (PROG.feat || {})[f.id]; return { s: g ? 2 : ok ? 0 : 1, h: `<button type="button" class="task" data-f="${f.id}" ${ok && !g ? '' : 'disabled'}><span><b>${f.t}</b><small>${f.d}</small>${g ? '' : `<u style="--p:${v / f.n}"></u>`}</span><em>${g ? 'Đã nhận' : ok ? 'Nhận ' + f.c + ' xu' : vn(v) + '/' + vn(f.n)}</em></button>` }; }).sort((a, b) => a.s - b.s).map(x => x.h).join('');
}
function takeFeat(id) { const f = FEATS.find(x => x.id == id), g = PROG.feat = PROG.feat || {}; if (!f || g[id] || featV(f) < f.n) return; g[id] = 1; pay(f.c); }

/* ---------- Mã lưu: chuyển tiến trình sang máy hoặc trang khác, vì dữ liệu chỉ nằm trong trình duyệt ---------- */
const sumOf = t => { let h = 5381; for (const c of t) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(36); };
function saveCode() { saveProg(); const d = {}; for (const k of ['prog', 'bag', 'best', 'cp']) { const v = store.get(k); if (v != null) d[k] = v; } d.hero = opt.hero; const b = btoa(encodeURIComponent(JSON.stringify(d)).replace(/%([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))); return 'ENBAC1.' + sumOf(b) + '.' + b; }
function readCode(t) { // trả về dữ liệu đã kiểm, hoặc null nếu mã thiếu chữ hay bị sửa
  try {
    const [a, h, b] = String(t).replace(/\s+/g, '').split('.'); if (a != 'ENBAC1' || sumOf(b) != h) return null; const d = JSON.parse(decodeURIComponent([...atob(b)].map(c => '%' + c.charCodeAt(0).toString(16).padStart(2, '0')).join(''))), p = d.prog, g = d.bag || {}, int = (v, m) => Math.max(0, Math.min(m, Math.floor(+v) || 0));
    if (!p || typeof p != 'object' || !p.stars || typeof p.stars != 'object') return null; p.coin = int(p.coin, 1e7); for (const k in p.stars) if (!MIS[k] || !(p.stars[k] = int(p.stars[k], 3))) delete p.stars[k];
    const own = {}; for (const k in g.own || {}) if (itemOf(k)) own[k] = Math.max(1, int(g.own[k], 3)); return { prog: p, bag: { own: { e1: 1, g1: 1, a1: 1, ...own }, eq: g.eq && typeof g.eq == 'object' ? g.eq : {} }, best: int(d.best, 1e9), cp: d.cp && typeof d.cp == 'object' ? d.cp : null, hero: int(d.hero, HEROES.length - 1) };
  } catch { return null; }
}
const drawSave = () => `<h3>Chuyển tiến trình</h3><p class="sv">Tiến trình nằm trong trình duyệt này. Chép mã rồi dán ở máy khác hoặc trang khác để chơi tiếp.</p><div class="sv"><button type="button" id="svOut" class="sub">Chép mã lưu</button><input id="svIn" type="text" placeholder="Dán mã lưu vào đây" aria-label="Mã lưu" autocomplete="off" spellcheck="false"><button type="button" id="svGo" class="sub">Nạp mã</button></div>`;
async function copySave() { const c = saveCode(), i = $('svIn'); try { await navigator.clipboard.writeText(c); toast('Đã chép mã lưu'); } catch { i.value = c; i.focus(); i.select(); toast('Mã đang nằm trong ô nhập, chép nó nhé'); } }
let svSure = '';
function loadSave() {
  const t = $('svIn').value, d = readCode(t); if (!d) return toast(t.trim() ? 'Mã lưu chưa đúng, thử chép lại cả đoạn' : 'Dán mã lưu vào ô trước đã');
  if (svSure != t) { svSure = t; $('svGo').textContent = 'Ghi đè, chắc chưa?'; return toast(`Mã có ${Object.values(d.prog.stars).reduce((a, b) => a + b, 0)} sao, ${vn(d.prog.coin)} xu. Bấm lần nữa để thay tiến trình hiện tại`); }
  for (const k of ['prog', 'bag', 'best', 'cp']) store.set(k, d[k]); opt.hero = d.hero; saveOpt(); G.dirty = false; location.reload();
}

/* ---------- Mở khóa chiến cơ: chiếc mới hiện ra sau khi đếm sao ---------- */
function showGain(h, back) { // back: tham số mở buồng chứa, để bay luôn nhiệm vụ kế bằng chiếc mới
  if (G.mode != 'over') return; const k = document.createElement('canvas'), p = HG.pics[h], x = HEROES[h]; k.width = p.width; k.height = p.height; k.getContext('2d').drawImage(p, 0, 0);
  $('gPic').replaceChildren(k); $('gN').textContent = x.name; $('gI').textContent = `${x.info}. Chiêu: ${x.sp.n}`; $('gain').hidden = false; SND.play('win'); buzz(60);
  const at = performance.now(); $('gNo').onclick = () => { if (performance.now() - at > 350) $('gain').hidden = true; }; $('gGo').onclick = () => { if (performance.now() - at < 350) return; opt.hero = h; saveOpt(); openHangar(back); };
}

/* ---------- Khoe kết quả: vẽ một tấm ảnh rồi mở bảng chia sẻ của máy ---------- */
const HOME = 'https://bong141ptit.github.io/en-bac/';
async function shareCard(big, small, link = '') { // link: phần đuôi địa chỉ để bạn bè bay đúng đường này
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1200; c.height = 630; draw();
  const s = R.domElement, k = Math.max(1200 / s.width, 630 / s.height); x.drawImage(s, 600 - s.width * k / 2, 315 - s.height * k / 2, s.width * k, s.height * k);
  const g = x.createLinearGradient(0, 0, 900, 0); g.addColorStop(0, 'rgb(44 22 54/.92)'); g.addColorStop(1, 'rgb(44 22 54/0)'); x.fillStyle = g; x.fillRect(0, 0, 1200, 630);
  const w = (t, y, z, col, f) => { x.font = z + 'px ' + (f || '"Saira Stencil One",Saira,sans-serif'); x.fillStyle = col; x.fillText(t, 64, y, 760); };
  w('Én Bạc', 150, 92, '#fff4de'); w(big, 330, 120, '#ffd98a'); w(small, 400, 38, '#fff4de', 'Saira,sans-serif'); w('Lái ' + HEROES[opt.hero].name, 455, 34, '#fff4de', 'Saira,sans-serif'); w('Chơi trên trình duyệt: ' + HOME.slice(8, -1), 566, 30, '#ffb08a', 'Saira,sans-serif');
  if (HG.pics && HG.pics[opt.hero]) { x.beginPath(); x.roundRect ? x.roundRect(800, 340, 350, 222, 28) : x.rect(800, 340, 350, 222); x.clip(); x.drawImage(HG.pics[opt.hero], 800, 340, 350, 222); }
  const text = `Mình vừa đạt ${big} trong Én Bạc. ${small}. Thử vượt xem: ${HOME}${link}`, blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .9)), file = new File([blob], 'en-bac.jpg', { type: 'image/jpeg' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file], text }); if (navigator.share) return await navigator.share({ text }); } catch (e) { if (e.name == 'AbortError') return; }
  try { await navigator.clipboard.writeText(text); toast('Đã chép lời khoe, dán vào tin nhắn là xong'); } catch { toast('Trình duyệt này chưa cho chia sẻ'); }
}

// Trên trang riêng thì lưu game vào máy để chơi được khi mất mạng
if ('serviceWorker' in navigator && location.origin == new URL(HOME).origin || window.__sw) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
