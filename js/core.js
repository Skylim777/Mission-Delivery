'use strict';
// ───────────── 土台：画面・入力・時間・ドット絵の道具 ─────────────
const W = 320, H = 224, S = 3;               // 論理解像度と拡大率
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
const FONT = 'DotGothic16, "MS Gothic", monospace';

// ── 乱数 ──
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const irnd = (a, b) => Math.floor(rnd(a, b + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function seeded(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ── 入力 ──
const KEYMAP = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  KeyW: 'up', KeyS: 'down', KeyA: 'left', KeyD: 'right',
  KeyZ: 'a', Enter: 'a', Space: 'a', KeyX: 'b', Escape: 'b', Backspace: 'b',
  ShiftLeft: 'dash', ShiftRight: 'dash', KeyC: 'menu', KeyM: 'menu',
};
const In = {
  held: {}, queue: {}, now: {}, rep: {},
  press(k) { if (!this.held[k]) this.queue[k] = true; this.held[k] = true; },
  release(k) { this.held[k] = false; },
  take(k) { const v = !!this.now[k]; this.now[k] = false; return v; },
  tick() {
    this.now = this.queue; this.queue = {};
    for (const k of ['up', 'down', 'left', 'right']) {   // メニュー用のキーリピート
      this.rep[k] = this.held[k] ? (this.rep[k] || 0) + 1 : 0;
      if (this.rep[k] > 18 && this.rep[k] % 6 === 0) this.now[k] = true;
    }
  },
  clear() { this.held = {}; this.queue = {}; this.now = {}; },
};
addEventListener('keydown', e => {
  const k = KEYMAP[e.code]; if (!k) return;
  e.preventDefault(); if (!e.repeat) In.press(k); Snd.unlock();
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) In.release(k); });
addEventListener('blur', () => In.clear());
cv.addEventListener('pointerdown', () => { cv.focus(); Snd.unlock(); In.press('a'); });
addEventListener('pointerup', e => { if (e.target === cv) In.release('a'); });
addEventListener('pointercancel', () => In.clear());
(function touchPad() {
  const dp = document.getElementById('dpad'), nub = dp.firstElementChild;
  const set = e => {
    const r = dp.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    const on = { left: x < -.14, right: x > .14, up: y < -.14, down: y > .14 };
    for (const k in on) on[k] ? In.press(k) : In.release(k);
    nub.style.transform = `translate(${clamp(x, -.4, .4) * 90}px,${clamp(y, -.4, .4) * 90}px)`;
  };
  const off = () => { for (const k of ['up', 'down', 'left', 'right']) In.release(k); nub.style.transform = ''; };
  dp.addEventListener('pointerdown', e => { dp.setPointerCapture(e.pointerId); Snd.unlock(); set(e); });
  dp.addEventListener('pointermove', e => { if (dp.hasPointerCapture(e.pointerId)) set(e); });
  dp.addEventListener('pointerup', off); dp.addEventListener('pointercancel', off);
  for (const b of document.querySelectorAll('#pad button')) {
    b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); Snd.unlock(); In.press(b.dataset.k); });
    b.addEventListener('pointerup', () => In.release(b.dataset.k));
    b.addEventListener('pointercancel', () => In.release(b.dataset.k));
  }
})();

// ── 時間：イベントは async 関数で書き、コマ数で待つ ──
// clearTasks() すると待っている処理はそのまま捨てられる（ゲームオーバー時など）
let Tasks = [], epoch = 0;
const wait = n => new Promise(r => Tasks.push({ n, r }));
const until = f => new Promise(r => Tasks.push({ f, r }));
function clearTasks() { Tasks = []; epoch++; }
function tickTasks() {
  const e = epoch;
  for (const t of Tasks.slice()) {
    let v;
    if (t.f) { v = t.f(); if (e !== epoch) return; if (v === undefined || v === false || v === null) continue; }
    else if (--t.n > 0) continue;
    Tasks.splice(Tasks.indexOf(t), 1); t.r(v);
  }
}

// ── ドット絵キャンバス ──
class Px {
  constructor(w, h) {
    this.w = w; this.h = h;
    this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h;
    this.g = this.c.getContext('2d', { willReadFrequently: true }); this.g.imageSmoothingEnabled = false;
  }
  col(c) { this.g.fillStyle = c; return this; }
  r(x, y, w, h, c) { this.g.fillStyle = c; this.g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); return this; }
  d(x, y, c) { return this.r(x, y, 1, 1, c); }
  // 楕円
  el(cx, cy, rx, ry, c) {
    this.g.fillStyle = c;
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      const k = 1 - ((y + .5 - cy) / ry) ** 2; if (k <= 0) continue;
      const hw = rx * Math.sqrt(k), a = Math.round(cx - hw), b = Math.round(cx + hw);
      if (b > a) this.g.fillRect(a, y, b - a, 1);
    }
    return this;
  }
  // 陰影つきの玉
  ball(cx, cy, rx, ry, c, dark, light) {
    this.el(cx, cy, rx, ry, dark);
    this.el(cx - rx * .08, cy - ry * .1, rx * .9, ry * .88, c);
    if (light) this.el(cx - rx * .35, cy - ry * .45, rx * .3, ry * .22, light);
    return this;
  }
  // 多角形
  po(pts, c) {
    this.g.fillStyle = c;
    let y0 = 1e9, y1 = -1e9;
    for (let i = 1; i < pts.length; i += 2) { y0 = Math.min(y0, pts[i]); y1 = Math.max(y1, pts[i]); }
    for (let y = Math.floor(y0); y < y1; y++) {
      const xs = [], yy = y + .5;
      for (let i = 0; i < pts.length; i += 2) {
        const j = (i + 2) % pts.length, ax = pts[i], ay = pts[i + 1], bx = pts[j], by = pts[j + 1];
        if ((ay <= yy) !== (by <= yy)) xs.push(ax + (yy - ay) / (by - ay) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) this.g.fillRect(a, y, b - a, 1); }
    }
    return this;
  }
  ln(x0, y0, x1, y1, c, t = 1) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); this.g.fillStyle = c;
    for (let i = 0; i <= n; i++) this.g.fillRect(Math.round(x0 + (x1 - x0) * i / n - (t - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (t - 1) / 2), t, t);
    return this;
  }
  // 絵の外側に1ドットの輪郭線
  outline(c = '#1c1830') {
    const { w, h } = this, im = this.g.getImageData(0, 0, w, h), a = im.data, pts = [];
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && a[(y * w + x) * 4 + 3] > 40;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
      if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) pts.push(x, y);
    this.g.fillStyle = c;
    for (let i = 0; i < pts.length; i += 2) this.g.fillRect(pts[i], pts[i + 1], 1, 1);
    return this;
  }
  im(src, x, y) { this.g.drawImage(src.c || src, Math.round(x), Math.round(y)); return this; }
  // 文字（にじみを消してドットにする）
  tx(str, x, y, c, center) {
    const t = document.createElement('canvas'); t.width = Math.max(1, textW(str) + 2); t.height = 18;
    const g = t.getContext('2d'); g.font = `16px ${FONT}`; g.fillStyle = '#fff'; g.fillText(str, 0, 14);
    const im = g.getImageData(0, 0, t.width, 18), a = im.data;
    if (center) x -= textW(str) / 2;
    this.g.fillStyle = c;
    for (let j = 0; j < 18; j++) for (let i = 0; i < t.width; i++) if (a[(j * t.width + i) * 4 + 3] > 110) this.g.fillRect(Math.round(x) + i, y + j, 1, 1);
    return this;
  }
}
const mk = (w, h, f) => { const p = new Px(w, h); f(p); return p.c; };
const flipX = c => mk(c.width, c.height, p => { p.g.translate(c.width, 0); p.g.scale(-1, 1); p.g.drawImage(c, 0, 0); });
const _cache = {};
const cached = (k, f) => _cache[k] || (_cache[k] = f());

// ── 文字 ──
const textW = (s, size = 16) => { let w = 0; for (const ch of s) w += /[\x20-\x7e\uff61-\uff9f]/.test(ch) ? size / 2 : size; return w; };
const SM = 32 / 3;                            // 小さい文字（2倍ドット）
function T(str, x, y, c = '#fff', size = 16, align = 0, shadow) {
  ctx.font = `${size}px ${FONT}`;
  if (align) x -= textW(str, size) * (align === 1 ? .5 : 1);
  const by = y + size * .875;
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(str, x + 1, by + 1); }
  ctx.fillStyle = c; ctx.fillText(str, x, by);
}
const R = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };

// ── ゲーム全体の状態 ──
const Game = { mode: 'boot', t: 0, busy: 0, fade: 0, fadeC: '#000', shake: 0, flash: 0 };
async function fade(to, frames = 24, color) {
  if (color) Game.fadeC = color;
  const from = Game.fade;
  for (let i = 1; i <= frames; i++) { Game.fade = from + (to - from) * i / frames; await wait(1); }
}
