'use strict';
/* Biến cố giữa trận: mưa sao băng, vòi rồng, thả hàng tiếp tế. Chỉ xuất hiện ở vô tận và Tuần tra, mỗi lúc một thứ.
   Sao băng vẽ bằng hạt và vệt sáng có sẵn; vòi rồng là một cột phễu có vân xoáy, dùng chung hình khối và vật liệu. */
const EVENTS = {
  meteor: { n: 'Mưa sao băng', s: 'Né vệt lửa, địch trúng cũng cháy', d: 24, who: ['lam', 'Trời ơi, sao băng! Dụ chúng bay vào đó đi!'] },
  spout: { n: 'Vòi rồng', s: 'Đừng bay sát, dụ địch vào thì được', d: 40, who: ['seu', 'Vòi rồng! Lượn vòng ngoài thôi, gió trong đó bẻ gãy cánh đấy.'] },
  gift: { n: 'Hàng tiếp tế', s: 'Bay qua các khối sáng để nhận', d: 1, who: ['lam', 'Dân làng thả đồ tiếp tế cho cậu kìa! Phía trước!'] }
};
const EV = { k: null, t: 0, w: 0, L: [], hurt: 0 };
const SPOUT_H = 1500, spoutR = h => 18 + h * h * 150; // h: 0 ở mặt biển, 1 ở chân mây
function spoutMesh() {
  if (!EV.geo) {
    const P = []; for (let i = 0; i <= 22; i++) P.push(new THREE.Vector2(spoutR(i / 22), i / 22 * SPOUT_H)); EV.geo = new THREE.LatheGeometry(P, 28);
    EV.mat = shader({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uA: { value: 0 } },
      vertexShader: 'varying vec2 q; varying vec3 n,e; uniform float uT; void main(){ q=uv; vec3 p=position; float h=uv.y; p.x+=sin(h*5.+uT*1.3)*26.*h; p.z+=cos(h*4.+uT*1.1)*22.*h; n=normalize(vec3(position.x,0.,position.z)); vec4 w=modelMatrix*vec4(p,1.); e=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }',
      fragmentShader: `varying vec2 q; varying vec3 n,e; uniform sampler2D uWave; uniform float uT,uA;${SKY} void main(){ float a=texture2D(uWave,vec2(q.x*2.-uT*.55+q.y*1.4,q.y*1.1-uT*.10)).a*.6+texture2D(uWave,vec2(q.x*5.-uT*.9+q.y*3.,q.y*2.6)).a*.4; float f=abs(dot(n,normalize(vec3(e.x,0.,e.z)))); float o=smoothstep(.28,.72,a)*.55+.38; o*=smoothstep(.0,.55,f)*smoothstep(0.,.03,q.y)*(1.-smoothstep(.72,1.,q.y)); vec3 c=mix(vec3(.17,.16,.24),vec3(.62,.62,.70),smoothstep(.3,.8,a)); c*=mix(vec3(.75,.62,.72),vec3(1.05),uDay); gl_FragColor=vec4(c,o*uA); }` });
  }
  const m = new THREE.Mesh(EV.geo, EV.mat); m.renderOrder = 4; scene.add(m); return m;
}
function clearEvent() { for (const s of EV.L) if (s.m) scene.remove(s.m); EV.k = null; EV.t = EV.w = EV.hurt = 0; EV.L = []; }
// Hẹn một biến cố sau vài giây, để tiêu đề của đợt kịp tắt
function maybeEvent(p, kind) {
  if (EV.k || Math.random() > p) return; const L = Object.keys(EVENTS), k = kind || L[Math.random() * L.length | 0];
  queue.push({ t: 7, f() { if (!G.over && !EV.k && !(MI && MI.end) && !ents.some(isBoss)) startEvent(k); } });
}
function startEvent(k) {
  const v = EVENTS[k]; clearEvent(); EV.k = k; EV.t = v.d; say(v.n, v.s, 3); SND.play(k == 'gift' ? 'lantern' : 'thunder', { v: .6 }); talk(...v.who); const f = PL.f.clone().setY(0).normalize(), r = v3(-f.z, 0, f.x);
  if (k == 'spout') for (let i = 0; i < 3; i++) { const p = PL.pos.clone().addScaledVector(f, 1000 + i * 650).addScaledVector(r, (i - 1) * 620 + rnd(-160, 160)); EV.L.push({ x: p.x, z: p.z, a: rnd(6.28), v: rnd(-9, 9), u: rnd(-9, 9), s: 0, m: spoutMesh() }); }
  if (k == 'gift') ['hp', 'mis', 'pow', 'sp'].forEach((d, i) => putDrop(d, PL.pos.clone().addScaledVector(f, 850 + i * 170).addScaledVector(r, Math.sin(i * 1.3) * 90).setY(clamp(PL.pos.y + 90 - i * 20, 200, 1700))));
}
function meteorDrop() {
  // Phần lớn rơi quanh đường bay, thỉnh thoảng nhằm đúng một chiếc địch cho vui mắt
  const foe = Math.random() < .3 && ents.filter(e => alive(e) && !e.dead && !e.par && isJet(e))[0], v = v3(rnd(-60, 60), -rnd(300, 380), rnd(-60, 60)), h = 850, at = foe ? foe.pos.clone().addScaledVector(foe.vel, h / -v.y) : PL.pos.clone().addScaledVector(PL.f, rnd(350, 1500)).addScaledVector(PL.r, rnd(-620, 620));
  EV.L.push({ p: at.addScaledVector(v, h / v.y), v, s: rnd(.8, 1.5), t: 0 });
}
function updateEvent(dt) {
  if (!EV.k) return; if (EV.t > 0) EV.t -= dt; if (EV.t <= 0 && !EV.L.length) return clearEvent();
  if (EV.k == 'meteor') {
    if (EV.t > 0 && (EV.w -= dt) < 0) { EV.w = rnd(.35, .8); meteorDrop(); }
    EV.L = EV.L.filter(m => {
      m.t += dt; m.p.addScaledVector(m.v, dt); const { x, y, z } = m.p, s = m.s; streak(m.p, T1.copy(m.p).addScaledVector(m.v, -.16), 5 * s, 7, 3.4, 1.1); puff(x, y, z, 0, 0, 0, .09, 26 * s, 20 * s, GLOW, 6, 2.6, .8, .9);
      if (Math.random() < dt * 55 * FX.scale) puff(x + rnd(-3, 3), y + rnd(4), z + rnd(-3, 3), m.v.x * .1, m.v.y * .08, m.v.z * .1, rnd(1, 2.2), 4 * s, 15 * s, Math.random() < .4 ? FIRE : SMOKE, .3, .22, .24, .7, 1, 3);
      const d = m.p.distanceTo(PL.pos); if (d < 60 && !m.wh) { m.wh = 1; SND.play('fly'); G.shake = Math.max(G.shake, .3); } let hit = null; for (const e of ents) if (alive(e) && !e.dead && !e.par && e.pos.distanceTo(m.p) < e.r + 26 * s) { hit = e; break; }
      if (hit) { damage(hit, isBoss(hit) ? 40 : 120); if (hit.dead) praise('Sao băng rơi trúng', 80); } else if (d < 17 + 6 * s && !G.over) hurt(16, 'star'); else if (y > 4 && !islandHit(m.p, 2)) return true;
      explode(m.p, m.v.clone().multiplyScalar(-.05), 1.1 * s, { clean: !hit }); if (y < 12) splash(x, z, 1.4 * s); snd3('boom', m.p, .7, 2600); return false;
    });
  } else if (EV.k == 'spout') {
    EV.hurt -= dt; const k = clamp(EV.t / 3, 0, 1); EV.mat.uniforms.uA.value = Math.min(1, (EVENTS.spout.d - EV.t) / 2.5) * k;
    for (const s of EV.L) {
      s.s = Math.min(1, s.s + dt * .5) * (EV.t > 0 ? 1 : 0); s.x += s.v * dt; s.z += s.u * dt; s.a += dt * 3.4; const far = Math.hypot(s.x - PL.pos.x, s.z - PL.pos.z), a = s.s * k; s.m.position.set(s.x, 0, s.z);
      if (far > 1500 && T1.set(s.x - PL.pos.x, 0, s.z - PL.pos.z).dot(PL.f) < 0) { const f = PL.f.clone().setY(0).normalize(), o = rnd(-900, 900); s.x = PL.pos.x + f.x * 2400 - f.z * o; s.z = PL.pos.z + f.z * 2400 + f.x * o; continue; } // tụt lại quá xa thì dời ra phía trước, ngoài tầm sương
      for (let i = 0, n = Math.max(1, Math.round(dt * 26 * FX.scale)); i < n; i++) { const h = Math.random() ** 1.3, y = h * SPOUT_H, R = spoutR(h) + 8, b = rnd(6.28), sx = Math.sin(h * 5 + s.a * .4) * 22 * h; puff(s.x + sx + Math.cos(b) * R, y, s.z + Math.sin(b) * R, -Math.sin(b) * 60, rnd(20, 60), Math.cos(b) * 60, rnd(.9, 1.6), 14 + 22 * h, 26 + 42 * h, SMOKE, .74, .80, .86, .5 * a, .4, 0); }
      if (Math.random() < dt * 40 * FX.scale) { const b = rnd(6.28); puff(s.x + Math.cos(b) * 26, 3, s.z + Math.sin(b) * 26, Math.cos(b) * 34, rnd(24, 60), Math.sin(b) * 34, 1.3, 7, 26, SMOKE, .95, .98, 1, .7 * a, .9, -26); }
      const rad = y => 25 + spoutR(clamp(y / SPOUT_H, 0, 1)); if (PL.pos.y < SPOUT_H && !G.over) { const near = rad(PL.pos.y), q = 1 - (far - near) / 230; if (q > 0) { PL.pos.x += (s.z - PL.pos.z) / far * 34 * Math.min(1, q) * dt * a; PL.pos.z -= (s.x - PL.pos.x) / far * 34 * Math.min(1, q) * dt * a; G.shake = Math.max(G.shake, .28 * Math.min(1, q) * a); if (far < near && EV.hurt <= 0) { EV.hurt = .5; hurt(6); } } }
      for (const e of ents) if (alive(e) && !e.dead && !e.par && isJet(e) && !isBoss(e) && e.pos.y < SPOUT_H && Math.hypot(e.pos.x - s.x, e.pos.z - s.z) < rad(e.pos.y)) { damage(e, 70 * dt); if (e.dead) praise('Vòi rồng cuốn mất', 80); }
    }
    if (EV.t <= 0) clearEvent();
  }
}
