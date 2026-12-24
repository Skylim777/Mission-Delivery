'use strict';
// ───────────── ウィンドウ・会話・選択肢 ─────────────
const UI = { dlg: null, menus: [], toast: null, drawers: [] };

function box(x, y, w, h) {
  R(x + 2, y, w - 4, h, '#f3e9d2'); R(x, y + 2, w, h - 4, '#f3e9d2'); R(x + 1, y + 1, w - 2, h - 2, '#f3e9d2');
  R(x + 2, y + 2, w - 4, h - 4, '#b5384c'); R(x + 4, y + 3, w - 8, h - 6, '#17152b'); R(x + 3, y + 4, w - 6, h - 8, '#17152b');
}
const NOHEAD = '、。！？」』）ー…っゃゅょッャュョ・〜～)!?,.';
function wrap(str, width) {          // 空白で折り返す。長い語だけ文字単位で割る
  const lines = [];
  for (const para of str.split('\n')) {
    let line = '';
    for (const word of para.split(/(?<=[ 　])/)) {
      if (textW((line + word).trimEnd()) <= width) { line += word; continue; }
      if (line && textW(word.trimEnd()) <= width) { lines.push(line.trimEnd()); line = word; continue; }
      for (const ch of word) {
        if (textW(line + ch) > width && !NOHEAD.includes(ch)) { lines.push(line.trimEnd()); line = ''; }
        line += ch;
      }
    }
    lines.push(line.trimEnd());
  }
  return lines;
}
// 文の切れ目（改行）を優先してページに分ける
function paginate(text, per) {
  const pages = [[]];
  for (const para of text.split('\n')) {
    const ls = wrap(para, 280); let p = pages[pages.length - 1];
    if (p.length && p.length + ls.length > per) pages.push(p = []);
    for (const l of ls) { if (p.length === per) pages.push(p = []); p.push(l); }
  }
  return pages;
}
// 会話。opt: pos(bottom/top/cap) keep(閉じずに残す) auto(自動で進むコマ数)
async function say(name, text, opt = {}) {
  const pos = opt.pos || (Game.mode === 'movie' ? 'cap' : Game.mode === 'battle' ? 'top' : 'bottom');
  const pages = paginate(text, pos === 'top' ? 2 : 3);
  for (let i = 0; i < pages.length; i++) {
    const page = pages[i], total = page.join('').length;
    const d = UI.dlg = { name, page, pos, n: 0, total, t: 0, done: false };
    await until(() => {
      d.t++;
      if (d.n < total) {
        if (In.take('a') || In.take('b')) d.n = total;
        else { d.n += In.held.b ? 4 : 1; if (d.t % 4 === 1 && name) Snd.sfx('blip'); }
        return false;
      }
      return true;
    });
    d.done = true; d.t = 0;
    if (opt.keep && i === pages.length - 1) return;
    await until(() => In.take('a') || In.take('b') || (opt.auto && ++d.t > opt.auto));
  }
  UI.dlg = null;
}
const tell = (text, opt) => say('', text, opt);

// 選択肢。戻り値は番号（キャンセルは -1）
async function menu(items, o = {}) {
  items = items.map(i => typeof i === 'string' ? { t: i } : i);
  const cols = o.cols || 1, cw = o.cw || Math.max(...items.map(i => textW(i.t) + (i.r ? textW(i.r, SM) + 10 : 0))) + 20;
  const rows = Math.ceil(items.length / cols), vis = Math.min(rows, o.rows || rows);
  const w = o.w || cw * cols + 12, h = vis * 18 + 12;
  const m = { items, cols, cw, w, h, vis, top: 0, sel: o.sel || 0, x: o.x ?? W - w - 10, y: o.y ?? 146 - h, t: 0, desc: o.desc };
  UI.menus.push(m);
  const r = await until(() => {
    m.t++; if (UI.menus[UI.menus.length - 1] !== m) return false;
    let s = m.sel; const n = items.length;
    if (In.take('up')) s = s - cols < 0 ? (Math.ceil(n / cols) - 1) * cols + s : s - cols;
    if (In.take('down')) s = s + cols >= n ? s % cols : s + cols;
    if (cols > 1) { if (In.take('left')) s = (s + n - 1) % n; if (In.take('right')) s = (s + 1) % n; }
    s = Math.min(s, n - 1);
    if (s !== m.sel) { m.sel = s; Snd.sfx('cur'); }
    const row = Math.floor(m.sel / cols); m.top = clamp(m.top, row - vis + 1, row);
    if (In.take('a')) { if (items[m.sel].dis) { Snd.sfx('buzz'); return false; } Snd.sfx('ok'); return m.sel + 1; }
    if (o.cancel !== false && In.take('b')) { Snd.sfx('no'); return -1; }
    return false;
  });
  UI.menus.splice(UI.menus.indexOf(m), 1);
  return r > 0 ? r - 1 : -1;
}
// 質問つき選択肢（会話まどを残したまま選ぶ）
async function ask(name, text, items, o = {}) {
  await say(name, text, { keep: true, pos: o.pos });
  const r = await menu(items, { cancel: false, ...o }); UI.dlg = null; return r;
}
function toast(text) { UI.toast = { text, t: 0 }; }

function drawUI() {
  const d = UI.dlg;
  if (d) {
    const top = d.pos === 'top', lh = 18, h = top ? 46 : d.pos === 'cap' ? 14 + 18 * Math.max(2, d.page.length) : 66, y = top ? 5 : H - h - 6;
    if (d.pos === 'cap' && !d.name) { R(0, y, W, H - y, '#0b0a16'); } else box(8, y, 304, h);
    if (d.name) { const w = textW(d.name, SM) + 14; R(16, y - 9, w, 15, '#f3e9d2'); R(17, y - 8, w - 2, 13, '#b5384c'); T(d.name, 23, y - 7.5, '#fff', SM); }
    let n = d.n; const ty = y + (d.pos === 'bottom' ? 7 : d.pos === 'cap' ? 8 : 6);
    d.page.forEach((l, i) => { if (n > 0) T(l.slice(0, n), 20, ty + i * lh, '#fdf8ec'); n -= l.length; });
    if (d.done && !UI.menus.length && Game.t % 40 < 26) { const a = 296, b = y + h - 11; R(a, b, 8, 2, '#ffd65a'); R(a + 1, b + 2, 6, 1, '#ffd65a'); R(a + 2, b + 3, 4, 1, '#ffd65a'); R(a + 3, b + 4, 2, 1, '#ffd65a'); }
  }
  for (const f of UI.drawers) f();
  UI.menus.forEach((m, mi) => {
    box(m.x, m.y, m.w, m.h); const act = mi === UI.menus.length - 1;
    m.items.forEach((it, i) => {
      const c = i % m.cols, r = Math.floor(i / m.cols) - m.top; if (r < 0 || r >= m.vis) return;
      const x = m.x + 8 + c * m.cw, y = m.y + 6 + r * 18;
      if (i === m.sel) { if (act) R(x - 2, y, m.cw - 2, 17, '#b5384c'); const k = act && m.t % 30 < 15 ? 1 : 0; for (let j = 0; j < 4; j++) R(x + k + j, y + 5 + j, 1, 7 - j * 2, '#ffd65a'); }
      T(it.t, x + 9, y, it.dis ? '#77738f' : '#fdf8ec'); if (it.r) T(it.r, x + m.cw - 8, y + 3, '#ffd65a', SM, 2);
    });
    if (m.top > 0) T('▲', m.x + m.w - 14, m.y - 3, '#ffd65a', SM); if (m.top + m.vis < Math.ceil(m.items.length / m.cols)) T('▼', m.x + m.w - 14, m.y + m.h - 9, '#ffd65a', SM);
    const ds = act && m.desc && m.desc(m.sel); if (ds) { box(8, H - 34, 304, 28); T(ds, 18, H - 28, '#fdf8ec'); }
  });
  const o = UI.toast;
  if (o && Game.mode === 'field') {
    const k = Math.min(1, o.t / 12, (170 - o.t) / 12); if (o.t <= 170) { const w = textW(o.text, SM) + 38, x = -w + w * k; R(x, 10, w, 18, '#17152bee'); R(x, 10, w, 1, '#ffd65a'); R(x, 27, w, 1, '#ffd65a'); T('目的', x + 6, 13.5, '#ffd65a', SM); T(o.text, x + 32, 13.5, '#fff', SM); }
  }
}

// ── 名前入力 ──
const KANA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨワヲラリルレロンーッャュガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポァィゥェォ';
async function nameEntry(q, look, def) {
  let v = '', hira = false, cx = 0, cy = 0;
  const cv2 = i => { const c = KANA[i]; return hira && c !== 'ー' ? String.fromCharCode(c.charCodeAt(0) - 0x60) : c; };
  const rows = 8, cmds = ['ひら/カナ', 'けす', 'おまかせ', 'けってい'];
  const draw = () => {
    R(0, 0, W, H, '#2d5e6e'); for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) R(i * 28 - (Game.t / 3 % 56), j * 28, 28, 28, '#2a5766');
    box(8, 6, 304, 48); ctx.drawImage(sprite(look, 'down', Game.t >> 4 & 1 ? 1 : 2), 18, 14, 27, 39); T(q, 54, 11, '#fdf8ec', SM);
    for (let i = 0; i < 5; i++) { R(54 + i * 20, 45, 16, 1, '#ffd65a'); if (v[i]) T(v[i], 54 + i * 20, 27, '#fff'); }
    box(8, 58, 304, 160);
    for (let i = 0; i < 80; i++) { const x = 24 + i % 10 * 28 + (i % 10 > 4 ? 8 : 0), y = 64 + Math.floor(i / 10) * 16; if (cy < 8 && cx === i % 10 && cy === Math.floor(i / 10)) R(x - 3, y, 22, 16, '#b5384c'); if (KANA[i]) T(cv2(i), x, y, '#fdf8ec'); }
    cmds.forEach((c, i) => { if (cy === 8 && cx === i) R(18 + i * 73, 196, 70, 17, '#b5384c'); T(c, 22 + i * 73, 199, '#ffd65a', SM); });
  };
  UI.drawers.push(draw);
  const res = await until(() => {
    const n = cy < 8 ? 10 : 4; let mv = 0;
    if (In.take('left')) { cx = (cx + n - 1) % n; mv = 1; } if (In.take('right')) { cx = (cx + 1) % n; mv = 1; }
    if (In.take('up')) { if (cy === 8) cx = Math.floor(cx * 2.5); cy = (cy + 8) % 9; if (cy === 8) cx = Math.floor(cx / 2.5); mv = 1; }
    if (In.take('down')) { if (cy === 8) cx = Math.floor(cx * 2.5); cy = (cy + 1) % 9; if (cy === 8) cx = Math.floor(cx / 2.5); mv = 1; }
    if (mv) Snd.sfx('cur');
    if (In.take('b')) { v = v.slice(0, -1); Snd.sfx('no'); }
    if (In.take('menu')) { cy = 8; cx = 3; }
    if (In.take('a')) {
      if (cy < 8) { const k = cy * 10 + cx; if (KANA[k] && v.length < 5) { v += cv2(k); Snd.sfx('ok'); } else Snd.sfx('buzz'); if (v.length === 5) { cy = 8; cx = 3; } }
      else if (cx === 0) { hira = !hira; Snd.sfx('ok'); } else if (cx === 1) { v = v.slice(0, -1); Snd.sfx('no'); }
      else if (cx === 2) { v = def; cx = 3; Snd.sfx('ok'); } else if (v) { Snd.sfx('get'); return v; } else { v = def; Snd.sfx('ok'); }
    }
    return false;
  });
  UI.drawers.splice(UI.drawers.indexOf(draw), 1); return res;
}
