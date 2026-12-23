'use strict';
// Dựng máy bay, tàu chiến, pháo đài bay bằng hình khối tự tạo. Mũi hướng -Z.
class Build {
  constructor() { this.p = []; this.n = []; this.c = []; }
  add(g, col, mtx) {
    g = g.index ? g.toNonIndexed() : g; if (mtx) g.applyMatrix4(mtx); const c = new THREE.Color(col), P = g.attributes.position.array, N = g.attributes.normal.array;
    for (let i = 0; i < P.length; i += 3) { this.p.push(P[i], P[i + 1], P[i + 2]); this.n.push(N[i], N[i + 1], N[i + 2]); this.c.push(c.r, c.g, c.b); } return this;
  }
  at(g, col, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) { return this.add(g, col, new THREE.Matrix4().compose(v3(x, y, z), new Q4().setFromEuler(new THREE.Euler(rx, ry, rz)), v3(sx, sy, sz))); }
  // Thân: danh sách mặt cắt [z, nửa rộng, nửa cao, y, độ vuông], màu theo đoạn
  loft(S, col, x = 0, seg = 22, mir = false) {
    const cols = Array.isArray(col) ? col : null;
    for (const X of mir ? [-x, x] : [x]) {
      const ring = ([z, w, h, y = 0, e = 2]) => Array.from({ length: seg + 1 }, (_, i) => { const a = i / seg * 6.28319, c = Math.cos(a), s = Math.sin(a); return [X + w * Math.sign(c) * Math.abs(c) ** (2 / e), y + h * Math.sign(s) * Math.abs(s) ** (2 / e), z]; });
      const P = [], I = [], R = S.map(ring); R.forEach(r => r.forEach(q => P.push(...q)));
      for (let j = 0; j < S.length - 1; j++) for (let i = 0; i < seg; i++) { const a = j * (seg + 1) + i, b = a + seg + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
      const N = g.attributes.normal; for (let j = 0; j < S.length; j++) { const a = j * (seg + 1), b = a + seg, v = v3().fromBufferAttribute(N, a).add(v3().fromBufferAttribute(N, b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
      if (cols) { for (let j = 0; j < S.length - 1; j++) { const h = g.clone(); h.setIndex(I.slice(j * seg * 6, (j + 1) * seg * 6)); this.add(h, cols[Math.min(j, cols.length - 1)]); } } else this.add(g, col);
      for (const [j, d] of [[0, 1], [S.length - 1, -1]]) if (S[j][1] > .15) { // bịt hai đầu, lõm nhẹ như cửa hút gió
        const q = ring(S[j]), z = S[j][0] + d * S[j][1] * .5, k = [X, S[j][3] || 0, z], T = []; for (let i = 0; i < seg; i++) T.push(...(d > 0 ? [q[i + 1], q[i], k] : [q[i], q[i + 1], k]).flat());
        const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(T, 3)); h.computeVertexNormals(); this.add(h, '#140d18');
      }
    } return this;
  }
  // Cánh: 4 đỉnh gốc trước, mút trước, mút sau, gốc sau; dải màu theo sải
  wing(a, b, c, d, t0, t1, bands, mir = true) {
    const L = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)], ny = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]);
    const sec = t => { const le = L(a, b, t), te = L(d, c, t), m = L(le, te, .38), h = lerp(t0, t1, t) / 2, o = ny ? [h, 0] : [0, h]; return [le, [m[0] + o[0], m[1] + o[1], m[2]], te, [m[0] - o[0], m[1] - o[1], m[2]]]; };
    for (const s of mir ? [1, -1] : [1]) for (const [u, v, col] of bands) {
      const A = sec(u), B = sec(v), T = []; const q = (i, j, k, l) => T.push(i, j, k, i, k, l);
      for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; q(A[i], A[k], B[k], B[i]); } if (v == 1) q(B[0], B[1], B[2], B[3]); if (u == 0) q(A[3], A[2], A[1], A[0]);
      let P = T.map(p => [p[0] * s, p[1], p[2]]); if ((s < 0) != ny) for (let i = 0; i < P.length; i += 3) [P[i + 1], P[i + 2]] = [P[i + 2], P[i + 1]];
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(), 3)); g.computeVertexNormals(); this.add(g, col);
    } return this;
  }
  geo() { const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); g.computeBoundingSphere(); return g; }
}
const MAT = {}, GEO = {};
const flameMat = (r, g, b) => shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color(r, g, b) }, uP: { value: 1 } },
  vertexShader: 'varying float v; varying vec3 n,e; uniform float uT; void main(){ v=uv.y; vec3 p=position; p.xy*=1.+.07*sin(uT*70.+p.z*4.); vec4 m=modelViewMatrix*vec4(p,1.); n=normalMatrix*normal; e=-m.xyz; gl_Position=projectionMatrix*m; }',
  fragmentShader: 'varying float v; varying vec3 n,e; uniform vec3 uC; uniform float uT,uP; void main(){ float f=abs(dot(normalize(n),normalize(e))); float d=.65+.35*sin(v*30.-uT*40.); float k=pow(v,1.7)*f*f*d*uP; gl_FragColor=vec4((uC+vec3(1.,.8,.7)*pow(v,7.)*2.)*k,1.); }' });

function initModels() {
  MAT.body = M({ vertexColors: true, metalness: .42, roughness: .36, envMapIntensity: 1.1 }, 'panel');
  MAT.dull = M({ vertexColors: true, metalness: .25, roughness: .55 }, 'panel');
  MAT.glass = M({ color: '#1b2a3a', metalness: 1, roughness: .06, envMapIntensity: 1.700 });
  MAT.hot = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2, .7) });
  MAT.cold = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 3.2, 6) });
  MAT.red = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, .7, .3) });
  MAT.flame = flameMat(1.2, 2.6, 6); MAT.flameE = flameMat(6, 1.9, .5);
  GEO.flame = new THREE.CylinderGeometry(1, .12, 1, 16, 1, true); GEO.flame.rotateX(-Math.PI / 2); GEO.flame.translate(0, 0, .5);
  GEO.box = new THREE.BoxGeometry(1, 1, 1); GEO.sph = new THREE.SphereGeometry(1, 20, 14); GEO.cyl = new THREE.CylinderGeometry(1, 1, 1, 20); GEO.cyl.rotateX(Math.PI / 2);
  GEO.players = HEROES.map(h => jetGeo(h.shape)); GEO.canopy = canopyGeo(1);
  GEO.fighter = jetGeo({ c: ['#4a2a4e', '#2c1832', '#ff7a2a', '#1c0f20'], span: 6.800, sweep: -1.500, tail: 'V', w: 1.1, tipY: -.5 });
  GEO.ace = jetGeo({ c: ['#23232b', '#131318', '#e8232a', '#f4f4f4'], span: 7.200, sweep: 5.200, tail: 'II', w: 1.15, tipY: .3 });
  { const b = new Build(); b.loft([[-5, .05, .05], [-3.4, .8, .7], [1.5, 1.1, .9], [4, .5, .5]], ['#ff5a3a', '#2a1626', '#3a2034'], 0, 14); for (const s of [-1, 1]) { b.at(GEO.box, '#4a2438', s * 2.6, 0, 1.4, 0, s * .35, 0, 4, .16, 1.7); b.at(GEO.box, '#ff5a3a', s * 4.5, .5, 2.2, 0, 0, 0, .16, 1.3, 1.3); } GEO.drone = b.geo(); }
  GEO.king = jetGeo({ c: ['#15111d', '#07060b', '#a63cff', '#ffcf5a'], span: 8.6, sweep: 5.6, tail: 'II', w: 1.25, tipY: .5, canard: true });
  foeArt(); dragArt(); GEO.gold = jetGeo({ c: ['#ffc53a', '#b06f10', '#fff3c4', '#e2342a'], span: 7, sweep: 6, tail: 'II', w: 1.1, tipY: .3, canard: true });
  // Cặp song sinh: Quạ Trắng và Quạ Xám, cùng dáng với Quạ Chúa nhưng dễ phân biệt từ xa
  GEO.twinA = jetGeo({ c: ['#eef0fb', '#a9b0cc', '#3f7bff', '#ff5a7a'], span: 8.6, sweep: 5.6, tail: 'II', w: 1.25, tipY: .5, canard: true });
  GEO.twinB = jetGeo({ c: ['#6d7488', '#3a3f50', '#ff8a3c', '#ffe08a'], span: 8.6, sweep: 5.6, tail: 'II', w: 1.25, tipY: .5, canard: true });
  GEO.seu = jetGeo({ c: ['#e9e4d6', '#8c8577', '#c8402a', '#2f6f86'], span: 7.4, sweep: 1.2, tail: 'II', w: 1.05, tipY: .1 });
  GEO.ring = new THREE.TorusGeometry(44, 2.2, 10, 56); MAT.ring = new THREE.MeshBasicMaterial({ color: '#ffc870', transparent: true, depthWrite: false });
  { const b = new Build(); b.loft([[-46, .4, .4], [-41, 6, 6], [-28, 11.5, 11.5], [-6, 14, 14], [18, 12.5, 12.5], [36, 7, 7], [47, 1.5, 1.5]], ['#f3e6cf', '#d9553a', '#f3e6cf', '#d9553a', '#f3e6cf', '#d9553a', '#f3e6cf'], 0, 26); b.at(GEO.box, '#5b3422', 0, -16.5, -2, 0, 0, 0, 5, 4.5, 22); b.at(GEO.box, '#ffd98a', 0, -16, -2, 0, 0, 0, 5.3, 1.3, 19); for (const x of [-1, 1]) { b.at(GEO.box, '#c8402a', x * 9, 0, 38, 0, 0, 0, 13, .7, 12); b.at(GEO.cyl, '#3c2418', x * 6, -14, 6, 0, 0, 0, 1.6, 1.6, 5); } b.at(GEO.box, '#c8402a', 0, 9, 38, 0, 0, 0, .7, 13, 12); b.at(GEO.box, '#c8402a', 0, -8, 38, 0, 0, 0, .7, 10, 12); GEO.balloon = b.geo(); }
  GEO.bomber = bomberGeo(); GEO.ship = shipGeo(); GEO.fort = fortGeo(); GEO.isle = isleGeo();
  GEO.missile = new Build().loft([[-1.700, .01, .01], [-1.300, .13, .13], [-.8, .17, .17], [1.300, .17, .17], [1.350, .1, .1]], ['#e8432e', '#e8432e', '#f2f2f2', '#444'], 0, 10).wing([.1, 0, .6], [.55, 0, 1.1], [.55, 0, 1.350], [.1, 0, 1.350], .05, .03, [[0, 1, '#d8d8d8']]).wing([0, .1, .6], [0, .55, 1.1], [0, .55, 1.350], [0, .1, 1.350], .05, .03, [[0, 1, '#d8d8d8']], false).geo();
}
const canopyGeo = k => new Build().loft([[-4.400, .05, .05, .55], [-3.700, .42, .5, .62], [-2.700, .56, .84, .66], [-1.500, .56, .88, .68], [-.2, .42, .62, .66], [.9, .1, .1, .6]].map(s => s.map((v, i) => i < 4 ? v * k : v)), '#ffffff', 0, 18).geo();
function jetGeo({ c: [main, dark, acc, acc2], span, sweep, tail, w, tipY, r0 = -2, r1 = 3.9, tip = 1, canard, nostab }) {
  const b = new Build();
  b.loft([[-8.200, .03, .03, -.05], [-7.200, .3, .27, -.03], [-5.600, .58, .52, .02], [-3.600, .8 * w, .74, .08], [-1, 1.050 * w, .8, .05, 2.500], [2, 1.250 * w, .78, .02, 3], [5, 1.200 * w, .68, .04, 3], [6.600, .95 * w, .5, .06, 3]], [acc, main, main, main, main, main, dark]);
  b.loft([[-2.600, .5, .58, -.28, 5], [-1, .58, .66, -.24, 5], [3, .6, .62, -.12, 4], [6.200, .58, .56, 0, 2], [7.200, .5, .5, 0, 2]], [dark, main, main, dark], 1.050 * w, 18, true);
  b.at(GEO.box, '#120b14', 1.050 * w, -.28, -2.620, 0, 0, 0, .84, .96, .1); b.at(GEO.box, '#120b14', -1.050 * w, -.28, -2.620, 0, 0, 0, .84, .96, .1);
  b.wing([.6, .12, -5], [1.500 * w, .1, -1.800], [1.500 * w, .1, 1], [.6, .12, 1], .12, .1, [[0, 1, main]]);
  const s = span; if (canard) b.wing([.8, .25, -5], [3.300, .45, -3.500], [3.300, .45, -2.700], [.8, .25, -3.100], .16, .05, [[0, .65, main], [.65, 1, acc]]);
  b.wing([1.200, .05, r0], [s, tipY, sweep - .8], [s, tipY, sweep - .8 + 1.900 * tip], [1.200, .05, r1], .34, .08, [[0, .62, main], [.62, .7, acc2], [.7, 1, acc]]);
  b.loft([[sweep - 2.200, .02, .02, tipY], [sweep - 1.400, .13, .13, tipY], [sweep + 1.600, .13, .13, tipY], [sweep + 1.900, .06, .06, tipY]], acc2, s, 8, true);
  if (!nostab) b.wing([1.100, .0, 4.600], [3.600, -.1, 6.700], [3.600, -.1, 7.900], [1.100, 0, 7.300], .2, .06, [[0, .7, main], [.7, 1, acc]]);
  if (tail == 'V') b.wing([1, .4, 3.300], [2.900, 2.400, 6], [2.900, 2.400, 7.300], [1, .4, 6.600], .22, .06, [[0, .66, dark], [.66, 1, acc]]);
  else if (tail == 'I') b.wing([0, .5, 1.800], [0, 3.700, 6.200], [0, 3.700, 7.500], [0, .5, 6.500], .26, .08, [[0, .6, main], [.6, .72, acc2], [.72, 1, acc]], false);
  else for (const x of [-1, 1]) { const q = new Build().wing([0, .4, 2.600], [0, 3.100, 5.600], [0, 3.100, 7.100], [0, .4, 6.300], .24, .07, [[0, .58, main], [.58, .7, acc2], [.7, 1, acc]], false).geo(); const o = q.attributes.color.array; const m = new THREE.Matrix4().compose(v3(x * 1.250 * w, 0, 0), new Q4().setFromEuler(new THREE.Euler(0, 0, -x * .2)), v3(1, 1, 1)); q.applyMatrix4(m); b.p.push(...q.attributes.position.array); b.n.push(...q.attributes.normal.array); b.c.push(...o); }
  b.loft([[-.8, .14, .14, 1.02], [1, .22, .2, .86], [4, .16, .14, .72], [5.500, .04, .04, .66]], dark, 0, 8);
  for (const x of [s * .45, s * .7]) { b.loft([[-1.200 + sweep * .4, .02, .02, -.42], [-.6 + sweep * .4, .14, .14, -.42], [1.900 + sweep * .4, .14, .14, -.42], [2 + sweep * .4, .05, .05, -.42]], ['#e8432e', '#f0f0f0', '#555'], x, 8, true); for (const k of [-1, 1]) b.at(GEO.box, dark, k * x, -.2, .4 + sweep * .4, 0, 0, 0, .1, .34, 1.200); }
  return b.geo();
}
function bomberGeo() {
  const b = new Build(), A = '#4a2a4e', D = '#2a1730', X = '#ff7a2a', Y = '#ffc46b';
  b.loft([[-15, .1, .1, 0], [-13, 1.300, 1.1, .1], [-9, 2.200, 1.900, .2], [0, 2.500, 2.200, .2, 2.600], [8, 2, 1.700, .5], [15, .7, .7, 1.200], [16, .1, .1, 1.300]], [X, A, A, A, A, D]);
  b.wing([1.500, .6, -7], [24, 2, 5], [24, 2, 8], [1.500, .6, 4], 1.300, .3, [[0, .3, A], [.3, .7, A], [.7, .75, Y], [.75, 1, X]]); b.wing([.6, 1.200, 11], [9, 1.700, 15], [9, 1.700, 17], [.6, 1.200, 15.500], .5, .15, [[0, .7, A], [.7, 1, X]]); b.wing([0, 1.800, 8], [0, 8, 14.500], [0, 8, 17.500], [0, 1.800, 15.500], .7, .2, [[0, .66, A], [.66, .74, Y], [.74, 1, X]], false);
  for (const x of [7, 13]) b.loft([[-6 + x * .5, .7, .7, -.6], [-5 + x * .5, 1.1, 1.1, -.6], [-1 + x * .5, 1.050, 1.050, -.6], [2 + x * .5, .6, .6, -.5]], [D, A, D], x, 16, true);
  b.at(GEO.sph, D, 0, 2.400, 3, 0, 0, 0, 1.100); b.at(GEO.cyl, '#111', .3, 2.800, 4.600, 0, 0, 0, .14, .14, 2.600); b.at(GEO.cyl, '#111', -.3, 2.800, 4.600, 0, 0, 0, .14, .14, 2.600); b.at(GEO.sph, D, 0, -2, -4, 0, 0, 0, 1.100); return b.geo();
}
function shipGeo() {
  const b = new Build(), A = '#6b6478', D = '#3a3346', X = '#d8432a';
  b.loft([[-70, .1, 1.500, 9.500, 2], [-62, 1.700, 4.500, 6.200, 2], [-48, 4.600, 6, 3.800, 2.500], [-25, 7.500, 6.500, 2.500, 4], [30, 8, 6.500, 2.200, 5], [56, 6.500, 6, 2.300, 5], [58, 5, 5, 2.600, 5]], [A, A, A, A, A, D], 0, 20); b.loft([[-60, .3, 1, 0], [-25, 7.700, 1, 0, 4], [56, 6.800, 1, 0, 5]], X, 0, 16);
  const B = (x, y, z, w, h, l, c = A) => b.at(GEO.box, c, x, y, z, 0, 0, 0, w, h, l); B(0, 11, -4, 11, 6, 26); B(0, 16, -9, 9, 5, 12, '#7d768a'); B(0, 20, -9, 6, 4, 7); B(0, 17, -15.200, 8, 1.400, .4, '#ffcf7a'); B(0, 11, 26, 9, 5, 16); B(0, 27, -7, .8, 14, .8, D); B(0, 28, -7, 7, .5, .5, D); B(0, 24, -7, 3.500, 2.400, .6, D);
  b.at(GEO.cyl, D, 0, 18, 6, Math.PI / 2 - .15, 0, 0, 2.500, 2.500, 8); b.at(GEO.cyl, X, 0, 21, 6.400, Math.PI / 2 - .15, 0, 0, 2.600, 2.600, 1.500);
  for (const [z, y, s] of [[-34, 10.500, -1], [-24, 12.500, -1], [42, 10.500, 1]]) { b.at(GEO.sph, D, 0, y, z, 0, 0, 0, 3.600, 2.400, 4.200); for (const x of [-1, 1]) b.at(GEO.cyl, '#2a2433', x, y + .8, z + s * 7, s * .1, 0, 0, .35, .35, 9); } return b.geo();
}
function fortGeo() {
  const b = new Build(), A = '#5a3a55', D = '#2b1a2f', X = '#ff6a2a', Y = '#ffc46b', G = '#7a5670';
  b.loft([[-150, 1, 1, 0], [-140, 8, 6, 0], [-110, 17, 12, 0, 2.500], [-50, 25, 17, 0, 3], [40, 27, 18, 0, 3.500], [105, 20, 14, 2, 3], [135, 9, 7, 4], [142, 2, 2, 5]], [X, X, A, A, A, A, D], 0, 32);
  b.wing([20, 0, -70], [150, 14, 40], [150, 14, 66], [20, 0, 60], 12, 3, [[0, .3, A], [.3, .34, Y], [.34, .8, A], [.8, 1, X]]); b.wing([12, 6, 90], [58, 14, 128], [58, 14, 144], [12, 6, 128], 5, 1.500, [[0, .7, A], [.7, 1, X]]);
  for (const x of [-1, 1]) { const q = new Build().wing([0, 10, 60], [0, 58, 118], [0, 58, 140], [0, 10, 122], 5, 1.500, [[0, .64, A], [.64, .7, Y], [.7, 1, X]], false).geo(); q.translate(x * 16, 0, 0); b.p.push(...q.attributes.position.array); b.n.push(...q.attributes.normal.array); b.c.push(...q.attributes.color.array); }
  for (const x of [55, 95]) { b.loft([[-40 + x * .5, 7, 7, -5], [-36 + x * .5, 10, 10, -5], [0 + x * .5, 10, 10, -5], [22 + x * .5, 6, 6, -4]], [D, G, D], x, 20, true); }
  const B = (x, y, z, w, h, l, c = G) => b.at(GEO.box, c, x, y, z, 0, 0, 0, w, h, l); B(0, 22, 0, 22, 12, 60); B(0, 31, -8, 15, 9, 28, A); B(0, 32, -22.300, 13, 2.500, .8, '#ffd98a'); B(0, 38, -4, 9, 6, 14); B(0, 48, -2, 1.200, 18, 1.200, D);
  for (let z = -90; z < 90; z += 9) for (const s of [-1, 1]) B(s * (z < -40 ? 21 + (z + 90) * .07 : 26.400), 2, z, 1.600, 1.600, 4, '#ffb45a'); for (let i = 0; i < 10; i++) B(0, -17.500, -60 + i * 14, 14, 1.500, 7, i % 2 ? D : G); return b.geo();
}

/* Các chiến cơ để chọn. gun: nhịp bắn, sát thương mỗi viên, số nòng; stat: thang 10 cho màn chọn; sp: tuyệt chiêu */
const HEROES = [
  { name: 'Én Bạc', info: 'Cân bằng, dễ lái, hợp người mới', spd: 1, turn: 1, hp: 100, dmg: 1, mis: 4, gun: { cd: .07, dmg: 5, n: 1 }, stat: [6, 7, 6, 6], arms: 'Pháo nhanh, 4 tên lửa', sp: { k: 'swarm', n: 'Bão tên lửa', d: 'Phóng 12 tên lửa tự tìm địch cùng lúc' }, shape: { c: ['#eef1f4', '#8b97a6', '#e2342a', '#ffc93c'], span: 6.300, sweep: 4.200, tail: 'II', w: 1, tipY: -.1 } },
  { name: 'Cắt Lửa', info: 'Nhanh nhất, lượn gắt, vỏ mỏng', spd: 1.2, turn: 1.2, hp: 82, dmg: 1, mis: 4, gun: { cd: .052, dmg: 5, n: 1 }, stat: [10, 9, 4, 6], arms: 'Pháo siêu tốc, 4 tên lửa', sp: { k: 'dash', n: 'Lướt siêu thanh', d: 'Lao đi bất tử 4 giây, sóng xung kích đánh mọi thứ gần đường bay' }, shape: { c: ['#d63324', '#7d1712', '#ffd25e', '#ffffff'], span: 5.600, sweep: 5.800, tail: 'I', w: .92, tipY: .15, canard: 1, nostab: 1, r0: -3.400, r1: 5.600, tip: .8 } },
  { name: 'Đại Bàng', info: 'Giáp dày, đạn nặng, xoay chậm', spd: .92, turn: .84, hp: 140, dmg: 1.2, mis: 6, gun: { cd: .12, dmg: 9.4, n: 1 }, stat: [4, 4, 10, 9], arms: 'Đại bác hạng nặng, 6 tên lửa', sp: { k: 'shock', n: 'Sóng chấn động', d: 'Nổ một vòng 1,5 km quanh mình, phá luôn tên lửa địch' }, shape: { c: ['#f3c04a', '#8f6a1c', '#127a80', '#ffffff'], span: 7.900, sweep: 1.600, tail: 'II', w: 1.16, tipY: .2, tip: 1.400 } },
  { name: 'Bói Cá', info: 'Bắn chuẩn, diệt mục tiêu lớn rất nhanh', spd: 1.04, turn: 1.04, hp: 96, dmg: 1.1, mis: 4, gun: { cd: .1, dmg: 5, n: 2 }, stat: [7, 7, 5, 8], arms: 'Pháo đôi, 4 tên lửa', sp: { k: 'beam', n: 'Tia sáng xuyên mây', d: 'Tia laser 3 giây, xuyên qua mọi mục tiêu trước mũi' }, shape: { c: ['#1593a5', '#0b4a63', '#ff8a2b', '#f6fbff'], span: 6.900, sweep: -1.700, tail: 'II', w: .98, tipY: .1, canard: 1, r0: .2, r1: 5, tip: .9 } },
  { name: 'Cú Đêm', info: 'Tàng hình, đánh lén từ phía sau', spd: 1.02, turn: 1.08, hp: 80, dmg: 1.15, mis: 4, gun: { cd: .085, dmg: 5.6, n: 1 }, stat: [7, 8, 4, 7], arms: 'Pháo giảm thanh, 4 tên lửa mạnh', sp: { k: 'cloak', n: 'Tàng hình', d: 'Địch mất dấu 7 giây, đòn của bạn gây gấp đôi sát thương' }, shape: { c: ['#39415f', '#1c2138', '#8f7bff', '#dfe6ff'], span: 7.800, sweep: 6.200, tail: 'V', w: 1.050, tipY: -.15, nostab: 1, r0: -4.200, r1: 6.200, tip: .7 } },
  { name: 'Phượng Hoàng', info: 'Đạn tỏa ba hướng, trụ rất lâu', spd: .98, turn: .98, hp: 125, dmg: .95, mis: 3, gun: { cd: .125, dmg: 4, n: 3 }, stat: [6, 6, 8, 7], arms: 'Pháo ba nòng, 3 tên lửa', sp: { k: 'phoenix', n: 'Lửa phượng', d: 'Hồi 60 vỏ và tung 10 quả cầu lửa đuổi địch' }, shape: { c: ['#f06a24', '#a2230f', '#ffd75a', '#fff3cf'], span: 7.200, sweep: 5, tail: 'II', w: 1.020, tipY: .7, canard: 1, r0: -2.800, r1: 4.200, tip: .7 } },
  { name: 'Hải Âu', info: 'Quà của Cá Chình, nhanh nhẹn và cân mọi trận', spd: 1.08, turn: 1.08, hp: 108, dmg: 1.1, mis: 5, gun: { cd: .1, dmg: 4.9, n: 2 }, stat: [8, 8, 7, 8], arms: 'Pháo đôi, 5 tên lửa', sp: { k: 'dragon', n: 'Gọi Cá Chình', d: 'Rồng ngọc trồi lên, săn địch cùng bạn 9 giây' }, shape: { c: ['#2f9c8f', '#123c47', '#ffcf5a', '#e2fff6'], span: 7.6, sweep: 3.2, tail: 'V', w: 1, tipY: .9, canard: 1, r0: -3.4, r1: 4.6, tip: .6 } },
  { name: 'Chèo Bẻo', info: 'Chim nhỏ chuyên đuổi quạ, bắn như mưa rào', spd: 1.12, turn: 1.15, hp: 90, dmg: 1, mis: 4, gun: { cd: .046, dmg: 2.5, n: 2 }, stat: [9, 9, 5, 8], arms: 'Pháo đôi quay nhanh, 4 tên lửa', sp: { k: 'bolt', n: 'Sét giăng', d: 'Tia sét nhảy qua 8 chiếc địch, chiếc trúng sét mất lái vài giây' }, shape: { c: ['#1d2436', '#0c0f1a', '#39b6ff', '#eaf6ff'], span: 5.9, sweep: 4.9, tail: 'V', w: .94, tipY: -.35, canard: 1, nostab: 1, r0: -3, r1: 5.4, tip: .55 } }
];
function jetMesh(geo, player) {
  const g = new THREE.Group(), b = new THREE.Mesh(geo, player ? MAT.body : MAT.dull), c = new THREE.Mesh(GEO.canopy, MAT.glass); g.add(b, c); g.flames = [];
  for (const x of [-1, 1]) { const n = new THREE.Mesh(GEO.sph, player ? MAT.cold : MAT.hot); n.scale.set(.4, .4, .12); n.position.set(x * 1.050, 0, 7.150); const f = new THREE.Mesh(GEO.flame, player ? MAT.flame : MAT.flameE); f.position.set(x * 1.050, 0, 7.100); f.scale.set(.46, .46, 5); f.renderOrder = 8; g.add(n, f); g.flames.push(f); }
  if (player) b.castShadow = b.receiveShadow = c.castShadow = true; return g;
}
