'use strict';
/* Cổng đá trong trận: một cổng luôn nằm quanh vùng đánh nhau. Bay lọt qua thì đầy Tăng tốc, thêm Chiêu, hồi ít vỏ
   và mọi tên lửa đang đuổi bị bỏ lại; đụng đá thì xước vỏ rồi trượt ra, không rơi ngay. */
const GT = { m: null, ring: null, on: false, cd: 0, hit: 0, z: 0, look: 0, p: v3() };
const GT_S = 1.7, GT_IN = 66, GT_MID = 92; // tỉ lệ hình, bán kính lọt và bán kính tâm vòm (tính theo hình gốc)
function clearGate() { if (GT.m) GT.m.visible = false; GT.on = false; GT.cd = GT.hit = GT.look = 0; }
function gateMesh() {
  if (GT.m) return; GT.m = new THREE.Group(); GT.m.add(new THREE.Mesh(sightGeo('gate'), gateMat()));
  GT.ring = new THREE.Mesh(new THREE.TorusGeometry(65, 1.3, 6, 40, Math.PI), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3, 1), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  GT.ring.position.y = 34; GT.m.add(GT.ring); GT.m.scale.setScalar(GT_S); GT.m.visible = false; scene.add(GT.m);
}
function placeGate() { // chỗ thoáng phía trước, không đè lên đảo; mặt cổng gần như nhìn thẳng về phía người chơi
  const a = v3(), p = GT.p;
  for (let q = 0; q < 20; q++) {
    a.copy(PL.f).setY(0).normalize().applyAxisAngle(UP, rnd(-.5, .5) * (1 + q * .15)); p.copy(PL.pos).addScaledVector(a, 2000 + rnd(700)).setY(0); if (islandHit(T1.copy(p).setY(20), 280)) continue;
    GT.m.position.copy(p); GT.m.rotation.y = Math.atan2(a.x, a.z) + rnd(-.4, .4); GT.m.updateMatrixWorld(true); GT.m.visible = GT.on = true; GT.z = 0; GT.cd = 0; return;
  }
}
function gateBump(m, l, o) { // l: vị trí trong hệ của cổng. Đụng đá thì trượt về phía gần hơn, trong hoặc ngoài
  const h = l.y - 34, r = h > 0 ? Math.hypot(l.x, h) : Math.abs(l.x); if (Math.abs(l.z) > 26 || r < GT_IN + 4 || r > 114 || l.y > 160 || o.hit > 0) return;
  o.hit = 1; if (PL.inv <= 0) { hurt(22, 'rock'); PL.inv = 1; PL.spd *= .7; } else G.shake = .4; explode(PL.pos, v3(), .35, { clean: true }); const k = (r < GT_MID ? GT_IN - 6 : 122) / r; l.x *= k; if (h > 0) l.y = 34 + h * k; PL.pos.copy(m.localToWorld(l));
}
function dropGates() { if (MI && MI.gates) { for (const m of MI.gates) scene.remove(m); MI.gates = null; } }
// Cổng của đường đua: đặt sẵn quanh các vòng lẻ, chỉ vẽ mấy cổng sắp tới
function raceGates(L) { MI.gates = L.filter((_, i) => i % 2).map(o => { const m = new THREE.Mesh(sightGeo('gate'), gateMat()); m.position.copy(o.p).setY(0); m.rotation.y = Math.atan2(o.d.x, o.d.z); m.scale.setScalar(GT_S); scene.add(m); m.updateMatrixWorld(true); return m; }); MI.gb = { hit: 0 }; }
function updateRaceGates(dt) { MI.gb.hit -= dt; for (const m of MI.gates) { const d = m.position.distanceTo(PL.pos); m.visible = d < 3200; if (d < 400) gateBump(m, m.worldToLocal(T1.copy(PL.pos)), MI.gb); } }
function updateGate(dt) {
  if (G.free || G.over || MI && (MI.race || MI.gorge || MI.open || MI.end || MI.rings.length)) { if (GT.on) clearGate(); return; }
  gateMesh(); GT.cd -= dt; GT.hit -= dt; const p = PL.pos;
  if (!GT.on || Math.hypot(p.x - GT.p.x, p.z - GT.p.z) > 4600) { if ((GT.look -= dt) < 0) { GT.look = 1; placeGate(); } if (!GT.on) return; }
  GT.ring.material.opacity = GT.cd > 0 ? .12 : .65 + .35 * Math.sin(G.t * 3);
  const l = GT.m.worldToLocal(T1.copy(p)), z0 = GT.z; GT.z = l.z; if (Math.abs(l.x) > 190 || l.y > 170 || Math.abs(l.z) > 120) return;
  const h = l.y - 34, r = h > 0 ? Math.hypot(l.x, h) : Math.abs(l.x);
  if (z0 && z0 * l.z <= 0 && r < GT_IN && GT.cd <= 0) {
    GT.cd = 20; risky('Xuyên cổng đá', 300, .4); ev('gate'); PL.boost = 1; PL.hp = Math.min(hero().hp, PL.hp + 12); let n = 0; for (const m of missiles) if (m.foe && m.tgt === PL) { m.tgt = null; n++; }
    SND.play('win'); buzz(50); G.slow = Math.max(G.slow, .35); puff(p.x, p.y, p.z, PL.vel.x * .7, PL.vel.y * .7, PL.vel.z * .7, .8, 20, 190, RING, 5, 3, 1.2, .9); if (n) pop(p, 'Cắt đuôi tên lửa'); if (Math.random() < .5) talk('lam', 'Chui lọt qua cổng đá luôn! Cậu điên thật rồi!'); return;
  }
  gateBump(GT.m, l, GT);
}
function drawGate() { // chỉ dấu nhỏ khi cổng ở trước mặt và còn dùng được
  if (!GT.on || GT.cd > 0 || G.over) return; const d = GT.p.distanceTo(PL.pos); if (d > 2600 || d < 260) return; const s = scr(T3.copy(GT.p).setY(110)); if (!s || s.b || s.x < 60 || s.x > W - 60) return;
  if (PL.tgt && PL.tgt.pos.distanceTo(PL.pos) < 1500) return; // đang ngắm địch thì không chen thêm chữ
  hx.globalAlpha = .75; txt('Cổng đá', s.x, s.y - 16, 13, '#ffe08a', 'center'); hx.globalAlpha = 1;
}
