'use strict';
/* Quạ Vàng: chiếc máy bay chở của, thỉnh thoảng bay ngang trận đánh. Nó không bắn, chỉ lạng lách bỏ chạy rồi chuồn sau một lúc.
   Không tính vào số địch phải hạ, nên bỏ qua cũng không sao. */
const GOLD_T = 36, GOLD_XU = 120;
function maybeGold(p) {
  if (G.free || G.mod || Math.random() > p || ents.some(e => e.gold)) return; const a = PL.f.clone().setY(0).normalize().applyAxisAngle(UP, rnd(-.7, .7)), at = PL.pos.clone().addScaledVector(a, 1100); at.y = clamp(PL.pos.y + rnd(60, 220), 450, 1700);
  const e = spawn('ace', at, a.clone().applyAxisAngle(UP, rnd(-.6, .6)), 'gold'); Object.assign(e, { gold: true, name: 'Quạ Vàng', hp: 280 * D().hp * (1 + G.loop * .25), sc: 600, left: GOLD_T, wy: 0, wt: 0 }); e.max = e.hp;
  queue.push({ t: 2.5, f() { if (alive(e) && !G.over) { G.note = { s: 'Quạ Vàng xuất hiện, hạ nó lấy ' + GOLD_XU + ' xu', t: 5 }; SND.play('lantern'); if (!RADIO.q.length) talk('lam', 'Có chiếc sơn vàng chở đầy của kìa! Hạ nó trước khi nó chuồn!'); } } });
}
function goldFly(e, want, d, dt) {
  e.left -= dt; e.gun = e.mis = 9; e.burst = 0; if ((e.wt -= dt) < 0) { e.wt = rnd(1.1, 2.4); e.wy = rnd(-1.1, 1.1); }
  want.copy(e.pos).sub(PL.pos).setY(0).normalize().applyAxisAngle(UP, e.wy * (d < 900 ? 1 : .5)); want.y = clamp((950 - e.pos.y) / 900, -.35, .35) + Math.sin(G.t * 1.9) * .28; if (d > 1500) want.addScaledVector(PL.r, Math.sin(G.t * .5)).normalize();
  if (Math.random() < dt * 40 * FX.scale) puff(e.pos.x, e.pos.y, e.pos.z, rnd(-6, 6), rnd(-10, 4), rnd(-6, 6), rnd(.6, 1.3), 1.6, .2, GLOW, 6, 3.8, .9, .9, 1, -6);
  if (e.left < 0 && d > 350) { puff(e.pos.x, e.pos.y, e.pos.z, 0, 0, 0, .6, 8, 90, RING, 5, 3.4, 1, .9); G.note = { s: 'Quạ Vàng đã chuồn mất', t: 3 }; rm(e); }
}
function goldDown(e) { ev('gold'); pay(GOLD_XU); praise('Bắt được Quạ Vàng', 500, .5); note('Hạ Quạ Vàng, +' + GOLD_XU + ' xu'); G.slow = Math.max(G.slow, .7); for (let i = 0; i < 60 * FX.scale; i++) { const r = rdir(), k = rnd(20, 110); puff(e.pos.x, e.pos.y, e.pos.z, e.vel.x * .4 + r[0] * k, e.vel.y * .4 + r[1] * k, e.vel.z * .4 + r[2] * k, rnd(.9, 2), 2.4, .3, GLOW, 7, 4.4, 1, 1, 1.4, -18); } }
