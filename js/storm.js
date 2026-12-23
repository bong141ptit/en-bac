'use strict';
/* Tuyệt chiêu của Chèo Bẻo: tia sét phóng từ mũi, nhảy qua từng chiếc địch gần nhau. Chiếc bị giật mất lái một lúc, tên lửa đang bay gần đó tịt ngòi. */
const BOLT = { L: [], t: 0, n: 0, hit: [] };
function clearBolt() { BOLT.L.length = 0; BOLT.t = BOLT.n = 0; }
function callBolt(again) {
  const sl = hero().sl, B = BOLT, max = sl ? 12 : 8, L = [], c = PL.pos.clone(); let from = null;
  while (L.length < max) { let b = null, bd = from ? 1100 : 1900; for (const e of ents) { if (!alive(e) || e.dead || e.shield || e.veil || L.includes(e)) continue; const d = e.pos.distanceTo(c) * (from || inFront(e, .5) ? 1 : 1.5); if (d < bd) { bd = d; b = e; } } if (!b) break; L.push(b); from = b; c.copy(b.pos); }
  B.L = L.map((e, i) => ({ e, p: e.pos.clone(), at: i * .07, done: false })); B.t = 1.05; B.n = 0; G.white = Math.max(G.white, calm ? .05 : .12); G.shake = Math.max(G.shake, calm ? 0 : .6); SND.play('zap'); if (sl > 1 && !again) queue.push({ t: 1.6, f() { if (!G.over) callBolt(true); } });
  for (const m of missiles) if (m.foe && m.p.distanceTo(PL.pos) < 1100) m.t = m.l; if (!L.length) { const a = PL.pos.clone().addScaledVector(PL.f, 700); B.L = [{ e: null, p: a, at: 0, done: true }]; }
}
// Sét vẽ trên lớp chữ (2D) nên nét rõ trên cả trời sáng: quầng xanh, viền xanh đậm rồi lõi trắng; cứ một phần hai mươi giây đổi dáng
function boltPath(ax, ay, bx, by, seed) {
  const L = [[ax, ay]], d = Math.hypot(bx - ax, by - ay), n = clamp(d / 16 | 0, 3, 22), px = -(by - ay) / (d || 1), py = (bx - ax) / (d || 1); let w = 0;
  for (let i = 1; i < n; i++) { const t = i / n; w = w * .2 + (hash(i, seed, 3) - .5) * Math.min(46, 8 + d * .16); L.push([lerp(ax, bx, t) + px * w * Math.sin(t * 3.14), lerp(ay, by, t) + py * w * Math.sin(t * 3.14)]); } L.push([bx, by]); return L;
}
const boltStroke = (P, k, w) => { for (const [c, z, al] of [['#2f7dff', w * 5, .28], ['#1c4fe0', w * 2.3, .75], ['#f2fbff', w, 1]]) { hx.strokeStyle = c; hx.lineWidth = z; hx.globalAlpha = al * k; hx.beginPath(); P.forEach((q, i) => i ? hx.lineTo(q[0], q[1]) : hx.moveTo(q[0], q[1])); hx.stroke(); } };
function boltDraw(p, q, k, sd) { // sét nối hai điểm trong không gian, cắt bớt phần nằm sau máy quay
  const f = cam.getWorldDirection(v3()), a = p.clone(), b = q.clone(), da = a.clone().sub(cam.position).dot(f), db = b.clone().sub(cam.position).dot(f); if (da < 12 && db < 12) return; if (da < 12) a.lerp(b, (12 - da) / (db - da)); if (db < 12) b.lerp(a, (12 - db) / (da - db)); const u = scr(a), v = scr(b); hx.save(); hx.lineJoin = 'miter'; hx.lineCap = 'round'; boltStroke(boltPath(u.x, u.y, v.x, v.y, sd), clamp(k, 0, 1), H < 250 ? 1.8 : 2.8); hx.restore();
}
function drawBolt() {
  const B = BOLT; if (!(B.t > 0) || !B.L.length) return; const o = scr(T1.copy(PL.pos).addScaledVector(PL.f, 9).clone()); let a = o; const sd = G.t * 20 | 0; hx.save(); hx.lineJoin = 'miter'; hx.lineCap = 'round';
  B.L.forEach((s, i) => { if (B.n < s.at) return; const b = scr(s.p), k = clamp(1 - (B.n - s.at) / .85, 0, 1) * (.7 + .3 * hash(i, sd, 8)); if (k > 0 && !a.b && !b.b) { const P = boltPath(a.x, a.y, b.x, b.y, sd + i * 31); boltStroke(P, k, H < 250 ? 1.5 : 2.4); for (let q = 3; q < P.length - 1; q += 5) { const [x, y] = P[q], an = hash(q, sd, i) * 6.283, l = 14 + hash(q, i, sd) * 34; boltStroke(boltPath(x, y, x + Math.cos(an) * l, y + Math.sin(an) * l, sd + q), k * .7, .9); } } a = b; }); hx.restore();
}
function updateBolt(dt) {
  const B = BOLT; if (!(B.t > 0)) return; B.t -= dt; B.n += dt; const o = v3().copy(PL.pos).addScaledVector(PL.f, 9);
  for (const s of B.L) {
    if (B.n < s.at) break; if (s.e && alive(s.e)) s.p.copy(s.e.pos); 
    if (!s.done) { s.done = true; const e = s.e, p = s.p; if (alive(e) && !e.dead) { puff(p.x, p.y, p.z, e.vel.x, e.vel.y, e.vel.z, .5, 14, 60, RING, 1.6, 3, 7, .9, 0); spark(p, e.vel, 14, 90, .5); snd3('hit', p, 1, 3000); const big = isBoss(e) || e.par || e.kind == 'ship'; if (isJet(e) && e.side && !e.rail) { e.st = 'brk'; e.t = 3.2; e.side.set(rnd(-1, 1), rnd(-.6, .2), rnd(-1, 1)).normalize(); e.gun = 3; e.mis = Math.max(e.mis || 0, 5); } damage(e, (big ? 170 : 120) * hero().dmg * (e.smith ? .5 : 1)); } }
  }
  if (Math.random() < dt * 50) puff(o.x, o.y, o.z, PL.vel.x, PL.vel.y, PL.vel.z, .12, 9, 3, GLOW, 2, 4, 9, .9, 0);
}
