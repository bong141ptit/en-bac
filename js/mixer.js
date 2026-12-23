'use strict';
/* Tự phối màu sơn: bốn màu riêng cho từng chiến cơ, lưu ở PROG.mix[số chiến cơ]. Có nút phối ngẫu nhiên theo vòng màu cho hợp mắt. */
const MIX_N = ['Thân', 'Bụng', 'Viền', 'Nhấn'], MIX_G = {};
const mixOf = i => { const m = (PROG.mix || {})[i], b = HEROES[i].shape.c; return b.map((c, k) => Array.isArray(m) && /^#[0-9a-f]{6}$/i.test(m[k]) ? m[k] : c); };
function mixGeo(i) { // chỉ giữ một hình cho mỗi chiến cơ, đổi màu thì bỏ hình cũ
  const c = mixOf(i), k = c.join(); if (MIX_G[i] && MIX_G[i].k == k) return MIX_G[i].g; const old = MIX_G[i]; MIX_G[i] = { k, g: jetGeo({ ...HEROES[i].shape, c }) }; if (old) old.g.dispose(); return MIX_G[i].g;
}
function mixRandom() {
  const h = Math.random(), hex = (a, s, l) => '#' + new THREE.Color().setHSL((a + 1) % 1, s, l).getHexString(), way = [.5, .42, .33, .08][Math.random() * 4 | 0], dark = Math.random() < .35;
  return dark ? [hex(h, .3, .16), hex(h, .35, .07), hex(h + way, .9, .55), hex(h + way, .5, .85)] : [hex(h, rnd(.45, .85), rnd(.42, .62)), hex(h, .55, .2), hex(h + way, .85, .55), Math.random() < .5 ? '#fff6e2' : hex(h + way / 2, .8, .7)];
}
function mixRow() { const c = mixOf(opt.hero); return `<div class="mix">${MIX_N.map((n, k) => `<label>${n}<input type="color" id="mx${k}" value="${c[k]}"></label>`).join('')}<button type="button" id="mx-r">Phối ngẫu nhiên</button></div>`; }
let mixT = 0;
function mixSet(c) { (PROG.mix = PROG.mix || {})[opt.hero] = c; G.dirty = true; clearTimeout(mixT); mixT = setTimeout(mixApply, 90); }
function mixApply() { saveProg(); if (!G.hangar) return; setHero(); const a = HG.ya; hangarPlane(); HG.drop = 0; HG.ya = a; repaintPic(opt.hero); const s = document.querySelector('#pt-tu s'); if (s) s.style.background = paintCss(mixOf(opt.hero)); }
