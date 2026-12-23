'use strict';
/* Nghiêng máy để lái: đọc cảm biến hướng, đổi thành cần lái ảo inp.tx, inp.ty. Tư thế cầm lúc bắt đầu hoặc bay tiếp được lấy làm mốc.
   Đặt ngón tay lên cần thì cần vẫn được ưu tiên. iPhone chỉ cho đọc cảm biến sau khi người chơi chạm và đồng ý. */
const TILT = { on: false, t: -1e9, r: 0, p: 0, base: null, ask: false, wait: 0 };
function tiltEvent(e) {
  if (e.beta == null || e.gamma == null) return; const b = e.beta * Math.PI / 180, c = e.gamma * Math.PI / 180, x = Math.cos(b) * Math.sin(c), y = -Math.sin(b), z = -Math.cos(b) * Math.cos(c); // trọng lực trong hệ trục của máy
  const a = (((screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0) + (ROT ? 90 : 0)) * Math.PI / 180, gx = x * Math.cos(a) - y * Math.sin(a), gy = x * Math.sin(a) + y * Math.cos(a);
  const r = Math.atan2(gx, Math.hypot(gy, z)), p = Math.atan2(-z, -gy), k = performance.now() - TILT.t > 400 ? 1 : .45; TILT.r += (r - TILT.r) * k; let d = p - TILT.p; d -= Math.round(d / 6.28319) * 6.28319; TILT.p += d * k; TILT.t = performance.now();
}
function tiltListen() { if (TILT.ask) return; TILT.ask = true; addEventListener('deviceorientation', tiltEvent); TILT.wait = performance.now(); setTimeout(() => { if (opt.tilt && TILT.t < 0) tiltFail(); }, 2500); }
function tiltFail() { opt.tilt = false; $('o-tilt').checked = false; saveOpt(); toast(window.top !== window ? 'Trang này chặn cảm biến nghiêng, hãy chơi ở bong141ptit.github.io/en-bac' : 'Máy hoặc trình duyệt này không cho đọc cảm biến nghiêng'); }
function tiltAsk() { // phải gọi ngay trong lúc người chơi chạm
  if (!opt.tilt || TILT.ask) return; const D = window.DeviceOrientationEvent; if (!D) return tiltFail(); if (!D.requestPermission) return tiltListen(); D.requestPermission().then(s => s == 'granted' ? tiltListen() : tiltFail(), tiltFail);
}
function tiltPoll() {
  const was = TILT.on; TILT.on = !!opt.tilt && G.mode == 'play' && !PAD.on && performance.now() - TILT.t < 600; if (!TILT.on) { if (was && !inp.tj && !PAD.on) inp.tx = inp.ty = 0; if (G.mode != 'play') TILT.base = null; return; }
  if (TILT.base == null) TILT.base = clamp(TILT.p, .15, 1.35); if (inp.tj) return; let d = TILT.p - TILT.base; d -= Math.round(d / 6.28319) * 6.28319; const z = v => Math.sign(v) * Math.max(0, Math.abs(v) - .035);
  inp.tx = clamp(z(TILT.r) / .46, -1, 1); inp.ty = clamp(z(d) / .36, -1, 1); inp.mouse = false;
}
