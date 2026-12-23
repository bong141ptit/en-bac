'use strict';
/* Rồng Thép: trùm thân dài, các đốt chạy theo vết bay của đầu nên uốn lượn thật. Mỗi viên ngọc trên lưng là một "động cơ" (dùng chung
   cách đếm với pháo đài): vỡ hết ngọc thì đầu mất khiên. Mọi khối con nằm trong e.m nên xóa e.m là sạch.
   Đòn: phun lửa phía trước, nhả ngọc đuổi theo, gọi Quạ con. */
const DRG = { n: 24, gap: 22, step: 6 };
function dragArt() {
  const A = '#3f6f6a', D = '#1d3a3c', Y = '#e8b84a', R = '#c23a28', b = new Build();
  // Đầu: mõm dài, sừng cong ra sau, bờm và râu
  b.loft([[-34, 2.2, 1.6, -1, 3], [-32, 5, 3, -.5, 3], [-20, 6.4, 4.2, .6, 3], [-8, 9.5, 7.5, 1.6, 2.6], [6, 11, 9.5, 1.2, 2.4], [17, 9.5, 8.6, 0, 2.2], [20, 7, 6.5, 0]], [Y, A, A, A, A, D], 0, 20);
  b.loft([[-28, 1.6, .8, -7, 3], [-26, 4, 1.5, -7.4, 3], [-10, 5.4, 2.2, -6.6, 3], [4, 6, 3, -5, 3]], [Y, D, D], 0, 14);
  for (const s of [-1, 1]) {
    b.loft([[-2, 1.9, 1.9, 9], [8, 1.7, 1.7, 13.5], [20, 1.2, 1.2, 17], [33, .5, .5, 18.5], [38, .1, .1, 18]], Y, 5.6 * s, 10); b.at(GEO.box, Y, 6.4 * s, 6.6, -9, .25, 0, -.35 * s, 6, 1.4, 9);
    for (let i = 0; i < 5; i++) b.at(GEO.box, i % 2 ? R : Y, s * (9.5 + i * .6), 5 - i * 3.4, 13 + i, .1, s * (.55 + i * .06), s * .3, 1, 3.2, 19 - i * 1.6);
    for (let i = 0; i < 4; i++) b.at(GEO.box, '#f4ead0', s * 4.4, -3.6, -29 + i * 5, 0, 0, 0, .8, 2.6, 1.1);
    b.loft([[-32, .5, .5, 0], [-22, .45, .45, -5], [-6, .35, .35, -9], [14, .22, .22, -8], [30, .1, .1, -4]], Y, 7.2 * s, 6);
  }
  b.wing([0, 9, -4], [0, 21, 14], [0, 21, 22], [0, 8, 18], 1.6, .4, [[0, .6, R], [.6, 1, Y]], false); GEO.dHead = b.geo();
  const seg = (leg) => { const g = new Build(); g.loft([[-13, 7.4, 7.4, 0, 2.4], [-10, 9.4, 9.4, 0, 2.4], [6, 9, 9, 0, 2.4], [11, 7, 7, 0, 2.4]], [Y, A, D], 0, 18); g.wing([0, 8, -8], [0, 17, 4], [0, 17, 9], [0, 8, 8], 1.4, .3, [[0, .6, R], [.6, 1, Y]], false); g.at(GEO.box, Y, 0, -8.2, -1, 0, 0, 0, 9, 2.6, 17);
    if (leg) for (const s of [-1, 1]) { g.at(GEO.box, D, s * 12, -5, 0, 0, 0, s * .7, 4, 13, 5); g.at(GEO.box, A, s * 17, -13, 5, .7, 0, 0, 3, 11, 4); for (const k of [-1, 0, 1]) g.at(GEO.box, Y, s * 17 + k * 2, -18, 10, .4, k * .3, 0, .9, .9, 7); } return g.geo(); };
  GEO.dSeg = seg(false); GEO.dLeg = seg(true);
  MAT.soul = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 n,e;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-m.xyz;gl_Position=projectionMatrix*m;}',
    fragmentShader: 'varying vec3 n,e;void main(){float f=1.-abs(dot(normalize(n),normalize(e)));gl_FragColor=vec4(vec3(.25,1.5,.85)*(.2+f*f*2.)*smoothstep(8.,170.,length(e)),1.);}' });
  MAT.jade = new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 5, 2.4) }); MAT.eye = new THREE.MeshBasicMaterial({ color: new THREE.Color(8, 2.2, .4) });
}
function spawnDragon({ hp = 1, gem = 6, flee = false, at = null } = {}) {
  const d0 = T1.copy(PL.f).setY(0).normalize().clone(), pos = at || PL.pos.clone().addScaledVector(d0, 1900).setY(30), g = new THREE.Group(); scene.add(g);
  const e = { kind: 'drag', name: 'Rồng Thép', pos, d: v3(-d0.z, 1.1, d0.x).normalize(), vel: v3(), q: new Q4(), hp: 950 * D().hp * hp * (1 + G.loop * .25), r: 25, nx: .66, sc: 7000, m: g, spd: 230, t: 6, st: 'in', shield: true, parts: [], gun: 9, mis: 10, bank: 0, e: 0, flee, tr: [], segs: [], big: true, drone: 20 }; e.max = e.hp;
  const add = (geo, mat, s) => { const m = new THREE.Mesh(geo, mat); m.scale.setScalar(s); g.add(m); return m; }; e.head = add(GEO.dHead, MAT.dull, 1.25); for (const s of [-1, 1]) { const o = new THREE.Mesh(GEO.sph, MAT.eye); o.scale.set(1.5, 1.3, 2.2); o.position.set(6.9 * s, 4.6, -10); e.head.add(o); }
  for (let i = 0; i < DRG.n; i++) { const s = i < 2 ? .95 : 1.12 * (1 - (i / DRG.n) ** 2.2 * .72); e.segs.push({ m: add(i == 3 || i == 12 ? GEO.dLeg : GEO.dSeg, MAT.dull, s), s, p: pos.clone(), off: 0 }); }
  for (let k = 0; k < gem; k++) { const i = Math.round(2 + k * 17 / Math.max(1, gem - 1)), S = e.segs[i], m = add(GEO.sph, MAT.jade, 6.5), h = 250 * D().hp * hp; e.parts.push({ kind: 'engine', name: 'Ngọc rồng', shield: true, par: e, seg: S, pos: pos.clone(), vel: v3(), hp: h, max: h, r: 17, sc: 600, gun: 9, burst: 0, e: 0, m }); }
  for (let i = 0; i < 130; i++) e.tr.push(pos.clone().addScaledVector(e.d, -i * DRG.step)); ents.push(e, ...e.parts);
  if (!at) splash(pos.x, pos.z, 6); snd3('boom', pos, 1, 6000); SND.play('roar'); G.shake = Math.max(G.shake, .7); return e;
}
const note1 = s => { G.note = { s, t: 3.5 }; };
const dragAt = (e, s, o) => { const f = s / DRG.step, i = Math.min(e.tr.length - 2, f | 0); return o.copy(e.tr[i]).lerp(e.tr[i + 1], clamp(f - i, 0, 1)); };
// Xếp đầu và các đốt theo vết bay
function dragPose(e, dt) {
  for (let k = 0; k < 24 && e.tr[0].distanceTo(e.pos) >= DRG.step; k++) { const a = e.tr[0], p = e.tr.pop(); p.copy(e.pos).sub(a).setLength(DRG.step).add(a); e.tr.unshift(p); } // các điểm luôn cách đều nhau
  TM.lookAt(T1.set(0, 0, 0), e.d, UP); e.head.quaternion.setFromRotationMatrix(TM).multiply(TQ.setFromAxisAngle(FWD, e.bank)); e.head.position.copy(e.pos); let s = 26 - e.tr[0].distanceTo(e.pos);
  for (const S of e.segs) { dragAt(e, s, T3); const q = T2.copy(S.p); S.p.copy(T3); S.v = S.v || v3(); if (dt > 0) S.v.copy(S.p).sub(q).divideScalar(dt); { dragAt(e, Math.max(0, s - 12), T1).sub(dragAt(e, s + 12, T2)).normalize(); TM.lookAt(T3.set(0, 0, 0), T1, UP); S.m.quaternion.setFromRotationMatrix(TM); S.m.position.copy(S.p); } s += DRG.gap * S.s; }
  for (const p of e.parts) if (!p.gone) { const S = p.seg; p.pos.set(0, 15 * S.s, 0).applyQuaternion(S.m.quaternion).add(S.p); p.vel.copy(S.v); if (p.vel.length() > 400) p.vel.setLength(e.spd); p.m.position.copy(p.pos); p.m.scale.setScalar(6.2 + Math.sin(G.t * 5 + S.s * 40) * .5); }
}
function dragFly(e, dt) {
  const d = e.pos.distanceTo(PL.pos), to = v3().copy(PL.pos).sub(e.pos).normalize(), want = v3(), hid = PL.cloak > 0; let rate = .62, spd = 178;
  if (e.out) { want.copy(e.d).setY(-.9).normalize(); spd = 260; rate = 1; if (e.pos.y < -260) return rm(e); }
  else if (e.st == 'in') { want.set(e.d.x, .35, e.d.z).normalize(); spd = 240; if (e.t < 3.4 || e.pos.y > 750) { e.st = 'ring'; e.t = 7; for (const p of e.parts) p.shield = false; } }
  else if (e.st == 'ring') { // lượn vòng quanh người chơi, nhấp nhô
    const a = T1.copy(e.pos).sub(PL.pos).setY(0).normalize(), k = clamp((d - 620) / 500, -.8, .9); want.set(-a.z, 0, a.x).multiplyScalar(e.wd || 1).addScaledVector(a, -k); want.y = clamp((PL.pos.y + 40 - e.pos.y) / 500, -.4, .4) + Math.sin(G.t * 1.7) * .42; want.normalize();
    if (e.t < 0 && !hid) { e.st = 'dive'; e.t = 9; } if (d > 1500) spd = 270;
  } else { // lao tới phun lửa
    want.copy(PL.pos).addScaledVector(PL.vel, clamp(d / 520, 0, 1.2)).sub(e.pos).normalize(); rate = .8; spd = d > 1000 ? 285 : 205; const c = e.d.dot(to);
    if (!e.br && d < 900 && d > 200 && c > .9) { e.br = 1e-3; warnB('Rồng hít hơi, bẻ lái tránh lửa', 1.2); SND.play('roar'); }
    if (e.t < 0 || (d < 170 && !e.br) || hid) { e.st = 'ring'; e.t = rnd(8, 12) / Math.sqrt(D().aim); e.wd = Math.random() < .5 ? -1 : 1; }
  }
  if (!e.out) { if (e.pos.y < 200) want.y += 1.3 * (1 - e.pos.y / 200) + .2; if (e.pos.y > 2300) want.y -= .8; for (const s of isl.list) if (e.pos.y < s.h + 110 && (e.pos.x - s.x) ** 2 + (e.pos.z - s.z) ** 2 < (s.r + 320) ** 2) { want.y += 1.6; break; } want.normalize(); }
  turn(e, want, rate, dt); e.spd = lerp(e.spd, spd, dt * .9); e.pos.addScaledVector(e.d, e.spd * dt); e.vel.copy(e.d).multiplyScalar(e.spd); dragPose(e, dt);
  if (e.out) { if (e.pos.y < 6 && !e.sp) { e.sp = 1; splash(e.pos.x, e.pos.z, 7); snd3('splash', e.pos, 1, 5000); } return; }
  if (e.br) { // hít hơi hơn một giây rồi phun
    e.br += dt; const o = v3(0, -4, -40).applyQuaternion(e.head.quaternion).add(e.pos);
    if (e.br < 1.2) { if (Math.random() < dt * 70 * FX.scale) { const r = rdir(); puff(o.x + r[0] * 50, o.y + r[1] * 50, o.z + r[2] * 50, e.vel.x - r[0] * 110, e.vel.y - r[1] * 110, e.vel.z - r[2] * 110, .42, 4, .8, GLOW, 7, 2.4, .5, 1); } }
    else if (e.br < 2.9 && !G.over) {
      if ((e.e -= dt) < 0) { e.e = .055; const w = T1.copy(PL.pos).addScaledVector(PL.vel, d / 620).sub(o).normalize(); w.lerp(e.d, .55).normalize(); w.x += rnd(-.05, .05); w.y += rnd(-.05, .05); w.z += rnd(-.05, .05); shoot(o, w.multiplyScalar(560), 2, true); const s = shots.at(-1); s.big = true; for (let i = 0; i < 3 * FX.scale; i++) puff(o.x, o.y, o.z, s.v.x * rnd(.75, 1), s.v.y * rnd(.75, 1), s.v.z * rnd(.75, 1), rnd(.7, 1.3), 6, 34, FIRE, .32, .2, .12, .95, .5, 4); snd3('egun', o, .8, 2600); }
    } else if (e.br >= 2.9) { e.br = 0; e.st = 'ring'; e.t = rnd(8, 12) / Math.sqrt(D().aim); e.wd = Math.random() < .5 ? -1 : 1; }
  } else if ((e.mis -= dt) < 0 && !hid && d > 350 && d < 2400) { e.mis = 11 / D().aim; const L = e.segs.filter((s, i) => i % 5 == 2); if (incoming() < D().mis) { for (const s of L.slice(0, 1 + (opt.diff > 0) + (e.shield ? 0 : 1))) launch(s.p, v3(rnd(-.5, .5), 1, rnd(-.5, .5)), PL, true, 110, { coast: .7, dmg: 11 }); snd3('missile', L[0].p, 1, 4000); } }
  if ((e.drone -= dt) < 0) { e.drone = 24; if (foes('drone') < 3) { formation({ drone: 3 }, 1700); G.note = { s: 'Rồng gọi Quạ con tới', t: 3 }; } }
  if (e.hp / e.max < e.nx) { // mất một phần ba máu thì bong một mảng vỏ, người chơi nhặt được bộ sửa chữa
    e.nx -= .33; PL.hp = Math.min(hero().hp, PL.hp + 25); PL.mis = Math.max(PL.mis, 2); note1('Mảng vỏ rồng bong ra, +25 vỏ cho bạn'); explode(e.pos, e.vel, 2.4); snd3('boom', e.pos, 1, 5000); SND.play('roar'); e.st = 'ring'; e.t = 6; e.br = 0; }
  if (!e.shield && Math.random() < dt * 22) { const S = e.segs[Math.random() * DRG.n | 0]; puff(S.p.x, S.p.y, S.p.z, 0, 8, 0, 1.8, 6, 24, Math.random() < .4 ? FIRE : SMOKE, .16, .13, .16, .8, .5, 4); }
  if (PL.inv <= 0) for (const [p, r] of [[e.pos, 22], ...e.segs.map(s => [s.p, 11 * s.s])]) if (p.distanceTo(PL.pos) < r + 4) { hurt(10, 'touch'); PL.inv = 1.5; PL.pos.addScaledVector(T2.copy(PL.pos).sub(p).normalize(), 30); break; }
}
function gemDown(e, left) { // gọi từ kill() khi một viên ngọc vỡ
  const b = e.par, S = e.seg; PL.hp = Math.min(hero().hp, PL.hp + 18); PL.mis = Math.max(PL.mis, 2); for (let i = 0; i < 26 * FX.scale; i++) { const r = rdir(), k = rnd(30, 120); puff(e.pos.x, e.pos.y, e.pos.z, S.v.x + r[0] * k, S.v.y + r[1] * k, S.v.z + r[2] * k, rnd(.7, 1.5), 3, .4, GLOW, .6, 5, 2.4, 1, 1.4, -10); } SND.play('roar');
  if (left) return say('Còn ' + left + ' viên ngọc', '', 2);
  if (b.flee) { b.out = true; b.br = 0; b.sc = 0; say('Rồng Thép bỏ chạy', 'Nó lặn xuống biển rồi', 4); return; }
  b.shield = false; b.st = 'ring'; b.t = 3; say('Khiên rồng đã vỡ', 'Dồn hỏa lực vào đầu nó', 4); SND.play('wave');
}
// Máy quay ngoái nhìn trùm lúc nó bị hạ, rồi tự quay lại sau lưng máy bay; CINE.dr là độ ngoái 0 tới 1
const BC_LEN = { drag: 6.8, fort: 3.4, isle: 4.2, ring: 6, king: 9 }, BC_R = { drag: 330, fort: 260, isle: 420, ring: 270, king: 70 };
function bossCam(dt) {
  const off = calm || G.over || G.mode != 'play' || MI && MI.gorge, e = off ? null : ents.find(x => BC_LEN[x.kind] && x.dead && !x.gone && x.dt < BC_LEN[x.kind] && !ents.some(o => isBoss(o) && alive(o)));
  if (off) return CINE.dr = 0; if (e) { CINE.at.copy(e.kind == 'drag' ? e.segs[7].p : e.pos); CINE.rr = BC_R[e.kind]; }
  CINE.dr = clamp(CINE.dr + (e ? dt / .4 : -dt / .7), 0, 1); if (!CINE.dr) return 0;
  PL.inv = Math.max(PL.inv, 1); const k = CINE.dr * CINE.dr * (3 - 2 * CINE.dr); TM.lookAt(cam.position, CINE.at, UP); cam.quaternion.slerp(TQ.setFromRotationMatrix(TM), k); const f = clamp(Math.atan(CINE.rr / CINE.at.distanceTo(cam.position)) * 114.6, 24, 70); cam.fov = lerp(cam.fov, f, k * .06); return k;
}
// Hạ xong: vỏ thép nổ bong dần từ đuôi lên đầu, để lộ thân ngọc sáng, rồi rồng vút lên trời và tan vào nắng
function dragDead(e, dt) {
  const w = T3.set(e.d.x, e.dt < 3.2 ? .12 : 1.1, e.d.z).clone().applyAxisAngle(UP, .5).normalize(); turn(e, w, .55, dt); e.spd = lerp(e.spd, e.dt < 3.2 ? 120 : 270, dt * 1.2); e.pos.addScaledVector(e.d, e.spd * dt); e.vel.copy(e.d).multiplyScalar(e.spd); dragPose(e, dt);
  if (e.sl === undefined) e.sl = e.segs.length - 1;
  if (e.sl >= -1 && (e.e -= dt) < 0) { e.e = .12; const S = e.segs[e.sl] || { p: e.pos, v: e.vel, m: e.head, s: 1.6 }; S.m.material = MAT.soul; explode(S.p, S.v, .9 + S.s); snd3('boom', S.p, .8, 5000); G.shake = Math.max(G.shake, .3); if (e.sl-- < 0) { SND.play('roar'); G.white = .3; } }
  const n = dt * 90 * FX.scale; for (let k = Math.random() < n % 1 ? -1 : 0; k < (n | 0); k++) { const S = e.segs[Math.random() * DRG.n | 0]; if (S.m.material === MAT.soul) puff(S.p.x + rnd(-9, 9), S.p.y + rnd(-9, 9), S.p.z + rnd(-9, 9), rnd(-8, 8), rnd(-14, 4), rnd(-8, 8), rnd(1, 2.2), 1.7, .2, GLOW, .8, 5, 2.6, .9, .6, -4); }
  if (e.dt > 7.5) { for (const S of e.segs) for (let k = 0; k < 7 * FX.scale; k++) { const r = rdir(); puff(S.p.x, S.p.y, S.p.z, r[0] * 50, r[1] * 50, r[2] * 50, rnd(1, 2.4), 3, .3, GLOW, 1.2, 5, 2.6, 1, 1, -5); } SND.play('lantern'); rm(e); }
}
/* Cá Chình: sau khi qua nhiệm vụ 20, rồng ngọc trồi lên bay cùng lúc bay ngắm cảnh. Không va chạm, không đánh. */
let PET = null;
function clearPet() { if (PET && PET.e) scene.remove(PET.e.m); PET = null; }
function updatePet(dt) {
  if (!G.free || !PROG.stars[19]) return; if (!PET) PET = { t: 0, e: null, wd: 1 }; PET.t += dt;
  if (!PET.e) { if (PET.t < 9) return; const e = PET.e = spawnDragon({ gem: 0 }); ents = ents.filter(x => x !== e); e.m.traverse(o => { if (o.isMesh) o.material = MAT.soul; }); G.shake = 0; note1('Cá Chình trồi lên bay cùng bạn'); return; }
  // Bám một điểm lượn qua lượn lại phía trước mũi máy bay để lúc nào cũng nhìn thấy
  const e = PET.e, w = v3().copy(PL.pos).addScaledVector(PL.f, 430).addScaledVector(PL.r, Math.sin(PET.t * .33) * 210); w.y += 45 + Math.sin(PET.t * .9) * 75; w.y = Math.max(w.y, 60); w.sub(e.pos); const d = w.length(), ah = w.dot(PL.f); w.normalize(); if (d < 260) w.lerp(PL.f, 1 - d / 260); w.y += Math.sin(G.t * 1.9) * .3; w.normalize();
  turn(e, w, 1.3, dt); e.spd = lerp(e.spd, clamp(PL.spd + ah * .45, 110, 620), dt * 1.6); e.pos.addScaledVector(e.d, e.spd * dt); e.vel.copy(e.d).multiplyScalar(e.spd); dragPose(e, dt);
  if (Math.random() < dt * 26 * FX.scale) { const S = e.segs[Math.random() * DRG.n | 0]; puff(S.p.x + rnd(-8, 8), S.p.y + rnd(-8, 8), S.p.z + rnd(-8, 8), rnd(-5, 5), rnd(-9, 2), rnd(-5, 5), rnd(1, 2.4), 1.5, .2, GLOW, .8, 5, 2.6, .9, .6, -4); }
}
/* Tuyệt chiêu của Hải Âu: gọi Cá Chình lên săn địch cùng một lúc. Rồng ngọc không bị bắn trúng, nuốt luôn tên lửa địch ở gần. */
const SOUL = { e: null, t: 0, b: 0 };
function clearSoul() { if (SOUL.e) scene.remove(SOUL.e.m); SOUL.e = null; }
function callSoul() {
  clearSoul(); const e = SOUL.e = spawnDragon({ gem: 0, at: PL.pos.clone().addScaledVector(PL.f, 330).addScaledVector(PL.r, -90).addScaledVector(UP, -Math.min(190, PL.pos.y - 25)) }); ents = ents.filter(x => x !== e); e.m.traverse(o => { if (o.isMesh) o.material = MAT.soul; }); SOUL.t = hero().sl ? 12 : 9; SOUL.b = 0; e.d.copy(PL.f).addScaledVector(UP, .8).addScaledVector(PL.r, .5).normalize(); e.spd = PL.spd + 120; SOUL.i = 1.5;
  e.tr.forEach((p, i) => p.copy(e.pos).addScaledVector(e.d, -i * DRG.step)); PL.inv = Math.max(PL.inv, 1); dropLocks(); for (let i = 0; i < 24 * FX.scale; i++) { const r = rdir(); puff(e.pos.x, e.pos.y, e.pos.z, e.d.x * 200 + r[0] * 90, e.d.y * 200 + r[1] * 90, e.d.z * 200 + r[2] * 90, rnd(.6, 1.3), 4, .4, GLOW, .7, 5, 2.4, 1, 1.4, 0); }
}
function updateSoul(dt) {
  const e = SOUL.e; SOUL.t -= dt; SOUL.b -= dt; let t = null, bd = 1e9;
  SOUL.i -= dt; if (SOUL.t > 0 && SOUL.i < 0) for (const x of ents) if (alive(x) && !x.dead && !x.shield && !x.veil) { const d = x.pos.distanceTo(e.pos) + (x === PL.tgt ? -500 : 0); if (d < bd && x.pos.distanceTo(PL.pos) < 2600) { bd = d; t = x; } }
  const w = v3(); if (SOUL.t <= 0) w.set(e.d.x, .8, e.d.z); else if (t) w.copy(t.pos).addScaledVector(t.vel, Math.min(1, e.pos.distanceTo(t.pos) / 700)).sub(e.pos); else w.copy(PL.pos).addScaledVector(PL.f, 420).addScaledVector(PL.r, Math.cos(G.t * 1.3) * 90).addScaledVector(UP, 50 + Math.sin(G.t * 2) * 60).sub(e.pos); if (e.pos.y < 60) w.y = Math.max(w.y, w.length() * .4);
  const L = w.length(); turn(e, w.normalize(), 3.4, dt); e.spd = lerp(e.spd, t ? clamp(L * 1.1, 330, 720) : clamp(PL.spd + L * .3, 200, 620), dt * 3); e.pos.addScaledVector(e.d, e.spd * dt); e.vel.copy(e.d).multiplyScalar(e.spd); dragPose(e, dt);
  const k = hero().sl > 1 ? 1.5 : 1; if (SOUL.b < 0 && SOUL.t > 0) for (const x of ents) if (alive(x) && !x.dead && !x.shield && x.pos.distanceTo(e.pos) < 46 + x.r) { SOUL.b = .3; damage(x, (x.big || isBoss(x) || x.par ? 46 : 130) * k); snd3('boom', x.pos, .8, 3000); for (let i = 0; i < 9; i++) { const r = rdir(); puff(x.pos.x, x.pos.y, x.pos.z, x.vel.x + r[0] * 80, x.vel.y + r[1] * 80, x.vel.z + r[2] * 80, .6, 5, .5, GLOW, .8, 5, 2.6, 1, 1.5, 0); } break; }
  for (const m of missiles) if (m.foe && m.p.distanceTo(e.pos) < 90) m.t = m.l; if (Math.random() < dt * 40 * FX.scale) { const S = e.segs[Math.random() * DRG.n | 0]; puff(S.p.x + rnd(-8, 8), S.p.y + rnd(-8, 8), S.p.z + rnd(-8, 8), rnd(-5, 5), rnd(-9, 2), rnd(-5, 5), rnd(.8, 1.8), 1.6, .2, GLOW, .8, 5, 2.6, .9, .6, -4); }
  if (SOUL.t < -1.6) { for (const S of e.segs) for (let i = 0; i < 4 * FX.scale; i++) { const r = rdir(); puff(S.p.x, S.p.y, S.p.z, r[0] * 40, r[1] * 40, r[2] * 40, rnd(.8, 1.8), 3, .3, GLOW, 1, 5, 2.6, 1, 1, -5); } SND.play('lantern'); clearSoul(); }
}
