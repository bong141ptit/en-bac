'use strict';
/* Tác dụng riêng của linh kiện Huyền thoại, nằm ở hero().fx[mã món]. Chỉ số cộng thêm vẫn ở ITEMS trong gear.js. */
const LEGEND = {
  e3: 'Tăng tốc thì để lại vệt plasma đốt kẻ bám đuôi', g3: 'Đạn trúng là địch bốc cháy ba giây', m3: 'Tên lửa nổ tách thành ba đầu đạn nhỏ',
  a3: 'Cứ 14 giây tự chặn trọn một đòn', w3: 'Cua gắt không bị mất tốc độ', c3: 'Tung chiêu xong, hỏa lực gấp đôi bốn giây'
};
const LG = { qs: 0, pl: 0, tr: [] };
function clearLegend() { LG.qs = 0; LG.pl = 0; LG.tr = []; }
const fxOf = hi => { const o = {}; for (const id of Object.values(fitted(hi))) if (LEGEND[id] && BAG.own[id]) o[id] = 1; return o; };
function burnFoe(e) { if (hero().fx.g3 && alive(e) && !e.shield) e.burn = 3; }
function splitMissile(m) { // gọi khi tên lửa của người chơi nổ trúng đích
  if (!m.one || !hero().fx.m3) return; const p = m.p.clone(), was = m.tgt; queue.push({ t: 0, f() {
    const t = ents.filter(e => alive(e) && !e.dead && !e.shield && !e.veil && e.pos.distanceTo(p) < 900).sort((a, b) => (a === was) - (b === was) || a.pos.distanceTo(p) - b.pos.distanceTo(p));
    for (let i = 0; i < 3; i++) { const r = rdir(); launch(p, v3(r[0], Math.abs(r[1]) + .3, r[2]), t.length ? t[i % t.length] : null, false, 260, { dmg: 20 * hero().dmg, turn: 6, coast: .18, l: 2.4, fire: true }); missiles.at(-1).m.scale.setScalar(.7); }
  } });
}
// Khiên lượng tử: trả về true nếu đòn này đã bị chặn
function quantum(n) {
  if (!hero().fx.a3 || LG.qs > 0 || n < 3 || G.free) return false; LG.qs = 14; PL.inv = Math.max(PL.inv, .5); SND.play('lantern'); pop(PL.pos, 'Khiên lượng tử');
  for (let i = 0; i < 26 * FX.scale; i++) { const r = rdir(); puff(PL.pos.x + r[0] * 9, PL.pos.y + r[1] * 9, PL.pos.z + r[2] * 9, PL.vel.x + r[0] * 14, PL.vel.y + r[1] * 14, PL.vel.z + r[2] * 14, .5, 2.4, .3, GLOW, 1.2, 3.6, 7, 1, 0); } puff(PL.pos.x, PL.pos.y, PL.pos.z, PL.vel.x, PL.vel.y, PL.vel.z, .4, 6, 34, RING, 1.4, 3, 6, .9); return true;
}
function updateLegend(dt) {
  LG.qs -= dt; const f = hero().fx;
  for (const e of ents) if (e.burn > 0 && alive(e) && !e.dead) { e.burn -= dt; if (Math.random() < dt * 34 * FX.scale) puff(e.pos.x + rnd(-2, 2), e.pos.y + rnd(-1, 1), e.pos.z + rnd(-2, 2), e.vel.x * .85, e.vel.y * .85 + 4, e.vel.z * .85, rnd(.4, .8), 3, 8, FIRE, .3, .16, .1, .9, 1.6, 3); e.burnT = (e.burnT || 0) + dt; if (e.burnT > .4) { e.burnT = 0; damage(e, 3.4); } }
  if (f.e3 && PL.bk > .5 && !G.over) { if ((LG.pl -= dt) < 0) { LG.pl = .05; LG.tr.push({ p: PL.pos.clone().addScaledVector(PL.f, -12), t: 1.5 }); } if (Math.random() < dt * 50 * FX.scale) puff(PL.pos.x - PL.f.x * 14 + rnd(-1.5, 1.5), PL.pos.y - PL.f.y * 14 + rnd(-1, 1), PL.pos.z - PL.f.z * 14 + rnd(-1.5, 1.5), rnd(-6, 6), rnd(-6, 6), rnd(-6, 6), rnd(.8, 1.4), 3.4, .5, GLOW, .7, 2.4, 6.5, .9, 0); }
  if (LG.tr.length) { LG.tr = LG.tr.filter(q => (q.t -= dt) > 0); for (const e of ents) if (alive(e) && !e.dead && !e.shield && !e.par && e.pos.distanceTo(PL.pos) < 900 && LG.tr.some(q => q.p.distanceToSquared(e.pos) < 2500)) { damage(e, 60 * dt); if (Math.random() < dt * 14) spark(e.pos, e.vel, 5, 50, .4); } }
}
