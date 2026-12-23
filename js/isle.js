'use strict';
/* Đảo Sắt: con tàu khổng lồ khoác vỏ đá vôi giả làm đảo. Bốn mắt ra đa nằm trên bốn đỉnh đá; vỡ mắt nào thì mảng đá đó rụng xuống biển,
   lộ dần tháp pháo và thân tàu. Rụng hết đá thì tháp chỉ huy hết khiên. Gốc tọa độ đặt ở tháp chỉ huy, mặt biển ở -ISLE_Y. */
const ISLE_Y = 86, ISLE = { pet: null };
// Mảng đá: x, z, bán kính, chiều cao, kiểu đá; bốn mảng đầu có mắt ra đa trên đỉnh, các mảng sau rụng theo mảng ghi ở cuối
const ISLE_ROCK = [[-4, -205, 70, 172, 0], [-20, -112, 82, 222, 1], [6, 2, 100, 268, 2], [2, 118, 82, 190, 3], [52, -160, 44, 92, 2, 0], [-58, -40, 50, 118, 3, 1], [58, -58, 52, 128, 0, 1], [-62, 62, 48, 104, 1, 3], [60, 74, 46, 96, 0, 3]];
function isleGeo() {
  const b = new Build(), A = '#6f6a80', D = '#38324a', K = '#241f30', X = '#d8432a', Y = '#ffcf7a', L = '#8a8499', B = (x, y, z, w, h, l, c = A) => b.at(GEO.box, c, x, y, z, 0, 0, 0, w, h, l);
  b.loft([[-292, 1, 5, -52], [-270, 18, 14, -58, 3], [-215, 40, 23, -67, 4], [-60, 47, 25, -69, 6], [110, 47, 25, -69, 6], [158, 38, 22, -67, 6], [170, 30, 18, -64, 6]], [A, A, L, A, A, D], 0, 30); b.loft([[-282, 6, 3, -83], [-215, 41, 3, -85, 4], [110, 48.5, 3, -86, 6], [166, 35, 3, -85, 6]], X, 0, 22);
  B(0, -43.5, -50, 88, 3, 392, D); B(0, -41.8, -95, 60, .6, 300, K); for (const x of [-15, 15]) for (let z = -236; z < 30; z += 22) B(x, -41.3, z, 1.6, .5, 12, Y); for (const x of [-29, 29]) B(x, -41.3, -95, 1.2, .5, 296, X);
  for (const x of [-43, 43]) for (let z = -225; z < 140; z += 26) { B(x, -40, z, 3, 5, 14, L); B(x * 1.09, -58, z, 1.4, 3, 8, Y); }
  // tháp chỉ huy ngay gốc tọa độ
  B(0, -28, 8, 46, 30, 62, A); B(0, -8, 6, 36, 14, 46, L); B(0, 6, 4, 28, 14, 34, A); B(0, 8, -13.4, 25, 4, 1, Y); for (const x of [-14.4, 14.4]) B(x, 8, 4, 1, 4, 26, Y); for (const y of [-20, -30]) for (const x of [-23.4, 23.4]) for (let z = -16; z < 36; z += 9) B(x, y, z, 1, 3, 5, Y);
  B(0, 16, 2, 34, 4, 18, D); B(0, 28, 6, 3, 26, 3, D); B(0, 35, 6, 18, 1.4, 1.4, D); B(0, 41, 6, 11, 1.2, 1.2, D); b.at(GEO.sph, '#ff5a3a', 0, 43, 6, 0, 0, 0, 2.4); b.at(GEO.cyl, D, -12, 0, 36, .12, 0, 0, 7, 7, 30); b.at(GEO.cyl, D, 12, 0, 36, .12, 0, 0, 7, 7, 30);
  for (const [x, z] of [[-30, 70], [30, 70], [0, 100]]) { B(x, -36, z, 22, 13, 24, L); B(x, -29, z, 17, 2, 19, D); } return b.geo();
}
function spawnIsle(o = {}) {
  updateIslands(PL.pos); const f0 = T1.copy(PL.f).setY(0).normalize().clone(), p = v3(), hp = (o.hp || 1) * D().hp * (1 + G.loop * .25); let bd = -1; // chọn khoảng biển trống nhất ở phía trước
  for (let i = 0; i < 26; i++) { const q = PL.pos.clone().addScaledVector(f0.clone().applyAxisAngle(UP, rnd(-.7, .7)), 2300 + rnd(900)); let r = 9e9; for (const s of isl.list) r = Math.min(r, Math.hypot(q.x - s.x, q.z - s.z) - s.r); if (Math.min(r, 700) > bd) { bd = Math.min(r, 700); p.copy(q); } } p.y = ISLE_Y;
  const g = new THREE.Group(), body = new THREE.Mesh(GEO.isle, MAT.dull); g.add(body); scene.add(g);
  const e = { kind: 'isle', name: 'Đảo Sắt', pos: p, d: f0.clone().applyAxisAngle(UP, Math.random() < .5 ? 1.3 : -1.3), vel: v3(), q: new Q4(), hp: 1150 * hp, r: 34, sc: 8000, m: g, spd: 12, t: 0, shield: true, parts: [], rocks: [], gun: 9, mis: 9, e: 0, drone: 18, bank: 0, story: o.story }; e.max = e.hp; ents.push(e);
  ISLE_ROCK.forEach(([x, z, r, h, v, of], i) => { const m = new THREE.Mesh(isl.meshes[v].geometry, gateMat()); m.scale.set(r, h, r); m.position.set(x, -ISLE_Y, z); m.rotation.y = i * 1.7; g.add(m); e.rocks.push({ m, x, z, r: r * .95, h, of: of ?? i, t: 0 }); });
  const add = (n, x, y, z, tur, of) => { const q = { kind: tur ? 'turret' : 'engine', name: n, par: e, o: v3(x, y, z), pos: v3().copy(p), vel: e.vel, hp: (tur ? 110 : 190) * hp, r: tur ? 13 : 24, sc: tur ? 350 : 900, gun: tur ? 1e9 : rnd(1, 4), burst: 0, e: 0, of, m: new THREE.Group() }; q.max = q.hp; q.m.position.copy(q.o); if (tur) { const s = new THREE.Mesh(GEO.sph, MAT.red); s.scale.set(5, 4, 5); q.m.add(s); q.shield = true; } else { const s = new THREE.Mesh(GEO.dish, MAT.dull), c = new THREE.Mesh(GEO.sph, MAT.red); s.scale.setScalar(1.15); c.scale.setScalar(5); c.position.y = 2; q.m.add(s, c); q.dish = s; } g.add(q.m); e.parts.push(q); ents.push(q); };
  for (let i = 0; i < 4; i++) { const [x, z, , h] = ISLE_ROCK[i]; add('Mắt ra đa', x, h * 1.03 - ISLE_Y + 6, z, false, i); }
  for (const [x, z, of] of [[-38, -215, 0], [38, -170, 0], [-41, -95, 1], [41, -60, 1], [-41, 75, 3], [41, 110, 3]]) add('Tháp pháo', x, -36, z, true, of);
  return e;
}
// Người chơi có đang ở trong thân tàu, tháp hay mảng đá không; trả về hướng đẩy ra
function isleHit(p, e, pad = 0) {
  const q = p.clone().sub(e.pos).applyQuaternion(TQ.copy(e.m.quaternion).invert());
  for (const r of e.rocks) if (!r.t) { const y = clamp((q.y + ISLE_Y - pad) / r.h, 0, 1), R = r.r * Math.pow(Math.max(0, 1 - Math.pow(y, 2.2)), .72) + pad, x = q.x - r.x, z = q.z - r.z; if (q.y + ISLE_Y < r.h + pad && x * x + z * z < R * R) return v3(x, 0, z).normalize().applyQuaternion(e.m.quaternion); }
  if (q.z > -285 - pad && q.z < 175 + pad && Math.abs(q.x) < 48 + pad && q.y < -40 + pad || Math.abs(q.x) < 23 + pad && q.z > -24 - pad && q.z < 42 + pad && q.y < 20 + pad) return v3(q.x, 0, 0).normalize().applyQuaternion(e.m.quaternion); return null;
}
function isleFly(e, d, dt) {
  const open = !e.shield, S = FX.scale; e.spd = lerp(e.spd, open ? 34 : 12, dt * .3); let tw = .018;
  for (const s of isl.list) { const x = s.x - e.pos.x, z = s.z - e.pos.z, r = Math.hypot(x, z); if (r < s.r + 620 && x * e.d.x + z * e.d.z > -100) { tw = (x * e.d.z - z * e.d.x > 0 ? -1 : 1) * .11; if (r < s.r + 330) e.spd *= 1 - dt; break; } }
  e.d.applyAxisAngle(UP, tw * dt).normalize(); e.pos.addScaledVector(e.d, e.spd * dt); e.pos.y = ISLE_Y + Math.sin(G.t * .5) * .7; e.vel.copy(e.d).multiplyScalar(e.spd); orient(e, e.m, 0); for (const p of e.parts) if (p.dish) p.dish.rotation.y += dt * 1.6;
  isleRocks(e, dt);
  if (Math.random() < dt * 22 * S) { const s = Math.random() < .5 ? -1 : 1, p = T1.set(s * rnd(20, 46), 0, rnd(-280, -190)).applyQuaternion(e.m.quaternion).add(e.pos); puff(p.x, 3, p.z, rnd(-6, 6), rnd(4, 14), rnd(-6, 6), rnd(1.5, 2.6), 5, 22, SMOKE, 1, .98, .96, .5, .5, -7); }
  if (G.over || MI && MI.end) return;
  if (e.mis < 0 && d < 3200 && incoming() < D().mis && !(PL.cloak > 0)) { e.mis = 12 / D().aim; for (const s of [-1, 1]) { const o = T1.set(s * 30, -26, 70).applyQuaternion(e.m.quaternion).add(e.pos).clone(); launch(o, v3(rnd(-.3, .3), 1, rnd(-.3, .3)), PL, true, 115, { coast: .8, dmg: 14 }); puff(o.x, o.y, o.z, 0, 10, 0, 1.4, 8, 30, SMOKE, .9, .88, .9, .7, 1, 3); } snd3('missile', e.pos, 1, 4000); }
  if (e.parts.some(p => p.dish && p.hp <= 0) && (e.drone -= dt) < 0) { // máy phóng trên boong
    e.drone = 24; if (foes('jet') < 3) { for (const s of [-1, 1]) { const o = T1.set(s * 16, -30, -250).applyQuaternion(e.m.quaternion).add(e.pos).clone(), j = spawn('jet', o, v3().copy(e.d).addScaledVector(UP, .45).applyAxisAngle(UP, s * .16)); j.spd = 260; puff(o.x, o.y, o.z, -e.d.x * 60, 8, -e.d.z * 60, .9, 6, 34, SMOKE, 1, .96, .92, .8, 1, 3); } G.note = { s: 'Đảo Sắt phóng Quạ lên trời', t: 3 }; snd3('missile', e.pos, 1, 4000); }
  }
  if (open && Math.random() < dt * (e.hp < e.max * .5 ? 26 : 9) * S) { const p = T1.set(rnd(-30, 30), rnd(-38, 6), rnd(-120, 110)).applyQuaternion(e.m.quaternion).add(e.pos); puff(p.x, p.y, p.z, rnd(-3, 3), 14, rnd(-3, 3), rnd(2.4, 4), 8, 34, Math.random() < .4 ? FIRE : SMOKE, .16, .13, .16, .75, .5, 5); }
  if (PL.inv <= 0) { const n = isleHit(PL.pos, e, 5); if (n) { hurt(16); PL.inv = 1.2; explode(PL.pos, v3(), .4, { clean: true }); PL.pos.addScaledVector(n, 26).addScaledVector(UP, 20); T1.copy(n).multiplyScalar(.9).add(T2.set(0, .8, 0)).addScaledVector(PL.f, .5).normalize(); TM.lookAt(T3.set(0, 0, 0), T1, UP); PL.q.slerp(TQ.setFromRotationMatrix(TM), .7); } }
  if (open && e.story && !e.pet && e.hp < e.max * .55) isleHelp(e); if (e.pet) islePet(e, dt);
}
function isleRocks(e, dt) { // các mảng đá đang rụng
  for (const r of e.rocks) if (r.t > 0 && r.m.visible) {
    r.t += dt; const k = r.t - (r.wait || 0); if (k < 0) continue; const s = r.x < 0 ? -1 : 1; r.m.position.y -= dt * (6 + k * 46); r.m.position.x += s * dt * (10 + k * 16); r.m.rotation.z -= s * dt * .16 * (1 + k);
    if (Math.random() < dt * 34 * FX.scale) { const a = rnd(6.28), p = T1.set(r.m.position.x + Math.cos(a) * r.r * .9, -ISLE_Y + rnd(4, 20), r.z + Math.sin(a) * r.r * .9).applyQuaternion(e.m.quaternion).add(e.pos); puff(p.x, Math.max(3, p.y), p.z, rnd(-12, 12), rnd(12, 46), rnd(-12, 12), rnd(1.4, 2.8), 9, rnd(26, 48), SMOKE, .93, .88, .84, .7, .8, -12); }
    if (k > 3.4) r.m.visible = false;
  }
}
function isleDown(q, left) { // một mắt ra đa hoặc tháp pháo vừa vỡ
  const e = q.par; if (!q.dish) return; PL.hp = Math.min(hero().hp, PL.hp + 22); PL.mis = Math.max(PL.mis, 2); G.shake = Math.max(G.shake, .5); snd3('boom', q.pos, 1, 9000);
  e.rocks.forEach(r => { if (r.of == q.of && !r.t) { r.t = .01; r.wait = r.of == q.of && r.h < 150 ? .35 : 0; const p = T1.set(r.x, r.h * .55 - ISLE_Y, r.z).applyQuaternion(e.m.quaternion).add(e.pos).clone(); explode(p, v3(), 2.6); } }); for (const p of e.parts) if (p.kind == 'turret' && p.of == q.of) { p.shield = false; p.gun = rnd(2, 4); }
  if (left) { say('Vỏ đá vỡ, còn ' + left + ' mắt', 'Thu được bộ sửa chữa', 2.6); if (left == 3) talk('lam', 'Bên dưới là thép! Đó là một con tàu!'); return; }
  e.shield = false; for (const r of e.rocks) if (!r.t) r.t = .01; say('Đảo Sắt lộ nguyên hình', 'Dồn hỏa lực vào tháp chỉ huy', 4); SND.play('wave'); G.white = Math.max(G.white || 0, .25);
}
// Quét ngang: khóa độ cao của người chơi rồi quét một tia đỏ qua; đổi độ cao là thoát
function isleScan(e, a, dt) {
  const L = 3000, o = v3().copy(e.pos).addScaledVector(UP, 34); if (a.t < .8) { a.y = PL.pos.y + PL.vel.y * .5; a.D = Math.max(200, Math.hypot(PL.pos.x - o.x, PL.pos.z - o.z)); a.yaw = Math.atan2(PL.pos.x + PL.vel.x * 1.4 - o.x, PL.pos.z + PL.vel.z * 1.4 - o.z); }
  const at = k => v3(Math.sin(a.yaw + k * .8 * a.s), (a.y - o.y) / a.D, Math.cos(a.yaw + k * .8 * a.s)).normalize(), line = (w, r, g, b, k, al) => { const n = v3().copy(o).addScaledVector(at(k), L); streak(o, n, w, r, g, b, al); streak(n, o, w, r, g, b, al); };
  if (a.t < 1.6) { for (let i = -3; i <= 3; i++) line(.4 + a.t * .5, 3 + a.t * 3, .3, .25, i / 3, .22 + .16 * a.t); return; }
  const k = (a.t - 1.6) / 1.5; if (k > 1) { e.at = null; return; } if (!a.f) { a.f = 1; SND.play('ray'); snd3('boom', o, 1, 6000); G.shake = Math.max(G.shake, .3); }
  const c = k * 2 - 1; line(6, 9, 1.4, .7, c, 1); line(2.4, 9, 7, 6, c, 1); line(2, 5, .6, .3, c - .06, .5); if (!a.h && lineHit(PL.pos, o, at(c), L) < 17 && PL.inv <= 0) { a.h = 1; hitFrom(at(c)); hurt(15); }
}
// Cá Chình lên giúp ở trận cuối: lượn quanh tàu, phun lửa ngọc một lúc rồi lặn
function isleHelp(e) {
  const b = e.pet = ISLE.pet = spawnDragon({ gem: 0 }); ents = ents.filter(x => x !== b); b.m.traverse(o => { if (o.isMesh) o.material = MAT.soul; }); b.life = 13; RADIO.q.length = 0; talk('lam', 'Khoan... Cá Chình! Nó dậy rồi, nó đang giúp mình!'); talk('chua', 'Con rồng đó nhớ ơn đấy. Hơn khối người ta từng biết.'); say('Cá Chình tới giúp', '', 3);
}
function islePet(e, dt) {
  const b = e.pet; if (b.gone) return; b.life -= dt; const x = b.pos.x - e.pos.x, z = b.pos.z - e.pos.z, r = Math.hypot(x, z) || 1, w = b.life > 0 ? v3(e.pos.x + (x / r) * 330 - z / r * 260, 190 + Math.sin(G.t * 1.3) * 60, e.pos.z + (z / r) * 330 + x / r * 260).sub(b.pos).normalize() : v3(b.d.x, -1.1, b.d.z).normalize();
  turn(b, w, 1.5, dt); b.spd = lerp(b.spd, 290, dt); b.pos.addScaledVector(b.d, b.spd * dt); b.vel.copy(b.d).multiplyScalar(b.spd); dragPose(b, dt);
  if (b.life > 0 && r < 620 && !e.dead) { for (let i = 0; i < 2; i++) { const k = v3().copy(e.pos).add(v3(rnd(-26, 26), rnd(-20, 16), rnd(-26, 26))).sub(b.pos), l = k.length(); k.normalize(); if (Math.random() < FX.scale) puff(b.pos.x + k.x * 16, b.pos.y + k.y * 16, b.pos.z + k.z * 16, k.x * 520, k.y * 520, k.z * 520, l / 520, 5, 24, GLOW, .7, 4.4, 2.4, .9, 0, 0); } damage(e, Math.min(e.hp - 1, e.max * .014 * dt)); }
  if (b.life < -4 || b.pos.y < -140) { b.gone = true; scene.remove(b.m); ISLE.pet = null; }
}
function clearIsle() { if (ISLE.pet) scene.remove(ISLE.pet.m); ISLE.pet = null; }
function isleSink(e, dt) { // nổ dây chuyền, nghiêng dần rồi chìm
  isleRocks(e, dt); if (e.pet) { e.pet.life = Math.min(e.pet.life, 0); islePet(e, dt); } e.pos.y -= dt * (1 + e.dt * e.dt * .75); e.spd = Math.max(0, e.spd - dt * 6); e.pos.addScaledVector(e.d, e.spd * dt); e.m.position.copy(e.pos); e.m.rotateZ(dt * .035); e.m.rotateX(-dt * .022);
  if ((e.e -= dt) < 0) { e.e = .15; const p = T1.set(rnd(-44, 44), rnd(-42, 6), rnd(-250, 150)).applyQuaternion(e.m.quaternion).add(e.pos).clone(); p.y = Math.max(8, p.y); explode(p, v3(), rnd(1.4, 3.4)); snd3('boom', p, 1, 5000); G.shake = Math.max(G.shake, .35); if (Math.random() < .5) splash(p.x + rnd(-60, 60), p.z + rnd(-60, 60), 3); }
  if (e.dt > 9) { for (let i = 0; i < 10; i++) splash(e.pos.x + rnd(-150, 150), e.pos.z + rnd(-150, 150), 4); snd3('boom', e.pos, 1, 9000); rm(e); }
}
