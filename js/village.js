'use strict';
/* Giữ làng chài: làng nhà sàn bên chân đảo, địch kéo tới từng đợt. Giữa hai đợt chọn một thẻ: gia cố làng hoặc nâng máy bay.
   Dùng khung nhiệm vụ (MI) với MI.village; làng là MI.ally có fixed = true. Kỷ lục nằm ở PROG.vil = { w: số đợt đã giữ, s: điểm }. */
const VIL = {
  vgun: { n: 'Ụ pháo', d: 'Thêm một ụ pháo tự bắn địch bay gần làng', max: 4 }, vsam: { n: 'Tên lửa bờ', d: 'Cứ vài giây làng phóng một tên lửa đuổi địch', max: 3 },
  vwall: { n: 'Gia cố nhà sàn', d: 'Làng bền thêm 220 và sửa ngay 220', max: 4 }, vfix: { n: 'Thợ sửa', d: 'Làng tự hồi 3 điểm mỗi giây', max: 3 }
};
const VB = []; // bom đang rơi
const vilOk = () => PROG.all || !!PROG.stars[4];
const vilGlow = () => MAT.vil = MAT.vil || new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3, 1.1) });
function villageGeo() {
  const b = new Build(), roof = new THREE.ConeGeometry(1, 1, 4), W = ['#e9d7b4', '#d9bf95', '#c9ad86', '#efe3c8'], R = ['#b5482f', '#9c3b2c', '#c65b35', '#7f4a35'], T = '#6e5140', G2 = new Build(); roof.rotateY(Math.PI / 4); let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, B = (c, x, y, z, w, h, l, a = 0) => b.at(GEO.box, c, x, y, z, 0, a, 0, w, h, l);
  const H = []; for (let i = 0; i < 17; i++) { const ring = i < 6 ? 46 : 88, k = i < 6 ? i / 6 : (i - 6) / 11, a = k * 6.283 + (i < 6 ? .3 : 0), x = Math.cos(a) * ring, z = Math.sin(a) * ring; H.push([x, z]); const w = 17 + r() * 8, l = 14 + r() * 7, h = 9 + r() * 5, y = 9 + r() * 2, t = -a + Math.PI / 2;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.at(GEO.box, T, x + (Math.cos(t) * sx * w + Math.sin(t) * sz * l) * .42, y / 2 - 2, z + (-Math.sin(t) * sx * w + Math.cos(t) * sz * l) * .42, 0, t, 0, 1.4, y + 4, 1.4);
    B(T, x, y, z, w + 6, 1.4, l + 6, t); B(W[i % 4], x, y + h / 2, z, w, h, l, t); b.at(roof, R[(i * 3) % 4], x, y + h + 4.5, z, 0, t, 0, w * .92, 9, l * .92); B('#3a2620', x, y + 4, z, w * .24, 7, l + .5, t); G2.at(GEO.sph, '#fff', x + Math.sin(t) * l * .62, y + h * .8, z + Math.cos(t) * l * .62, 0, 0, 0, 1.5); }
  for (let i = 0; i < 6; i++) { const [x, z] = H[i], a = Math.atan2(x, z); B(T, x * .5, 8.4, z * .5, 5, 1, 46, a); const o = H[6 + Math.round(i * 11 / 6) % 11]; B(T, (x + o[0]) / 2, 8.6, (z + o[1]) / 2, 5, 1, Math.hypot(x - o[0], z - o[1]), Math.atan2(o[0] - x, o[1] - z)); }
  for (let i = 0; i < 7; i++) b.at(GEO.cyl, i % 2 ? '#d8432a' : '#f4ead6', 0, 6 + i * 9, 0, Math.PI / 2, 0, 0, 7.5 - i * .5, 7.5 - i * .5, 9); B('#4a3a36', 0, 66, 0, 13, 1.6, 13); G2.at(GEO.sph, '#fff', 0, 71, 0, 0, 0, 0, 4); b.at(roof, '#b5482f', 0, 77.5, 0, 0, 0, 0, 7, 6, 7); // hải đăng giữa làng
  for (let i = 0; i < 9; i++) { const a = i * .7 + .2, R0 = 118 + (i % 3) * 16, x = Math.cos(a) * R0, z = Math.sin(a) * R0; b.at(GEO.sph, i % 2 ? '#a8432e' : '#2f6f86', x, .8, z, 0, a * 2, 0, 3.4, 2.4, 11); B('#e9d7b4', x, 9, z, .5, 15, .5); b.at(GEO.box, '#e8a05a', x, 10, z, 0, a * 2, 0, .4, 10, 8); G2.at(GEO.sph, '#fff', x, 17.5, z, 0, 0, 0, 1.1); }
  return [b.geo(), G2.geo()];
}
function startVillage() {
  clearRadio(); VB.length = 0; updateIslands(PL.pos); let s = null, bd = 9e9; for (const i of isl.list) { const d = Math.hypot(i.x - PL.pos.x, i.z - PL.pos.z), near = isl.list.some(o => o !== i && Math.hypot(o.x - i.x, o.z - i.z) < o.r + i.r + 330); if (d + (near ? 4000 : 0) + (i.r < 100 ? 3000 : 0) < bd) { bd = d + (near ? 4000 : 0) + (i.r < 100 ? 3000 : 0); s = i; } }
  const o = s ? T1.set(PL.pos.x - s.x, 0, PL.pos.z - s.z).normalize().clone() : PL.f.clone().setY(0).normalize(), p = s ? v3(s.x, 0, s.z).addScaledVector(o, s.r * 1.35 + 150) : PL.pos.clone().setY(0); p.y = 0;
  const g = GEO.vil = GEO.vil || villageGeo(), m = new THREE.Group(); m.add(new THREE.Mesh(g[0], MAT.dull), new THREE.Mesh(g[1], vilGlow())); m.position.copy(p); scene.add(m);
  MI = { m: { n: 'Giữ làng chài', ch: 0, par: 0, steps: [] }, i: null, village: true, w: 0, rest: 0, k: 0, s: {}, t: 0, low: 1, ease: 1, rings: [], det: 0, end: 0, win: false, why: '', out: o, up: {}, guns: [], sam: 4, seen: 0,
    ally: { fixed: true, kind: 'lang', name: 'Làng chài', pos: p.clone().setY(24), vel: v3(), d: o.clone(), hp: 620, max: 620, r: 74, m, smoke: 0 } };
  PL.pos.copy(p).addScaledVector(o, 260).setY(430); TM.lookAt(T1.set(0, 0, 0), o, UP); PL.q.setFromRotationMatrix(TM); PL.f.copy(o); PL.r.set(1, 0, 0).applyQuaternion(PL.q); PL.u.copy(UP); for (let i = 0; i < 1; i++) addGun(); vilWave();
}
function addGun() { // ụ pháo trên bè, đặt đều quanh làng
  const i = MI.guns.length, a = Math.atan2(MI.out.z, MI.out.x) + [-.7, .7, -1.7, 1.7, 3.1][i % 5], m = new THREE.Group(), base = new THREE.Mesh(GEO.box, MAT.gunB = MAT.gunB || new THREE.MeshStandardMaterial({ color: '#7d6a58', roughness: .9 })), top = new THREE.Group(), s = new THREE.Mesh(GEO.sph, MAT.gunT = MAT.gunT || new THREE.MeshStandardMaterial({ color: '#4d6b74', roughness: .5, metalness: .5 })); base.scale.set(20, 3, 20); base.position.y = 2; s.scale.set(6, 4.5, 6); top.position.y = 8; top.add(s);
  for (const k of [-1, 1]) { const c = new THREE.Mesh(GEO.cyl, MAT.gunT); c.scale.set(.8, .8, 15); c.position.set(k * 2.4, 1.5, -9); top.add(c); } m.add(base, top); m.position.set(Math.cos(a) * 136, 0, Math.sin(a) * 136); MI.ally.m.add(m); MI.guns.push({ top, p: MI.ally.m.position.clone().add(m.position).setY(12), cd: rnd(1), n: 0 });
}
function vilWave() {
  const w = ++MI.w, d = DIFF[opt.diff], A = MI.ally, k = w - 1, late = Math.max(0, k - 9); MI.kt = MI.t; G.wave = Math.min(4, 1 + (w >> 1)); G.dd = { ...d, hp: d.hp * (1 + .07 * k + .012 * late * late) * (1 + .4 * gearPow()), dmg: d.dmg * (1 + .05 * k + .008 * late * late), aim: d.aim * Math.min(1.6, 1 + .04 * k), mis: d.mis + (w > 6 ? 1 : 0) };
  setDay([.45, .3, .16, .06, .55, .75, .35, .2][k % 8], [0, 0, 1, 2, 3, 0, 4, 1][k % 8]); const L = w % 5 == 0 ? (w % 10 ? { bomber: 1 + (w > 5 ? 1 : 0), zep: 1, guard: 2, jet: 2 } : { bomber: 2, ace: 2, king: 1 }) : [{ jet: 2, drone: 2 + w }, { bomber: 1 + (w > 6 ? 1 : 0), jet: 2 }, { ship: 1 + (w > 5 ? 1 : 0), drone: 3 + (w >> 1) }, { bomber: 2, ace: 1, drone: 2 + (w >> 2) }][(k - (k / 5 | 0)) % 4];
  if (w > 7) L.jet = (L.jet || 0) + (w - 5 >> 2); const n = { ...L }; delete n.king; MI.dir = MI.out.clone().applyAxisAngle(UP, rnd(-1, 1));
  Object.entries(n).forEach(([t, c], g) => { for (let j = 0; j < c; j++) { const a = MI.dir.clone().applyAxisAngle(UP, (j - (c - 1) / 2) * .17 + (g % 2 ? .35 : -.2)), p = A.pos.clone().addScaledVector(a, t == 'ship' ? 2300 : t == 'bomber' ? 2500 + j * 260 : 2100 + j * 140 + g * 160); p.y = t == 'ship' ? 0 : t == 'bomber' ? 420 + j * 50 : t == 'zep' ? 460 : rnd(320, 620); if (t == 'ship') for (let q = 0; q < 14 && islandHit(T1.copy(p).setY(3), 130); q++) p.addScaledVector(a, 160); const v = a.clone().negate(), e = VARI[t] ? spawnVar(t, p, v) : spawn(t, p, v); if (t == 'bomber' || t == 'ship') e.raid = A; else if (t == 'drone' || Math.random() < .4) e.aim = A; } });
  if (L.king) { const e = spawn('king', A.pos.clone().addScaledVector(MI.dir, 2300).setY(700), MI.dir.clone().negate()); e.max = e.hp *= .3 + w * .015; } SND.mood(w % 5 == 0 ? 2 : 1); SND.play('wave');
  say(w == 1 ? 'Giữ làng chài' : 'Đợt ' + w, L.king ? 'Quạ Chúa giả dẫn đầu, đừng rời làng quá xa' : n.ship ? 'Tàu chiến đang tới gần, chặn trước khi nó vào tầm bắn' : n.bomber ? 'Hạ oanh tạc cơ trước khi nó tới làng' : 'Quạ con lao thẳng vào nhà dân', 4);
  if (w == 1) { talk('lam', 'Làng chài ngay sau lưng cậu. Chúng nhắm vào đó, đừng để lọt chiếc nào.'); talk('seu', 'Bắn từ xa. Càng gần làng càng khó cứu.'); } else if (w % 3 == 0) talk('lam', ['Tốp mới từ ngoài khơi! Dân làng đang trú dưới hầm.', 'Chúng chưa chịu thôi. Mình cũng thế.', 'Mấy đứa nhỏ trong làng đang đếm số máy bay cậu hạ đấy.'][(w / 3 | 0) % 3]);
}
function updateVillage(dt) { // trả về true khi khung nhiệm vụ không cần làm gì thêm
  const A = MI.ally, near = A.hp / A.max; vilBombs(dt); A.smoke -= dt; if (near < .7 && A.smoke < 0) { A.smoke = .1 + near * .25; const a = rnd(6.28), r = rnd(30, 90); puff(A.pos.x + Math.cos(a) * r, 16, A.pos.z + Math.sin(a) * r, rnd(-2, 2), 9, rnd(-2, 2), rnd(2, 4), 6, 24, Math.random() < .35 * (1 - near) + .1 ? FIRE : SMOKE, .2, .16, .18, .7, .5, 4); }
  if (MI.end) return true; if (MI.up.vfix) A.hp = Math.min(A.max, A.hp + 3 * MI.up.vfix * dt); vilGuns(dt);
  if (A.hp <= 0 && !A.gone) { A.hp = 0; A.gone = true; for (let i = 0; i < 7; i++) { const a = i * .9; explode(T1.set(A.pos.x + Math.cos(a) * 60, 18, A.pos.z + Math.sin(a) * 60).clone(), v3(), 2.4); } snd3('boom', A.pos, 1, 9000); G.shake = 1; endMission(false, 'Làng chài đã cháy'); return true; }
  if (MI.rest > 0) { if ((MI.rest -= dt) <= 0) { const M0 = MI; offerVil(() => { if (MI === M0) vilWave(); }); } return true; }
  if (!foes() && !queue.length && MI.t > MI.kt + 2) { MI.rest = 2.6; SND.mood(0); SND.play('win'); ev('wave'); ev('hold'); G.score += 300 + MI.w * 60; say('Giữ được đợt ' + MI.w, 'Làng còn ' + Math.ceil(100 * A.hp / A.max) + '%', 2.6); PL.hp = Math.min(hero().hp, PL.hp + 40); PL.mis = hero().mis; PL.fl = hero().fl; A.hp = Math.min(A.max, A.hp + 60); for (const m of missiles) if (m.foe) m.tgt = null; }
  return true;
}
function vilGuns(dt) {
  const A = MI.ally; for (const g of MI.guns) { let t = null, bd = 1150; for (const e of ents) if (alive(e) && !e.dead && !e.shield && !e.veil) { const d = e.pos.distanceTo(g.p); if (d < bd) { bd = d; t = e; } } g.cd -= dt; if (!t) continue;
    const w = v3().copy(t.pos).addScaledVector(t.vel, bd / 1100).sub(g.p).normalize(); TM.lookAt(T1.set(0, 0, 0), w, UP); g.top.quaternion.slerp(TQ.setFromRotationMatrix(TM), 1 - Math.exp(-6 * dt)); if (g.cd < 0) { g.n = (g.n + 1) % 7; g.cd = g.n ? .13 : 1.5; w.x += rnd(-.022, .022); w.y += rnd(-.022, .022); w.z += rnd(-.022, .022); shoot(T2.copy(g.p).addScaledVector(w, 14).clone(), w.multiplyScalar(1100), 3.2, false); puff(g.p.x + w.x * .014, g.p.y + w.y * .014, g.p.z + w.z * .014, 0, 0, 0, .06, 5, 7, GLOW, 6, 3.5, 1.2, 1); if (g.n == 1) snd3('gun', g.p, .5, 1500); } }
  if (MI.up.vsam && (MI.sam -= dt) < 0) { const t = ents.filter(e => alive(e) && !e.dead && !e.shield && !e.veil && e.pos.distanceTo(A.pos) < 2200).sort((a, b) => (b.raid ? 1 : 0) - (a.raid ? 1 : 0) || a.pos.distanceTo(A.pos) - b.pos.distanceTo(A.pos))[0]; MI.sam = t ? 9 / MI.up.vsam : .5; if (t) { const p = A.pos.clone().setY(70); launch(p, UP, t, false, 150, { dmg: 60, coast: .5, turn: 3.6, l: 8 }); snd3('missile', p, .8, 3000); } }
}
// Oanh tạc cơ bay thẳng tới làng, thả bom rồi vòng lại; tàu chiến tiến vào tầm rồi nã pháo
function raidFly(e, dt) {
  const A = e.raid, x = A.pos.x - e.pos.x, z = A.pos.z - e.pos.z, r = Math.hypot(x, z); if (A.gone || MI && MI.end) { e.raid = null; return; }
  if (e.kind == 'ship') { e.spd = lerp(e.spd, r > 1050 ? 62 : 0, dt * .4); T1.set(x, 0, z).normalize(); if (r < 1100) T1.set(-z, 0, x).normalize(); turn(e, T1.clone(), .14, dt); if (r < 1300 && (e.sh = (e.sh ?? 2) - dt) < 0) { e.sh = 3.2; const o = e.pos.clone().addScaledVector(UP, 20); puff(o.x, o.y, o.z, 0, 6, 0, .3, 14, 40, GLOW, 6, 3, 1, .9); snd3('boom', o, .8, 4000); const v = T2.copy(A.pos).sub(o), t = 2.4; VB.push({ p: o, v: v3(v.x / t + rnd(-12, 12), v.y / t + 60 * t / 2, v.z / t + rnd(-12, 12)), g: 60, d: 26 }); } return; }
  const go = e.rt > 0 ? T1.copy(e.d) : T1.set(x, (410 - e.pos.y) * .8, z); e.rt = (e.rt || 0) - dt; turn(e, go.normalize().clone(), .5, dt); e.spd = lerp(e.spd, 118, dt); e.pos.addScaledVector(e.d, e.spd * dt); e.vel.copy(e.d).multiplyScalar(e.spd); orient(e, e.m, e.bank * .6);
  const fall = Math.sqrt(2 * Math.max(1, e.pos.y) / 90) * e.spd; if (r < fall + 90 && r > 30 && !(e.rt > 0)) { if ((e.bd = (e.bd || 0) - dt) < 0) { e.bd = .22; e.bn = (e.bn || 0) + 1; VB.push({ p: e.pos.clone().addScaledVector(UP, -8), v: e.vel.clone(), g: 90, d: 22 }); snd3('missile', e.pos, .4, 1500); if (e.bn >= 6) { e.bn = 0; e.rt = 9; } } }
  const d = e.pos.distanceTo(PL.pos); if (d < 1100 && e.gun < 0) { e.gun = rnd(1.8, 3.2) / D().aim; e.burst = 5; } if (e.burst > 0 && (e.e -= dt) < 0) { e.e = .13; e.burst--; eshot(e.pos.clone().addScaledVector(UP, 4), 620, 3, .035); }
}
function vilBombs(dt) {
  const A = MI.ally; for (let i = VB.length - 1; i >= 0; i--) { const b = VB[i]; b.v.y -= b.g * dt; b.p.addScaledVector(b.v, dt); T1.copy(b.v).normalize(); T2.copy(b.p).addScaledVector(T1, -7); streak(T2, b.p, 1.6, .9, .35, .2, 1); puff(b.p.x, b.p.y, b.p.z, 0, 0, 0, .5, 2.2, 5, SMOKE, .3, .24, .26, .5, 1, 2); if (b.p.y > 12) continue; VB.splice(i, 1);
    const d = Math.hypot(b.p.x - A.pos.x, b.p.z - A.pos.z); explode(b.p.setY(14).clone(), v3(), d < 125 ? 1.5 : .8); snd3('boom', b.p, .9, 4000); if (d < 125) hitAlly(b.d); else splash(b.p.x, b.p.z, 1.4); }
}
function offerVil(then) {
  const V = Object.keys(VIL).filter(k => (MI.up[k] || 0) < VIL[k].max && !(k == 'vwall' && MI.w < 2)), P = Object.keys(PERKS).filter(k => (G.perks[k] || 0) < PERKS[k].max), take = L => L.splice(Math.random() * L.length | 0, 1)[0]; if (MI.ally.hp < MI.ally.max * .5 && V.includes('vwall')) V.splice(V.indexOf('vwall'), 1), V.unshift('vwall');
  const pk = [MI.ally.hp < MI.ally.max * .5 && V[0] == 'vwall' ? V.shift() : V.length ? take(V) : take(P), V.length && Math.random() < .5 ? take(V) : take(P), take(P)].filter(Boolean); if (!pk.length) return then();
  $('perks').innerHTML = pk.map((k, i) => { const v = VIL[k], q = v || PERKS[k], n = (v ? MI.up[k] : G.perks[k]) || 0; return `<button type="button" id="perk${i}" data-k="${k}"><b>${q.n}</b><span>${q.d}</span><i>${v ? 'Cho làng' : 'Cho máy bay'}${n ? ', đang có ' + n : ''}</i></button>`; }).join('');
  $('perkT').textContent = 'Giữ được đợt ' + MI.w; show('perk'); const at = performance.now();
  $('perks').onclick = e => { const b = e.target.closest('button'); if (!b || performance.now() - at < 350) return; const k = b.dataset.k; if (VIL[k]) { MI.up[k] = (MI.up[k] || 0) + 1; if (k == 'vgun') addGun(); if (k == 'vwall') { MI.ally.max += 220; MI.ally.hp += 220; } SND.play('weld'); } else takePerk(k); ev('perk'); $('perks').onclick = null; show('play'); then(); }; if (!isTouch) $('perk0').focus({ preventScroll: true });
}
const vilText = () => PROG.vil && PROG.vil.w > 0 ? 'Kỷ lục: giữ ' + (PROG.vil.w | 0) + ' đợt' : 'Chặn từng đợt oanh tạc, gia cố làng giữa hai đợt';
function finishVillage() {
  const n = MI.w - (MI.rest > 0 ? 0 : 1), old = PROG.vil, best = n > 0 && (!old || !(old.w > 0) || n > old.w || n == old.w && G.score > old.s); if (best) PROG.vil = { w: n, s: G.score }; addMas(Math.min(40, n * 4));
  const coin = Math.round(Math.min(900, n * 45 + G.score / 220) * [.8, 1, 1.3][opt.diff]); pay(coin); const got = n >= 5 ? loot(n >= 10) : '';
  $('oT').textContent = best && old ? 'Kỷ lục mới' : MI.why || 'Rơi máy bay'; $('oS').hidden = false; $('oS').textContent = n + ' đợt'; $('oD').textContent = (MI.why ? '' : (deathWhy() || 'Máy bay đã rơi.') + ' ') + 'Kỷ lục: ' + (PROG.vil ? 'giữ ' + PROG.vil.w + ' đợt' : 'chưa có') + '.'; $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true;
  $('oL').textContent = [got, ...(G.notes || [])].filter(Boolean).slice(0, 3).join('. '); G.notes = []; $('oL').hidden = !$('oL').textContent; $('revive').hidden = true;
  $('again').textContent = 'Giữ lại lần nữa'; $('again').onclick = () => begin(false, null, 'village'); $('swap').onclick = () => openHangar({ mi: 'village' }); $('share').onclick = () => shareCard(n + ' đợt', 'Giữ làng chài'); $('home').textContent = 'Về Thử sức'; $('home').onclick = () => { show('menu'); openPage('modes'); };
  show('over'); SND.mood(0);
}
