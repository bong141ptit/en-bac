'use strict';
/* Vũ khí đổi cách đánh: hai loại nòng pháo và hai loại tên lửa. Là linh kiện như mọi món khác (ITEMS), phần khác biệt nằm ở hero().fx[mã món]. Giữ nguyên mã món. */
ITEMS.push(
  { id: 'g4', s: 'gun', t: 1, n: 'Nòng chùm', m: { gun: .05 } }, { id: 'g5', s: 'gun', t: 2, n: 'Pháo phá giáp', m: { gun: .1 } },
  { id: 'm4', s: 'mis', t: 1, n: 'Giá phóng đôi', m: { lock: .15 } }, { id: 'm5', s: 'mis', t: 2, n: 'Đầu nổ ánh sáng', m: { dmg: .1 } }
);
Object.assign(LEGEND, { g4: 'Bắn tỏa năm viên: áp sát thì rất đau, ở xa thì yếu', g5: 'Bắn chậm, viên nào cũng nổ lan sang địch đứng gần', m4: 'Mỗi lần bấm phóng hai quả, quả sau tự tìm địch khác', m5: 'Bay chậm hơn nhưng nổ rộng, quét cả tốp địch' });
// Trả về true nếu nòng đang lắp tự lo phần bắn. best: địch được trợ ngắm, pow: hệ số sát thương lúc này
function armGun(g, best, pow) {
  const fx = hero().fx, wide = fx.g4; if (!wide && !fx.g5) return false; const n = wide ? 5 : Math.min(2, g.n);
  PL.gunT = g.cd * (wide ? 1.4 : 2.7 * n / g.n);
  for (let i = 0; i < n; i++) {
    const s = wide || n == 1 ? PL.side : i * 2 - 1, o = v3(s * 1.7, -.2, -5).applyQuaternion(PL.mesh.quaternion).add(PL.pos), dir = PL.f.clone(); if (best) dir.copy(lead(best, 1250)).sub(o).normalize();
    if (wide) { const a = i * 1.2566 + G.t * 3, r = i ? .017 : 0; dir.addScaledVector(PL.r, Math.cos(a) * r).addScaledVector(PL.u, Math.sin(a) * r); }
    shoot(o, dir.multiplyScalar(1250 + PL.spd), g.dmg * pow * (wide ? .52 * g.n : 2.5), false); Object.assign(shots.at(-1), wide ? { l: .55 } : { hv: 1 });
    if (!wide || !i) puff(o.x, o.y, o.z, PL.vel.x, PL.vel.y, PL.vel.z, .07, wide ? 4 : 5.5, 1, GLOW, 7, 3.6, 1.1, 1);
  }
  SND.play('gun', { v: wide ? 1.1 : 1.35 }); G.shake = Math.max(G.shake, wide ? .18 : .3); return true;
}
// Nổ lan: mọi địch quanh p trừ kẻ đã trúng trực tiếp
function blast(p, r, dmg, skip, big) {
  puff(p.x, p.y, p.z, 0, 0, 0, big ? .55 : .3, r * .15, r * .95, RING, big ? 2 : 3, big ? 4 : 1.8, big ? 7 : .7, .8); for (let i = 0; i < (big ? 9 : 3); i++) { const q = rdir(); puff(p.x, p.y, p.z, q[0] * r * .5, q[1] * r * .5, q[2] * r * .5, rnd(.3, .6), r * .12, r * .3, big ? GLOW : FIRE, big ? 1.6 : .3, big ? 3.4 : .16, big ? 6 : .1, .8, 1.5); }
  for (const e of ents.slice()) if (e !== skip && alive(e) && !e.dead && !e.shield && !e.veil && e.pos.distanceTo(p) < r + e.r) { damage(e, dmg); spark(e.pos, e.vel, 4, 45, .35); }
}
const shellHit = (s, e, q) => { if (s.hv) blast(q, 48, s.dmg * .5, e); };
const lightHit = m => { if (m.one && hero().fx.m5) blast(m.p, 120, m.dmg * .6, m.tgt, true); };
// Phóng tên lửa theo giá đang lắp
function armMissile() {
  const fx = hero().fx, m = missiles.at(-1); if (fx.m5) { m.max = 480; m.turn = 3.4; m.l = 8; m.dmg *= 1.3; m.m.scale.setScalar(1.9); return; }
  if (!fx.m4) return; m.dmg *= .76; const a = m.tgt, b = a && ents.filter(e => e !== a && alive(e) && !e.dead && !e.shield && !e.veil && e.pos.distanceTo(PL.pos) < 1800 && T1.copy(e.pos).sub(PL.pos).normalize().dot(PL.f) > .8).sort((x, y) => x.pos.distanceTo(PL.pos) - y.pos.distanceTo(PL.pos))[0];
  launch(v3(-PL.side * 3.3, -.9, 1).applyQuaternion(PL.mesh.quaternion).add(PL.pos), PL.f, b || a, false, PL.spd + 30, { drop: .26, dmg: 55 * hero().dmg * .76, one: true });
}
