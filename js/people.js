'use strict';
// ───────────── 人物：歩行ドット絵(16x24)と、ムービー用の上半身絵 ─────────────
const SKIN = { a: ['#f6c9a0', '#dc9f78'], b: ['#eeb58a', '#cf8c63'], c: ['#a86a48', '#834c33'], d: ['#fbd9ba', '#e6b08e'] };
const LOOK = {
  haru:   { skin: 'a', hair: '#3a2a2a', hs: 'spiky', top: '#d8483f', top2: '#f3e6c8', pants: '#3f5a94', shoes: '#f0f0ec' },
  haruW:  { skin: 'a', hair: '#3a2a2a', hs: 'spiky', top: '#d8483f', top2: '#f3e6c8', pants: '#3f5a94', shoes: '#f0f0ec', scarf: '#f2c14a' },
  kenta:  { skin: 'b', hair: '#23202e', hs: 'short', top: '#3d8a63', top2: '#3d8a63', pants: '#6a5442', shoes: '#33291f', glasses: 1 },
  kentaW: { skin: 'b', hair: '#23202e', hs: 'short', top: '#3b5c8f', top2: '#3b5c8f', pants: '#4b4356', shoes: '#33291f', glasses: 1, scarf: '#c23b46' },
  misaki: { skin: 'd', hair: '#6b3d2c', hs: 'long', top: '#f4ede4', top2: '#f4ede4', pants: '#b34a68', shoes: '#6b3d2c', skirt: 1, scarf: '#e0788f' },
  liam:   { skin: 'd', hair: '#c9803a', hs: 'beanie', cap: '#c8323a', top: '#7a4a9c', top2: '#c8323a', pants: '#49546b', shoes: '#6a4526', beard: 1 },
  jake:   { skin: 'c', hair: '#201a20', hs: 'cap', cap: '#2f6ac0', top: '#f0a53a', top2: '#ffffff', pants: '#56657a', shoes: '#e8e8e8' },
  clerkF: { skin: 'a', hair: '#54342a', hs: 'bun', top: '#ef8f9e', top2: '#ffffff', pants: '#5c4668', shoes: '#33291f' },
  clerkM: { skin: 'b', hair: '#33303c', hs: 'short', top: '#3d9a9c', top2: '#ffffff', pants: '#3a3f52', shoes: '#26232c' },
  post:   { skin: 'a', hair: '#26242e', hs: 'cap', cap: '#22427a', top: '#2f5ca3', top2: '#e9b53c', pants: '#22335a', shoes: '#1d1b22', glasses: 1 },
  postCA: { skin: 'c', hair: '#26242e', hs: 'cap', cap: '#a8262e', top: '#c8323a', top2: '#ffffff', pants: '#3a3f52', shoes: '#1d1b22' },
  old:    { skin: 'b', hair: '#e8e6e2', hs: 'bald', top: '#8a7a55', top2: '#8a7a55', pants: '#5a5348', shoes: '#33291f', beard: 1 },
  granny: { skin: 'a', hair: '#cfcad6', hs: 'bun', top: '#8c6aa6', top2: '#8c6aa6', pants: '#6a5a72', shoes: '#33291f', skirt: 1, glasses: 1 },
  girl:   { skin: 'a', hair: '#e0a13c', hs: 'pony', top: '#58b3dd', top2: '#ffffff', pants: '#e2566c', shoes: '#ffffff', skirt: 1, kid: 1 },
  boy:    { skin: 'c', hair: '#2a2028', hs: 'short', top: '#f2c63c', top2: '#3d8a63', pants: '#3f5a94', shoes: '#e2566c', kid: 1 },
  salary: { skin: 'a', hair: '#2a2630', hs: 'short', top: '#4c5266', top2: '#e8e8f0', pants: '#3c4154', shoes: '#1d1b22', tie: '#c23b46' },
  lady:   { skin: 'c', hair: '#1f1a22', hs: 'long', top: '#e9b53c', top2: '#e9b53c', pants: '#a8462f', shoes: '#33291f', skirt: 1 },
  punk:   { skin: 'd', hair: '#e2569c', hs: 'spiky', top: '#2c2836', top2: '#9adf5a', pants: '#2c2836', shoes: '#9adf5a' },
  santa:  { skin: 'd', hair: '#ffffff', hs: 'beanie', cap: '#d3303a', top: '#d3303a', top2: '#ffffff', pants: '#b8242e', shoes: '#26232c', beard: 1 },
  nurse:  { skin: 'b', hair: '#33303c', hs: 'short', top: '#d8d4cc', top2: '#d8d4cc', pants: '#8a8f9f', shoes: '#ffffff' },
};
const dk = (hex, k = .72) => '#' + [1, 3, 5].map(i => Math.round(clamp(parseInt(hex.slice(i, i + 2), 16) * k, 0, 255)).toString(16).padStart(2, '0')).join('');

function drawPerson(L, dir, f) {     // f: 0=立ち 1,2=歩き
  return mk(18, 26, p => {
    const [sk, sk2] = SKIN[L.skin], hd = dk(L.hair), y0 = (L.kid ? 4 : 1) + (f ? 0 : 0), X = 1;
    const r = (x, y, w, h, c) => p.r(X + x, y0 + y, w, h, c);
    const legTop = L.kid ? 16 : 19, end = 24 - y0, bodyH = legTop - 12;
    // 足
    const leg = (x, lift, w = 4) => {
      r(x, legTop, w, end - legTop - lift, L.skirt ? sk2 : L.pants);
      r(x, end - 2 - lift, w, 2, L.shoes);
    };
    if (dir === 'down' || dir === 'up') { leg(4, f === 1 ? 2 : 0); leg(8, f === 2 ? 2 : 0); }
    else if (!f) leg(5, 0, 5);
    else if (f === 1) { leg(3, 1, 4); leg(8, 0, 4); }
    else leg(6, 0, 4);
    if (L.skirt) { r(3, legTop - 2, 10, 3, L.pants); r(2, legTop, 12, 1, dk(L.pants)); }
    // 体
    if (dir === 'down' || dir === 'up') {
      r(3, 12, 10, bodyH, L.top); r(3, legTop - 2, 10, 1, L.skirt ? L.pants : L.top2); r(11, 13, 2, bodyH - 2, dk(L.top, .82));
      const a1 = f === 1 ? -1 : 0, a2 = f === 2 ? -1 : 0;
      r(1, 13 + a1, 2, 4, dk(L.top, .86)); r(1, 17 + a1, 2, 2, sk);
      r(13, 13 + a2, 2, 4, dk(L.top, .86)); r(13, 17 + a2, 2, 2, sk);
      if (dir === 'down' && L.tie) { r(6, 12, 4, 3, L.top2); r(7, 13, 2, 4, L.tie); }
    } else {
      r(4, 12, 8, bodyH, L.top); r(4, legTop - 2, 8, 1, L.skirt ? L.pants : L.top2);
      const s = f === 1 ? -2 : f === 2 ? 2 : 0;
      r(7 + s / 2, 13, 3, 3, dk(L.top, .84)); r(7 + s, 15, 3, 2, dk(L.top, .84)); r(7 + s, 17, 3, 2, sk);
    }
    if (L.scarf) { r(3, 11, 10, 2, L.scarf); if (dir !== 'up') r(dir === 'down' ? 9 : 10, 13, 2, 4, dk(L.scarf, .85)); }
    // 頭
    r(2, 2, 12, 9, sk); r(3, 1, 10, 11, sk);
    if (dir === 'down') {
      r(1, 6, 1, 3, sk2); r(14, 6, 1, 3, sk2);
      r(5, 6, 1, 3, '#1c1830'); r(10, 6, 1, 3, '#1c1830'); r(7, 10, 2, 1, sk2);
      r(3, 9, 2, 1, '#f09a86'); r(11, 9, 2, 1, '#f09a86');
      if (L.glasses) { for (const x of [3, 9]) { r(x, 5, 4, 1, '#2d2a3a'); r(x, 9, 4, 1, '#2d2a3a'); r(x, 5, 1, 5, '#2d2a3a'); r(x + 3, 5, 1, 5, '#2d2a3a'); } r(7, 6, 2, 1, '#2d2a3a'); }
      if (L.beard) { r(3, 9, 2, 3, L.hair); r(11, 9, 2, 3, L.hair); r(4, 11, 8, 1, L.hair); r(6, 9, 4, 1, L.hair); }
    } else if (dir !== 'up') {        // 左向き
      r(4, 6, 1, 3, '#1c1830'); r(1, 8, 1, 1, sk); r(9, 6, 2, 3, sk2);
      if (L.glasses) { r(2, 5, 5, 1, '#2d2a3a'); r(2, 9, 5, 1, '#2d2a3a'); r(6, 5, 1, 5, '#2d2a3a'); r(7, 6, 3, 1, '#2d2a3a'); }
      if (L.beard) { r(3, 10, 7, 2, L.hair); r(7, 8, 2, 3, L.hair); }
    }
    // 髪
    const h = L.hair, up = dir === 'up', side = dir === 'left';
    const base = () => {
      r(3, 0, 10, 3, h); r(2, 1, 12, 3, h); r(1, 2, 1, 4, h); r(14, 2, 1, 4, h);
      if (up) { r(1, 2, 14, 8, h); r(3, 10, 10, 1, hd); }
      else if (side) { r(8, 2, 7, 4, h); r(11, 2, 4, 8, h); r(12, 10, 2, 1, hd); r(2, 3, 5, 1, h); }
      else { r(2, 4, 3, 1, h); r(11, 4, 3, 1, h); r(6, 4, 3, 1, h); }
      r(4, 1, 5, 1, dk(h, 1.45));
    };
    if (L.hs === 'bald') { if (up) r(1, 6, 14, 3, h); else if (side) r(10, 6, 5, 3, h); else { r(1, 5, 1, 4, h); r(14, 5, 1, 4, h); } r(5, 1, 3, 1, '#ffffff'); }
    else if (L.hs === 'cap' || L.hs === 'beanie') {
      base(); const c = L.cap, c2 = dk(c, .78);
      r(3, -1, 10, 1, c); r(2, 0, 12, 2, c); r(1, 1, 14, 3, c); r(4, 0, 4, 1, dk(c, 1.3));
      if (L.hs === 'beanie') { r(1, 3, 14, 2, L.hair === '#ffffff' ? '#ffffff' : c2); r(6, -1, 4, 1, '#ffffff'); }
      else if (dir === 'down') r(3, 4, 10, 1, c2); else if (side) r(-1, 4, 8, 1, c2); else r(5, 3, 6, 1, c2);
    } else {
      base();
      if (L.hs === 'spiky') { r(3, -1, 2, 1, h); r(7, -1, 3, 1, h); r(11, -1, 2, 1, h); r(0, 3, 1, 2, h); r(15, 3, 1, 2, h); }
      if (L.hs === 'long') { if (up) r(1, 9, 14, 6, h); else if (side) { r(10, 3, 5, 12, h); } else { r(1, 4, 2, 11, h); r(13, 4, 2, 11, h); } }
      if (L.hs === 'bun') r(side ? 11 : 6, -1, 4, 2, h);
      if (L.hs === 'pony') { if (side) r(14, 3, 2, 8, h); else if (up) r(7, 8, 3, 7, hd); else { r(0, 3, 1, 6, h); r(15, 3, 1, 6, h); } }
    }
    p.outline();
  });
}
function sprite(look, dir, f) {
  return cached(`sp:${look}:${dir}:${f}`, () => dir === 'right' ? flipX(sprite(look, 'left', f)) : drawPerson(LOOK[look], dir, f));
}

// ── 上半身絵（ムービー用） mood: normal happy sad shock love ──
function bust(look, mood = 'normal') {
  return cached(`bu:${look}:${mood}`, () => mk(76, 92, p => {
    const L = LOOK[look], [sk, sk2] = SKIN[L.skin], h = L.hair, h1 = dk(h, 1.4), t2 = dk(L.top, .8);
    if (L.hs === 'long') { p.el(38, 40, 28, 30, h); p.r(10, 40, 56, 30, h); p.el(38, 68, 28, 8, h); p.r(14, 40, 4, 28, h1); }
    if (L.hs === 'pony') p.el(66, 44, 8, 18, h);
    // 肩と首
    p.po([4, 92, 8, 76, 24, 68, 52, 68, 68, 76, 72, 92], L.top); p.po([56, 92, 54, 70, 68, 76, 72, 92], t2);
    p.r(31, 58, 14, 14, sk2);
    if (L.tie) { p.po([28, 68, 48, 68, 38, 88], L.top2); p.po([35, 70, 41, 70, 43, 88, 38, 92, 33, 88], L.tie); }
    else if (L.top !== L.top2) { p.po([27, 67, 49, 67, 38, 78], L.top2); p.r(8, 86, 60, 3, L.top2); }
    if (L.scarf) { p.el(38, 69, 22, 7, L.scarf); p.r(44, 70, 10, 20, dk(L.scarf, .88)); p.r(20, 70, 34, 1, dk(L.scarf, .75)); }
    // 顔
    p.el(14, 42, 5, 7, sk2); p.el(62, 42, 5, 7, sk2);
    p.el(38, 38, 24, 26, sk2); p.el(37, 37, 23, 25, sk);
    p.el(23, 48, 5, 3, '#f29c86'); p.el(52, 48, 5, 3, '#f29c86');
    const E = '#1c1830';
    for (const x of [28, 47]) {
      if (mood === 'happy' || mood === 'love') { p.ln(x - 4, 42, x, 38, E, 2); p.ln(x, 38, x + 4, 42, E, 2); }
      else if (mood === 'shock') { p.el(x, 40, 5, 6, '#fff'); p.el(x, 40, 2, 3, E); }
      else { p.r(x - 1, 36, 4, 8, E); p.r(x, 37, 1, 2, '#fff'); }
      const s = x < 38 ? 1 : -1;
      if (mood === 'sad') p.ln(x - 4 * s, 33, x + 4 * s, 29, dk(h, .8), 2); else p.r(x - 4, mood === 'shock' ? 27 : 31, 8, 2, dk(h, .8));
    }
    p.r(37, 46, 3, 2, sk2);
    if (L.beard) { p.po([14, 44, 20, 50, 30, 50, 38, 48, 46, 50, 56, 50, 62, 44, 58, 58, 48, 66, 28, 66, 18, 58], h); p.el(38, 55, 8, 4, sk); }
    if (mood === 'happy' || mood === 'love') { p.el(38, 54, 8, 5, '#a83a42'); p.r(29, 48, 18, 5, L.beard ? h : sk); p.r(33, 53, 10, 2, '#fff'); }
    else if (mood === 'shock') p.el(38, 55, 4, 5, '#a83a42');
    else if (mood === 'sad') { p.ln(33, 57, 38, 54, E, 1); p.ln(38, 54, 43, 57, E, 1); }
    else p.r(34, 55, 9, 1, E);
    if (L.glasses) { for (const x of [28, 47]) { p.r(x - 8, 33, 16, 2, '#2d2a3a'); p.r(x - 8, 46, 16, 1, '#2d2a3a'); p.r(x - 8, 33, 2, 14, '#2d2a3a'); p.r(x + 7, 33, 1, 14, '#2d2a3a'); } p.r(35, 37, 5, 2, '#2d2a3a'); }
    // 髪
    if (L.hs === 'cap' || L.hs === 'beanie') {
      const c = L.cap; p.r(13, 24, 4, 18, h); p.r(59, 24, 4, 18, h);
      p.el(38, 20, 26, 17, c); p.r(12, 18, 52, 9, c); p.el(28, 11, 9, 3, dk(c, 1.3));
      if (L.hs === 'beanie') { const b = h === '#ffffff' ? h : dk(c, .78); p.r(10, 21, 56, 8, b); p.el(38, 4, 6, 5, '#fff'); }
      else p.po([10, 26, 38, 23, 66, 26, 62, 32, 38, 29, 14, 32], dk(c, .72));
    } else if (L.hs === 'bald') { p.el(14, 32, 5, 9, h); p.el(62, 32, 5, 9, h); p.el(30, 18, 6, 2, '#fff'); }
    else {
      p.el(38, 19, 26, 14, h); p.r(12, 20, 5, 17, h); p.r(59, 20, 5, 17, h);
      p.po([14, 20, 62, 20, 60, 33, 53, 26, 46, 32, 39, 26, 31, 32, 24, 26, 16, 33], h); p.el(28, 11, 10, 3, h1);
      if (L.hs === 'spiky') p.po([10, 26, 6, 14, 15, 16, 16, 4, 26, 9, 34, 0, 42, 8, 54, 2, 56, 12, 68, 12, 64, 26], h).el(30, 12, 9, 2, h1);
      if (L.hs === 'bun') p.el(38, 4, 9, 5, h);
      if (L.hs === 'long') { p.r(11, 24, 6, 36, h); p.r(59, 24, 6, 36, h); }
    }
    p.outline();
  }));
}
// ── プレゼントの箱 ──
const giftBox = (s = 1) => cached('gift' + s, () => mk(Math.round(34 * s) + 2, Math.round(36 * s) + 2, p => {
  const q = v => v * s + 1;
  p.r(q(2), q(14), 30 * s, 20 * s, '#d8404c'); p.r(q(24), q(14), 8 * s, 20 * s, '#b02e3e'); p.r(q(0), q(9), 34 * s, 7 * s, '#ea5a62');
  p.r(q(14), q(9), 6 * s, 25 * s, '#ffd65a'); p.r(q(0), q(22), 34 * s, 4 * s, '#ffd65a');
  p.el(q(11), q(5), 7 * s, 4.5 * s, '#ffd65a'); p.el(q(23), q(5), 7 * s, 4.5 * s, '#ffd65a'); p.el(q(11), q(5), 3 * s, 2 * s, '#c98f22'); p.el(q(23), q(5), 3 * s, 2 * s, '#c98f22'); p.el(q(17), q(7), 3 * s, 3 * s, '#ffe99a');
  p.outline();
}));
