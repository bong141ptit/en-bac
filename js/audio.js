'use strict';
// Toàn bộ âm thanh tổng hợp bằng WebAudio: động cơ, gió, súng, tên lửa, nổ có khoảng cách và hướng, nhạc nền theo tình huống.
const SND = (() => {
  let ac, mus, sfx, body, wet, noise, en, step = 0, next = 0, mood = 0, key = 0, alarmT = 0; const vol = { mus: .6, sfx: .85 }, last = {};
  function init() {
    if (ac) { ac.resume().catch(() => {}); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; const lim = ac.createDynamicsCompressor(), top = ac.createGain(); lim.threshold.value = -9; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .12; top.gain.value = .7; cp.connect(lim).connect(top).connect(ac.destination); // chặn vỡ tiếng khi nhiều vụ nổ chồng nhau
    mus = ac.createGain(); sfx = ac.createGain(); if (isTouch) { const sf = ac.createBiquadFilter(); sf.type = 'lowshelf'; sf.frequency.value = 190; sf.gain.value = -9; sf.connect(cp); mus.connect(sf); sfx.connect(sf); } else { mus.connect(cp); sfx.connect(cp); } // máy cảm ứng: bớt trầm để bộ nén khỏi ghìm cả phần tai nghe được
    apply();
    // Loa điện thoại gần như câm dưới 400 Hz: bẻ cong phần trầm của tiếng nổ, tiếng trống để sinh họa âm trung, tai vẫn nghe ra cú đấm
    body = ac.createGain(); const lo = ac.createBiquadFilter(), sh = ac.createWaveShaper(), hi = ac.createBiquadFilter(), top2 = ac.createBiquadFilter(), bg = ac.createGain(), cv2 = new Float32Array(513); for (let i = 0; i < 513; i++) { const x = i / 256 - 1; cv2[i] = Math.tanh(x * 5) * .7 + (Math.tanh(x * 5) ** 2) * .3; } lo.type = 'lowpass'; lo.frequency.value = 220; sh.curve = cv2; hi.type = 'highpass'; hi.frequency.value = 330; top2.type = 'lowpass'; top2.frequency.value = 1500; bg.gain.value = isTouch ? .9 : .2; body.connect(lo).connect(sh).connect(hi).connect(top2).connect(bg).connect(sfx);
    const R = ac.sampleRate, ir = ac.createBuffer(2, R * 2.400, R); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.200; }
    const cv = ac.createConvolver(); cv.buffer = ir; wet = ac.createGain(); wet.gain.value = .5; wet.connect(cv); cv.connect(sfx); const mw = ac.createGain(); mw.gain.value = .5; cv.connect(mw); mw.connect(mus);
    noise = ac.createBuffer(1, R * 2, R); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const loop = (type, f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(sfx); s.start(0, Math.random()); return { b, g }; };
    const osc = (type, f, lp) => { const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain(); o.type = type; o.frequency.value = f; b.frequency.value = lp; g.gain.value = 0; o.connect(b).connect(g).connect(sfx); o.start(); return { o, b, g }; };
    en = { roar: loop('lowpass', 300, .6), hiss: loop('bandpass', 1500, .5), wind: loop('bandpass', 500, .9), sea: loop('lowpass', 420, .4), ab: loop('lowpass', 130, 1.500), t1: osc('sawtooth', 70, 260), t2: osc('sawtooth', 71.500, 260), whine: osc('sine', 1900, 5000) };
    next = ac.currentTime + .1; setInterval(sched, 70);
  }
  function apply() { if (ac) { mus.gain.value = vol.mus * .8; sfx.gain.value = vol.sfx * .8; } }
  const set = (p, v) => p.setTargetAtTime(v, ac.currentTime, .09);
  // Gọi mỗi khung hình: tiếng động cơ theo ga, gió theo tốc độ, tiếng sóng khi bay thấp, nghẹt tiếng trong mây
  function engine({ on, thr, boost, spd, alt, cloud, turn }) {
    if (!ac || !en) return; const k = on ? 1 : 0, m = 1 - cloud * .55;
    set(en.roar.g.gain, k * (.13 + thr * .13 + boost * .12)); set(en.roar.b.frequency, (220 + thr * 420 + boost * 430) * m); set(en.hiss.g.gain, k * (.014 + thr * .022 + boost * .03)); set(en.hiss.b.frequency, 1100 + thr * 1200);
    set(en.wind.g.gain, k * (.02 + spd * .06 + turn * .09 + cloud * .16)); set(en.wind.b.frequency, 380 + spd * 500 + turn * 420); set(en.sea.g.gain, k * clamp(1 - alt / 160, 0, 1) * .2); set(en.ab.g.gain, k * boost * .55);
    const f = 54 + thr * 34 + boost * 22; set(en.t1.o.frequency, f); set(en.t2.o.frequency, f * 1.017); set(en.t1.g.gain, k * .075); set(en.t2.g.gain, k * .075); set(en.t1.b.frequency, (200 + thr * 300) * m); set(en.whine.o.frequency, 1300 + thr * 900 + boost * 500); set(en.whine.g.gain, k * .0045);
  }
  function out(o) { const g = ac.createGain(); g.gain.value = o.v ?? 1; let n = g; if (o.pan) { const p = ac.createStereoPanner(); p.pan.value = clamp(o.pan, -1, 1); g.connect(p); n = p; } n.connect(o.bus || sfx); if (!o.bus) n.connect(body); if (o.wet) { const w = ac.createGain(); w.gain.value = o.wet; n.connect(w); w.connect(wet); } return g; }
  function tone(o) { const { f, to = f, d = .15, type = 'square', g = .2, a = .004, lp } = o, t = o.t ?? ac.currentTime; const os = ac.createOscillator(), v = ac.createGain(); os.type = type; os.frequency.setValueAtTime(f, t); if (to != f) os.frequency.exponentialRampToValueAtTime(Math.max(18, to), t + d); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(.0006, t + Math.max(d, a + .01)); let n = os; if (lp) { const q = ac.createBiquadFilter(); q.frequency.value = lp; os.connect(q); n = q; } n.connect(v).connect(out(o)); os.start(t); os.stop(t + d + a + .03); }
  function hiss(o) { const { d = .3, g = .3, f = 1200, to = f, type = 'lowpass', q = .7, a = .002 } = o, t = o.t ?? ac.currentTime; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + a); v.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(b).connect(v).connect(out(o)); s.start(t, Math.random()); s.stop(t + d + .03); }
  // Đàn bầu: một dây, vuốt lên từ dưới nốt rồi rung dần
  function bau(o) {
    const { f, d = 1.6, g = .12, from = .89, t } = o, v = ac.createGain(), lf = ac.createOscillator(), lg = ac.createGain(); lf.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.setValueAtTime(0, t + .22); lg.gain.linearRampToValueAtTime(f * .016, t + Math.min(d, .8)); lf.connect(lg);
    for (const [k, a] of [[1, 1], [2, .34], [3, .12]]) { const os = ac.createOscillator(), a1 = ac.createGain(); os.type = 'sine'; os.frequency.setValueAtTime(f * from * k, t); os.frequency.exponentialRampToValueAtTime(f * k, t + .13); lg.connect(os.frequency); a1.gain.value = a; os.connect(a1).connect(v); os.start(t); os.stop(t + d + .1); }
    v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(g, t + .02); v.gain.exponentialRampToValueAtTime(g * .45, t + .35); v.gain.exponentialRampToValueAtTime(.0006, t + d); v.connect(out(o)); lf.start(t); lf.stop(t + d + .1);
  }
  const N = () => ac.currentTime;
  const FXS = {
    gun: [.06, o => { hiss({ ...o, d: .075, g: .55, f: 3600, to: 900 }); hiss({ ...o, d: .045, g: .5, f: 1500, to: 800, type: 'bandpass', q: .8 }); tone({ ...o, f: 190, to: 55, d: .07, g: .3, type: 'square', lp: 900 }); hiss({ ...o, d: .16, g: .05, f: 900, to: 200, wet: .5 }); }],
    egun: [.07, o => { hiss({ ...o, d: .08, g: .28, f: 2100, to: 600 }); tone({ ...o, f: 130, to: 50, d: .08, g: .18, lp: 600 }); }],
    whiz: [.09, o => hiss({ ...o, d: .16, g: .3, f: 4200, to: 900, type: 'bandpass', q: 5 })],
    hit: [.05, o => { tone({ ...o, f: 1700, to: 700, d: .05, g: .07, type: 'triangle' }); hiss({ ...o, d: .05, g: .12, f: 5000, type: 'highpass' }); }],
    missile: [.03, o => { hiss({ ...o, d: 1.500, g: .55, f: 500, to: 3400, type: 'bandpass', q: .6, a: .04, wet: .4 }); hiss({ ...o, d: .3, g: .5, f: 900, to: 120 }); tone({ ...o, f: 120, to: 48, d: .4, g: .3, type: 'sine' }); }],
    boom: [.04, o => { const far = o.far || 0, t = N() + far * 1.100; const L = 1 - far * .75; hiss({ ...o, t, d: .09, g: .8 * L, f: 6000 * L + 300, to: 900 }); hiss({ ...o, t, d: 1.300, g: .95, f: 2400 * L + 160, to: 70, wet: .9 }); tone({ ...o, t, f: 125, to: 26, d: .9, g: .9, type: 'sine' }); hiss({ ...o, t: t + .12, d: 2.200, g: .3, f: 420, to: 60, wet: .8 }); for (let i = 0; i < 5; i++) hiss({ ...o, t: t + .15 + Math.random() * .8, d: .06, g: .16 * L, f: 2600, to: 700 }); }],
    roar: [.8, () => { for (const [f, w] of [[92, .3], [61, .34], [138, .13]]) { tone({ f: f * .7, to: f * 1.25, d: .5, g: w * .7, type: 'sawtooth', lp: 900, a: .12, wet: .6 }); tone({ t: N() + .38, f: f * 1.25, to: f * .45, d: 1.5, g: w, type: 'sawtooth', lp: 700, a: .06, wet: .8 }); } hiss({ d: 1.7, g: .4, f: 500, to: 1500, type: 'bandpass', q: 1.5, a: .3, wet: .7 }); }],
    hurt: [.12, o => { hiss({ d: .35, g: .7, f: 1500, to: 120 }); tone({ f: 260, to: 60, d: .3, g: .4, type: 'sawtooth', lp: 900 }); }],
    flare: [.1, () => { for (let i = 0; i < 5; i++) { hiss({ t: N() + i * .09, d: .4, g: .22, f: 3800, to: 900, type: 'bandpass', pan: i % 2 ? .5 : -.5, wet: .3 }); tone({ t: N() + i * .09, f: 240, to: 90, d: .09, g: .2, type: 'sine' }); } }],
    roll: [.1, () => hiss({ d: .8, g: .5, f: 320, to: 1500, type: 'bandpass', q: 1.200, a: .25 })],
    boost: [.3, () => { hiss({ d: 1.200, g: .7, f: 160, to: 900, a: .06 }); hiss({ d: .9, g: .4, f: 500, to: 2600, type: 'bandpass', q: .8, a: .08 }); tone({ f: 48, to: 80, d: .8, g: .5, type: 'sine' }); }],
    beam: [.3, () => { tone({ f: 70, to: 420, d: 3.200, g: .3, type: 'sawtooth', lp: 1500, a: .08, wet: .5 }); tone({ f: 640, to: 900, d: 3.200, g: .09, type: 'sine', a: .1 }); hiss({ d: 3.200, g: .3, f: 2400, to: 3600, type: 'bandpass', a: .1 }); }],
    clank: [.1, () => { tone({ f: 210, to: 90, d: .22, g: .3, type: 'triangle', wet: .6 }); hiss({ d: .5, g: .22, f: 2600, to: 500, type: 'bandpass', wet: .4 }); tone({ f: 1320, d: .25, g: .035, type: 'sine', wet: .7 }); }],
    weld: [.1, o => { for (let i = 0; i < 4; i++) hiss({ ...o, t: N() + i * .07, d: .05, g: .09, f: 5200, type: 'highpass', wet: .3 }); }],
    tick: [.05, () => tone({ f: 1250, d: .045, g: .06 })], lock: [.05, () => { tone({ f: 1750, d: .09, g: .09 }); tone({ f: 1750, d: .14, g: .09, t: N() + .11 }); }],
    alarm: [.05, () => { tone({ f: 920, d: .08, g: .13, lp: 3000 }); tone({ f: 700, d: .08, g: .13, lp: 3000, t: N() + .09 }); }],
    skim: [.2, o => hiss({ ...o, d: .5, g: .42, f: 900, to: 2600, type: 'bandpass', q: .8, a: .16 })],
    splash: [.2, o => hiss({ ...o, d: 1.200, g: .7, f: 1500, to: 300, a: .03, wet: .3 })],
    drop: [.05, () => [0, 7, 12].forEach((n, i) => tone({ f: 880 * 2 ** (n / 12), d: .16, g: .13, type: 'triangle', t: N() + i * .05, wet: .3 }))],
    rewind: [0, () => { tone({ f: 90, to: 900, d: 2.2, g: .16, type: 'sawtooth', lp: 1500, a: .5, wet: .8 }); hiss({ d: 2.2, g: .22, f: 300, to: 5200, type: 'bandpass', a: 1.2, wet: .6 }); for (let i = 0; i < 12; i++) tone({ f: 1250 - i * 40, d: .04, g: .07, t: N() + 2 * (i / 12) ** 1.6 }); }],
    drum: [.3, () => { for (const [i, t] of [0, .16, .5].entries()) { const g = [.9, .5, .75][i]; tone({ f: 96, to: 52, d: 1.5, g, type: 'sine', t: N() + t, wet: .7 }); tone({ f: 238, to: 180, d: .5, g: g * .22, type: 'triangle', t: N() + t, wet: .8 }); hiss({ d: .05, g: g * .3, f: 1500, to: 300, t: N() + t }); } [0, 7, 12, 16].forEach((n, i) => tone({ f: 294 * 2 ** (n / 12), d: 2.2, g: .07, type: 'sine', t: N() + .5 + i * .05, wet: .9 })); }],
    lantern: [0, () => [0, 4, 7, 11, 14].forEach((n, i) => tone({ f: 587 * 2 ** (n / 12), d: .9, g: .12, type: 'sine', t: N() + i * .07, wet: .8 }))],
    charge: [.3, () => { tone({ f: 180, to: 760, d: 1.1, g: .16, type: 'sawtooth', lp: 1500, a: .3 }); for (let i = 0; i < 3; i++) tone({ f: 988, d: .09, g: .13, type: 'square', lp: 2600, t: N() + i * .16 }); }],
    ray: [.2, () => { tone({ f: 900, to: 70, d: .7, g: .4, type: 'sawtooth', lp: 3000, wet: .5 }); hiss({ d: .6, g: .4, f: 5000, to: 300 }); }],
    wave: [0, () => [0, 7, 12].forEach((n, i) => tone({ f: 147 * 2 ** (n / 12), d: .9, g: .2, type: 'sawtooth', lp: 1300, a: .05, t: N() + i * .16, wet: .7 }))],
    win: [0, () => [0, 4, 7, 12, 16, 19].forEach((n, i) => tone({ f: 294 * 2 ** (n / 12), d: 1.400, g: .16, type: 'sawtooth', lp: 2200, a: .02, t: N() + i * .13, wet: .8 }))],
    // Tiếng hạ gục: chuông lên cao dần theo chuỗi liên hoàn; fly: máy bay địch lướt sát
    kill: [.05, o => { const r = 523 * 2 ** (Math.min(o.n || 1, 9) / 6); tone({ f: r, d: .12, g: .12, type: 'triangle' }); tone({ f: r * 1.5, d: .4, g: .12, type: 'triangle', t: N() + .06, wet: .5 }); }],
    fly: [.35, o => { hiss({ ...o, d: .9, g: .7, f: 2300, to: 260, type: 'bandpass', q: .8, a: .16 }); tone({ ...o, f: 210, to: 90, d: .8, g: .22, type: 'sawtooth', lp: 900, a: .14 }); }],
    thunder: [.5, o => { hiss({ ...o, d: .25, g: .5, f: 1800, to: 300 }); hiss({ ...o, d: 3.4, g: .9, f: 420, to: 45, a: .12, wet: .9 }); tone({ ...o, f: 70, to: 24, d: 2.2, g: .6, type: 'sine', a: .1 }); }],
    pull: [.25, () => { for (let i = 0; i < 2; i++) tone({ f: 420, to: 1150, d: .2, g: .14, type: 'triangle', lp: 3200, a: .02, t: N() + i * .24 }); }],
    // Giọng bộ đàm: chuỗi âm ngắn theo nhịp câu nói, mỗi nhân vật một cao độ, có tiếng rè mở và đóng máy
    zap: [.1, () => { for (let i = 0; i < 7; i++) setTimeout(() => hiss({ d: .09 + Math.random() * .1, g: .5 - i * .05, f: 1800 + Math.random() * 3600, type: 'bandpass', q: 1.2 }), i * 55 + Math.random() * 30); hiss({ d: 1.3, g: .55, f: 240, type: 'lowpass', q: .8 }); }],
    voice: [.4, o => { hiss({ d: .07, g: .1, f: 3200, type: 'bandpass', q: 2 }); let t = N() + .09; const n = Math.min(16, Math.round((o.n || 30) / 4.5)); for (let i = 0; i < n; i++) { const last = i > n - 3, f = o.f * (1 + .22 * Math.sin(i * 1.7 + (o.n || 0)) + (Math.random() - .5) * .16) * (last ? .88 : 1), d = .055 + Math.random() * .045; tone({ t, f, to: f * (Math.random() < .5 ? 1.12 : .9), d, g: .17, type: 'sawtooth', lp: 1500 + o.f * 4 }); tone({ t, f: f * 4, to: f * 4.3, d: d * 1.1, g: .13, type: 'triangle' }); hiss({ t, d, g: .06, f: 1700, type: 'bandpass', q: 2.5 }); t += d + .012 + (Math.random() < .16 ? .09 : 0); } hiss({ t: t + .03, d: .05, g: .08, f: 2600, type: 'bandpass', q: 2 }); }],
    click: [0, () => tone({ f: 740, to: 1100, d: .07, g: .1, type: 'triangle' })]
  };
  function play(k, o = {}) { if (!ac || ac.state != 'running' || !vol.sfx) return; const [gap, fn] = FXS[k], t = ac.currentTime; if (o.v !== undefined && o.v < .02) return; if (t - (last[k] ?? -9) < gap) return; last[k] = t; fn(o); }
  function alarm(near) { if (!ac) return; const t = ac.currentTime; if (t > alarmT) { alarmT = t + lerp(.24, .7, clamp(near, 0, 1)); play('alarm'); } }
  // Nhạc: 0 bình yên (đàn tranh + dàn dây), 1 không chiến (trống trận), 2 trùm
  const hz = n => 440 * 2 ** ((n - 69) / 12), PEN = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24], CH = [[0, 4, 7, 14], [-3, 0, 4, 9], [5, 9, 12, 16], [-5, -1, 2, 7]], CB = [[0, 3, 7, 12], [-4, 0, 3, 8], [-2, 2, 5, 10], [-5, 0, 2, 7]];
  const ML = [[0, 7, 12, 10], [15, 14, 12, 7], [10, 12, 14, 17], [14, 12, 10, 7]], ML2 = [[12, 15, 19, 17], [15, 12, 15, 20], [17, 14, 17, 22], [19, 17, 14, 11]]; let pk = 5;
  // Câu đàn bầu khi yên bình: [ô nhịp trong 8, phách mười sáu, nốt so với chủ âm, dài mấy phách]
  const BAU = [[2, 0, 7, 6], [2, 6, 9, 2], [2, 8, 12, 8], [3, 0, 9, 4], [3, 4, 7, 4], [3, 8, 4, 8], [6, 0, 16, 6], [6, 6, 14, 2], [6, 8, 12, 4], [6, 12, 9, 4], [7, 0, 7, 4], [7, 4, 9, 4], [7, 8, 12, 12]];
  function sched() {
    if (ac.state != 'running' || document.hidden) { next = Math.max(next, ac.currentTime + .1); return; } if (next < ac.currentTime) next = ac.currentTime + .05;
    const bpm = [76, 126, 140, 152][mood], dt = 60 / bpm / 4;
    while (next < ac.currentTime + .22) {
      const s = step % 16, bar = step >> 4, B = { t: next, bus: mus }, sec = bar % 16, brk = sec == 12 || sec == 13, fill = sec % 8 == 7 && s >= 10, root = (mood ? [0, 50, 48, 46][mood] : 50) + [0, -2, -4, 3, 5, 2][key], C = (mood ? CB : CH)[bar % 4];
      if (s == 0) C.forEach((n, i) => { const d = dt * 17; tone({ ...B, f: hz(root + n), d, a: mood ? .15 : .9, g: mood ? .045 : .06, type: 'sawtooth', lp: mood ? 1000 : 700, pan: (i - 1.500) * .4, wet: .6 }); tone({ ...B, f: hz(root + n) * 1.006, d, a: mood ? .15 : 1.200, g: .04, type: 'sawtooth', lp: 620, pan: (1.500 - i) * .4 }); });
      if (!mood && bar > 7) for (const [b, q, n, l] of BAU) if (b == bar % 8 && q == s) bau({ ...B, f: hz(root + 12 + n), d: Math.max(1.1, dt * l * 1.7), g: .11, wet: .9, from: q ? .94 : .87 });
      if (!mood) { if (s == 0) tone({ ...B, f: hz(root - 12 + C[0]), d: dt * 15, a: .2, g: .16, type: 'sine' }); if ([0, 3, 6, 8, 11, 14].includes(s) && Math.random() < (bar % 4 > 1 ? .4 : .72)) { pk = clamp(pk + (Math.random() * 5 | 0) - 2, 0, 10); const f = hz(root + 12 + PEN[pk]); tone({ ...B, f: f * 1.012, to: f, d: 1.300, g: .15, type: 'triangle', wet: .7, pan: Math.random() - .5 }); tone({ ...B, f: f * 2, d: .35, g: .045, type: 'sine', wet: .5 }); } }
      else {
        const T = mood == 3 ? [1, 0, .5, .5, .8, 0, .5, .5, 1, 0, .5, .5, .8, .4, .6, .7] : mood == 2 ? [1, 0, .5, 1, 0, .6, 1, 0, 1, .4, .6, 1, 0, 1, .7, .7] : [1, 0, 0, .6, 0, 0, 1, 0, .8, 0, .5, 0, 1, 0, .5, .5]; if (T[s] && !(brk && s) && !fill) { tone({ ...B, f: 118, to: 46, d: .34, g: .62 * T[s], type: 'sine', wet: .35 }); hiss({ ...B, d: .09, g: .16 * T[s], f: 700, to: 140, wet: .3 }); }
        // Đoạn nghỉ hai ô nhịp rồi dồn trống vào lại, để nhạc trận dài không đều đều
        if (fill) { const k = (s - 10) / 5; tone({ ...B, f: 190 - k * 70, to: 60, d: .2, g: .3 + k * .25, type: 'sine', wet: .4, pan: k - .5 }); hiss({ ...B, d: .06, g: .1 + k * .08, f: 1200, to: 300 }); }
        if (!s && sec % 8 == 0) hiss({ ...B, d: 1.8, g: .16, f: 7500, to: 1800, type: 'highpass', wet: .5 });
        if (brk) { if (s % 4 == 0) bau({ ...B, f: hz(root + 12 + [12, 10, 7, 5, 3, 5, 7, 10][s / 4 + (sec == 13) * 4]), d: 1.1, g: .15, wet: .8, from: s ? .94 : .84 }); }
        else if (s % 8 == 4) hiss({ ...B, d: .2, g: .26, f: 1900, to: 700, type: 'bandpass', wet: .4 }); if (s % 2 == 0) hiss({ ...B, d: .03, g: .055, f: 8000, type: 'highpass' });
        tone({ ...B, f: hz(root - 12 + C[0] + (s % 8 == 6 ? 7 : s % 4 == 3 ? 12 : 0)), d: dt * 1.100, g: .15, type: 'sawtooth', lp: 480 + (s % 4 == 0) * 420 });
        // Nhạc hẻm đá: đàn tranh gảy móc kép chạy vòng, giai điệu chỉ vào ở nửa sau
        if (mood == 3 && !brk && s % 8 != 7) { const q = [0, 2, 3, 2, 5, 3, 2, 0, 1, 2, 3, 5, 6, 5, 3, 2][s], n = C[q % 4] + 12 * (q >> 2), f = hz(root + 12 + n); tone({ ...B, f: f * 1.01, to: f, d: .22, g: s % 4 ? .075 : .12, type: 'triangle', wet: .35, pan: s % 2 ? .35 : -.35 }); }
        if (s % 4 == 0 && bar % 8 > 1 && (mood != 3 || bar % 16 > 7)) { const n = (bar % 16 > 7 ? ML2 : ML)[bar % 4][s / 4]; tone({ ...B, f: hz(root + 12 + n), d: dt * 4.200, a: .03, g: .10, type: 'sawtooth', lp: 1700, wet: .6 }); tone({ ...B, f: hz(root + n) * 1.004, d: dt * 4.200, a: .03, g: .08, type: 'sawtooth', lp: 1200 }); }
      }
      step++; next += dt;
    }
  }
  return { key: k => key = k, peak: () => ac && [ac.state, ac.currentTime], ctx: () => ac, init, engine, play, alarm, vol, apply, mood: m => { if (m != mood) { mood = m; step = 0; } }, wake: () => { if (ac && ac.state != 'running') ac.resume().catch(() => {}); }, hold: b => { if (ac) (b ? ac.suspend() : ac.resume()).catch(() => {}); } };
})();
