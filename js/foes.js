'use strict';
/* Ba loại Quạ có mẹo riêng, vẫn là kind 'jet' nên dùng chung cách bay, cách đếm và điểm.
   Quạ Khiên: tấm khiên chặn mọi đạn và tên lửa tới từ phía trước, phải bám đuôi mới bắn thủng. Tuyệt chiêu xuyên được khiên.
   Quạ Đêm: tàng hình lúc rình mồi, không khóa được; hiện ra khi nổ súng, khi trúng đạn hoặc khi ở sát bên. Vệt khói cánh luôn lộ.
   Quạ Tiếp Sức: không bắn, nối một dây sáng xanh sang đồng đội; con được nối chịu ít sát thương và được vá dần. Hạ nó trước, nó rơi sẽ nhả bộ sửa chữa. */
const VARI = {
  guard: { geo: 'guard', n: 'Quạ Khiên', hp: 1.15, sc: 350, tip: 'Quạ Khiên chặn được đạn từ phía trước. Vòng ra sau lưng nó mà bắn!', s: 'Quạ Khiên: bắn từ phía sau' },
  night: { geo: 'night', n: 'Quạ Đêm', hp: .85, sc: 350, tip: 'Quạ Đêm biết tàng hình! Nhìn vệt khói cánh, nó nổ súng là hiện hình.', s: 'Quạ Đêm: nhìn vệt khói cánh' },
  aid: { geo: 'aid', n: 'Quạ Tiếp Sức', hp: .8, sc: 350, tip: 'Sợi dây xanh kia đang vá vỏ cho đồng bọn nó! Hạ Quạ Tiếp Sức trước đã!', s: 'Quạ Tiếp Sức: hạ nó trước' }
};
function spawnVar(k, p, d) {
  const v = VARI[k], e = spawn('jet', p, d, v.geo); e.name = v.n; e.sc = v.sc; e.max = e.hp *= v.hp; e[k] = true;
  if (k == 'guard') { const s = new THREE.Mesh(GEO.cap, MAT.cap); s.renderOrder = 7; s.onBeforeRender = () => { MAT.cap.uniforms.h.value = Math.max(0, (e.gh || 0) - G.t) * 4; MAT.cap.uniforms.t.value = G.t; MAT.cap.uniformsNeedUpdate = true; }; e.m.add(s); e.cap = s; } else if (k == 'aid') aidRig(e); else { e.show = 2.5; e.hid = 0; }
  const T = PROG.tips = PROG.tips || {}; if (!T[k]) { T[k] = 1; G.dirty = true; talk('lam', v.tip); } else if (G.seen != k + G.t) { G.seen = k + G.t; G.note = { s: v.s, t: 5 }; } return e;
}
// Đạn bay theo hướng d có bị khiên trước mũi chặn không
function capHit(e, d, p) {
  if (!e.guard || d.dot(e.d) > -.3) return false; if ((e.gh || 0) < G.t) snd3('hit', p, .5, 1500); e.gh = G.t + .25; G.hitS = .15;
  puff(p.x, p.y, p.z, e.vel.x, e.vel.y, e.vel.z, .2, 3, 13, RING, 1, 3, 7, .9); if ((e.gn = (e.gn || 0) + 1) % 14 == 0) pop(p, 'Khiên chặn'); return true;
}
// Dây tiếp sức và quả cầu quanh con được nối đều gắn vào thân Quạ Tiếp Sức nên tự mất theo nó
const AID = { cut: .55, far: 1700, note: 0 };
function aidRig(e) {
  MAT.aid = MAT.aid || new THREE.MeshBasicMaterial({ transparent: true, opacity: .85, depthWrite: false, fog: false, toneMapped: false }); MAT.aid.color.setRGB(.1, 2.6, 1.1); MAT.aidB = MAT.aidB || Object.assign(MAT.aid.clone(), { opacity: .3 });
  e.wire = new THREE.Mesh(GEO.cyl, MAT.aid); e.orb = new THREE.Mesh(GEO.sph, MAT.aidB); for (const m of [e.wire, e.orb]) { m.visible = false; m.renderOrder = 7; e.m.add(m); } e.lt = 1.5; e.link = null;
}
const aidOk = (e, x) => x !== e && alive(x) && !x.dead && !x.aid && !x.gold && !x.par && !x.rail && /^(jet|ace|bomber|zep)$/.test(x.kind) && x.pos.distanceTo(e.pos) < AID.far;
function aidFly(e, want, d, dt) { // trả về true khi đang nối dây: bay kèm đồng đội, né người chơi, không bắn
  if ((e.lt -= dt) < 0 || e.link && !aidOk(e, e.link)) { e.lt = 2.6; let b = null, bs = 9e9; for (const x of ents) { if (!aidOk(e, x) || ents.some(o => o !== e && o.aid && o.link === x)) continue; const s = x.pos.distanceTo(e.pos) + (x === PL.tgt ? -1500 : 0) + 700 * x.hp / x.max; if (s < bs) { bs = s; b = x; } } if (b && b !== e.link) snd3('lantern', e.pos, .5, 1800); e.link = b; }
  const x = e.link; e.wire.visible = e.orb.visible = !!x; if (!x) return false; x.aidT = G.t + .15; x.hp = Math.min(x.max, x.hp + x.max * .025 * dt); e.gun = Math.max(e.gun, 1); e.mis = Math.max(e.mis, 2); e.burst = 0;
  want.copy(x.pos).addScaledVector(x.d, -160).addScaledVector(UP, 90).sub(e.pos).normalize(); if (d < 800) want.addScaledVector(T1.copy(e.pos).sub(PL.pos).normalize(), 1.1 * (1 - d / 800)).normalize(); return true;
}
function aidDraw(e) { // gọi sau khi mọi thân đã đặt xong chỗ
  const x = e.link; if (!x || !e.wire.visible) return; e.m.updateMatrixWorld(); const p = e.m.worldToLocal(T1.copy(x.pos)), L = p.length() || 1, w = .62 + .2 * Math.sin(G.t * 11); e.wire.position.copy(p).multiplyScalar(.5); e.wire.quaternion.setFromUnitVectors(T3.set(0, 0, 1), T2.copy(p).divideScalar(L)); e.wire.scale.set(w, w, L); e.orb.position.copy(p); e.orb.scale.setScalar((x.r + 5 + Math.sin(G.t * 5)) / e.m.scale.x);
}
function aidDown(e) { e.wire.visible = e.orb.visible = false; if (e.link) { e.link.hitT = 2; pop(e.link.pos, 'Đứt dây'); } e.link = null; putDrop('hp', e.pos.clone()); }
function drawAid() { // chỉ nhắc khi con đang nhắm là con được nối
  if (G.over) return; for (const e of ents) if (e.aid && e.link && e.link === PL.tgt && alive(e) && !e.dead) { const s = scr(e.pos), C = '#5dffae'; if (s.b || s.x < 30 || s.y < 60 || s.x > W - 30 || s.y > H - 30) return mark(e.pos, '', C); hx.strokeStyle = C; hx.lineWidth = 2.5; hx.beginPath(); hx.arc(s.x, s.y, 17 + Math.sin(G.t * 7) * 2, 0, 7); hx.stroke(); txt('Cắt dây', s.x, s.y - 25, 13, C, 'center'); return; }
}
function aidHit(e, n) { if (AID.note < G.t) { AID.note = G.t + 9; G.note = { s: 'Nó đang được tiếp sức, cắt dây xanh trước', t: 3 }; } return n * AID.cut; }
function nightFly(e, d, dt) {
  if (e.burst > 0 || e.hitT > 0 || d < 240) e.show = Math.max(e.show, 2.6); e.show -= dt; if (e.show > 0) e.hid = 0; else if ((e.hid += dt) > 8) e.show = 3; // không trốn quá tám giây
  const v = e.show <= 0; if (v == !!e.veil) return; e.veil = v; const [b, ...r] = e.m.children; b.material = v ? MAT.veil : MAT.dull; b.renderOrder = v ? 6 : 0; for (const x of r) x.visible = !v; if (v && PL.tgt === e) { PL.tgt = null; PL.lock = 0; }
  puff(e.pos.x, e.pos.y, e.pos.z, e.vel.x, e.vel.y, e.vel.z, .4, v ? 34 : 6, v ? 4 : 40, RING, 2.4, 1.4, 5, .7);
}
/* Vượt mặt: khi trước mũi đã trống một lúc mà địch còn ít, chiếc Quạ gần nhất đang ở phía sau sẽ lướt vượt lên trước để có cái mà đuổi. */
const PASS = { dry: 0 };
function passTick(dt) {
  if (G.over || G.free || MI && (MI.end || MI.race || MI.gorge || MI.rings.length)) { PASS.dry = 0; return; } let n = 0, front = false, b = null, bd = 2800;
  for (const e of ents) { if (!alive(e) || e.dead || e.par || e.gold) continue; n++; const d = e.pos.distanceTo(PL.pos); if (e.ov > 0 || d < 3200 && inFront(e, .72)) front = true; if ((e.kind == 'jet' || e.kind == 'ace') && !(e.aim && e.aim.hp > 0) && d > 120 && d < bd) { bd = d; b = e; } }
  if (front || !n || n > 5) { PASS.dry = 0; return; } if ((PASS.dry += dt) > 6.5 && b) { PASS.dry = 0; b.ov = 6; b.oz = Math.random() < .5 ? -1 : 1; }
}
function passFly(e, want, d, dt) { // trả về true khi đang vượt
  if (!(e.ov > 0)) return false; e.ov -= dt; if (d > 330 && inFront(e, .86)) { e.ov = 0; e.st = 'brk'; e.t = 2.6; e.side.copy(PL.f).addScaledVector(PL.r, e.oz * .35).normalize(); return false; }
  want.copy(PL.pos).addScaledVector(PL.f, 620).addScaledVector(PL.r, e.oz * 130).addScaledVector(PL.u, 45).sub(e.pos).normalize(); return true;
}
/* Trạm ra đa: mục tiêu trên đỉnh đảo đá. Pháo phòng không bắn khi ở gần; tên lửa chỉ phóng khi ra đa thấy mình, tức là bay trên 200 m. */
const RADAR_Y = 200;
function nestGeo() {
  const b = new Build(), A = '#b3abbd', D = '#5a5068', X = '#e8502f', Y = '#ffcf7a', C = new THREE.CylinderGeometry(33, 37, 5, 8), K = new THREE.CylinderGeometry(24, 36, 120, 8);
  b.at(K, '#6f6674', 0, -78, 0); b.at(C, A, 0, -16, 0); b.at(new THREE.CylinderGeometry(33.6, 33.6, 1.4, 8), X, 0, -14.6, 0);
  const B = (x, y, z, w, h, l, c = A, ry = 0) => b.at(GEO.box, c, x, y, z, 0, ry, 0, w, h, l);
  B(0, -7, 0, 17, 13, 17, D); B(0, .4, 0, 14, 2, 14, A); B(0, -5, -8.8, 11, 3, .5, Y); B(0, -5, 8.8, 11, 3, .5, Y); B(0, 5, 0, 4, 9, 4, D);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, x = Math.sin(a) * 23, z = Math.cos(a) * 23; b.at(GEO.sph, D, x, -11, z, 0, 0, 0, 5.4, 4.6, 5.4); for (const s of [-1, 1]) b.at(GEO.cyl, '#2a2433', x + Math.sin(a) * 7 + Math.cos(a) * s * 1.5, -5.5, z + Math.cos(a) * 7 - Math.sin(a) * s * 1.5, 1.05, a, 0, .6, .6, 13); }
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; B(Math.sin(a) * 31, -12, Math.cos(a) * 31, 1.6, 3, 1.6, i % 2 ? '#ff5a3a' : Y); } return b.geo();
}
function dishGeo() {
  const b = new Build(), P = []; for (let i = 0; i <= 7; i++) P.push(new THREE.Vector2(i / 7 * 17, (i / 7) ** 2 * 6)); const L = new THREE.LatheGeometry(P, 20), l2 = L.clone(); l2.index.array.reverse(); l2.computeVertexNormals();
  b.at(L, '#c9c2d2', 0, 6, 3, -1.15); b.at(l2, '#8b8398', 0, 6, 3, -1.15, 0, 0, 1.01); b.at(GEO.box, '#3a3346', 0, 4, 2, 0, 0, 0, 2.4, 9, 2.4); b.at(GEO.sph, '#ff5a3a', 0, 11, -8.5, 0, 0, 0, 1.6); b.at(GEO.box, '#3a3346', 0, 8.7, -3, -1.15, 0, 0, .7, 13, .7); return b.geo();
}
function spawnNest() { // chọn đảo đủ to, ưu tiên ở phía trước mặt, chưa có trạm nào
  updateIslands(PL.pos); let b = null, bd = 9e9; for (const s of isl.list) { const x = s.x - PL.pos.x, z = s.z - PL.pos.z, d = Math.hypot(x, z); if (s.h < 150 || s.h > 430 || s.r < 95 || d < 1300 || d > 5200 || ents.some(e => e.isle && e.isle.x == s.x && e.isle.z == s.z)) continue; const c = d + 2600 * (1 - (x * PL.f.x + z * PL.f.z) / d); if (c < bd) { bd = c; b = s; } }
  if (!b) return spawn('ship', PL.pos.clone().addScaledVector(PL.f, 2300).setY(0), v3(1, 0, .3));
  const e = spawn('nest', v3(b.x, b.h * 1.03 + 18, b.z), v3(rnd(-1, 1), 0, 1)); e.isle = b; e.spd = 0; e.m.position.copy(e.pos); e.m.rotation.y = rnd(6.28); e.dish = new THREE.Mesh(GEO.dish, MAT.dull); e.dish.position.y = 9; e.m.add(e.dish);
  const T = PROG.tips = PROG.tips || {}; if (!T.nest) { T.nest = 1; G.dirty = true; if (!(MI && MI.s && MI.s.only == 'nest')) talk('lam', 'Trạm ra đa nằm trên đỉnh đảo. Bay thấp dưới hai trăm mét là nó mù, tới gần hãy ngóc lên bắn!'); } return e;
}
// Đạn cao xạ nổ quanh đường bay, dùng chung cho tàu chiến và trạm ra đa
function flak(p0) {
  const p = p0.clone().addScaledVector(PL.vel, .5).add(v3(rnd(-75, 75), rnd(-60, 60), rnd(-75, 75))); queue.push({ t: .5, f() { puff(p.x, p.y, p.z, 0, 0, 0, .14, 16, 22, GLOW, 7, 3.500, 1.200, 1); for (let i = 0; i < 6; i++) { const q = rdir(); puff(p.x, p.y, p.z, q[0] * 26, q[1] * 26, q[2] * 26, rnd(1.500, 3), 5, 15, SMOKE, .13, .11, .13, .85, 2, 1); } snd3('boom', p, .5, 1500); if (p.distanceTo(PL.pos) < 28) hurt(4); } });
}
function nestFly(e, d, dt) {
  const see = PL.pos.y > RADAR_Y && !(PL.cloak > 0); e.dish.rotation.y += dt * (see ? 2.6 : 1.1);
  if (d < 2600 && see == !!e.blind) { e.blind = !see; if (!see && (G.nestN || 0) < G.t) { G.nestN = G.t + 12; G.note = { s: 'Bay thấp, ra đa mất dấu', t: 2.5 }; } }
  if (see && e.mis < 0 && d < 3000 && incoming() < D().mis) { e.mis = 13 / D().aim; launch(T1.copy(e.pos).addScaledVector(UP, 20).clone(), v3(0, 1, 0), PL, true, 110, { coast: .7, dmg: 18 }); snd3('missile', e.pos, 1, 3500); }
  if (d < 1700 && e.gun < 0 && !(PL.cloak > 0)) { e.gun = 1.2 / D().aim * (foes('nest') > 2 ? 1.45 : 1); flak(PL.pos); }
  if (e.hp < e.max * .5 && Math.random() < dt * 14) puff(e.pos.x + rnd(-12, 12), e.pos.y, e.pos.z + rnd(-12, 12), 6, 14, 0, rnd(2, 3.5), 5, 24, SMOKE, .16, .13, .16, .7, .5, 6);
  if (!G.over && PL.inv <= 0 && Math.hypot(PL.pos.x - e.pos.x, PL.pos.z - e.pos.z) < 40 && Math.abs(PL.pos.y - e.pos.y) < 26) { hurt(20, 'touch'); PL.inv = 1.2; PL.pos.y = e.pos.y + 34; damage(e, 60); }
}
function nestFall(e, dt) { // cháy một lúc rồi lún xuống trong khói
  if (e.dt < 1) { e.dish.rotation.z = lerp(0, 1.2, e.dt); e.dish.position.y = 9 - e.dt * 5; } else if (e.dt > 6) e.m.position.y = e.pos.y - (e.dt - 6) * 24;
  if ((e.e -= dt) < 0) { e.e = .09; puff(e.pos.x + rnd(-14, 14), e.pos.y + rnd(-8, 4), e.pos.z + rnd(-14, 14), rnd(4), 16, rnd(4), rnd(3, 5), 8, 38, Math.random() < .45 ? FIRE : SMOKE, .12, .10, .12, .9, .4, 6); } if (e.dt > 9) rm(e);
}
function foeArt() { // gọi sau khi có GEO, MAT
  GEO.nest = nestGeo(); GEO.dish = dishGeo();
  GEO.guard = jetGeo({ c: ['#2f4a63', '#182836', '#5fd4f5', '#c9f2ff'], span: 7.6, sweep: 1.2, tail: 'II', w: 1.3, tipY: -.3 });
  GEO.night = jetGeo({ c: ['#2a1f4d', '#130d28', '#9a6bff', '#e6d8ff'], span: 7.4, sweep: 6.4, tail: 'V', w: .95, tipY: .2 });
  GEO.aid = jetGeo({ c: ['#e6efe4', '#4d6b5e', '#3fd68c', '#d8ffe9'], span: 8.2, sweep: .4, tail: 'II', w: 1.35, tipY: .5 });
  GEO.cap = new THREE.SphereGeometry(9, 26, 12, 0, 6.2832, 0, .95); GEO.cap.rotateX(-Math.PI / 2);
  MAT.veil = new THREE.MeshBasicMaterial({ color: '#8f7bff', transparent: true, opacity: .13, depthWrite: false, blending: THREE.AdditiveBlending });
  MAT.cap = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { h: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform float h,t;void main(){float r=length(p.xy)/7.32;vec2 s=vec2(1.,1.732),q=p.xy*.62,A=mod(q,s)-s*.5,B=mod(q+s*.5,s)-s*.5,c=abs(dot(A,A)<dot(B,B)?A:B);float g=smoothstep(.40,.49,max(c.x*.5+c.y*.866,c.x));float e=smoothstep(.72,1.,r);float a=.05+g*.12+e*.55+h*(.45+g*.5);a*=.85+.15*sin(t*5.+r*9.);gl_FragColor=vec4(vec3(.5,1.7,3.4)*a,a);}' });
}
