'use strict';
/* Đổi trời khi bay ngắm cảnh: nút "Đổi trời" (phím T trên máy tính). Lần bay sau mở đúng bầu trời đã chọn, nằm ở opt.sky. */
const SKYSET = [['Nắng sớm', .42, 0], ['Trưa trong', 1, 5], ['Ráng chiều', .02, 0], ['Đêm trăng', .1, 3], ['Mưa dông', .5, 2], ['Biển ngọc', .6, 4], ['Bình minh', .16, 0]];
const skyNow = () => SKYSET[Math.round(num(opt.sky, 0, SKYSET.length - 1, 0))];
const freeSky = () => { const s = skyNow(); setDay(s[1], s[2]); };
function nextSky() {
  if (G.mode != 'play' || !G.free || SKY_T.t > G.t) return; SKY_T.t = G.t + .7; opt.sky = (SKYSET.indexOf(skyNow()) + 1) % SKYSET.length; saveOpt(); G.white = calm ? .15 : .55; freeSky(); say(skyNow()[0], '', 1.8); SND.play('lantern');
}
const SKY_T = { t: 0 };
function bindSky() {
  const b = document.createElement('button'); b.id = 'tSky'; b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 3v2M4.500 6.500l1.500 1.500M2 13h2M20 13h2M18 8l1.500-1.500M7 14a5 5 0 0 1 10 0M3 18h18M7 21h10"/></svg><span>Đổi trời</span>'; b.addEventListener('pointerdown', e => { e.preventDefault(); nextSky(); }); $('touch').append(b);
  addEventListener('keydown', e => { if (e.code == 'KeyT' && !e.repeat && e.target.tagName != 'INPUT') nextSky(); });
}
