'use strict';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; let isTouch = matchMedia('(pointer:coarse)').matches;
const store = { get(k, d) { try { const v = localStorage.getItem('enbac3d.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } }, set(k, v) { try { localStorage.setItem('enbac3d.' + k, JSON.stringify(v)); } catch {} } };
const isObj = v => !!v && typeof v == 'object' && !Array.isArray(v), num = (v, a, b, d) => typeof v == 'number' && isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
const opt = Object.assign({ hero: 0, diff: 1, inv: false, q: isTouch ? 1 : 2, mus: .6, sfx: .85, rot: true, auto: true, left: false, sens: 1, vib: true, aim: true, fps: false }, store.get('opt', {})); for (const [k, a, b, d] of [['hero', 0, 7, 0], ['diff', 0, 2, 1], ['q', 0, 2, 1], ['mus', 0, 1, .6], ['sfx', 0, 1, .85], ['sens', .3, 3, 1]]) opt[k] = num(opt[k], a, b, d); for (const k of ['hero', 'diff', 'q']) opt[k] = Math.round(opt[k]); const saveOpt = () => store.set('opt', opt);
// Kho đồ: linh kiện lắp vào máy bay. m: các chỉ số cộng thêm (0.1 = 10%), số nguyên với mis/fl.
const TIER = [{ n: 'Thường', c: '#cfc9da' }, { n: 'Hiếm', c: '#5fd4f5' }, { n: 'Huyền thoại', c: '#ffc34d' }];
const SLOTS = [
  { k: 'eng', n: 'Động cơ', i: 'M4 8h9l3-3h4v14h-4l-3-3H4zM8 8v8', p: () => [1.050, .3, 6.800], y: .55, a: .12 },
  { k: 'gun', n: 'Pháo', i: 'M3 10h12v5H3zM15 11h6v3h-6zM6 15v4h4v-4', p: () => [1.400, 0, -4.800], y: 2.350, a: .06 },
  { k: 'mis', n: 'Tên lửa', i: 'M21 3l-6 1-9 9 5 5 9-9zM6 13l-3 1 1 3M11 18l-1 3-3-1', p: h => [h.shape.span * .7, -.42, h.shape.sweep * .4], y: 1.900, a: .02 },
  { k: 'arm', n: 'Vỏ giáp', i: 'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z', p: () => [1, .65, .8], y: 2.050, a: .34 },
  { k: 'win', n: 'Cánh lái', i: 'M12 3l2 8 8 5v3l-8-2-1 4h-2l-1-4-8 2v-3l8-5z', p: h => [-h.shape.span * .92, h.shape.tipY, h.shape.sweep], y: 3.900, a: .3 },
  { k: 'cor', n: 'Lõi chip', i: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4', p: () => [0, 1.300, -1.500], y: 2.750, a: .42 }
];
const ITEMS = [
  { id: 'e1', s: 'eng', t: 0, n: 'Tuabin tăng áp', m: { spd: .06 } }, { id: 'e2', s: 'eng', t: 1, n: 'Buồng đốt kép', m: { spd: .08, bst: .4 } }, { id: 'e3', s: 'eng', t: 2, n: 'Lõi plasma', m: { spd: .13, bst: .7 } },
  { id: 'g1', s: 'gun', t: 0, n: 'Nòng dài', m: { gun: .1 } }, { id: 'g2', s: 'gun', t: 1, n: 'Băng đạn xoay', m: { rate: .18 } }, { id: 'g3', s: 'gun', t: 2, n: 'Đạn lõi lửa', m: { gun: .2, rate: .12 } },
  { id: 'm1', s: 'mis', t: 0, n: 'Giá treo phụ', m: { mis: 1 } }, { id: 'm2', s: 'mis', t: 1, n: 'Đầu dò hồng ngoại', m: { lock: .4, dmg: .12 } }, { id: 'm3', s: 'mis', t: 2, n: 'Đầu đạn chùm', m: { mis: 2, dmg: .25 } },
  { id: 'a1', s: 'arm', t: 0, n: 'Tấm hợp kim', m: { hp: .15 } }, { id: 'a2', s: 'arm', t: 1, n: 'Vỏ tự vá', m: { hp: .15, reg: 1.5 } }, { id: 'a3', s: 'arm', t: 2, n: 'Khiên lượng tử', m: { hp: .3, red: .12 } },
  { id: 'w1', s: 'win', t: 0, n: 'Cánh tà linh hoạt', m: { turn: .07 } }, { id: 'w2', s: 'win', t: 1, n: 'Cánh lái điện tử', m: { turn: .11, fl: 1 } }, { id: 'w3', s: 'win', t: 2, n: 'Ống phụt xoay hướng', m: { turn: .17, spd: .04 } },
  { id: 'c1', s: 'cor', t: 0, n: 'Pin dự phòng', m: { chg: .2 } }, { id: 'c2', s: 'cor', t: 1, n: 'Chip ngắm bắn', m: { chg: .2, gun: .08 } }, { id: 'c3', s: 'cor', t: 2, n: 'Lõi bình minh', m: { chg: .5, dmg: .1 } }
];
const MODN = { spd: 'tốc độ', bst: 'hồi tăng tốc', gun: 'sát thương pháo', rate: 'nhịp bắn', mis: 'tên lửa', lock: 'khóa mục tiêu nhanh hơn', dmg: 'sát thương tên lửa', hp: 'vỏ giáp', reg: 'vỏ mỗi giây', red: 'sát thương nhận vào', turn: 'xoay trở', fl: 'bẫy nhiệt', chg: 'nạp tuyệt chiêu' };
const BAG = Object.assign({ own: { e1: 1, g1: 1, a1: 1 }, eq: {} }, store.get('bag', {})); if (!isObj(BAG.own)) BAG.own = { e1: 1, g1: 1, a1: 1 }; if (!isObj(BAG.eq)) BAG.eq = {}; for (const k in BAG.own) BAG.own[k] = Math.round(num(BAG.own[k], 1, 3, 1)); for (const k in BAG.eq) if (!isObj(BAG.eq[k])) delete BAG.eq[k]; const saveBag = () => store.set('bag', BAG);
const itemOf = id => ITEMS.find(i => i.id == id), fitted = (hi = opt.hero) => BAG.eq[hi] || {};
const modVal = (k, v, lv) => k == 'mis' || k == 'fl' ? v + (lv > 2 ? 1 : 0) : v * (1 + .35 * (lv - 1));
function modText(it, lv = 1) { return Object.entries(it.m).map(([k, v]) => { const x = modVal(k, v, lv); return (k == 'red' ? '-' : '+') + (k == 'mis' || k == 'fl' ? x : k == 'reg' ? x.toFixed(1).replace('.', ',') : Math.round(x * 100) + '%') + ' ' + MODN[k]; }).join(', '); }
// Chỉ số thật sau khi lắp đồ
function effective(hi) {
  const h = HEROES[hi], a = { spd: 0, bst: 0, gun: 0, rate: 0, mis: 0, lock: 0, dmg: 0, hp: 0, reg: 0, red: 0, turn: 0, fl: 0, chg: 0 }; for (const id of Object.values(fitted(hi))) { const it = itemOf(id), lv = BAG.own[id]; if (it && lv) for (const k in it.m) a[k] += modVal(k, it.m[k], lv); }
  return withMas({ ...h, fx: fxOf(hi), spd: h.spd * (1 + a.spd), turn: h.turn * (1 + a.turn), hp: Math.round(h.hp * (1 + a.hp)), dmg: h.dmg * (1 + a.dmg), mis: h.mis + a.mis, gun: { cd: h.gun.cd / (1 + a.rate), dmg: h.gun.dmg * (1 + a.gun), n: h.gun.n }, fl: 3 + a.fl, bst: 1 + a.bst, lockT: .75 * (1 - Math.min(.8, a.lock)), reg: a.reg, red: a.red, chg: 1 + a.chg,
    st: [h.stat[0] * (1 + a.spd), h.stat[1] * (1 + a.turn), h.stat[2] * (1 + a.hp) / (1 - a.red), h.stat[3] * (1 + (a.gun + a.rate + a.dmg) / 2 + a.mis * .05)] }, hi);
}
let HE = null; const hero = () => HE || (HE = withPerks(effective(opt.hero)));
function equip(id) { const it = itemOf(id), e = BAG.eq[opt.hero] = { ...fitted() }; if (!BAG.own[id]) return; if (e[it.s] == id) delete e[it.s]; else e[it.s] = id; HE = null; saveBag(); return e[it.s] == id; }
// Bộ tốt nhất đang có cho chiếc hiện tại: hạng cao trước, rồi tới cấp
const rank = id => { const i = itemOf(id); return i && BAG.own[id] ? i.t * 10 + BAG.own[id] : -1; };
function bestSet() { const o = {}; for (const s of SLOTS) for (const i of ITEMS) if (i.s == s.k && rank(i.id) > rank(o[s.k])) o[s.k] = i.id; return o; }
const canBetter = () => { const b = bestSet(), e = fitted(); return SLOTS.some(s => rank(b[s.k]) > rank(e[s.k])); };
function fitBest() { const b = bestSet(), e = fitted(); for (const s of SLOTS) if (rank(e[s.k]) >= rank(b[s.k])) b[s.k] = e[s.k] || b[s.k]; for (const k in b) if (!b[k]) delete b[k]; BAG.eq[opt.hero] = b; HE = null; saveBag(); }
const firstFit = () => { if (!BAG.eq[opt.hero]) fitBest(); }; // chiếc mới mở chưa từng lắp gì thì lắp sẵn cho người chơi
// Nhặt đồ: ưu tiên món chưa có, trùng thì nâng cấp (tối đa cấp 3)
function loot(best) {
  const r = Math.random(), t = best ? 2 : r < .12 + G.wave * .03 ? 2 : r < .5 ? 1 : 0; let c = ITEMS.filter(i => i.t == t && (BAG.own[i.id] || 0) < 3); if (!c.length) c = ITEMS.filter(i => (BAG.own[i.id] || 0) < 3); if (!c.length) { pay(80); return 'Kho đã đầy, thưởng 80 xu'; } const nw = c.filter(i => !BAG.own[i.id]); if (nw.length && Math.random() < .75) c = nw;
  const it = c[Math.random() * c.length | 0], lv = BAG.own[it.id] = (BAG.own[it.id] || 0) + 1; HE = null; const e = BAG.eq[opt.hero] = { ...fitted() }, au = !e[it.s]; if (au) e[it.s] = it.id; /* vị trí còn trống thì lắp luôn */ saveBag(); const s = it.n + (lv > 1 ? ' lên cấp ' + lv : '') + (au ? ', đã lắp' : ''); (G.loot = G.loot || []).push(s); return 'Nhặt được ' + s;
}
// Khối linh kiện dựng riêng cho từng lần lắp, thay máy bay thì phải trả lại bộ nhớ đồ họa
const freeGear = o => o.traverse(m => { if (m.userData.own) m.geometry.dispose(); });
// Linh kiện hiện hẳn lên thân máy bay
function gearMesh(h) {
  const e = fitted(), b = new Build(), g = new THREE.Group(), s = h.shape.span, w = h.shape.w, tz = h.shape.sweep, ty = h.shape.tipY, col = k => { const i = itemOf(e[k]); return i && ['#aaa4b6', '#2fb4d9', '#f5b02e'][i.t]; }; let c;
  if (c = col('eng')) for (const x of [-1.050 * w, 1.050 * w]) { b.at(new THREE.TorusGeometry(.64, .1, 8, 24), c, x, 0, 6.950); b.at(new THREE.TorusGeometry(.63, .06, 8, 24), '#2a2236', x, 0, 6.600); for (let i = 0; i < 6; i++) b.at(GEO.box, c, x + Math.cos(i * 1.047) * .68, Math.sin(i * 1.047) * .68, 6.300, 0, 0, i * 1.047, .1, .16, 1.100); }
  if (c = col('gun')) for (const x of [-1, 1]) { b.at(GEO.box, c, x * .98, -.12, -4.300, 0, 0, 0, .36, .36, 1.900); b.at(GEO.cyl, '#2a2236', x * .98, -.12, -5.900, 0, 0, 0, .1, .1, 1.700); b.at(GEO.cyl, c, x * .98, -.12, -6.650, 0, 0, 0, .15, .15, .3); }
  if (c = col('mis')) for (const x of [-1, 1]) for (const k of [0, 1]) { const z = tz * .25 + .8, X = x * (s * .32 + k * .42); b.loft([[z - 1.900, .02, .02, -.62], [z - 1.300, .17, .17, -.62], [z + 1.400, .17, .17, -.62], [z + 1.500, .08, .08, -.62]], [c, '#f0ecf4', '#2a2236'], X, 10); if (!k) b.at(GEO.box, '#2a2236', X + x * .21, -.38, z, 0, 0, 0, .5, .2, 1.300); }
  if (c = col('arm')) for (const x of [-1, 1]) { for (let i = 0; i < 3; i++) b.at(GEO.box, i % 2 ? '#2a2236' : c, x * .78 * w, .66 - i * .02, -.6 + i * 1.500, 0, 0, -x * .42, .74, .1, 1.300); b.at(GEO.box, c, x * .66, .12, -3.500, 0, x * -.13, -x * 1.250, .5, .09, 1.700); }
  if (c = col('win')) { b.wing([s, ty, tz - .7], [s + .35, ty + 1.500, tz + 1], [s + .35, ty + 1.500, tz + 1.700], [s, ty, tz + 1.200], .13, .05, [[0, .7, c], [.7, 1, '#f6f2fa']]); b.wing([s, ty, tz - .2], [s + .15, ty - .7, tz + .8], [s + .15, ty - .7, tz + 1.200], [s, ty, tz + 1.100], .1, .04, [[0, 1, c]]); }
  if (c = col('cor')) { b.loft([[-.6, .05, .05, .95], [.2, .3, .3, 1.020], [1.800, .3, .28, .95], [2.900, .05, .05, .8]], c, 0, 12); const m = new THREE.Mesh(GEO.sph, MAT.cold); m.scale.set(.15, .15, .3); m.position.set(0, 1.300, .7); g.add(m); }
  if (b.p.length) { const m = new THREE.Mesh(b.geo(), MAT.body); m.castShadow = true; m.userData.own = true; g.add(m); } return g;
}
