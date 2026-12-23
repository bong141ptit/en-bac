'use strict';
/* Luật lạ của từng đợt Vô tận, từ đợt 7 trở đi: cùng một đội hình nhưng cách đánh khác hẳn. Mỗi đợt nhiều nhất một luật, không lặp luật vừa gặp. */
const TWISTS = {
  lead: { n: 'Quạ đầu đàn', s: 'Hạ con có dấu vàng, cả bầy sẽ rối loạn', who: ['seu', 'Con đánh dấu vàng là đầu đàn. Mất nó là cả bầy như rắn mất đầu.'] },
  trap: { n: 'Phục kích', s: 'Một nửa đang ở sau lưng', who: ['lam', 'Coi chừng, có cả ở phía sau cậu nữa!'] },
  more: { n: 'Viện binh', s: 'Dọn nhanh trước khi tốp thứ hai tới', who: ['lam', 'Ra đa thấy thêm một tốp nữa đang bay tới. Nhanh tay lên!'] },
  loot: { n: 'Đoàn tiếp vận', s: 'Con nào rơi cũng nhả đồ', who: ['seu', 'Bầy này chở hàng tiếp tế đấy. Bắn rơi rồi nhặt cho đủ nhé.'] }
};
const TW = { k: null, last: null, lead: null };
function pickTwist(w) { // gọi trước khi đội hình ra
  const at = G.loop * 6 + G.wave; TW.lead = null; TW.k = null; if (MI || w.boss || at < 6 || !(w.l && (w.l.jet || w.l.ace || w.l.night)) || Math.random() > .75) return null;
  const L = Object.keys(TWISTS).filter(k => k != TW.last && (k != 'more' || at > 7)); TW.k = TW.last = L[Math.random() * L.length | 0]; return TWISTS[TW.k];
}
function runTwist() { // gọi ngay sau khi đội hình ra
  if (!TW.k) return; const J = ents.filter(e => !e.dead && !e.gold && (e.kind == 'jet' || e.kind == 'ace')); talk(...TWISTS[TW.k].who);
  if (TW.k == 'lead') { const e = J.find(e => e.kind == 'ace') || J[0]; if (!e) return void (TW.k = null); e.lead = true; e.name = 'Quạ đầu đàn'; e.max = e.hp *= 1.9; e.sc += 200; e.m.scale.multiplyScalar(1.18); TW.lead = e; }
  else if (TW.k == 'trap') { const b = T1.copy(PL.f).setY(0).normalize().negate().clone(); J.forEach((e, i) => { if (i % 2) return; e.pos.copy(PL.pos).addScaledVector(b, 1500 + i * 90).addScaledVector(PL.r, (i - J.length / 2) * 130); e.pos.y = clamp(PL.pos.y + rnd(-60, 160), 320, 1900); e.d.copy(b).negate(); e.gun = 4; e.mis = rnd(8, 12); if (e.rib) e.rib.clear(); }); }
  else if (TW.k == 'more') queue.push({ t: 16, f() { if (G.over) return; say('Viện binh tới', 'Tốp thứ hai đã vào tầm', 2.5); SND.play('wave'); formation({ jet: 2 + Math.min(3, G.loop), ace: 1 }, 2100); } });
}
function twistKill(e) {
  if (e.lead) { TW.lead = null; let n = 0; for (const x of ents) if (x !== e && alive(x) && !x.dead && !isBoss(x) && !x.par && !x.gold) { x.gun = Math.max(x.gun, rnd(6, 9)); x.mis = Math.max(x.mis, rnd(8, 12)); x.burst = 0; if (x.st) { x.st = 'brk'; x.t = rnd(5, 8); x.side.set(rnd(-1, 1), rnd(-.1, .5), rnd(-1, 1)).normalize(); } x.hp = Math.min(x.hp, Math.max(1, x.hp - x.max * .35)); n++; } if (n) { say('Bầy quạ rối loạn', 'Chúng ngừng bắn, đánh ngay', 2.6); SND.play('win'); G.slow = Math.max(G.slow, .4); } }
  else if (TW.k == 'loot' && !e.par && !e.gold && !isBoss(e) && (e.kind != 'drone' || Math.random() < .3)) { const h = PL.hp / hero().hp; putDrop(h < .5 && Math.random() < .6 ? 'hp' : ['hp', 'mis', 'pow', 'sp'][Math.random() * 4 | 0], e.pos.clone()); }
}
function drawTwist() { drawAid(); const e = TW.lead; if (!e || !alive(e) || G.over || PL.tgt === e) return; mark(e.pos, '', '#ffd25e'); }
