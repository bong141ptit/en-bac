'use strict';
/* Chương 8, Mắt bão: cỗ máy gọi bão của Thợ Rèn tự khởi động. Trùm Vòng Bão là một vành thép khổng lồ quay chậm giữa trời, sáu cột sét trên vành nuôi khiên cho lõi ở giữa.
   Phá đủ sáu cột thì lõi hở. Bay xuyên qua lòng vành được thưởng nạp chiêu. Sét của nó luôn báo trước bằng một vệt xanh mảnh. */
CHAP.push('Mắt bão');
MIS.push(
  { n: 'Cơn bão không tan', ch: 7, th: 2, day: .5, par: 100, b: 'Bão đứng yên ba ngày rồi. Có kẻ đang giữ nó lại.', out: ['ren', 'Bản vẽ cuối cùng của ta. Máy gọi mưa cho mùa hạn. Ta đóng xong rồi khóa lại. Giờ nó tự mở khóa.'], steps: [
    { foe: { jet: 3, night: 1 }, g: 'Dọn đường vào bão', say: [['lam', 'Gió giật mạnh lắm! Bám chắc cần lái nhé.'], ['seu', 'Trong bão, máy bay địch cũng mù như mình.']] },
    { dur: 60, wave: [{ jet: 2, drone: 4 }, { ace: 1, aid: 1, jet: 2 }, { guard: 2, drone: 4 }], g: 'Trụ lại đo bão', say: [['lam', 'Cho tôi sáu mươi giây để đo gió!'], ['ren', 'Đo hướng xoáy ấy. Nếu nó xoay ngược kim đồng hồ thì đúng là máy của ta.']] },
    { foe: { ace: 2, night: 2 }, g: 'Mở đường ra', say: [['lam', 'Ngược kim đồng hồ! Đúng rồi! Giờ ra khỏi đây thôi!']] }] },
  { n: 'Cột thu lôi', ch: 7, th: 2, day: .7, par: 160, b: 'Hai trạm trên đảo gom sét nuôi cỗ máy. Tắt chúng đi.', out: ['trang', 'Trạm tắt rồi. Nghe này, trời im hẳn. Im thế này mới đáng sợ.'], steps: [
    { foe: { nest: 2, jet: 1 }, only: 'nest', g: 'Phá trạm gom sét', say: [['ren', 'Hai cái chảo trên đỉnh đảo. Ta hàn chắc lắm, đừng tiếc đạn.'], ['lam', 'Ông kể tội mình mà nghe tự hào thế?']] },
    { foe: { guard: 1, aid: 1, ace: 1 }, g: 'Hạ tốp giữ trạm', say: [['trang', 'Không ai lái mấy chiếc này cả. Cỗ máy điều khiển chúng.']] },
    { foe: { zep: 1, night: 2 }, g: 'Chặn khí cầu tiếp điện', say: [['lam', 'Khí cầu chở pin sét! Đừng cho nó tới mắt bão!']] }] },
  { n: 'Vòng Bão', ch: 7, th: 2, day: .3, par: 190, fin: 1, b: 'Giữa mắt bão, một vành thép to bằng cả làng đang quay.', out: ['ren', 'Ta sẽ đóng lại nó, nhỏ thôi. Đủ tưới ruộng muối của làng. Lần này ta để én giữ chìa khóa.'], steps: [
    { foe: { ace: 2, drone: 6 }, g: 'Vào mắt bão', say: [['lam', 'Xuyên qua tường mây là tới. Tôi thấy nó rồi. To quá!']] },
    { ring: 1, g: 'Phá Vòng Bão', say: [['ren', 'Sáu cột sét trên vành nuôi cái lõi. Phá cột trước!'], ['seu', 'Thấy vệt xanh mảnh chỉ vào mình thì bẻ lái ngay, cháu.'], ['lam', 'Bay xuyên lòng vành là nạp được nửa thanh chiêu đấy!']] }] }
);
Object.assign(CAUSE, { bolt: ['Trúng sét', 'Vệt xanh mảnh báo trước một giây. Bẻ lái ngang là sét đánh hụt.'] });
const RG_R = 170, RG = { pass: 0, sd: 0, L: [] };
function ringGeo() {
  const b = new Build(), A = '#4d5a74', D = '#232a3d', L = '#8a97b4', Y = '#7fe3ff', X = '#e2a23a'; b.add(new THREE.TorusGeometry(RG_R, 13, 10, 72), A); b.add(new THREE.TorusGeometry(RG_R + 11, 6, 6, 72), D); b.add(new THREE.TorusGeometry(RG_R - 12, 2.2, 6, 72), Y);
  for (let i = 0; i < 48; i++) { const a = i / 48 * 6.28319, c = Math.cos(a), s = Math.sin(a), at = (r, z, w, h, l, col) => b.at(GEO.box, col, c * r, s * r, z, 0, 0, a, w, h, l); at(RG_R, 0, 30, i % 2 ? 9 : 5, 34, i % 2 ? L : D); if (i % 4 == 0) { at(RG_R + 24, 0, 26, 12, 14, A); at(RG_R + 38, 0, 5, 7, 8, X); } if (i % 2) for (const z of [-17.6, 17.6]) at(RG_R, z, 16, 3, 1, Y); }
  return b.geo();
}
function ringCoreGeo() { const b = new Build(); b.at(GEO.sph, '#2b3550', 0, 0, 0, 0, 0, 0, 25); for (let i = 0; i < 3; i++) { const t = new THREE.TorusGeometry(27, 2.6, 6, 40); if (i) t.rotateX(i * 1.05); t.rotateY(i * .8); b.add(t, i % 2 ? '#8a97b4' : '#e2a23a'); } return b.geo(); }
function spawnRing(o = {}) {
  GEO.ring8 = GEO.ring8 || ringGeo(); GEO.core8 = GEO.core8 || ringCoreGeo(); const f = T1.copy(PL.f).setY(0).normalize().clone(), hp = (o.hp || 1) * D().hp * (1 + G.loop * .25), p = PL.pos.clone().addScaledVector(f, 2300).setY(820), g = new THREE.Group(); g.add(new THREE.Mesh(GEO.ring8, MAT.dull)); scene.add(g);
  const e = { kind: 'ring', name: 'Vòng Bão', pos: p, d: f.clone().negate(), vel: v3(), hp: 600 * hp, r: 32, sc: 9000, m: g, spd: 14, t: 0, shield: true, parts: [], gun: 6, mis: 10, e: 0, drone: 20, spin: 0, z: null, bt: 5 }; e.max = e.hp; ents.push(e);
  e.core = new THREE.Mesh(GEO.core8, MAT.dull); e.glow = new THREE.Mesh(GEO.sph, RG.mat = RG.mat || new THREE.MeshBasicMaterial({ color: new THREE.Color(1.2, 3.6, 7), transparent: true, opacity: .32, depthWrite: false })); e.glow.scale.setScalar(36); g.add(e.core, e.glow);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28319, q = { kind: 'engine', name: 'Cột sét', par: e, o: v3(Math.cos(a) * (RG_R + 4), Math.sin(a) * (RG_R + 4), 0), pos: p.clone(), vel: e.vel, hp: 100 * hp, r: 25, sc: 900, gun: 1e9, burst: 0, e: 0, m: new THREE.Group() }; q.max = q.hp; q.m.position.copy(q.o); for (const s of [-1, 1]) { const c = new THREE.Mesh(GEO.sph, MAT.red); c.scale.set(6, 6, 15); c.position.z = s * 24; q.m.add(c); } g.add(q.m); e.parts.push(q); ents.push(q); }
  RG.pass = 0; RG.L = []; return e;
}
const ringLocal = (e, p) => T3.copy(p).sub(e.pos).applyQuaternion(TQ.copy(e.m.quaternion).invert());
function ringFly(e, d, dt) {
  const open = !e.shield, S = FX.scale, left = e.parts.filter(q => q.hp > 0).length; e.spin += dt * (open ? .5 : .1 + (6 - left) * .035); // vành quay quanh trục của nó, trục quay dần theo người chơi để lòng vành luôn nhìn thấy được
  T1.copy(PL.pos).sub(e.pos).setY(0).normalize(); const w = Math.abs(T1.dot(e.d)) < .97 ? .1 : 0; if (w) { const s = T1.dot(e.d) < 0 ? -1 : 1; e.d.lerp(T1.multiplyScalar(s), w * dt).normalize(); } e.pos.x += Math.sin(G.t * .13) * 12 * dt; e.pos.z += Math.cos(G.t * .11) * 12 * dt; e.pos.y = lerp(e.pos.y, clamp(PL.pos.y, 480, 1300), dt * .05);
  TM.lookAt(T1.set(0, 0, 0), e.d, UP); e.m.quaternion.setFromRotationMatrix(TM).multiply(TQ.setFromAxisAngle(T2.set(0, 0, 1), e.spin)); e.m.position.copy(e.pos); e.core.rotation.x += dt * 1.1; e.core.rotation.y += dt * .8; e.glow.visible = !open; e.glow.scale.setScalar(36 + Math.sin(G.t * 9) * 1.4);
  // Mây bão cuộn quanh vành và tia điện từ cột về lõi
  if (Math.random() < dt * 26 * S) { const a = rnd(6.283), r = RG_R + rnd(50, 130), q = T1.set(Math.cos(a) * r, Math.sin(a) * r, rnd(-40, 40)).applyQuaternion(e.m.quaternion), v = T2.set(-Math.sin(a) * 46, Math.cos(a) * 46, 0).applyQuaternion(e.m.quaternion); puff(e.pos.x + q.x, e.pos.y + q.y, e.pos.z + q.z, v.x, v.y, v.z, rnd(3, 5), 26, 74, SMOKE, .3, .33, .44, .42, .1, 0); }
  if (d < 2600) for (const q of e.parts) if (q.hp > 0 && Math.random() < .5) { let a = q.pos.clone(); for (let k = 1; k < 6; k++) { const b = v3().lerpVectors(q.pos, e.pos, k / 5); if (k < 5) b.add(T1.set(rnd(-9, 9), rnd(-9, 9), rnd(-9, 9))); streak(a, b, .8, 1.4, 3.4, 8, .8); a = b; } }
  if (open && Math.random() < dt * (e.hp < e.max * .5 ? 26 : 10) * S) { const a = rnd(6.283), q = T1.set(Math.cos(a) * RG_R, Math.sin(a) * RG_R, 0).applyQuaternion(e.m.quaternion).add(e.pos); puff(q.x, q.y, q.z, rnd(-4, 4), 12, rnd(-4, 4), rnd(2, 3.4), 8, 30, Math.random() < .4 ? FIRE : SMOKE, .16, .13, .16, .75, .5, 4); }
  // Lõi quá tải khi còn nửa máu: phóng điện ra vành, đánh ba tia một lượt
  if (open && !e.hot && e.hp < e.max * .5) { e.hot = 1; e.bt = 2; SND.play('wave'); G.shake = Math.max(G.shake, calm ? 0 : .5); say('Lõi quá tải', 'Lao xuyên lòng vành đi', 3); talk('ren', 'Nó sắp vỡ rồi! Lao xuyên qua lòng vành đi, gió của én sẽ dập nốt nó!'); }
  if (e.hot && d < 2600 && Math.random() < .4) { const n = rnd(6.283), end = T3.set(Math.cos(n) * RG_R, Math.sin(n) * RG_R, 0).applyQuaternion(e.m.quaternion).add(e.pos).clone(); let a = e.pos.clone(); for (let k = 1; k < 7; k++) { const b = v3().lerpVectors(e.pos, end, k / 6); if (k < 6) b.add(T1.set(rnd(-13, 13), rnd(-13, 13), rnd(-13, 13))); streak(a, b, 1.1, 5, 3, 7, .85); a = b; } }
  if (G.over || MI && MI.end) return; const q = ringLocal(e, PL.pos), x = q.x, y = q.y, z = q.z, rho = Math.hypot(x, y);
  if (PL.inv <= 0 && (Math.hypot(rho - RG_R, z * .75) < 22 || Math.hypot(rho, z) < 33)) { hurt(14, 'touch'); PL.inv = 1.3; explode(PL.pos, v3(), .4, { clean: true }); const n = rho < 60 ? v3(x, y, z) : v3(x * (rho < RG_R ? -1 : 1), y * (rho < RG_R ? -1 : 1), z * 3); n.normalize().applyQuaternion(e.m.quaternion); PL.pos.addScaledVector(n, 34); }
  RG.pass -= dt; if (e.z !== null && e.z * z < 0 && rho < RG_R - 20 && Math.abs(z) < 60 && RG.pass <= 0) { RG.pass = 9; PL.sw = Math.min(1, PL.sw + .5); PL.boost = 1; G.score += 500; say('Xuyên mắt bão', open ? 'Lõi rung chuyển' : 'Nạp nửa thanh chiêu', 2); if (open) { PL.hp = Math.min(hero().hp, PL.hp + 12); G.shake = Math.max(G.shake, calm ? 0 : .5); explode(e.pos.clone(), v3(), 1.6, { clean: true }); damage(e, e.max * .1); } SND.play('lantern'); buzz(40); puff(PL.pos.x, PL.pos.y, PL.pos.z, PL.vel.x, PL.vel.y, PL.vel.z, .7, 10, 90, RING, 1.6, 3.2, 7, .9); } e.z = z;
  ringBolt(e, d, dt, left);
  if (e.mis < 0 && d < 3000 && incoming() < D().mis && !(PL.cloak > 0)) { e.mis = 13 / D().aim; for (const s of [-1, 1]) launch(T1.set(0, s * (RG_R + 40), 0).applyQuaternion(e.m.quaternion).add(e.pos).clone(), e.d.clone().multiplyScalar(PL.pos.clone().sub(e.pos).dot(e.d) > 0 ? 1 : -1), PL, true, 120, { coast: .7, dmg: 10 }); snd3('missile', e.pos, 1, 4000); }
  if (left < 5 && (e.drone -= dt) < 0) { e.drone = 25; if (foes('jet') + foes('drone') < 3) { formation(left ? { drone: 4 } : { jet: 2 }, 1900); G.note = { s: 'Vòng Bão gọi thêm Quạ', t: 3 }; } }
}
// Sét: vệt mảnh chỉ vào chỗ người chơi sắp tới, khóa hướng rồi mới đánh; đổi hướng là thoát. Lõi hở thì đánh hai tia một lượt
function ringBolt(e, d, dt, left) {
  if ((e.bt -= dt) < 0 && d < 2300 && !RG.L.length && !(PL.cloak > 0)) { e.bt = (left ? 6.5 : 5) / Math.sqrt(D().aim) + rnd(1.5); const src = e.parts.filter(q => q.hp > 0).sort((a, b) => a.pos.distanceTo(PL.pos) - b.pos.distanceTo(PL.pos)), n = left ? 1 : e.hot ? 3 : 2; for (let i = 0; i < n; i++) RG.L.push({ t: 0, w: i * .55, s: src[0] || null, o: v3(), to: v3(), sd: Math.random() * 99 | 0 }); SND.play('lock'); }
  for (const b of RG.L) {
    if ((b.w -= dt) > 0) continue; b.t += dt; b.o.copy(b.s && b.s.hp > 0 ? b.s.pos : e.pos); if (b.t < .5) { b.to.copy(PL.pos).addScaledVector(PL.vel, 1.05 - b.t); } const dir = v3().copy(b.to).sub(b.o), L = dir.length() + 260; dir.normalize();
    if (b.t < 1.05) { const n = v3().copy(b.o).addScaledVector(dir, L), k = b.t / 1.05; streak(b.o, n, .7 + k, 1.2 + k * 3, 3 + k * 5, 9, .5 + k * .5); streak(n, b.o, .7 + k, 1.2 + k * 3, 3 + k * 5, 9, .5 + k * .5); continue; }
    if (!b.f) { b.f = 1; b.end = v3().copy(b.o).addScaledVector(dir, L); SND.play('zap'); G.white = Math.max(G.white, calm ? .05 : .16); G.shake = Math.max(G.shake, calm ? 0 : .4); puff(b.to.x, b.to.y, b.to.z, 0, 0, 0, .6, 10, 80, RING, 1.6, 3, 7, .8); if (PL.inv <= 0 && lineHit(PL.pos, b.o, dir, L) < 11) { hitFrom(dir); hurt(e.hot ? 7 : 11, 'bolt'); } }
  }
  RG.L = RG.L.filter(b => b.t < 1.4);
}
function drawRing() { for (const b of RG.L) if (b.f && b.t < 1.4) boltDraw(b.o, b.end, 1 - (b.t - 1.05) / .35, b.sd + (G.t * 20 | 0)); }
function ringDown(q, left) {
  const e = q.par; PL.hp = Math.min(hero().hp, PL.hp + 18); PL.mis = Math.max(PL.mis, 2); G.shake = Math.max(G.shake, .4); snd3('boom', q.pos, 1, 9000); explode(q.pos.clone(), v3(), 2.4); if (left) return say('Còn ' + left + ' cột sét', 'Thu được bộ sửa chữa', 2);
  e.shield = false; RG.L = []; e.bt = 4; say('Khiên lõi đã tắt', 'Bắn thẳng vào tâm vành', 4); SND.play('wave'); G.white = Math.max(G.white, .3); talk('ren', 'Lõi hở rồi! Bắn đi, đừng thương tiếc gì nó!');
}
function ringFall(e, dt) { // vành nứt, nghiêng rồi rơi xuống biển
  if (!e.fall) { e.fall = 1; RG.L = []; clearRadio(); for (const m of missiles) if (m.foe) m.tgt = null; }
  e.vel.y = Math.max(-150, (e.vel.y || 0) - dt * (e.dt > 1.2 ? 26 : 3)); e.pos.addScaledVector(e.vel, dt); e.spin += dt * .5; e.m.position.copy(e.pos); e.m.rotateX(dt * .12 * Math.min(3, e.dt)); e.m.rotateZ(dt * .3); e.glow.visible = false; if (e.dt > 1.1) e.core.visible = false;
  if ((e.e -= dt) < 0) { e.e = .13; const a = rnd(6.283), p = T1.set(Math.cos(a) * RG_R, Math.sin(a) * RG_R, 0).applyQuaternion(e.m.quaternion).add(e.pos).clone(); explode(p, e.vel, rnd(1.4, 3)); snd3('boom', p, 1, 5000); G.shake = Math.max(G.shake, .35); }
  if (e.pos.y < -30) { for (let i = 0; i < 12; i++) splash(e.pos.x + rnd(-170, 170), e.pos.z + rnd(-170, 170), 4); snd3('boom', e.pos, 1, 9000); rm(e); setDay(.85, 0); G.white = calm ? .2 : .6; }
}
