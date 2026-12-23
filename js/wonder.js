'use strict';
/* Bốn kỳ quan lớn khi bay ngắm cảnh: Đảo Lửa phun khói, Đảo Mây có thác đổ giữa trời, hội khinh khí cầu, Thành chìm dưới sóng.
   Hình dựng một lần rồi giữ lại; sights.js gọi wonderMesh để lấy hình và wonderTick mỗi khung. */
const WN = { mat: null, geo: {} };
// Khối quay sần: mặt cắt [bán kính, cao], tô màu theo hàm; dùng cho núi lửa và đảo bay
function wonderRock(L, amp, tint, S = 72, sub = 5) {
  const R = []; for (let i = 0; i < L.length - 1; i++) for (let k = 0; k < sub; k++) R.push([lerp(L[i][0], L[i + 1][0], k / sub), lerp(L[i][1], L[i + 1][1], k / sub)]); R.push(L.at(-1)); const P = [], I = [], C = [], T = R.length;
  for (let j = 0; j < T; j++) for (let i = 0; i <= S; i++) { const q = i % S / S, a = q * 6.28319, n = perlin(q * 6, j / T * 5, 6, 71) * .6 + perlin(q * 14, j / T * 12, 14, 73) * .3 + perlin(q * 34, j / T * 26, 34, 79) * .14, r = R[j][0] * (1 + n * amp); P.push(Math.cos(a) * r, R[j][1] + n * amp * 30 * Math.min(1, R[j][0] / 60), Math.sin(a) * r); if (j < T - 1 && i < S) { const u = j * (S + 1) + i; L[0][1] > L.at(-1)[1] ? I.push(u, u + 1, u + S + 1, u + 1, u + S + 2, u + S + 1) : I.push(u, u + S + 1, u + 1, u + 1, u + S + 1, u + S + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const N = g.attributes.normal, c = new THREE.Color();
  for (let j = 0; j < T; j++) { const a = j * (S + 1), b = a + S, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  for (let i = 0; i < N.count; i++) { tint(c, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N.getY(i), hash(i, 5, 9)); C.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeBoundingSphere(); return g;
}
const wonderHot = () => WN.hot = WN.hot || new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: true });
function wonderMesh(id) {
  const g = new THREE.Group(), add = (q, m) => { const o = new THREE.Mesh(q, m); g.add(o); return o; }, keep = (k, f) => WN.geo[k] = WN.geo[k] || f(), rough = WN.mat = WN.mat || M({ vertexColors: true, roughness: .95, metalness: 0, side: THREE.DoubleSide });
  if (id == 'fire') {
    add(keep('fire', () => wonderRock([[430, -30], [330, 24], [235, 88], [160, 170], [104, 262], [78, 318], [66, 316], [52, 286], [.1, 280]], .24, (c, x, y, z, up, h) => { const k = clamp((y - 20 + h * 24) / 80, 0, 1), green = clamp((up - .45) * 3, 0, 1) * (1 - k); c.setRGB(lerp(.21, .075, k) + h * .05, lerp(.17, .06, k) + h * .04, lerp(.14, .065, k) + h * .04); c.lerp(new THREE.Color(.10 + h * .06, .24 + h * .08, .07), green); if (y > 270 && Math.hypot(x, z) < 60) c.setRGB(.5, .12, .03); })), rough);
    add(keep('lava', () => { // hồ dung nham và bốn dòng chảy ôm sườn núi
      const P = [], C = [], q = (a, b, c, k0, k1) => { for (const [p, k] of [[a, k0], [b, k0], [c, k1]]) { P.push(...p); C.push(6 * k, 1.5 * k * k, .25 * k * k); } };
      for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, b = (i + 1) / 40 * 6.283; q([Math.cos(b) * 60, 292, Math.sin(b) * 60], [Math.cos(a) * 60, 292, Math.sin(a) * 60], [0, 294, 0], .8, 1.5); }
      const prof = y => y > 262 ? lerp(104, 78, (y - 262) / 56) : y > 170 ? lerp(160, 104, (y - 170) / 92) : y > 88 ? lerp(235, 160, (y - 88) / 82) : lerp(330, 235, clamp((y - 24) / 64, 0, 1)), nz = (a, y) => 1 + .16 * .5 * Math.sin(a * 5 + y * .02) * .3;
      for (const [a0, end] of [[.5, 40], [2.1, 130], [3.7, 20], [5.2, 95]]) { let L = null; for (let k = 0; k <= 26; k++) { const y = lerp(320, end, k / 26), a = a0 + Math.sin(k * .55 + a0 * 3) * .13, r = prof(y) * nz(a, y) * 1.045 + 5, w = lerp(.11, .055, k / 26) * (1 + .3 * Math.sin(k * 1.7)), A = [Math.cos(a - w) * r, y, Math.sin(a - w) * r], B = [Math.cos(a + w) * r, y, Math.sin(a + w) * r], h = 1.3 * (1 - k / 30); if (L) { q(L[1], L[0], A, L[2], h); q(L[1], A, B, L[2], h); } L = [A, B, h]; } }
      const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); e.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return e;
    }), WN.lava = WN.lava || new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  } else if (id == 'sky') {
    add(keep('sky', () => { // đảo bay: mặt trên có cỏ, dưới là chóp đá ngược
      const top = (c, x, y, z, up, h) => { if (up > .35) c.setRGB(.13 + h * .10, .30 + h * .12, .08 + h * .03); else c.setRGB(.36 + h * .12, .30 + h * .1, .26 + h * .08); }, b = new Build(); b.add(wonderRock([[.1, 34], [46, 30], [100, 18], [146, 2], [156, -14], [128, -44], [84, -92], [40, -148], [.1, -196]], .24, () => {}, 64), '#888');
      const N = b.n, P = b.p, c = new THREE.Color(); for (let i = 0; i < P.length; i += 3) { top(c, P[i], P[i + 1], P[i + 2], N[i + 1], hash(i, 7, 3)); b.c[i] = c.r; b.c[i + 1] = c.g; b.c[i + 2] = c.b; }
      const T = (x, z, s, col) => { b.at(GEO.cyl, '#5a3d2c', x, 26 + s * 6, z, Math.PI / 2, 0, 0, s * 1.1, s * 1.1, s * 16); for (const [i, j, k, w] of [[0, 18, 0, 11], [6, 14, 3, 8], [-6, 15, -3, 8.5], [1, 24, -2, 8]]) b.at(GEO.sph, col, x + i * s, 26 + j * s, z + k * s, 0, 0, 0, w * s, w * .72 * s, w * s); };
      T(-30, -20, 1.7, '#e58fa8'); T(24, -48, 1.2, '#f0a9bb'); T(-62, 30, 1.1, '#e88fae'); T(8, 34, .9, '#f3b7c4'); T(-10, -66, .9, '#5c8a3c');
      for (const [w, y, h, col] of [[17, 36, 14, '#f0e2c6'], [23, 46, 4, '#a8452f'], [12, 53, 11, '#f0e2c6'], [17, 61, 3.5, '#a8452f'], [7, 67, 8, '#f0e2c6'], [11, 73, 3, '#a8452f'], [1.2, 80, 12, '#e0b24a']]) b.at(GEO.box, col, 46, y, 4, 0, .4, 0, w, h, w); return b.geo();
    }), rough);
  } else if (id == 'sink') {
    add(keep('sink', () => { // thành cổ chìm: tháp nghiêng, cổng tam quan, tường vỡ
      const b = new Build(), W = ['#b9a587', '#a8967c', '#8f8069'], R = '#7c3a2c', moss = '#5b7a45', tower = (x, z, n, t, a, s = 1) => { for (let i = 0; i < n; i++) { const w = (30 - i * 4) * s, y = (i * 24 - 8) * s, X = x + Math.sin(t) * y, c = Math.cos(t) * y; b.at(GEO.box, W[i % 3], X, c, z, 0, a, -t, w, 20 * s, w); b.at(GEO.box, i % 2 ? moss : R, X + Math.sin(t) * 12 * s, c + 12 * s, z, 0, a, -t, w * 1.36, 4 * s, w * 1.36); } };
      tower(0, 0, 6, .07, .3, 1.35); tower(-120, 60, 4, -.16, .9); tower(110, 90, 5, .2, .2); tower(70, -120, 3, -.1, .6, 1.2); tower(-90, -110, 4, .28, 1.2, .9);
      for (const x of [-46, -15, 15, 46]) b.at(GEO.box, W[1], x, 16, 170, 0, 0, 0, 9, 52, 9); b.at(GEO.box, R, 0, 45, 170, 0, 0, .03, 116, 7, 18); b.at(GEO.box, R, 0, 55, 170, 0, 0, .03, 50, 6, 16); b.at(GEO.box, moss, 0, 49.5, 170, 0, 0, .03, 104, 2.4, 14);
      for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, h = 6 + hash(i, 1, 4) * 26; if (i % 7 == 3) continue; b.at(GEO.box, W[i % 3], Math.cos(a) * 205, h / 2 - 5, Math.sin(a) * 205, 0, -a, (hash(i, 2, 4) - .5) * .16, 11, h, 40); } return b.geo();
    }), MAT.dull);
    add(keep('sinkL', () => { const b = new Build(); for (const [x, y, z, s] of [[4, 25, 22, 5], [6, 56, 19, 4], [8, 88, 16, 3.4], [-122, 16, 78, 4], [112, 18, 106, 4], [0, 34, 170, 6], [-46, 47, 176, 3], [46, 47, 176, 3], [68, 14, -101, 4]]) b.at(GEO.sph, '#fff', x, y, z, 0, 0, 0, s); return b.geo(); }), vilGlow());
  } else { // hội khinh khí cầu: mười sáu quả, mỗi quả một màu, bay lên lững lờ
    const C = [['#e8553a', '#f6e3bd'], ['#2f7fb8', '#f2d06b'], ['#e39a2d', '#a43b35'], ['#5a9a5e', '#f3ead0'], ['#8a4f9e', '#f0b3c0'], ['#f2e6cf', '#c8402a']]; g.bs = [];
    for (let i = 0; i < 16; i++) { const k = i % C.length, o = add(keep('bal' + k, () => { const b = new Build(), S = 16; for (let s = 0; s < S; s++) { const w = new THREE.SphereGeometry(1, 3, 14, s / S * 6.28319, 6.28319 / S), P = w.attributes.position; for (let j = 0; j < P.count; j++) { const y = P.getY(j), q = y < 0 ? 1 + y * .42 * -y * -1 : 1; P.setXYZ(j, P.getX(j) * q, y < 0 ? y * 1.28 : y, P.getZ(j) * q); } w.computeVertexNormals(); b.at(w, C[k][s >> 1 & 1], 0, 0, 0, 0, 0, 0, 15); } b.at(GEO.box, '#6b4a30', 0, -25.5, 0, 0, 0, 0, 5, 4, 5); for (const [x, z] of [[-2, -2], [2, -2], [2, 2], [-2, 2]]) b.at(GEO.cyl, '#3a2c28', x, -20.5, z, Math.PI / 2, 0, 0, .14, .14, 7); return b.geo(); }), MAT.dull), a = i * 2.4, r = 40 + i * 13; o.b = [Math.cos(a) * r, (hash(i, 3, 8) - .5) * 260, Math.sin(a) * r, hash(i, 9, 2) * 6.28]; o.scale.setScalar(1 + hash(i, 6, 6) * .5); g.bs.push(o); }
  }
  return g;
}
function wonderTick(c, dt) {
  const { s, m, p } = c, near = p.distanceTo(PL.pos) < 3200;
  if (s.id == 'fire') {
    c.at.y = 330; if (!near) return; c.q = (c.q || 0) + dt * 9 * FX.scale; while (c.q > 1) { c.q--; puff(p.x + rnd(-26, 26), 310, p.z + rnd(-26, 26), rnd(4, 14), rnd(34, 60), rnd(-6, 6), rnd(5, 8), 34, 130, SMOKE, .13, .10, .12, .62, .25, 5); }
    if ((c.er = (c.er || 2) - dt) < 0) { c.er = rnd(5, 8); c.b = 1.1; snd3('boom', c.at, .7, 3000); G.shake = Math.max(G.shake, calm ? 0 : clamp(.5 - p.distanceTo(PL.pos) / 3000, 0, .4)); } // chốc chốc lại phun một đợt
    if (c.b > 0) { c.b -= dt; for (let i = 0; i < 4 * FX.scale; i++) { const a = rnd(6.283), v = rnd(10, 46); puff(p.x, 300, p.z, Math.cos(a) * v, rnd(70, 150), Math.sin(a) * v, rnd(1.6, 3), 5, 2, GLOW, 8, 2.6, .5, 1, .1, -52); } }
  } else if (s.id == 'sky') {
    m.position.y = p.y + Math.sin(c.t * .35) * 8; m.rotation.y = 1; c.at.y = m.position.y; if (!near) return; c.q = (c.q || 0) + dt * 46 * FX.scale; // thác đổ từ mép đảo, tan thành sương
    const x = 150, a = -.8, X = p.x + Math.cos(a) * x, Z = p.z + Math.sin(a) * x; while (c.q > 1) { c.q--; puff(X + rnd(-9, 9), m.position.y - 2, Z + rnd(-9, 9), Math.cos(a) * rnd(8, 16), rnd(-14, -4), Math.sin(a) * rnd(8, 16), rnd(3.4, 4.6), 7, 34, SMOKE, .86, .93, 1, .5, .12, -42); }
  } else if (s.id == 'sink') { if (near && Math.random() < dt * 8) { const a = rnd(6.283), r = rnd(40, 210); puff(p.x + Math.cos(a) * r, 5, p.z + Math.sin(a) * r, rnd(-2, 2), rnd(2, 5), rnd(-2, 2), rnd(4, 6), 14, 46, SMOKE, .85, .82, .84, .2, .5, .5); } }
  else for (const o of m.bs) { const [x, y, z, k] = o.b; o.position.set(x + Math.sin(c.t * .16 + k) * 14, y + Math.sin(c.t * .24 + k * 2) * 16, z + Math.cos(c.t * .13 + k) * 14); o.rotation.y = k + c.t * .05; if (near && Math.sin(c.t * .7 + k * 3) > .82) { const w = o.position, h = o.scale.x; puff(p.x + w.x, p.y + w.y - 18 * h, p.z + w.z, 0, 14, 0, .12, 3, 1.5, GLOW, 7, 3, .8, .9, 0); } }
}
// Kỳ quan bằng đá thì không bay xuyên qua được
function wonderHit(q, pad) { const c = SG.cur; if (!c || !G.free) return null; const y = q.y - pad, d = Math.hypot(q.x - c.p.x, q.z - c.p.z); if (c.s.id == 'fire') return y < 322 && d < pad + (y < 88 ? lerp(395, 238, clamp(y / 88, 0, 1)) : lerp(238, 84, (y - 88) / 234)) ? { x: c.p.x, z: c.p.z, h: 320 } : null; if (c.s.id == 'sky') { const k = q.y - c.m.position.y; return k < 34 + pad && k > -190 - pad && d < pad + (k > -14 ? 150 - Math.max(0, k) * 2 : lerp(150, 6, clamp(-(k + 14) / 180, 0, 1))) ? { x: c.p.x, z: c.p.z, h: 900 } : null; } return null; }
