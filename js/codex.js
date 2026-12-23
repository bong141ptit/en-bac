'use strict';
/* Sổ tay kẻ địch: xoay ngắm từng loại trong buồng chứa. Mở khóa khi đã hạ được một chiếc hoặc đã qua nhiệm vụ có loại đó (mi).
   Số đã hạ nằm ở PROG.seen[id], nên không đổi id. */
const CODEX = [
  { id: 'jet', n: 'Quạ', mi: 0, d: 'Lính thường của Binh đoàn. Hay lao thẳng vào mặt rồi mới rẽ.', tip: 'Chờ nó rẽ xong thì bám đuôi, khóa tên lửa là rơi.' },
  { id: 'drone', n: 'Quạ con', mi: 1, d: 'Không người lái, lao vào mục tiêu rồi nổ.', tip: 'Vỏ rất mỏng. Bắn từ xa, đừng để nó chạm vào mình.' },
  { id: 'ace', n: 'Quạ Đỏ', mi: 1, d: 'Phi công giỏi, lượn gắt và biết thả bẫy nhiệt.', tip: 'Tên lửa hay trượt. Cua gắt để vào sau lưng rồi dùng súng.' },
  { id: 'bomber', n: 'Oanh tạc cơ', mi: 2, d: 'Chậm, vỏ dày, có tháp súng trên lưng.', tip: 'Đánh từ dưới bụng lên, tháp súng khó với tới.' },
  { id: 'nest', n: 'Trạm ra đa', mi: 4, d: 'Đóng trên đỉnh đảo đá, bốn khẩu cao xạ và một chảo ra đa.', tip: 'Dưới 200 mét nó không thấy mình. Men theo mặt nước rồi ngóc lên bắn.' },
  { id: 'ship', n: 'Tàu chiến', mi: 5, d: 'Pháo phòng không và tên lửa phóng thẳng đứng.', tip: 'Bổ nhào từ trên cao, đổi hướng liên tục, đừng bay thẳng.' },
  { id: 'zep', n: 'Khí cầu pháo', mi: 10, d: 'Pháo đài nhỏ trôi trên trời, phóng tên lửa từng cặp.', tip: 'Để dành bẫy nhiệt. Áp sát bên hông rồi xả súng.' },
  { id: 'guard', n: 'Quạ Khiên', mi: 10, d: 'Tấm khiên trước mũi chặn mọi viên đạn.', tip: 'Sau lưng nó không có gì che. Tuyệt chiêu thì xuyên được khiên.' },
  { id: 'night', n: 'Quạ Đêm', mi: 12, d: 'Tàng hình lúc rình mồi, hiện ra khi nổ súng.', tip: 'Nhìn vệt khói ở đầu cánh để đoán nó đang ở đâu.' },
  { id: 'aid', n: 'Quạ Tiếp Sức', mi: 21, d: 'Không bắn ai, chỉ nối dây vá vỏ cho đồng đội.', tip: 'Con được nối khó hạ gấp đôi. Hạ kẻ nối dây trước, nó rơi sẽ nhả bộ sửa chữa.' },
  { id: 'gold', n: 'Quạ Vàng', d: 'Chở đầy của cải và chỉ biết bỏ chạy.', tip: 'Nó chuồn sau hơn nửa phút. Gặp là tăng tốc đuổi ngay.' },
  { id: 'king', n: 'Quạ Chúa', mi: 7, d: 'Kẻ từng bay cánh trái cho Bác Sếu, nay là bạn.', tip: 'Đường đỏ là Tia Hắc Nhật, rời khỏi nó trong một giây rưỡi.' },
  { id: 'twin', n: 'Song sinh Quạ Trắng', mi: 15, d: 'Một đứa bắn, một đứa vòng ra sau.', tip: 'Dồn hỏa lực vào một đứa. Còn một mình là nó rối.' },
  { id: 'fort', n: 'Pháo đài Màn Đêm', mi: 11, d: 'Bốn động cơ nuôi lá chắn, sáu tháp pháo giữ thân.', tip: 'Phá động cơ trước, mỗi cái cho lại một ít vỏ. Đừng bay sát quá.' },
  { id: 'drag', n: 'Rồng Thép', mi: 19, d: 'Cỗ máy người xưa rèn để giữ vịnh, ngủ quên dưới đáy biển.', tip: 'Bay dọc thân bắn vỡ ngọc. Nó hít hơi thì bẻ lái ngay.' },
  { id: 'isle', n: 'Đảo Sắt', mi: 23, d: 'Con tàu khổng lồ khoác vỏ đá, đi săn rồng.', tip: 'Mỗi mắt ra đa vỡ là một mảng đá rụng. Thấy tia quét ngang thì ngóc lên hoặc chúi xuống.' },
  { id: 'mine', n: 'Mìn hàn tay', mi: 25, d: 'Quạ thả lại sau lưng khi chạy trốn trong hẻm đá.', tip: 'Vòng đỏ nhấp nháy là nó. Một viên đạn là nổ, hoặc lách sang bên.' },
  { id: 'smith', n: 'Quạ Thợ Rèn', mi: 26, d: 'Người đóng Pháo đài bay và Đảo Sắt, nay sửa thuyền cho làng.', tip: 'Hàng mìn luôn chừa một khe. Vách đá nổ thì nhìn lên trước khi lách.' },
  { id: 'ring', n: 'Vòng Bão', mi: 29, d: 'Máy gọi mưa của Thợ Rèn, tự thức dậy và giữ bão lại.', tip: 'Thấy vệt xanh thì bẻ lái ngang. Xuyên lòng vành để nạp chiêu.' }
];
const foeKey = e => e.smith ? 'smith' : e.mine ? 'mine' : e.gold ? 'gold' : e.guard ? 'guard' : e.night ? 'night' : e.aid ? 'aid' : e.name == 'Quạ Trắng' || e.name == 'Quạ Xám' ? 'twin' : e.kind;
const codexOk = c => !!(PROG.seen || {})[c.id] || c.mi !== undefined && !!PROG.stars[c.mi];
function seeFoe(e) { const k = foeKey(e); if (e.par || !e.sc) return; const s = PROG.seen = PROG.seen || {}, c = CODEX.find(c => c.id == k); if (!c) return; if (!codexOk(c)) { logNote('Sổ tay có thêm ' + c.n); } s[k] = (s[k] || 0) + 1; G.dirty = true; }
function codexModel(c) {
  const g = new THREE.Group(), dark = !codexOk(c); g.flames = []; g.gear = new THREE.Object3D(); MAT.shade = MAT.shade || new THREE.MeshBasicMaterial({ color: '#0e0914' });
  const add = (geo, mat = MAT.dull, s = 1, p) => { const m = new THREE.Mesh(geo, dark ? MAT.shade : mat); m.scale.setScalar(s); if (p) m.position.set(...p); m.castShadow = true; g.add(m); return m; };
  if (c.id == 'drag') { // cuộn quanh bệ, thân nhấp nhô
    const K = .062, h = add(GEO.dHead, MAT.dull, K * 1.25); for (const s of [-1, 1]) { const o = new THREE.Mesh(GEO.sph, dark ? MAT.shade : MAT.eye); o.scale.set(1.5, 1.3, 2.2); o.position.set(6.9 * s, 4.6, -10); h.add(o); }
    const L = []; for (let i = 0; i < 20; i++) { const s = (i < 2 ? .95 : 1.12 * (1 - (i / 20) ** 2.2 * .72)) * K; L.push({ m: add(i == 3 || i == 12 ? GEO.dLeg : GEO.dSeg, MAT.dull, s), s, b: i % 4 == 2 ? add(GEO.sph, MAT.jade, .36) : null }); }
    const at = (s, o) => { const a = -s / 5.4, r = 5.4 - s * .05; return o.set(Math.cos(a) * r, 2.2 - 2.9 * clamp(s / 9, 0, 1) ** .7 + Math.sin(s * .8 - HG.t * 1.4) * .4, Math.sin(a) * r); };
    g.anim = () => { let s = 1.6; at(-.4, T1).sub(at(1.2, T2)).normalize(); TM.lookAt(T3.set(0, 0, 0), T1, UP); h.quaternion.setFromRotationMatrix(TM); at(0, h.position); for (const q of L) { at(s, q.m.position); at(s - .5, T1).sub(at(s + .5, T2)).normalize(); TM.lookAt(T3.set(0, 0, 0), T1, UP); q.m.quaternion.setFromRotationMatrix(TM); if (q.b) q.b.position.set(0, 15 * q.s, 0).applyQuaternion(q.m.quaternion).add(q.m.position); s += DRG.gap * q.s; } }; g.anim(); return g;
  }
  if (c.id == 'smith') smithGeo(); const jet = (k, x = 0, z = 0) => { const m = jetMesh(GEO[k], false); m.position.set(x, 0, z); m.flames.forEach(f => f.visible = false); if (dark) m.children.forEach(o => o.material = MAT.shade); m.children[0].castShadow = true; g.add(m); return m; };
  if (c.id == 'mine') { const m = mineMesh(); m.scale.setScalar(1.5); m.position.y = .6; if (dark) m.traverse(o => { if (o.isMesh) o.material = MAT.shade; }); g.add(m); g.anim = () => { m.rotation.y = HG.t * .8; }; return g; }
  if (c.id == 'twin') { jet('twinA', -3.4, -1.5).scale.setScalar(.72); jet('twinB', 3.4, 2).scale.setScalar(.72); return g; }
  if (['jet', 'ace', 'guard', 'night', 'aid', 'gold', 'king', 'smith'].includes(c.id)) { const m = jet(c.id == 'jet' ? 'fighter' : c.id); if (c.id == 'guard' && !dark) { const s = new THREE.Mesh(GEO.cap, MAT.cap); s.scale.setScalar(.78); m.add(s); g.anim = () => { MAT.cap.uniforms.t.value = HG.t; }; } return g; }
  if (c.id == 'ring') { GEO.ring8 = GEO.ring8 || ringGeo(); GEO.core8 = GEO.core8 || ringCoreGeo(); const r = add(GEO.ring8, MAT.dull, .021, [0, 1.6, 0]), o = add(GEO.core8, MAT.dull, .036, [0, 1.6, 0]); g.anim = () => { r.rotation.z = HG.t * .25; o.rotation.set(HG.t, HG.t * .7, 0); }; return g; }
  const geo = { drone: GEO.drone, bomber: GEO.bomber, ship: GEO.ship, zep: GEO.balloon, nest: GEO.nest, fort: GEO.fort, isle: GEO.isle }[c.id], b = (geo.computeBoundingBox(), geo.boundingBox), w = Math.max(b.max.x - b.min.x, b.max.z - b.min.z), k = (c.id == 'drone' ? 7 : c.id == 'zep' ? 10 : 15) / w;
  if (c.id == 'nest') { if (!GEO.nestB) { GEO.nestB = GEO.nest.clone(); GEO.nestB.setDrawRange(96, 1e9); } add(GEO.nestB, MAT.dull, .15, [0, .7, 0]); const o = add(GEO.dish, MAT.dull, .15, [0, 2.05, 0]); g.anim = () => { o.rotation.y = HG.t * .7; }; return g; }
  add(geo, c.id == 'zep' && MAT.zep || MAT.dull, k, [-(b.max.x + b.min.x) / 2 * k, Math.max(-(b.max.y + b.min.y) / 2 * k, -b.min.y * k - 2.2), -(b.max.z + b.min.z) / 2 * k]); return g;
}
function openCodex(i = 0) { openHangar({ codex: true }); HG.cx = i; $('hangar').classList.add('codex'); hangarPlane(); updHangar(); HG.pi = .24; HG.zm = W < 560 ? 1.25 : 1; }
const cxTurn = () => { HG.ya = CODEX[HG.cx].id == 'drag' ? -1.2 : 2.45; };
function drawCodex() {
  const c = CODEX[HG.cx], ok = codexOk(c), n = (PROG.seen || {})[c.id] || 0; $('hName').textContent = ok ? c.n : 'Chưa gặp'; $('hInfo').textContent = ok ? c.d : c.mi !== undefined ? 'Qua nhiệm vụ ' + (c.mi + 1) + ' hoặc hạ được một chiếc để mở trang này.' : 'Hạ được một chiếc để mở trang này.';
  $('cxN').textContent = `Trang ${HG.cx + 1}/${CODEX.length}` + (n ? `. Đã hạ ${vn(n)}` : ''); $('hSp').textContent = ok ? 'Mẹo' : 'Bóng đen này là gì?'; $('hSpD').textContent = ok ? c.tip : 'Ra trận rồi sẽ biết.'; drawArenaBtn(c, ok);
}
