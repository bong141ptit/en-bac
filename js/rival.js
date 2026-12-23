'use strict';
/* Ba đối thủ trên đường đua: mỗi chiếc bay đúng nhịp của một huy chương, nên vượt được ai là biết mình đang giữ huy chương gì.
   Đường bay tính sẵn một lần cho mỗi đường đua: đường cong qua tâm các vòng, 8 điểm mỗi giây, tự nhấc lên nếu cắt vào đảo. */
const RIVALS = [
  { k: 'gold', n: 'Bác Sếu', g: () => GEO.seu, x: 0, y: 11 },
  { k: 'silver', n: 'Cựu binh', g: () => GEO.players[3], x: 27, y: -8 },
  { k: 'bronze', n: 'Tân binh', g: () => GEO.players[1], x: -27, y: -6 }
];
const RVP = {}, RV_N = 480; // đường cong chia đều theo độ dài
function rivalPath(r, L) {
  if (RVP[r.id]) return RVP[r.id]; const a = L[0], z = L.at(-1), P = [a.p.clone().addScaledVector(a.d, -900), ...L.map(o => o.p.clone()), z.p.clone().addScaledVector(z.d, 700).setY(z.p.y + 90), z.p.clone().addScaledVector(z.d, 1700).setY(z.p.y + 420)];
  const c = new THREE.CatmullRomCurve3(P, false, 'centripetal'); c.arcLengthDivisions = 900; const Q = c.getSpacedPoints(RV_N), len = c.getLength(), up = Q.map(p => { let y = 0; while (y < 260 && islandHit(T1.copy(p).setY(p.y + y), 12)) y += 12; return y; });
  Q.forEach((p, i) => { let m = 0; for (let j = -5; j <= 5; j++) m = Math.max(m, (up[i + j] || 0) * (1 - Math.abs(j) / 7)); p.y += m; });
  const s = L.map(o => { let b = 0, bd = 1e9; Q.forEach((p, i) => { const d = p.distanceToSquared(o.p); if (d < bd) { bd = d; b = i; } }); return b / RV_N * len; }); return RVP[r.id] = { Q, len, s };
}
const rivalAt = (W, s, o) => { const f = clamp(s / W.len, 0, .9999) * RV_N, i = f | 0; return o.copy(W.Q[i]).lerp(W.Q[i + 1], f - i); };
function startRivals(r, L) {
  MI.way = rivalPath(r, L); MI.rank = 0; MI.riv = RIVALS.map(t => { const m = jetMesh(t.g(), false); m.scale.setScalar(1.5); scene.add(m); return { t, m, T: r[t.k], s: 0, d: L[0].d.clone(), p: v3(), b: 0, rib: new Ribbon(scene, 40, .4, 8), spd: 0 }; });
}
function clearRivals() { if (MI && MI.riv) for (const v of MI.riv) { scene.remove(v.m); v.rib.dispose(); } if (MI) MI.riv = null; }
function myWay() { // quãng đường mình đã đi, tính theo vòng sắp tới
  const W = MI.way, n = MI.n, r = MI.rings[0]; if (!r) return W.s.at(-1) + 1; return Math.max(n ? W.s[n - 1] : 0, W.s[n] - PL.pos.distanceTo(r.p));
}
function updateRivals(dt) {
  if (!MI.riv) return; const W = MI.way, a = W.s[0], z = W.s.at(-1), me = MI.end ? null : myWay(); let rank = 1;
  for (const v of MI.riv) {
    // Trước vạch xuất phát thì bay ngang hàng với mình; qua vạch rồi thì theo đúng nhịp huy chương, đầu chậm cuối nhanh một chút
    if (MI.on) { v.go = (v.go || 0) + dt; const u = v.go / v.T; v.s = u < 1 ? a + (z - a) * (u - .035 * Math.sin(6.283 * u)) : z + (v.go - v.T) * (z - a) / v.T; } else v.s = clamp(me + 26 + v.t.x * .5, 0, a - 1);
    rivalAt(W, v.s, v.p); rivalAt(W, v.s + 40, T2); T2.sub(v.p).normalize(); const tn = v.d.x * T2.z - v.d.z * T2.x; v.d.lerp(T2, 1 - Math.exp(-5 * dt)).normalize(); v.b = lerp(v.b, clamp(-tn * 9, -1.2, 1.2), 1 - Math.exp(-4 * dt));
    v.p.x += -v.d.z * v.t.x; v.p.z += v.d.x * v.t.x; v.p.y = Math.max(16, v.p.y + v.t.y); v.m.visible = v.s < W.len - 60; orient(v, v.m, v.b); v.m.flames.forEach(f => f.scale.z = 6 + Math.random() * 2);
    if (v.m.visible) v.rib.push(T1.copy(v.p).addScaledVector(v.d, -9), .45); else v.rib.clear(); if (me !== null && v.s > me) rank++;
  }
  if (MI.end || !MI.on) return; if (MI.rank && rank != MI.rank && MI.t > 1.5) { const up = rank < MI.rank, v = MI.riv.filter(v => up ? v.s < me : v.s > me).sort((x, y) => Math.abs(x.s - me) - Math.abs(y.s - me))[0]; if (v && (G.t - (MI.rkT || 0) > 1.2)) { MI.rkT = G.t; G.tag = { t: 1.8, s: up ? 'Vượt ' + v.t.n : v.t.n + ' vượt lên' }; if (up) { SND.play('drop'); buzz(15); } } } MI.rank = rank;
}
function drawRivals() {
  if (!MI || !MI.riv || G.over) return; for (const v of MI.riv) { const d = v.p.distanceTo(PL.pos), s = scr(v.p); if (!v.m.visible || s.b || d > 1500 || d < 25 || s.x < 20 || s.x > W - 20) continue; const c = MCOL[{ gold: 3, silver: 2, bronze: 1 }[v.t.k]]; hx.globalAlpha = clamp((1500 - d) / 500, .25, .95); if (kmFree(s.x, s.y - 16)) txt(v.t.n, s.x, s.y - 16, 13, c, 'center'); hx.globalAlpha = 1; }
}
