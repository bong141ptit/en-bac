'use strict';
/* Vòng lặp bình minh: Đồng hồ Quạ khóa buổi sáng vào 25 giây lặp đi lặp lại. Hết giờ thì trời quay ngược, mọi đồng hồ cát sống lại,
   nhưng lượt vừa bay quay lại thành một chiếc bóng, bay và bắn y như trước. Một mình không kịp, sáu mình thì kịp.
   Bóng không mô phỏng lại đạn: lượt bay ghi thẳng "giây thứ mấy, trúng mục tiêu nào, mất bao nhiêu máu", nên bóng luôn làm đúng việc đã làm.
   Kỷ lục ở PROG.echo = { m1: số lượt ít nhất, m2: ... }. Đổi EC_L hoặc cách rải mục tiêu là kỷ lục cũ hết đúng. */
const EC_T = 25, EC_MAX = 6, EC_REW = 2.6, EC_HZ = 15, EC_COL = [[.35, .9, 1.5], [1.4, .55, 1.3], [1.5, 1.05, .3], [.45, 1.4, .7], [1.5, .6, .4]], EC_CSS = ['#8fe3ff', '#ff9df0', '#ffd25e', '#8fffc1', '#ff9a7a'];
const EC_L = [ // n: số đồng hồ cát, tw: số cặp song sinh, mv: số cái biết bay, core: máu lõi, gold: số lượt của huy chương vàng
  { n: 5, tw: 0, mv: 0, core: 260, gold: 2, t: 'Năm hạt cát' }, { n: 7, tw: 0, mv: 0, core: 420, gold: 3, t: 'Bảy ngả' }, { n: 6, tw: 1, mv: 0, core: 420, gold: 3, t: 'Cặp song sinh' }, { n: 8, tw: 0, mv: 4, core: 480, gold: 3, t: 'Cát trôi' },
  { n: 8, tw: 2, mv: 0, core: 520, gold: 4, t: 'Hai cặp đôi' }, { n: 9, tw: 1, mv: 4, core: 560, gold: 4, t: 'Gió đổi chiều' }, { n: 9, tw: 2, mv: 3, core: 480, gold: 4, t: 'Chín tiếng chuông' }, { n: 10, tw: 3, mv: 3, core: 560, gold: 5, t: 'Bình minh cuối cùng' }
];
const echoOk = () => PROG.all || !!PROG.stars[3];
const echoRec = i => { const r = (PROG.echo || {})['m' + (i + 1)]; return r >= 1 && r <= EC_MAX ? Math.round(r) : 0; };
const echoMedal = i => { const r = echoRec(i), g = EC_L[i].gold; return !r ? 0 : r <= g ? 3 : r == g + 1 ? 2 : 1; };
const echoNext = () => { let i = EC_L.findIndex((_, i) => !echoRec(i)); if (i < 0) i = EC_L.findIndex((_, i) => echoMedal(i) < 3); return i < 0 ? EC_L.length - 1 : i; };
const echoText = () => { const i = echoNext(), r = echoRec(i); return `Màn ${i + 1}/${EC_L.length}, ${EC_L[i].t}. ` + (r ? `Đã qua trong ${r} lượt, vàng cần ${EC_L[i].gold}` : i ? 'Các lượt trước bay cùng bạn' : 'Mỗi lượt 25 giây, lượt trước quay lại thành bóng bay cùng bạn'); };
function sandGeo() { // đồng hồ cát: hai nón chụm đầu, ba cột, cát sáng ở nửa trên
  const b = new Build(), G1 = '#8a5a2a', D = '#3a2034', S = '#ffc65a'; for (const s of [-1, 1]) { b.add(new THREE.CylinderGeometry(s > 0 ? 13 : 1.6, s > 0 ? 1.6 : 13, 17, 20), s > 0 ? S : '#d9853a', new THREE.Matrix4().makeTranslation(0, s * 9.5, 0)); b.add(new THREE.CylinderGeometry(18, 18, 3, 24), D, new THREE.Matrix4().makeTranslation(0, s * 20, 0)); b.add(new THREE.TorusGeometry(18, 1.3, 6, 32).rotateX(Math.PI / 2), G1, new THREE.Matrix4().makeTranslation(0, s * 20, 0)); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283; b.add(new THREE.CylinderGeometry(1.2, 1.2, 40, 8), G1, new THREE.Matrix4().makeTranslation(Math.cos(a) * 16, 0, Math.sin(a) * 16)); } return b.geo();
}
function dialGeo() { // Đồng hồ Quạ: mặt số lớn dựng đứng, 12 vạch, vành răng
  const b = new Build(), D = '#2a1a34', Y = '#ffc65a', A = '#6a4a6a'; b.add(new THREE.CylinderGeometry(58, 58, 7, 48).rotateX(Math.PI / 2), D); b.add(new THREE.TorusGeometry(60, 5, 8, 64), A); b.add(new THREE.TorusGeometry(46, 1.4, 6, 64).translate(0, 0, 4), Y); b.add(new THREE.TorusGeometry(46, 1.4, 6, 64).translate(0, 0, -4), Y);
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.28319, c = Math.cos(a), s = Math.sin(a); b.at(GEO.box, A, c * 67, s * 67, 0, 0, 0, a, 9, 7, 8); if (i % 2 == 0) for (const z of [-4.5, 4.5]) b.at(GEO.box, Y, c * 52, s * 52, z, 0, 0, a, i % 6 ? 6 : 11, i % 6 ? 1.6 : 3, 1.4); } return b.geo();
}
function echoSpawn(L, lv) { // rải theo hạt giống, màn nào cũng luôn cùng một chỗ
  let s = 7919 * (lv + 3); const rn = () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; }, E = MI.echo; GEO.sand = GEO.sand || sandGeo(); GEO.dial = GEO.dial || dialGeo();
  for (let i = 0; i < L.n; i++) { const a = (i + rn() * .5) / L.n * 6.283 + .4, r = 1050 + rn() * 800; let p = E.c.clone().add(v3(Math.sin(a) * r, -300 + rn() * 640, -Math.cos(a) * r)); while (islandHit(p, 90)) p.y += 60; E.T.push({ i, p, mv: i >= L.n - L.mv ? [60 + rn() * 90, .5 + rn() * .4, rn() * 6.28] : null, tw: -1 }); }
  for (let k = 0; k < L.tw; k++) { const h = L.n - L.mv >= L.tw * 2 ? L.n - L.mv : L.n, st = Math.floor(h / 2), a = k % st, b = (a + st) % h; if (E.T[a].tw < 0 && E.T[b].tw < 0) { E.T[a].tw = b; E.T[b].tw = a; } }
  const mk = (kind, geo, p, hp, r, name) => { const m = new THREE.Group(); m.add(new THREE.Mesh(geo, MAT.dull)); scene.add(m); const e = { kind, name, eid: E.L.length, pos: p.clone(), d: v3(0, 0, -1), vel: v3(), q: new Q4(), hp, max: hp, r, sc: 0, m, spd: 0, st: '', t: 0, gun: 2 + E.L.length * .37 % 2, mis: 1e9, burst: 0, bank: 0, e: 0, side: v3() }; E.L.push(e); ents.push(e); return e; };
  for (const t of E.T) { const e = mk('sand', GEO.sand, t.p, 170, 24, t.tw < 0 ? 'Đồng hồ cát' : 'Song sinh'); e.tt = t; if (t.tw >= 0) { e.m.scale.setScalar(1.15); } } const c = mk('dial', GEO.dial, E.c.clone().add(v3(0, 210, -760)), L.core, 58, 'Đồng hồ Quạ'); c.shield = true; E.core = c;
  for (const [w, l, z] of [[3, 40, 7], [2, 52, 9]]) { const h = new THREE.Group(), b = new THREE.Mesh(GEO.box, new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.8, .6) })); b.scale.set(w, l, 1.5); b.position.y = l / 2 - 4; h.add(b); h.position.z = z; c.m.add(h); (c.hd = c.hd || []).push(h); }
}
function startEcho() {
  const lv = clamp(EC.pick ?? echoNext(), 0, EC_L.length - 1), L = EC_L[lv]; EC.pick = null; clearRadio(); PL.pos.set(9000 + lv * 5000, 900, -14000 + lv * 3000); isl.cx = 1e9; updateIslands(PL.pos);
  MI = { m: { n: L.t, ch: 0, par: 0, steps: [] }, i: null, echo: { lv, c: PL.pos.clone(), T: [], L: [], n: 1, t: 0, R: [], cur: null, rew: 0, q: PL.q.clone() }, k: 0, s: {}, t: 0, low: 1, ease: 1, rings: [], ally: null, det: 0, end: 0, win: false, why: '' };
  setDay(.25, 0); SND.mood(1); echoSpawn(L, lv); echoReset(); say('Màn ' + (lv + 1) + ': ' + L.t, 'Hạ hết trong 25 giây. Không kịp thì trời quay lại', 4); SND.play('wave');
  talk('lam', lv ? ['Lại kẹt trong buổi sáng rồi. Lượt này cậu lo phía nào trước?', 'Đồng hồ Quạ đang chạy. Chia việc cho mấy cái bóng đi!'][lv % 2] : 'Đồng hồ Quạ khóa buổi sáng lại rồi! Cứ 25 giây là trời quay về lúc đầu!'); if (L.tw) talk('seu', 'Cặp nối dây sáng phải rơi gần như cùng lúc. Rơi lẻ một cái là nó mọc lại.'); else if (L.mv) talk('seu', 'Có mấy cái biết trôi. Nhưng lượt nào chúng cũng trôi y như nhau.');
}
const EC = { pick: null, sim: false };
function echoReset() { // đưa cả cảnh về giây số 0
  const E = MI.echo; E.t = 0; E.end = 0; E.cur = { p: [], g: [], m2: [], h: [], k: [] }; shots = []; for (const m of missiles) scene.remove(m.m); missiles = []; flares = []; queue = []; clearWeave(); resetSpecial(); PL.rib.forEach(r => r.clear()); G.slow = G.over = G.combo = 0; G.pow = 0;
  Object.assign(PL, { hp: hero().hp, mis: hero().mis, fl: hero().fl, sw: .5, boost: 1, thr: .5, tgt: null, lock: 0, roll: 0, inv: 1.2, spd: 190, ax: 0, ay: 0, bk: 0, hg: 0, gunT: 0 }); PL.pos.copy(E.s || E.c); PL.q.copy(E.q); PL.f.copy(FWD).applyQuaternion(PL.q); PL.r.copy(RT).applyQuaternion(PL.q); PL.u.copy(UP).applyQuaternion(PL.q); PL.mesh.visible = true; camInit = false;
  for (const e of E.L) { if (e !== E.core) e.hp = e.max; /* vết nứt trên mặt số thì không lành, để lượt nào cũng có ích */ e.dead = e.gone = false; e.rv = 0; e.m.visible = true; e.shield = e === E.core; e.gun = 2 + e.eid * .37 % 2; e.web = 0; e.burst = 0; e.who = null; if (!ents.includes(e)) ents.push(e); if (!e.m.parent) scene.add(e.m); }
  E.R.forEach((r, i) => { r.gi = r.mi = r.hi = 0; for (const h of r.k) { const e = E.L[h[1]]; if (e && (!e.who || e.who[0] > h[0])) e.who = [h[0], i]; } r.m.visible = true; });
  const w = E.L.filter(e => e.tt).map(e => e.who ? e.who[0] : 99), z = Math.max(...w); if (z < 99 && z > 17) talk('lam', `Các bóng hạ hết lúc giây ${Math.ceil(z)}. Giúp chúng vài cái cho kịp bắn mặt số!`);
}
function echoAt(r, t, o, q) { const f = clamp(t * EC_HZ, 0, r.p.length / 7 - 1), i = Math.min(r.p.length / 7 - 2, f | 0), k = f - i, a = i * 7, b = a + 7, P = r.p; if (i < 0) return o.copy(MI.echo.c); o.set(lerp(P[a], P[b], k), lerp(P[a + 1], P[b + 1], k), lerp(P[a + 2], P[b + 2], k)); if (q) q.set(P[a + 3], P[a + 4], P[a + 5], P[a + 6]).slerp(TQ2.set(P[b + 3], P[b + 4], P[b + 5], P[b + 6]), k); return o; }
function echoHurt(e, n) { const E = MI && MI.echo; if (E && !EC.sim && e.eid != null && E.cur && !E.rew) { const t = Math.round(E.t * 100) / 100, l = E.cur.h.at(-1); if (l && l[1] == e.eid && t - l[0] < .08) l[2] += n; else E.cur.h.push([t, e.eid, n]); if (e.hp <= 0) E.cur.k.push([t, e.eid]); } } // gọi từ damage()
function echoGun() { const E = MI && MI.echo; if (E && E.cur) E.cur.g.push(Math.round(E.t * 100) / 100); }
function echoFire() { const E = MI && MI.echo; if (E && E.cur) E.cur.m2.push([Math.round(E.t * 100) / 100, PL.lock >= 1 && PL.tgt && PL.tgt.eid != null ? PL.tgt.eid : -1]); }
function echoEnt(e, d, dt) { // đồng hồ cát và mặt số: đứng yên hoặc trôi theo giờ của vòng lặp
  const E = MI && MI.echo; if (!E || E.rew) return; const t = e.tt; if (t) { e.pos.copy(t.p); if (t.mv) { const a = E.t * t.mv[1] + t.mv[2]; e.pos.x += Math.cos(a) * t.mv[0]; e.pos.y += Math.sin(a * 1.3) * t.mv[0] * .5; e.pos.z += Math.sin(a) * t.mv[0]; e.vel.set(-Math.sin(a), 0, Math.cos(a)).multiplyScalar(t.mv[0] * t.mv[1]); } e.m.position.copy(e.pos); e.m.rotation.set(Math.sin(G.t + e.eid) * .15, G.t * .5 + e.eid, 0); if (Math.random() < dt * 5) puff(e.pos.x, e.pos.y, e.pos.z, rnd(-6, 6), -14, rnd(-6, 6), .8, 3, 7, GLOW, 2.6, 1.6, .5, .5); }
  else { e.m.position.copy(e.pos); e.m.lookAt(E.c); e.hd[0].rotation.z = -E.t / EC_T * 6.283; e.hd[1].rotation.z = -E.t * 6.283 / 5; if (e.shield) { const s = 74 + Math.sin(G.t * 3) * 2; for (let i = 0; i < 24; i++) { const at = (j, o) => { const a = j / 24 * 6.283 + G.t * .4; return o.set(Math.cos(a) * s, Math.sin(a) * s, 0).applyQuaternion(e.m.quaternion).add(e.pos); }; streak(at(i + 1, T2), at(i, T1), 1, 1.6, .6, 2.4, .7); } } }
  if (d < (t ? 900 : 1100) && e.gun < 0 && !G.over && !e.shield) { e.burst = t ? 4 : 7; e.gun = (t ? 3.2 : 2.4) / D().aim; } if (e.burst > 0 && (e.e -= dt) < 0) { e.e = .13; e.burst--; eshot(e.pos.clone(), 560, 2.6, .06); }
}
function echoKill(e) { // thay cho kill(): nổ, rồi ẩn đi chứ không xóa, vì lượt sau còn dùng lại
  const E = MI.echo; e.dead = true; e.m.visible = false; explode(e.pos, v3(), e.tt ? 2.4 : 6); snd3('boom', e.pos, 1, 6000); if (!EC.sim) { SND.play('kill', { n: 1 + E.L.filter(x => x.dead).length }); buzz(30); G.killM = .45; PL.sw = Math.min(1, PL.sw + .2 * hero().chg); ev('kill'); G.kills++; }
  const o = e.tt && e.tt.tw >= 0 ? E.L[e.tt.tw] : null; if (o && !o.dead) { e.rv = 4; pop(e.pos.clone(), 'Còn 4 giây hạ cái kia'); } else if (o) { o.rv = e.rv = 0; pop(e.pos.clone(), 'Cặp đôi đã rơi'); }
  if (e === E.core) { MI.end = 3; MI.win = true; PL.inv = 9; G.slow = 1.6; G.white = .5; SND.mood(0); SND.play('win'); say('Bình minh được tự do', E.n > 1 ? E.n + ' lượt bay, một buổi sáng' : 'Chỉ một lượt bay!', 4); talk('lam', E.n > 1 ? `Mặt trời lên rồi! Khoan, ${E.n} cậu cùng về một lúc, tôi biết rót trà cho ai?` : 'Một lượt là xong? Tôi còn chưa kịp sợ!'); return; }
  echoCheck();
}
function echoCheck() { const E = MI.echo; if (E.core.shield && E.L.every(x => x === E.core || x.dead && !(x.rv > 0))) { E.core.shield = false; E.core.gun = 1.5; say('Đồng hồ Quạ đã hở', 'Bắn vào mặt số!', 2.5); SND.play('drum'); G.shake = Math.max(G.shake, .3); } }
function echoTurn(dead) { // hết giờ hoặc rơi: cất lượt vừa bay thành bóng rồi cho trời quay ngược
  const E = MI.echo, c = E.cur; if (E.n >= EC_MAX) { MI.end = 1.2; MI.win = false; MI.why = 'Hết sáu lượt mà bình minh vẫn kẹt'; E.cur = null; return; }
  if (c.p.length >= 14) { const i = E.R.length, mt = ghostMat(); mt.color.setRGB(...EC_COL[i]); mt.opacity = .62; const m = new THREE.Mesh(heroGeo(opt.hero), mt); m.renderOrder = 5; m.scale.setScalar(1.5); scene.add(m); E.R.push({ ...c, len: E.t, m, gi: 0, mi: 0, hi: 0, x: v3() }); }
  E.cur = null; E.n++; E.rew = EC_REW; E.rt = E.t; E.from = cam.position.clone(); E.fq = cam.quaternion.clone(); for (const m of missiles) scene.remove(m.m); missiles = []; shots = []; clearWeave(); resetSpecial(); G.over = 0; G.slow = 0; PL.mesh.visible = true; PL.inv = 9; SND.play('rewind'); buzz(40);
  const k = E.R.length; E.why = (dead ? 'Rơi cũng được, bóng vẫn làm nốt việc đã làm' : k == 1 ? 'Bóng của bạn lo việc cũ, bạn lo phần còn lại' : k + ' bóng bay cùng bạn'); G.msgT = 0;
}
function echoHold(dt) { // trong lúc trời quay ngược máy bay không theo cần lái
  const E = MI && MI.echo; if (!E || !E.rew) return false; const u = clamp(1 - E.rew / EC_REW, 0, 1), t = E.rt * (1 - u * u * (3 - 2 * u)), r = E.R.at(-1); if (r) { echoAt(r, t, PL.pos, PL.mesh.quaternion); PL.mesh.position.copy(PL.pos); } PL.vel.set(0, 0, 0); PL.bk = PL.hg = PL.ax = PL.ay = 0; return true;
}
function echoSky(t) { const d = lerp(.12, .7, t / EC_T), el = lerp(.03, .26, t / EC_T); U.uDay.value = d; U.uSun.value.set(.12, Math.sin(el), -Math.cos(el)).normalize(); }
function updateEcho(dt) {
  const E = MI.echo; if (E.rew) {
    E.rew = Math.max(0, E.rew - dt); const u = clamp(1 - E.rew / EC_REW, 0, 1), t = E.rt * (1 - u * u * (3 - 2 * u)); echoSky(t);
    E.R.forEach((r, i) => { echoAt(r, t, r.m.position, r.m.quaternion); r.m.visible = r !== E.R.at(-1); const C = EC_COL[i], n = Math.min(t, r.len) * EC_HZ | 0, P = r.p; for (let j = 0; j + 3 <= n && (j + 3) * 7 < P.length; j += 3) { T1.set(P[j * 7], P[j * 7 + 1], P[j * 7 + 2]); T2.set(P[j * 7 + 21], P[j * 7 + 22], P[j * 7 + 23]); const w = T1.distanceTo(cam.position) * .0042, b = 1 + 2.5 * Math.exp((j - n) * .06); streak(T1, T2, w, C[0] * 1.6 * b, C[1] * 1.6 * b, C[2] * 1.6 * b, .9); }
      puff(r.m.position.x, r.m.position.y, r.m.position.z, 0, 0, 0, .05, 30, 34, GLOW, C[0] * 3, C[1] * 3, C[2] * 3, 1); });
    if (!E.rew) { echoReset(); const k = E.R.length; if (k == 1) talk('lam', 'Kìa, có một Én Bạc nữa! Khoan đã... đó là cậu, của lượt trước!'); else if (k == 3) talk('seu', 'Ba cái bóng, ba lần cháu đã cố. Không lần nào uổng cả.'); G.white = calm ? 0 : .35; SND.play('wave'); } return; }
  if (MI.end) { echoFly(dt); E.t += dt; if ((MI.end -= dt) <= 0) finishEcho(); return; }
  if (CINE.in > 1) return; if (!E.s) { E.s = PL.pos.clone(); E.q.copy(PL.q); } E.t += dt; MI.t += dt; const f = E.cur.p.length / 7; if (E.t * EC_HZ >= f) { const q = PL.mesh.quaternion; E.cur.p.push(Math.round(PL.pos.x * 10) / 10, Math.round(PL.pos.y * 10) / 10, Math.round(PL.pos.z * 10) / 10, q.x, q.y, q.z, q.w); }
  echoSky(E.t); echoFly(dt); if (MI.end) return;
  for (const e of E.L) if (e.rv > 0 && (e.rv -= dt) <= 0) { e.rv = 0; const o = E.L[e.tt.tw]; if (!o.dead) { e.dead = false; e.hp = e.max; e.m.visible = true; puff(e.pos.x, e.pos.y, e.pos.z, 0, 0, 0, .7, 10, 90, RING, 2, 1, 3, .9); pop(e.pos.clone(), 'Mọc lại'); } }
  for (const e of E.L) if (e.tt && e.tt.tw > e.eid) { const o = E.L[e.tt.tw]; if (!e.dead || !o.dead) for (let i = 0; i < 16; i++) { const k = i / 16, g = .4 + .6 * Math.max(0, Math.sin(i * .8 - G.t * 8)); streak(T1.copy(e.pos).lerp(o.pos, k), T2.copy(e.pos).lerp(o.pos, k + .05), 1.1, 1.5 * g, .5 * g, 2.4 * g, .6); } }
  const l = EC_T - E.t; if (l < 5 && Math.ceil(l) != E.tk) { E.tk = Math.ceil(l); SND.play('tick'); } if (E.t >= EC_T) echoTurn(false);
}
function echoFly(dt) { // các bóng: bay theo bản ghi, bắn đúng lúc đã bắn, trừ máu đúng như đã trừ
  const E = MI.echo; E.R.forEach((r, i) => {
    if (E.t > r.len + .05) { if (r.m.visible) { r.m.visible = false; puff(r.m.position.x, r.m.position.y, r.m.position.z, 0, 0, 0, .8, 8, 60, RING, ...EC_COL[i], .8); } } else {
      echoAt(r, E.t, r.m.position, r.m.quaternion); const p = r.m.position, o = Math.max(0, 1 - E.t / 5) ** 2 * (i % 2 ? -1 : 1) * 24 * (1 + (i >> 1)); T3.set(1, 0, 0).applyQuaternion(E.q); p.addScaledVector(T3, o).y += Math.abs(o) * .25; // lúc xuất phát xòe thành đội hình cho khỏi chồng lên nhau
      r.m.visible = p.distanceTo(cam.position) > 14; const C = EC_COL[i], n = E.t * EC_HZ | 0, P = r.p; for (let j = n - 1; j >= Math.max(0, n - 30); j--) { if (j * 7 + 9 >= P.length) continue; const a = 1 - (n - j) / 31, u = Math.max(0, 1 - j / EC_HZ / 5) ** 2 * o / (Math.max(0, 1 - E.t / 5) ** 2 || 1); T1.set(P[j * 7], P[j * 7 + 1], P[j * 7 + 2]).addScaledVector(T3, u); T1.y += Math.abs(u) * .25; if (j == n - 1) T2.copy(p); else T2.copy(r.x); streak(T1, T2, .5 + T1.distanceTo(cam.position) * .0011, C[0] * 1.5 * a, C[1] * 1.5 * a, C[2] * 1.5 * a, .7 * a); r.x.copy(T1); } T1.set(0, 0, -1).applyQuaternion(r.m.quaternion); const f = T1.clone(); puff(p.x - f.x * 8, p.y - f.y * 8, p.z - f.z * 8, 0, 0, 0, .06, 4, 5, GLOW, EC_COL[i][0] * 2, EC_COL[i][1] * 2, EC_COL[i][2] * 2, .9);
      while (r.gi < r.g.length && r.g[r.gi] <= E.t) { r.gi++; const h = r.h.find(h => h[0] >= E.t - .05 && h[0] < E.t + 1.2), e = h && E.L[h[1]], d = f.clone(); if (e && !e.dead) { T2.copy(e.pos).sub(p).normalize(); if (T2.dot(f) > .97) d.copy(T2); } shoot(T2.copy(p).addScaledVector(f, 7), d.multiplyScalar(1400), 0, false); if (r.gi % 3 == 0) snd3('gun', p, .35, 900); }
      while (r.mi < r.m2.length && r.m2[r.mi][0] <= E.t) { const m = r.m2[r.mi++], e = E.L[m[1]]; launch(p, f, e && !e.dead ? e : null, false, 260, { dmg: 0 }); snd3('missile', p, .5, 2000); } }
    EC.sim = true; while (r.hi < r.h.length && r.h[r.hi][0] <= E.t) { const h = r.h[r.hi++], e = E.L[h[1]]; if (e && !e.dead && !MI.end) damage(e, h[2]); } EC.sim = false; });
}
function echoCam(dt) { // lùi lên cao nhìn cả vùng trời: các đường bay rút ngược về chỗ xuất phát
  const E = MI && MI.echo; if (!E || !E.rew || calm || G.mode != 'play') return; const t = EC_REW - E.rew, x = clamp(Math.min(t / .7, E.rew / .7), 0, 1), k = x * x * (3 - 2 * x), w = Math.max(1, .75 * H / W + .5);
  if (E.rew < .7) { T2.set(0, 5.4, 22 * (H > W ? 1.25 : 1)).applyQuaternion(E.q).add(E.s); TQ2.copy(E.q); } else { T2.copy(E.from); TQ2.copy(E.fq); } T1.copy(E.c).add(T3.set(0, 2300 * w, 1500 * w)); cam.position.copy(T2).lerp(T1, k); TM.lookAt(cam.position, T1.copy(E.c).add(T3.set(0, -100, -250)), UP); cam.quaternion.copy(TQ2).slerp(TQ.setFromRotationMatrix(TM), k); CQ.copy(E.q);
}
const echoLeft = () => MI.echo.L.filter(e => e.tt && (!e.dead || e.rv > 0)).length;
const echoGoal = () => { const E = MI.echo, n = echoLeft(); return `Lượt ${E.n}/${EC_MAX}   ` + (n ? 'Còn ' + n : 'Bắn mặt số'); };
function drawEcho() {
  const E = MI && MI.echo; if (!E || G.over || E.rew || MI.end) return; const l = Math.max(0, EC_T - E.t), sm = isTouch && H < 250, y = sm ? H - 7 : isTouch ? 40 : 42, w = Math.min(W * .3, 260), x = sm ? W * .46 : W / 2; bar(x - w / 2, y, w, sm ? 3 : 5, l / EC_T, l < 5 ? WARN : GOLD);
  for (const h of E.R) for (const k of h.k) { const q = k[0] / EC_T; hx.fillStyle = EC_CSS[E.R.indexOf(h)]; hx.fillRect(x + w / 2 - w * q - 1, y - 2, 2, sm ? 7 : 9); }
  E.R.forEach((r, i) => { if (!r.m.visible) return; const p = scr(r.m.position), d = r.m.position.distanceTo(PL.pos); if (p.b || p.x < 20 || p.x > W - 20 || p.y < 20 || p.y > H - 20 || d > 1800 || !kmFree(p.x, p.y - 16)) return; txt('Lượt ' + (i + 1), p.x, p.y - 14, 13, EC_CSS[i], 'center'); });
  if (E.core.shield && E.L.every(e => e === E.core || e.dead || e.who && e.who[0] > E.t)) { mark(E.core.pos, '', GOLD); if (E.nt != E.n) { E.nt = E.n; G.note = { s: 'Phần còn lại bóng lo, chờ sẵn ở mặt số', t: 4 }; } } // phần còn lại bóng lo hết rồi
  for (const e of E.L) if (!e.dead && e.who && e.who[0] > E.t) { const p = scr(e.pos); if (p.b || p.x < 20 || p.x > W - 20 || p.y < 20 || p.y > H - 20) continue; const s = clamp(e.r * H / e.pos.distanceTo(PL.pos) * .95, 11, 90); txt(`Bóng ${e.who[1] + 1}, giây ${Math.ceil(e.who[0])}`, p.x, p.y - s - 8, 13, EC_CSS[e.who[1]], 'center'); } // khỏi phải nhớ lượt trước đã hạ cái nào
}
function clearEcho() { const E = MI && MI.echo; if (!E) return; for (const r of E.R) { scene.remove(r.m); r.m.material.dispose(); } for (const e of E.L) { scene.remove(e.m); if (e.hd) for (const h of e.hd) h.children[0].material.dispose(); } E.R = []; E.L = []; }
function finishEcho() {
  const E = MI.echo, { win, why } = MI, lv = E.lv, n = E.n, L = EC_L[lv], old = echoRec(lv), om = echoMedal(lv), best = win && (!old || n < old); if (best) (PROG.echo = PROG.echo || {})['m' + (lv + 1)] = n; const m = win ? n <= L.gold ? 3 : n == L.gold + 1 ? 2 : 1 : 0; replayReset();
  let coin = win ? 40 + lv * 10 : 15; if (win && !old) coin += 120 + lv * 40; for (let k = om + 1; k <= m; k++) coin += [0, 40, 80, 140][k]; coin = Math.round(coin); pay(coin); if (win) { ev('mis'); addMas(18); } const got = win && !old && lv % 2 ? loot(true) : '', nx = win && lv + 1 < EC_L.length;
  $('oT').textContent = !win ? 'Trời vẫn kẹt' : best && old ? 'Kỷ lục mới' : 'Phá vòng lặp'; $('oS').hidden = !win; $('oS').innerHTML = win ? n + ' lượt' + `<i class="md" style="--c:${MCOL[m]}" title="Huy chương ${MEDAL[m]}"></i>` : '';
  $('oD').textContent = win ? (m < 3 ? `Huy chương ${MEDAL[m + 1]}: ${m == 2 ? L.gold : L.gold + 1} lượt. Hãy để mỗi bóng lo một phía.` : 'Huy chương vàng! Không lượt nào thừa.') : why ? why + '. Mỗi lượt nên lo một phía khác nhau.' : 'Lượt này dừng giữa chừng.';
  $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true; $('oL').textContent = [got, ...(G.notes || [])].filter(Boolean).slice(0, 3).join('. '); G.notes = []; $('oL').hidden = !$('oL').textContent; $('revive').hidden = !(nx && m < 3); $('revive').textContent = 'Bay lại màn này'; $('revive').onclick = () => { EC.pick = lv; begin(false, null, 'echo'); };
  $('again').classList.toggle('sub', false); $('again').textContent = nx ? 'Màn tiếp' : 'Bay lại'; $('again').onclick = () => { EC.pick = nx ? lv + 1 : lv; begin(false, null, 'echo'); }; $('swap').onclick = () => { EC.pick = nx ? lv + 1 : lv; openHangar({ mi: 'echo' }); }; $('share').onclick = () => shareCard(win ? n + ' lượt' : 'Màn ' + (lv + 1), `Vòng lặp bình minh, màn ${lv + 1}: ${L.t}`);
  $('home').textContent = 'Về Thử sức'; $('home').onclick = () => { show('menu'); openPage('modes'); }; show('over'); SND.mood(0);
}
const echoBack = () => !!(MI && MI.echo && MI.echo.rew > 0);
function drawBack() { // lúc trời quay ngược chỉ còn tên lượt và chiếc đồng hồ chạy lùi
  const E = MI.echo, u = clamp(1 - E.rew / EC_REW, 0, 1), k = clamp(Math.min(u, 1 - u) * 6, 0, 1), s = clamp(Math.min(W * .07, H * .17), 26, 70), cy = H * .3, t = E.rt * (1 - u * u * (3 - 2 * u)); hx.globalAlpha = k; txt('Lượt ' + E.n + '/' + EC_MAX, W / 2, cy, s, HC, 'center', 'Saira Stencil One', 400); txt(E.why, W / 2, cy + s * .62, clamp(s * .34, 14, 22), GOLD, 'center');
  const r = s * .5, y = H * .82; hx.strokeStyle = GOLD; hx.lineWidth = 2.5; hx.beginPath(); hx.arc(W / 2, y, r, 0, 7); hx.stroke(); for (const [a, l] of [[t / EC_T, .55], [t * .4, .85]]) { hx.beginPath(); hx.moveTo(W / 2, y); hx.lineTo(W / 2 + Math.sin(a * 6.283) * r * l, y - Math.cos(a * 6.283) * r * l); hx.stroke(); } hx.globalAlpha = 1;
}
