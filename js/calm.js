'use strict';
/* Bạn đồng hành khi bay ngắm cảnh: đàn sếu bay chữ V, bầy cá heo nhảy sóng, cầu vồng đối diện mặt trời.
   Bay sát đàn sếu vài giây thì cả đàn nhập vào bay cùng. Chỉ chạy khi G.free. */
const CALM = { on: false, n: 13, p: v3(), d: v3(0, 0, -1), k: 0, st: 'fly', t: 0, got: 0, pod: [], pc: v3(), pd: v3(1, 0, 0), pg: 0, bow: 0, cd: 0 };
function calmMake() {
  const b = new Build().loft([[-6.4, .06, .06, .5], [-5.2, .16, .16, .5], [-5, .3, .32, .5], [-4.5, .28, .3, .45], [-2.6, .24, .26, .1], [-1.5, .7, .7, 0], [.4, .95, .9, 0], [2, .55, .45, .1], [3.1, .5, .12, .15]], ['#c9b27a', '#d8432a', '#2a2a30', '#2a2a30', '#f6f3ea', '#f6f3ea', '#f6f3ea', '#33323a'], 0, 10); for (const s of [-1, 1]) b.at(GEO.box, '#3a3030', s * .25, -.1, 4.4, 0, 0, 0, .12, .12, 3.4);
  const g = new THREE.BufferGeometry(), P = [], C = [], q = (a, b, c, d, col) => { P.push(...a, ...b, ...c, ...a, ...c, ...d); const k = new THREE.Color(col); for (let i = 0; i < 6; i++) C.push(k.r, k.g, k.b); }; // cánh phải, gốc ở vai
  q([.5, .2, -1.3], [3.6, .7, -1.7], [3.6, .7, .5], [.5, .1, 1.1], '#f6f3ea'); q([3.6, .7, -1.7], [6.4, .5, -1.1], [6.4, .5, .5], [3.6, .7, .5], '#eae6dc'); q([6.4, .5, -1.1], [9.4, 0, .3], [8.6, 0, 1], [6.4, .5, .5], '#26242c');
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const f = new Build().loft([[-6, .15, .15, -.2], [-4.6, .5, .4, -.1], [-3.4, 1.05, 1, 0], [-.6, 1.3, 1.35, .1], [2.6, .8, .85, 0], [5, .25, .4, 0]], '#54748c', 0, 14); f.loft([[-4.4, .4, .3, -.3], [-3, .85, .6, -.55], [0, 1, .7, -.7], [2.6, .5, .4, -.5]], '#dfe8ea', 0, 12); f.at(GEO.box, '#46647a', 0, 1.7, .3, -.5, 0, 0, .18, 1.7, 1.2); f.at(GEO.box, '#46647a', 0, 0, 5.6, 0, 0, 0, 3.6, .16, 1.2); for (const s of [-1, 1]) f.at(GEO.box, '#46647a', s * 1.5, -.6, -1.6, 0, s * .6, s * -.4, 1.9, .14, .8);
  const mat = M({ vertexColors: true, roughness: .75, side: THREE.DoubleSide }), I = (geo, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.visible = false; scene.add(m); return m; };
  CALM.body = I(b.geo(), CALM.n); CALM.wing = I(g, CALM.n * 2); CALM.fish = I(f.geo(), 6);
  CALM.bowM = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 128, 1, 0, Math.PI), new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform float uA; varying vec2 vP; void main(){ float r = length(vP), k = (r - .86) / .1, e = smoothstep(0., .2, k) * smoothstep(1., .8, k); vec3 c = clamp(vec3(1.5 - abs(k * 4. - 3.7) , 1.4 - abs(k * 4. - 2.2), 1.5 - abs(k * 4. - .7)), 0., 1.); float s = smoothstep(1., .94, r) * .10 * smoothstep(.8, .86, r); gl_FragColor = vec4((c * e + s * .5) * uA * smoothstep(.0, .22, vP.y), 1.); }' })); CALM.bowM.frustumCulled = false; CALM.bowM.visible = false; scene.add(CALM.bowM);
}
function clearCalm() { if (!CALM.body) return; for (const m of [CALM.body, CALM.wing, CALM.fish, CALM.bowM]) m.visible = false; CALM.on = false; }
function calmFlock() { // đàn sếu xuất hiện phía trước, bay cắt ngang chậm rãi
  const s = Math.random() < .5 ? -1 : 1; T1.copy(PL.f).setY(0).normalize(); CALM.d.copy(T1).applyAxisAngle(UP, s * .5); CALM.p.copy(PL.pos).addScaledVector(T1, 900).addScaledVector(T2.crossVectors(T1, UP), s * 260); CALM.p.y = clamp(PL.pos.y + rnd(-40, 90), 160, 1300); CALM.st = 'fly'; CALM.k = 0; CALM.t = 0; CALM.y = 0; CALM.v = 110;
}
function calmPod() { T1.copy(PL.f).setY(0).normalize().applyAxisAngle(UP, rnd(-.35, .35)); for (let q = 0; q < 6; q++) { CALM.pc.copy(PL.pos).addScaledVector(T1, 1100 + q * 170).setY(0); if (!islandHit(T2.copy(CALM.pc).setY(3), 160)) break; } CALM.pd.copy(T1).applyAxisAngle(UP, rnd(-.8, .8)); CALM.pg = 0; CALM.pod = Array.from({ length: 6 }, (_, i) => ({ x: (i % 3 - 1) * 26 + rnd(-4, 4), z: i * 18 + rnd(-4, 4), p: rnd(6.28), s: 1 })); }
function startCalm() { if (!CALM.body) calmMake(); for (const m of [CALM.body, CALM.wing, CALM.fish]) m.visible = true; CALM.on = true; CALM.bow = 0; CALM.bowM.material.uniforms.uA.value = .02; /* vẽ mờ ngay từ đầu để không khựng khi cầu vồng hiện */ CALM.cd = 0; calmFlock(); calmPod(); CALM.p.addScaledVector(PL.f, 500); }
function updateCalm(dt) {
  if (!CALM.on) return; const C = CALM, o = C.o = C.o || new THREE.Object3D(), d = C.p.distanceTo(PL.pos), F = T1.copy(PL.f).setY(clamp(PL.f.y, -.5, .5)).normalize(); C.t += dt;
  if (C.st == 'with') { // nhập đàn: đàn bay chữ V ngay trước mũi, người chơi ở giữa hai cánh
    const w = v3().copy(PL.pos).addScaledVector(F, 128).addScaledVector(UP, 17); C.d.lerp(F, 1 - Math.exp(-2.4 * dt)).normalize(); C.p.addScaledVector(PL.vel, dt); C.p.lerp(w, 1 - Math.exp(-1.6 * dt)); if (C.p.y < 40) C.p.y = 40;
    if (C.t > 26) { C.st = 'off'; C.t = 0; C.v = PL.spd * .9; talk('seu', 'Chúng rẽ về đầm rồi. Mùa sau lại gặp.'); }
  } else {
    if (C.st == 'fly' && d < 500) C.v = lerp(C.v, Math.max(105, PL.spd * .93), 1 - Math.exp(-1.5 * dt)); C.d.applyAxisAngle(UP, (C.st == 'off' ? -.12 : .035) * dt); if (C.st == 'off') C.d.y = lerp(C.d.y, .16, dt); else C.d.y = Math.sin(C.t * .25) * .05; C.d.normalize(); C.p.addScaledVector(C.d, C.v * dt); C.p.y = Math.max(C.p.y, 130);
    if (C.st == 'fly') { C.k = clamp(C.k + (d < 125 ? dt : -dt * .7), 0, 9); if (C.k > 2.5) { C.st = 'with'; C.t = 0; C.got++; SND.play('win'); ev('crane'); const first = !(PROG.sight || {}).crane; if (first) { PROG.sight = PROG.sight || {}; PROG.sight.crane = 1; pay(60); G.dirty = true; } say('Bay cùng đàn sếu', first ? 'Lần đầu gặp, thưởng 60 xu' : 'Cả đàn bay cùng cậu một quãng', 4); talk('seu', first ? 'Sếu đầu đỏ đấy. Ngày xưa ta lấy tên mình theo chúng.' : 'Giữ tay lái êm thôi, chúng tin cháu đấy.'); } }
    if (d > 2600 || C.st == 'off' && C.t > 16) calmFlock();
  }
  const yaw = Math.atan2(-C.d.x, -C.d.z), pit = Math.asin(clamp(C.d.y, -1, 1)), cs = Math.cos(yaw), sn = Math.sin(yaw), Z = 1.6;
  for (let i = 0; i < C.n; i++) {
    const r = Math.ceil(i / 2), s = i % 2 ? 1 : -1, x = s * r * 12.5, z = r * 11, y = Math.sin(C.t * 1.1 + i * 1.7) * 1.6 + r * 2.4, a = Math.sin(C.t * 5.6 + i * .8), glide = clamp(Math.sin(C.t * .5 + i * .35) * 2 + .7, 0, 1), f = a * .55 * glide + .12;
    o.position.set(C.p.x + x * cs + z * sn, C.p.y + y - a * .5 * glide, C.p.z - x * sn + z * cs); o.rotation.set(pit, yaw, 0, 'YXZ'); o.scale.setScalar(Z); o.updateMatrix(); C.body.setMatrixAt(i, o.matrix);
    o.rotateZ(f); o.updateMatrix(); C.wing.setMatrixAt(i * 2, o.matrix); o.rotateZ(-2 * f); o.scale.x = -Z; o.updateMatrix(); C.wing.setMatrixAt(i * 2 + 1, o.matrix);
  }
  C.body.instanceMatrix.needsUpdate = C.wing.instanceMatrix.needsUpdate = true;
  // cá heo
  C.pc.addScaledVector(C.pd, 46 * dt); const pd = Math.hypot(C.pc.x - PL.pos.x, C.pc.z - PL.pos.z); if (pd > 2300 || islandHit(T2.copy(C.pc).setY(3), 60)) calmPod(); const py = Math.atan2(-C.pd.x, -C.pd.z), pc = Math.cos(py), ps = Math.sin(py);
  C.pod.forEach((f, i) => { f.p += dt * 2.1; const y = Math.sin(f.p) * 15 - 4.5, up = Math.cos(f.p); o.position.set(C.pc.x + f.x * pc + f.z * ps, y, C.pc.z - f.x * ps + f.z * pc); o.rotation.set(up * .75, py, 0, 'YXZ'); o.scale.setScalar(3); o.updateMatrix(); C.fish.setMatrixAt(i, o.matrix); const s = y > 0 ? 1 : -1; if (s != f.s) { f.s = s; if (pd < 1500) splash(o.position.x, o.position.z, .22); } }); C.fish.instanceMatrix.needsUpdate = true;
  if (!C.pg && pd < 210 && PL.pos.y < 190) { C.pg = 1; PL.boost = 1; SND.play('lantern'); if (!(PROG.sight || {}).fish) { PROG.sight = PROG.sight || {}; PROG.sight.fish = 1; pay(40); G.dirty = true; say('Bầy cá heo', 'Lần đầu gặp, thưởng 40 xu', 4); talk('lam', 'Cá heo kìa! Chúng thích đua với bóng máy bay lắm.'); } else pop(C.pc, 'Bầy cá heo'); }
  // cầu vồng: tâm ở hướng ngược mặt trời, chỉ khi mặt trời còn thấp vừa phải và trời sáng
  C.bow += dt; const S = U.uSun.value, want = S.y > .03 && S.y < .62 ? Math.max(0, Math.sin(C.bow * .045 - .5)) : 0, A = C.bowM.material.uniforms.uA; A.value = lerp(A.value, want * .55, dt * .5); C.bowM.visible = A.value > .01; if (C.bowM.visible) { const D = 5200; T1.set(-S.x, 0, -S.z).normalize(); C.bowM.position.copy(cam.position).addScaledVector(T1, D); C.bowM.position.y = -D * (.12 + S.y * .5); C.bowM.scale.setScalar(D * .62); C.bowM.rotation.set(0, Math.atan2(-T1.x, -T1.z), 0); }
}
// Cánh diều sáo hình trăng khuyết, thả từ một chiếc thuyền
function kiteMesh() {
  const g = new THREE.Group(), b = new Build(), n = 22, w = [], K0 = 74; for (let i = 0; i <= n; i++) { const a = (i / n - .5) * 2; w.push([a * K0, Math.abs(a) ** 2 * 26, (1 - a * a) * 15 + .6]); }
  for (let i = 0; i < n; i++) { const [x, y, h] = w[i], [X, Y, H2] = w[i + 1], c = i % 6 < 3 ? '#e2452c' : '#ffd25e'; b.at(GEO.box, c, (x + X) / 2, (y + Y) / 2, 0, 0, 0, Math.atan2(Y - y, X - x), Math.hypot(X - x, Y - y) + .6, (h + H2), 1.1); }
  for (const s of [-1, 0, 1]) b.at(GEO.cyl, '#7a4a2c', s * 13, 19 + Math.abs(s) * 2, 0, 0, Math.PI / 2, 0, 3.2 - Math.abs(s) * .7, 3.2 - Math.abs(s) * .7, 11); g.add(g.body = new THREE.Mesh(b.geo(), CALM.km = CALM.km || M({ vertexColors: true, roughness: .8 })));
  g.tail = [-1, 1].map(s => { const t = new THREE.Group(); for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(GEO.box, i % 2 ? (CALM.r1 = CALM.r1 || new THREE.MeshStandardMaterial({ color: '#ffd25e', roughness: .8 })) : (CALM.r2 = CALM.r2 || new THREE.MeshStandardMaterial({ color: '#e2452c', roughness: .8 }))); m.scale.set(6 - i * .35, 9, .8); t.add(m); } t.s = s; g.add(t); return t; }); return g;
}
function kiteFly(m, t) { m.rotation.set(-.35 + Math.sin(t * .6) * .06, m.ry || 0, Math.sin(t * .45) * .16, 'YXZ'); for (const T of m.tail) T.children.forEach((c, i) => c.position.set(T.s * 24 + Math.sin(t * 2.2 - i * .55 + T.s) * i * .8, -14 - i * 8, Math.cos(t * 1.7 - i * .5) * i * .9)); }
