'use strict';
/* Đại không chiến: hai phi đội đánh nhau, bên nào đủ điểm trước thì thắng. Năm đồng đội tự bay, tự bắn, bị bám đuôi thì cần người chơi giải vây.
   Người chơi rơi thì Quạ được 2 điểm rồi bay lại sau hai giây. Dùng khung nhiệm vụ với MI.war; cấp trận nằm ở PROG.war = { lv, w: số trận thắng }. */
const WR = { f: [], by: null }, WR_N = [['Sáo Nâu', 1], ['Vạc Đêm', 2], ['Cắt Nhỏ', 3], ['Diệc Xám', 4], ['Sẻ Đồng', 5]];
const warOk = () => PROG.all || !!PROG.stars[7], warLv = () => clamp(Math.round(num((PROG.war || {}).lv, 1, 999, 1)), 1, 999);
const warText = () => 'Trận ' + warLv() + ': cùng năm đồng đội đánh cả bầy Quạ, rơi thì bay lại';
function startWar() {
  clearRadio(); const lv = warLv(), d = DIFF[opt.diff], k = Math.min(lv - 1, 14); G.wave = Math.min(5, 1 + (lv >> 1)); G.dd = { ...d, hp: d.hp * (1.5 + .07 * k) * (1 + .3 * gearPow()), dmg: d.dmg * (1 + .04 * k), aim: d.aim * Math.min(1.5, 1 + .03 * k) };
  MI = { m: { n: 'Đại không chiến', ch: 0, par: 0, steps: [] }, i: null, war: lv, k: 0, s: {}, t: 0, low: 1, ease: 1, rings: [], ally: null, det: 0, end: 0, win: false, why: '', a: 0, b: 0, ta: 30 + Math.min(12, lv), tb: 20, mine: 0, save: 0, fell: 0, size: 10 + Math.min(3, lv >> 2), sp: 1.5, ev: 0, re: 0 };
  WR.f = WR_N.map(([n, g], i) => { const m = jetMesh(GEO.players[g], true), s = i % 2 ? 1 : -1, r = 1 + (i >> 1); m.scale.setScalar(1.2); scene.add(m); return { n, i, m, d: PL.f.clone(), pos: PL.pos.clone().addScaledVector(PL.r, s * r * 48).addScaledVector(PL.f, 40 - r * 34).addScaledVector(UP, r * 9), vel: v3(), q: new Q4(), hp: 1, max: 1, r: 9, bank: 0, spd: 200, g: rnd(1), b: 0, k: rnd(.5), off: 0, tgt: null, dead: 0, kills: 0, rib: new Ribbon(scene, 44, .4, 8) }; });
  for (const f of WR.f) f.hp = f.max = 52; setDay([.35, .1, .6, .25, .8][lv % 5], [0, 1, 4, 3, 2][lv % 5]); SND.mood(1); SND.play('wave'); say('Đại không chiến', 'Phi đội nào đủ điểm trước thì thắng', 4); warSpawn(MI.size);
  talk('seu', lv == 1 ? 'Cả phi đội cất cánh rồi. Bay cùng nhau, thấy ai bị bám đuôi thì cứu.' : ['Lại là chúng. Giữ đội hình!', 'Đông hơn lần trước đấy. Coi chừng lưng nhau nhé.', 'Đánh cho gọn rồi về ăn cơm.'][lv % 3]);
}
function clearWar() { for (const f of WR.f) { scene.remove(f.m); f.rib.dispose(); } WR.f = []; WR.by = null; }
const warPts = e => e.cap2 || e.kind == 'zep' ? 3 : e.kind == 'bomber' ? 2 : 1;
function warSpawn(n, list) {
  const p = MI.a / MI.ta, a0 = Math.atan2(PL.f.x, PL.f.z) + rnd(-1, 1), out = []; for (let i = 0; i < n; i++) {
    const r = Math.random(), k = list ? list[i] : p < .3 ? (r < .8 ? 'jet' : 'ace') : p < .7 ? (r < .5 ? 'jet' : r < .78 ? 'ace' : r < .9 ? 'guard' : 'night') : r < .3 ? 'jet' : r < .72 ? 'ace' : r < .84 ? 'guard' : r < .94 ? 'night' : 'aid';
    const a = a0 + (i - n / 2) * .11, q = PL.pos.clone().add(T1.set(Math.sin(a), 0, Math.cos(a)).multiplyScalar(1900 + i * 70)); q.y = clamp(PL.pos.y + rnd(-120, 220), 350, 1700); const v = PL.pos.clone().sub(q).normalize(), e = VARI[k] ? spawnVar(k, q, v) : spawn(k, q, v); e.mis = rnd(8, 16); e.aim = Math.random() < .75 ? warMate(e.pos) : null; out.push(e);
  } return out;
}
const warMate = p => { let b = null, bd = 9e9; for (const f of WR.f) if (!f.dead) { const d = f.pos.distanceTo(p) + rnd(700); if (d < bd) { bd = d; b = f; } } return b; };
function warTick(dt) { // bầy Quạ: bù quân, chia mục tiêu, biến cố theo điểm
  if ((MI.sp -= dt) < 0) { MI.sp = 3; const n = ents.filter(e => alive(e) && !e.dead && !e.gold).length; if (n <= MI.size - 3) warSpawn(Math.min(4, MI.size - n)); }
  if ((MI.re -= dt) < 0) { MI.re = .7; const L = ents.filter(e => alive(e) && !e.dead && isJet(e)), me = L.filter(e => !(e.aim && e.aim.hp > 0)).sort((x, y) => x.pos.distanceTo(PL.pos) - y.pos.distanceTo(PL.pos)), mx = G.over ? 0 : 4; for (const e of me.slice(mx)) e.aim = warMate(e.pos); if (me.length < 2 && L.length > 2 && !G.over) { const e = L.filter(e => e.aim).sort((x, y) => x.pos.distanceTo(PL.pos) - y.pos.distanceTo(PL.pos))[0]; if (e) e.aim = null; } }
  const p = MI.a / MI.ta; if (MI.ev == 0 && p > .33) { MI.ev = 1; warSpawn(1, ['zep']); say('Khí cầu pháo tới', 'Hạ được là 3 điểm', 3.5); SND.play('wave'); } else if (MI.ev == 1 && p > .66) { MI.ev = 2; const e = warSpawn(1, ['ace'])[0]; e.cap2 = true; e.aim = null; e.name = 'Đội trưởng Quạ'; e.max = e.hp *= 3; e.sc = 900; e.m.scale.multiplyScalar(1.25); say('Đội trưởng Quạ xuất kích', 'Hạ được là 3 điểm', 3.5); SND.mood(2); SND.play('wave'); }
}
function warFly(f, dt) {
  if (f.dead) { if ((f.dead -= dt) <= 0) { f.dead = 0; f.hp = f.max; f.pos.copy(PL.pos).addScaledVector(PL.f, -520).addScaledVector(PL.r, (f.i - 2) * 60); f.pos.y = clamp(f.pos.y + 60, 260, 1900); f.d.copy(PL.f).setY(0).normalize(); f.m.visible = true; f.rib.clear(); f.tgt = null; f.off = 0; } return; }
  f.k -= dt; f.g -= dt; const w = v3(); let rate = 1.35, sp = 205; const far = f.pos.distanceTo(PL.pos);
  if (f.k < 0 || f.tgt && (!alive(f.tgt) || f.tgt.dead)) { f.k = rnd(5, 8); let b = null, bs = 9e9; for (const e of ents) { if (!alive(e) || e.dead || e.par || e.gold || e.veil) continue; const s = f.pos.distanceTo(e.pos) + (WR.f.some(o => o !== f && o.tgt === e) ? 700 : 0) + (e.aim === f ? -200 : 0) + (e === PL.tgt ? 500 : 0); if (s < bs) { bs = s; b = e; } } f.tgt = b; }
  const x = f.tgt; if (x && far < 2600) {
    w.copy(x.pos).sub(f.pos); const d = w.length(); w.addScaledVector(x.vel, Math.min(1.1, d / 1150)); if (f.off > 0) { f.off -= dt; w.copy(f.d).addScaledVector(UP, .35).addScaledVector(T1.set(f.d.z, 0, -f.d.x), f.i % 2 ? .7 : -.7); } else if (d < 120 + x.r) f.off = 1.6; w.normalize(); sp = clamp(d * .5, 165, 265);
    if (d < 750 && f.d.dot(w) > .982 && !(f.off > 0) && f.g < 0) { f.b = (f.b + 1) % 8; f.g = f.b ? .1 : 1; const v = w.clone(); v.x += rnd(-.016, .016); v.y += rnd(-.016, .016); v.z += rnd(-.016, .016); shoot(T2.copy(f.pos).addScaledVector(f.d, 12), v.multiplyScalar(1200).add(f.vel), 4, false); shots.at(-1).al = f; if (f.b == 1) snd3('gun', f.pos, .3, 1100); }
  } else w.copy(PL.pos).addScaledVector(PL.f, 300).sub(f.pos).normalize();
  f.pin = 0; for (const e of ents) if (e.aim === f && alive(e) && !e.dead && e.st == 'atk' && e.pos.distanceTo(f.pos) < 650) f.pin++; if (f.pin) { w.addScaledVector(T1.set(Math.sin(G.t * 1.9 + f.i * 2), Math.cos(G.t * 1.4 + f.i) * .7, Math.cos(G.t * 1.9 + f.i * 2)), .55); sp += 20; }
  if (f.pos.y < 130) w.y = Math.max(w.y, .4); if (f.pos.y > 2400) w.y -= .5; if (islandHit(T1.copy(f.pos).addScaledVector(f.d, 170), 30)) { w.y = Math.max(w.y, .9); rate = 2.8; }
  turn(f, w.normalize(), rate, dt); f.spd = lerp(f.spd, sp, 1 - Math.exp(-1.6 * dt)); f.pos.addScaledVector(f.d, f.spd * dt); f.vel.copy(f.d).multiplyScalar(f.spd); f.pos.y = Math.max(14, f.pos.y); if (!okv(f.pos)) { f.pos.copy(PL.pos); f.d.copy(PL.f); } orient(f, f.m, f.bank); f.m.flames.forEach(o => o.scale.z = 5 + rnd(1.5)); f.rib.push(T1.copy(f.pos).addScaledVector(f.d, -8), .4);
  if (f.hp < f.max * .5 && Math.random() < dt * 16 * FX.scale) puff(f.pos.x, f.pos.y, f.pos.z, f.vel.x * .3, f.vel.y * .3, f.vel.z * .3, 1.6, 2, 8, SMOKE, .25, .2, .24, .5, 1, 2);
}
function warHit(s, near) { // đạn Quạ trúng đồng đội
  for (const f of WR.f) if (!f.dead && near(f.pos, 17)) {
    f.hp -= s.dmg * Math.min(7, 2.5 + MI.t / 9) * D().dmg; spark(s.p, f.vel, 3, 40, .3); if (f.hp <= 0 && !MI.end) { f.dead = 6; f.m.visible = false; f.rib.clear(); f.hp = 0; MI.b++; explode(f.pos.clone(), f.vel, 1.3); snd3('boom', f.pos, .9, 3500); G.note = { s: f.n + ' đã nhảy dù', t: 3 }; } return true;
  } return false;
}
function warDamage(e, s) { // đạn đồng đội: hạ được thì tính điểm cho phi đội, không tính vào chuỗi hạ của người chơi
  if (e.hp > s.dmg || e.shield) { const h = G.hitM; damage(e, s.dmg); G.hitM = h; return; } const k = { combo: G.combo, comboT: G.comboT, chain: G.chain, kills: G.kills, killM: G.killM, hitM: G.hitM, slow: G.slow, shake: G.shake }, sw = PL.sw; WR.by = s.al; e.sc = 0; damage(e, s.dmg); WR.by = null; if (e.hp <= 0) { Object.assign(G, k); PL.sw = sw; }
}
function warKill(e) {
  if (MI.end || e.par || e.gold) return; MI.a += warPts(e); const f = WR.by; if (f) { f.kills++; return; } MI.mine++; const r = e.aim; if (r && r.n && r.hp > 0 && e.pos.distanceTo(r.pos) < 750) { MI.save++; G.score += 150; pop(T1.copy(r.pos).addScaledVector(UP, 14), 'Cảm ơn!'); G.tag = { t: 1.8, s: 'Giải vây ' + r.n }; r.hp = Math.min(r.max, r.hp + 20); }
}
function updateWar(dt) {
  if (!(CINE.in > 0)) MI.t += dt; for (const f of WR.f) warFly(f, dt); if (MI.end) { if ((MI.end -= dt) <= 0) finishMission(); return; } warTick(dt); PL.hurtT = (PL.hurtT || 0) + dt; if (!G.over && PL.hurtT > 6) PL.hp = Math.min(hero().hp, PL.hp + 3 * dt);
  if (MI.a >= MI.ta) { G.over = 0; endMission(true); say('Bầu trời là của ta', 'Phi đội Én thắng ' + MI.a + ' : ' + MI.b, 4); for (const e of ents) if (alive(e) && !e.dead) { e.aim = null; e.st = 'brk'; e.t = 20; e.gun = e.mis = 99; e.burst = 0; e.side.copy(e.pos).sub(PL.pos).setY(200).normalize(); } } else if (MI.b >= MI.tb) endMission(false, 'Phi đội phải rút lui');
}
function warDown(dt) { // người chơi rơi: chờ rồi bay lại từ phía sau phi đội
  if (!MI.fd) { MI.fd = 1; MI.fell++; MI.b += 2; for (const m of missiles) if (m.foe) m.tgt = null; } G.over += dt; updateWar(dt); if (!MI || MI.end || !G.over || G.over < 2.3) return; MI.fd = 0; G.over = 0; const h = hero(); Object.assign(PL, { hp: h.hp, mis: h.mis, fl: h.fl, inv: 3.5, boost: 1, spd: 210, hurtT: 0 }); PL.mesh.visible = true; PL.pos.y = clamp(PL.pos.y + 250, 600, 1500);
  const c = v3(); let n = 0; for (const f of WR.f) if (!f.dead) { c.add(f.pos); n++; } if (n) { c.divideScalar(n).sub(PL.pos).setY(0).normalize(); TM.lookAt(T1.set(0, 0, 0), c, UP); PL.q.setFromRotationMatrix(TM); } camInit = false; SND.play('lantern'); say('Bay lại', 'Quạ được 2 điểm, gỡ lại nào', 2.5);
}
const warGoal = () => MI.end ? 'Đại không chiến' : `Én ${MI.a}/${MI.ta}   Quạ ${MI.b}/${MI.tb}`;
function drawWar() {
  for (const f of WR.f) { if (f.dead) continue; const d = f.pos.distanceTo(PL.pos), s = scr(T1.copy(f.pos).addScaledVector(UP, 9)); if (s.b || d > 1600 || d < 60 || s.x < 24 || s.x > W - 24) continue; const c = f.pin ? '#ffb27a' : '#8fe3ff'; hx.globalAlpha = f.pin ? .95 : .7; if (kmFree(s.x, s.y - 6)) txt(f.pin ? f.n + ' cần giúp' : f.n, s.x, s.y - 6, 12, c, 'center'); bar(s.x - 13, s.y - 2, 26, 2.5, f.hp / f.max, c); hx.globalAlpha = 1; }
}
function finishWar() {
  const { win, war: lv, mine, save, fell, a, b } = MI, P = PROG.war = { lv: warLv(), w: num((PROG.war || {}).w, 0, 1e6, 0) }; if (win) { P.lv = lv + 1; P.w++; ev('war'); addMas(20); } const best = [...WR.f].sort((x, y) => y.kills - x.kills)[0], coin = Math.round(((win ? 130 + Math.min(200, lv * 12) : 25) + mine * 6 + save * 8) * [.8, 1, 1.3][opt.diff]); pay(coin); const got = win && (lv % 3 == 0 || Math.random() < .35) ? loot(lv % 3 == 0) : '';
  $('oT').textContent = win ? 'Chiến thắng' : 'Phi đội rút lui'; $('oS').hidden = false; $('oS').textContent = a + ' : ' + b; $('oD').textContent = `Bạn hạ ${mine}, giải vây ${save} lần${fell ? ', rơi ' + fell + ' lần' : ''}. ${best && best.kills > mine ? best.n + ' hạ nhiều nhất: ' + best.kills : 'Bạn hạ nhiều nhất phi đội'}.`; $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true;
  $('oL').textContent = [got, ...(G.notes || [])].filter(Boolean).slice(0, 3).join('. '); G.notes = []; $('oL').hidden = !$('oL').textContent; $('revive').hidden = true; $('again').textContent = win ? 'Trận ' + (lv + 1) : 'Đánh lại'; $('again').onclick = () => begin(false, null, 'war'); $('swap').onclick = () => openHangar({ mi: 'war' }); $('share').onclick = () => shareCard(a + ' : ' + b, 'Đại không chiến, trận ' + lv); $('home').textContent = 'Về Thử sức'; $('home').onclick = () => { show('menu'); openPage('modes'); }; show('over'); SND.mood(0);
}
