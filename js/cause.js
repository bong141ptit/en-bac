'use strict';
/* Vì sao rơi: gom sát thương theo nguồn trong 15 giây cuối rồi nói một câu ngắn kèm cách tránh. Nguồn là tham số thứ hai của hurt(). */
const CAUSE = {
  gun: ['Trúng đạn liên tục', 'Đừng bay thẳng, lượn đổi hướng là đạn trượt.'],
  mis: ['Trúng tên lửa', 'Khi có báo động thì thả Bẫy nhiệt hoặc bấm Lộn.'],
  flak: ['Trúng pháo cao xạ', 'Bay thấp sát sóng hoặc đánh từ bên hông.'],
  drone: ['Quạ con lao trúng', 'Bắn chúng từ xa, hoặc bấm Lộn khi chúng tới gần.'],
  touch: ['Đâm vào địch', 'Lướt qua bên cạnh thay vì bay thẳng vào.'],
  rock: ['Đâm vào đá', 'Kéo cần lên sớm khi thấy đảo lớn dần.'],
  sea: ['Chạm mặt biển', 'Gần mặt nước thì kéo cần lên nhẹ tay.'],
  star: ['Trúng sao băng', 'Nhìn vệt lửa trên trời mà lách ra.']
};
let HITS = [];
function noteHit(by, n) { HITS.push({ by: CAUSE[by] ? by : 'gun', n, t: G.t }); if (HITS.length > 60) HITS.shift(); }
function deathWhy() { // chuỗi rỗng nếu không rõ
  const S = {}; for (const h of HITS) if (G.t - h.t < 15) S[h.by] = (S[h.by] || 0) + h.n; const k = Object.keys(S).sort((a, b) => S[b] - S[a])[0]; return k ? CAUSE[k][0] + '. ' + CAUSE[k][1] : '';
}
