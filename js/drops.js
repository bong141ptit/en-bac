'use strict';
/* Đồ rơi giữa trận: địch nổ có lúc để lại một khối sáng, bay ngang qua là hút về máy bay. */
const DROPS = {
  hp: { n: 'Sửa vỏ', c: [.5, 4, 1.6], h: '#86ffb4', on() { PL.hp = Math.min(hero().hp, PL.hp + 35); } },
  mis: { n: 'Đầy đạn', c: [4.5, 3, .7], h: '#ffd98a', on() { PL.mis = hero().mis; PL.fl = hero().fl; } },
  pow: { n: 'Hỏa lực gấp đôi', c: [5, 1.3, .5], h: '#ff9a70', on() { G.pow = 10; } },
  sp: { n: 'Nạp chiêu', c: [.9, 2.6, 5], h: '#8fe3ff', on() { PL.sw = Math.min(1, PL.sw + .5); } }
};
let drops = [];
const DROPP = { drone: .04, jet: .16, ace: .3, bomber: .6, zep: .6, ship: .5, nest: .5 };
function maybeDrop(e) {
  if (e.par || G.free || !e.sc || drops.length > 3 || Math.random() > (DROPP[e.kind] || 0)) return; const h = hero();
  // Ưu tiên thứ người chơi đang thiếu
  const w = { hp: PL.hp < h.hp * .55 ? 5 : PL.hp < h.hp ? 1.5 : 0, mis: h.mis && PL.mis < h.mis * .5 ? 2 : .5, pow: G.pow > 0 ? 0 : 1, sp: PL.sw < .5 ? 1 : .2 }; let r = Math.random() * (w.hp + w.mis + w.pow + w.sp), k; for (k in w) if ((r -= w[k]) <= 0) break;
  putDrop(k, e.pos.clone());
}
function putDrop(k, p) {
  const t = DROPS[k], m = t.mesh ? t.mesh() : new THREE.Mesh(DROPS.geo = DROPS.geo || new THREE.OctahedronGeometry(1), t.m = t.m || new THREE.MeshBasicMaterial({ color: new THREE.Color(...t.c) })); t.mesh ? m.scale.setScalar(8) : m.scale.set(3.4, 5, 3.4); p.y = Math.max(p.y, 60); m.position.copy(p); scene.add(m); drops.push({ k, m, p, t: 0, v: 0 });
}
function clearDrops() { for (const d of drops) scene.remove(d.m); drops = []; G.pow = 0; }
function updateDrops(dt) {
  if (G.pow > 0) G.pow -= dt;
  drops = drops.filter(d => {
    d.t += dt; const l = d.p.distanceTo(PL.pos), t = DROPS[d.k]; if (l < 330 || d.v) { d.v = Math.min(900, d.v + 700 * dt); d.p.addScaledVector(T1.copy(PL.pos).sub(d.p).normalize(), Math.min(l, (d.v + PL.spd) * dt)); } else d.p.y = Math.max(50, d.p.y - 9 * dt);
    d.m.position.copy(d.p); d.m.rotation.y += dt * 2.5; if (Math.random() < dt * 14 * FX.scale) puff(d.p.x, d.p.y, d.p.z, rnd(-5, 5), rnd(-2, 7), rnd(-5, 5), .7, 2.6, .4, GLOW, ...t.c, .8, 1);
    if (l < 24 && !G.over) { t.on(); if (!t.mesh) pop(T1.copy(PL.pos).addScaledVector(PL.f, 70), t.n); SND.play('drop'); buzz(20); puff(PL.pos.x, PL.pos.y, PL.pos.z, PL.vel.x, PL.vel.y, PL.vel.z, .5, 5, 34, RING, ...t.c, .7); scene.remove(d.m); return false; }
    if (d.t > 16) { scene.remove(d.m); return false; } return true;
  });
}
function drawDrops() {
  for (const d of drops) { const s = scr(d.p), l = d.p.distanceTo(PL.pos), t = DROPS[d.k]; if (s.b || l > 1500 || l < 90 || (d.t > 12 && d.t * 5 % 2 < .8)) continue; hx.strokeStyle = t.h; hx.lineWidth = 2; hx.beginPath(); hx.arc(s.x, s.y, 13, 0, 6.3); hx.stroke(); if (kmFree(s.x, s.y + 30)) txt(t.n, s.x, s.y + 30, 13, t.h, 'center'); }
  if (G.pow > 0 && !G.over) { const s = scr(T1.copy(PL.pos).addScaledVector(PL.f, 900).clone()); hx.strokeStyle = DROPS.pow.h; hx.lineWidth = 4; hx.beginPath(); hx.arc(s.x, s.y, 30, -1.571, -1.571 + 6.283 * G.pow / 10); hx.stroke(); }
}
