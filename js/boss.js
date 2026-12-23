'use strict';
/* Đòn riêng của trùm. Đòn nào cũng báo trước hơn một giây để người chơi kịp né:
   Quạ Chúa: Bão lông vũ (quạt đạn chậm), Tia Hắc Nhật (kẻ một đường đỏ rồi bắn dọc đường đó).
   Pháo đài: Mưa pháo (đánh dấu các điểm trước mũi máy bay rồi nổ). */
const BW = { t: 0, s: '' };
const warnB = (s, t) => { BW.s = s; BW.t = t; SND.play('charge'); };
const lineHit = (p, o, d, L) => { const w = p.clone().sub(o), k = clamp(w.dot(d), 0, L); return w.addScaledVector(d, -k).length(); };
function updateBoss(e, dt) {
  if (G.over || (MI && MI.end)) { e.at = null; return; } const near = e.pos.distanceTo(PL.pos), two = ents.filter(x => x.kind == 'king' && !x.dead).length > 1 ? 1.5 : 1;
  if (e.cd === undefined) e.cd = e.kind == 'king' ? rnd(6, 10) * two : 9;
  if (!e.at) {
    if (e.parts && !e.parts.some(p => p.kind == 'engine' && p.hp <= 0)) return; // còn đủ bốn động cơ thì chưa tung đòn này
    if ((e.cd -= dt) > 0 || near > 2300 || near < 260 || PL.cloak > 0 || ents.some(x => x !== e && x.at && !x.dead)) return;
    e.cd = rnd(13, 18) * two / Math.sqrt(D().aim); e.nx = !e.nx;
    if (e.kind == 'isle' && e.nx) { e.at = { k: 'scan', t: 0, s: Math.random() < .5 ? -1 : 1 }; warnB('Tia quét ngang, đổi độ cao ngay', 1.6); return; }
    if (e.kind != 'king') { e.at = { k: 'rain', t: 0, p: [] }; warnB('Mưa pháo, đổi hướng ngay', 1.7); const q = PL.f.clone(); for (let i = 0; i < 9; i++) { const l = 1.7 * PL.spd + (i ? (i / 8 - .35) * 420 : 0); e.at.p.push(PL.pos.clone().addScaledVector(q, l).addScaledVector(PL.r, i ? rnd(-130, 130) : 0).addScaledVector(PL.u, i ? rnd(-90, 90) : 0)); } }
    else if (near < 1150 && (e.nx || Math.random() < .3)) { e.at = { k: 'fan', t: 0, n: 0 }; warnB('Bão lông vũ, lộn vòng để né', 1.3); }
    else { e.at = { k: 'ray', t: 0, d: v3(), q: PL.pos.clone().addScaledVector(PL.vel, 1.55) }; warnB('Tia Hắc Nhật, rời khỏi đường đỏ', 1.5); }
    return;
  }
  const a = e.at; a.t += dt; const S = FX.scale; if (a.k == 'scan') return isleScan(e, a, dt);
  if (a.k == 'fan') {
    if (a.t < 1.3) { if (Math.random() < dt * 60 * S) { const r = rdir(); puff(e.pos.x + r[0] * 46, e.pos.y + r[1] * 46, e.pos.z + r[2] * 46, e.vel.x - r[0] * 90, e.vel.y - r[1] * 90, e.vel.z - r[2] * 90, .45, 4, .6, GLOW, 6, 1, .5, 1); } return; }
    if (a.t - 1.3 > a.n * .3) { const o = e.pos.clone().addScaledVector(e.d, 14), w = PL.pos.clone().addScaledVector(PL.vel, o.distanceTo(PL.pos) / 520).sub(o).normalize(), ax = v3().crossVectors(w, UP).normalize().applyAxisAngle(w, Math.PI / 2 + a.n * .5); for (let i = -3; i <= 3; i++) { shoot(o, w.clone().applyAxisAngle(ax, i * .055).multiplyScalar(520), 3, true); shots.at(-1).big = true; } puff(o.x, o.y, o.z, e.vel.x, e.vel.y, e.vel.z, .2, 6, 26, RING, 5, 1, .5, .8); snd3('egun', o, 1, 3000); if (++a.n > 4) e.at = null; } return;
  }
  if (a.k == 'ray') {
    const L = 3000, o = e.pos; if (a.t < .7) a.q.copy(PL.pos).addScaledVector(PL.vel, 1.55 - a.t); a.d.copy(a.q).sub(o).normalize(); const end = v3().copy(o).addScaledVector(a.d, L);
    if (a.t < 1.5) { const k = a.t / 1.5; streak(o, end, .5 + k * .5, 3 + k * 4, .3, .25, .35 + .3 * k); streak(end, o, .5 + k * .5, 3 + k * 4, .3, .25, .35 + .3 * k); return; }
    if (!a.f) { a.f = 1; snd3('boom', o, 1, 6000); SND.play('ray'); G.shake = Math.max(G.shake, .35); }
    const w = 7 * (1 - clamp((a.t - 1.5) / .55, 0, 1)); streak(o, end, w, 9, 1.4, .7, 1); streak(end, o, w, 9, 1.4, .7, 1); streak(o, end, w * .4, 9, 7, 6, 1); streak(end, o, w * .4, 9, 7, 6, 1);
    if (!a.h && lineHit(PL.pos, o, a.d, L) < 17 && PL.inv <= 0) { a.h = 1; hitFrom(a.d); hurt(16); } if (a.t > 2.05) e.at = null; return;
  }
  if (a.k == 'rain') {
    if (a.t < 1.7) { if ((a.e = (a.e || 0) - dt) < 0) { a.e = .22; for (const p of a.p) puff(p.x, p.y, p.z, 0, 0, 0, .3, 58, 26 + 26 * (1 - a.t / 1.7), RING, 6, 1.2, .5, .75); } return; }
    a.p.forEach((p, i) => queue.push({ t: i * .05, f() { explode(p, v3(), 1.1, { clean: true }); snd3('boom', p, .8, 3000); if (p.distanceTo(PL.pos) < 52 && PL.inv <= 0) { hurt(8); PL.inv = .5; } } })); e.at = null;
  }
}
function drawBoss(dt, y, z) { if (!(BW.t > 0)) return; BW.t -= dt; const x = W / 2 - (isTouch && H < 250 ? 24 : 0), w = BW.s.length * z * .56 + 24; hx.fillStyle = 'rgb(30 10 34/.62)'; hx.fillRect(x - w / 2, y - z * 1.15, w, z * 1.7); hx.globalAlpha = .75 + .25 * Math.sin(G.t * 18); txt(BW.s, x, y, z, WARN, 'center'); hx.globalAlpha = 1; }
