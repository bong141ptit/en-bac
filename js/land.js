'use strict';
/* Hạ cánh tàu sân bay: ba lần tiếp cận, trời khó dần. Chấm theo ba thứ: thẳng tâm đường băng, bắt đúng dây hãm, chạm sàn êm.
   Dùng khung đường đua (MI.race) để tắt súng, địch và đồng đội. Kỷ lục nằm ở PROG.land = điểm cao nhất (tối đa 300).
   Hệ trục của tàu: máy bay tới từ +z, sàn dài 340, cao DECK. */
const DECK = 23, WIRES = [96, 78, 60, 42], TOUCH = 72;
const TRIPS = [
  { n: 'Lần 1: trời quang', s: 'Giữ chấm sáng giữa ô, chạm vào vùng dây hãm', day: .7, th: 0, wind: 0, heave: 0 },
  { n: 'Lần 2: gió ngang', s: 'Gió đẩy sang phải, sàn tàu nhấp nhô', day: .3, th: 1, wind: 7, heave: 2.2 },
  { n: 'Lần 3: đêm trăng', s: 'Nhìn đèn đường băng mà đáp', day: .3, th: 3, wind: -10, heave: 3.6 }
];
const landOk = () => PROG.all || !!PROG.stars[1];
const LMED = [255, 205, 140], landMedal = s => s >= LMED[0] ? 3 : s >= LMED[1] ? 2 : s >= LMED[2] ? 1 : 0;
const landText = () => PROG.land > 0 ? `Kỷ lục ${PROG.land | 0}/300. ` + (landMedal(PROG.land) < 3 ? 'Huy chương ' + MEDAL[landMedal(PROG.land) + 1] + ': ' + LMED[2 - landMedal(PROG.land)] + ' điểm' : 'Đáp êm như không') : 'Ba lần đáp, trời khó dần. Vàng: ' + LMED[0] + ' điểm';
function carrierGeo() {
  const b = new Build(), e = new Build(), B = (c, x, y, z, w, h, l, a = 0) => b.at(GEO.box, c, x, y, z, 0, a, 0, w, h, l), L = (c, x, y, z, w = 1, h = .5, l = 1) => e.at(GEO.box, c, x, y, z, 0, 0, 0, w, h, l);
  b.loft([[-178, 1, 9, 12, 3], [-150, 14, 11, 10, 3], [-90, 25, 12, 9, 4], [60, 27, 12, 9, 4], [150, 25, 12, 9, 5], [168, 22, 11, 10, 5]], ['#5d6675', '#667083', '#6d778a', '#667083', '#5d6675'], 0, 20); b.loft([[-172, 1, 3, 1, 3], [-90, 24, 3, 1, 4], [150, 25, 3, 1, 4], [167, 20, 3, 1, 4]], '#8f3a2e', 0, 18);
  B('#3b3f4b', 0, 21.6, 0, 64, 2.4, 340); B('#3b3f4b', 0, 21.4, -176, 40, 2, 16); B('#4a4f5d', -36, 21.2, 10, 12, 2, 170); B('#4a4f5d', 37, 21.2, 40, 14, 2, 110); // sàn, hai mép chìa
  for (let i = 0; i < 9; i++) B('#f4ead6', 0, 22.9, 150 - i * 34, 1.1, .16, 18); for (const s of [-1, 1]) { B('#f4ead6', s * 15, 22.9, 0, .9, .16, 330); B('#ffcf5a', s * 31, 22.9, 0, .7, .16, 336); } B('#f4ead6', 0, 22.92, 166, 30, .16, 2.4); for (let i = -3; i <= 3; i++) B('#f4ead6', i * 4.2, 22.92, 158, 1.8, .16, 9);
  B('#d9553a', 0, 22.91, TOUCH, 30, .14, 34); for (const s of [-1, 1]) B('#3b3f4b', s * 7.6, 22.96, TOUCH, 13.6, .14, 30); for (const z of WIRES) { B('#d9dde6', 0, 23.3, z, 32, .28, .5); for (const s of [-1, 1]) B('#ffcf5a', s * 16.6, 23.4, z, 1.2, 1, 2); }
  B('#7b8598', 34, 32, 34, 11, 19, 46); B('#8791a5', 34, 45, 30, 9, 8, 30); B('#7b8598', 34, 51.5, 28, 7, 5, 18); B('#222735', 34, 46, 14.6, 8.4, 2.6, .5); B('#222735', 29.3, 46, 30, .4, 2.2, 28); B('#222735', 34, 52.5, 18.8, 6.4, 1.8, .4); for (let i = 0; i < 4; i++) b.at(GEO.cyl, '#8791a5', 34 + (i % 2 ? 2 : -2), 60 + i, 24 + i * 3, Math.PI / 2, 0, 0, .35, .35, 14 + i * 3); b.at(GEO.cyl, '#d9553a', 36, 50, 48, Math.PI / 2, 0, 0, 4, 4, 14); B('#c9d0dc', 34, 66, 30, 13, 1, 2.2, .5); // đài chỉ huy
  for (const [x, z, a] of [[30, -40, -.5], [30, -62, -.5], [30, -84, -.5], [-29, 130, .6], [30, 118, -.6]]) { const g = GEO.players[0].clone(); g.rotateY(a); g.translate(x, 25.4, z); const P = g.attributes.position.array, N = g.attributes.normal.array, C = g.attributes.color.array, X = g.index && g.index.array, n = X ? X.length : P.length / 3; for (let k = 0; k < n; k++) { const q = (X ? X[k] : k) * 3; b.p.push(P[q], P[q + 1], P[q + 2]); b.n.push(N[q], N[q + 1], N[q + 2]); b.c.push(C[q], C[q + 1], C[q + 2]); } } // máy bay đậu trên sàn
  for (let i = 0; i <= 16; i++) { const z = 164 - i * 20; for (const s of [-1, 1]) L('#bfe6ff', s * 15.8, 23.1, z, .9, .7, .9); if (i % 2) L('#fff2c4', 0, 23, z, .6, .4, 2); } for (let i = -4; i <= 4; i++) L('#6dff9a', i * 3.6, 23.2, 169.4, 1.4, .7, .7); for (let i = 1; i < 6; i++) L('#ff6a4a', 0, 20 - i * 3, 170, 1, 1.4, .6); L('#ff5a3a', 34, 70, 30, 1.2, 1.2, 1.2);
  return [b.geo(), e.geo()];
}
const legGeo = () => { const b = new Build(); for (const [x, z] of [[0, -4.2], [-1.7, 2.4], [1.7, 2.4]]) { b.at(GEO.cyl, '#c9c2d4', x, -1.2, z, Math.PI / 2, 0, 0, .12, .12, 1.7); b.at(GEO.cyl, '#17121d', x, -2, z, 0, Math.PI / 2, 0, .42, .42, .34); } b.at(GEO.box, '#e8a93a', 0, -1.5, 5.4, .5, 0, 0, .16, .16, 3.4); return b.geo(); };
function landSite() { // tìm vùng biển trống cho tàu và cả đường tiếp cận
  const c = v3(), d = v3(0, 0, -1), q = v3(); for (let t = 0; t < 70; t++) { d.set(0, 0, -1).applyAxisAngle(UP, rnd(6.28)); c.set(rnd(-9000, 9000), 0, rnd(-9000, 9000)); q.copy(c).addScaledVector(d, -1100); isl.cx = 1e9; updateIslands(q); let ok = true; for (const o of isl.list) { const x = o.x - c.x, z = o.z - c.z, along = clamp(-(x * d.x + z * d.z), -900, 2700), r = Math.hypot(x + d.x * along, z + d.z * along); if (r < o.r + 230) { ok = false; break; } } if (ok) break; } return [c, d];
}
function startLand() {
  const [c, d] = landSite(), g = GEO.car = GEO.car || carrierGeo(), m = new THREE.Group(); m.add(new THREE.Mesh(g[0], MAT.dull), new THREE.Mesh(g[1], MAT.carL = MAT.carL || (() => { const x = new THREE.MeshBasicMaterial({ vertexColors: true }); x.color.setRGB(3.4, 3.4, 3.4); return x; })())); m.children[0].castShadow = m.children[0].receiveShadow = true; m.position.copy(c); m.rotation.y = Math.atan2(-d.x, -d.z); scene.add(m); clearRadio();
  const legs = new THREE.Mesh(GEO.legs = GEO.legs || legGeo(), MAT.dull); PL.mesh.add(legs);
  MI = { m: { n: 'Hạ cánh', ch: 0, par: 0, steps: [] }, i: null, race: { land: true }, land: { m, c, d, r: v3(-d.z, 0, d.x), n: -1, st: 'fly', v: 100, pts: [], sum: 0, legs, t: 0, y: 0 }, k: 0, s: {}, t: 0, low: 1, ease: 1, rings: [], ally: null, det: 0, end: 0, win: false, why: '' };
  $('app').classList.add('free'); PL.sw = 0; nextTrip();
}
function clearLand() { const A = MI && MI.land; if (!A) return; scene.remove(A.m); A.legs.removeFromParent(); $('app').classList.toggle('free', !!G.free); }
function nextTrip() {
  const A = MI.land, T = TRIPS[++A.n]; A.st = 'fly'; A.t = 0; A.v = 100; A.log = null; setDay(T.day, T.th); SND.mood(0); const s = A.n % 2 ? -1 : 1; PL.pos.copy(A.c).addScaledVector(A.d, -2350).addScaledVector(A.r, s * (90 + A.n * 60)).setY(300); PL.q.setFromRotationMatrix(TM.lookAt(T1.set(0, 0, 0), T2.copy(A.d).addScaledVector(UP, -.06), UP)); PL.f.copy(FWD).applyQuaternion(PL.q); PL.r.copy(RT).applyQuaternion(PL.q); PL.u.copy(UP).applyQuaternion(PL.q); PL.spd = 130; PL.ax = PL.ay = PL.bank = PL.bk = 0; PL.boost = 1; PL.hp = hero().hp; PL.rib.forEach(r => r.clear()); camInit = false; isl.cx = 1e9; updateIslands(PL.pos); for (const x of missiles) x.t = x.l; G.white = .6;
  say(T.n, T.s, 4); if (!A.n) talk('lam', 'Tàu mẹ gọi Én Bạc: đường băng trống, mời vào hạ cánh.'); else if (A.n == 2) talk('seu', 'Đêm thì đừng nhìn sàn tàu, hãy nhìn hàng đèn.');
}
// Vị trí máy bay trong hệ của tàu: x lệch ngang (phải dương), y so với sàn, z khoảng cách còn lại (dương là phía sau tàu)
const landLoc = A => { const x = PL.pos.x - A.c.x, z = PL.pos.z - A.c.z; return { x: x * A.r.x + z * A.r.z, z: -(x * A.d.x + z * A.d.z), y: PL.pos.y - 2.5 - DECK - A.y }; };
const glideY = z => Math.max(0, (z - TOUCH) * .105);
function landFly(dt) { // gọi thay phần bay thường khi bánh đã chạm sàn; trả về true nếu đã tự lo vị trí
  const A = MI.land; if (A.st != 'roll') return false; A.t += dt;
  { A.rv = Math.max(0, A.rv - (A.hook ? 88 : 0) * dt); PL.pos.addScaledVector(A.d, A.rv * dt); PL.spd = A.rv; const p = PL.mesh; p.position.set(PL.pos.x, DECK + A.y + 2.5 + Math.max(0, .5 - A.t) * Math.sin(A.t * 20) * .5, PL.pos.z); PL.pos.y = p.position.y; TM.lookAt(T1.set(0, 0, 0), A.d, UP); PL.q.slerp(TQ.setFromRotationMatrix(TM), 1 - Math.exp(-6 * dt)); PL.f.copy(FWD).applyQuaternion(PL.q); PL.r.copy(RT).applyQuaternion(PL.q); PL.u.copy(UP).applyQuaternion(PL.q); PL.vel.copy(PL.f).multiplyScalar(A.rv); PL.bank *= Math.exp(-6 * dt); p.quaternion.copy(PL.q); p.flames.forEach(f => f.scale.z = 1 + A.rv * .03); PL.bk = 0; }
  return true;
}
function landDone(pts, a, b) { const A = MI.land; pts = clamp(Math.round(pts), 0, 100); A.pts.push(pts); A.sum += pts; A.st = A.st == 'roll' ? 'roll' : 'out'; A.t = 0; A.wait = 3.1; say(pts ? a + ', ' + pts + ' điểm' : a, b, 3); SND.play(pts > 59 ? 'win' : pts ? 'lantern' : 'hurt'); }
function updateLand(dt) {
  const A = MI.land; if (MI.end) { if ((MI.end -= dt) <= 0) finishLand(); return; } if (G.over) return; MI.t += dt; const T = TRIPS[A.n]; A.y = Math.sin(G.t * .7) * T.heave; A.m.position.y = A.y; A.m.rotation.z = Math.sin(G.t * .5 + 1) * T.heave * .004;
  for (let i = 0; i < 2; i++) if (Math.random() < dt * 40 * FX.scale) { const s = i ? 1 : -1; T1.copy(A.c).addScaledVector(A.d, 150 - rnd(300)).addScaledVector(A.r, s * 27); puff(T1.x, 2, T1.z, A.r.x * s * 9, rnd(2, 6), A.r.z * s * 9, rnd(.8, 1.6), 4, 13, SMOKE, 1, .98, .96, .4, 1, -3); }
  if (A.wait > 0) { if ((A.wait -= dt) <= 0) { if (A.n + 1 < TRIPS.length) nextTrip(); else { MI.win = true; MI.end = .1; } } return; }
  const l = landLoc(A), near = clamp(1 - (l.z - 100) / 1500, 0, 1); A.v = 100 - near * 12; if (A.st != 'fly') return; PL.pos.addScaledVector(A.r, T.wind * dt * (.4 + .6 * near));
  if (l.y <= 0 && Math.abs(l.x) < 34 && l.z < 172 && l.z > -170) {
    if (l.y < -5 && l.z > 150) { explode(PL.pos, v3(), 1.6); snd3('boom', PL.pos, 1, 4000); G.shake = 1; PL.pos.addScaledVector(UP, 26); return landDone(0, 'Đâm vào đuôi tàu', 'Giữ cao hơn một chút khi còn xa'); }
    const vy = Math.max(0, -PL.vel.y), w = WIRES.findIndex(z => l.z > z - 1), dz = Math.abs(l.z - TOUCH), ax = Math.abs(l.x); A.st = 'roll'; A.t = 0; A.rv = PL.spd; A.hook = l.z > WIRES[3] - 4 && l.z < 128; for (let i = 0; i < 26; i++) { const s = rnd(-1.8, 1.8); T1.copy(PL.pos).addScaledVector(A.r, s).addScaledVector(UP, -2.3); puff(T1.x, T1.y, T1.z, PL.vel.x * rnd(.2, .7) + rnd(-6, 6), rnd(1, 7), PL.vel.z * rnd(.2, .7) + rnd(-6, 6), rnd(.4, 1.2), 1.2, 6, SMOKE, .9, .88, .9, .5, 1.6, 2); } spark(T1, v3(0, 6, 0), 14, 30, .7); SND.play('clank'); SND.play('skim'); buzz(60); G.shake = Math.min(.8, vy / 40);
    if (!A.hook) return landDone(Math.max(5, 25 - ax), 'Trượt dây hãm', l.z > 100 ? 'Chạm sàn quá sớm' : 'Chạm sàn quá xa, hạ sớm hơn');
    const a = 40 * clamp(1 - Math.max(0, ax - 1.5) / 16, 0, 1), b = 35 * clamp(1 - Math.max(0, dz - 6) / 46, 0, 1), c = 25 * clamp(1 - Math.max(0, vy - 11) / 24, 0, 1), sc = a + b + c; return landDone(sc, sc > 88 ? 'Đáp hoàn hảo' : sc > 68 ? 'Đáp đẹp' : sc > 45 ? 'Đáp được' : 'Đáp hơi ẩu', `Thẳng tâm ${a | 0}/40, đúng dây ${b | 0}/35, êm ${c | 0}/25`);
  }
  if (l.z < -190 || PL.pos.y < 8.5 && l.z < 1500 || Math.abs(l.x) > 900 || l.z > 3600) landDone(0, l.z < -190 ? 'Bay quá tàu' : PL.pos.y < 8.5 ? 'Chạm mặt biển' : 'Lạc đường băng', 'Lần này không có điểm');
}
function landAssist(dt) { // tay lái đầm lại, thả cần thì mũi tự về góc xuống chuẩn
  const A = MI.land; if (A.st != 'fly') return; const l = landLoc(A), want = clamp(-.105 + (glideY(l.z) - l.y) * .0011, -.2, .06); if (Math.abs(PL.ay) < .12) { const e = want - PL.f.y; PL.q.premultiply(TQ.setFromAxisAngle(PL.r, clamp(e, -.1, .1) * 1.4 * dt)); }
}
function drawLand() { // ô căn đường: chấm sáng ở giữa là đúng đường
  const A = MI && MI.land; if (!A || A.st != 'fly' || A.wait > 0 || G.over || G.msgT > .3) return; const l = landLoc(A), low = H < 250, r = low ? 20 : isTouch ? 36 : 46, x = W / 2, y = 38 + r, far = Math.max(60, l.z - TOUCH), ex = l.x / (far * .09 + 9), ey = (l.y - glideY(l.z)) / (far * .05 + 6), ok = Math.abs(ex) < .35 && Math.abs(ey) < .35, col = ok ? '#8fffc1' : Math.abs(ex) < 1 && Math.abs(ey) < 1 ? GOLD : WARN;
  hx.fillStyle = 'rgb(40 16 44/.5)'; hx.fillRect(x - r, y - r, r * 2, r * 2); hx.strokeStyle = 'rgb(255 244 222/.5)'; hx.lineWidth = 1; hx.strokeRect(x - r, y - r, r * 2, r * 2); hx.beginPath(); hx.moveTo(x - r, y); hx.lineTo(x + r, y); hx.moveTo(x, y - r); hx.lineTo(x, y + r); hx.stroke(); hx.strokeRect(x - r * .35, y - r * .35, r * .7, r * .7);
  hx.fillStyle = col; hx.beginPath(); hx.arc(x - clamp(ex, -1, 1) * r * .9, y + clamp(ey, -1, 1) * r * .9, low ? 4.5 : 6, 0, 7); hx.fill(); // chấm là đường băng nhìn từ mũi: lái về phía chấm
  const s = Math.abs(ey) > Math.abs(ex) ? (ey > .35 ? 'Cao quá, hạ mũi' : ey < -.35 ? 'Thấp quá, kéo lên' : 'Đúng đường') : ex > .35 ? 'Lệch phải, sang trái' : ex < -.35 ? 'Lệch trái, sang phải' : 'Đúng đường'; if (low) { txt(s + (l.z > 200 ? '   ' + ((l.z - TOUCH) / 1000).toFixed(1) + ' km' : ''), x, H - (RADIO.t > 0 ? 50 : 12), 15, col, 'center'); } else { txt(s, x + r + 10, y - 2, 15, col); txt(l.z > 200 ? ((l.z - TOUCH) / 1000).toFixed(1) + ' km' : 'Chạm sàn', x + r + 10, y + 16, 13, HC); }
  if (l.z > 700) mark(T1.copy(A.c).addScaledVector(A.d, -TOUCH).setY(DECK).clone(), '', '#8fffc1');
}
const landGoal = () => MI.land.n < 0 ? 'Hạ cánh' : 'Lần ' + (MI.land.n + 1) + '/3   ' + MI.land.sum + ' điểm';
function finishLand() {
  const A = MI.land, s = A.sum, old = PROG.land | 0, best = s > old, m = landMedal(s), om = landMedal(old); if (best) PROG.land = s; let coin = 10 + s / 6 | 0; for (let k = om + 1; k <= m; k++) coin += [0, 60, 100, 180][k]; pay(coin);
  $('oT').textContent = !MI.win ? 'Rơi máy bay' : m > om ? 'Huy chương ' + MEDAL[m] : best ? 'Kỷ lục mới' : 'Hạ cánh xong'; $('oS').hidden = false; $('oS').textContent = s + '/300'; $('oD').textContent = 'Ba lần đáp: ' + [0, 1, 2].map(i => A.pts[i] ?? 0).join(', ') + '. ' + (m < 3 ? 'Cần ' + LMED[2 - m] + ' điểm để được huy chương ' + MEDAL[m + 1] + '.' : 'Điểm cao nhất là 300.');
  $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true; $('oL').textContent = (G.notes || []).slice(0, 2).join('. '); $('oL').hidden = !$('oL').textContent; G.notes = []; $('revive').hidden = true;
  $('again').textContent = 'Đáp lại'; $('again').onclick = () => begin(false, null, 'land'); $('swap').onclick = () => openHangar({ mi: 'land' }); $('share').onclick = () => shareCard(s + '/300', 'Hạ cánh tàu sân bay'); $('home').textContent = 'Về Thử sức'; $('home').onclick = () => { show('menu'); openPage('modes'); }; show('over'); SND.mood(0);
}
