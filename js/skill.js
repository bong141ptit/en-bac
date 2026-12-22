'use strict';
/* Bay liều: lướt sát sóng, lách vách đá, sượt qua địch. Càng gần càng nạp nhanh Tăng tốc và Chiêu.
   Không chạy khi ngắm cảnh và khi đua, để thành tích đua cũ còn công bằng. */
const RISK = { on: 0, k: 0, sea: 0, lap: 0, wall: 0, hp: 0, cdW: 0, cdP: 0, snd: 0 };
const SEA_Y = 38;
function clearRisk() { Object.assign(RISK, { on: 0, k: 0, sea: 0, lap: 0, wall: 0, cdW: 0, cdP: 0 }); }
function risky(s, n, e) { praise(s, n, e); ev('risk'); if (PROG.tips) PROG.tips.risk = 1; }
function updateRisk(dt) {
  const R = RISK; R.cdW -= dt; R.cdP -= dt; if (G.free || G.over || MI && (MI.race || MI.end)) { R.on = 0; R.k = 0; return; }
  const p = PL.pos, sea = p.y < SEA_Y && p.y > 7.5 && PL.f.y > -.25; let on = 0;
  if (sea) {
    on = 1; if ((R.sea + dt | 0) > (R.sea | 0)) ev('skim'); R.sea += dt; // cứ hai giây lướt liền mạch được khen một lần, lần sau thưởng hơn lần trước
    if (R.sea > 2 * (R.lap + 1) && foes()) { R.lap++; risky(R.lap > 1 ? 'Lướt sóng x' + R.lap : 'Lướt sóng', 40 * Math.min(5, R.lap), .06); }
  } else if (p.y > SEA_Y + 12 || PL.pos.y <= 7.5) { R.sea = 0; R.lap = 0; }
  const w = PL.spd > 140 && islandHit(p, 44);
  if (w) { if (!R.wall) R.hp = PL.hp; R.wall += dt; on = 1; } else { if (R.wall > .3 && R.cdW < 0 && PL.hp >= R.hp - 1 && PL.inv <= 0) { R.cdW = 4; risky('Lách vách đá', 120, .1); SND.play('skim'); } R.wall = 0; }
  if (R.cdP < 0) for (const e of ents) if (alive(e) && !e.dead && !e.par && e.kind != 'drone' && !isBoss(e)) {
    const d = e.pos.distanceTo(p) - (e.r || 10); if (d < 34) e.gz = 1; else if (e.gz && d > 70) { e.gz = 0; R.cdP = 5; risky('Sượt qua địch', 100, .1); SND.play('skim'); break; }
  }
  R.on = on; R.k = lerp(R.k, on, 1 - Math.exp(-7 * dt)); if (!on) return;
  PL.boost = Math.min(1, PL.boost + .32 * dt); PL.sw = Math.min(1, PL.sw + .025 * hero().chg * dt); if ((R.snd -= dt) < 0) { R.snd = .34; SND.play('skim', { v: sea ? .5 : .3 }); }
}
