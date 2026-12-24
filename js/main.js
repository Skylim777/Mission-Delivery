'use strict';
// ───────────── セーブ・メニュー・タイトル・メインループ ─────────────
const KEY = 'delivery-daisakusen-save'; let memSave = null;
function save() { G.x = F.x / 16; G.y = F.y / 16; G.dir = F.dir; memSave = JSON.stringify(G); try { localStorage.setItem(KEY, memSave); } catch (e) { /* 保存できない環境ではメモリのみ */ } }
function readSave() { let s = memSave; try { s = localStorage.getItem(KEY) || memSave; } catch (e) { /* 同上 */ } try { const g = JSON.parse(s); return g && g.v === 1 ? g : null; } catch (e) { return null; } }
function autosave() { save(); }
function checkpoint(name) { G.resume = name; save(); }
// 運だめしの失敗回数はやり直しても残す（次は当たりやすくなる）
function persistFails() { const g = readSave(); if (!g) return; g.fails = G.fails; memSave = JSON.stringify(g); try { localStorage.setItem(KEY, memSave); } catch (e) { /* 同上 */ } }

async function resumeGame(keep) {
  const g = readSave(); if (!g) return toTitle(); const old = G; G = { ...newGame(), ...g };
  if (keep) { for (const k in G.chars) { const a = old.chars[k], b = G.chars[k]; if (a.lv > b.lv || (a.lv === b.lv && a.exp > b.exp)) { b.lv = a.lv; b.exp = a.exp; } } initVitals(G.hero); }
  Game.fade = 1; Game.fadeC = '#000';
  if (G.flags.clear) { G.flags.clear = 0; }
  if (G.resume && CH[G.resume]) return run(CH[G.resume]);
  await run(async () => { loadMap(G.map, 0, 0, G.dir); F.x = G.x * 16; F.y = G.y * 16; camera(); await fade(0, 20); toast(STEPS[G.step].t()); });
}
const OVER = {
  battle: ['力つきた……', 'でも プレゼントは あきらめない！'], late: ['クリスマスに 間に合わなかった……', '運は めぐる。 次は きっと とどく！'],
  counter: ['プレゼントは 25日に とどいた……', 'ていねいに 理由を 伝えてみよう。'], mochi: ['荷物の山に うもれてしまった……', '大ダメージのあとは すぐ 回復だ！'], chien: ['電車は 永遠に おくれた……', '力をためたら 「ぼうぎょ」や 「箱をかばう」！'],
};
function reset() { clearTasks(); Game.busy = 0; Game.wipe = null; UI.dlg = null; UI.menus = []; UI.drawers = []; UI.toast = null; Game.shake = 0; B.on = false; B.floor = 0; In.now = {}; }
function gameOver(kind) {
  reset(); Game.lastOver = kind; Game.busy = 1; const [a, b] = OVER[kind] || OVER.battle; Game.mode = 'movie'; Snd.play('over'); Game.fade = 1; Game.fadeC = '#000';
  MV.t = 0; MV.draw = t => { R(0, 0, W, H, '#0b0a16'); R(110, 100, 100, 6, '#2a2648'); big(sprite(heroLook(), 'down', 0), 134, 104, 2); ctx.globalAlpha = .8; big(giftBox(1), 184, 102, .9); ctx.globalAlpha = 1; drawSnow(14); T('GAME OVER', 160, 18, '#d3303a', 32, 1); T(a, 160, 120, '#fdf8ec', 16, 1); T(b, 160, 142, '#ffd65a', SM, 1); };
  (async () => { await fade(0, 30); const r = await menu(['つづける', 'タイトルへ'], { cancel: false, x: 108, y: 164, w: 104 }); await fade(1); const e = epoch; reset(); Game.mode = 'boot'; if (r) toTitle(); else resumeGame(true); })();
  return new Promise(() => {});      // 呼び出し元のイベントはここで打ち切り
}
async function fieldMenu() {
  Snd.sfx('ok'); const c = me(); const draw = () => { const s = stats(); box(8, 8, 172, 88); ctx.drawImage(sprite(heroLook(), 'down', 0), 16, 14, 27, 39); T(myName(), 50, 14, '#ffd65a'); T(`レベル ${c.lv}`, 50, 32, '#fff', SM); T(`HP ${c.hp}/${s.hp}`, 18, 55, '#fff', SM); T(`きもち ${c.pp}/${s.pp}`, 94, 55, '#fff', SM); T(`力 ${s.off}  守り ${s.def}`, 18, 68, '#fff', SM); T(`${c.money}${HERO[G.hero].unit}`, 170, 32, '#fff', SM, 2); T(`次のレベルまで ${expNeed(c.lv) - c.exp}`, 18, 81, '#b8b4d0', SM); box(8, 100, 304, 34); T('いまの目的', 18, 104, '#ffd65a', SM); T(STEPS[G.step].t(), 18, 117, '#fff', SM); };
  UI.drawers.push(draw); let sel = 0;
  for (;;) {
    const r = await menu(['アイテム', 'とくぎ', { t: Snd.on ? '音：オン' : '音：オフ' }, 'タイトルへ', 'とじる'], { x: 196, y: 1, w: 116, cw: 104, sel }); sel = Math.max(0, r); if (r < 0 || r === 4) break;
    if (r === 0) { if (!c.items.length) { Snd.sfx('buzz'); continue; } const i = await menu(c.items.map(x => ITEMS[x].t), { x: 8, y: 100, w: 304, cols: 2, cw: 146, rows: 4, desc: i => ITEMS[c.items[i]].d }); if (i < 0) continue; const it = ITEMS[c.items[i]]; if (it.dmg) { Snd.sfx('buzz'); await tell('バトル中に つかうものだ。'); continue; } const s = stats(); c.items.splice(i, 1); c.hp = Math.min(s.hp, c.hp + (it.hp || 0)); c.pp = Math.min(s.pp, c.pp + (it.pp || 0)); Snd.sfx('heal'); }
    if (r === 1) { const sk = HERO[G.hero].skills.filter(s => s.lv <= c.lv), i = await menu(sk.map(s => ({ t: s.t, r: `きもち${s.c}`, dis: s.k !== 'heal' || c.pp < s.c })), { x: 8, y: 100, w: 220, cw: 208, desc: i => sk[i].d }); if (i < 0) continue; const s = stats(); c.pp -= sk[i].c; c.hp = Math.min(s.hp, c.hp + Math.round(s.hp * sk[i].m)); Snd.sfx('heal'); }
    if (r === 2) Snd.toggle();
    if (r === 3) { const q = await ask('', 'セーブして タイトルへ もどりますか？', ['もどる', 'やめる']); if (q === 0) { save(); await fade(1); reset(); toTitle(); return new Promise(() => {}); } }
  }
  UI.drawers.splice(UI.drawers.indexOf(draw), 1);
}
function drawTitle() {
  const t = Game.t; sky('#0f1430', '#3a3a78', 12, 190); stars(60); skyline('tokyo', 0, W, 190, 1); R(0, 190, W, 34, '#e4ebf5'); R(0, 190, W, 2, '#fff');
  ctx.drawImage(sprite('haruW', 'right', 1 + (t >> 4 & 1)), 136, 172); ctx.drawImage(giftBox(.55), 156, 176 + (t >> 4 & 1)); drawSnow(60);
  const L = 'デリバリー大作戦', y0 = 26; [...L].forEach((c, i) => { const x = 34 + i * 32, y = y0 + Math.sin(t / 24 + i * .7) * 2, col = i % 2 ? '#fff6e2' : '#ff6a6a'; for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 3], [2, 2], [-2, 2]]) T(c, x + a, y + b, '#5a1a30', 32); T(c, x, y, col, 32); });
  R(26, 72, 268, 17, '#b5384c'); R(20, 75, 6, 17, '#7a2036'); R(294, 75, 6, 17, '#7a2036'); T('～クリスマスまでにプレゼントを入手して届けよう～', 160, 75, '#fff', SM, 1);
  if (Game.titleTip) T('Z / Enter / タップで決定　矢印キーで選択', 160, 207, '#4a5672', SM, 1);
}
async function toTitle() {
  reset(); Game.mode = 'title'; Game.fade = 1; Game.fadeC = '#000'; Game.titleTip = 1; Snd.play('title'); await fade(0, 24);
  for (;;) {
    const has = !!readSave(), r = await menu([{ t: 'つづきから', dis: !has }, 'はじめから', { t: Snd.on ? '音：オン' : '音：オフ' }], { cancel: false, x: 96, y: 100, w: 128, sel: has ? 0 : 1 });
    if (r === 2) { Snd.toggle(); continue; }
    if (r === 0) { await fade(1); resumeGame(); return; }
    await fade(1); G = newGame(); await run(async () => {
      Game.mode = 'boot'; await fade(0, 8);
      for (const [k, q, l] of [['haru', '主人公の 名前は？', 'haru'], ['kenta', '数十年来の 友人の 名前は？', 'kenta'], ['misaki', '友人の彼女の 名前は？', 'misaki'], ['liam', 'カナダの友だちの 名前は？', 'liam'], ['jake', 'アメリカの友だちの 名前は？', 'jake']]) G.names[k] = await nameEntry(q, l, DEFN[k]);
      await fade(1); await CH.prologue();
    }); return;
  }
}
function update() {
  Game.t++; In.tick(); if (Game.mode === 'field' || B.on) G.time++;
  if (Game.mode === 'movie') MV.t++;
  if (B.on && Game.mode === 'battle') tickBattle();
  tickTasks(); if (Game.mode === 'field') tickField();
  if (UI.toast && Game.mode === 'field' && Game.fade < .5 && ++UI.toast.t > 170) UI.toast = null;
  if (Game.shake > 0) Game.shake--; if (Game.flash > 0) Game.flash--;
}
function render() {
  ctx.setTransform(S, 0, 0, S, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 1; ctx.filter = 'none';
  if (Game.shake) ctx.translate(Math.sin(Game.shake * 2.1) * Math.min(4, Game.shake / 3), Math.cos(Game.shake * 1.7) * Math.min(3, Game.shake / 4));
  if (Game.mode === 'field') drawField(); else if (Game.mode === 'battle') drawBattle(); else if (Game.mode === 'movie') { R(0, 0, W, H, '#000'); if (MV.draw) MV.draw(MV.t); } else if (Game.mode === 'title') drawTitle(); else R(0, 0, W, H, '#0b0a16');
  if (Game.flash) R(0, 0, W, H, `rgba(255,255,255,${Game.flash / 12})`);
  if (Game.wipe) { const k = Game.wipe.t / 40; if (Game.wipe.t < 12 && Game.wipe.t % 6 < 3) R(0, 0, W, H, '#ffffff90'); for (let i = 0; i < 14; i++) { const w = W * clamp(k * 1.6 - i * .04, 0, 1); R(i % 2 ? W - w : 0, i * 16, w, 16, i % 2 ? '#b5384c' : '#17152b'); } }
  if (UI.dlg || UI.menus.length || UI.drawers.length || UI.toast) drawUI();
  if (Game.fade > 0) { ctx.globalAlpha = clamp(Game.fade, 0, 1); R(-5, -5, W + 10, H + 10, Game.fadeC); ctx.globalAlpha = 1; }
}
let last = 0, acc = 0;
function frame(now) { acc += Math.min(100, now - last); last = now; let n = 0; while (acc >= 1000 / 60 && n++ < 5) { update(); acc -= 1000 / 60; } if (n) render(); requestAnimationFrame(frame); }
(async () => {
  try { await document.fonts.load('16px DotGothic16', 'あア亜A'); } catch (e) { /* 代わりのフォントで続行 */ }
  UI.hud = 1; await new Promise(r => setTimeout(r, 0)); toTitle(); if (!window.__noloop) requestAnimationFrame(t => { last = t; frame(t); });
})();
