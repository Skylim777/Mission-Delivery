'use strict';
// ───────────── 差し込みムービー ─────────────
const MV = { draw: null, t: 0 };
// 場面を切りかえる（フェードつき）
async function scene(draw, o = {}) {
  await fade(1, o.out ?? 16, o.color || '#000'); Game.mode = 'movie'; MV.draw = draw; MV.t = 0; if ('music' in o) Snd.play(o.music); await fade(0, 18);
}
const cap = (text, o) => say('', text, { pos: 'cap', ...o });
async function card(big, small, n = 130) {
  await scene(t => { R(0, 0, W, H, '#0b0a16'); const k = Math.min(1, t / 30); R(W / 2 - 110 * k, 90, 220 * k, 1, '#b5384c'); R(W / 2 - 110 * k, 136, 220 * k, 1, '#b5384c'); if (t > 14) { T(big, W / 2, 99, '#fdf8ec', 16, 1); T(small, W / 2, 119, '#ffd65a', SM, 1); } });
  let c = 0; await until(() => ++c > n || (c > 20 && In.take('a')));
}
// 部品
const sky = (a, b, n = 10, h = 168) => { const A = [1, 3, 5].map(i => parseInt(a.slice(i, i + 2), 16)), C = [1, 3, 5].map(i => parseInt(b.slice(i, i + 2), 16)); for (let i = 0; i < n; i++) R(0, i * h / n, W, h / n + 1, `rgb(${A.map((v, j) => Math.round(v + (C[j] - v) * i / (n - 1)))})`); };
const stars = (n = 40) => { for (let i = 0; i < n; i++) if ((Game.t + i * 31) % 160 > 12) R(i * 83 % W, i * 47 % 80, 1, 1, '#fff'); };
function skyline(kind, x0 = 0, w = W, base = 168, night = 1, seed = 5) {
  const r = seeded(seed), c = night ? ['#2a2f5e', '#353b70', '#232852'] : ['#a8b4c8', '#98a6be', '#b8c2d2'];
  for (let x = x0; x < x0 + w;) { const bw = 14 + Math.floor(r() * 18), bh = 24 + Math.floor(r() * 48), ww = Math.min(bw, x0 + w - x); R(x, base - bh, ww, bh, c[Math.floor(r() * 3)]); for (let j = base - bh + 5; j < base - 4; j += 7) for (let i = 3; i + 3 < ww; i += 6) if (r() < .55) R(x + i, j, 2, 3, night ? '#ffd98a' : '#dfe9f2'); x += bw; }
  const X = x0 + w * .72;
  const poly = (p, c) => { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.fill(); };
  if (kind === 'tokyo') { poly([X - 15, base, X - 3, base - 78, X + 3, base - 78, X + 15, base], '#e2563c'); poly([X - 8, base, X, base - 30, X + 8, base], night ? '#2a2f5e' : '#b8c2d2'); R(X - 7, base - 48, 14, 5, '#fff'); R(X - 1, base - 100, 2, 24, '#fff'); }
  if (kind === 'toronto') { poly([X - 6, base, X - 2, base - 96, X + 2, base - 96, X + 6, base], '#c4ccda'); ctx.fillStyle = '#dfe5ee'; ctx.beginPath(); ctx.ellipse(X, base - 82, 11, 5, 0, 0, 7); ctx.fill(); R(X - 9, base - 82, 18, 2, '#e2404a'); R(X - 1, base - 122, 2, 28, '#c4ccda'); ctx.fillStyle = '#dfe5ee'; ctx.beginPath(); ctx.ellipse(X - w * .3, base, 26, 16, 0, Math.PI, 0); ctx.fill(); }
  if (kind === 'usa') { R(X - 24, base - 34, 48, 34, '#e8c86a'); R(X - 28, base - 38, 56, 6, '#d3303a'); T('MALL', X, base - 30, '#a8462f', 16, 1); }
}
const B2 = (look, mood, x, y, flip) => { const i = bust(look, mood), b = Math.round(Math.sin(MV.t / 22 + x) * 1); if (flip) { ctx.save(); ctx.translate(x + i.width, y + b); ctx.scale(-1, 1); ctx.drawImage(i, 0, 0); ctx.restore(); } else ctx.drawImage(i, x, y + b); };
const big = (img, x, y, k) => ctx.drawImage(img, Math.round(x - img.width * k / 2), Math.round(y - img.height * k), img.width * k, img.height * k);
const rays = (x, y, a, b) => { R(0, 0, W, H, a); ctx.fillStyle = b; for (let i = 0; i < 12; i++) { const q = i * Math.PI / 6 + MV.t / 120; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(q) * 400, y + Math.sin(q) * 400); ctx.lineTo(x + Math.cos(q + .26) * 400, y + Math.sin(q + .26) * 400); ctx.fill(); } };
// 太平洋を真ん中にした世界地図
const PT_TYO = [74, 92], PT_TOR = [262, 78], PT_USA = [232, 100];
const worldMap = () => cached('world', () => mk(W, H, p => {
  p.r(0, 0, W, H, '#3f7fb5'); for (let i = 0; i < 90; i++) p.r(i * 71 % W, i * 43 % H, 6, 1, '#4f90c4');
  const land = (a, c = '#8cbf6a') => { p.po(a.map((v, i) => i % 2 ? v + 2 : v), '#2f6496'); p.po(a, c); };
  land([0, 20, 40, 14, 74, 24, 96, 20, 112, 34, 92, 44, 78, 56, 58, 60, 52, 78, 44, 88, 34, 96, 40, 112, 24, 122, 14, 108, 0, 112]); land([80, 62, 90, 60, 92, 68, 84, 72, 78, 70]); land([80, 74, 84, 78, 78, 90, 70, 98, 58, 102, 56, 98, 70, 90, 76, 82]); land([52, 102, 58, 104, 56, 112, 50, 110]);
  land([150, 38, 168, 26, 200, 24, 236, 16, 272, 24, 300, 44, 292, 62, 276, 68, 270, 84, 262, 100, 256, 118, 246, 112, 232, 116, 224, 128, 236, 138, 228, 142, 212, 126, 202, 106, 194, 84, 184, 62, 166, 48]); p.po([194, 72, 230, 70, 246, 76, 270, 72, 272, 84, 262, 100, 256, 118, 246, 112, 232, 116, 224, 126, 214, 124, 202, 106, 195, 84], '#d9c56a');
  land([236, 144, 262, 142, 284, 164, 276, 190, 258, 216, 246, 190]); land([62, 160, 90, 150, 112, 166, 104, 184, 76, 182], '#d9b46a'); p.po([240, 40, 252, 34, 256, 48, 246, 54], '#3f7fb5'); p.el(256, 80, 5, 2, '#3f7fb5');
}));
function pin([x, y], name, on = 1) { const b = Math.abs(Math.sin(Game.t / 14)) * 3; R(x - 1, y - 8 - b, 2, 8 + b, K); R(x - 4, y - 14 - b, 8, 8, K); R(x - 3, y - 13 - b, 6, 6, on ? '#ff5a5a' : '#fff'); const w = textW(name, SM); R(x - w / 2 - 3, y + 3, w + 6, 13, '#17152bdd'); T(name, x, y + 4, '#fff', SM, 1); }
function route(a, b, k, h, c = '#fff') { const q = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * h]; for (let i = 0; i < 40 * k; i += 2) { const [x, y] = q(i / 40); R(x - 1, y - 1, 3, 2, c); } return q(k); }
function plane(x, y, flip) { ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); for (const [a, b, w, h, c] of [[-20, -5, 40, 11, K], [-19, -4, 38, 9, '#f6fafe'], [-19, 1, 38, 2, '#d3303a'], [16, -2, 5, 5, '#f6fafe'], [-21, -13, 7, 10, K], [-20, -12, 5, 9, '#d3303a'], [-6, 2, 14, 7, K], [-5, 3, 12, 4, '#c4ccda']]) R(a, b, w, h, c); for (let i = 0; i < 5; i++) R(-10 + i * 5, -2, 2, 2, '#4a86a8'); ctx.restore(); }
const clouds = (sp, c = '#ffffffcc', n = 8) => { for (let i = 0; i < n; i++) { const x = ((i * 67 - MV.t * sp * (1 + i % 3 * .3)) % 420 + 420) % 420 - 60, y = 18 + i * 53 % 130; R(x, y + 5, 44, 7, c); R(x + 8, y, 24, 7, c); R(x + 14, y - 4, 11, 5, c); } };
const calendar = (x, y, m, d, col = '#d3303a') => { R(x - 1, y - 1, 58, 62, K); R(x, y, 56, 60, '#fff'); R(x, y, 56, 19, col); T(m, x + 28, y + 1, '#fff', 16, 1); T(d, x + 28, y + 21, K, 32, 1); };
// 電話の2分割画面
function phoneSplit(l, r) {
  return t => {
    ctx.save(); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(172, 0); ctx.lineTo(148, H); ctx.lineTo(0, H); ctx.clip(); R(0, 0, W, H, l.sky || '#26305e'); if (l.night !== 0) stars(); skyline(l.city, 0, 160, 168, l.night ?? 1, 5); if (l.snow) drawSnow(20); B2(l.look, l.mood, 36, 76); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.moveTo(172, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(148, H); ctx.clip(); R(0, 0, W, H, r.sky || '#a8d0e4'); if (r.night) stars(); skyline(r.city, 160, 160, 168, r.night ?? 0, 9); if (r.snow) drawSnow(30); B2(r.look, r.mood, 208, 76, 1); ctx.restore();
    ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.moveTo(172, 0); ctx.lineTo(148, H); ctx.stroke(); for (let i = 0; i < 3; i++) if (t / 14 % 4 > i) { ctx.lineWidth = 2; ctx.strokeStyle = '#ffd65a'; ctx.beginPath(); ctx.arc(130, 60, 6 + i * 6, -.7, .7); ctx.stroke(); ctx.beginPath(); ctx.arc(192, 60, 6 + i * 6, Math.PI - .7, Math.PI + .7); ctx.stroke(); }
    T(l.tag, 8, 6, '#fff', SM, 0, K); T(r.tag, W - 8, 6, '#fff', SM, 2, K);
  };
}
// 追跡画面
function trackScreen(rows, head, hc = '#d3303a') {
  return t => {
    R(0, 0, W, H, '#1a1c34'); R(24, 8, 272, 154, '#3a3f52'); R(30, 14, 260, 142, '#f4f7fa'); R(30, 14, 260, 18, '#22427a'); T('EXPRESS 荷物追跡サービス', 38, 17.5, '#fff', SM); T('追跡番号  XP-1224-TYO', 38, 36, '#4a5672', SM); R(38, 50, 244, 1, '#b9c4d2');
    rows.forEach((r, i) => { if (t < 20 + i * 22) return; const y = 54 + i * 15, last = i === rows.length - 1; R(40, y + 4, 5, 5, last ? hc : '#8a97aa'); if (!last) R(42, y + 9, 1, 10, '#8a97aa'); T(r[0], 52, y, '#6a7690', SM); T(r[1], 98, y, last ? hc : '#2a3248', SM); });
    if (t > 30 + rows.length * 22) { R(38, 130, 244, 20, hc); T(head, 160, 132, '#fff', 16, 1); } R(8, 162, 304, 8, '#5a6078');
  };
}
const TRK = [['12/15', 'トロント 引受'], ['12/16', 'トロント 国際交換局から発送'], ['12/20', '悪天候のため 出発が おくれています']];
const houseIn = (night, more) => t => { R(0, 0, W, 130, '#c8cfae'); for (let x = 0; x < W; x += 24) R(x, 0, 12, 130, '#c0c8a4'); R(0, 130, W, 94, '#c98f58'); for (let y = 136; y < H; y += 12) R(0, y, W, 1, '#b07a46'); R(28, 22, 96, 70, '#8a5830'); R(33, 27, 86, 60, night ? '#202a58' : '#a8dcf2'); if (night) for (let i = 0; i < 12; i++) R(36 + i * 23 % 80, 30 + i * 13 % 40, 1, 1, '#fff'); R(74, 27, 3, 60, '#8a5830'); more(t); };
// 二人の写真（エンディング）
const photo = () => cached('photo', () => mk(172, 128, p => {
  p.r(0, 0, 172, 128, '#fffdf6'); p.r(8, 8, 156, 98, '#1f2a5a'); for (let i = 0; i < 40; i++) p.r(8 + i * 59 % 153, 8 + (i * i * 7 + i * 13) % 61, 2, 2, ['#ffd98a', '#ff9a9a', '#9ad0ff', '#fff'][i % 4]);
  p.po([86, 2, 128, 106, 44, 106], '#23603f'); p.po([86, 2, 100, 106, 44, 106], '#2f7a52'); for (let i = 0; i < 22; i++) p.el(86 + Math.sin(i * 2.4) * (i * 1.7), 14 + i * 4, 2, 2, ['#ff5a5a', '#ffe14a', '#6fc0ff', '#ff9ad0'][i % 4]);
  p.g.save(); p.g.beginPath(); p.g.rect(8, 8, 156, 98); p.g.clip(); p.im(bust('kentaW', 'love'), 18, 26); p.im(flipX(bust('misaki', 'love')), 78, 28); p.im(giftBox(1), 70, 74); p.g.restore();
  for (const [x, y] of [[84, 22], [76, 32], [98, 30]]) { p.el(x - 2, y, 3, 3, '#ff6a8a'); p.el(x + 2, y, 3, 3, '#ff6a8a'); p.po([x - 5, y + 1, x + 5, y + 1, x, y + 7], '#ff6a8a'); }
  p.tx('Merry Christmas!', 86, 107, '#b5384c', 1);
}));
