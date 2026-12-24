'use strict';
// ───────────── 地面と建物・小物のドット絵 ─────────────
function ground(p, type, x, y, r) {
  const X = x * 16, Y = y * 16, dots = (c, n, w = 1, h = 1) => { for (let i = 0; i < n; i++) p.r(X + r() * 15, Y + r() * 15, w, h, c); };
  switch (type) {
    case 'pave': p.r(X, Y, 16, 16, '#d9ccb0'); p.r(X, Y + 15, 16, 1, '#c4b595'); p.r(X + (y % 2 ? 0 : 8), Y, 1, 16, '#c4b595'); if (r() < .15) dots('#cabd9e', 3); break;
    case 'pavew': p.r(X, Y, 16, 16, '#dfe6ee'); p.r(X, Y + 15, 16, 1, '#c9d4e0'); p.r(X + (y % 2 ? 0 : 8), Y, 1, 16, '#c9d4e0'); dots('#f6fafd', 3, 2, 1); break;
    case 'plaza': p.r(X, Y, 16, 16, (x + y) % 2 ? '#cdb9a2' : '#c3ad95'); p.r(X, Y, 16, 1, '#b39c84'); p.r(X, Y, 1, 16, '#b39c84'); break;
    case 'road': p.r(X, Y, 16, 16, '#7d8294'); dots('#737889', 4); break;
    case 'roadw': p.r(X, Y, 16, 16, '#9aa5b8'); dots('#b7c2d2', 4, 3, 1); break;
    case 'lineH': ground(p, 'road', x, y, r); if (x % 2) p.r(X, Y + 7, 12, 2, '#f1ecd9'); break;
    case 'lineV': ground(p, 'road', x, y, r); if (y % 2) p.r(X + 7, Y, 2, 12, '#f1ecd9'); break;
    case 'lineHw': ground(p, 'roadw', x, y, r); if (x % 2) p.r(X, Y + 7, 12, 2, '#eef3f9'); break;
    case 'lineVw': ground(p, 'roadw', x, y, r); if (y % 2) p.r(X + 7, Y, 2, 12, '#eef3f9'); break;
    case 'zebV': ground(p, 'road', x, y, r); p.r(X + 1, Y, 6, 16, '#f1ecd9'); p.r(X + 9, Y, 6, 16, '#f1ecd9'); break;
    case 'zebH': ground(p, 'road', x, y, r); p.r(X, Y + 1, 16, 6, '#f1ecd9'); p.r(X, Y + 9, 16, 6, '#f1ecd9'); break;
    case 'park': p.r(X, Y, 16, 16, '#7d8294'); p.r(X, Y, 1, 16, '#f1ecd9'); break;
    case 'grass': p.r(X, Y, 16, 16, '#84bb68'); for (let i = 0; i < 3; i++) { const a = X + r() * 13, b = Y + r() * 12; p.r(a, b, 1, 3, '#69a254'); p.r(a + 2, b + 1, 1, 2, '#69a254'); } if (r() < .1) p.r(X + 5, Y + 7, 2, 2, '#fff2a8'); break;
    case 'autumn': p.r(X, Y, 16, 16, '#b3b766'); for (let i = 0; i < 2; i++) { const a = X + r() * 13, b = Y + r() * 12; p.r(a, b, 1, 3, '#989d4e'); } if (r() < .45) { p.r(X + r() * 13, Y + r() * 13, 3, 2, r() < .5 ? '#e2803a' : '#d9a53a'); } break;
    case 'snow': p.r(X, Y, 16, 16, '#eef3fa'); dots('#d9e4f1', 3, 3, 1); if (r() < .3) dots('#ffffff', 2, 2, 2); break;
    case 'desert': p.r(X, Y, 16, 16, '#e3c08a'); dots('#d2ab72', 4, 2, 1); break;
    case 'ice': p.r(X, Y, 16, 16, '#b9dcf2'); if ((x + y) % 3 === 0) p.ln(X + 3, Y + 12, X + 12, Y + 3, '#e5f5ff', 1); break;
    case 'water': p.r(X, Y, 16, 16, '#5aa7d6'); p.r(X + (x * 5 + y * 3) % 9, Y + 4, 6, 1, '#a5dbf2'); p.r(X + (x * 3 + y * 7) % 10, Y + 11, 5, 1, '#8accea'); break;
    case 'path': p.r(X, Y, 16, 16, '#e2d1a4'); dots('#cfbb88', 4, 2, 1); break;
    case 'wood': p.r(X, Y, 16, 16, '#d6a46c'); p.r(X, Y + 7, 16, 1, '#bd8a54'); p.r(X, Y + 15, 16, 1, '#bd8a54'); p.r(X + (x * 7) % 14, Y, 1, 7, '#bd8a54'); p.r(X + (x * 11 + 5) % 14, Y + 8, 1, 7, '#bd8a54'); break;
    case 'tile': p.r(X, Y, 16, 16, (x + y) % 2 ? '#ece7dc' : '#cfe0df'); p.r(X, Y + 15, 16, 1, '#c2c9c4'); break;
    case 'tileR': p.r(X, Y, 16, 16, (x + y) % 2 ? '#f5e8dd' : '#e6a9a0'); break;
    case 'mall': p.r(X, Y, 16, 16, (x + y) % 2 ? '#eadfcb' : '#dfd0b6'); p.r(X, Y, 16, 1, '#f6eede'); break;
    case 'train': p.r(X, Y, 16, 16, '#a9a293'); dots('#9a9384', 3); if (y === 5) p.r(X, Y, 16, 1, '#bdb6a6'); break;
    case 'mat': p.r(X, Y, 16, 16, '#a8462f'); p.r(X + 1, Y + 1, 14, 14, '#c65d42'); p.r(X + 3, Y + 7, 10, 2, '#f2d68c'); break;
    case 'void': p.r(X, Y, 16, 16, '#17152b'); break;
  }
}

// 斜め見おろしの建物。w,h はドット、d は奥ゆき
function buildingArt(o) {
  const { w, h, c = '#e8c9a0', roof = '#b5563e', d = 14, win = '#8fc7e0', style = 'shop', sign, signC = '#d3303a', lit } = o;
  const fw = w - d, c2 = dk(c, .78), W2 = lit ? '#ffe08a' : win, W3 = lit ? '#fff3c4' : '#cfeaf6';
  return mk(w + 2, h + 26, p => {
    const y0 = 24, g = v => y0 + v, bot = y0 + h;
    p.po([1, g(d), 1 + d, g(0), w, g(0), fw, g(d)], roof); p.po([1 + 4, g(d - 2), 1 + d, g(2), w - 4, g(2), fw - 1, g(d - 2)], dk(roof, 1.14));
    p.po([fw, g(d), w, g(0), w, bot - d, fw, bot], c2);
    p.r(1, g(d), fw, h - d, c); p.r(1, g(d), fw, 3, dk(roof, .8));
    const dx = o.dx ?? Math.round(fw / 2) - 8, rows = Math.max(1, Math.floor((h - d - 46) / 22) + 1);
    if (style === 'brick') { for (let y = g(d) + 6; y < bot - 2; y += 4) for (let x = 1 + (y / 4 % 2 | 0) * 4; x < fw; x += 8) p.r(x, y, 4, 1, dk(c, .87)); }
    // 窓
    for (let j = 0; j < rows; j++) for (let x = 8; x + 12 < fw - 2; x += 20) {
      const y = g(d) + 8 + j * 22 + (sign ? 18 : 0); if (y + 12 > bot - 26) continue;
      const on = !lit || (x * 7 + j * 13) % 5; p.r(x - 1, y - 1, 14, 14, dk(c, .68)); p.r(x, y, 12, 12, on ? W2 : '#4a5672'); if (on) p.r(x + 1, y + 1, 4, 4, W3); p.r(x + 5, y, 1, 12, dk(c, .68)); if (o.snow) p.r(x - 1, y + 11, 14, 2, '#fff');
      if (style === 'apt') { p.r(x - 3, y + 9, 18, 5, '#f4efe2'); p.r(x - 3, y + 9, 18, 1, '#b9b3a2'); for (let k = 0; k < 5; k++) p.r(x - 1 + k * 4, y + 10, 1, 4, '#b9b3a2'); }
    }
    // 1階：ショーウィンドウ・ひさし・入口
    if (style === 'shop' || style === 'brick' || style === 'post') {
      for (const [a, b] of [[6, dx - 4], [dx + 21, fw - 5]]) if (b - a > 10) { p.r(a - 1, bot - 23, b - a + 2, 17, dk(c, .62)); p.r(a, bot - 22, b - a, 15, W2); p.po([a + 3, bot - 7, a + 9, bot - 22, a + 13, bot - 22, a + 7, bot - 7], W3); if (style === 'shop') { p.r(a + 2, bot - 11, 4, 4, '#e2566c'); p.r(a + 8, bot - 13, 4, 6, '#f2c63c'); } }
      if (style === 'shop') for (let x = 2, i = 0; x < fw - 2; x += 6, i++) { p.r(x, bot - 32, Math.min(6, fw - 2 - x), 7, i % 2 ? '#fff6e6' : signC); p.r(x + 1, bot - 25, 4, 1, i % 2 ? '#fff6e6' : signC); }
    }
    p.r(dx - 2, bot - 22, 20, 22, dk(c, .55)); p.r(dx, bot - 20, 16, 20, o.door || '#6a4526'); p.r(dx + 2, bot - 18, 12, 9, W2); p.r(dx + 12, bot - 7, 2, 2, '#ffd65a'); p.r(dx - 2, bot - 2, 20, 2, '#a89c84');
    if (sign) { const tw = textW(sign) + 10, sx = Math.round(1 + fw / 2 - tw / 2); p.r(sx, g(d) + 2, tw, 19, dk(signC, .7)); p.r(sx + 1, g(d) + 3, tw - 2, 17, signC); p.tx(sign, sx + 5, g(d) + 3, '#fff'); }
    if (o.snow) { p.po([1, g(d) + 2, 1 + d, g(0) - 3, w, g(0) - 3, fw, g(d) + 2], '#f6fafe'); p.r(1, g(d), fw, 3, '#d9e4f1'); for (let x = 5; x < fw; x += 11) p.r(x, g(d) + 3, 2, 3 + x % 4, '#d8f0ff'); }
    if (o.xmas) for (let x = 3, i = 0; x < fw - 2; x += 7, i++) p.r(x, bot - 35 + (i % 2), 3, 3, ['#ff5a5a', '#ffe14a', '#6fe08a', '#6fc0ff'][i % 4]);
    p.outline();
  });
}
// 小物：[幅,高さ,描画]
const PROP = {
  tree: [34, 46, p => { p.r(14, 34, 6, 11, '#7a5230'); p.r(18, 34, 2, 11, '#573820'); p.ball(17, 19, 16, 17, '#58a04e', '#3b7a40', '#86c96c'); }],
  maple: [34, 46, p => { p.r(14, 34, 6, 11, '#7a5230'); p.r(18, 34, 2, 11, '#573820'); p.ball(17, 19, 16, 17, '#e2803a', '#b8542a', '#f7b45a'); p.r(8, 24, 3, 2, '#f2c63c'); p.r(22, 14, 3, 2, '#f2c63c'); }],
  pine: [34, 52, p => { p.r(14, 42, 6, 9, '#6a4526'); for (const [y, w] of [[2, 9], [14, 13], [26, 16]]) { p.po([17, y, 17 + w, y + 18, 17 - w, y + 18], '#2f7a52'); p.po([17, y, 17 + w * .5, y + 9, 17 - w * .7, y + 13], '#f4f9fe'); } }],
  bare: [34, 44, p => { p.r(15, 20, 4, 23, '#7a6a64'); p.ln(17, 24, 6, 8, '#7a6a64', 2); p.ln(17, 22, 28, 6, '#7a6a64', 2); p.ln(17, 20, 17, 2, '#7a6a64', 2); p.ln(9, 13, 3, 14, '#7a6a64'); p.ln(25, 11, 31, 13, '#7a6a64'); for (const [x, y, c] of [[6, 8, '#ffe14a'], [28, 6, '#ff7a7a'], [17, 2, '#6fc0ff'], [3, 14, '#6fe08a'], [31, 13, '#ffe14a'], [12, 17, '#ff7a7a'], [22, 15, '#6fe08a']]) p.r(x - 1, y - 1, 3, 3, c); }],
  palm: [40, 58, p => { p.po([18, 16, 22, 16, 24, 57, 18, 57], '#a87a4a'); for (let y = 20; y < 56; y += 5) p.r(18, y, 5, 1, '#7a5230'); for (const [x, y] of [[2, 16], [6, 4], [34, 4], [38, 16], [10, 24], [31, 24]]) p.ln(20, 13, x, y, '#4a9a50', 4).ln(20, 12, x, y - 1, '#7cc565', 1); }],
  xtree: [58, 92, p => { p.r(24, 78, 10, 13, '#6a4526'); for (const [y, w] of [[8, 13], [24, 20], [42, 27]]) { p.po([29, y - 2, 29 + w, y + 36, 29 - w, y + 36], '#2a6e48'); p.po([29, y - 2, 29 + w * .3, y + 36, 29 - w, y + 36], '#38895a'); } const cs = ['#ff5a5a', '#ffe14a', '#6fc0ff', '#ff9ad0']; for (let i = 0; i < 26; i++) { const y = 18 + i * 2.3, ww = (y - 6) * .32; p.el(29 + Math.sin(i * 2.1) * ww, y, 2, 2, cs[i % 4]); } p.po([29, 0, 31, 5, 37, 5, 32, 9, 34, 15, 29, 11, 24, 15, 26, 9, 21, 5, 27, 5], '#ffd65a'); }],
  lamp: [18, 52, p => { p.r(8, 12, 3, 38, '#4a5068'); p.r(5, 48, 9, 3, '#4a5068'); p.r(4, 3, 11, 10, '#ffe9a0'); p.r(3, 1, 13, 3, '#4a5068'); }],
  bench: [36, 20, p => { p.r(2, 2, 32, 4, '#b87a45'); p.r(2, 7, 32, 3, '#a0683a'); p.r(1, 11, 34, 4, '#c98a52'); p.r(4, 15, 3, 4, '#4a5068'); p.r(29, 15, 3, 4, '#4a5068'); }],
  postJP: [18, 32, p => { p.r(3, 6, 12, 24, '#d8323c'); p.r(12, 6, 3, 24, '#a8232e'); p.el(9, 6, 8, 4, '#e8505a'); p.r(5, 11, 8, 2, K); p.r(5, 15, 7, 5, '#fff'); p.r(2, 28, 14, 3, '#a8232e'); }],
  postCA: [20, 30, p => { p.r(2, 5, 16, 22, '#c8262e'); p.po([2, 6, 5, 1, 18, 1, 18, 6], '#e04a50'); p.r(4, 9, 11, 2, K); p.r(4, 14, 11, 6, '#fff'); p.r(3, 27, 3, 2, K); p.r(14, 27, 3, 2, K); }],
  postUS: [20, 30, p => { p.r(2, 8, 16, 18, '#2f5ca3'); p.el(10, 8, 8, 7, '#3f73c4'); p.r(4, 9, 11, 2, K); p.r(4, 14, 11, 5, '#fff'); p.r(3, 26, 3, 3, K); p.r(14, 26, 3, 3, K); }],
  vend: [22, 36, p => { p.r(1, 1, 20, 33, '#3f73c4'); p.r(17, 1, 4, 33, '#2f5ca3'); p.r(3, 4, 13, 15, '#e9f6fb'); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) p.r(4 + i * 4, 6 + j * 7, 3, 5, ['#e2566c', '#f2c63c', '#58a04e'][(i + j) % 3]); p.r(4, 26, 12, 5, K); p.r(13, 21, 2, 3, '#ffd65a'); }],
  carR: [50, 30, p => car(p, '#d8483f')], carB: [50, 30, p => car(p, '#4a86c8')], carY: [50, 30, p => car(p, '#e9b53c')],
  bush: [20, 18, p => p.ball(10, 9, 9, 8, '#6aa95a', '#437f45', '#94cf78')],
  cactus: [22, 34, p => { p.r(8, 3, 7, 30, '#4d9a5c'); p.r(1, 12, 4, 10, '#4d9a5c'); p.r(1, 19, 9, 4, '#4d9a5c'); p.r(17, 8, 4, 10, '#4d9a5c'); p.r(13, 15, 8, 4, '#4d9a5c'); for (let y = 6; y < 30; y += 5) p.r(11, y, 1, 2, '#cfe8b0'); }],
  fence: [18, 16, p => { p.r(0, 4, 18, 2, '#f4efe2'); p.r(0, 9, 18, 2, '#f4efe2'); for (const x of [2, 8, 14]) p.r(x, 1, 3, 14, '#fffdf5'); }],
  sign: [22, 26, p => { p.r(9, 13, 4, 12, '#7a5230'); p.r(1, 1, 20, 13, '#c98a52'); p.r(4, 4, 13, 1, '#6a4526'); p.r(4, 7, 14, 1, '#6a4526'); p.r(4, 10, 9, 1, '#6a4526'); }],
  fountain: [66, 48, p => { p.el(33, 34, 32, 13, '#a9b1c2'); p.el(33, 32, 28, 10, '#5aa7d6'); p.r(29, 14, 8, 20, '#a9b1c2'); p.el(33, 14, 13, 4, '#c6cddb'); for (const s of [-1, 1]) { p.ln(33, 4, 33 + s * 12, 14, '#bfe8fb', 2); p.ln(33 + s * 12, 14, 33 + s * 17, 30, '#bfe8fb', 2); } }],
  tower: [70, 214, p => { p.po([30, 60, 40, 60, 50, 212, 20, 212], '#b9bfcc'); p.po([37, 60, 40, 60, 50, 212, 42, 212], '#8f97a8'); p.r(34, 2, 2, 50, '#8f97a8'); p.r(33, 30, 4, 30, '#b9bfcc'); p.el(35, 60, 21, 9, '#8f97a8'); p.el(35, 57, 21, 8, '#d4dae5'); p.r(15, 57, 40, 3, '#3a5a8a'); p.el(35, 32, 7, 4, '#d4dae5'); p.r(28, 200, 14, 12, '#4a5672'); }],
  bed: [34, 48, p => { p.r(1, 1, 32, 45, '#a0683a'); p.r(3, 5, 28, 38, '#f4efe2'); p.r(6, 7, 22, 9, '#fff'); p.r(3, 18, 28, 25, '#4a86c8'); p.r(3, 18, 28, 4, '#7fb0e2'); p.r(1, 43, 32, 4, '#7a4c28'); }],
  desk: [50, 38, p => { p.r(1, 16, 48, 8, '#c98a52'); p.r(1, 24, 48, 12, '#a0683a'); p.r(30, 26, 16, 8, '#8a5830'); p.r(37, 29, 3, 2, '#ffd65a'); p.r(8, 1, 22, 14, '#3a3f52'); p.r(10, 3, 18, 10, '#8fd4e8'); p.r(12, 5, 9, 1, '#fff'); p.r(12, 8, 12, 1, '#fff'); p.r(16, 15, 6, 3, '#3a3f52'); p.r(34, 14, 9, 5, '#e8e8f0'); }],
  phone: [22, 34, p => { p.r(2, 15, 18, 18, '#a0683a'); p.r(1, 13, 20, 4, '#c98a52'); p.r(5, 6, 12, 8, '#d8483f'); p.r(3, 3, 16, 4, '#e8605a'); p.r(8, 8, 6, 5, '#fff'); }],
  tv: [34, 34, p => { p.r(1, 18, 32, 15, '#a0683a'); p.r(3, 1, 28, 18, '#2c2a3a'); p.r(5, 3, 24, 13, '#6fb4d8'); p.po([7, 14, 14, 5, 19, 14], '#fff'); p.el(23, 7, 2, 2, '#ffe14a'); }],
  plant: [20, 34, p => { p.r(5, 22, 11, 11, '#c86a42'); p.r(4, 21, 13, 3, '#e08a5a'); p.el(6, 12, 5, 8, '#4d9a5c'); p.el(14, 12, 5, 8, '#3b7a40'); p.el(10, 8, 5, 8, '#6cb765'); }],
  shelf: [50, 40, p => { p.r(1, 1, 48, 38, '#8a5830'); for (const y of [3, 15, 27]) { p.r(3, y, 44, 10, '#5a3820'); for (let i = 0; i < 7; i++) p.r(4 + i * 6, y + 2 + (i * y) % 3, 5, 8 - (i * y) % 3, ['#e2566c', '#58b3dd', '#f2c63c', '#6cb765', '#f4efe2', '#a070c0'][(i * 5 + y) % 6]); } }],
  shelfE: [50, 40, p => { p.r(1, 1, 48, 38, '#8a5830'); for (const y of [3, 15, 27]) { p.r(3, y, 44, 10, '#5a3820'); p.r(3, y + 8, 44, 2, '#74492a'); } p.r(5, 11, 40, 18, '#d3303a'); p.r(6, 12, 38, 16, '#fff'); p.tx('SOLD', 9, 11, '#d3303a'); }],
  counter: [82, 26, p => { p.r(1, 1, 80, 9, '#e8d3a8'); p.r(1, 10, 80, 15, '#b87a45'); for (let x = 5; x < 78; x += 13) p.r(x, 13, 9, 9, '#a0683a'); p.r(56, -1, 14, 9, '#5a6078'); p.r(58, 1, 10, 3, '#9adf5a'); }],
  boxes: [38, 40, p => { for (const [x, y, w, h] of [[1, 18, 20, 21], [19, 20, 18, 19], [8, 2, 20, 18]]) { p.r(x, y, w, h, '#cf9c62'); p.r(x + w - 3, y, 3, h, '#a87844'); p.r(x + w * .4, y, 4, h, '#e8cf9c'); p.r(x, y, w, 1, '#8a6236'); } }],
  table: [40, 26, p => { p.el(20, 9, 19, 8, '#e8d3a8'); p.el(20, 8, 19, 7, '#fff6e2'); p.r(18, 16, 5, 9, '#8a5830'); p.r(12, 4, 6, 5, '#d8483f'); p.r(23, 5, 6, 4, '#58b3dd'); }],
  seat: [98, 22, p => { p.r(1, 1, 96, 10, '#3d8a63'); p.r(1, 11, 96, 7, '#58ad80'); for (let x = 17; x < 96; x += 16) p.r(x, 1, 1, 17, '#2f6e4e'); p.r(1, 18, 96, 3, '#5a6078'); }],
  pole: [6, 72, p => { p.r(1, 0, 3, 72, '#c6cddb'); p.r(3, 0, 1, 72, '#8f97a8'); }],
  rug: [82, 50, p => { p.r(1, 1, 80, 48, '#b5384c'); p.r(4, 4, 74, 42, '#e8c9a0'); p.r(7, 7, 68, 36, '#b5384c'); p.el(41, 25, 14, 9, '#e8c9a0'); }],
  kiosk: [58, 48, p => { p.r(3, 14, 52, 33, '#f4efe2'); p.r(5, 18, 48, 15, '#3a3f52'); for (let i = 0; i < 7; i++) p.r(8 + i * 6, 23, 4, 9, ['#e2566c', '#f2c63c', '#58b3dd'][i % 3]); for (let i = 0; i < 8; i++) p.r(1 + i * 7, 4, 7, 12, i % 2 ? '#fff' : '#3d8a63'); p.r(3, 33, 52, 4, '#c98a52'); }],
  gate: [42, 30, p => { for (const x of [1, 29]) { p.r(x, 4, 12, 25, '#c6cddb'); p.r(x + 9, 4, 3, 25, '#8f97a8'); p.r(x + 2, 7, 6, 4, '#58b3dd'); } p.r(13, 14, 7, 5, '#e2566c'); p.r(22, 14, 7, 5, '#e2566c'); }],
};
function car(p, c) { p.r(9, 24, 9, 5, K); p.r(33, 24, 9, 5, K); p.po([2, 14, 11, 12, 16, 2, 36, 2, 43, 12, 49, 14, 49, 25, 1, 25], c); p.po([14, 12, 18, 4, 25, 4, 25, 12], '#bfe3f5'); p.po([27, 4, 34, 4, 39, 12, 27, 12], '#bfe3f5'); p.r(1, 20, 48, 2, dk(c, .75)); p.r(1, 15, 4, 3, '#ffe9a0'); p.r(45, 15, 4, 3, '#ff8a7a'); }
const NOLINE = new Set(['rug']);
const prop = k => cached('pr:' + k, () => { const [w, h, f] = PROP[k]; return mk(w + 2, h + 3, p => { p.g.translate(1, 2); f(p); p.g.setTransform(1, 0, 0, 1, 0, 0); if (!NOLINE.has(k)) p.outline(); }); });
// 東京駅ふうのレンガ駅舎
const stationArt = night => cached('station' + night, () => mk(420, 170, p => {
  const c = '#b8583e', y = 60; p.r(4, y, 412, 108, c); for (let j = y + 4; j < 166; j += 4) for (let i = 4 + (j / 4 % 2 | 0) * 4; i < 414; i += 8) p.r(i, j, 5, 1, '#a34a34');
  for (const j of [y, y + 34, y + 70]) p.r(4, j, 412, 4, '#f4e6cf'); p.po([4, y, 16, 40, 404, 40, 416, y], '#5a6072'); for (let i = 20; i < 400; i += 8) p.r(i, 44, 1, 15, '#4a5062');
  const w = night ? '#ffe08a' : '#a8d8ea';
  for (let i = 16; i < 404; i += 20) for (const j of [y + 10, y + 44]) { p.r(i - 1, j - 1, 12, 20, '#f4e6cf'); p.r(i, j, 10, 18, w); p.r(i + 4, j, 2, 18, '#7a3c2c'); }
  for (const x of [70, 210, 350]) { const b = x === 210 ? 30 : 38; p.r(x - b, 34, b * 2, 134, '#c4644a'); p.r(x - b, 34, b * 2, 4, '#f4e6cf'); p.r(x - b, 70, b * 2, 3, '#f4e6cf');
    if (x === 210) { p.po([x - b - 3, 34, x, 8, x + b + 3, 34], '#5a6072'); p.el(x, 26, 6, 6, '#fff6e2'); } else { p.el(x, 32, 36, 27, '#5a6072'); p.r(x - 40, 32, 80, 28, '#c4644a'); p.r(x - 40, 32, 80, 4, '#f4e6cf'); p.r(x - 2, 0, 4, 8, '#5a6072'); }
    for (const k of [-22, 0, 22]) { p.el(x + k, 52, 6, 7, '#f4e6cf'); p.r(x + k - 6, 52, 12, 16, '#f4e6cf'); p.el(x + k, 53, 4, 5, w); p.r(x + k - 4, 53, 8, 13, w); p.r(x + k - 5, 80, 10, 22, '#f4e6cf'); p.r(x + k - 4, 81, 8, 20, w); }
    p.el(x, 130, 18, 12, '#f4e6cf'); p.r(x - 18, 130, 36, 38, '#f4e6cf'); p.el(x, 131, 15, 10, '#3a2a3a'); p.r(x - 15, 131, 30, 37, '#3a2a3a'); if (night) p.r(x - 11, 134, 22, 34, '#ffcf7a'); }
  p.r(174, 107, 72, 18, '#22427a'); p.tx('東京駅', 210, 107, '#fff', 1); p.outline();
}));
