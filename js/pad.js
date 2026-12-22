'use strict';
/* Tay cầm: cần trái lái, RT hoặc A bắn, LT tăng tốc, X tên lửa, B bẫy nhiệt, Y tuyệt chiêu, LB và RB lộn vòng, Start tạm dừng.
   Ở các bảng chọn: cần trái hoặc phím chữ thập để chuyển, A chọn, B quay lại. */
const PAD = { on: false, was: [], nav: 0, seen: false, cur: null };
function padBtns() { // những nút đang thật sự nhìn thấy, không bị bảng khác che
  const L = [...document.querySelectorAll('#app button:not([disabled])')].filter(b => b.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true }) && b.offsetWidth && !b.closest('#touch') && b.id != 'bPause' && b.id != 'bFull');
  return L.filter(b => { const r = b.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !t || b.contains(t) || t.closest('button') == b || r.top < 0 || r.bottom > innerHeight || r.right > innerWidth; });
}
function padNav(dx, dy) { // chuyển tới nút gần nhất theo hướng bấm
  const top = padBtns();
  const a = document.activeElement, on = top.includes(a); if (!on) return top[0] && top[0].focus(); const c = b => { const r = b.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, [x, y] = c(a); let best = null, bd = 1e9;
  for (const b of top) { if (b == a) continue; const [u, v] = c(b), f = (u - x) * dx + (v - y) * dy, s = Math.abs((u - x) * dy) + Math.abs((v - y) * dx); if (f < 6) continue; const d = f + s * 2.2; if (d < bd) { bd = d; best = b; } }
  if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); SND.play('tick'); }
}
function padBack() { if (G.hangar) $('hBack').click(); else if (page) openPage(''); else if (G.mode == 'pause') resume(); }
function pollPad(now) {
  if (!navigator.getGamepads) return; let g = null; for (const p of navigator.getGamepads()) if (p && p.connected && p.buttons.length > 9) { g = p; break; }
  if (!g) { if (PAD.on) { PAD.on = false; inp.tx = inp.ty = 0; inp.gun = inp.boost = false; if (G.mode == 'play') pause(); } PAD.was = []; return; }
  const dn = i => !!g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > .4), W0 = PAD.was, hit = i => dn(i) && !W0[i], ch = (a, b) => (dn(a) || dn(b)) != !!(W0[a] || W0[b]), x = g.axes[0] || 0, y = g.axes[1] || 0, act = Math.hypot(x, y) > .25 || g.buttons.some((_, i) => dn(i)); PAD.g = g;
  if (act && !PAD.seen) { PAD.seen = true; toast('Đã nhận tay cầm: RT bắn, X tên lửa, LT tăng tốc'); } if (act && !PAD.on) { PAD.on = true; $('app').classList.add('pad'); }
  if (G.hangar && Math.abs(g.axes[2] || 0) > .15) HG.ya += g.axes[2] * .045;
  if (G.mode == 'play') {
    if (PAD.on && !inp.tj) { const z = v => Math.abs(v) < .12 ? 0 : v; inp.tx = z(x); inp.ty = z(y); }
    if (ch(7, 0)) inp.gun = dn(7) || dn(0); if (ch(6, 6)) inp.boost = dn(6);
    if (hit(2)) fireMissile(); if (hit(1)) flare(); if (hit(3)) special(); if (hit(4)) barrel(1); if (hit(5)) barrel(-1); if (hit(9)) pause();
  } else {
    const dx = dn(15) || x > .6 ? 1 : dn(14) || x < -.6 ? -1 : 0, dy = dn(13) || y > .6 ? 1 : dn(12) || y < -.6 ? -1 : 0; if (!dx && !dy) PAD.nav = 0; else if (now > PAD.nav) { PAD.nav = now + (PAD.nav ? 170 : 380); padNav(dy ? 0 : dx, dy); }
    if (hit(0)) { const a = document.activeElement; padBtns().includes(a) ? a.click() : padNav(0, 1); } else if (hit(1)) padBack(); else if (hit(9)) { if (G.mode == 'pause') resume(); }
  }
  PAD.was = g.buttons.map((_, i) => dn(i));
}
