'use strict';
/* Chụp ảnh: đứng hình giữa trận, xoay quanh máy bay, đổi sắc trời, rồi lưu hoặc chia sẻ ảnh.
   Khung nhúng trên iPhone không cho tải tệp, nên luôn hiện ảnh to để nhấn giữ mà lưu. */
const PH = { on: false, ya: .6, pi: .25, d: 30, p: new Map(), gap: 0, sky: null, k: 0, blob: null };
const PSKY = [[.42, 0], [.95, 0], [.25, 1], [.1, 2], [.45, 3]];
function openPhoto() {
  const e = new THREE.Euler().setFromQuaternion(PL.q, 'YXZ'); Object.assign(PH, { on: true, ya: e.y + .7, pi: .2, d: 30, k: -1, sky: [U.uDay.value, G.sky || 0] }); PH.p.clear();
  $('pause').hidden = true; $('photo').hidden = false; $('pShot').hidden = true; $('app').classList.add('photo'); SND.play('click');
}
function closePhoto(back = true) {
  if (!PH.on) return; PH.on = false; $('photo').hidden = true; $('app').classList.remove('photo'); if (PH.k >= 0) setDay(...PH.sky); if (PH.url) URL.revokeObjectURL(PH.url); PH.url = PH.blob = null; $('pImg').removeAttribute('src'); if (back) $('pause').hidden = false;
}
function photoCam() { viewShift(false);
  const c = Math.cos(PH.pi); T1.set(Math.sin(PH.ya) * c, Math.sin(PH.pi), Math.cos(PH.ya) * c).multiplyScalar(PH.d * (H > W ? 1.4 : 1)); cam.position.copy(PL.pos).add(T1); if (cam.position.y < 2.5) cam.position.y = 2.5;
  cam.up.set(0, 1, 0); cam.lookAt(PL.pos); cam.fov = 50; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); sea.position.set(cam.position.x, 0, cam.position.z); updateClouds(cam, PL.pos);
}
async function snap() {
  const k = Math.max(1, Math.min(2.5, 1600 / Math.max(W, H))), w = W * k | 0, h = H * k | 0, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h;
  R.setSize(w, h, false); post.size(w, h, QUAL[opt.q].msaa); draw(); x.drawImage(R.domElement, 0, 0, w, h); resize(); draw();
  const z = Math.max(18, w * .028); x.textAlign = 'right'; x.shadowColor = 'rgb(44 22 54/.7)'; x.shadowBlur = z * .5; x.fillStyle = '#fff4de'; x.font = z + 'px "Saira Stencil One",Saira,sans-serif'; x.fillText('Én Bạc', w - z, h - z * .9);
  SND.play('tick'); PH.blob = await new Promise(r => c.toBlob(r, 'image/jpeg', .92)); if (!PH.on || !PH.blob) return; if (PH.url) URL.revokeObjectURL(PH.url); PH.url = URL.createObjectURL(PH.blob); $('pImg').src = PH.url; $('pShot').hidden = false; $('pTip').textContent = isTouch ? 'Nhấn giữ vào ảnh để lưu' : 'Bấm chuột phải vào ảnh để lưu';
}
async function sharePhoto() {
  if (!PH.blob) return; const f = new File([PH.blob], 'en-bac.jpg', { type: 'image/jpeg' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) return await navigator.share({ files: [f] }); } catch (e) { if (e.name == 'AbortError') return; }
  const a = document.createElement('a'); a.href = PH.url; a.download = 'en-bac.jpg'; a.click(); $('pTip').textContent = isTouch ? 'Nếu máy không tự lưu, nhấn giữ vào ảnh' : 'Nếu máy không tự lưu, bấm chuột phải vào ảnh';
}
function bindPhoto() {
  const v = $('photo'); $('bPhoto').onclick = openPhoto; $('pBack').onclick = () => { SND.play('click'); closePhoto(); }; $('pSnap').onclick = snap; $('pMore').onclick = () => $('pShot').hidden = true; $('pSend').onclick = sharePhoto;
  $('pSky').onclick = () => { SND.play('click'); PH.k = (PH.k + 1) % PSKY.length; setDay(...PSKY[PH.k]); };
  v.addEventListener('pointerdown', e => { if (e.target != v) return; try { v.setPointerCapture(e.pointerId); } catch {} PH.p.set(e.pointerId, at(e)); PH.gap = 0; });
  v.addEventListener('pointermove', e => {
    const o = PH.p.get(e.pointerId); if (!o) return; const n = at(e); PH.p.set(e.pointerId, n);
    if (PH.p.size > 1) { const [a, b] = [...PH.p.values()], g = Math.hypot(a.x - b.x, a.y - b.y); if (PH.gap) PH.d = clamp(PH.d * PH.gap / g, 12, 140); PH.gap = g; return; }
    PH.ya -= (n.x - o.x) * .008; PH.pi = clamp(PH.pi + (n.y - o.y) * .006, -1.2, 1.4);
  });
  for (const k of ['pointerup', 'pointercancel']) v.addEventListener(k, e => { PH.p.delete(e.pointerId); PH.gap = 0; });
  v.addEventListener('wheel', e => { e.preventDefault(); PH.d = clamp(PH.d * Math.exp(e.deltaY * .001), 12, 140); }, { passive: false });
}
