'use strict';
/* Đua vòng sáng: bốn đường bay cố định, tính giờ từ vòng đầu tới vòng cuối, có bóng ma lượt nhanh nhất của chính mình.
   Kỷ lục ở PROG.race[id] = { t, m: huy chương 0 tới 3, s: giờ qua từng vòng }. Đường bay của bóng ma lưu riêng ở "ghost-<id>" vì khá dài.
   Đường bay sinh từ hạt giống cố định, đổi seed, n hay cách chọn là kỷ lục cũ hết đúng. */
const RACES = [
  { id: 'r1', n: 'Vịnh lúc rạng đông', d: 'Rộng rãi, hợp để làm quen', seed: 11, at: [0, 0], n0: 12, lo: 160, hi: 520, bend: .95, day: .3, th: 0, gold: 23.5, silver: 28, bronze: 40 },
  { id: 'r2', n: 'Lách đảo đá', d: 'Bay thấp, luồn sát vách núi', seed: 29, at: [9000, -6000], n0: 15, lo: 60, hi: 190, hug: 1, bend: 1.1, day: .1, th: 1, gold: 33, silver: 40, bronze: 54 },
  { id: 'r3', n: 'Đường bay cực quang', d: 'Bổ nhào rồi vút lên giữa trời đêm', seed: 53, at: [-12000, 9000], n0: 18, lo: 90, hi: 1500, bend: 1.15, day: .4, th: 3, gold: 46, silver: 54, bronze: 72 },
  { id: 'r4', n: 'Hàng cổng đá', d: 'Sát mặt biển, chui qua từng vòm đá', seed: 71, at: [15000, 12000], n0: 14, lo: 66, hi: 104, gate: 1, bend: .85, day: .62, th: 0, gold: 26.5, silver: 31.5, bronze: 46 }
];
const MEDAL = ['', 'đồng', 'bạc', 'vàng'], MCOL = ['', '#e0955a', '#dfe6f2', '#ffd25e'], RC = { tr: {}, g: null };
const secs = t => (t >= 60 ? (t / 60 | 0) + ':' : '') + (t % 60).toFixed(2).padStart(t >= 60 ? 5 : 4, '0');
function trackOf(r) { // danh sách tâm vòng, cùng một seed luôn ra cùng một đường
  if (RC.tr[r.id]) return RC.tr[r.id]; let s = r.seed; const R = () => { s = Math.imul(s ^ s >>> 15, 2246822519) + 0x6d2b79f5 | 0; return ((s ^ s >>> 13) >>> 0) / 4294967296; };
  const p = v3(r.at[0], (r.lo + r.hi) / 2, r.at[1]), d = v3(0, 0, -1).applyAxisAngle(UP, R() * 6.28), L = [], q = v3(); updateIslands(p); const O = p.clone(); let turn = 1;
  for (let i = 0; i < r.n0; i++) {
    let best = null, bs = -1e9; if (i % 3 == 0) turn = R() < .5 ? -1 : 1;
    for (let k = 0; k < 40; k++) {
      const a = d.clone().applyAxisAngle(UP, (i ? turn : .2) * r.bend * (R() * 1.3 - .2)), b = p.clone().addScaledVector(a, i ? 480 + R() * 240 : 800); b.y = clamp(r.hi > 1000 ? (i % 4 < 2 ? r.hi - R() * 500 : r.lo + R() * 300) : r.lo + R() * (r.hi - r.lo), Math.max(r.lo, p.y - 420), p.y + 330);
      let sc = R() * 30, near = 0; for (let t = .1; t <= 1.3; t += .1) { q.copy(p).addScaledVector(a, b.distanceTo(p) * t).setY(lerp(p.y, b.y, Math.min(1, t))); if (islandHit(q, 62)) sc -= 400; else if (islandHit(q, 170)) near++; } sc += Math.min(near, 5) * 22 - Math.max(0, b.distanceTo(O) - 5200) * .4;
      if (r.gate && (islandHit(b, 230) || L.some(l => l.p.distanceTo(b) < 420))) sc -= 900;
      if (sc > bs) { bs = sc; best = [a, b]; }
    }
    if (r.hug && i) for (const o of isl.list) { // đặt vòng sát sườn đảo để phải luồn lách
      const dx = o.x - p.x, dz = o.z - p.z, D = Math.hypot(dx, dz); if (D < 330 || D > 1250 || o.h < 150) continue;
      for (const k of [-1, 1]) { const b = v3(o.x - dz / D * k * (o.r + 58), 0, o.z + dx / D * k * (o.r + 58)); b.y = r.lo + R() * (Math.min(r.hi, o.h * .7) - r.lo); if (L.some(l => l.p.distanceTo(b) < 420)) continue; const a = b.clone().sub(p).setY(0).normalize(), tu = Math.acos(clamp(a.dot(d), -1, 1)); if (tu > 1.25) continue; let ok = true; for (let t = .1; t <= 1.12; t += .06) { q.copy(p).lerp(b, Math.min(1, t)); if (t > 1) q.addScaledVector(a, 70 * (t - 1) * 8); if (islandHit(q, 34)) { ok = false; break; } } const sc = 900 - D * .35 - tu * 160 + R() * 60 - Math.max(0, b.distanceTo(O) - 5000) * .5; if (ok && sc > bs) { bs = sc; best = [a, b]; } }
    }
    d.copy(best[0]); p.copy(best[1]); L.push({ p: p.clone(), d: d.clone() });
  }
  return RC.tr[r.id] = L;
}
const ghostMat = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(.35, .9, 1.5), transparent: true, opacity: .32, depthWrite: false, blending: THREE.AdditiveBlending });
const ghostKey = r => 'ghost-' + r.id;
function startRace(id) {
  const r = RACES.find(x => x.id == id), L = trackOf(r), b = (PROG.race || {})[id]; clearRadio();
  MI = { m: { n: r.n, ch: 0, par: 0, steps: [] }, i: null, race: r, k: 0, s: {}, t: 0, low: 1, ease: 1, rings: [], ally: null, det: 0, end: 0, win: false, why: '', on: false, n: 0, sp: [], rec: [], rt: 0, best: b, pen: 0, dt: null };
  const f = L[0].d; PL.pos.copy(L[0].p).addScaledVector(f, -900); TM.lookAt(T1.set(0, 0, 0), f, UP); PL.q.setFromRotationMatrix(TM); PL.f.copy(f); PL.r.set(1, 0, 0).applyQuaternion(PL.q); PL.u.set(0, 1, 0).applyQuaternion(PL.q); PL.sw = 0; isl.cx = 1e9; updateIslands(PL.pos);
  for (const o of L) { const m = new THREE.Mesh(GEO.ring, MAT.ring.clone()); m.position.copy(o.p); m.quaternion.setFromUnitVectors(v3(0, 0, 1), o.d); scene.add(m); MI.rings.push({ p: o.p.clone(), d: o.d, m }); }
  if (r.gate) raceGates(L); startRivals(r, L); setDay(r.day, r.th); SND.mood(1); say(r.n, DUEL.on ? 'Lời thách: về đích dưới ' + duelVal() : b ? 'Kỷ lục của bạn ' + secs(b.t) : 'Huy chương vàng: ' + secs(r.gold), 3); SND.play('wave'); $('app').classList.add('free');
  const g = store.get(ghostKey(r)); if (b && g && Array.isArray(g.p) && g.p.length > 40) { const m = new THREE.Mesh(heroGeo(g.h < HEROES.length ? g.h : 0), RC.mat = RC.mat || ghostMat()); m.visible = false; m.renderOrder = 5; scene.add(m); MI.ghost = { m, p: g.p }; }
}
function clearRace() { dropGates(); clearRivals(); if (MI && MI.ghost) scene.remove(MI.ghost.m); $('app').classList.toggle('free', !!G.free); }
function moveGhost() { // bản ghi: x, y, z, độ nghiêng; 8 lần mỗi giây
  const g = MI.ghost; if (!g) return; const n = g.p.length / 4 | 0, f = MI.t * 8, i = Math.min(n - 2, f | 0), k = Math.min(1, f - i); g.m.visible = MI.on && f < n - 1; if (!g.m.visible) return;
  const at = (j, o) => o.set(g.p[j * 4], g.p[j * 4 + 1], g.p[j * 4 + 2]); at(i, T1); at(i + 1, T2); T3.copy(T2).sub(T1); g.m.position.copy(T1).lerp(T2, k); if (T3.lengthSq() > 1) { TM.lookAt(T1.set(0, 0, 0), T3, UP); g.m.quaternion.slerp(TQ.setFromRotationMatrix(TM).multiply(TQ2.setFromAxisAngle(FWD, g.p[i * 4 + 3] || 0)), .35); }
}
function updateRace(dt) {
  updateRivals(dt);
  if (MI.end) { if ((MI.end -= dt) <= 0) finishRace(); return; }
  if (MI.on) { MI.t += dt; if ((MI.rt += dt) >= .125) { MI.rt -= .125; if (MI.rec.length < 4000) MI.rec.push(Math.round(PL.pos.x), Math.round(PL.pos.y), Math.round(PL.pos.z), Math.round(PL.bank * 100) / 100); } } moveGhost(); if (MI.gates) updateRaceGates(dt);
  MI.rings.forEach((r, i) => { r.m.visible = i < 4; const u = r.m.material.color; i ? u.setRGB(.9, .7, .45) : u.setRGB(4, 2.4, .8); r.m.material.opacity = i ? .55 - i * .1 : 1; r.m.scale.setScalar(i ? 1 : 1 + .05 * Math.sin(G.t * 6)); });
  const r = MI.rings[0], w = T1.copy(PL.pos).sub(r.p), side = w.dot(r.d), hit = w.length() < 58; if (!hit && side < 25) return; // chưa tới mặt phẳng của vòng
  if (hit) { puff(r.p.x, r.p.y, r.p.z, 0, 0, 0, .7, 30, 90, RING, 5, 3, 1, .9); SND.play('lantern'); PL.boost = Math.min(1, PL.boost + .3); buzz(20); } else { if (w.length() > 900) return; MI.t += 3; MI.pen++; SND.play('hurt'); pop(r.p.clone(), 'Trượt vòng +3 giây'); }
  scene.remove(r.m); r.m.material.dispose(); MI.rings.shift(); MI.n++; if (!MI.on) { MI.on = true; MI.t = hit ? 0 : 3; } else MI.sp.push(Math.round(MI.t * 100) / 100);
  const b = MI.best && MI.best.s, j = MI.sp.length - 1; if (j >= 0 && b && b[j]) { const d = MI.t - b[j]; G.chain = { t: 1.8, s: (d < 0 ? '−' : '+') + Math.abs(d).toFixed(2), c: d < 0 ? '#8fffc1' : '#ff9a7a' }; }
  const r0 = MI.race; if (!MI.rings.length) { MI.end = 1.6; MI.win = true; PL.inv = 9; SND.mood(0); SND.play('win'); say(secs(MI.t), MI.best && MI.t < MI.best.t ? 'Kỷ lục mới' : ['Về nhất, vượt cả Bác Sếu', 'Về nhì, chỉ sau Bác Sếu', 'Về thứ ba', 'Về đích cuối cùng'][RIVALS.filter(v => r0[v.k] < MI.t).length], 3); }
}
const raceGoal = () => 'Vòng ' + MI.n + '/' + MI.race.n0 + (MI.rank ? '   Hạng ' + MI.rank : '');
const medalOf = (r, t) => t <= r.gold ? 3 : t <= r.silver ? 2 : t <= r.bronze ? 1 : 0;
function finishRace() {
  const r = MI.race, win = MI.win, t = Math.round(MI.t * 100) / 100, P = PROG.race = PROG.race || {}, old = P[r.id], best = win && (!old || t < old.t), m = win ? medalOf(r, t) : 0, om = old ? old.m : 0;
  if (best) { P[r.id] = { t, m: Math.max(m, om), s: MI.sp }; store.set(ghostKey(r), { h: opt.hero, p: MI.rec }); }
  let coin = win ? 20 : 5; for (let k = om + 1; k <= m; k++) coin += [0, 60, 100, 180][k]; pay(coin);
  $('oT').textContent = !win ? 'Rơi máy bay' : m > om ? 'Huy chương ' + MEDAL[m] : best ? 'Kỷ lục mới' : 'Về đích'; $('oS').hidden = !win; $('oS').textContent = secs(t); $('oS').style.color = '';
  const nx = m < 3 && win ? 'Cần ' + secs([r.bronze, r.silver, r.gold][m]) + ' để được huy chương ' + MEDAL[m + 1] : '';
  const du = duelEnd(win && t * 100 < DUEL.v); $('oD').textContent = du || !win ? du || 'Lượt này chưa về đích.' : [old && `Kỷ lục ${best ? 'cũ' : ''} ${secs(old.t)}`.replace('  ', ' '), MI.pen && 'trượt ' + MI.pen + ' vòng', nx].filter(Boolean).join('. ') || 'Đường bay này không còn huy chương nào để lấy.'; $('oC').textContent = '+' + vn(coin) + ' xu'; $('oQ').hidden = true; $('oL').textContent = (G.notes || []).slice(0, 2).join('. '); $('oL').hidden = !$('oL').textContent; G.notes = []; $('revive').hidden = true;
  $('again').textContent = 'Đua lại'; $('again').onclick = () => begin(false, null, 'race:' + r.id); $('swap').onclick = () => openHangar({ mi: 'race:' + r.id }); $('share').onclick = () => shareCard(secs(t), 'Đua vòng sáng: ' + r.n, win ? '#thach=' + r.id + '.0.' + Math.round(t * 100) : ''); $('home').textContent = 'Về Thử sức'; $('home').onclick = () => { show('menu'); openPage('modes'); }; show('over');
}

// Năm lượt vô tận cao nhất, ở PROG.top. Bay lại sau khi rơi vẫn là một lượt nên thay chỗ kết quả trước
function keepTop(wave) {
  if (!(G.score > 0)) return; const now = new Date(), rec = { s: G.score, w: wave, k: G.kills, h: opt.hero, d: opt.diff, t: now.getDate() + '/' + (now.getMonth() + 1) }; if (G.revived && PROG.topLast && Array.isArray(PROG.top)) PROG.top = PROG.top.filter(x => x.s !== PROG.topLast);
  PROG.topLast = rec.s; PROG.top = [...(Array.isArray(PROG.top) ? PROG.top : []), rec].sort((a, b) => b.s - a.s).slice(0, 5); const i = PROG.top.indexOf(rec); if (i > 0) (G.notes = G.notes || []).push('Lượt cao thứ ' + (i + 1) + ' của bạn');
}
/* ---------- Trang Thử sức: Đấu trùm và các đường đua ---------- */
function drawModes() {
  const R = PROG.race || {}, row = (id, t, d, e, off) => `<button type="button" class="task${off ? ' off' : ''}" data-go="${id}"><span><b>${t}</b><small>${d}</small></span><em>${e}</em></button>`;
  $('modeL').innerHTML = duelRow() + row('echo', 'Vòng lặp bình minh' + (echoRec(echoNext()) ? `<i class="md" style="--c:${MCOL[echoMedal(echoNext())]}" title="Huy chương ${MEDAL[echoMedal(echoNext())]}"></i>` : ''), echoOk() ? echoText() : 'Qua nhiệm vụ 4 để mở', echoOk() ? 'Bay' : 'Chưa mở', !echoOk()) + row('week', 'Phi vụ tuần này' + (weekRec() ? `<i class="md" style="--c:${MCOL[weekRec().m]}" title="Huy chương ${MEDAL[weekRec().m]}"></i>` : ''), weekOk() ? weekText() : 'Qua nhiệm vụ 12 để mở', weekOk() ? 'Bay' : 'Chưa mở', !weekOk()) + row('rush', 'Đấu trùm', rushOk() ? (PROG.rush ? 'Kỷ lục: ' + rushText(PROG.rush) : 'Năm trùm nối tiếp, giữa hai trận chọn một thẻ sức mạnh') : 'Qua nhiệm vụ 8 để mở', rushOk() ? 'Chơi' : 'Chưa mở', !rushOk()) + row('arena', 'Tái đấu trùm', arenaOk() ? arenaText() : 'Qua nhiệm vụ 8 để mở', arenaOk() ? 'Chọn' : 'Chưa mở', !arenaOk()) + row('patrol', 'Tuần tra' + (patrolOk() ? ', cấp ' + patrolState().lv : ''), patrolOk() ? patrolText() + '. Thưởng ' + patrolPay(patrolState().lv) + ' xu' : 'Mỗi chuyến một kịch bản mới. Qua nhiệm vụ 6 để mở', patrolOk() ? 'Bay' : 'Chưa mở', !patrolOk()) + row('war', 'Đại không chiến', warOk() ? warText() : 'Qua nhiệm vụ 8 để mở', warOk() ? 'Bay' : 'Chưa mở', !warOk()) + row('village', 'Giữ làng chài', vilOk() ? vilText() : 'Qua nhiệm vụ 5 để mở', vilOk() ? 'Bay' : 'Chưa mở', !vilOk()) + row('hunt', 'Truy kích', huntOk() ? huntText() : 'Qua nhiệm vụ 25 để mở', huntOk() ? 'Bay' : 'Chưa mở', !huntOk()) + row('land', 'Đáp tàu sân bay' + (landMedal(PROG.land) ? `<i class="md" style="--c:${MCOL[landMedal(PROG.land)]}" title="Huy chương ${MEDAL[landMedal(PROG.land)]}"></i>` : ''), landOk() ? landText() : 'Qua nhiệm vụ 2 để mở', landOk() ? 'Đáp' : 'Chưa mở', !landOk()) + row('gorge', 'Hẻm Gió' + (gorgeMedal(PROG.gorge) ? `<i class="md" style="--c:${MCOL[gorgeMedal(PROG.gorge)]}" title="Huy chương ${MEDAL[gorgeMedal(PROG.gorge)]}"></i>` : ''), gorgeOk() ? gorgeText() : 'Qua nhiệm vụ 3 để mở', gorgeOk() ? 'Bay' : 'Chưa mở', !gorgeOk()) + '<h3>Đua vòng sáng</h3>' +
    RACES.map(r => { const b = R[r.id]; return row('race:' + r.id, r.n + (b && b.m ? `<i class="md" style="--c:${MCOL[b.m]}" title="Huy chương ${MEDAL[b.m]}"></i>` : ''), b ? `Kỷ lục ${secs(b.t)}. ${b.m < 3 ? 'Huy chương ' + MEDAL[b.m + 1] + ': ' + secs([r.bronze, r.silver, r.gold][b.m]) : 'Bay lại để phá bóng ma của mình'}` : r.d + '. Vàng: ' + secs(r.gold), b ? 'Đua lại' : 'Đua'); }).join('');
  const top = Array.isArray(PROG.top) ? PROG.top : []; if (top.length) $('modeL').innerHTML += '<h3>Vô tận, lượt cao nhất</h3><ol class="hiscore">' + top.map((x, i) => `<li><b>${i + 1}</b><span>${vn(+x.s || 0)}<small>Tới đợt ${+x.w || 1}, ${(HEROES[x.h] || HEROES[0]).name}, ${(DIFF[x.d] || DIFF[1]).name.toLowerCase()}</small></span><em>${String(x.t || '').replace(/[^\d/]/g, '')}</em></li>`).join('') + '</ol>';
  $('modeL').innerHTML += '<h3>Sổ tay</h3>' + row('codex', 'Sổ tay kẻ địch', 'Xoay ngắm từng loại Quạ, xem mẹo đánh và tái đấu từng trùm', CODEX.filter(codexOk).length + '/' + CODEX.length);
  drawCoin();
}
