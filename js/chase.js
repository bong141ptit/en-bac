'use strict';
/* Chương 7, Rượt trong hẻm đá: bay luồn trong Hẻm Gió nhưng có súng, địch chạy phía trước, lao ngược chiều hoặc đuổi sau lưng.
   Địch bay theo "ray": e.rail giữ vị trí dọc hẻm (s, mét), lệch ngang x và độ cao y, nên không bao giờ đâm vách.
   Bước của nhiệm vụ: run (bay qua số mét) | chase (các tốp [loại, số chiếc, kiểu]) | smith (trùm, hệ số máu).
   Kiểu: mặc định vọt lên từ sau lưng rồi chạy phía trước, 'tail' bám đuôi một lúc rồi mới vượt, 'face' lao ngược chiều. */
CHAP.push('Lối tắt trong đá');
MIS.push(
  { n: 'Lối tắt của kẻ trộm', ch: 6, th: 0, day: .5, zone: 0, can: 701, par: 75, b: 'Có kẻ chở sắt vụn của Đảo Sắt đi trong đêm. Đường hắn đi không có trên bản đồ, vì nó nằm trong một hẻm đá.', out: ['lam', 'Trong khoang tụi nó toàn bản vẽ. Có người đang định đóng một thứ nữa.'], steps: [
    { run: 1500, g: 'Vào hẻm', say: [['lam', 'Hẻm này hẹp lắm. Tôi mất ra đa rồi, cậu nhìn bằng mắt nhé.'], ['seu', 'Đừng nhìn vách đá. Nhìn vào chỗ cháu muốn tới.']] },
    { chase: [['drone', 4, 'face'], ['drone', 5, 'face']], g: 'Phá hàng rào Quạ con', say: [['lam', 'Quạ con bay ngược chiều! Bắn từ xa đi!']] },
    { chase: [['jet', 1], ['jet', 2], ['jet', 3]], g: 'Hạ xe chở hàng', say: [['seu', 'Chúng nó vọt qua đầu cháu kìa. Bám theo!'], ['lam', 'Vừa lái vừa bắn, cậu làm được mà.']] },
    { chase: [['drone', 5, 'face'], ['jet', 2], ['ace', 1]], g: 'Chặn chiếc cuối', say: [['chua', 'Chiếc sơn đỏ chở món quan trọng nhất. Lúc nào cũng vậy.']] }] },
  { n: 'Hẻm Băng', ch: 6, th: 5, day: .75, zone: 1, can: 702, gust: 1, par: 95, b: 'Đường dây đi tiếp qua một hẻm đóng băng. Lần này chúng biết cậu tới, nên thả mìn lại phía sau.', out: ['chua', 'Mìn đó hàn tay, từng mối một. Ta biết một người hàn như thế. Ta tưởng ông ta chết rồi.'], steps: [
    { run: 1200, g: 'Theo dấu khói', say: [['lam', 'Lạnh tới mức kính buồng lái mọc hoa luôn.'], ['chua', 'Có kẻ bám sau lưng ngươi đấy. Đừng quay đầu, cứ lượn.']] },
    { chase: [['jet', 2, 'tail'], ['jet', 2, 'tail']], g: 'Cắt đuôi', say: [['lam', 'Hai chiếc sau lưng! Lượn qua lại cho chúng bắn trượt!'], ['seu', 'Chờ nó vượt lên rồi hẵng bắn, cháu.']] },
    { chase: [['ace', 1, 'mine'], ['drone', 6, 'face'], ['ace', 2, 'mine']], g: 'Hạ tốp thả mìn', say: [['lam', 'Mìn! Chúng thả mìn lại phía sau! Bắn nổ hoặc lách qua!']] },
    { chase: [['jet', 2, 'tail'], ['ace', 2, 'mine']], g: 'Mở đường ra', say: [['lam', 'Sắp ra khỏi vùng băng rồi. Phía trước có ánh lửa lò rèn!']] }] },
  { n: 'Quạ Thợ Rèn', ch: 6, th: 1, day: .35, zone: 2, can: 703, par: 105, fin: 1, b: 'Người đã đóng Pháo đài bay và Đảo Sắt. Ông ta đang chạy, mang theo mọi bản vẽ.', out: ['chua', 'Thầy dạy ta hàn cánh máy bay đầu tiên. Còn ta dạy lại thầy một điều. Có thứ không nên đóng.'], steps: [
    { chase: [['drone', 6, 'face'], ['jet', 2, 'tail'], ['ace', 2]], g: 'Phá vòng gác', say: [['chua', 'Quạ Thợ Rèn. Mọi thứ to lớn từng rơi xuống vịnh này đều do ông ta đóng.'], ['lam', 'Vậy hôm nay mình đóng cửa xưởng.']] },
    { smith: 1, g: 'Hạ Quạ Thợ Rèn', say: [['ren', 'Học trò cũ, lại thêm một con én. Hẻm này do ta đào đấy.'], ['chua', 'Cẩn thận, ông ta sẽ bắn vách đá cho sập xuống đầu ngươi.']] }] }
);
Object.assign(CAUSE, { wall: ['Quệt vào đá trong hẻm', 'Thấy cột hay vách thì lo lái trước, bắn sau.'], mine: ['Vướng mìn', 'Mìn có đèn đỏ, bắn từ xa là nổ, hoặc lách sang bên.'] });

/* ---------- Vào hẻm ---------- */
const csSpd = () => (MI.s && MI.s.smith ? 178 : 165) + (MI.hunt ? huntSpd() : 0) + PL.bk * 85;
function startChase(m) {
  const A = goNew(m.can * 7919); A.cs = true; A.cap = .4; A.gap = 13; A.soft = .55; A.nextFall = A.nextGust = 1e9; if (m.gust) A.nextGust = 2200;
  SND.mood(3); MI.gorge = A; MI.cs = { step: -1, q: [], s0: 0, t: 0, boss: null }; GO.zn = m.zone; goEnter(A);
}
/* ---------- Địch bay theo ray ---------- */
function railAt(s, x, y, o) { const A = MI.gorge, i = Math.max(0, Math.floor(s / GO_DS)), t = s / GO_DS - i; while (A.nodes.length < i + 3) goNode(A); const a = A.nodes[i], b = A.nodes[i + 1], h = lerp(a.h, b.h, t); return o.set(lerp(a.x, b.x, t) + Math.cos(h) * x, y, lerp(a.z, b.z, t) + Math.sin(h) * x); }
function railSpawn(kind, how, j, n, geo) {
  const A = MI.gorge, face = how == 'face', k = n < 2 ? 0 : j / (n - 1) * 2 - 1, me = goLoc(A, PL.pos).x;
  const R = { how, gap: face ? 1050 + (j % 2) * 60 : -150 - j * 40, x: face ? k * 46 : (me > 0 ? -1 : 1) * 30 + k * 16, y: face ? 80 + (j % 2 ? 26 : -10) : clamp(PL.pos.y + 22, 60, 130), want: face ? 0 : how == 'tail' ? -150 - j * 26 : 230 + j * 45, k, w: rnd(6), t: 0, mine: rnd(2, 3.5) };
  R.s = A.sp + R.gap; const e = spawn(kind, railAt(R.s, R.x, R.y, T1), PL.f, geo); e.rail = R; if (kind != 'king') e.max = e.hp *= .78; e.gun = rnd(1.5, 3) + (how == 'tail' ? 0 : 1.6) + j * .7; if (!face) snd3('fly', e.pos, 1, 900); return e;
}
function railFly(e, dt) {
  const A = MI && MI.gorge, R = e.rail; if (!A) return rm(e); R.t += dt; if (e.hitT > 0) e.hitT -= dt; const o = T1.copy(e.pos).clone(), end = MI.end || G.over;
  if (e.mine) { e.m.rotation.y += dt * 1.5; if (R.s < A.sp - 60) return rm(e); const d = e.pos.distanceTo(PL.pos); if (Math.random() < dt * 5) puff(e.pos.x, e.pos.y, e.pos.z, 0, 0, 0, .5, 8, 22, RING, 6, .6, .3, .5); if (d < 17 && !end) { rm(e); explode(e.pos, v3(), 1.1); snd3('boom', e.pos, 1, 2000); if (PL.inv <= 0) hurt(10, 'mine'); } return; }
  if (R.how == 'face') { R.s -= 55 * dt; if (R.s < A.sp - 40) return rm(e); }
  else {
    if (R.how == 'tail' && R.t > 6.5) { R.how = ''; R.want = 220 + R.k * 40; snd3('fly', e.pos, 1, 900); G.shake = Math.max(G.shake, .3); }
    if (R.want > 0 && !e.smith) R.want = Math.max(130, R.want - dt * 10); // càng lâu càng bị bắt kịp, để ai cũng hạ được
    R.gap = R.s - A.sp; const v = end ? 320 : clamp(PL.spd - PL.bk * 30 + (R.want - R.gap) * .55, 60, PL.spd + 130); R.s += v * dt;
  }
  // Chọn chỗ bay: lượn nhẹ, gặp cột thì lách, gặp cầu thì chui hoặc vượt
  let tx = R.x0 = R.how == 'face' ? R.k * 46 : R.k * 26 + Math.sin(G.t * .7 + R.w) * 20, ty = R.how == 'face' ? R.y : 84 + R.k * 14 + Math.sin(G.t * .9 + R.w * 2) * 11; const i = R.s / GO_DS, back = R.how == 'face' ? -1 : 1;
  let f = null; for (const q of A.rocks) { const a = (q.i - i) * back; if (a > -1.5 && a < 12 && (!f || (f.i - q.i) * back > 0)) f = q; }
  if (f) { const two = A.rocks.some(q => q !== f && q.i == f.i); if (f.k == 'pil') tx = two ? R.k * 6 : f.x > 0 ? Math.min(tx, f.x - f.r - 26) : Math.max(tx, f.x + f.r + 26); else ty = two ? 97 : f.y < 70 ? Math.max(ty, f.y + f.r + 26) : Math.min(ty, f.y - f.r - 24); }
  const n = Math.min(A.nodes.length - 1, Math.max(0, i | 0)), lim = Math.max(8, goEdge(A, n, tx > 0 ? 1 : -1, .4) - 24); tx = clamp(tx, -lim, lim); const vx = clamp((tx - R.x) * 2.2, -58, 58); R.vx = lerp(R.vx || 0, vx, 1 - Math.exp(-5 * dt)); R.x += R.vx * dt; R.y += clamp((ty - R.y) * 1.8, -42, 42) * dt;
  railAt(R.s, R.x, R.y, e.pos); if (dt > 0) { e.vel.copy(e.pos).sub(o).divideScalar(dt); if (e.vel.lengthSq() > 9) e.d.lerp(T2.copy(e.vel).normalize(), 1 - Math.exp(-9 * dt)).normalize(); } e.spd = e.vel.length(); e.bank = lerp(e.bank, clamp(-R.vx * back / 45, -1.1, 1.1), 1 - Math.exp(-5 * dt)); orient(e, e.m, e.bank); if (e.rib) e.rib.push(T1.copy(e.pos).addScaledVector(e.d, -9), .4);
  if (end) return; const d = e.pos.distanceTo(PL.pos);
  if (R.how == 'face') { if (d < 20) { rm(e); explode(e.pos, PL.vel, .9); snd3('boom', e.pos, 1, 3000); if (PL.inv <= 0) { hitFrom(e.d); hurt(11, 'drone'); } } return; }
  if (e.smith) return smithDo(e, dt, d);
  if (d < 520 && Math.abs(R.gap) > 90 && e.gun < 0) { e.burst = e.kind == 'ace' ? 5 : 4; e.gun = rnd(2.6, 4.2) / D().aim; } if (e.burst > 0 && (e.e -= dt) < 0) { e.e = .11; e.burst--; eshot(e.pos.clone().addScaledVector(e.d, R.gap > 0 ? -10 : 10), 620, 1.9, .05); }
  if (R.how == 'mine' && R.gap > 170 && (R.mine -= dt) < 0) { R.mine = rnd(2.4, 3.6) / D().aim; dropMine(R.s - 14, R.x, R.y); }
}
function mineMesh() { // quả cầu sắt có gai, ở giữa là đèn đỏ
  const g = GEO.mine = GEO.mine || (() => { const b = new Build(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; box(b, '#3a3240', Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5, .7, .7, .7); } for (const s of [-1, 1]) box(b, '#3a3240', 0, s * 1.5, 0, .7, .7, .7); return b.geo(); })(), m = new THREE.Mesh(g, MAT.dull), c = new THREE.Mesh(GEO.sph, MAT.red); c.scale.setScalar(1.05); m.add(c); m.scale.setScalar(3.6); return m;
}
function dropMine(s, x, y) { const e = spawn('drone', railAt(s, x, y, T1), PL.f); scene.remove(e.m); e.m = mineMesh(); e.m.position.copy(e.pos); scene.add(e.m); e.mine = true; e.name = 'Mìn'; e.sc = 40; e.hp = e.max = 8; e.r = 10; e.rail = { s, x, y, t: 0 }; snd3('missile', e.pos, .3, 900); }

const smithGeo = () => GEO.smith = GEO.smith || jetGeo({ c: ['#4a3a34', '#241a18', '#ff8a2a', '#ffcf5a'], span: 9.4, sweep: 3.6, tail: 'II', w: 1.5, tipY: -.3, canard: true });
/* ---------- Quạ Thợ Rèn: rải hàng mìn chừa một khe, bắn sập vách, phóng tên lửa ngược, gọi tốp bám đuôi ---------- */
function smithDo(e, dt, d) {
  const A = MI.gorge, R = e.rail, C = MI.cs, k = e.hp / e.max; R.want = k < .34 ? 175 : 215; if ((C.t -= dt) > 0) { if (e.burst > 0 && (e.e -= dt) < 0) { e.e = .1; e.burst--; eshot(e.pos.clone().addScaledVector(e.d, -14), 620, 2.3, .05); } }
  else if (R.gap > 120) { const n = C.n = (C.n || 0) + 1, slow = k < .34 ? .75 : 1; C.t = rnd(3.4, 4.6) * slow / D().aim;
    if (n % 4 == 1) { const free = Math.random() * 4 | 0; warnB('Hàng mìn', 1.2); for (let j = 0; j < 4; j++) if (j != free) dropMine(R.s - 10, (j - 1.5) * 30, 60 + (j % 2) * 34); }
    else if (n % 4 == 3) { warnB('Đá lở', 1.4); A.nextFall = 1; const q = v3(); for (const s of [-1, 1]) { railAt(R.s + 60, s * 70, 190, q); explode(q, v3(), 2.4); } snd3('boom', q, 1, 3000); if (k < .5) C.again = 1.1; }
    else if (n % 4 == 0 && incoming() < D().mis) { for (const s of [-1, 1]) launch(T1.copy(e.pos).addScaledVector(e.d, -8).clone(), T2.copy(e.d).multiplyScalar(.2).addScaledVector(UP, .9).addScaledVector(goRt(A.nodes[A.k].h, v3()), s * .5).clone(), PL, true, 150, { coast: .7, dmg: 13 }); snd3('missile', e.pos, 1, 3000); }
    else { e.burst = 9; e.e = .3; SND.play('charge'); } }
  if (C.again > 0 && (C.again -= dt) <= 0) A.nextFall = 1;
  if (k < C.next) { const one = C.next > .5; C.next = one ? .33 : -1; for (let j = 0; j < 2; j++) railSpawn(one ? 'jet' : 'ace', 'tail', j, 2); talk(one ? 'chua' : 'ren', one ? 'Thợ học việc của ông ta kìa. Sau lưng ngươi!' : 'Cái máy này ta đóng cho ta. Không rơi dễ thế đâu!'); }
  if (k < .66 && Math.random() < dt * 26 * (1.2 - k)) puff(e.pos.x, e.pos.y + 3, e.pos.z, e.vel.x * .5, 5, e.vel.z * .5, 1.4, 4, 15, Math.random() < .4 ? FIRE : SMOKE, .2, .16, .18, .8, .6, 3);
}

/* ---------- Diễn biến nhiệm vụ ---------- */
const csLeft = () => ents.filter(e => e.rail && !e.mine && !e.dead && !e.gone).length + MI.cs.q.reduce((a, w) => a + w[1], 0);
function updateChase(dt) {
  const A = MI.gorge, C = MI.cs; goBody(A, dt); for (const e of ents) if (e.rail && e.dead && e.fuse > 1.3) e.fuse = rnd(.4, 1.3); // xác máy bay nổ sớm, khỏi xuyên vách
  if (A.nextFall < 1e8 && A.nextFall > A.d) A.nextFall = 1e9;
  if (CINE.ch && CINE.in > 0) return; MI.low = Math.min(MI.low, PL.hp / hero().hp); if (MI.end) { if ((MI.end -= dt) <= 0) finishMission(); return; } MI.t += dt; MI.c += dt; const s = MI.s; if (MI.hunt && updateHunt(dt)) return;
  if (C.step != MI.k) { C.step = MI.k; C.s0 = A.d; C.q = (s.chase || []).slice(); C.t = 3; C.next = .66; C.n = 0; if (s.smith) { SND.mood(2); smithGeo(); const e = C.boss = railSpawn('king', '', 0, 1, 'smith'); e.smith = true; e.name = 'Quạ Thợ Rèn'; e.max = e.hp *= s.smith * 1.5; say('Quạ Thợ Rèn', 'Bám theo, đừng để ông ta thoát', 3); } }
  // Trợ ngắm cho cảm ứng và tay cầm: mũi đã gần đúng hướng thì kéo nhẹ theo địch, vì vừa né đá vừa ngắm bằng ngón cái là khó
  const g = PL.tgt; if (opt.aim && (isTouch || PAD.on) && g && g.rail && alive(g) && !g.dead) { const w = v3().copy(lead(g, 1250)).sub(PL.pos).normalize(), a = Math.acos(clamp(w.dot(PL.f), -1, 1)); if (a > .01 && a < .3) { const ax = T3.crossVectors(PL.f, w).normalize(); PL.q.premultiply(TQ.setFromAxisAngle(ax, Math.min(a, .3 * dt))); } }
  if (s.run) { if (A.d - C.s0 > s.run) csNext(); return; }
  if (s.smith) { if (C.boss.dead || C.boss.gone) { for (const x of ents) if (x !== C.boss && alive(x)) { x.sc = 0; damage(x, 9999); } csNext(); } return; }
  const live = ents.filter(e => e.rail && !e.mine && !e.dead && !e.gone).length; if (C.q.length) { if (live <= (MI.hunt && MI.w > 7 ? 1 : 0) && (C.w = (C.w || 0) - dt) < 0) { const [k, n, how] = C.q.shift(); for (let j = 0; j < n; j++) railSpawn(k, how || '', j, n); C.w = 1.2; } } else if (!live) csNext();
}
const csNext = () => MI.hunt ? huntNext() : nextStep();
const csGoal = () => { const s = MI.s, A = MI.gorge; return MI.end || !s ? MI.m.n : MI.rest > 0 ? 'Xong đợt ' + MI.w : s.run ? s.g + ' ' + met(Math.max(0, s.run - A.d + MI.cs.s0)) : s.smith ? s.g : s.g + ': còn ' + csLeft(); };
