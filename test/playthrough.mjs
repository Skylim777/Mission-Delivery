// 自動プレイヤーがタイトルからエンディングまで遊ぶ通しテスト
// 使い方: node test/playthrough.mjs [--shots 出力先] [--file ページ] [--seed 数字] [--bad]
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import fs from 'node:fs';
import path from 'node:path';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.resolve(arg('file', path.join(root, 'index.html'))), shots = arg('shots'), seed = +arg('seed', 1);
if (shots) fs.mkdirSync(shots, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 960, height: 672 } });
const errors = []; page.on('pageerror', e => errors.push(e.stack)); page.on('console', m => m.type() === 'error' && errors.push(m.text()));
await page.addInitScript(s => {
  window.__noloop = true; let a = s * 7919 + 1;
  Math.random = () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}, seed);
await page.goto(pathToFileURL(file).href);
await page.waitForFunction(() => typeof Game !== 'undefined' && Game.mode === 'title');

await page.evaluate(() => {
  const bot = window.bot = { log: [], overs: [], battles: 0, path: null, stuck: 0, last: '', done: false };
  const tap = k => { In.queue[k] = true; };
  const sel = (m, want) => { if (m.sel === want) tap('a'); else tap('down'); };
  function route(gx, gy) {                       // 幅優先で道を探す
    const m = F.map, w = m.w, h = m.h, s = Math.floor((F.y - 3) / 16) * w + Math.floor(F.x / 16), g = Math.floor((gy - 3) / 16) * w + Math.floor(gx / 16);
    const from = new Int32Array(w * h).fill(-1), q = [s]; from[s] = s; let best = s, bd = 1e9;
    const npc = new Set(m.ents.filter(e => !gone(e) ).map(e => Math.floor((e.y - 3) / 16) * w + Math.floor(e.x / 16)));
    const ex = new Set(m.exits.flatMap(e => { const r = []; for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) r.push((e.y + j) * w + e.x + i); return r; }));
    while (q.length) { const c = q.shift(), x = c % w, y = c / w | 0, d = Math.hypot(x - g % w, y - (g / w | 0)); if (d < bd) { bd = d; best = c; } if (c === g) break;
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const nx = x + dx, ny = y + dy, n = ny * w + nx; if (nx < 0 || ny < 0 || nx >= w || ny >= h || from[n] >= 0) continue; if (n !== g && (m.solid[n] || npc.has(n) || ex.has(n))) continue; if (n === g && m.solid[n]) continue; from[n] = c; q.push(n); } }
    const p = []; for (let c = best; c !== s; c = from[c]) p.unshift(c); return { p, bd };
  }
  bot.step = () => {
    const t = Game.t; for (const k of ['up', 'down', 'left', 'right', 'dash']) In.held[k] = false;
    const m = UI.menus[UI.menus.length - 1];
    if (B.ring && Game.mode === 'battle') { if (B.ring.t === 30 && Math.random() < .5) tap('a'); return; }   // ジャストは半分だけ成功
    if (t % 4) return;
    if (UI.drawers.length && !m) { In.queue.menu = true; if (t % 8 === 0) tap('a'); return; }
    if (m) {
      const txt = m.items.map(i => i.t).join('/');
      if (Game.mode === 'title') return sel(m, 1);
      if (txt.startsWith('こうげき')) {
        const c = me(), low = B.hp < B.st.hp * .4, heal = HERO[G.hero].skills.find(s => s.k === 'heal' && s.lv <= c.lv), atk = HERO[G.hero].skills.find(s => (s.k === 'one' || s.k === 'all') && s.lv <= c.lv);
        const item = c.items.findIndex(i => ITEMS[i].hp); bot.want = null;
        const go = i => { const d = i - m.sel; if (!d) tap('a'); else if (Math.abs(d) >= 3) tap('down'); else tap(d > 0 ? 'right' : 'left'); };
        if (alive().some(f => f.charge)) return go(3);
        if (low && heal && c.pp >= heal.c) { bot.want = heal.t; return go(1); } if (low && item >= 0) { bot.want = ITEMS[c.items[item]].t; return go(2); }
        if (atk && c.pp >= atk.c + (heal ? heal.c * 2 : 0) && B.foes[0].d.boss) { bot.want = atk.t; return go(1); } return go(0);
      }
      if (bot.want) { const i = m.items.findIndex(i => i.t === bot.want); if (i >= 0) { if (m.cols > 1) { if (m.sel === i) tap('a'); else tap('right'); return; } return sel(m, i); } }
      const right = bot.bad ? ['追跡しない', '「わかりました。あす 来ます」', '140ドル', 'つづける'] : ['追跡する', '「もう一度 探してもらえませんか？」', '「友だちの 大切な人への 贈り物なんです」', '140ドル', 'つづける', '書く'];
      const i = m.items.findIndex(i => right.includes(i.t)); return sel(m, Math.max(0, i));
    }
    if (Game.mode === 'battle' && !UI.dlg) { tap('a'); return; }
    if (UI.dlg) { tap('a'); return; }
    if (Game.mode !== 'field') { if (t % 60 === 0) tap('a'); return; }
    if (Game.busy) return;
  };
  bot.walk = () => {                             // 毎コマの歩き
    if (Game.mode !== 'field' || Game.busy || UI.menus.length || UI.dlg) return;
    const g = goalPoint(); if (!g) { bot.stuck++; return; }
    const d = Math.hypot(g.x - F.x, g.y - F.y);
    if (d < (g.kind === 'exit' ? 0 : g.e && g.e.reach ? g.e.reach - 6 : 22)) { const ax = g.x - F.x, ay = g.y - F.y; F.dir = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? 'left' : 'right') : (ay < 0 ? 'up' : 'down'); if (Game.t % 6 === 0) In.queue.a = true; bot.stuck++; return; }
    if (!bot.path || Game.t % 20 === 0 || bot.pm !== F.map) { bot.path = route(g.x, g.y); bot.pm = F.map; }
    const p = bot.path.p, w = F.map.w; while (p.length && Math.abs(p[0] % w * 16 + 8 - F.x) < 3 && Math.abs((p[0] / w | 0) * 16 + 12 - F.y) < 3) p.shift();
    if (!p.length) { bot.stuck++; if (g.kind !== 'exit') { const ax = g.x - F.x, ay = g.y - F.y; F.dir = Math.abs(ax) > Math.abs(ay) ? (ax < 0 ? 'left' : 'right') : (ay < 0 ? 'up' : 'down'); if (Game.t % 6 === 0) In.queue.a = true; } else In.held.up = true; return; }
    const x = p[0] % w * 16 + 8, y = (p[0] / w | 0) * 16 + 12; if (Math.abs(x - F.x) > 1.5 && !(F.push > 2 && Math.abs(y - F.y) > 1.5)) In.held[x < F.x ? 'left' : 'right'] = true; else if (Math.abs(y - F.y) > 1.5) In.held[y < F.y ? 'up' : 'down'] = true;
  };
  const _b = battle; battle = async (ids, o) => { const lv = me().lv, hp = me().hp; bot.battles++; const r = await _b(ids, o); bot.log.push(`${G.step} ${[].concat(ids).join('+')} Lv${lv} HP${hp}→${me().hp}/${stats().hp} ${B.turn}ターン ${r}`); return r; };
  const _g = gameOver; gameOver = k => { bot.overs.push(`${G.step}:${k} Lv${me().lv} ${B.foes.map(f => f.id + f.hp + '/' + f.max)}`); return _g(k); };
  bot.run = async n => {
    for (let i = 0; i < n; i++) {
      In.held = {}; bot.step(); bot.walk(); update(); await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); await Promise.resolve();
      const s = [G.step, F.map && F.map.id, F.x | 0, F.y | 0, Game.busy, Game.mode, UI.dlg && UI.dlg.page[0]].join(); if (s !== bot.last || Game.mode !== 'field') { bot.last = s; bot.still = 0; } else bot.still++;
      if (G.flags.clear && Game.mode === 'title') { bot.done = true; break; }
      if (bot.still > 1500) break;
    }
    render(); return { t: Game.t, step: G.step, map: F.map && F.map.id, x: F.x / 16, y: F.y / 16, mode: Game.mode, busy: Game.busy, dlg: UI.dlg && UI.dlg.page.join(''), done: bot.done, still: bot.still, overs: bot.overs.length };
  };
});
if (process.argv.includes('--bad')) await page.evaluate(() => { bot.bad = true; });
let st, n = 0, prev = ''; const limit = +arg('limit', 3000);
for (;;) {
  st = await page.evaluate(k => bot.run(k), shots ? 150 : 1200); n++;
  const key = st.mode + st.map + st.dlg;
  if (shots && key !== prev) { prev = key; await page.screenshot({ path: `${shots}/${String(n).padStart(4, '0')}_${st.step}_${st.mode}.jpg`, type: 'jpeg', quality: 80 }); }
  if (st.done || st.still > 1500 || errors.length || n > limit || st.overs > 25) break;
}
const r = await page.evaluate(() => ({ log: bot.log, overs: bot.overs, min: G.time / 3600, seen: Game.t / 3600 }));
if (arg('log', '') !== 'off') console.log(r.log.join('\n'));
console.log('ゲームオーバー:', r.overs.join(' , ') || 'なし'); console.log('最終状態:', JSON.stringify(st)); console.log('プレイ時間(分):', r.seen.toFixed(1)); if (errors.length) console.log('エラー:\n' + errors.join('\n'));
await browser.close(); console.log(st.done && !errors.length ? 'OK エンディングまで到達' : 'NG'); process.exit(st.done && !errors.length ? 0 : 1);
