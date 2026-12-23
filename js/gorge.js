'use strict';
/* Hẻm Gió: bay luồn trong một hẻm đá không có điểm dừng, càng xa càng nhanh và càng hẹp. Kỷ lục là số mét, ở PROG.gorge.
   Hẻm là một đường gấp khúc các nút cách nhau GO_DS; vách hai bên dựng theo từng khúc, dùng lại bộ đệm nên không tạo rác khi bay.
   Va chạm tính bằng đúng hàm goEdge đã dùng để dựng vách, nên nhìn thấy đá ở đâu thì đụng ở đó. */
const GO_DS = 20, GO_N = 16, GO_H = 230, GO_ROWS = [-14, 0, 14, 34, 60, 92, 128, 168, 205, 232, 246, 250];
const GMEDAL = [12000, 7000, 4000], gorgeMedal = d => d >= GMEDAL[0] ? 3 : d >= GMEDAL[1] ? 2 : d >= GMEDAL[2] ? 1 : 0;
const gorgeOk = () => PROG.all || !!PROG.stars[2], met = d => vn(Math.floor(d)) + ' m';
const gorgeText = () => PROG.gorge > 0 ? `Kỷ lục ${met(PROG.gorge)}. ` + (gorgeMedal(PROG.gorge) < 3 ? 'Huy chương ' + MEDAL[gorgeMedal(PROG.gorge) + 1] + ': ' + met(GMEDAL[2 - gorgeMedal(PROG.gorge)]) : 'Hẻm này là nhà của bạn') : 'Mỗi ngày một hẻm mới, càng xa càng nhanh. Vàng: ' + met(GMEDAL[0]);
// Màu đá đổi dần theo đường bay, mỗi vùng dài GO_ZL mét: hẻm đất đỏ, hẻm băng, hẻm than hồng, hẻm ngọc
const GO_ZL = 4000, GO_ZONE = [
  { n: 'Hẻm Gió', c: [.60, .36, .24], t: [.16, .30, .11], sky: [.5, 0] }, { n: 'Hẻm Băng', c: [.42, .62, .82], t: [.80, .88, .95], sky: [.75, 5] },
  { n: 'Hẻm Than Hồng', c: [.30, .15, .13], t: [.34, .10, .05], sky: [.35, 1] }, { n: 'Hẻm Ngọc', c: [.20, .46, .40], t: [.10, .34, .18], sky: [.4, 3] }
];
const goZone = s => GO.zn >= 0 ? GO.zn : Math.floor(s / GO_ZL) % GO_ZONE.length;
function goTint(s) { const k = goZone(s), f = GO.zn >= 0 ? 0 : clamp((s % GO_ZL - GO_ZL + 240) / 240, 0, 1), a = GO_ZONE[k], b = GO_ZONE[(k + 1) % GO_ZONE.length], m = (x, y) => x.map((v, i) => lerp(v, y[i], f)); return [m(a.c, b.c), m(a.t, b.t)]; }
const GO = { pool: [], on: false };

const goMat = () => MAT.gorge = MAT.gorge || M({ vertexColors: true, roughness: .95, metalness: 0 }, 'gorge');

/* Mỗi ngày một hẻm, ai chơi cũng gặp đúng hẻm đó; lời thách mang theo số của hẻm nên bạn bè bay cùng một đường. */
const goSeed = s => { s = s >>> 0; return (a, b) => { s = s + 0x6d2b79f5 >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; const u = ((t ^ t >>> 14) >>> 0) / 4294967296; return a === undefined ? u : b === undefined ? u * a : a + (b - a) * u; }; };
const goToday = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };

/* ---------- Thách đấu bằng đường dẫn: #thach=gorge.<số hẻm>.<mét> hoặc #thach=r1.0.<phần trăm giây> ---------- */
const DUEL = { mi: '', seed: 0, v: 0, on: false };
function readDuel() {
  const m = /^#thach=(gorge|hunt|week|r\d)\.(\d{1,9})\.(\d{1,7})$/.exec(location.hash); if (!m || !(+m[3] > 0) || m[1] != 'gorge' && m[1] != 'hunt' && m[1] != 'week' && !RACES.some(r => r.id == m[1])) return false;
  Object.assign(DUEL, { mi: !/^r\d/.test(m[1]) ? m[1] : 'race:' + m[1], seed: +m[2], v: +m[3] }); return true;
}
const duelVal = () => DUEL.mi == 'gorge' ? met(DUEL.v) : DUEL.mi == 'hunt' ? DUEL.v + ' đợt' : secs(DUEL.v / 100), duelName = () => DUEL.mi == 'gorge' ? 'Hẻm Gió' : DUEL.mi == 'hunt' ? 'Truy kích' : DUEL.mi == 'week' ? 'Phi vụ tuần' : RACES.find(r => 'race:' + r.id == DUEL.mi).n;
const duelRow = () => DUEL.mi ? `<button type="button" class="task duel" data-go="duel"><span><b>Lời thách: ${duelName()}</b><small>${DUEL.mi == 'gorge' ? 'Bay xa hơn ' : DUEL.mi == 'hunt' ? 'Qua nhiều hơn ' : DUEL.mi == 'week' ? 'Xong phi vụ dưới ' : 'Về đích dưới '}${duelVal()}, đúng ${DUEL.mi == 'week' ? 'kịch bản' : 'đường bay'} của người thách</small></span><em>Nhận</em></button>` : '';
function startDuel() { DUEL.on = true; begin(false, null, DUEL.mi); }
const duelEnd = win => { if (!DUEL.on) return ''; if (win) note('Thắng lời thách ' + duelVal()); return win ? 'Bạn đã thắng lời thách ' + duelVal() + '. ' : 'Lời thách ' + duelVal() + ' vẫn còn đó. '; };

/* ---------- Hình dạng hẻm ---------- */
const goDir = (h, o) => o.set(Math.sin(h), 0, -Math.cos(h)), goRt = (h, o) => o.set(Math.cos(h), 0, Math.sin(h));
const goSpd = s => 150 + 260 * (1 - Math.exp(-s / 17000)), gorgeV = () => MI.cs ? csSpd() : goSpd(MI.gorge.d) + PL.bk * 85;
function goNode(A) { // nút kế tiếp: hướng lượn quanh trục chính nên hẻm không bao giờ tự cắt nhau
  const L = A.nodes, n = L.length, p = L[n - 1], s = n * GO_DS, hard = Math.min(A.cap || 1, s / 9000), start = Math.min(1, Math.max(0, s - 500) / 2600 + (s > 500 ? .3 : 0));
  if (s >= A.turnAt) { A.turnAt = s + A.R(260, 620 - 180 * hard); A.want = clamp(A.R(-1.15, 1.15), p.h - 1.3, p.h + 1.3); if (Math.abs(A.want - p.h) < .3) A.want = p.h > 0 ? p.h - .7 : p.h + .7; }
  const kMax = Math.min(.0024 + .0012 * hard, .62 / goSpd(s)) * start * (A.soft || 1);
  // Khúc cua gắt nhất vẫn nằm trong sức quay của máy bay ở tốc độ lúc đó
  A.bend = lerp(A.bend, clamp((A.want - p.h) * .012, -kMax, kMax), .22); const h = p.h + A.bend * GO_DS;
  L.push({ x: p.x + Math.sin(h) * GO_DS, z: p.z - Math.cos(h) * GO_DS, h, w: lerp(92, 60, hard) + (perlin(n * .11, 3.3, 64, 71)) * 26 + (s < 700 ? (700 - s) * .1 : 0) });
}
const goEdge = (A, i, side, y) => { // khoảng cách từ tâm hẻm tới vách ở nút i, độ cao y
  const w = A.nodes[i].w, u = side * 7.7 + A.seed; return w + y * .17 + perlin(i * .19 + u, y * .021 + 5, 64, 72) * 30 + perlin(i * .53 + u, y * .06, 64, 73) * 12 + (y > GO_H ? (y - GO_H) * 9 : 0);
};
const goTop = (i, side) => .82 + .5 * (perlin(i * .13 + side * 4, 9.1, 64, 74) + .5);
function goChunk(A, c) { // khúc c gồm GO_N nút; dựng lại vào bộ đệm cũ
  const R = GO_ROWS.length, V = (GO_N + 1) * R; let k = GO.pool.find(x => x.c < 0);
  if (!k) { const g = new THREE.BufferGeometry(), I = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(V * 6), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(V * 6), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(V * 6), 3));
    for (let s = 0; s < 2; s++) for (let i = 0; i < GO_N; i++) for (let j = 0; j < R - 1; j++) { const a = s * V + i * R + j, b = a + R; s ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); } g.setIndex(I);
    k = { c: -1, m: new THREE.Mesh(g, goMat()) }; k.m.frustumCulled = true; k.m.castShadow = k.m.receiveShadow = true; GO.pool.push(k); scene.add(k.m); }
  const g = k.m.geometry, P = g.attributes.position.array, C = g.attributes.color.array, i0 = c * GO_N; while (A.nodes.length <= i0 + GO_N + 1) goNode(A); let q = 0; const o = A.nodes[i0], tint = []; for (let i = 0; i <= GO_N; i++) tint.push(goTint(Math.max(0, i0 + i - 4) * GO_DS));
  for (let s = 0; s < 2; s++) { const sd = s ? 1 : -1; for (let i = 0; i <= GO_N; i++) { const n = A.nodes[i0 + i], rx = Math.cos(n.h) * sd, rz = Math.sin(n.h) * sd, tp = goTop(i0 + i, sd); for (let j = 0; j < R; j++) {
    const y = GO_ROWS[j], e = goEdge(A, i0 + i, sd, y), Y = y > 0 ? y * tp : y; P[q] = n.x + rx * e - o.x; P[q + 1] = Y; P[q + 2] = n.z + rz * e - o.z;
    const b = perlin(Y * .07 + i * .02, i * .06 + c, 64, 75), m = y > GO_H ? 1 : 0, wet = clamp(1 - Y / 16, 0, 1) * .5, l = (1 + b * .55) * (1 - wet); const [tc, tt] = tint[i]; for (let u = 0; u < 3; u++) C[q + u] = lerp(tc[u], tt[u], m) * l; q += 3; } } }
  k.m.position.set(o.x, 0, o.z); g.computeVertexNormals(); for (const a of ['position', 'color', 'normal']) g.attributes[a].needsUpdate = true; g.computeBoundingSphere(); k.c = c; k.m.visible = true; if (c > 1) goFill(A, i0);
}

/* ---------- Chướng ngại và lồng đèn ---------- */
const goGeo = (zn = 0) => (GO.geo = GO.geo || [])[zn] = GO.geo[zn] || (() => { // một tảng đá trụ dài 1, bán kính 1, mặt gồ ghề
  const g = new THREE.CylinderGeometry(1, 1.12, 1, 14, 10), P = g.attributes.position, C = []; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x) / 6.2832 * 6 + 6, k = 1 + perlin(a, y * 5 + 7, 6, 76) * .34 + perlin(a * 2, y * 13 + 9, 12, 77) * .16; P.setXYZ(i, x * k, y, z * k); const l = 1 + perlin(y * 9 + 5, a, 64, 78) * .5; const c = GO_ZONE[zn].c; C.push(c[0] * .92 * l, c[1] * .92 * l, c[2] * .92 * l); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); return g; })();
function goRock(A, o) { // o: { i, k: 'pil' | 'beam', x, y, r }
  const n = A.nodes[o.i], m = new THREE.Mesh(goGeo(goZone(Math.max(0, o.i - 4) * GO_DS)), goMat()), rt = goRt(n.h, T1); m.castShadow = m.receiveShadow = true;
  if (o.k == 'pil') { m.scale.set(o.r, 300, o.r); m.position.set(n.x + rt.x * o.x, 120, n.z + rt.z * o.x); m.rotation.set(0, rnd(6), rnd(-.05, .05)); }
  else { m.scale.set(o.r, n.w * 2 + 120, o.r); m.position.set(n.x, o.y, n.z); m.quaternion.setFromUnitVectors(UP, rt); }
  scene.add(m); o.m = m; A.rocks.push(o);
}
function goFill(A, i0) {
  for (let i = i0; i < i0 + GO_N; i++) {
    if (i < A.nextRock) continue; while (A.nodes.length < i + 12) goNode(A); const s = i * GO_DS, hard = Math.min(A.cap || 1, s / 8000), n = A.nodes[i], t = A.R(), side = A.R() < .5 ? -1 : 1; let lx = 0, ly = 70;
    if (t < .38) { const r = A.R(15, 21), x = side * A.R(0, n.w * .45); goRock(A, { i, k: 'pil', x, r }); lx = x > 0 ? x - r - 24 : x + r + 24; }
    else if (t < .66) { const low = A.R() < .5, y = low ? A.R(34, 52) : A.R(95, 125), r = A.R(13, 18); goRock(A, { i, k: 'beam', y, r }); ly = low ? y + r + 26 : y - r - 28; }
    else if (t < .8 + .1 * hard && s > 1500) { const g = A.R(30, 36) - 5 * hard; for (const q of [-1, 1]) goRock(A, { i, k: 'pil', x: q * (g + 17), r: 17 }); }
    else if (s > 3000) { goRock(A, { i, k: 'beam', y: 46, r: 14 }); goRock(A, { i, k: 'beam', y: 146, r: 16 }); ly = 97; }
    if (A.R() < .75) for (let q = -2; q <= 2; q++) { const j = i + q * 2, m = A.nodes[j]; if (!m) continue; const f = 1 - Math.abs(q) * .16, rt = goRt(m.h, T1), p = v3(m.x + rt.x * lx * f, lerp(70, ly, f) + 2, m.z + rt.z * lx * f), b = new THREE.Mesh(GEO.goL = GEO.goL || new THREE.OctahedronGeometry(3.4, 1), MAT.goL = MAT.goL || new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.6, .8) })); b.position.copy(p); scene.add(b); A.lamps.push({ i: j, p, m: b }); }
    A.nextRock = i + Math.round(A.R(24, 32) - 9 * hard) + (A.gap || 0);
  }
}
const goDrop = o => { scene.remove(o.m); return false; }; // trả về false để dùng thẳng trong filter
function clearGorge() { if (!GO.on) return; GO.on = isl.off = false; GO.zn = -1; isl.cx = 1e9; for (const k of GO.pool) { k.c = -1; k.m.visible = false; } const A = MI && MI.gorge; if (A) { A.rocks.forEach(goDrop); A.lamps.forEach(goDrop); (A.falls || []).forEach(goDrop); if (A.flag) scene.remove(A.flag); } $('app').classList.toggle('free', !!G.free); }

/* ---------- Một lượt bay ---------- */
function goNew(sd) { const R = goSeed(sd); return { nodes: [{ x: 0, z: 0, h: 0, w: 150 }], sd, R, Q: goSeed(sd + 77), seed: R(40), bend: 0, want: 0, turnAt: 500, k: 3, d: 0, sp: 60, rocks: [], lamps: [], nextRock: 48, got: 0, wall: 0, km: 0, sky: 0, wind: 0 }; }
function goEnter(A) { // ẩn đảo, dựng bảy khúc đầu rồi đặt máy bay vào miệng hẻm
  GO.on = isl.off = true; isl.cx = 1e9; updateIslands(PL.pos); for (let c = 0; c < 7; c++) goChunk(A, c); const n = A.nodes[4]; PL.pos.set(n.x, 85, n.z); goDir(n.h, T2); PL.q.setFromRotationMatrix(TM.lookAt(T1.set(0, 0, 0), T2, UP)); PL.f.copy(FWD).applyQuaternion(PL.q); PL.r.copy(RT).applyQuaternion(PL.q); PL.u.copy(UP).applyQuaternion(PL.q); PL.spd = 150; PL.rib.forEach(r => r.clear()); camInit = false;
}
function startGorge() {
  const du = DUEL.on && DUEL.mi == 'gorge', sd = du ? DUEL.seed : goToday();
  const A = Object.assign(goNew(sd), { last: du ? DUEL.v : PROG.gorge | 0, du });
  MI = { m: { n: 'Hẻm Gió', ch: 0, par: 0, steps: [] }, i: null, race: { gorge: true }, gorge: A, k: 0, s: {}, t: 0, low: 1, ease: 1, rings: [], ally: null, det: 0, end: 0, win: false, why: '', on: true, rec: [], rt: 0 };
  const g = store.get('ghost-gorge'); if (isObj(g) && g.sd === sd && Array.isArray(g.p) && g.p.length > 40) { const m = new THREE.Mesh(heroGeo(HEROES[g.h] ? g.h : 0), RC.mat = RC.mat || ghostMat()); m.visible = false; m.renderOrder = 5; scene.add(m); MI.ghost = { m, p: g.p }; } // bóng ma lượt xa nhất của mình trong đúng hẻm này
  clearRadio(); $('app').classList.add('free'); setDay(...GO_ZONE[0].sky); SND.mood(3);
  goEnter(A); PL.sw = 0;
  if (A.last > 300) A.flagAt = A.last; say(du ? 'Lời thách' : 'Hẻm Gió', du ? 'Bay xa hơn ' + met(A.last) : A.last ? 'Kỷ lục ' + met(A.last) : 'Bay sát vách để nạp Tăng tốc', 3); SND.play('wave');
}

function goLoc(A, p) { // vị trí so với hẻm: k là nút phía sau, t phần đường tới nút sau, x lệch ngang
  const L = A.nodes; for (let g = 0; g < 6; g++) { const b = L[A.k + 1], dx = p.x - b.x, dz = p.z - b.z; if (dx * Math.sin(b.h) - dz * Math.cos(b.h) > 0) A.k++; else break; }
  const n = L[A.k], dx = p.x - n.x, dz = p.z - n.z, a = dx * Math.sin(n.h) - dz * Math.cos(n.h); return { t: clamp(a / GO_DS, 0, 1), x: dx * Math.cos(n.h) + dz * Math.sin(n.h), h: n.h, a };
}
function goCrash(A, nx, nz, why) { // nx, nz: hướng đẩy ra khỏi đá
  if (PL.inv <= 0) { hurt(A.cs ? 10 : A.d < 1500 ? 24 : 36, 'wall'); PL.inv = 1.1; PL.spd *= .72; A.hits = (A.hits || 0) + 1; A.why = why; } else G.shake = Math.max(G.shake, .3); explode(PL.pos, v3(), .35, { clean: true });
  const n = A.nodes[A.k + 1]; goDir(n.h, T2); T2.x += nx * .35; T2.z += nz * .35; T2.y = clamp(PL.f.y * .4, -.15, .2); TM.lookAt(T1.set(0, 0, 0), T2, UP); PL.q.slerp(TQ.setFromRotationMatrix(TM), .75); PL.f.copy(FWD).applyQuaternion(PL.q); PL.ax *= .2;
}
function updateGorge(dt) {
  const A = MI.gorge; if (MI.end) { if ((MI.end -= dt) <= 0) finishGorge(); return; } if (G.over) return; MI.t += dt; if ((MI.rt += dt) >= .125) { MI.rt -= .125; if (MI.rec.length < 8000) MI.rec.push(Math.round(PL.pos.x), Math.round(PL.pos.y), Math.round(PL.pos.z), Math.round(PL.bank * 100) / 100); } moveGhost(); goBody(A, dt);
}
function goBody(A, dt) { // va chạm, lực gió, chướng ngại; dùng chung cho Hẻm Gió và chương 7
  const p = PL.pos, l = goLoc(A, p), n = A.nodes[A.k]; A.sp = (A.k + l.t) * GO_DS; A.d = Math.max(A.d, (A.k - 4 + l.t) * GO_DS);
  // Dựng khúc mới phía trước, cất khúc đã qua; mỗi khung hình nhiều nhất một khúc
  const c = A.k / GO_N | 0; for (const k of GO.pool) if (k.c >= 0 && k.c < c - 1) { k.c = -1; k.m.visible = false; } for (let j = c; j < c + 8; j++) if (!GO.pool.some(k => k.c == j)) { goChunk(A, j); break; }
  A.rocks = A.rocks.filter(o => o.i > A.k - 14 || goDrop(o));
  // Vách hai bên và miệng hẻm
  const sd = l.x > 0 ? 1 : -1, y = Math.max(0, p.y / goTop(A.k, sd)), e = lerp(goEdge(A, A.k, sd, y), goEdge(A, A.k + 1, sd, y), l.t) - 5, gap = e - Math.abs(l.x), rx = Math.cos(l.h) * sd, rz = Math.sin(l.h) * sd;
  if (gap < 0) { p.x += rx * (gap - 5); p.z += rz * (gap - 5); goCrash(A, -rx, -rz, 'Quệt vào vách đá'); }
  else if (gap < 15 && PL.inv <= 0) { A.wall += dt; PL.boost = Math.min(1, PL.boost + .5 * dt); if ((A.snd = (A.snd || 0) - dt) < 0) { A.snd = .3; SND.play('skim', { v: .5 }); buzz(8); } if (Math.random() < dt * 50 * FX.scale) puff(p.x + rx * gap, p.y + rnd(-4, 4), p.z + rz * gap, PL.vel.x * .5 - rx * 10, rnd(-6, 8), PL.vel.z * .5 - rz * 10, rnd(.4, .9), 1.5, 8, SMOKE, .8, .62, .5, .5, 1.5, -4); }
  else { if (A.wall > .6) { ev('risk'); pop(p.clone(), 'Sát vách ' + A.wall.toFixed(1) + ' giây'); } A.wall = 0; }
  const roof = 178; if (p.y > roof) { const k = Math.min(1, (p.y - roof) / 30); PL.q.premultiply(TQ.setFromAxisAngle(PL.r, -(PL.f.y + .12) * k * 5 * dt)); p.y -= k * 40 * dt; if (p.y > 212) p.y = 212; if (!A.roof && k > .4) { A.roof = 1; pop(p.clone(), 'Gió trên miệng hẻm ép xuống'); } }
  // Trợ lái cho cảm ứng và tay cầm: mũi đang chĩa vào vách thì tự bẻ nhẹ về giữa hẻm, đẩy cần ngược lại vẫn thắng
  if (opt.aim && (isTouch || PAD.on) && gap > 0) { const j = A.k + 1 + Math.round(PL.spd * .55 / GO_DS), m = A.nodes[j], fx = p.x + PL.vel.x * .6 - m.x, fz = p.z + PL.vel.z * .6 - m.z, x = fx * Math.cos(m.h) + fz * Math.sin(m.h), over = Math.abs(x) - goEdge(A, j, x > 0 ? 1 : -1, y) + 26; if (over > 0) PL.q.premultiply(TQ.setFromAxisAngle(UP, Math.sign(x) * Math.min(1, over / 40) * .38 * dt)); }
  if (p.y < 34 && PL.f.y < .05) PL.q.premultiply(TQ.setFromAxisAngle(PL.r, (34 - p.y) / 34 * (A.cs ? 3 : 1.5) * dt)); // gió mặt nước nâng mũi, đỡ rơi oan vì mải nhìn vách
  // Không cho quay ngược lại
  goDir(A.nodes[A.k + 2].h, T2); const fw = PL.f.dot(T2); if (fw < .5) { const s = PL.f.x * T2.z - PL.f.z * T2.x; PL.q.premultiply(TQ.setFromAxisAngle(UP, (s > 0 ? -1 : 1) * (.5 - fw) * 4 * dt)); }
  for (const o of A.rocks) { if (Math.abs(o.i - A.k) > 3) continue; const m = A.nodes[o.i], dx = p.x - m.x, dz = p.z - m.z, a = dx * Math.sin(m.h) - dz * Math.cos(m.h), x = dx * Math.cos(m.h) + dz * Math.sin(m.h), u = o.k == 'pil' ? x - o.x : p.y - o.y, R = Math.hypot(a, u);
    if (R < o.r + 4) { const f = (o.r + 9) / Math.max(1, Math.abs(u)) * (u < 0 ? -1 : 1); if (o.k == 'pil') { p.x += Math.cos(m.h) * (u * f - u); p.z += Math.sin(m.h) * (u * f - u); goCrash(A, Math.cos(m.h) * Math.sign(f), Math.sin(m.h) * Math.sign(f), 'Đâm vào cột đá'); } else { p.y = Math.max(8, o.y + u * f); goCrash(A, 0, 0, 'Đâm vào cầu đá'); } o.hit = 1; }
    else if (!o.hit && !o.ok && a > 0) { o.ok = 1; if (R < o.r + 18 && PL.inv <= 0) { PL.boost = Math.min(1, PL.boost + .2); pop(p.clone(), 'Sượt đá'); SND.play('skim'); ev('risk'); } } }
  A.lamps = A.lamps.filter(o => { if (o.i < A.k - 3) return goDrop(o); if (Math.abs(o.i - A.k) < 4 && o.p.distanceTo(p) < 19) { goDrop(o); A.got++; PL.hp = Math.min(hero().hp, PL.hp + 2); PL.boost = Math.min(1, PL.boost + .07); SND.play('tick'); puff(o.p.x, o.p.y, o.p.z, PL.vel.x * .8, PL.vel.y * .8, PL.vel.z * .8, .3, 2, 6, RING, 5, 3, 1, .5); return false; } o.m.rotation.y += dt * 2; return true; });
  goFall(A, dt); goGust(A, dt); if (A.cs) return;
  // Mốc đường: mỗi nghìn mét, trời đổi, vượt kỷ lục
  const km = A.d / 1000 | 0; if (km > A.km) { A.km = km; ev('canyon'); SND.play('lantern'); if (km * 1000 % GO_ZL) G.chain = { t: 1.8, s: met(km * 1000), c: GOLD }; } const sk = A.d / GO_ZL | 0; if (sk > A.sky) { A.sky = sk; const z = GO_ZONE[sk % GO_ZONE.length]; setDay(...z.sky); G.white = .35; say(z.n, met(sk * GO_ZL), 2.2); SND.play('wave'); }
  if (A.flagAt && !A.flag) { const i = Math.round(A.flagAt / GO_DS) + 4, q = A.nodes[i]; if (q) { const m = A.flag = new THREE.Mesh(GEO.ring, MAT.ring); m.position.set(q.x, 95, q.z); m.rotation.y = -q.h; m.scale.setScalar(1.5); scene.add(m); } }
  if (A.last && A.d > A.last && !A.rec) { A.rec = 1; if (A.flag) { scene.remove(A.flag); A.flag = null; } SND.play('win'); say(A.du ? 'Thắng lời thách' : 'Kỷ lục mới', 'Từ đây mỗi mét đều là mét mới', 2.5); }
}
/* Đá lở: từ 3.500 m, tảng đá rời miệng hẻm đúng lúc máy bay còn cách hơn một giây, có bụi báo trước. */
function goFall(A, dt) {
  if ((A.cs || A.d > 3500) && (A.nextFall = A.nextFall || A.d + 300) < A.d) {
    A.nextFall = A.d + A.Q(700, 1300); const i = A.k + Math.round(PL.spd * 2.1 / GO_DS), n = A.nodes[i]; if (n && !A.rocks.some(o => Math.abs(o.i - i) < 5)) { const sd = A.Q() < .5 ? -1 : 1, x = goEdge(A, i, sd, 225) - 4, to = A.Q(-10, 34), rt = goRt(n.h, v3()).multiplyScalar(sd), m = new THREE.Mesh(goGeo(goZone(A.d)), goMat()), r = A.Q(9, 13); m.scale.set(r, r * 1.7, r); m.castShadow = true; m.position.set(n.x + rt.x * x, 235, n.z + rt.z * x); scene.add(m); (A.falls = A.falls || []).push({ m, r, v: 0, i, s: A.Q(1, 3), h: rt.multiplyScalar(-(x - to) / 2.2) });
      for (let q = 0; q < 16; q++) puff(m.position.x + rnd(-14, 14), 225 + rnd(-8, 8), m.position.z + rnd(-14, 14), rnd(-8, 8), rnd(-24, 2), rnd(-8, 8), rnd(1, 2), 5, 26, SMOKE, .8, .62, .5, .7, 1, -10); snd3('boom', m.position, .5, 1600); if (!A.warn && !A.cs) { A.warn = 1; say('Đá lở', 'Nhìn bụi trên miệng hẻm mà tránh', 2); } }
  }
  if (A.falls) A.falls = A.falls.filter(o => { const p = o.m.position; o.v += 62 * dt; p.y -= o.v * dt; if (p.y > 0) p.addScaledVector(o.h, dt); o.m.rotation.x += o.s * dt; o.m.rotation.z += dt; if (Math.random() < dt * 24 * FX.scale) puff(p.x, p.y + o.r, p.z, 0, -o.v * .3, 0, .9, 4, 13, SMOKE, .8, .62, .5, .4, 1, 0); const dx = PL.pos.x - p.x, dz = PL.pos.z - p.z; if (!o.hit && Math.hypot(dx, dz) < o.r + 4 && Math.abs(PL.pos.y - p.y) < o.r * 1.5 + 4) { o.hit = 1; const l = Math.hypot(dx, dz) || 1; goCrash(A, dx / l, dz / l, 'Trúng đá lở'); } if (p.y > -20) { if (!o.wet && p.y < 4) { o.wet = 1; splash(p.x, p.z, 2.4); snd3('splash', p, 1, 1200); } return true; } return goDrop(o); });
}
/* Gió giật: từ 2.500 m, vài giây gió thổi ngang một phía, có vệt gió để đoán hướng. */
function goGust(A, dt) {
  if (A.gust > 0) { A.gust -= dt; const n = A.nodes[A.k], k = Math.sin(clamp(A.gust / A.gT, 0, 1) * Math.PI) * A.gS, rt = goRt(n.h, T1); PL.pos.addScaledVector(rt, k * 26 * dt); if (Math.random() < dt * 60 * FX.scale) { const f = rnd(40, 220), u = -Math.sign(A.gS) * rnd(20, 60); puff(PL.pos.x + PL.f.x * f + rt.x * u, PL.pos.y + rnd(-30, 40), PL.pos.z + PL.f.z * f + rt.z * u, rt.x * A.gS * 130, 0, rt.z * A.gS * 130, .55, 1, 3, SMOKE, 1.2, 1.15, 1.1, .5, .3, 0); } }
  else if (A.d > (A.nextGust = A.nextGust || 2600)) { A.nextGust = A.d + A.Q(1500, 2600); A.gT = A.gust = A.Q(1.8, 2.6); A.gS = A.Q() < .5 ? -1 : 1; SND.play('wave'); pop(PL.pos.clone(), A.gS > 0 ? 'Gió giật sang phải' : 'Gió giật sang trái'); }
}
const gorgeGoal = () => { const A = MI.gorge; return A.rec ? (A.du ? 'Thắng lời thách' : 'Kỷ lục mới') : A.last ? (A.du ? 'Lời thách ' : 'Kỷ lục ') + met(A.last) : GO_ZONE[goZone(A.d)].n; };
function finishGorge() {
  const A = MI.gorge, d = Math.floor(A.d), old = PROG.gorge | 0, best = d > old, m = gorgeMedal(d), om = gorgeMedal(old); if (best) PROG.gorge = d; const g = store.get('ghost-gorge'); if (!isObj(g) || g.sd !== A.sd || !(g.d >= d)) store.set('ghost-gorge', { sd: A.sd, d, h: opt.hero, p: MI.rec }); let coin = 5 + d / 80 + A.got | 0; for (let k = om + 1; k <= m; k++) coin += [0, 60, 100, 180][k]; pay(coin);
  $('oT').textContent = m > om ? 'Huy chương ' + MEDAL[m] : best && old ? 'Kỷ lục mới' : PL.pos.y < 14 && !A.why ? 'Chạm mặt nước' : A.why || 'Hết hẻm'; $('oS').hidden = false; $('oS').textContent = met(d);
  const nx = !best && old - d < old * .15 ? 'Chỉ còn thiếu ' + met(old - d + 1) + ' là phá kỷ lục.' : m < 3 ? 'Cần ' + met(GMEDAL[2 - m]) + ' để được huy chương ' + MEDAL[m + 1] + '.' : 'Kỷ lục ' + met(Math.max(old, d)) + '.'; $('oD').textContent = `Bay ${secs(MI.t)}${MI.t < 60 ? ' giây' : ''}, nhặt ${A.got} lồng đèn. ${isObj(g) && g.sd === A.sd && !best && g.d < d ? 'Xa nhất hôm nay. ' : ''}` + (duelEnd(d > DUEL.v) || nx);
  $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true; $('oL').textContent = (G.notes || []).slice(0, 2).join('. '); $('oL').hidden = !$('oL').textContent; G.notes = []; $('revive').hidden = true;
  $('again').textContent = 'Bay lại'; $('again').onclick = () => begin(false, null, 'gorge'); $('swap').onclick = () => openHangar({ mi: 'gorge' }); $('share').onclick = () => shareCard(met(d), 'Hẻm Gió', '#thach=gorge.' + A.sd + '.' + d); $('home').textContent = 'Về Thử sức'; $('home').onclick = () => { show('menu'); openPage('modes'); }; show('over'); SND.mood(0);
}
