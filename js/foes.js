'use strict';
/* Hai loại Quạ có mẹo riêng, vẫn là kind 'jet' nên dùng chung cách bay, cách đếm và điểm.
   Quạ Khiên: tấm khiên chặn mọi đạn và tên lửa tới từ phía trước, phải bám đuôi mới bắn thủng. Tuyệt chiêu xuyên được khiên.
   Quạ Đêm: tàng hình lúc rình mồi, không khóa được; hiện ra khi nổ súng, khi trúng đạn hoặc khi ở sát bên. Vệt khói cánh luôn lộ. */
const VARI = {
  guard: { geo: 'guard', n: 'Quạ Khiên', hp: 1.15, sc: 350, tip: 'Quạ Khiên chặn được đạn từ phía trước. Vòng ra sau lưng nó mà bắn!', s: 'Quạ Khiên: bắn từ phía sau' },
  night: { geo: 'night', n: 'Quạ Đêm', hp: .85, sc: 350, tip: 'Quạ Đêm biết tàng hình! Nhìn vệt khói cánh, nó nổ súng là hiện hình.', s: 'Quạ Đêm: nhìn vệt khói cánh' }
};
function spawnVar(k, p, d) {
  const v = VARI[k], e = spawn('jet', p, d, v.geo); e.name = v.n; e.sc = v.sc; e.max = e.hp *= v.hp; e[k] = true;
  if (k == 'guard') { const s = new THREE.Mesh(GEO.cap, MAT.cap); s.renderOrder = 7; s.onBeforeRender = () => { MAT.cap.uniforms.h.value = Math.max(0, (e.gh || 0) - G.t) * 4; MAT.cap.uniforms.t.value = G.t; MAT.cap.uniformsNeedUpdate = true; }; e.m.add(s); e.cap = s; } else { e.show = 2.5; e.hid = 0; }
  const T = PROG.tips = PROG.tips || {}; if (!T[k]) { T[k] = 1; G.dirty = true; talk('lam', v.tip); } else if (G.seen != k + G.t) { G.seen = k + G.t; G.note = { s: v.s, t: 5 }; } return e;
}
// Đạn bay theo hướng d có bị khiên trước mũi chặn không
function capHit(e, d, p) {
  if (!e.guard || d.dot(e.d) > -.3) return false; if ((e.gh || 0) < G.t) snd3('hit', p, .5, 1500); e.gh = G.t + .25; G.hitS = .15;
  puff(p.x, p.y, p.z, e.vel.x, e.vel.y, e.vel.z, .2, 3, 13, RING, 1, 3, 7, .9); if ((e.gn = (e.gn || 0) + 1) % 14 == 0) pop(p, 'Khiên chặn'); return true;
}
function nightFly(e, d, dt) {
  if (e.burst > 0 || e.hitT > 0 || d < 240) e.show = Math.max(e.show, 2.6); e.show -= dt; if (e.show > 0) e.hid = 0; else if ((e.hid += dt) > 8) e.show = 3; // không trốn quá tám giây
  const v = e.show <= 0; if (v == !!e.veil) return; e.veil = v; const [b, ...r] = e.m.children; b.material = v ? MAT.veil : MAT.dull; b.renderOrder = v ? 6 : 0; for (const x of r) x.visible = !v; if (v && PL.tgt === e) { PL.tgt = null; PL.lock = 0; }
  puff(e.pos.x, e.pos.y, e.pos.z, e.vel.x, e.vel.y, e.vel.z, .4, v ? 34 : 6, v ? 4 : 40, RING, 2.4, 1.4, 5, .7);
}
function foeArt() { // gọi sau khi có GEO, MAT
  GEO.guard = jetGeo({ c: ['#2f4a63', '#182836', '#5fd4f5', '#c9f2ff'], span: 7.6, sweep: 1.2, tail: 'II', w: 1.3, tipY: -.3 });
  GEO.night = jetGeo({ c: ['#2a1f4d', '#130d28', '#9a6bff', '#e6d8ff'], span: 7.4, sweep: 6.4, tail: 'V', w: .95, tipY: .2 });
  GEO.cap = new THREE.SphereGeometry(9, 26, 12, 0, 6.2832, 0, .95); GEO.cap.rotateX(-Math.PI / 2);
  MAT.veil = new THREE.MeshBasicMaterial({ color: '#8f7bff', transparent: true, opacity: .13, depthWrite: false, blending: THREE.AdditiveBlending });
  MAT.cap = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { h: { value: 0 }, t: { value: 0 } },
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 p;uniform float h,t;void main(){float r=length(p.xy)/7.32;vec2 s=vec2(1.,1.732),q=p.xy*.62,A=mod(q,s)-s*.5,B=mod(q+s*.5,s)-s*.5,c=abs(dot(A,A)<dot(B,B)?A:B);float g=smoothstep(.40,.49,max(c.x*.5+c.y*.866,c.x));float e=smoothstep(.72,1.,r);float a=.05+g*.12+e*.55+h*(.45+g*.5);a*=.85+.15*sin(t*5.+r*9.);gl_FragColor=vec4(vec3(.5,1.7,3.4)*a,a);}' });
}
