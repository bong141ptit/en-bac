'use strict';
/* Tay nghề: mỗi chiến cơ có năm bậc riêng, lên bậc bằng cách bay chính chiếc đó. Bậc 2 và 4 nâng tuyệt chiêu, bậc 3 tăng điểm mạnh,
   bậc 5 nạp chiêu nhanh hơn. Mỗi bậc thêm một vạch vàng trên cánh. Kinh nghiệm nằm ở PROG.mas[số chiến cơ]. */
const MAS_AT = [0, 40, 120, 260, 480];
const MAS = [ // up: hai lần nâng chiêu (lời báo, lời mô tả mới), m: điểm mạnh ở bậc 3
  { up: [['chiêu phóng 16 tên lửa', 'Phóng 16 tên lửa tự tìm địch cùng lúc'], ['chiêu phóng 20 tên lửa', 'Phóng 20 tên lửa tự tìm địch cùng lúc']], m: ['nạp chiêu +12%', h => { h.chg += .12; }] },
  { up: [['lướt lâu 5 giây', 'Lao đi bất tử 5 giây, sóng xung kích đánh mọi thứ gần đường bay'], ['sóng rộng và mạnh hơn', 'Lao đi bất tử 5 giây, sóng xung kích rộng và mạnh gấp rưỡi']], m: ['tốc độ +5%', h => { h.spd *= 1.05; h.st[0] *= 1.05; }] },
  { up: [['sóng chấn động +40%', 'Nổ một vòng 1,5 km quanh mình thật mạnh, phá luôn tên lửa địch'], ['sóng nổ hai nhịp', 'Nổ hai nhịp liền nhau trong vòng 1,5 km, phá luôn tên lửa địch']], m: ['vỏ giáp +10%', h => { h.hp = Math.round(h.hp * 1.1); h.st[2] *= 1.1; }] },
  { up: [['tia sáng dài 4 giây', 'Tia laser 4 giây, xuyên qua mọi mục tiêu trước mũi'], ['tia sáng to và mạnh hơn', 'Tia laser to bản 4 giây, xuyên qua mọi mục tiêu trước mũi']], m: ['sức pháo +8%', h => { h.gun.dmg *= 1.08; h.st[3] *= 1.05; }] },
  { up: [['tàng hình 9 giây', 'Địch mất dấu 9 giây, đòn của bạn gây gấp đôi sát thương'], ['đánh lén mạnh gấp ba', 'Địch mất dấu 9 giây, đòn của bạn gây gấp ba sát thương']], m: ['xoay trở +6%', h => { h.turn *= 1.06; h.st[1] *= 1.06; }] },
  { up: [['chiêu hồi 90 vỏ', 'Hồi 90 vỏ và tung 10 quả cầu lửa đuổi địch'], ['tung 16 quả cầu lửa', 'Hồi 90 vỏ và tung 16 quả cầu lửa đuổi địch']], m: ['hồi 1 vỏ mỗi giây', h => { h.reg += 1; }] },
  { up: [['Cá Chình ở lại 12 giây', 'Rồng ngọc trồi lên, săn địch cùng bạn 12 giây'], ['rồng cắn mạnh gấp rưỡi', 'Rồng ngọc săn địch 12 giây, cắn mạnh gấp rưỡi']], m: ['thêm 1 tên lửa', h => { h.mis += 1; }] },
  { up: [['sét nhảy qua 12 chiếc', 'Tia sét nhảy qua 12 chiếc địch, chiếc trúng sét mất lái vài giây'], ['sét đánh hai lần', 'Sét đánh hai lần liền, mỗi lần nhảy qua 12 chiếc địch']], m: ['bắn nhanh +8%', h => { h.gun.cd *= .925; h.st[3] *= 1.05; }] }
];
// Người đã chơi từ trước được tính công cho chiếc đang lái
if (!PROG.mas) PROG.mas = starSum() ? { [opt.hero]: Math.min(300, starSum() * 4) } : {};
const masXp = (i = opt.hero) => num(PROG.mas[i], 0, 1e7, 0), masRank = (i = opt.hero) => { const x = masXp(i); let r = 0; while (r < 5 && x >= MAS_AT[r]) r++; return r; }; // 1 tới 5
const masGift = (i, r) => r == 2 || r == 4 ? MAS[i].up[r / 2 - 1][0] : r == 3 ? MAS[i].m[0] : 'nạp chiêu +15%';
function addMas(n) {
  if (G.free) return; const i = opt.hero, a = masRank(i); PROG.mas[i] = masXp(i) + n; G.dirty = true; const b = masRank(i);
  if (b > a) { HE = null; note(`Tay nghề ${HEROES[i].name} lên bậc ${b}: ${masGift(i, b)}`); if (PL.mesh && G.mode == 'play') PL.mesh.children.forEach(c => { if (c.userData.mas) { c.geometry.dispose(); PL.mesh.remove(c); } }); if (PL.mesh && G.mode == 'play') PL.mesh.add(masMesh(i)); }
}
// Cộng vào chỉ số thật của chiến cơ; gọi ở cuối effective()
function withMas(h, i) {
  const r = masRank(i); h.sl = r > 3 ? 2 : r > 1 ? 1 : 0; if (r > 2) MAS[i].m[1](h); if (r > 4) h.chg += .15; if (h.sl) h.sp = { ...h.sp, d: MAS[i].up[h.sl - 1][1] }; return h;
}
// Vạch vàng trên hai cánh: dò mặt cánh bằng tia từ trên xuống để vạch nằm sát vỏ
function masMesh(i) {
  const n = masRank(i) - 1, h = HEROES[i].shape, b = new Build(), body = new THREE.Mesh(heroGeo(i), MAT.dull), ray = new THREE.Raycaster(), dn = v3(0, -1, 0); let any = 0;
  for (let k = 0; k < n; k++) for (const s of [-1, 1]) { const x = s * (h.span * .36 + k * .55); let z0 = 0, c = 0, y = 0; for (let z = -7; z < 9; z += .4) { ray.set(v3(x, 6, z), dn); const q = ray.intersectObject(body)[0]; if (q && q.point.y > -1.4 && q.point.y < 1.6) { z0 += z; y += q.point.y; c++; } } if (c < 3) continue; any = 1; b.at(GEO.box, '#ffcf4a', x, y / c + .1, z0 / c, 0, 0, 0, .3, .1, Math.min(2, c * .26)); }
  const m = new THREE.Mesh(any ? b.geo() : new THREE.BufferGeometry(), MAT.dull); m.userData.mas = m.userData.own = true; if (!any) m.visible = false; return m;
}
function drawMas() {
  const r = masRank(), x = masXp(), a = MAS_AT[r - 1], b = MAS_AT[r]; $('mast').innerHTML = `<b>Bậc ${r}</b><i style="--p:${r > 4 ? 1 : (x - a) / (b - a)}"></i><span>${r > 4 ? 'Tay nghề tối đa' : `Bậc ${r + 1}: ${masGift(opt.hero, r + 1)}`}</span>`;
}
