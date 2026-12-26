'use strict';
/* Dệt trời: vệt cánh khép thành một vòng thì trong vòng hiện ra mặt trống đồng. Địch nằm trong vòng, hoặc bay xuyên qua lúc mặt trống còn sáng,
   bị giữ lại mấy giây và mất máu; tên lửa đang đuổi cũng tan. Bị bám đuôi thì cứ vẽ vòng, kẻ bám theo sẽ tự chui vào lưới.
   Vòng phải do chính đường bay tự cắt lại: đã quay gần đủ một vòng, đủ rộng, và về sát chỗ cũ. */
const WV = { p: [], f: [], a: [], t: 0, cd: 0, life: 0, go: null, m: null, n: v3(0, 1, 0), c: v3(), u: v3(1, 0, 0), v: v3(0, 0, 1), Q: [], cnt: 0, cam: 0, seen: 0 };
const WV_N = 72, WV_MAX = 150, WV_LIFE = 5.5, WV_HOLD = 3.4, WV_CAM = 1.9;
const weaveOk = () => !G.over && !(CINE.in > 0) && !(MI && (MI.race || MI.gorge || MI.land || MI.end));
function drumTex() { // mặt trống đồng Đông Sơn vẽ tay: sao 14 cánh, vành chấm, răng cưa và đàn chim Lạc bay ngược chiều kim đồng hồ
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.translate(S / 2, S / 2); g.strokeStyle = g.fillStyle = '#fff'; g.lineJoin = 'round';
  const ring = (r, w) => { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }, turnN = (n, f) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i / n * 6.28318); f(i); g.restore(); } };
  g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.28318, r = i % 2 ? 44 : 128; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.globalAlpha = .55; turnN(14, () => { g.rotate(Math.PI / 14); g.lineWidth = 3; for (const k of [78, 96, 114]) { g.beginPath(); g.moveTo(k, -k * .13); g.lineTo(k - 16, 0); g.lineTo(k, k * .13); g.stroke(); } }); g.globalAlpha = 1;
  for (const [r, w] of [[140, 5], [172, 3], [204, 3], [214, 3], [338, 3], [348, 3], [384, 3], [420, 3], [432, 3], [476, 4], [502, 12]]) ring(r, w);
  turnN(48, () => { g.beginPath(); g.arc(156, 0, 6, 0, 7); g.fill(); }); turnN(56, () => { g.lineWidth = 3; g.beginPath(); g.arc(188, 0, 8, 0, 7); g.stroke(); g.beginPath(); g.arc(188, 0, 2.5, 0, 7); g.fill(); });
  turnN(90, () => { g.beginPath(); g.moveTo(350, -11); g.lineTo(382, 0); g.lineTo(350, 11); g.fill(); }); turnN(80, () => { g.lineWidth = 3; g.beginPath(); g.arc(402, 0, 10, 0, 7); g.stroke(); }); turnN(110, () => { g.beginPath(); g.moveTo(474, -13); g.lineTo(436, 0); g.lineTo(474, 13); g.fill(); });
  turnN(14, () => { // chim Lạc: mỏ dài, mào vuốt sau, cánh xòe, đuôi rẻ quạt
    g.translate(274, 0); g.rotate(-Math.PI / 2); g.scale(1.12, 1.12); g.beginPath(); for (const [x, y] of [[62, 2], [30, -7], [22, -13], [2, -21], [14, -9], [4, -4], [-4, -46], [-20, -40], [-15, -4], [-34, -7], [-56, -18], [-50, 0], [-58, 14], [-32, 8], [-12, 9], [-22, 34], [-8, 38], [8, 8], [22, 3], [31, -1]]) g.lineTo(x, y); g.closePath(); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(25, -5, 2.5, 0, 7); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#000'; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(-14 + k * 1, -14 - k * 9); g.lineTo(-2, -16 - k * 9); g.stroke(); } g.fillStyle = g.strokeStyle = '#fff'; });
  const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
}
function weaveMesh() {
  const g = new THREE.BufferGeometry(), uv = [.5, .5], ix = []; for (let i = 0; i <= WV_N; i++) { const a = i / WV_N * 6.28318; uv.push(.5 + Math.cos(a) * .5, .5 + Math.sin(a) * .5); if (i) ix.push(0, i, i + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((WV_N + 2) * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, k: { value: 1 }, map: { value: drumTex() } },
    vertexShader: 'varying vec2 w; varying vec3 e; void main(){ w = uv; vec4 q = modelViewMatrix * vec4(position, 1.); e = q.xyz; gl_Position = projectionMatrix * q; }',
    fragmentShader: `varying vec2 w; varying vec3 e; uniform float t, k; uniform sampler2D map;
      void main(){ vec2 p = w - .5; float r = length(p) * 2., a = t * .22, s = sin(a), c = cos(a); vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c); if (r > .3 && r < .68) q = vec2(p.x * c + p.y * s, -p.x * s + p.y * c);
        float d = texture2D(map, q * .985 + .5).r, o = smoothstep(0., .9, t), g = (1. - smoothstep(4.6, 5.5, t)) * smoothstep(25., 190., length(e));
        float on = smoothstep(1. - o * 1.15, 1.08 - o * 1.1, r), wave = exp(-pow((r - fract(t * .8) * 1.25) * 7., 2.));
        vec3 col = mix(vec3(2.3, .95, .2), vec3(3.2, 1.7, .55), wave); float al = (d * (.34 + .5 * wave) + .035 + .07 * wave) * on * g * k + d * exp(-t * 5.) * .8 * k * g; gl_FragColor = vec4(col * al, al); }` });
  WV.m = new THREE.Mesh(g, m); WV.m.frustumCulled = false; WV.m.renderOrder = 5; WV.m.visible = false; scene.add(WV.m);
}
function clearWeave() { WV.p = []; WV.f = []; WV.a = []; WV.t = WV.life = WV.cd = WV.cnt = WV.cam = WV.seen = 0; WV.go = null; if (WV.m) WV.m.visible = false; }
const weaveIn = (p, wide = 1) => { // điểm p nằm trong vòng, tính trên mặt phẳng của vòng
  const d = T3.copy(p).sub(WV.c), x = d.dot(WV.u) / wide, y = d.dot(WV.v) / wide, Q = WV.Q; let r = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) { const [a, b] = Q[i], [c, e] = Q[j]; if (b > y != e > y && x < (c - a) * (y - b) / (e - b) + a) r = !r; } return r;
};
const weaveOff = p => Math.abs(T3.copy(p).sub(WV.c).dot(WV.n));
function weaveClose(i) {
  const L = WV.p.slice(i), n = L.length, c = v3(), N = v3(), A = v3(), B = v3(); for (const p of L) c.add(p); c.divideScalar(n); for (let j = 0; j < n; j++) N.add(A.copy(L[j]).sub(c).cross(B.copy(L[(j + 1) % n]).sub(c))); const area = N.length() / 2; if (area < 14000) return false; N.normalize(); if (N.y < 0) N.negate();
  if (!WV.m) weaveMesh(); WV.c.copy(c); WV.n.copy(N); WV.u.copy(L[0]).sub(c).addScaledVector(N, -A.copy(L[0]).sub(c).dot(N)).normalize(); WV.v.crossVectors(N, WV.u);
  const at = WV.m.geometry.attributes.position; at.setXYZ(0, c.x, c.y, c.z); WV.R = []; for (let j = 0; j <= WV_N; j++) { const f = (j % WV_N) / WV_N * n, k = f | 0; A.copy(L[k % n]).lerp(L[(k + 1) % n], f - k); at.setXYZ(j + 1, A.x, A.y, A.z); if (j < WV_N) WV.R.push(A.clone()); } at.needsUpdate = true;
  WV.Q = L.map(p => [A.copy(p).sub(c).dot(WV.u), A.dot(WV.v)]); WV.r = Math.sqrt(area / Math.PI); WV.life = WV_LIFE; WV.cd = 6.5; WV.cnt = 0; WV.id = (WV.id || 0) + 1; WV.m.visible = true; WV.p = []; WV.f = []; WV.a = []; WV.go = null;
  SND.play('drum'); buzz(45); if (!calm) G.shake = Math.max(G.shake, .25); puff(c.x, c.y, c.z, 0, 0, 0, 1.1, WV.r * .2, WV.r * 1.5, RING, 3, 1.9, .8, .7); for (let j = 0; j < WV_N; j += 4) puff(WV.R[j].x, WV.R[j].y, WV.R[j].z, 0, 0, 0, .7, 6, 22, GLOW, 3, 1.7, .6, .8);
  const told = MI && MI.open && OW.a && OW.a.t.weave && (OW.a.t.weave(OW.a, c), true), idle = MI && MI.open && !foes(); let m = 0; for (const q of missiles) if (q.foe && weaveOff(q.p) < 260 && weaveIn(q.p, 1.25)) { q.t = q.l; m++; }
  const k = weaveCatch(300, 1.35); if (G.free) { ev('weave'); G.note = { s: 'Mặt trống đồng hiện trên trời', t: 3 }; SND.play('lantern'); } else if (k) { weaveTell(k); if (k > 1) G.slow = Math.max(G.slow, .5); } else if (m) praise('Dệt trời, tan ' + m + ' tên lửa', 60 * m, .08); else if (!told) G.note = { s: idle ? 'Mặt trống đồng hiện trên trời' : 'Lưới đã giăng, dụ địch bay qua', t: 3 };
  if (!calm && (G.free || !(PROG.tips || {}).weave || k > 1) && G.t > WV.seen) { WV.cam = WV_CAM; WV.seen = G.t + 25; G.slow = Math.max(G.slow, WV_CAM); } // máy quay vút lên ngắm trọn mặt trống
  PL.boost = Math.min(1, PL.boost + .25); const d = PROG.tips = PROG.tips || {}; if (!d.weave) { d.weave = 1; G.dirty = true; if (COACH.on && COACH.on.k == 'weave') coachOff(); if (!G.free) talk('seu', 'Mặt trống đồng! Ngày xưa ông cha ta cũng vẽ lên trời như thế.'); }
  return true;
}
function weaveTell(k) { WV.cnt += k; praise(WV.cnt > 1 ? 'Dệt trời, bắt ' + WV.cnt : 'Dệt trời', 120 * k * (WV.cnt > 1 ? 1.5 : 1), .12 * k); }
function weaveCatch(off, wide) {
  let k = 0; for (const e of ents) {
    if (!alive(e) || e.dead || e.shield || e.wid === WV.id || weaveOff(e.pos) > off + e.r * .5 || !weaveIn(e.pos, wide)) continue; e.wid = WV.id; const big = isBoss(e) || e.par || e.smith || e.rail;
    if (!big) { e.web = WV_HOLD; e.burst = 0; if (e.st) e.st = 'atk'; } k++; if (!e.par) ev('weave'); puff(e.pos.x, e.pos.y, e.pos.z, 0, 0, 0, .6, e.r, e.r * 4, RING, 4, 2.4, .8, .9);
    damage(e, big ? 34 : e.kind == 'drone' ? 99 : Math.max(38, e.max * (e.r > 20 ? .2 : .42))); if (!e.dead && !big) pop(e.pos.clone(), 'Mắc lưới');
  } return k;
}
function webbed(e, dt) { // bị giữ: trôi chậm, xoay lờ đờ, không bắn được
  e.web -= dt; const k = e.kind == 'ship' ? 0 : 16; e.vel.copy(e.d).multiplyScalar(k); e.pos.addScaledVector(e.vel, dt); e.gun = Math.max(e.gun, .7); e.mis = Math.max(e.mis, 2); e.bank += k ? dt * 1.6 * (e.web > .5 ? 1 : 0) : 0; orient(e, e.m, k ? e.bank : 0); if (e.rib) e.rib.push(T1.copy(e.pos).addScaledVector(e.d, -9), .1);
  const s = e.r * 1.2; for (let i = 0; i < 3; i++) for (let j = 0; j < 9; j++) { const at = (h, o) => { const a = h / 9 * 6.283 + G.t * (i - 1), c = Math.cos(a) * s, n = Math.sin(a) * s; return (i == 0 ? o.set(c, n, 0) : i == 1 ? o.set(c, 0, n) : o.set(0, c, n)).add(e.pos); }; streak(at(j + 1, T2), at(j, T1), .22, 3, 1.5, .4, .7); } // ba vòng dây sáng quấn quanh
  if (e.web <= 0) { e.bank = 0; e.t = 1; }
}
function updateWeave(dt) {
  WV.cd -= dt; if (WV.life > 0) {
    WV.life -= dt; const u = WV.m.material.uniforms, t = WV_LIFE - WV.life; u.t.value = t; u.k.value = calm ? .55 : 1; if (WV.life <= 0) WV.m.visible = false; else {
      const f = Math.min(1, WV.life) * (1 + .3 * Math.sin(G.t * 6)); for (let i = 0; i < WV_N; i++) { const d = clamp(WV.R[i].distanceTo(cam.position) / 160, 0, 1); streak(WV.R[(i + 2) % WV_N], WV.R[i], .9, 3 * f, 1.35 * f, .3 * f, .6 * d * d); };
      if (WV.life > .8 && !G.free) { if (t < 1.8) for (const e of ents) if (alive(e) && !e.dead && !e.par && !e.rail && !isBoss(e) && e.kind != 'ship' && e.kind != 'nest' && e.wid !== WV.id && !e.aid) { const d = e.pos.distanceTo(WV.c); if (d < WV.r * 1.6 + 330) e.pos.addScaledVector(T1.copy(WV.c).sub(e.pos).divideScalar(d || 1), Math.min(d, 190 * dt)); } // mặt trống mới hiện hút địch ở gần vào
        const k = weaveCatch(70, 1.15); if (k) weaveTell(k); for (const q of missiles) if (q.foe && q.t < q.l && weaveOff(q.p) < 30 && weaveIn(q.p)) q.t = q.l; } } }
  WV.go = null; if (!weaveOk() || WV.cd > 0) { WV.p.length = WV.f.length = WV.a.length = 0; return; }
  if ((WV.t -= dt) <= 0) { WV.t = .1; const l = WV.f.at(-1); WV.a.push(l ? l.angleTo(PL.f) : 0); WV.p.push(PL.pos.clone()); WV.f.push(PL.f.clone()); if (WV.p.length > WV_MAX) { WV.p.shift(); WV.f.shift(); WV.a.shift(); } }
  const n = WV.p.length; if (n < 25) return; let s = 0, b = -1, bd = 9e9, g = -1, gd = 9e9;
  for (let i = n - 1; i > 0; i--) { s += WV.a[i]; if (s < 3.5) continue; const d = WV.p[i].distanceTo(PL.pos); if (s > 4.9 && d < 105 && d < bd) { bd = d; b = i; } if (s < 7 && d < 620) { const q = d * (1.5 - T1.copy(WV.p[i]).sub(PL.pos).normalize().dot(PL.f)); if (q < gd) { gd = q; g = i; } } }
  if (b < 0) WV.ld = 9e9; else if (bd > 30 && bd < (WV.ld ?? 9e9)) WV.ld = bd; else { WV.ld = 9e9; if (weaveClose(b)) return; } // còn đang tới gần thì đợi thêm chút cho vòng khép sát
  if (g >= 0 && (G.free || !(PROG.tips || {}).weave || ents.some(e => alive(e) && !e.dead && e.pos.distanceTo(PL.pos) < 900))) WV.go = { i: g, p: WV.p[g], k: clamp((s - 3.5) / 1.4, 0, 1) };
  if (WV.go) for (let i = g; i < n - 1; i++) { const k = .35 + .65 * Math.max(0, Math.sin((i - g) * .35 - G.t * 9)); streak(WV.p[i + 1], WV.p[i], 1.1, 2.6 * k, 1.5 * k, .5 * k, .7); }
}
function drawWeave() {
  const o = WV.go; if (!o || G.over || WV.cam > 0 || G.mode != 'play') return; const p = scr(o.p); if (p.b || p.x < 20 || p.y < 20 || p.x > W - 20 || p.y > H - 20) return; const r = clamp(105 * H / o.p.distanceTo(PL.pos) * .5, 14, 46);
  hx.save(); hx.translate(p.x, p.y); hx.strokeStyle = GOLD; hx.lineWidth = 2; hx.setLineDash([7, 6]); hx.rotate(G.t); hx.beginPath(); hx.arc(0, 0, r, 0, 7); hx.stroke(); hx.restore(); if (kmFree(p.x, p.y + r + 16, true)) txt('Khép vòng', p.x, p.y + r + 16, 13, GOLD, 'center');
}
function weaveCam(dt) { // chạy sau khi đặt xong máy quay thường, theo giờ thật chứ không theo nhịp chậm
  if (!(WV.cam > 0)) return; WV.cam -= dt; if (G.over || G.mode != 'play') return; const t = WV_CAM - WV.cam, x = clamp(Math.min(t / .5, WV.cam / .6), 0, 1), k = x * x * (3 - 2 * x);
  PL.inv = Math.max(PL.inv, .8); const h = WV.r * 1.25 / Math.tan(cam.fov * Math.PI / 360) / Math.min(1, W / H); T1.copy(WV.c).addScaledVector(WV.n, h).addScaledVector(T2.copy(PL.pos).sub(WV.c).setY(0).normalize(), h * .55); cam.position.lerp(T1, k);
  T3.copy(PL.f).addScaledVector(WV.n, .4); TM.lookAt(cam.position, WV.c, T3); cam.quaternion.slerp(TQ.setFromRotationMatrix(TM), k);
}
