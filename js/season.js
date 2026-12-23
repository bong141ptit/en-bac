'use strict';
/* Mùa lễ hội theo lịch của máy: Giáng sinh, Tết, Trung thu. Bầu trời có tuyết, cánh hoa hoặc đom đóm; Quạ rơi có lúc nhả quà.
   Gom đủ quà thì nhận xu, vệt cánh và màu sơn riêng của mùa, giữ mãi về sau. Số quà nằm ở PROG.season = { k, n }.
   Giữ nguyên id của mùa, màu sơn và vệt cánh vì bản lưu dựa vào chúng. */
const SEASONS = [
  { id: 'noel', n: 'Giáng sinh trên vịnh', g: 'Hộp quà', o: 'tuyết', days: y => [[y, 11, 15], [y + 1, 0, 3]], paint: 'noel', trail: 'tuyet', c: [5, .7, .6], h: '#ff9d8f', fx: [0, [1.25, 1.3, 1.4], 9] },
  { id: 'tet', n: 'Tết trên vịnh', g: 'Lì xì', o: 'hoa đào', days: y => ({ 2027: [[y, 0, 28], [y, 1, 16]], 2028: [[y, 0, 17], [y, 1, 5]], 2029: [[y, 1, 4], [y, 1, 23]], 2030: [[y, 0, 24], [y, 1, 12]] })[y], paint: 'dao', trail: 'hoa', c: [5, .9, .35], h: '#ffb37a', fx: [1, [1.5, .62, .8], 13] },
  { id: 'thu', n: 'Trung thu trên vịnh', g: 'Bánh trăng', o: 'đom đóm', days: y => ({ 2027: [[y, 8, 6], [y, 8, 18]], 2028: [[y, 8, 24], [y, 9, 6]], 2029: [[y, 8, 13], [y, 8, 25]], 2030: [[y, 8, 3], [y, 8, 15]] })[y], paint: 'sao', trail: 'trang', c: [4.6, 3, .7], h: '#ffe08a', fx: [2, [3.2, 2.3, .6], 10] }
];
const SS_TIER = [[6, 'xu', 300], [18, 'trail'], [40, 'paint']];
PAINTS.push(
  { id: 'noel', ss: 'noel', n: 'Áo Noel', d: 'Đỏ thắm viền tuyết trắng', cost: 1, c: ['#c9302c', '#5e1220', '#ffffff', '#3f9c5a'] },
  { id: 'dao', ss: 'tet', n: 'Hoa đào', d: 'Hồng cánh đào, viền vàng ngày Tết', cost: 1, c: ['#ff8fa8', '#a3264a', '#ffd35a', '#fff1e0'] },
  { id: 'sao', ss: 'thu', n: 'Đèn ông sao', d: 'Vàng và đỏ như chiếc đèn giấy', cost: 1, c: ['#ffd34a', '#c2341f', '#ff5a36', '#7fe0a0'] });
TRAILS.push(
  { id: 'tuyet', ss: 'noel', n: 'Bụi tuyết', d: 'Trắng xanh, lạnh và mịn', cost: 1, c: [1.5, 1.9, 2.5], f: [2.6, 4.6, 6.4] },
  { id: 'hoa', ss: 'tet', n: 'Cánh đào', d: 'Hồng ấm như gió xuân', cost: 1, c: [2.4, .85, 1.25], f: [6, 1.9, 3] },
  { id: 'trang', ss: 'thu', n: 'Ánh trăng rằm', d: 'Vàng sữa, dịu mắt', cost: 1, c: [2.2, 1.9, 1.05], f: [5.4, 4.4, 2] });
const seasonAt = d => { for (const s of SEASONS) for (const y of [d.getFullYear(), d.getFullYear() - 1]) { const r = s.days(y); if (r && d >= new Date(...r[0]) && d < new Date(...r[1])) return { s, k: s.id + y }; } return null; };
const SS = { on: seasonAt(new Date()), m: null };
// Đồ của mùa chỉ hiện trong kho khi đang đúng mùa hoặc đã có
const seasonShow = x => !x.ss || SS.on && SS.on.s.id == x.ss || (PROG.paints || []).includes(x.id) || (PROG.trails || []).includes(x.id);
const seasonNeed = x => 'Gom ' + SS_TIER.find(t => t[1] == (PAINTS.includes(x) ? 'paint' : 'trail'))[0] + ' ' + (SEASONS.find(s => s.id == x.ss) || SEASONS[0]).g.toLowerCase();
function seasonN() { const p = PROG.season; if (!p || p.k != SS.on.k) PROG.season = { k: SS.on.k, n: 0 }; return PROG.season.n = num(PROG.season.n, 0, 1e6, 0); }
function seasonGift() {
  if (!SS.on) return; const s = SS.on.s, n = seasonN() + 1; PROG.season.n = n; G.dirty = true; const t = SS_TIER.find(t => t[0] == n), nx = SS_TIER.find(t => t[0] > n); let w = nx ? s.g + ' ' + n + '/' + nx[0] : '';
  if (!nx && !t) { PROG.coin += 25; w = s.g + ' +25 xu'; }
  if (t) { if (t[1] == 'xu') { PROG.coin += t[2]; w = 'Quà mùa: +' + t[2] + ' xu'; } else { const id = s[t[1]], L = t[1] == 'paint' ? PAINTS : TRAILS, k = t[1] + 's'; if (!(PROG[k] = PROG[k] || []).includes(id)) PROG[k].push(id); w = (t[1] == 'paint' ? 'Màu sơn ' : 'Vệt cánh ') + L.find(x => x.id == id).n; } logNote(w); say(w, 'Quà của ' + s.n, 4); SND.play('win'); }
  pop(T1.copy(PL.pos).addScaledVector(PL.f, 70), w);
  for (let i = 0; i < 16 * FX.scale; i++) { const q = rdir(), c = [[5, .8, .6], [1, 4, 1.4], [5, 3.6, .8]][i % 3]; puff(PL.pos.x, PL.pos.y, PL.pos.z, PL.vel.x + q[0] * 40, PL.vel.y + q[1] * 40, PL.vel.z + q[2] * 40, rnd(.5, 1.1), 1.6, .3, GLOW, ...c, 1, 1); }
}
function seasonDrop(e) {
  if (!SS.on || e.par || G.free || !e.sc || MI && MI.gorge || drops.some(d => d.k == 'gift') || Math.random() > (e.kind == 'drone' ? .1 : e.kind == 'jet' ? .3 : .55)) return; putDrop('gift', e.pos.clone().add(T1.set(rnd(-20, 20), 14, rnd(-20, 20))));
}
if (SS.on) DROPS.gift = { get n() { return SS.on.s.g; }, c: SS.on.s.c, h: SS.on.s.h, mesh: giftMesh, on: seasonGift };
function giftMesh() { // hộp vuông thắt nơ; lì xì thì dẹt; bánh trăng thì tròn
  const id = SS.on.s.id, g = new THREE.Group(), B = (geo, col, x, y, z, a, b, c) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(...col) })); m.position.set(x, y, z); m.scale.set(a, b, c); g.add(m); };
  if (id == 'thu') { B(GEO.cyl, [2.6, 1.5, .4], 0, 0, 0, 1, 1, .7); B(GEO.cyl, [4, 2.8, 1], 0, 0, 0, .55, .55, .82); }
  else { const r = [2.4, .16, .14], y = [4, 2.9, .9], w = id == 'tet' ? 1.15 : 1.5, d = id == 'tet' ? .3 : 1.5, h = id == 'tet' ? 1.8 : 1.3; B(GEO.box, r, 0, 0, 0, w, h, d); B(GEO.box, y, 0, 0, 0, id == 'tet' ? .5 : .3, id == 'tet' ? .5 : h * 1.03, d * 1.05); if (id == 'noel') { B(GEO.box, y, 0, 0, 0, w * 1.03, .26, d * 1.03); for (const s of [-1, 1]) B(GEO.sph, y, s * .32, h / 2 + .18, 0, .3, .2, .16); } } return g;
}
// Hạt bay quanh máy quay: một khối 260 m cuộn vòng, tính hết trong shader nên gần như không tốn CPU
function seasonTick(dt) {
  if (!SS.on) return; const q = SS.on.s.fx;
  if (!SS.m) {
    const n = 1700, a = new Float32Array(n * 3); for (let i = 0; i < a.length; i++) a[i] = Math.random(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3));
    SS.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, c: { value: v3() }, s: { value: 1 }, z: { value: q[2] }, col: { value: new THREE.Color(...q[1]) }, k: { value: q[0] } },
      vertexShader: 'uniform float t,s,z,k; uniform vec3 c; varying float a,r; void main(){ vec3 b=position*260.; r=position.x*41.; b.y-=t*(k>1.5?-3.:k>.5?9.:13.)*(.7+.6*position.z); b.x+=sin(t*.9+r)*7.; b.z+=cos(t*.7+r*1.7)*7.; vec3 p=mod(b-c,260.)-130.; float l=length(p); vec4 v=vec4(mat3(viewMatrix)*p,1.); gl_Position=projectionMatrix*v; gl_PointSize=min(s*z*(.6+.7*position.y)/max(4.,-v.z)*.11,s*.018); a=smoothstep(9.,26.,l)*(1.-smoothstep(85.,128.,l)); if(k>1.5) a*=.35+.65*pow(.5+.5*sin(t*2.4+r*3.),3.); r+=t*(1.+position.z*2.); }',
      fragmentShader: 'uniform vec3 col; uniform float k; varying float a,r; void main(){ vec2 p=gl_PointCoord-.5; if(k>.5&&k<1.5){ float s=sin(r),o=cos(r); p=mat2(o,-s,s,o)*p; p.y*=1.6+.8*s; p.x+=p.y*p.y*.9; } float d=length(p); float m=k>1.5?pow(max(0.,1.-d*2.),2.):1.-smoothstep(.26,.5,d); if(m*a<.02) discard; gl_FragColor=vec4(col,m*a*.85); }' }));
    SS.m.frustumCulled = false; SS.m.renderOrder = 8; scene.add(SS.m);
  }
  const u = SS.m.material.uniforms, M = x => ((x % 260) + 260) % 260; u.t.value += dt; u.c.value.set(M(cam.position.x), M(cam.position.y), M(cam.position.z)); u.s.value = H * prScale * (window.devicePixelRatio || 1); SS.m.geometry.setDrawRange(0, 1700 * FX.scale | 0); SS.m.visible = !(MI && MI.gorge);
}
function seasonRow() { // thẻ của mùa trong trang Hôm nay
  if (!SS.on) return ''; const s = SS.on.s, n = seasonN(), nx = SS_TIER.find(t => t[0] > n), w = nx && (nx[1] == 'xu' ? nx[2] + ' xu' : nx[1] == 'paint' ? 'màu sơn ' + PAINTS.find(p => p.id == s.paint).n : 'vệt cánh ' + TRAILS.find(p => p.id == s.trail).n);
  return `<button type="button" class="task ss" id="ssRow" disabled><span><b>${s.n}</b><small>${nx ? 'Hạ Quạ, nhặt ' + s.g.toLowerCase() + '. Đủ ' + nx[0] + ' nhận ' + w : 'Đã đủ quà của mùa, mỗi ' + s.g.toLowerCase() + ' thêm 25 xu'}</small><u style="--p:${nx ? n / nx[0] : 1}"></u></span><em>${nx ? n + '/' + nx[0] : n}</em></button>`;
}
function seasonHello() { // nhắc một lần mỗi mùa, lần đầu về sân bay sau khi đã bay ít nhất một chuyến
  if (!SS.on || !starSum() || store.get('ssHi') == SS.on.k) return; store.set('ssHi', SS.on.k); toast(SS.on.s.n + ': hạ Quạ để nhặt ' + SS.on.s.g.toLowerCase());
}
