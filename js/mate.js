'use strict';
/* Đồng đội bay cùng. Mở theo cốt truyện, đổi ở Kho đồ. Đồng đội không nằm trong ents nên địch không nhắm tới và không bị đạn cản.
   PROG.mate: id đang chọn; chưa chọn bao giờ thì người mới mở nhất tự nhập đội. Giữ nguyên id. */
const MATES = [
  { id: 'mot', n: 'Bay một mình', d: 'Không ai kèm bên cạnh', c: ['#8d8798', '#5a5368', '#8d8798'] },
  { id: 'lam', n: 'Lam', d: 'Sửa vỏ từ xa khi vỏ dưới 60%', mi: 3, w: 'lam', tr: [2.4, 1.5, .5], dmg: 2.6, c: ['#f6ead2', '#4d8fa3', '#ffb84a', '#ffffff'], up: 'Lam xin bay cùng', hit: ['Chiếc đó của tôi!', 'Trúng rồi, cậu thấy không?', 'Tôi học nhanh lắm đấy.'] },
  { id: 'seu', n: 'Bác Sếu', d: 'Đuổi kẻ bám đuôi bạn trước tiên', mi: 9, w: 'seu', tr: [.6, 1.9, 2.6], dmg: 3.4, up: 'Bác Sếu nhập đội', hit: ['Sau lưng sạch rồi, cứ bay đi.', 'Già nhưng mắt còn tinh.', 'Một đứa nữa về tổ.'] },
  { id: 'chua', n: 'Quạ Chúa', d: 'Đánh cùng mục tiêu với bạn, có tên lửa', mi: 15, w: 'chua', tr: [1.9, .7, 3], dmg: 3.8, up: 'Quạ Chúa nhập đội', hit: ['Lũ non nớt.', 'Ta dạy chúng bay, ta biết chúng rẽ hướng nào.', 'Đừng cảm ơn. Bắn tiếp đi.'] },
  { id: 'ren', n: 'Thợ Rèn', d: 'Vá 45 vỏ khi bạn sắp rơi, súng chậm mà đau', mi: 26, w: 'ren', tr: [3.4, 1.5, .3], dmg: 7.5, c: ['#4a3a34', '#241a18', '#ff8a2a'], up: 'Thợ Rèn nhập đội', hit: ['Mối hàn đó yếu. Ta biết mà.', 'Hỏng rồi. Để ta tháo lấy ốc.', 'Ta đóng nó, ta tháo nó.'] }
];
const mateOk = t => t.mi === undefined || PROG.all || !!PROG.stars[t.mi];
function mateOf() { const t = MATES.find(x => x.id == PROG.mate); return t && mateOk(t) ? t : [...MATES].reverse().find(mateOk); }
const MT = { e: null, t: 0, cd: 0, say: 0 };
const mateGeo = t => t.id == 'chua' ? GEO.king : t.id == 'seu' ? GEO.seu : t.id == 'ren' ? smithGeo() : GEO.lam = GEO.lam || jetGeo({ c: t.c, span: 6.3, sweep: 2.2, tail: 'II', w: .95, tipY: .5 });
function clearMate() { if (MT.e) scene.remove(MT.e.m); MT.e = null; if (MT.rib) for (const r of MT.rib) { r.clear(); r.m.visible = false; } }
function spawnMate() {
  clearMate(); const t = mateOf(); if (t.id == 'mot' || MI && (MI.race || MI.war || MI.echo || MI.open || MI.m && MI.m.can)) return; const m = jetMesh(mateGeo(t), true); m.scale.setScalar(1.15); scene.add(m); if (!MT.rib) { MT.rib = [0, 1].map(() => new Ribbon(scene, 60, .3, 6, true)); MT.rm = MT.rib[0].m.material.clone(); MT.rm.fragmentShader = MT.rm.fragmentShader.replace('smoothstep(1.,8.,v.z)', '.75*smoothstep(12.,120.,v.z)'); /* vệt đồng đội mờ đi khi cắt ngang trước mắt */ MT.rm.uniforms = { ...MT.rib[0].m.material.uniforms, uTr: { value: new THREE.Vector4() } }; for (const r of MT.rib) r.m.material = MT.rm; } MT.rm.uniforms.uTr.value.set(...t.tr.map(v => v * .55), 1); for (const r of MT.rib) { r.clear(); r.m.visible = true; }
  MT.e = { t, m, pos: PL.pos.clone().addScaledVector(PL.r, -34).addScaledVector(PL.f, 22).addScaledVector(UP, 9), d: PL.f.clone(), vel: PL.vel.clone(), bank: 0, spd: PL.spd || 150, st: 'form', k: 0, tgt: null, g: 0, b: 0, mis: 6, fix: 6 }; MT.say = 10;
}
function mateTarget(e) {
  const ok = x => alive(x) && !x.dead && !x.shield && !x.veil && !x.gold && x.pos.distanceTo(PL.pos) < 1050, id = e.t.id; if (id == 'chua' && PL.tgt && ok(PL.tgt)) return PL.tgt; let b = null, bd = 1e9;
  for (const x of ents) if (ok(x) && x.kind != 'ship' && x.kind != 'nest') { const d = x.pos.distanceTo(PL.pos), back = T1.copy(x.pos).sub(PL.pos).dot(PL.f) < 0 && d < 750 && x.d && x.d.dot(PL.f) > .2, s = d + (id == 'seu' && back ? -1200 : 0) + (x === PL.tgt ? 260 : 0); if (s < bd) { bd = s; b = x; } } return b;
}
function updateMate(dt) {
  const e = MT.e; if (!e) return; const hide = MI && MI.ally && !MI.ally.gone && MI.ally.name == e.t.n || CINE.dr; e.m.visible = !hide; if (hide) { for (const r of MT.rib) r.clear(); return; } MT.say -= dt; e.k -= dt; e.g -= dt; const over = G.over || MI && MI.end || G.free;
  if (e.st == 'form' && e.k < 0 && !over) { e.k = .8; e.tgt = mateTarget(e); if (e.tgt) { e.st = 'hunt'; e.k = 7; } }
  if (e.st == 'hunt' && (over || !e.tgt || !alive(e.tgt) || e.tgt.dead || e.k < 0 || e.pos.distanceTo(PL.pos) > 1150)) { if (e.tgt && (e.tgt.dead || !alive(e.tgt)) && e.hot > G.t && MT.say < 0 && !(RADIO.t > 0) && !RADIO.q.length) { MT.say = 32; talk(e.t.w, e.t.hit[Math.random() * e.t.hit.length | 0]); } e.st = 'form'; e.k = 2.4; e.tgt = null; }
  const w = v3(); let rate = 1.5, sp;
  if (e.st == 'hunt') {
    const x = e.tgt; w.copy(x.pos).sub(e.pos); const d = w.length(); w.addScaledVector(x.vel, Math.min(1.2, d / 1100)); if (e.off > 0) { e.off -= dt; w.copy(e.d).addScaledVector(UP, .5).addScaledVector(PL.f, .6); } else if (d < 130 + x.r) e.off = 1.7; w.normalize(); sp = clamp(d * .5, 150, 270);
    if (d < 800 && e.d.dot(w) > .985 && !(e.off > 0) && e.g < 0) { e.b = (e.b + 1) % 9; e.g = (e.b ? .1 : .9) * (e.t.id == 'ren' ? 2.2 : 1); const v = w.clone(); v.x += rnd(-.012, .012); v.y += rnd(-.012, .012); v.z += rnd(-.012, .012); shoot(T2.copy(e.pos).addScaledVector(e.d, 12), v.multiplyScalar(1200).add(e.vel), e.t.dmg, false); if (e.b == 1) snd3('gun', e.pos, .35, 1200); e.hot = G.t + 1.2; }
    if (e.t.id == 'chua' && (e.mis -= dt) < 0 && d < 1300 && e.d.dot(w) > .8) { e.mis = 11; launch(e.pos.clone().addScaledVector(e.d, 10), e.d, x, false, e.spd + 80, { dmg: 34, l: 5 }); snd3('missile', e.pos, .6, 2000); e.hot = G.t + 4; }
  } else { // đội hình: chếch trái phía trước để luôn thấy được, không che tâm ngắm
    w.copy(PL.pos).addScaledVector(PL.f, 34).addScaledVector(T1.crossVectors(PL.f, UP).normalize(), -33 - Math.sin(G.t * .4) * 4).addScaledVector(UP, 6 + Math.sin(G.t * .7) * 2).sub(e.pos); const d = w.length(), ah = w.dot(PL.f); if (d < 200) { e.pos.addScaledVector(w, 1 - Math.exp(-1.4 * dt)); w.copy(PL.f); rate = 2.6; sp = PL.spd; } else { w.normalize(); sp = clamp(PL.spd + ah * .5, 120, 480); rate = 2.4; }
  }
  if (e.pos.y < 45) w.y = Math.max(w.y, .35); if (islandHit(T1.copy(e.pos).addScaledVector(e.d, 160), 30)) { w.y = Math.max(w.y, .9); rate = 3; } turn(e, w.normalize(), rate, dt); e.spd = lerp(e.spd, sp, 1 - Math.exp(-2 * dt)); e.pos.addScaledVector(e.d, e.spd * dt); e.vel.copy(e.d).multiplyScalar(e.spd); if (e.pos.y < 12) e.pos.y = 12; orient(e, e.m, e.bank); e.m.flames.forEach(f => f.scale.z = 5 + rnd(1.5)); if (!okv(e.pos)) return spawnMate();
  { const r = T1.copy(e.pos).sub(PL.pos), ah = r.dot(PL.f), lim = 15 + ah * .11; if (ah > 10 && ah < 300) { r.addScaledVector(PL.f, -ah); const L = r.length(); if (L < lim) { if (L < 1) r.copy(PL.r).negate(); else r.divideScalar(L); e.pos.addScaledVector(r, (lim - L) * (1 - Math.exp(-4 * dt))); } } } // nhường đường ngắm: đồng đội không chắn trước tâm súng
  MT.rib.forEach((r, i) => { r.push(T1.set(i ? 6.4 : -6.4, .4, 4).applyQuaternion(e.m.quaternion).add(e.pos), .55); });
  const ren = e.t.id == 'ren'; if ((ren || e.t.id == 'lam') && !over && PL.hp > 0 && (e.fix -= dt) < 0 && PL.hp < hero().hp * (ren ? .28 : .6) && e.pos.distanceTo(PL.pos) < 1500) { e.fix = ren ? 50 : 24; PL.hp = Math.min(hero().hp, PL.hp + (ren ? 45 : 22)); SND.play('weld'); note1(ren ? 'Thợ Rèn vá vỏ +45' : 'Lam sửa vỏ +22'); for (let i = 0; i < 14; i++) { const k = i / 14; puff(lerp(e.pos.x, PL.pos.x, k), lerp(e.pos.y, PL.pos.y, k), lerp(e.pos.z, PL.pos.z, k), PL.vel.x, PL.vel.y, PL.vel.z, .5 + k * .4, 2.6, .4, GLOW, .7, 4.6, 2.4, 1, 0); } }
}
function drawMate() { const e = MT.e; if (!e || !e.m.visible || G.over) return; const d = e.pos.distanceTo(PL.pos); if (d < 95 || d > 1500) return; const s = scr(T1.copy(e.pos).addScaledVector(UP, 9)); if (s.b) return; hx.globalAlpha = .75; txt(e.t.n, s.x, s.y - 6, 12, '#8fe3ff', 'center'); hx.globalAlpha = 1; }
function mateNews(i) { const t = MATES.find(t => t.mi == i); if (!t) return; if (PROG.mate != 'mot') delete PROG.mate; logNote(t.up + ', đổi ở Kho đồ'); }
function drawMates() {
  const cur = mateOf(); return '<h3 class="keep">Đồng đội</h3>' + [...MATES.slice(1), MATES[0]].map(t => { const ok = mateOk(t), on = t == cur, c = t.c || (t.id == 'seu' ? ['#e9e4d6', '#8c8577', '#c8402a'] : ['#15111d', '#07060b', '#a63cff']); return `<div class="it${ok ? '' : ' no'}" style="--t:var(--cream)"><button type="button" id="mt-${t.id}" aria-pressed="${on}"><s style="background:linear-gradient(120deg,${c[0]} 45%,${c[2]} 45% 65%,${c[1]} 65%)"></s><span><b>${t.n}</b><small>${t.d}</small></span><em>${ok ? (on ? 'Đang chọn' : 'Chọn') : 'Qua nhiệm vụ ' + (t.mi + 1)}</em></button></div>`; }).join('');
}
function takeMate(id) { const t = MATES.find(x => x.id == id); if (!t || !mateOk(t)) { if (t) toast('Hoàn thành nhiệm vụ ' + (t.mi + 1) + ' để mở'); return false; } PROG.mate = id; saveProg(); return true; }
