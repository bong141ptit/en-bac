'use strict';
// Bầu trời bình minh, biển, đảo đá vôi, mây và hậu kỳ (bloom, tia nắng).
const V3 = THREE.Vector3, Q4 = THREE.Quaternion, v3 = (x = 0, y = 0, z = 0) => new V3(x, y, z);
const clamp = (x, a, b) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const hash = (x, y, s) => { let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 982451653) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };

/* Nhiễu Perlin tuần hoàn, dùng cho sóng, mây, vách đá */
const gradT = new Map(); // bảng hướng tính sẵn theo (seed, chu kỳ), nhanh gấp nhiều lần tính lại từng điểm
let gT = null, gK = -1;
function perlin(x, y, per, seed) { // chạy hàng triệu lần lúc mở game nên viết thẳng, không tạo hàm con
  const S = Math.min(per, 64), key = seed * 1000 + per;
  if (key != gK) { let T = gradT.get(key); if (!T) { T = new Float32Array(S * S * 2); for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) { const q = hash(a, b, seed) * 6.2832; T[(b * S + a) * 2] = Math.cos(q); T[(b * S + a) * 2 + 1] = Math.sin(q); } gradT.set(key, T); } gT = T; gK = key; }
  const T = gT, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, i0 = (i % per + per) % per, i1 = i0 + 1 == per ? 0 : i0 + 1, j0 = ((j % per + per) % per) * S, j1 = j0 / S + 1 == per ? 0 : j0 + S;
  const s = u * u * u * (u * (u * 6 - 15) + 10), t = v * v * v * (v * (v * 6 - 15) + 10), A = (j0 + i0) * 2, B = (j0 + i1) * 2, C = (j1 + i0) * 2, D = (j1 + i1) * 2;
  const p = T[A] * u + T[A + 1] * v, q = T[B] * (u - 1) + T[B + 1] * v, r = T[C] * u + T[C + 1] * (v - 1), w = T[D] * (u - 1) + T[D + 1] * (v - 1), a = p + (q - p) * s, b = r + (w - r) * s; return a + (b - a) * t;
}
function waveTexture() { // rg: độ dốc, b: độ cao, a: nhiễu mịn
  const n = 256, h = new Float32Array(n * n), D = new Uint8Array(n * n * 4);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0, a = .6; for (let o = 0; o < 5; o++) { const p = 4 << o; s += a * (1 - 2 * Math.abs(perlin(x / n * p, y / n * p, p, 3 + o))) * .6; a *= .5; } h[y * n + x] = s; }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const g = (a, b) => h[((y + b + n) % n) * n + (x + a + n) % n], k = (y * n + x) * 4;
    D[k] = clamp(128 + (g(1, 0) - g(-1, 0)) * 620, 0, 255); D[k + 1] = clamp(128 + (g(0, 1) - g(0, -1)) * 620, 0, 255); D[k + 2] = clamp(h[y * n + x] * 230, 0, 255);
    D[k + 3] = clamp(128 + perlin(x / n * 32, y / n * 32, 32, 40) * 150 + perlin(x / n * 8, y / n * 8, 8, 41) * 150, 0, 255);
  }
  const t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
function puffTexture() { // 4 kiểu cụm mây/khói: r = khối sáng tối, a = mật độ
  const n = 256, c = n * 2, D = new Uint8Array(c * c * 4);
  for (let q = 0; q < 4; q++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let s = 0, a = .62; for (let o = 0; o < 5; o++) { const p = 3 << o; s += a * perlin(x / n * p, y / n * p, 999, 60 + q * 7 + o) * (o ? 1 : 1.300); a *= .56; }
    const u = x / n * 2 - 1, v = y / n * 2 - 1, r = Math.sqrt(u * u + v * v), al = clamp((1 - r) * 1.500 + s * 1.250 - .18, 0, 1) * clamp((1 - r) * 5, 0, 1);
    const k = ((y + (q >> 1) * n) * c + x + (q & 1) * n) * 4; D[k] = D[k + 1] = D[k + 2] = clamp(128 + s * 190, 0, 255); D[k + 3] = al * al * (3 - 2 * al) * 255;
  }
  const t = new THREE.DataTexture(D, c, c); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

/* Biến dùng chung cho mọi shader */
const U = { uSun: { value: v3(0, .1, -1).normalize() }, uDay: { value: .2 }, uT: { value: 0 }, uWave: { value: null }, uPuff: { value: null }, uDisk: { value: 1 }, uTint: { value: v3(1, 1, 1) }, uGrey: { value: 0 }, uNight: { value: 0 }, uTr: { value: new THREE.Vector4(1, 1, 1, 0) } };
const SKY = `
uniform vec3 uSun,uTint; uniform float uDay,uGrey,uNight;
// Sắc trời theo chương: uGrey rút màu về xám xanh, uTint nhuộm màu
vec3 tone(vec3 c){ return mix(c,vec3(.62,.74,1.)*dot(c,vec3(.3,.59,.11)),uGrey)*uTint; }
vec3 skyCol(vec3 d){
  float h=max(d.y,0.), s=dot(d,uSun), az=pow(.5+.5*s,2.6);
  vec3 hs=mix(vec3(1.05,.27,.13),vec3(1.08,.56,.30),uDay), ha=mix(vec3(.36,.22,.38),vec3(.50,.52,.68),uDay);
  vec3 mid=mix(vec3(.36,.20,.40),vec3(.30,.44,.74),uDay), zen=mix(vec3(.035,.045,.17),vec3(.06,.17,.48),uDay);
  vec3 c=mix(mix(ha,hs,az),mix(mid,mid+vec3(.30,.10,.0),az),smoothstep(0.,.26,h));
  c=mix(c,zen,smoothstep(.08,.75,h));
  s=max(s,0.); c+=vec3(1.,.36,.10)*pow(s,8.)*.20+vec3(1.,.58,.24)*pow(s,120.)*.7; return tone(c);
}
// Phần sương tính sẵn ở đỉnh: rgb = màu trời, a = độ dày. Dùng cho mây và khói, vốn chồng nhiều lớp
vec4 hazeV(vec3 d){ float l=length(d),f=1.-exp(-pow(l/9500.,1.5)); d/=l; d.y=abs(d.y)*.6; return vec4(skyCol(normalize(d)),f); }
vec3 haze(vec3 c,vec3 d){ float l=length(d),f=1.-exp(-pow(l/9500.,1.5)); d/=l; d.y=abs(d.y)*.6; return mix(c,skyCol(normalize(d)),f); }
`;
/* Vật liệu chuẩn có sương theo hướng mặt trời; kind: panel = đường ghép vỏ máy bay, rock = vách đá */
function M(o, kind = '') {
  const m = new THREE.MeshStandardMaterial(o);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vF,vL,vW;').replace('#include <fog_vertex>', `vF=mvPosition.xyz; vL=position; vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vW=(modelMatrix*wq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vF,vL,vW; uniform sampler2D uWave;' + SKY)
      .replace('#include <fog_fragment>', 'gl_FragColor.rgb=haze(gl_FragColor.rgb,(vec4(vF,0.)*viewMatrix).xyz);')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (kind == 'panel' ? `
{ vec3 g=abs(fract(vL/vec3(1.7,9.,1.9))-.5); vec3 w=fwidth(vL/vec3(1.7,9.,1.9))*1.1+.004; float k=max(smoothstep(.5-w.x-.006,.5,g.x),smoothstep(.5-w.z-.006,.5,g.z)); diffuseColor.rgb*=1.-.38*k*clamp(1.-length(vF)/160.,0.,1.);
 diffuseColor.rgb*=.90+.2*texture2D(uWave,vL.xz*.09).a; }` : kind == 'rock' ? `
{ float a=texture2D(uWave,vec2(vW.x+vW.z,vW.y*.32)/170.).a,b=texture2D(uWave,vW.xz/90.).a,c=texture2D(uWave,vec2(vW.x-vW.z,vW.y*.5)/46.).a; diffuseColor.rgb*=.42+.62*a+.42*c*b*1.6; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.12,.045)*(.5+b),smoothstep(.5,.66,b*.6+c*.45)*.75*smoothstep(4.,30.,vW.y)); diffuseColor.rgb*=smoothstep(-2.,9.,vW.y)*.55+.45; }` : kind == 'gorge' ? `
{ float a=texture2D(uWave,vec2(vW.x+vW.z,vW.y*.32)/170.).a,b=texture2D(uWave,vW.xz/110.).a,c=texture2D(uWave,vec2(vW.x-vW.z,vW.y*.5)/46.).a,s=vW.y+a*26.+b*10.,q=.5+.5*sin(s*.16),r=.5+.5*sin(s*.41+2.); diffuseColor.rgb*=.5+.5*a+.35*c; diffuseColor.rgb*=mix(vec3(.72,.58,.55),vec3(1.28,1.08,.86),smoothstep(.25,.75,q)); diffuseColor.rgb*=.86+.2*r; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.12,.045)*(.5+b),smoothstep(.6,.7,b*.6+c*.45)*.6*smoothstep(30.,120.,vW.y)*smoothstep(-.02,.08,vColor.r-vColor.b)); diffuseColor.rgb*=smoothstep(-2.,12.,vW.y)*.6+.4; }` : ''));
  };
  m.customProgramCacheKey = () => 'm' + kind; return m;
}
const shader = (o) => new THREE.ShaderMaterial({ ...o, uniforms: { ...U, ...(o.uniforms || {}) } });

/* Bầu trời */
function makeSky() {
  const m = new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), shader({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }',
    fragmentShader: `varying vec3 d; uniform sampler2D uWave; uniform float uT,uDisk;${SKY}
void main(){ vec3 v=normalize(d); vec3 c=skyCol(v); float s=max(dot(v,uSun),0.);
 if(v.y>0.){ vec2 p=v.xz/(v.y+.16); vec2 q=p*vec2(.055,.16)+uT*.0006; float a=texture2D(uWave,q).a*.55+texture2D(uWave,q*2.7+.3).a*.3+texture2D(uWave,p*.03).a*.45;
  float k=smoothstep(.62,.98,a)*smoothstep(.02,.22,v.y)*(1.-smoothstep(.55,1.,v.y)*.5); vec3 cc=mix(vec3(.62,.36,.52),vec3(.95,.86,.90),uDay)+vec3(1.1,.42,.16)*pow(s,3.)*.9; c=mix(c,tone(cc),k*.55);
  if(uNight>.5){ // sao trên lưới ô, dải cực quang uốn chậm
   vec2 g=v.xz/(1.+v.y)*70., i=floor(g), r=fract(sin(vec2(dot(i,vec2(127.1,311.7)),dot(i,vec2(269.5,183.3))))*43758.5); vec2 e=fract(g)-.2-r*.6;
   float st=smoothstep(.075,.0,length(e))*step(.62,fract(r.x*7.7+r.y*3.1))*(.35+.65*r.y)*(.75+.25*sin(uT*2.+r.x*40.)); c+=vec3(.85,.92,1.2)*st*1.3*smoothstep(.03,.2,v.y)*(1.-k);
   float w=texture2D(uWave,vec2(p.x*.05+uT*.0011,p.y*.02)).a, y=v.y-.07-w*.3, b=smoothstep(.0,.03,y)*exp(-max(y,0.)*7.)*smoothstep(-.35,.5,abs(v.x)*1.1+w-.45); c+=mix(vec3(.10,.75,.50),vec3(.35,.22,.75),clamp(y*4.,0.,1.))*b*(.5+.5*texture2D(uWave,vec2(p.x*.6+uT*.004,.5)).a)*.55; } }
 else c=mix(c,vec3(.02,.09,.12)+c*.25,smoothstep(0.,-.12,v.y));
 c+=uNight>.5?vec3(.8,.9,1.1)*(smoothstep(.9986,.9988,s)*(2.1+1.3*texture2D(uWave,v.xy*9.).a)+pow(s,500.)*.35)*uDisk:vec3(1.,.72,.42)*(smoothstep(.99935,.9996,s)*22.+pow(s,1500.)*2.)*uDisk*(1.-uGrey*.93); gl_FragColor=vec4(c,1.); }`
  }));
  m.frustumCulled = false; m.renderOrder = 20; return m; // vẽ sau cùng trong nhóm vật đặc để khỏi tô những chỗ bị che
}
/* Biển */
function makeSea() {
  const g = new THREE.CircleGeometry(60000, 64); g.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, shader({
    vertexShader: 'varying vec3 w; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec3 w; uniform sampler2D uWave; uniform float uT;${SKY}
void main(){ vec3 e=cameraPosition-w; float l=length(e); vec3 V=e/l; vec2 p=w.xz;
 float f0=exp(-l/260.),f1=exp(-l/1100.),f2=exp(-l/5200.);
 vec4 a=texture2D(uWave,p/61.+uT*vec2(.018,.012)),b=texture2D(uWave,p.yx/173.-uT*vec2(.009,.013)),c=texture2D(uWave,p/690.+uT*vec2(.0035,-.002)),g=texture2D(uWave,p.yx/2900.+uT*.0006);
 vec2 n=(a.xy-.5)*f0*.75+(b.xy-.5)*f1*.65+(c.xy-.5)*(.12+f2*.55)+(g.xy-.5)*.22; vec3 N=normalize(vec3(n.x,1.,n.y));
 float nv=max(dot(N,V),0.02),F=.02+.98*pow(1.-nv,5.); F*=mix(.62,1.,f1); vec3 R=reflect(-V,N); R.y=abs(R.y)+.01; R=normalize(R);
 float up=max(V.y,0.); vec3 deep=mix(vec3(.010,.045,.085),vec3(.006,.085,.125),uDay),tq=mix(vec3(.05,.15,.19),vec3(.03,.27,.28),uDay);
 vec3 body=mix(deep,tq,clamp(g.b*1.2-.28,0.,1.)*.65+c.b*b.b*.35*f2); body=tone(body)*(.72+.5*up);
 vec3 col=mix(body,skyCol(R),F); float s=max(dot(R,uSun),0.)*(1.-uGrey*.3*(1.-uNight));
 float rough=mix(260.,46.,1.-f1); col+=mix(vec3(1.4,.66,.28),vec3(.5,.62,.85),uNight)*(pow(s,rough)*mix(4.,1.1,1.-f1)+pow(s,14.)*.10);
 float sp=smoothstep(.72,.95,a.b*b.b*1.7)*f1; col+=mix(vec3(1.6,.9,.5),vec3(.7,.8,1.),uNight)*sp*pow(s,6.)*3.*f0;
 float foam=smoothstep(.60,.80,b.b*.65+a.b*.4)*smoothstep(.44,.62,c.b)*(f1*.8+f2*.2); col=mix(col,vec3(.75,.62,.60)+vec3(.3,.2,.1)*uDay,foam*.55);
 float cs=smoothstep(.45,.75,texture2D(uWave,p/7400.+.2).b); col*=1.-.22*cs;
 gl_FragColor=vec4(haze(col,-e),1.); }`
  }));
  m.frustumCulled = false; m.renderOrder = 10; return m;
}

/* Đảo đá vôi */
const isl = { list: [], cx: 1e9, cz: 1e9, meshes: [], shore: null, SIZE: 3000 };
function makeIslands(scene) {
  const mat = M({ vertexColors: true, roughness: .95, metalness: 0 }, 'rock');
  for (let v = 0; v < 4; v++) {
    const S = 44, T = 20, P = [], C = [], I = [];
    for (let j = 0; j <= T; j++) for (let i = 0; i <= S; i++) {
      const t = j / T, a = i / S * 6.2832, k = i % S, y = Math.pow(t, .85);
      const n = perlin(k / S * 5, t * 1.300 + v * 9, 5, 80 + v) * .5 + perlin(k / S * 11, t * 2.500 + v * 5, 11, 90 + v) * .32 + perlin(k / S * 22, t * 7, 22, 95 + v) * .13;
      const r = Math.pow(Math.max(0, 1 - Math.pow(y, 2.200)), .72) * (1 + n * 1.250) * (t < .06 ? .95 : 1);
      P.push(Math.cos(a) * r, y * (1 + n * .16) - .03, Math.sin(a) * r * (.72 + v * .08)); C.push(0, 0, 0);
      if (j < T && i < S) { const q = j * (S + 1) + i; I.push(q, q + S + 1, q + 1, q + 1, q + S + 1, q + S + 2); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const N = g.attributes.normal; for (let j = 0; j <= T; j++) { const a = j * (S + 1), b = a + S, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
    for (let i = 0; i < N.count; i++) { const y = N.getY(i), k = clamp((y - .22) * 3.500, 0, 1), h = hash(i, v, 5) * .12; C[i * 3] = lerp(.60 + h, .10, k); C[i * 3 + 1] = lerp(.53 + h, .26 + h, k); C[i * 3 + 2] = lerp(.47 + h, .08, k); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    const m = new THREE.InstancedMesh(g, mat, 90); m.count = 0; m.frustumCulled = false; isl.meshes.push(m); scene.add(m);
  }
  const c = new THREE.CircleGeometry(1, 40); c.rotateX(-Math.PI / 2);
  isl.shore = new THREE.InstancedMesh(c, shader({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -40,
    vertexShader: 'varying vec2 u; varying vec3 w; void main(){ u=position.xz; vec4 p=instanceMatrix*vec4(position,1.); w=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }',
    fragmentShader: `varying vec2 u; varying vec3 w; uniform sampler2D uWave; uniform float uT;${SKY} void main(){ float n=texture2D(uWave,w.xz/210.+uT*.004).a, r=length(u)+(n-.5)*.24; float a=1.-smoothstep(.58,.98,r); float f=smoothstep(.10,.0,abs(r-.66-sin(uT*.5+n*9.)*.02))*n; vec3 c=mix(vec3(.05,.34,.34),vec3(.14,.60,.54),1.-smoothstep(.5,.85,r))*(.5+.6*uDay); c=mix(c,vec3(1.,.86,.78),f*.8); gl_FragColor=vec4(haze(c,w-cameraPosition),max(a*.62,f*.7)); }` }), 320);
  isl.shore.frustumCulled = false; isl.shore.renderOrder = -4; scene.add(isl.shore);
}
function updateIslands(p) {
  if (isl.off) { isl.list = []; return; }
  const Z = isl.SIZE, cx = Math.round(p.x / Z), cz = Math.round(p.z / Z); if (cx == isl.cx && cz == isl.cz) return;
  isl.cx = cx; isl.cz = cz; isl.list = []; const n = [0, 0, 0, 0], o = new THREE.Object3D(); let sh = 0;
  const put = (x, z, r, h, v, a = x + z) => {
    if (n[v] >= 90 || sh >= 320) return;
    o.position.set(x, 0, z); o.rotation.y = a * 3; o.scale.set(r, h, r); o.updateMatrix(); n[v]++; const it = { x, z, r: r * .95, h, v, m: o.matrix.clone() }; isl.list.push(it);
    o.position.y = .8; o.scale.set(r * 1.750, 1, r * 1.600); o.updateMatrix(); sh++; it.s = o.matrix.clone();
  }, open = typeof MI != 'undefined' && MI && MI.open; if (open) owRocks((x, z, r, h, v) => put(x, z, r, h, v, r));
  for (let i = cx - 4; i <= cx + 4; i++) for (let j = cz - 4; j <= cz + 4; j++) open ? owCell(i, j, put) : islandCell(i, j, put);
}
// Các đảo trong một ô, tính ra từ toạ độ ô nên lúc nào quay lại cũng y như cũ. si, sj: ô lấy số ngẫu nhiên, khác i, j khi vịnh lặp lại
function islandCell(i, j, put, si = i, sj = j) {
  const Z = isl.SIZE, H = k => hash(si, sj, k); if (H(1) > .62) return; const k = 1 + H(2) * 5 | 0, X = (i + H(3) * .5 - .25) * Z, Y = (j + H(4) * .5 - .25) * Z;
  for (let q = 0; q < k; q++) { const a = H(10 + q) * 6.28, d = q ? 260 + H(20 + q) * 620 : 0; put(X + Math.cos(a) * d, Y + Math.sin(a) * d, 90 + H(30 + q) * 170, 130 + H(40 + q) ** 1.600 * 430, H(50 + q) * 4 | 0, a); }
}
// Chỉ vẽ những đảo nằm trước ống kính
function cullIslands(cam) {
  const d = cam.getWorldDirection(isl.dir || (isl.dir = v3())), c = cam.position, n = [0, 0, 0, 0]; let sh = 0, k = Math.cos(Math.min(1.5, Math.atan(Math.tan(cam.fov * Math.PI / 360) * Math.hypot(1, cam.aspect)) + .04));
  for (const s of isl.list) { const x = s.x - c.x, y = -c.y, z = s.z - c.z, r = s.r * 1.9 + s.h, t = x * d.x + y * d.y + z * d.z; if (t < -r || t + r * 1.6 < Math.hypot(x, y, z) * k) continue; isl.meshes[s.v].setMatrixAt(n[s.v]++, s.m); isl.shore.setMatrixAt(sh++, s.s); }
  isl.meshes.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; }); isl.shore.count = sh; isl.shore.instanceMatrix.needsUpdate = true;
}
function islandHit(p, pad = 0) { for (const s of isl.list) { if (p.y > s.h + pad) continue; const r = s.r * Math.pow(Math.max(0, 1 - Math.pow(clamp((p.y - pad) / s.h, 0, 1), 2.200)), .72) + pad; if ((p.x - s.x) ** 2 + (p.z - s.z) ** 2 < r * r) return s; } return G.free ? wonderHit(p, pad) : isl.hit ? isl.hit(p, pad) : null; }

/* Sắp xếp xa trước gần sau theo giỏ, nhanh hơn sort */
const BK = 512, bkN = new Int32Array(BK + 1);
function depthOrder(n, key, order, bin) {
  bkN.fill(0); for (let i = 0; i < n; i++) { const b = clamp((1 - Math.log(1 + key[i]) / 10) * BK | 0, 0, BK - 1); bin[i] = b; bkN[b + 1]++; }
  for (let i = 0; i < BK; i++) bkN[i + 1] += bkN[i]; for (let i = 0; i < n; i++) order[bkN[bin[i]]++] = i;
}
/* Mây: hàng nghìn cụm billboard có chiếu sáng, xếp thành 3 tầng */
const CLM = 5200, cl = { n: 0, D: new Float32Array(CLM * 8), key: new Float32Array(CLM), ord: new Int32Array(CLM), bin: new Int32Array(CLM), cx: 1e9, cz: 1e9, Z: 2300, R: 4, mesh: null, density: 0, detail: 1 };
function makeClouds(scene) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  cl.a = new THREE.InstancedBufferAttribute(new Float32Array(CLM * 4), 4); cl.b = new THREE.InstancedBufferAttribute(new Float32Array(CLM * 4), 4); cl.a.usage = cl.b.usage = THREE.DynamicDrawUsage;
  g.setAttribute('iP', cl.a); g.setAttribute('iN', cl.b);
  cl.mesh = new THREE.Mesh(g, shader({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: `${SKY} attribute vec4 iP,iN; varying vec2 u,at; varying vec3 n; varying vec4 hz; varying float fa,sf; void main(){ float r=iN.w*6.2832,c=cos(r),s=sin(r); vec2 q=mat2(c,s,-s,c)*position.xy; vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),T=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
 u=position.xy*.5+.5; at=vec2(mod(floor(iN.w*4.),2.),floor(iN.w*2.))*.5; vec3 o=R*q.x+T*q.y*.82; n=iN.xyz*1.15+o*.75; vec3 w=iP.xyz+o*iP.w; vec3 d=w-cameraPosition; hz=hazeV(d*.8); sf=pow(max(dot(normalize(d),uSun),0.),5.); float l=length(iP.xyz-cameraPosition); fa=smoothstep(iP.w*.12,iP.w*.95,l)*(1.-smoothstep(8200.,10200.,l)); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); if(fa<.004) gl_Position=vec4(2.,2.,2.,1.); }`,
    fragmentShader: `varying vec2 u,at; varying vec3 n; varying vec4 hz; varying float fa,sf; uniform sampler2D uPuff; uniform vec3 uSun,uTint; uniform float uDay,uGrey; vec3 tone(vec3 c){ return mix(c,vec3(.62,.74,1.)*dot(c,vec3(.3,.59,.11)),uGrey)*uTint; }
void main(){ vec4 t=texture2D(uPuff,at+u*.496+.002); float a=t.a*fa*.86; if(a<.004) discard; vec3 N=normalize(n+vec3(0.,(t.r-.5)*1.3,0.));
 float l=clamp(dot(N,normalize(uSun+vec3(0.,.35,0.)))*.5+.5,0.,1.); l=l*l*(3.-2.*l)*.9+(t.r-.5)*.85+.02;
 vec3 sh=mix(vec3(.20,.14,.30),vec3(.30,.31,.50),uDay),lt=mix(vec3(1.30,.56,.38),vec3(1.32,1.02,.84),uDay); vec3 c=mix(sh,lt,clamp(l,0.,1.)); c*=.86+.2*N.y;
 c+=vec3(1.4,.58,.22)*sf*(1.-t.a*.8)*.8; c=mix(tone(c),hz.rgb,hz.a); gl_FragColor=vec4(c*a,a); }` }));
  cl.mesh.frustumCulled = false; cl.mesh.renderOrder = 5; scene.add(cl.mesh);
}
function updateClouds(cam, p) {
  const Z = cl.Z, cx = Math.round(p.x / Z), cz = Math.round(p.z / Z), D = cl.D;
  if (cx != cl.cx || cz != cl.cz || cl.dirty) {
    cl.cx = cx; cl.cz = cz; cl.dirty = false; let n = 0;
    const put = (x, y, z, s, nx, ny, nz, r) => { if (n >= CLM) return; const k = n++ * 8; D[k] = x; D[k + 1] = y; D[k + 2] = z; D[k + 3] = s; D[k + 4] = nx; D[k + 5] = ny; D[k + 6] = nz; D[k + 7] = r; };
    for (let ring = 0; ring <= cl.R; ring++) for (let i = cx - ring; i <= cx + ring; i++) for (let j = cz - ring; j <= cz + ring; j++) {
      if (Math.max(Math.abs(i - cx), Math.abs(j - cz)) != ring) continue; let s = 100; const h = () => hash(i, j, s++);
      const det = cl.detail * (ring > 2 ? .6 : 1), big = ring > 2 ? 1.300 : 1;
      if (h() < .62) { // tầng thấp: thảm mây mỏng
        const X = (i + h() - .5) * Z, Y = (j + h() - .5) * Z, y = 430 + h() * 260, w = 500 + h() * 700, k = 26 * det | 0;
        for (let q = 0; q < k; q++) { const a = h() * 6.28, r = Math.sqrt(h()), e = h(); put(X + Math.cos(a) * r * w, y + (e - .5) * 60 * (1 - r), Y + Math.sin(a) * r * w * .7, (110 + h() * 130) * big, Math.cos(a) * r * .5, .7 + e * .3, Math.sin(a) * r * .5, h()); }
      }
      const m = h() < .8 ? 1 + (h() < .4 ? 1 : 0) : 0;
      for (let c = 0; c < m; c++) { // tầng giữa: mây tích cuồn cuộn
        const X = (i + h() - .5) * Z, Y = (j + h() - .5) * Z, y = 1050 + h() * 900, w = 230 + h() * 420, H = w * (.45 + h() * .55), k = (24 + w / 22) * det | 0;
        for (let q = 0; q < k; q++) { const a = h() * 6.28, r = Math.sqrt(h()), e = h() * h() * Math.sqrt(1 - r * r * .9); put(X + Math.cos(a) * r * w, y + e * H * 1.500, Y + Math.sin(a) * r * w * .8, (80 + (1 - r) * 90 + h() * 60) * big, Math.cos(a) * r, e * 1.500 - .25, Math.sin(a) * r, h()); }
      }
      if (h() < .3) { // tầng cao
        const X = (i + h() - .5) * Z, Y = (j + h() - .5) * Z, y = 2600 + h() * 500, w = 700 + h() * 700, k = 14 * det | 0;
        for (let q = 0; q < k; q++) { const a = h() * 6.28, r = Math.sqrt(h()); put(X + Math.cos(a) * r * w, y + h() * 50, Y + Math.sin(a) * r * w * .4, 130 + h() * 160, 0, .6, 0, h()); }
      }
    }
    cl.n = n;
  }
  else if (isTouch && (cl.skip = !cl.skip)) return; // điện thoại: sắp xếp lại mây cách một khung hình
  const c = cam.position, n = cl.n, K = cl.key; let den = 0;
  for (let i = 0; i < n; i++) { const k = i * 8, x = D[k] - c.x, y = D[k + 1] - c.y, z = D[k + 2] - c.z, l = K[i] = Math.sqrt(x * x + y * y + z * z), r = D[k + 3] * .8; if (l < r) den += (1 - l / r) * .75; }
  cl.density = clamp(den, 0, 1); depthOrder(n, K, cl.ord, cl.bin);
  const A = cl.a.array, B = cl.b.array; for (let i = 0; i < n; i++) { const k = cl.ord[i] * 8, q = i * 4; A[q] = D[k]; A[q + 1] = D[k + 1]; A[q + 2] = D[k + 2]; A[q + 3] = D[k + 3]; B[q] = D[k + 4]; B[q + 1] = D[k + 5]; B[q + 2] = D[k + 6]; B[q + 3] = D[k + 7]; }
  cl.a.needsUpdate = cl.b.needsUpdate = true; cl.mesh.geometry.instanceCount = n;
}

/* Hậu kỳ: bloom, tia nắng xuyên mây, chỉnh màu */
function makePost(R) {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(), cam = new THREE.Camera(); quad.frustumCulled = false; sc.add(quad);
  const vs = 'varying vec2 u; void main(){ u=uv; gl_Position=vec4(position.xy,0.,1.); }', T = THREE.HalfFloatType;
  const mk = (fs, un) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: 'varying vec2 u;' + fs, uniforms: un, depthTest: false, depthWrite: false });
  const t = () => ({ value: null }), px = { value: new THREE.Vector2() };
  const bright = mk('uniform sampler2D a; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=-1;i<=1;i+=2)for(int j=-1;j<=1;j+=2) c+=min(texture2D(a,u+vec2(i,j)*px).rgb,vec3(24.)); c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.05,2.4,l),1.); }', { a: t(), px });
  const blur = mk('uniform sampler2D a; uniform vec2 d; void main(){ vec3 c=texture2D(a,u).rgb*.227; c+=(texture2D(a,u+d*1.385).rgb+texture2D(a,u-d*1.385).rgb)*.316; c+=(texture2D(a,u+d*3.231).rgb+texture2D(a,u-d*3.231).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { a: t(), d: { value: new THREE.Vector2() } });
  const rays = mk('uniform sampler2D a; uniform vec2 s; uniform float k; void main(){ vec2 d=(s-u)*k/20.; vec2 p=u; vec3 c=vec3(0.); float w=1.; for(int i=0;i<20;i++){ c+=min(texture2D(a,p).rgb,vec3(5.))*w; w*=.95; p+=d; } gl_FragColor=vec4(c/12.8,1.); }', { a: t(), s: { value: new THREE.Vector2() }, k: { value: .9 } });
  const comp = mk(`uniform sampler2D a,b1,b2,b3,r; uniform float ray,hz,hurt,boost,white; uniform vec3 hc,rc; uniform vec2 px;
void main(){ vec2 q=u-.5; float v=dot(q,q); vec3 c; if(boost>.01){ c=vec3(0.); for(int i=0;i<6;i++) c+=texture2D(a,u-q*float(i)*boost*.011*v*4.).rgb; c/=6.; } else c=texture2D(a,u).rgb;
 c=mix(c,hc,hz); c+=texture2D(b1,u).rgb*.26+texture2D(b2,u).rgb*.17+texture2D(b3,u).rgb*.12; c+=texture2D(r,u).rgb*rc*ray;
 c*=1.-v*.55; c=mix(c,vec3(.9,.05,.02),hurt*smoothstep(.06,.5,v)); c+=white;
 c*=.86; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14); c=clamp(c,0.,1.); float l=dot(c,vec3(.3,.59,.11)); c=clamp(mix(vec3(l),c,1.12),0.,1.);
 c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); c+=(fract(sin(dot(u,vec2(12.9898,78.233)))*43758.5)-.5)/200.; gl_FragColor=vec4(c,1.); }`,
    { a: t(), b1: t(), b2: t(), b3: t(), r: t(), ray: { value: 0 }, hz: { value: 0 }, hurt: { value: 0 }, boost: { value: 0 }, white: { value: 0 }, hc: { value: new THREE.Color(1, .7, .6) }, rc: { value: new THREE.Color(1, .62, .34) }, px });
  let rt, P;
  const run = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(sc, cam); };
  return {
    comp: comp.uniforms,
    size(w, h, msaa) { if (rt) { rt.dispose(); P.flat().forEach(x => x.dispose()); } rt = new THREE.WebGLRenderTarget(w, h, { type: T, samples: msaa }); P = [4, 8, 16, 32].map(k => [0, 1].map(() => new THREE.WebGLRenderTarget(Math.max(2, w / k | 0), Math.max(2, h / k | 0), { type: T, depthBuffer: false }))); px.value.set(1 / w, 1 / h); },
    render(scene, camera) {
      R.setRenderTarget(rt); R.render(scene, camera); bright.uniforms.a.value = rt.texture; run(bright, P[0][0]);
      const s = U.uSun.value.clone().multiplyScalar(5000).add(camera.position).project(camera), f = camera.getWorldDirection(v3()).dot(U.uSun.value), k = clamp(f * 1.600 - .35, 0, 1) * clamp(2.200 - Math.max(Math.abs(s.x), Math.abs(s.y)), 0, 1);
      rays.uniforms.a.value = P[0][0].texture; rays.uniforms.s.value.set(s.x * .5 + .5, s.y * .5 + .5); if (k > 0) { rays.uniforms.k.value = .95; run(rays, P[0][1]); rays.uniforms.a.value = P[0][1].texture; rays.uniforms.k.value = .12; run(rays, P[1][1]); }
      let src = P[0][0]; const out = []; for (let i = 1; i < 4; i++) { const [A, B] = P[i]; let tmp = B; if (i == 1) { this.t8 = this.t8 || null; tmp = P[0][1]; } blur.uniforms.a.value = src.texture; blur.uniforms.d.value.set(1 / A.width, 0); run(blur, tmp); blur.uniforms.a.value = tmp.texture; blur.uniforms.d.value.set(0, 1 / A.height); run(blur, A); src = A; out.push(A); }
      const c = comp.uniforms; c.a.value = rt.texture; c.b1.value = out[0].texture; c.b2.value = out[1].texture; c.b3.value = out[2].texture; c.r.value = P[1][1].texture; c.ray.value = k * .34 * (this.rayK ?? 1); run(comp, null);
    }
  };
}
