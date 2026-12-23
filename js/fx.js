'use strict';
// Khói, lửa, nổ, tia đạn, vệt hơi nước. Mọi hạt nằm trong một lần vẽ duy nhất.
const FX = { cap: 6000, n: 0, st: 22, scale: 1 };
const SMOKE = 0, FIRE = 1, GLOW = 2, RING = 3;
function makeFx(scene) {
  const N = FX.cap; FX.P = new Float32Array(N * FX.st); FX.key = new Float32Array(N); FX.ord = new Int32Array(N); FX.bin = new Int32Array(N);
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  FX.at = ['iA', 'iB', 'iC'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(N * 4), 4); a.usage = THREE.DynamicDrawUsage; g.setAttribute(k, a); return a; });
  FX.mesh = new THREE.Mesh(g, shader({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `${SKY} attribute vec4 iA,iB,iC; varying vec2 u,at; varying vec3 c,o; varying vec4 k,hz; void main(){ float r=iB.x,a=cos(r),s=sin(r); vec2 q=mat2(a,s,-s,a)*position.xy; vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),T=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 u=position.xy*.5+.5; at=vec2(mod(floor(iB.w*4.),2.),floor(iB.w*2.))*.5; o=R*q.x+T*q.y; vec3 w=iA.xyz+o*iA.w; hz=iB.z<1.5?hazeV(w-cameraPosition):vec4(0.); c=iC.xyz; k=vec4(iB.y,iB.z,iC.w*smoothstep(1.5,9.,length(iA.xyz-cameraPosition)-iA.w*.15)*(iB.z>2.5?1.:mix(iB.z>.5?.03:.2,1.,smoothstep(.8,4.6,length(iA.xyz-cameraPosition)/max(iA.w,.01)))),0.); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `varying vec2 u,at; varying vec3 c,o; varying vec4 k,hz; uniform sampler2D uPuff; uniform vec3 uSun,uTint; uniform float uDay;
void main(){ float life=k.x,kind=k.y,al=k.z; vec3 col; float a,ad=0.; float r=length(u-.5)*2.;
 if(kind<1.5){ vec4 t=texture2D(uPuff,at+u*.496+.002); float e=life*(kind<.5?.4:.72); a=smoothstep(e,e+.42,t.a)*al*(kind<.5?1.-smoothstep(.45,1.,life):1.); vec3 n=normalize(o+vec3(0.,(t.r-.5)*1.2,0.)); float l=clamp(dot(n,uSun)*.5+.5,0.,1.); vec3 amb=mix(vec3(.34,.25,.42),vec3(.5,.55,.7),uDay),sun=vec3(1.35,.78,.5);
  col=c*(amb+sun*l*l)*(.3+.7*uTint)*(.55+t.r*.9);
  if(kind>.5){ float h=pow(max(1.-life,0.),1.5)*(t.a*.75+t.r*.65)*1.45; vec3 f=mix(vec3(.9,.09,.012),vec3(3.6,.95,.10),smoothstep(.12,.45,h)); f=mix(f,vec3(8.,4.6,1.5),smoothstep(.42,.95,h)); float m=smoothstep(.07,.26,h); col=mix(col,f,m); ad=m*.55; } }
 else if(kind<2.5){ a=pow(max(1.-r,0.),2.4)*al; col=c; ad=1.; }
 else { float w=.10+.12*life; a=smoothstep(w,0.,abs(r-.86))*al*(1.-life); col=c; ad=.85; }
 if(a<.003) discard; if(kind<1.5) col=mix(col,hz.rgb,hz.a); gl_FragColor=vec4(col*a,a*(1.-ad)); }` }));
  FX.mesh.frustumCulled = false; FX.mesh.renderOrder = 7; scene.add(FX.mesh);
  // Tia: đạn, tia lửa
  const L = FX.SL = 1600, h = new THREE.InstancedBufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); h.setIndex([0, 1, 2, 0, 2, 3]);
  FX.sl = ['iA', 'iB', 'iC'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(L * 4), 4); a.usage = THREE.DynamicDrawUsage; h.setAttribute(k, a); return a; }); FX.sn = 0;
  FX.lines = new THREE.Mesh(h, shader({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 iA,iB,iC; varying vec2 u; varying vec3 c; void main(){ vec3 p=mix(iA.xyz,iB.xyz,position.y); vec3 e=cameraPosition-p; float w=max(iA.w,length(e)*.0011); p+=normalize(cross(iB.xyz-iA.xyz,e)+1e-5)*position.x*w; u=position.xy; c=iC.xyz*iC.w; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
    fragmentShader: 'varying vec2 u; varying vec3 c; void main(){ float k=(1.-u.x*u.x)*pow(u.y,1.4); gl_FragColor=vec4(c*k,1.); }' }));
  FX.lines.frustumCulled = false; FX.lines.renderOrder = 9; scene.add(FX.lines);
  FX.sparks = []; FX.debris = []; FX.dm = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), M({ color: '#4a3340', metalness: .5, roughness: .5 }), 90); FX.dm.count = 0; FX.dm.frustumCulled = false; scene.add(FX.dm);
  FX.light = new THREE.PointLight('#ff9a4a', 0, 900, 1.400); scene.add(FX.light);
}
// x,y,z, vx,vy,vz, tuổi thọ, cỡ đầu, cỡ cuối, loại, r,g,b, alpha, cản, nâng
function puff(x, y, z, vx, vy, vz, ttl, s0, s1, kind, r, g, b, a, drag = 1, lift = 0) {
  if (FX.n >= FX.cap) return; const P = FX.P, k = FX.n++ * FX.st;
  P[k] = x; P[k + 1] = y; P[k + 2] = z; P[k + 3] = vx; P[k + 4] = vy; P[k + 5] = vz; P[k + 6] = 0; P[k + 7] = ttl; P[k + 8] = s0; P[k + 9] = s1; P[k + 10] = kind; P[k + 11] = r; P[k + 12] = g; P[k + 13] = b; P[k + 14] = a; P[k + 15] = drag; P[k + 16] = lift; P[k + 17] = rnd(6.28); P[k + 18] = rnd(-.7, .7); P[k + 19] = Math.random();
}
function streak(a, b, w, r, g, bl, k = 1) { if (FX.sn >= FX.SL) return; const i = FX.sn++ * 4, [A, B, C] = FX.sl; A.array.set([a.x, a.y, a.z, w], i); B.array.set([b.x, b.y, b.z, 0], i); C.array.set([r, g, bl, k], i); }
const rdir = () => { const z = rnd(-1, 1), a = rnd(6.2832), r = Math.sqrt(1 - z * z); return [Math.cos(a) * r, z, Math.sin(a) * r]; };
function spark(p, v, n, s = 60, ttl = .7) { for (let i = 0; i < n && FX.sparks.length < 700; i++) { const d = rdir(), k = s * rnd(.3, 1); FX.sparks.push({ p: p.clone(), v: v3(v.x * .5 + d[0] * k, v.y * .5 + d[1] * k, v.z * .5 + d[2] * k), t: 0, l: ttl * rnd(.5, 1.2) }); } }
function explode(p, v, s = 1, o = {}) { // s: cỡ, 1 = tiêm kích
  const q = FX.scale, { x, y, z } = p, S = 9 * s, vx = v.x * .35, vy = v.y * .35, vz = v.z * .35;
  puff(x, y, z, vx, vy, vz, .22, S * 7, S * 9, GLOW, 9, 5, 2, 1); puff(x, y, z, vx, vy, vz, .7, S * 5, S * 6.500, GLOW, 3, 1.1, .3, .7); puff(x, y, z, vx, vy, vz, .75, S * 1.500, S * 8, RING, 2.4, 1.4, .8, .7);
  const n = (16 + 6 * s) * q; for (let i = 0; i < n; i++) { const d = rdir(), k = rnd(.2, 1) * S * 3.400; puff(x + d[0] * S * .3, y + d[1] * S * .3, z + d[2] * S * .3, vx + d[0] * k, vy + d[1] * k, vz + d[2] * k, rnd(.9, 2) * (.8 + s * .25), S * rnd(.5, .8), S * rnd(1.300, 2.100), FIRE, .13, .10, .12, 1, 2.300, 4); }
  for (let i = 0; i < n * .8; i++) { const d = rdir(), k = rnd(.3, 1) * S * 2.500; puff(x + d[0] * S * .6, y + d[1] * S * .6, z + d[2] * S * .6, vx + d[0] * k, vy + d[1] * k, vz + d[2] * k, rnd(2.200, 4.500) * (.8 + s * .2), S * .7, S * rnd(2, 3.200), SMOKE, .20, .17, .20, .72, 1.700, 3.500); }
  spark(p, v, 26 * q * Math.min(s, 2.500), 75 * Math.sqrt(s), 1); FX.light.position.copy(p); FX.lp = Math.max(FX.lp || 0, 900 * s);
  for (let i = 0; i < Math.min(9, 5 * s) && FX.debris.length < 90 && !o.clean; i++) { const d = rdir(), k = rnd(25, 80); FX.debris.push({ p: p.clone(), v: v3(v.x * .5 + d[0] * k, v.y * .3 + d[1] * k + 15, v.z * .5 + d[2] * k), t: 0, l: rnd(1.500, 3.500), s: rnd(.4, 1.400) * Math.sqrt(s), a: rdir(), r: 0, e: 0, hot: i < 5 }); }
}
function splash(x, z, s = 1) { for (let i = 0; i < 26 * s; i++) { const a = rnd(6.28), k = rnd(12) * s; puff(x + Math.cos(a) * k * .4, 2, z + Math.sin(a) * k * .4, Math.cos(a) * k, rnd(18, 62) * Math.sqrt(s), Math.sin(a) * k, rnd(1, 2.200), 3 * s, rnd(7, 14) * s, SMOKE, .95, .98, 1, .8, .9, -26); } puff(x, 2, z, 0, 0, 0, 1.600, 6 * s, 46 * s, RING, .8, .7, .65, .6); }
function updateFx(dt, cam) {
  const P = FX.P, st = FX.st, c = cam.position; let n = FX.n;
  for (let i = 0; i < n; i++) {
    const k = i * st; P[k + 6] += dt / P[k + 7];
    if (P[k + 6] >= 1) { n--; if (i < n) P.copyWithin(k, n * st, n * st + st); i--; continue; }
    const d = Math.exp(-P[k + 15] * dt); P[k + 3] *= d; P[k + 4] = P[k + 4] * d + P[k + 16] * dt; P[k + 5] *= d; P[k] += P[k + 3] * dt; P[k + 1] += P[k + 4] * dt; P[k + 2] += P[k + 5] * dt; P[k + 17] += P[k + 18] * dt;
    FX.key[i] = Math.hypot(P[k] - c.x, P[k + 1] - c.y, P[k + 2] - c.z);
  }
  FX.n = n; depthOrder(n, FX.key, FX.ord, FX.bin); const [A, B, C] = FX.at.map(a => a.array);
  for (let i = 0; i < n; i++) { const k = FX.ord[i] * st, q = i * 4, t = P[k + 6], f = P[k + 10]; A[q] = P[k]; A[q + 1] = P[k + 1]; A[q + 2] = P[k + 2]; A[q + 3] = lerp(P[k + 8], P[k + 9], 1 - (1 - t) * (1 - t)); B[q] = P[k + 17]; B[q + 1] = t; B[q + 2] = f; B[q + 3] = P[k + 19]; C[q] = P[k + 11]; C[q + 1] = P[k + 12]; C[q + 2] = P[k + 13]; const z = A[q + 3] / Math.max(1, FX.key[FX.ord[i]]); C[q + 3] = P[k + 14] * (f == GLOW ? 1 - t : 1) * (f >= GLOW ? 1 / (1 + 3 * z * z) : f == FIRE && z > .35 ? Math.max(.4, 1.35 - z) : 1); } // nổ sát mặt thì dịu đi, khỏi trắng màn hình
  FX.at.forEach(a => a.needsUpdate = true); FX.mesh.geometry.instanceCount = n;
  const T = v3(); FX.sparks = FX.sparks.filter(s => { s.t += dt; if (s.t > s.l) return false; s.v.multiplyScalar(Math.exp(-1.300 * dt)); s.v.y -= 22 * dt; s.p.addScaledVector(s.v, dt); streak(T.copy(s.p).addScaledVector(s.v, -.05), s.p, .16, 6, 2.600, .7, 1 - s.t / s.l); return true; });
  const o = new THREE.Object3D(); let m = 0; FX.debris = FX.debris.filter(d => { d.t += dt; if (d.t > d.l || d.p.y < 0) { if (d.p.y < 0 && d.s > .7) splash(d.p.x, d.p.z, .25); return false; } d.v.multiplyScalar(Math.exp(-.35 * dt)); d.v.y -= 30 * dt; d.p.addScaledVector(d.v, dt); d.r += dt * 9; if (d.hot && (d.e += dt) > .035 / FX.scale) { d.e = 0; const f = 1 - d.t / d.l; puff(d.p.x, d.p.y, d.p.z, d.v.x * .2, d.v.y * .2, d.v.z * .2, .5 + f, d.s * 1.200, d.s * 3.600, FIRE, .16, .13, .15, .8 * f + .1, 1, 3); } o.position.copy(d.p); o.rotation.set(d.a[0] * d.r, d.a[1] * d.r, d.a[2] * d.r); o.scale.setScalar(d.s); o.updateMatrix(); FX.dm.setMatrixAt(m++, o.matrix); return true; });
  FX.dm.count = m; FX.dm.instanceMatrix.needsUpdate = true; FX.lp = (FX.lp || 0) * Math.exp(-7 * dt); FX.light.intensity = FX.lp * 4;
}
function flushStreaks() { FX.sl.forEach(a => a.needsUpdate = true); FX.lines.geometry.instanceCount = FX.sn; FX.sn = 0; }

/* Dải hơi nước đầu cánh */
let ribMat, ribOwn;
class Ribbon {
  constructor(scene, n = 60, w = .3, step = 6, own = false) {
    this.n = n; this.w = w; this.step = step; this.P = []; this.g = new THREE.BufferGeometry(); this.a = new THREE.BufferAttribute(new Float32Array(n * 6), 3); this.t = new THREE.BufferAttribute(new Float32Array(n * 6), 3); this.b = new THREE.BufferAttribute(new Float32Array(n * 6), 3); const I = []; for (let i = 0; i < n - 1; i++) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    this.g.setAttribute('position', this.a); this.g.setAttribute('tn', this.t); this.g.setAttribute('sd', this.b); this.g.setIndex(I);
    ribMat = ribMat || shader({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec3 tn,sd; varying vec3 v; void main(){ vec3 e=cameraPosition-position; vec3 p=position+normalize(cross(tn,e)+1e-5)*sd.x*max(sd.z,length(e)*.0007); v=vec3(sd.x,sd.y,length(e)); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }', fragmentShader: `varying vec3 v;${SKY} void main(){ gl_FragColor=vec4(mix(vec3(.95,.62,.52),vec3(1.05,.95,.88),uDay)*1.15,(1.-v.x*v.x)*v.y*smoothstep(4.,40.,v.z)); }` });
    // Vệt của người chơi: màu mua trong buồng chứa, w = 2 là cầu vồng chạy dọc vệt
    if (own && !ribOwn) { ribOwn = ribMat.clone(); ribOwn.uniforms = ribMat.uniforms; ribOwn.fragmentShader = `varying vec3 v; uniform vec4 uTr; uniform float uT;${SKY} void main(){ vec3 c=mix(vec3(.95,.62,.52),vec3(1.05,.95,.88),uDay)*1.15; if(uTr.w>1.5) c=.35+1.7*(.5+.5*cos(6.2832*(v.y*5.+uT*.35+vec3(0.,.33,.67)))); else if(uTr.w>.5) c=uTr.rgb; gl_FragColor=vec4(c,(1.-v.x*v.x)*(uTr.w>.5?min(1.,v.y*1.5+.12*step(.001,v.y)):v.y)*smoothstep(1.,8.,v.z)); }`; }
    this.m = new THREE.Mesh(this.g, own ? ribOwn : ribMat); this.m.frustumCulled = false; this.m.renderOrder = 6; this.sc = scene; scene.add(this.m);
  }
  push(p, k) { const P = this.P, l = P[1]; if (!l || l.p.distanceToSquared(p) > this.step ** 2) { P.unshift({ p: p.clone(), k }); if (P.length > this.n) P.pop(); } else { P[0].p.copy(p); P[0].k = k; }
    const L = P.length, A = this.a.array, T = this.t.array, B = this.b.array; for (let i = 0; i < this.n; i++) { const q = P[Math.min(i, L - 1)], a = P[Math.max(0, Math.min(i, L - 1) - 1)].p, b = P[Math.min(i + 1, L - 1)].p, f = 1 - i / (this.n - 1); for (let s = 0; s < 2; s++) { const k3 = (i * 2 + s) * 3; A[k3] = q.p.x; A[k3 + 1] = q.p.y; A[k3 + 2] = q.p.z; T[k3] = a.x - b.x; T[k3 + 1] = a.y - b.y; T[k3 + 2] = a.z - b.z; B[k3] = s * 2 - 1; B[k3 + 1] = q.k * f; B[k3 + 2] = this.w * (1 + (1 - f) * 3); } } this.a.needsUpdate = this.t.needsUpdate = this.b.needsUpdate = true; }
  clear() { this.P.length = 0; } dispose() { this.sc.remove(this.m); this.g.dispose(); }
}
