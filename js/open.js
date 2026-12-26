'use strict';
/* Vịnh Thất Lạc: thế giới mở, hướng chính của trò chơi. Một vùng biển đảo liền mạch, bay mãi về một hướng thì về lại chỗ cũ (bề ngang OW_L).
   Không có danh sách nhiệm vụ: khói, ánh đèn và xác tàu nhìn thấy từ xa là lời mời. Chuyện của từng nơi nằm trong tales.js.
   Lưu ở PROG.open: s = trạng thái từng nơi (1 đã ghé, 2 và 3 là hai kết cục), m = ô đã bay qua, x z h = chỗ đang bay, c = người hoặc vật đang dẫn theo, end = 1 đã về, 2 đã ở lại.
   Không đổi id và toạ độ các nơi trong TALES: bản lưu cũ dựa vào chúng. */
const OW_L = 21000, OW_C = 21, OW_NEED = 8; // bề ngang vịnh, số ô bản đồ mỗi chiều, số chuyện cần gỡ để lòng vịnh lên tiếng
const OW = { S: [], a: null, carry: null, calm: 0, hint: 0, roam: 0, save: 0, star: null, sup: 0, day: null, geo: {} };
const owMod = v => ((v % OW_L) + OW_L) % OW_L, owNear = (v, at) => v + OW_L * Math.round((at - v) / OW_L), owGap = (a, b) => { const d = Math.abs(owMod(a - b)); return Math.min(d, OW_L - d); };
function owP() { // bản lưu, sửa lại nếu hỏng
  const P = PROG.open = isObj(PROG.open) ? PROG.open : {}; if (!isObj(P.s)) P.s = {}; for (const k in P.s) if (![1, 2, 3].includes(P.s[k]) || !TALES.some(t => t.id == k)) delete P.s[k];
  if (!Array.isArray(P.m) || P.m.length != OW_C) P.m = Array(OW_C).fill(0); P.m = P.m.map(v => Math.round(num(v, 0, 2 ** OW_C - 1, 0))); P.x = num(P.x, 0, OW_L, 14050); P.z = num(P.z, 0, OW_L, 11650); P.h = num(P.h, -7, 7, 1.17); P.end = Math.round(num(P.end, 0, 2, 0)); P.b = Math.round(num(P.b, 0, 2 ** LETTERS.length - 1, 0)); if (P.c != 'non' && P.c != 'kite') delete P.c; return P;
}
const owSt = id => (PROG.open && PROG.open.s || {})[id] || 0, owN = () => TALES.filter(t => !t.heart && owSt(t.id) > 1).length, owAll = () => TALES.length - 1, owAwake = () => owN() >= OW_NEED;
const owSite = id => OW.S.find(s => s.id == id);

/* ---------- Dấu hiệu nhìn từ xa ---------- */
// Cột khói: một tấm luôn quay về ống kính, nghiêng theo gió, tan dần lên trên
function owSmoke(col, h, w) {
  const m = new THREE.Mesh(OW.geo.sm = OW.geo.sm || (() => { const g = new THREE.PlaneGeometry(1, 1, 1, 14); g.translate(0, .5, 0); return g; })(), shader({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uC: { value: new THREE.Color(...col) }, uS: { value: new THREE.Vector2(w, h) }, uK: { value: 1 } },
    vertexShader: `varying vec2 u; varying vec3 w; uniform vec2 uS; uniform float uT; void main(){ u=vec2(position.x+.5,position.y); vec3 o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz, r=normalize(cross(vec3(0.,1.,0.),cameraPosition-o)); float y=u.y; o+=r*position.x*uS.x*(.22+y*1.5)+vec3(.42*y*y*uS.y+sin(y*5.-uT*.25)*uS.x*.25*y,y*uS.y,.12*y*uS.y); w=o; gl_Position=projectionMatrix*viewMatrix*vec4(o,1.); }`,
    fragmentShader: `varying vec2 u; varying vec3 w; uniform sampler2D uWave; uniform vec3 uC; uniform float uK,uT;${SKY} void main(){ float x=u.x*2.-1., n=texture2D(uWave,vec2(u.x*.35+u.y*.1,u.y*1.3-uT*.035)).a, q=texture2D(uWave,vec2(u.x*.8-uT*.006,u.y*3.1-uT*.07)).a, e=1.-smoothstep(.30,.95,abs(x+(n-.5)*.7)); float a=e*smoothstep(.2,.62,n*.62+q*.42+.12)*smoothstep(0.,.03,u.y)*pow(1.-u.y,.8)*uK; vec3 d=w-cameraPosition, c=uC*(.55+.75*q)*(.45+.55*uDay); c+=vec3(1.,.42,.16)*pow(max(dot(normalize(d),uSun),0.),6.)*(.06+.4*uC.r*uC.r); gl_FragColor=vec4(mix(c*uTint,haze(c*uTint,d),.3),a*.95); }` }));
  m.frustumCulled = false; m.renderOrder = 4; return m;
}
// Quầng sáng: ở xa không nhỏ hơn một ngôi sao nên cách chín cây số vẫn thấy
function owGlow(col, s, tw = 0) {
  const m = new THREE.Mesh(OW.geo.gl = OW.geo.gl || new THREE.PlaneGeometry(2, 2), shader({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(...col) }, uS: { value: s }, uK: { value: 1 }, uW: { value: tw } },
    vertexShader: 'varying vec2 u; varying float f; uniform float uS; void main(){ u=position.xy; vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.); float l=length(p.xyz); f=1.-smoothstep(9000.,10400.,l); p.xy+=position.xy*(uS+l*.034); p.xyz*=1.-min(.5,uS*.5/l); gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec2 u; varying float f; uniform vec3 uC; uniform float uK,uT,uW; void main(){ float r=length(u), a=max(0.,1.-r); a=a*a*a*.8+smoothstep(.2,.0,r)*2.2; float t=1.-uW*(.5+.5*sin(uT*9.+sin(uT*3.7)*4.)); gl_FragColor=vec4(uC*a*uK*f*t,1.); }' }));
  m.frustumCulled = false; m.renderOrder = 6; return m;
}
// Luồng đèn: ba tấm chéo nhau quanh trục, sáng ở gốc, tan ở ngọn
function owBeam(col, len, w) {
  const g = OW.geo.bm = OW.geo.bm || (() => { const b = new THREE.BufferGeometry(), P = [], T = []; for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), q = (x, z) => { P.push(x * c * (z ? 1 : .05), x * s * (z ? 1 : .05), -z); T.push(x, z); }; for (const [x, z] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) q(x, z); } b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); return b; })();
  const m = new THREE.Mesh(g, shader({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uC: { value: new THREE.Color(...col) }, uK: { value: 1 } }, vertexShader: 'varying vec2 u; varying vec3 e; void main(){ u=uv; vec4 q=modelViewMatrix*vec4(position,1.); e=q.xyz; gl_Position=projectionMatrix*q; }', fragmentShader: 'varying vec2 u; varying vec3 e; uniform vec3 uC; uniform float uK; void main(){ float x=1.-u.x*u.x, a=x*x*x*.8*pow(1.-u.y,1.3)*smoothstep(0.,.02,u.y)*(.12+.88*smoothstep(120.,1100.,length(e))); gl_FragColor=vec4(uC*a*uK,1.); }' }));
  m.scale.set(w, w, len); m.frustumCulled = false; m.renderOrder = 6; return m;
}
const owFree = m => m.traverse(o => { if (o.material && o.material.uniforms && o.material.uniforms.uK) o.material.dispose(); });

/* ---------- Đảo của vịnh: lặp lại theo bề ngang, chừa chỗ cho các nơi có chuyện ---------- */
const owClear = (x, z, r) => TALES.some(t => Math.hypot(owGap(x, t.x), owGap(z, t.z)) < t.clear + r);
function owRocks(put) { for (const t of TALES) for (const [dx, dz, r, h, v] of t.rocks || []) put(owNear(t.x, PL.pos.x) + dx, owNear(t.z, PL.pos.z) + dz, r, h, v); }
function owCell(i, j, put) { const N = OW_L / isl.SIZE, m = v => ((v % N) + N) % N; islandCell(i, j, (x, z, r, h, v, a) => { if (!owClear(x, z, r)) put(x, z, r, h, v, a); }, m(i), m(j)); }
isl.hit = (q, pad) => MI && MI.open ? owHit(q, pad) : null;
function owHit(q, pad) { // núi lửa, đảo bay và tháp đèn không bay xuyên qua được
  for (const s of OW.S) { if (!s.c || s.d > 1200) continue; const k = s.t.sight, y = q.y - pad, d = Math.hypot(q.x - s.p.x, q.z - s.p.z), at = h => ({ x: s.p.x, z: s.p.z, h });
    if (k == 'fire' && y < 322 && d < pad + (y < 88 ? lerp(395, 238, clamp(y / 88, 0, 1)) : lerp(238, 84, (y - 88) / 234))) return at(320);
    if (k == 'sky') { const g = q.y - s.m.position.y; if (g < 34 + pad && g > -190 - pad && d < pad + (g > -14 ? 150 - Math.max(0, g) * 2 : lerp(150, 6, clamp(-(g + 14) / 180, 0, 1)))) return at(900); }
    if (k == 'light' && y < 112 && d < pad + 9) return at(112); }
  return null;
}

/* ---------- Vào vịnh ---------- */
function startOpen() {
  const P = owP(), first = !P.t; P.t = (P.t || 0) + 1; clearRadio(); const q = OW.go; OW.go = null; if (q) { P.x = q.x; P.z = q.z; }
  Object.assign(OW, { a: null, carry: null, calm: 0, hint: 26, roam: first ? 60 : 35, save: 0, star: null, sup: 0, q: 1, said: {}, cam: 0, bye: 0, cyc: .35, cs: 0, vol: 1, n: owN() });
  MI = { m: { n: 'Vịnh Thất Lạc', ch: 0, par: 0, steps: [] }, i: null, open: OW, k: 0, s: {}, t: 0, c: 0, low: 1, ease: 1, rings: [], ally: null, det: 0, end: 0, win: false, why: '' }; G.wave = owN() > 2 ? 1 : 0;
  PL.pos.set(P.x, 640, P.z); PL.q.setFromAxisAngle(UP, P.h); PL.f.copy(FWD).applyQuaternion(PL.q); PL.r.copy(RT).applyQuaternion(PL.q); PL.u.copy(UP).applyQuaternion(PL.q); camInit = false;
  OW.B = []; OW.S = TALES.map(t => ({ t, id: t.id, p: v3(t.x, t.y || 0, t.z), d: 9e9, m: null, c: null, k: '', T: 0, L: [] })); isl.cx = 1e9; cl.cx = 1e9; deco.cx = 1e9; owPlace(); updateIslands(PL.pos); while (islandHit(PL.pos, 60)) PL.pos.y += 60;
  for (const s of OW.S) if (s.d < 9400) owBuild(s); owSun(true); SND.mood(0); CINE.in = 0;
  if (P.c) owCarry(P.c);
  if (first) { say('Vịnh Thất Lạc', 'Thấy gì lạ thì bay tới', 6); talk('lam', 'Cậu nghe tôi không? Qua cơn bão là mất dấu cậu. La bàn bên này cứ quay tròn.'); talk('seu', 'Vịnh Thất Lạc. Ta tưởng chỉ có trong chuyện kể. Những thứ người ta đánh mất đều trôi về đó.'); talk('lam', 'Phía trước có ánh đèn chập chờn. Cậu thấy không?'); }
  else say('Vịnh Thất Lạc', P.end ? ['', 'Cửa về vẫn mở giữa vịnh', 'Trời đã biết trôi'][P.end] : OW.n ? 'Trời sáng thêm một chút rồi' : 'Thấy gì lạ thì bay tới', 4);
}
function clearOpen() { if (!MI || !MI.open) return; owStore(); for (const s of OW.S) owDrop(s); if (OW.carry) scene.remove(OW.carry.m); if (OW.star) scene.remove(OW.star.g); for (const b of OW.B || []) if (b) { scene.remove(b); owFree(b); } OW.B = []; OW.S = []; OW.a = OW.carry = OW.star = null; VB.length = 0; isl.cx = 1e9; deco.cx = 1e9; SND.vol.mus = opt.mus; SND.apply(); }
function owStore() { const P = PROG.open; if (!P) return; P.x = Math.round(owMod(PL.pos.x)); P.z = Math.round(owMod(PL.pos.z)); P.h = +Math.atan2(-PL.f.x, -PL.f.z).toFixed(2); saveProg(); }
function owBuild(s) {
  const t = s.t, st = owSt(s.id); s.m = t.mesh ? t.mesh(s, st) : sightMesh({ id: t.sight }); s.m.position.copy(s.p); if (t.ry != null) s.m.rotation.y = t.ry; scene.add(s.m); s.c = { s: { id: t.sight || s.id }, m: s.m, p: s.p, at: s.p.clone(), t: s.t0 = s.t0 || rnd(9) }; s.sig = new THREE.Group(); s.sig.position.copy(s.p); scene.add(s.sig); if (t.dress) t.dress(s, st);
}
function owDrop(s) { if (!s.m) return; if (s.t.off) s.t.off(s); s.t0 = s.c.t; scene.remove(s.m); scene.remove(s.sig); owFree(s.sig); owFree(s.m); s.m = s.c = s.sig = null; s.L = []; }
function owRedo(s) { owDrop(s); owBuild(s); }
function owPlace() { for (const s of OW.S) { const x = owNear(s.t.x, PL.pos.x), z = owNear(s.t.z, PL.pos.z); if ((x != s.p.x || z != s.p.z) && s !== OW.a) { if (s.m) owDrop(s); s.p.set(x, s.t.y || 0, z); } s.d = Math.hypot(PL.pos.x - s.p.x, PL.pos.z - s.p.z); } }
// Mặt trời nhích lên theo số chuyện đã gỡ; xong hồi kết thì ngày đêm trôi thật
function owSun(now) {
  const P = PROG.open; if (P.end) { OW.day = null; owSky(OW.cyc); return; } const q = Math.min(1, owN() / owAll()), d = .03 + .5 * q, m = (1 - q) ** 1.2; if (now) { OW.day = null; OW.dim = m; setDay(d, 0, m); } else OW.day = { a: U.uDay.value, b: d, m: OW.dim || 0, n: m, t: 0 };
}
function owSky(k) { const n = k > .78; setDay(n ? .3 : .08 + .92 * Math.sin(k / .78 * Math.PI), n ? 3 : 0); }

/* ---------- Mỗi khung ---------- */
function updateOpen(dt) {
  const P = PROG.open; MI.t += dt; if (G.over) return owDown(dt); owPlace();
  for (const s of OW.S) { if (!s.m && s.d < 9400) { if (!(OW.bt > G.t)) { OW.bt = G.t + .2; owBuild(s); } } else if (s.m && s.d > 10300 && s !== OW.a) owDrop(s); if (s.m) owTick(s, dt); }
  if (OW.day) { const D = OW.day; D.t += dt; const k = clamp(D.t / 5, 0, 1), e = k * k * (3 - 2 * k); lightDay(lerp(D.a, D.b, e), 0, OW.dim = lerp(D.m, D.n, e)); if (k >= 1) { OW.day = null; setDay(D.b, 0, D.n); } }
  else if (P.end && !OW.a) { OW.cs += dt; OW.cyc = (OW.cyc + dt / 600) % 1; if (OW.cs > 6) { OW.cs = 0; const n = OW.cyc > .78; if (n != (G.sky == 3)) G.white = calm ? 0 : .35; owSky(OW.cyc); } }
  const cx = owMod(PL.pos.x) / OW_L * OW_C | 0, cz = owMod(PL.pos.z) / OW_L * OW_C | 0; P.m[cz] |= 1 << cx; if ((OW.save += dt) > 12 && !foes()) { OW.save = 0; owStore(); }
  // Ra khỏi trận một lúc thì máy bay tự hồi; ghé chỗ quen thì được tiếp đạn
  const busy = ents.some(e => alive(e) && !e.dead && !e.own && e.pos.distanceTo(PL.pos) < 3200), h = hero(); OW.calm = busy ? 0 : OW.calm + dt; if (OW.calm > 6) { PL.hp = Math.min(h.hp, PL.hp + 3 * dt); if ((OW.sup += dt) > 16) { OW.sup = 0; PL.mis = Math.min(h.mis, PL.mis + 1); PL.fl = Math.min(h.fl, PL.fl + 1); } }
  const pal = OW.S.find(s => s.t.pal && s.d < 800 && owSt(s.id) > 1 && PL.pos.y < (s.t.y || 0) + 700); if (pal && (PL.mis < h.mis || PL.fl < h.fl || PL.hp < h.hp - 5)) { PL.hp = Math.min(h.hp, PL.hp + 30 * dt); if ((OW.sup += dt * 14) > 16) { OW.sup = 0; PL.mis = Math.min(h.mis, PL.mis + 1); PL.fl = Math.min(h.fl, PL.fl + 1); SND.play('lantern', { v: .4 }); } if (!(OW.pn > G.t)) { OW.pn = G.t + 40; G.note = { s: pal.t.pal, t: 3.5 }; } }
  if (busy || OW.a && OW.a.t.hot) SND.mood(ents.some(e => alive(e) && !e.dead && e.kind == 'king') ? 2 : busy ? 1 : 0); else if (OW.calm > 4) SND.mood(0);
  for (const e of ents) if (!e.dead && !e.gone && !e.par && e.pos.distanceTo(PL.pos) > 7000) rm(e);
  if (OW.carry) owLead(dt);
  if (OW.a) owStory(OW.a, dt); else { for (const s of OW.S) if (s.m && s.d < s.t.r && owTry(s)) break; if (!OW.a) { owRoam(dt); owHint(dt); } }
  owStar(dt); owBottle(); const mv = owSite('mute'), q = mv && owSt('mute') < 2 ? clamp((mv.d - 700) / 1700, .02, 1) : 1; if (Math.abs(q - OW.vol) > .02) { OW.vol = q; SND.vol.mus = opt.mus * q; SND.apply(); }
}
function owTick(s, dt) {
  const t = s.t; s.c.t += dt; if (s.p.x != s.c.p.x) s.c.p = s.p; if (/^(fire|sky|bal|sink)$/.test(t.sight)) wonderTick(s.c, dt); else if (t.sight == 'kite' && s.m.tail) kiteFly(s.m, s.c.t); if (t.tick) t.tick(s, dt, owSt(s.id));
}
function owTry(s) { // tới gần: nơi chưa gỡ thì mở chuyện, nơi đã gỡ thì có người chào
  const st = owSt(s.id), t = s.t; if (t.heart ? !owAwake() || PROG.open.end : st > 1) { if (t.again && !OW.said[s.id] && !foes() && OW.calm > 3 && s.d < Math.min(t.r, 900)) { OW.said[s.id] = 1; const L = t.again(st); if (L) talk(...L); } return false; }
  if (RADIO.q.length && s.d > t.r * .55) return false; // để lời của chuyện trước nói xong đã
  if (t.need && !t.need()) return false; if (s.wait > G.t) return false; if (OW.star) { scene.remove(OW.star.g); OW.star = null; }
  for (const e of ents) if (!e.dead && e.roam && e.pos.distanceTo(PL.pos) > 900) rm(e); PROG.open.s[s.id] = Math.max(1, st); OW.a = s; s.T = 0; s.far = 0; s.k = ''; owStore(); clearRadio(); t.go(s, st); return true;
}
function owStory(s, dt) {
  s.T += dt; s.t.up(s, dt); if (OW.a !== s) return; s.far = s.d > (s.t.leash || 4600) ? s.far + dt : 0; if (s.far > 3) { owQuit(s); G.note = { s: 'Chuyện còn dang dở, lúc nào quay lại cũng được', t: 4 }; }
}
function owQuit(s) { for (const e of ents) if (e.tale && !e.dead) rm(e); if (MI.ally) { MI.ally.gone = true; scene.remove(MI.ally.m); MI.ally = null; } VB.length = 0; if (s.t.off) s.t.off(s); s.k = ''; s.wait = G.t + 8; OW.a = null; if (s.m) owRedo(s); }
// Khép lại một chuyện: v là kết cục, title hiện giữa màn hình
function owDone(s, v, title, sub = '') {
  clearRadio(); OW.said[s.id] = 1;
  const P = PROG.open, coin = s.t.heart ? 1000 : 150; if (!s.t.heart) P.s[s.id] = v; OW.a = null; s.k = ''; for (const e of ents) if (e.tale && !e.dead) { e.tale = 0; e.sc = 0; if (!e.own) damage(e, 9999); } if (MI.ally) { MI.ally.gone = true; scene.remove(MI.ally.m); MI.ally = null; } VB.length = 0;
  pay(coin); addMas(18); ev('mis'); PL.sw = Math.min(1, PL.sw + .4); SND.play('win'); buzz(60); say(title, sub || 'Được ' + coin + ' xu', 5); const n = owN(); if (n % 3 == 0 && !s.t.heart) note(loot(n % 6 == 0)); if (s.m) owRedo(s); if (n != OW.n) { OW.n = n; owSun(false); G.wave = n > 2 ? 1 : 0; if (n == OW_NEED) queue.push({ t: 16, f() { if (MI && MI.open) { SND.play('drum'); G.shake = Math.max(G.shake, calm ? 0 : .4); talk('seu', 'Cháu có nghe không? Giữa vịnh vừa có tiếng trống. Một cột sáng kìa.'); talk('lam', 'Nó thức rồi. Khi nào sẵn sàng thì bay tới đó.'); const h = owSite('heart'); if (h.m) owRedo(h); } } }); }
  OW.roam = 24; OW.hint = 40; owStore();
}
// Xong phần đầu nhưng chưa khép chuyện: còn phải đưa người hoặc vật tới nơi
function owDone1(s) { clearRadio(); OW.a = null; s.k = ''; if (MI.ally) { MI.ally.gone = true; scene.remove(MI.ally.m); MI.ally = null; } SND.play('win'); OW.roam = 50; }
// Rơi máy bay: vịnh không giữ người, chỉ trả về một chỗ quen
function owDown(dt) {
  if ((G.over += dt) < 2.8) return; const s = OW.a; if (s) owQuit(s); let b = null, bd = 9e9; for (const x of OW.S) if (x.t.pal && owSt(x.id) > 1 && x.d < bd) { bd = x.d; b = x; } const P = PROG.open;
  for (const e of ents) if (!e.gone) rm(e); ents = []; for (const m of missiles) scene.remove(m.m); missiles = []; shots = []; queue = []; const x = b ? b.p.x : owNear(P.x, PL.pos.x), z = b ? b.p.z + 1500 : owNear(P.z, PL.pos.z);
  PL.pos.set(x, 520, z); PL.q.setFromAxisAngle(UP, 0); PL.f.set(0, 0, -1); PL.r.set(1, 0, 0); PL.u.set(0, 1, 0); PL.spd = 170; PL.ax = PL.ay = PL.bank = 0; isl.cx = 1e9; updateIslands(PL.pos); for (let i = 0; i < 40 && islandHit(PL.pos, 80); i++) PL.pos.y += 40; G.over = 0; const h = hero(); PL.hp = h.hp; PL.mis = h.mis; PL.fl = h.fl; PL.inv = 4; PL.mesh.visible = true; PL.rib.forEach(r => r.clear()); camInit = false; G.white = calm ? .3 : .9; OW.calm = 0; OW.roam = 50; if (OW.carry) OW.carry.pos.copy(PL.pos); SND.mood(0);
  say('Sóng trả cậu về', b ? b.t.back || b.t.n : 'Vịnh này không giữ ai cả', 4); clearRadio(); talk('lam', s ? 'Cậu còn đó không? May quá. Chuyện ở đó vẫn chờ, cứ thở đã.' : 'Cậu còn đó không? May quá. Lần sau nhớ lộn vòng khi bị khóa.');
}

/* ---------- Dẫn theo một người hoặc một vật tới nơi muốn trao ---------- */
function owCarry(k) {
  const m = k == 'kite' ? kiteMesh() : jetMesh(GEO.fighter, true); if (k == 'kite') m.scale.setScalar(.32); else m.scale.setScalar(1.5); scene.add(m); OW.carry = { k, m, pos: PL.pos.clone().addScaledVector(PL.f, -60), d: PL.f.clone(), t: 0 }; OW.carry.pos.y += 14; PROG.open.c = k; owStore();
}
function owDropCarry() { if (OW.carry) scene.remove(OW.carry.m); OW.carry = null; delete PROG.open.c; }
function owLead(dt) {
  const C = OW.carry; C.t += dt; const kite = C.k == 'kite', w = T1.copy(PL.pos).addScaledVector(PL.f, kite ? -46 : 6).addScaledVector(PL.r, kite ? 0 : 38).addScaledVector(UP, kite ? 13 : 5); C.pos.addScaledVector(PL.vel, dt).lerp(w, 1 - Math.exp(-(kite ? 2.6 : 1.5) * dt)); C.pos.y = Math.max(C.pos.y, 16); C.d.lerp(PL.f, 1 - Math.exp(-3 * dt)).normalize(); C.m.position.copy(C.pos);
  if (kite) { C.m.ry = Math.atan2(C.d.x, C.d.z); kiteFly(C.m, C.t); streak(PL.pos, C.pos, .16, 1.4, 1.1, .8, .5); } else { TM.lookAt(T2.set(0, 0, 0), C.d, UP); C.m.quaternion.setFromRotationMatrix(TM); C.m.rotateZ(-PL.bank * .8); C.m.flames.forEach(f => f.scale.set(.5, .5, 4 + rnd(1))); if (Math.random() < dt * 9 * FX.scale) puff(C.pos.x, C.pos.y, C.pos.z, 0, 3, 0, 1.6, 1.4, 6, SMOKE, .2, .17, .2, .45, 1, 2); }
  const t = TALES.find(x => x.id == (kite ? 'kite' : 'wreck')); if (!OW.a) t.lead(C, dt);
}

/* ---------- Dọc đường ---------- */
function owRoam(dt) {
  if (OW.calm < 8 || (OW.roam -= dt) > 0) return; OW.roam = rnd(70, 115); const n = owN(), k = Math.random(), at = (d, a, y) => PL.pos.clone().addScaledVector(T1.copy(PL.f).setY(0).normalize().applyAxisAngle(UP, a), d).setY(y), tag = e => { e.roam = 1; return e; };
  if (k < .34) { // sao rơi xuống mặt nước, bay thấp tới nhặt
    const p = at(rnd(1700, 2300), rnd(-.45, .45), 0); if (islandHit(T2.copy(p).setY(4), 60)) { OW.roam = 4; return; } const g = new THREE.Group(); g.position.copy(p); const b = owGlow([1.6, 2.2, 3.4], 46); g.add(b); g.visible = false; scene.add(g); OW.star = { p, g, t: 0, a: p.clone().add(v3(rnd(-900, 900), 2600, rnd(-900, 900))) }; if (!OW.said.star) { OW.said.star = 1; talk('seu', 'Sao rơi. Ở vịnh này nó còn sáng một lúc trên mặt nước đấy.'); } return;
  }
  const a = rnd(-.9, .9), p = at(2700, a, clamp(PL.pos.y + rnd(-100, 250), 420, 1500)), d = PL.pos.clone().sub(p).setY(0).normalize(); if (k < .75 || n < 3) { const m = Math.min(4, 2 + (n >> 2)); for (let i = 0; i < m; i++) tag(spawn(i == 0 && n > 5 ? 'ace' : 'jet', p.clone().add(v3(i * 70, i * 18, i * 60)), d)); if (!(OW.said.pat > 1)) { OW.said.pat = (OW.said.pat || 0) + 1; talk('lam', ['Bầy Quạ đi tuần. Chúng cũng lạc trong này mà vẫn hung hăng.', 'Lại một tốp Quạ nữa. Chắc chúng không biết là chẳng còn ai ra lệnh.'][OW.said.pat - 1]); } }
  else if (k < .9) for (let i = 0; i < 5 + (n >> 2); i++) tag(spawn('drone', p.clone().add(v3(rnd(-160, 160), rnd(-60, 60), rnd(-160, 160))), d)); else tag(spawn('zep', p.setY(800), d));
}
// Chai thư: đốm sáng nhỏ trôi trên mặt nước ở những chỗ cố định, lướt thấp qua là vớt được. P.b nhớ những chai đã đọc
function owBottle() {
  const P = PROG.open; for (let i = 0; i < LETTERS.length; i++) {
    let b = OW.B[i]; if (P.b >> i & 1) continue; const x = owNear(LETTERS[i][0], PL.pos.x), z = owNear(LETTERS[i][1], PL.pos.z), d = Math.hypot(x - PL.pos.x, z - PL.pos.z); if (d > 4200) { if (b) b.visible = false; continue; }
    if (!b) { b = OW.B[i] = new THREE.Group(); const g = owGlow([1.5, 1.9, 1.7], 9, .75), m = new THREE.Mesh(OW.geo.bt = OW.geo.bt || (() => { const q = new Build(); q.at(GEO.cyl, '#6fae8e', 0, 0, 0, 0, 0, 0, 1.6, 1.6, 5); q.at(GEO.cyl, '#6fae8e', 0, 0, -3.6, 0, 0, 0, .7, .7, 2.4); q.at(GEO.cyl, '#c79a62', 0, 0, -5, 0, 0, 0, .8, .8, 1); return q.geo(); })(), MAT.dull); m.scale.setScalar(2.2); b.add(g, m); g.position.y = 5; scene.add(b); }
    b.visible = true; b.position.set(x, 3 + Math.sin(G.t * 1.3 + i) * 1.5, z); b.children[1].rotation.set(-.5 + Math.sin(G.t + i) * .2, i, 0);
    if (d < 70 && PL.pos.y < 120 && !G.over && G.mode == 'play') { P.b |= 1 << i; scene.remove(b); owFree(b); OW.B[i] = null; const n = owBits(P.b); pay(60); SND.play('lantern'); PL.boost = 1; pop(v3(x, 24, z), 'Chai thư, 60 xu'); splash(x, z, .6); talk('thu', LETTERS[i][2]); if (n == LETTERS.length) queue.push({ t: 9, f() { note(loot(true)); talk('seu', 'Cháu nhặt đủ thư rồi. Có người đợi những lá này lâu lắm đấy.'); } }); owStore(); }
  }
}
const owBits = v => { let n = 0; for (; v; v &= v - 1) n++; return n; };
function owStar(dt) {
  const S = OW.star; if (!S) return; S.t += dt; if (S.t < 1.8) { const k = S.t / 1.8, q = v3().copy(S.a).lerp(S.p, k), r = v3().copy(S.a).lerp(S.p, Math.max(0, k - .12)); streak(r, q, 5, 2.4, 3.2, 5, .9); return; } if (!S.g.visible) { S.g.visible = true; splash(S.p.x, S.p.z, 3); snd3('lantern', S.p, 1, 5000); }
  S.g.position.y = 14 + Math.sin(S.t * 2) * 3; S.g.children[0].material.uniforms.uK.value = clamp((60 - S.t) / 12, 0, 1); if (Math.hypot(S.p.x - PL.pos.x, S.p.z - PL.pos.z) < 75 && PL.pos.y < 130) { pay(40); PL.boost = 1; PL.sw = Math.min(1, PL.sw + .3); SND.play('win'); pop(S.p.clone().setY(30), 'Sao rơi, 40 xu'); for (let i = 0; i < 14; i++) puff(S.p.x, 12, S.p.z, rnd(-40, 40), rnd(20, 70), rnd(-40, 40), rnd(.8, 1.6), 5, 1, GLOW, 1.6, 2.4, 4, 1, 1, -20); S.t = 99; } if (S.t > 60) { scene.remove(S.g); owFree(S.g); OW.star = null; }
}
// Lâu không gặp gì thì người trong bộ đàm kể mình thấy gì ở phía nào, thay cho mũi tên chỉ đường
function owHint(dt) {
  let b = null, bd = 9e9; for (const s of OW.S) if (s.t.heart ? owAwake() && !PROG.open.end : owSt(s.id) < 2 && !(s.t.need && !s.t.need())) if (s.d < bd) { bd = s.d; b = s; } if (!b || bd < 2400 && T1.copy(b.p).sub(PL.pos).setY(0).normalize().dot(PL.f) > .5) return; if (OW.calm < 5 || RADIO.q.length || RADIO.t > 0 || (OW.hint -= dt) > 0) return; OW.hint = 48;
  const x = b.p.x - PL.pos.x, z = b.p.z - PL.pos.z, yaw = Math.atan2(PL.f.x, -PL.f.z), a = Math.atan2(x, -z) - yaw, k = (Math.round(a / Math.PI * 4) % 8 + 8) % 8; talk('lam', ['Ngay phía trước', 'Chếch bên phải', 'Bên phải', 'Phía sau, bên phải', 'Sau lưng cậu', 'Phía sau, bên trái', 'Bên trái', 'Chếch bên trái'][k] + (bd > 5500 ? ', xa lắm, ' : ', ') + b.t.see + '.');
}
const owGoal = () => OW.a ? OW.a.t.goal ? OW.a.t.goal(OW.a) || '' : '' : OW.carry ? OW.carry.k == 'kite' ? 'Diều đang bay theo' : 'Quạ Non đang bay theo' : '';
function drawOpen() { const s = OW.a; if (s && s.t.hud && !G.over) s.t.hud(s); }

/* ---------- Sổ bay: bản đồ tự vẽ và những chuyện đã nghe ---------- */
function drawLog() {
  const P = owP(), c = $('owMap'), n = 420, g = c.getContext('2d'), k = n / OW_L; c.width = c.height = n; g.fillStyle = '#2a1734'; g.fillRect(0, 0, n, n); const q = n / OW_C, in_ = (x, z) => P.m[owMod(z) / OW_L * OW_C | 0] >> (owMod(x) / OW_L * OW_C | 0) & 1;
  for (let j = 0; j < OW_C; j++) for (let i = 0; i < OW_C; i++) if (P.m[j] >> i & 1) { const r = g.createRadialGradient((i + .5) * q, (j + .5) * q, 0, (i + .5) * q, (j + .5) * q, q * 1.25); r.addColorStop(0, 'rgb(226 190 138 / .85)'); r.addColorStop(1, 'rgb(226 190 138 / 0)'); g.fillStyle = r; g.fillRect((i - 1) * q, (j - 1) * q, q * 3, q * 3); }
  g.fillStyle = '#5b3b34'; const Z = isl.SIZE, N = OW_L / Z; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) owCell(i, j, (x, z, r) => { if (!in_(x, z)) return; g.beginPath(); g.arc(owMod(x) * k, owMod(z) * k, Math.max(1.6, r * k * 1.3), 0, 7); g.fill(); });
  const H = TALES.find(t => t.heart); g.strokeStyle = 'rgb(120 66 52 / .35)'; g.lineWidth = 1.2; for (const r of [26, 52, 90, 140, 200]) { g.beginPath(); g.arc(H.x * k, H.z * k, r, 0, 7); g.stroke(); }
  g.font = '700 15px Saira, sans-serif'; g.textAlign = 'center'; for (const t of TALES) { const st = t.heart ? P.end ? 2 : owAwake() ? 1 : 0 : P.s[t.id] || 0; if (!st) continue; const x = t.x * k, y = t.z * k; g.fillStyle = st > 1 ? '#e2452c' : '#7a3f8f'; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.strokeStyle = '#fff4de'; g.lineWidth = 2; g.stroke(); const w = g.measureText(t.n).width / 2 + 4, X = clamp(x, w, n - w), Y = y > n - 26 ? y - 12 : y + 21; g.lineWidth = 4; g.strokeStyle = 'rgb(42 23 52 / .8)'; g.strokeText(t.n, X, Y); g.fillStyle = '#fff4de'; g.fillText(t.n, X, Y); }
  if (MI && MI.open) { const x = owMod(PL.pos.x) * k, y = owMod(PL.pos.z) * k; g.save(); g.translate(x, y); g.rotate(Math.atan2(PL.f.x, -PL.f.z)); g.fillStyle = '#fff'; g.strokeStyle = '#2a1734'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -11); g.lineTo(8, 9); g.lineTo(0, 4); g.lineTo(-8, 9); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  const L = TALES.filter(t => t.heart ? P.end : P.s[t.id]).map(t => { const st = t.heart ? P.end : P.s[t.id]; return `<li><b>${t.n}</b><span>${t.log[st] || t.log[1] || 'Chuyện ở đây chưa nghe hết.'}</span></li>`; }); const B = LETTERS.filter((_, i) => P.b >> i & 1); if (B.length) L.push(`<li><b>Chai thư</b>${B.map(x => `<span>${x[2]}</span>`).join('')}</li>`); $('owList').innerHTML = L.join('') || '<li><span>Sổ còn trắng. Bay tới chỗ nào có khói, có đèn, rồi mọi thứ sẽ được ghi lại ở đây.</span></li>';
}
function owBook(on) { $('owBook').hidden = !on; if (on) drawLog(); }
const openText = () => { const P = PROG.open; if (!P || !P.t) return 'Thế giới mở, thấy gì lạ thì bay tới'; const n = owN(); return P.end == 1 ? 'Bay lại vịnh, cửa vẫn mở' : P.end ? 'Trời đã biết trôi' : owAwake() ? 'Giữa vịnh có tiếng trống' : n ? `Đã gỡ ${n} câu chuyện` : 'Bay tiếp chuyến đang dở'; };
// Về nhà: màn kết, vịnh vẫn còn để quay lại
function owLeave() {
  const P = PROG.open, was = P.end; P.end = 1; owStore(); $('oT').textContent = 'Về nhà'; $('oS').hidden = true; $('oD').textContent = `${owFriends()} Phía sau, vịnh khép lại như một mặt trống. Ngoài khơi, mặt trời lên thật.`; $('oC').textContent = was ? '' : 'Đã gỡ ' + owN() + ' câu chuyện'; $('oQ').hidden = true; $('oL').textContent = (G.notes || []).slice(0, 3).join('. '); G.notes = []; $('oL').hidden = !$('oL').textContent; $('revive').hidden = true; $('again').textContent = 'Quay lại vịnh'; $('again').onclick = () => { const h = TALES.find(t => t.heart); OW.go = { x: h.x, z: h.z + 2600 }; begin(false, null, 'open'); }; $('swap').onclick = () => openHangar({ mi: 'open' }); $('share').onclick = () => shareCard('Về nhà', `Vịnh Thất Lạc: gỡ ${owN()} câu chuyện`); $('home').textContent = 'Về sân bay'; $('home').onclick = () => show('menu'); show('over'); SND.mood(0);
}
