'use strict';
/* Bay ngắm cảnh có đích đến: mỗi lần chỉ đường tới một kỳ quan trên vịnh. Tới nơi thì ghi vào sổ, trời đổi sắc rồi hiện nơi tiếp theo.
   PROG.sight nhớ những nơi đã tìm thấy, giữ nguyên id. */
const SIGHTS = [
  { id: 'whale', n: 'Cá voi lưng bạc', r: 260, w: 'seu', t: 'Cá voi lưng bạc. Người vịnh tin rằng ai gặp nó thì năm ấy trời yên biển lặng.' },
  { id: 'light', n: 'Hải đăng Mũi Én', r: 260, w: 'lam', t: 'Hải đăng Mũi Én! Bố tôi từng thắp ngọn đèn đó mỗi đêm.' },
  { id: 'wreck', n: 'Xác tàu Quạ', r: 260, w: 'chua', t: 'Con tàu đầu tiên của ta. Cứ để nó nằm đó. Có những thứ nên nằm yên.' },
  { id: 'lamp', n: 'Đèn trời tổ', y: 1050, r: 230, w: 'lam', t: 'Chiếc đèn trời đầu tiên của vịnh. Người ta thắp lại nó mỗi khi có người trở về.' },
  { id: 'gate', n: 'Cổng Đá', y: 0, r: 120, w: 'seu', t: 'Chui lọt Cổng Đá! Ngày xưa ta phải thử ba lần mới dám.' },
  { id: 'old', n: 'Bác Sếu tập bay', y: 850, r: 170, w: 'seu', t: 'À, bị bắt gặp rồi. Đừng nói với Lam là ta lại trốn đi bay nhé.' }
];
const HOURS = [[.85, 0], [.25, 1], [.6, 0], [.45, 3], [1, 0], [.7, 3]];
const SG = { cur: null, left: [], n: 0, geo: {} };
function sightGeo(id) {
  if (SG.geo[id]) return SG.geo[id]; const b = new Build(), rock = '#5d5148', moss = '#4f6b45';
  if (id == 'whale') {
    b.loft([[-46, 1, 1, 0], [-42, 8, 7, 0], [-28, 12, 11, 1], [-6, 13, 12, 1], [18, 8, 8, 1], [38, 3, 3.4, 2], [48, 1, 1.4, 3]], '#5f7f97', 0, 24); b.loft([[-43, 5, 3, -5], [-26, 9.5, 5, -6.5], [-4, 10, 5, -7], [16, 5, 3, -4]], '#d9e4e6', 0, 20);
    for (const s of [-1, 1]) { b.at(GEO.sph, '#4f6d84', s * 17, -4, -16, 0, s * .5, s * -.35, 11, 1.2, 4.5); b.at(GEO.sph, '#4f6d84', s * 8, 3.5, 51, 0, s * -.5, s * .12, 9, .9, 4); b.at(GEO.sph, '#10151c', s * 10.6, 0, -33, 0, 0, 0, .9); }
  } else if (id == 'light') {
    b.at(GEO.sph, rock, 0, -6, 0, 0, .3, 0, 58, 26, 46); b.at(GEO.sph, moss, 6, 6, 4, 0, .8, 0, 36, 17, 30); for (let i = 0; i < 6; i++) b.at(GEO.cyl, i % 2 ? '#c8402a' : '#f3e6cf', 0, 27 + i * 12, 0, Math.PI / 2, 0, 0, 9 - i * .7, 9 - i * .7, 12);
    b.at(GEO.cyl, '#3a3346', 0, 94, 0, Math.PI / 2, 0, 0, 8, 8, 2); b.at(GEO.cyl, '#3a3346', 0, 107, 0, Math.PI / 2, 0, 0, 6.5, 6.5, 2); b.at(GEO.sph, '#c8402a', 0, 108, 0, 0, 0, 0, 6, 5, 6); b.at(GEO.box, '#f3e6cf', 22, 25, 8, 0, .5, 0, 18, 11, 12); b.at(GEO.box, '#a8452f', 22, 32, 8, 0, .5, 0, 20, 3.5, 14);
  } else { // cổng đá: nửa vòng đá trên hai trụ
    b.at(new THREE.TorusGeometry(92, 24, 9, 22, Math.PI), rock, 0, 34, 0); b.at(new THREE.TorusGeometry(97, 20, 8, 20, Math.PI * .7), moss, 0, 40, 0, 0, 0, Math.PI * .15, 1, 1.04, .9);
    for (const s of [-1, 1]) { b.at(GEO.sph, rock, s * 94, 14, 0, 0, s, 0, 38, 56, 34); b.at(GEO.sph, moss, s * 112, 2, 12, 0, s, 0, 40, 22, 34); }
  }
  return SG.geo[id] = b.geo();
}
function sightMesh(s) {
  if (s.id == 'old') { const m = jetMesh(GEO.seu, true); m.scale.setScalar(1.6); return m; }
  if (s.id == 'lamp') { const m = new THREE.Mesh(deco.lm.geometry, deco.lm.material); m.scale.setScalar(17); return m; }
  if (s.id == 'wreck') { const m = new THREE.Mesh(GEO.ship, MAT.dull); m.rotation.set(-.3, 1, .55); m.scale.setScalar(1.7); return m; }
  const g = new THREE.Group(), m = new THREE.Mesh(sightGeo(s.id), SG.mat = SG.mat || M({ vertexColors: true, roughness: .8 })); g.add(m); g.body = m;
  if (s.id == 'light') { const l = new THREE.Mesh(GEO.sph, SG.glow = SG.glow || new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 4.6, 1.8) })); l.scale.setScalar(4.6); l.position.y = 100; g.add(l); }
  if (s.id == 'whale') m.scale.setScalar(1.5); return g;
}
function clearSight() { if (SG.cur) scene.remove(SG.cur.m); SG.cur = null; }
function startSights() { const seen = PROG.sight || {}, mix = a => a.sort(() => Math.random() - .5); SG.left = [...mix(SIGHTS.filter(s => !seen[s.id])), ...mix(SIGHTS.filter(s => seen[s.id]))]; SG.n = 0; nextSight(); }
function nextSight() {
  clearSight(); const s = SG.left.shift(); if (!s) return; const p = v3(), a = v3(); // chọn chỗ thoáng phía trước, tránh đảo
  for (let q = 0; q < 24; q++) { a.copy(PL.f).setY(0).normalize().applyAxisAngle(UP, rnd(-.5, .5) * (1 + q * .15)); p.copy(PL.pos).addScaledVector(a, 1900 + rnd(500)).setY(s.y > 200 ? s.y : 2); if (!islandHit(p, s.y > 200 ? 60 : 190)) break; }
  const m = sightMesh(s); m.position.copy(p); if (s.id == 'gate') m.rotation.y = Math.atan2(a.x, a.z); if (s.id == 'light' || s.id == 'lamp') m.rotation.y = 1; scene.add(m); SG.cur = { s, m, p, at: p.clone(), t: 0 }; if (s.id == 'gate') SG.cur.at.y = 75;
}
function updateSights(dt) {
  const c = SG.cur; if (!c) return; const { s, m, p } = c; c.t += dt;
  if (s.id == 'whale') { // lướt đi rồi phóng mình khỏi mặt nước
    const k = c.t % 9 / 9 * 6.283, y = Math.sin(k) * 34 - 8, up = Math.cos(k); p.x += dt * 16; m.position.set(p.x, y, p.z); m.rotation.set(0, -Math.PI / 2, 0); m.body.rotation.x = up * .5; c.at.set(p.x, 20, p.z);
    if (Math.abs(y) < 9 && Math.random() < dt * 60 * FX.scale) puff(p.x + rnd(-40, 40), 3, p.z + rnd(-18, 18), rnd(-10, 10), rnd(12, 34), rnd(-10, 10), rnd(.8, 1.6), 5, 20, SMOKE, .85, .8, .82, .5, 1, 1);
  } else if (s.id == 'old') { const a = c.t * .32; m.position.set(p.x + Math.cos(a) * 230, p.y + Math.sin(a * 2) * 30, p.z + Math.sin(a) * 230); m.rotation.set(0, -a + Math.PI, 0); m.rotateZ(.45); m.flames.forEach(f => f.scale.set(.6, .6, 6)); c.at.copy(m.position); }
  else if (s.id == 'lamp') { m.position.y = p.y + Math.sin(c.t * .5) * 14; m.rotation.y += dt * .08; }
  else if (s.id == 'wreck' && Math.random() < dt * 5) puff(p.x + rnd(-20, 20), 26, p.z + rnd(-20, 20), 4, 9, 0, 4, 8, 34, SMOKE, .16, .14, .17, .5, .6, 2);
  if (!c.found && c.at.distanceTo(PL.pos) < s.r) foundSight(c);
  if (c.found && (c.found -= dt) <= 0) { const [d, th] = HOURS[(SG.n - 1) % HOURS.length]; setDay(d, th); G.white = .5; nextSight(); if (!SG.cur) say('Đã đi khắp vịnh', 'Trời còn rộng, cứ bay thôi', 5); }
}
function foundSight(c) {
  const s = c.s, seen = PROG.sight = PROG.sight || {}, first = !seen[s.id]; if (first) { seen[s.id] = 1; pay(60); } saveProg(); SG.n++; const k = SIGHTS.filter(x => seen[x.id]).length;
  say(s.n, first ? `Kỳ quan ${k}/${SIGHTS.length}, thưởng 60 xu` : 'Gặp lại', 5); SND.play('win'); talk(s.w, s.t); c.found = 9;
}
