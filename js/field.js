'use strict';
// ───────────── フィールド：マップ・移動・会話・敵シンボル ─────────────
class GameMap {
  constructor(id, w, h, base, o = {}) {
    Object.assign(this, { id, w, h, objs: [], ents: [], exits: [], spots: [], foes: [], lights: [], solid: new Uint8Array(w * h), g: Array(w * h).fill(base), music: 'tokyo' }, o);
  }
  fill(x, y, w, h, t) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < this.w && j < this.h) this.g[j * this.w + i] = t; return this; }
  wall(x, y, w = 1, h = 1, v = 1) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < this.w && j < this.h) this.solid[j * this.w + i] = v; return this; }
  hit(px, py) { const x = Math.floor(px / 16), y = Math.floor(py / 16); return x < 0 || y < 0 || x >= this.w || y >= this.h || this.solid[y * this.w + x]; }
  put(img, x, base, z) { this.objs.push({ img, x, y: base - img.height, base: z ?? base }); return this; }
  // 小物を (x,y) タイルの下端中央に置く。bw: 当たり判定の幅(タイル)
  prop(k, x, y, bw = 1, bh = 1) {
    const img = prop(k), cx = x * 16 + bw * 8; this.put(img, Math.round(cx - img.width / 2), y * 16 + 16, k === 'rug' ? -1 : undefined);
    if (bw && bh && k !== 'rug') this.wall(x, y - bh + 1, bw, bh);
    if (k === 'lamp') this.lights.push([cx, y * 16 - 28, 44]); if (k === 'vend') this.lights.push([cx, y * 16, 26]); if (k === 'xtree') this.lights.push([cx, y * 16 - 30, 62]);
    return this;
  }
  bld(x, y, w, h, o = {}) {
    const d = o.d ?? 14, dt = o.dt ?? Math.floor((w - 1) / 2);
    this.put(buildingArt({ w: w * 16, h: h * 16, lit: this.night, xmas: this.xmas, snow: this.snowy, dx: dt * 16, ...o }), x * 16 - 1, (y + h) * 16 + 2, (y + h) * 16 - 6);
    this.wall(x, y + 1, w, h - 1);
    if (this.night) this.lights.push([(x + w / 2) * 16, (y + h - 1) * 16, w * 8]);
    if (o.to) { const tx = x + dt, ty = y + h - 1; this.wall(tx, ty, 1, 1, 0); this.exits.push({ x: tx, y: ty, w: 1, h: 1, ...o.to }); }
    return this;
  }
  npc(look, x, y, o = {}) { const e = { look, x: x * 16 + 8, y: y * 16 + 14, dir: 'down', t: rnd(200) | 0, ...o }; e.hx = e.x; e.hy = e.y; this.ents.push(e); return this; }
  foe(ids, x, y) { ids = [].concat(ids); this.foes.push({ ids, x: x * 16 + 8, y: y * 16 + 14, hx: x * 16 + 8, hy: y * 16 + 14, vx: 0, vy: 0, t: rnd(100) | 0 }); return this; }
  spot(id, x, y, w, h, act) { this.spots.push({ id, x, y, w, h, act }); return this; }
  exit(x, y, w, h, o) { this.exits.push({ x, y, w, h, ...o }); return this; }
  bake() {
    const r = seeded(this.w * 31 + this.h * 7 + this.id.length);
    this.bg = mk(this.w * 16, this.h * 16, p => { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) ground(p, this.g[y * this.w + x], x, y, r); if (this.after) this.after(p); });
    return this;
  }
}

const F = { map: null, x: 0, y: 0, dir: 'down', walk: 0, safe: 0, push: 0, camX: 0, camY: 0, snow: [], hide: false };
const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

// 目的地（矢印の表示と自動テストで使う）
function goalPoint() {
  const st = STEPS[G.step]; if (!st) return null;
  const k = st.at(F.map.id); if (!k) return null;
  const [kind, id] = k.split(':'), m = F.map, c = e => ({ x: (e.x + e.w / 2) * 16, y: (e.y + e.h) * 16 - 4 });
  if (kind === 'exit') { const e = m.exits.find(e => !id || e.to === id || e.id === id); return e && { ...c(e), kind }; }
  if (kind === 'npc') { const e = m.ents.find(e => e.id === id && !gone(e)); return e && { x: e.x, y: e.y, kind, e }; }
  if (kind === 'spot') { const e = m.spots.find(e => e.id === id); return e && { ...c(e), kind }; }
  return null;
}
const gone = e => e.when && !e.when();

function loadMap(id, tx, ty, dir) {
  F.map = MAPS[id]().bake(); G.map = id; F.x = tx * 16 + 8; F.y = ty * 16 + 12; F.dir = dir || F.dir; F.safe = 60;
  F.snow = []; Game.mode = 'field'; camera();
  Snd.play(F.map.music);
}
async function travel(id, tx, ty, dir) {
  Snd.sfx('door'); await fade(1, 14, '#000'); loadMap(id, tx, ty, dir); autosave(); await fade(0, 14);
}
function camera() {
  const m = F.map, mw = m.w * 16, mh = m.h * 16;
  F.camX = mw <= W ? (mw - W) / 2 : clamp(F.x - W / 2, 0, mw - W); F.camY = mh <= H ? (mh - H) / 2 : clamp(F.y - 12 - H / 2, 0, mh - H);
}
// イベント実行中は操作を止める
function run(fn) { Game.busy++; const e = epoch; return Promise.resolve().then(fn).then(() => { if (e === epoch) { Game.busy--; afterRun(); } }); }

const free = (x, y) => {
  const m = F.map; if (m.hit(x - 5, y) || m.hit(x + 5, y) || m.hit(x - 5, y - 6) || m.hit(x + 5, y - 6)) return false;
  return !m.ents.some(e => !gone(e) && !(e.roam && F.push > 24) && Math.abs(e.x - x) < 11 && Math.abs(e.y - y) < 8 && !(Math.abs(e.x - F.x) < 11 && Math.abs(e.y - F.y) < 8));
};
function tickField() {
  const m = F.map; if (!m) return;
  // 通行人
  for (const e of m.ents) if (e.roam && !gone(e) && !Game.busy) {
    e.t++; if (e.t % 120 === 0) { const d = pick(['up', 'down', 'left', 'right', 0, 0]); e.go = d; if (d) e.dir = d; }
    if (e.go && e.t % 120 < 40) { const [dx, dy] = DIRV[e.go], nx = e.x + dx * .5, ny = e.y + dy * .5; if (!m.hit(nx - 6, ny) && !m.hit(nx + 6, ny) && !m.hit(nx, ny - 6) && Math.abs(nx - e.hx) < 36 && Math.abs(ny - e.hy) < 26 && (Math.abs(nx - F.x) > 13 || Math.abs(ny - F.y) > 11)) { e.x = nx; e.y = ny; e.mv = 1; } else e.mv = 0; } else e.mv = 0;
  }
  if (Game.busy) return;
  if (F.safe > 0) F.safe--;
  // 主人公
  let dx = (In.held.right ? 1 : 0) - (In.held.left ? 1 : 0), dy = (In.held.down ? 1 : 0) - (In.held.up ? 1 : 0);
  if (dx || dy) {
    const v = (In.held.dash || In.held.b ? 2.4 : 1.5) * (dx && dy ? .75 : 1);
    if (dy && !dx) F.dir = dy < 0 ? 'up' : 'down'; else if (dx) F.dir = dx < 0 ? 'left' : 'right';
    const px = F.x, py = F.y;
    if (dx && free(F.x + dx * v, F.y)) F.x += dx * v; if (dy && free(F.x, F.y + dy * v)) F.y += dy * v;
    F.walk += v; F.push = F.x === px && F.y === py ? F.push + 1 : 0;   // 通行人に ふさがれたら しばらく押すと すりぬける
  } else F.walk = 0;
  camera();
  // 出入口
  const tx = F.x / 16, ty = (F.y - 3) / 16;
  for (const e of m.exits) if (tx >= e.x && tx < e.x + e.w && ty >= e.y && ty < e.y + e.h) {
    const no = e.lock && e.lock();
    if (no) { run(async () => { F.y += e.back ?? 8; F.x += e.backX || 0; await tell(no); }); return; }
    run(async () => { if (e.run) await e.run(); else await travel(e.to, e.tx, e.ty, e.dir); }); return;
  }
  for (const s of m.spots) if (s.step && tx >= s.x && tx < s.x + s.w && ty >= s.y && ty < s.y + s.h && s.step()) { run(s.act); return; }
  // しらべる・はなす
  if (In.take('a')) {
    const [vx, vy] = DIRV[F.dir], ax = F.x + vx * 16, ay = F.y - 3 + vy * 14; let best = null, bd = 19;
    for (const e of m.ents) if (!gone(e) && e.talk) { const d = Math.hypot(e.x - ax, (e.y - 3) - ay); if (d < bd) { bd = d; best = e; } }
    if (!best) for (const e of m.ents) if (!gone(e) && e.talk && e.reach && Math.hypot(e.x - F.x, e.y - F.y) < e.reach) best = e;
    if (best) { const e = best; run(async () => { if (!e.fix) e.dir = Math.abs(F.x - e.x) > Math.abs(F.y - e.y) ? (F.x < e.x ? 'left' : 'right') : (F.y < e.y ? 'up' : 'down'); await e.talk(e); }); return; }
    const qx = ax / 16, qy = ay / 16, s = m.spots.find(s => !s.step && ((qx >= s.x && qx < s.x + s.w && qy >= s.y && qy < s.y + s.h) || (tx >= s.x && tx < s.x + s.w && ty >= s.y && ty < s.y + s.h)));
    if (s) { run(s.act); return; }
  }
  if (In.take('menu')) { run(fieldMenu); return; }
  // 敵シンボル
  for (const f of m.foes) {
    f.t++; const ddx = F.x - f.x, ddy = F.y - f.y, d = Math.hypot(ddx, ddy);
    if (d < 78 && !F.safe) { f.vx = ddx / d * .85; f.vy = ddy / d * .85; f.alert = 1; }
    else { f.alert = 0; if (f.t % 70 === 0) { const a = rnd(7), b = Math.hypot(f.hx - f.x, f.hy - f.y) > 40; f.vx = b ? (f.hx - f.x) / 80 : Math.cos(a) * .45; f.vy = b ? (f.hy - f.y) / 80 : Math.sin(a) * .45; } }
    if (!m.hit(f.x + f.vx + 6 * Math.sign(f.vx), f.y)) f.x += f.vx; if (!m.hit(f.x, f.y + f.vy + (f.vy > 0 ? 2 : -6))) f.y += f.vy;
    if (d < 14 && !F.safe) {
      const [vx, vy] = DIRV[F.dir], facing = (-ddx * vx - ddy * vy) > 0, away = f.vx * -ddx + f.vy * -ddy > 0;
      run(async () => { const r = await battle(f.ids, { first: !facing ? 'foe' : away ? 'me' : '' }); if (r === 'win') m.foes.splice(m.foes.indexOf(f), 1); F.safe = 100; }); return;
    }
  }
}
function drawField() {
  const m = F.map; if (!m) return; const ox = Math.round(F.camX * S) / S, oy = Math.round(F.camY * S) / S;
  R(0, 0, W, H, m.outside || '#17152b'); if (m.back) m.back(ox, oy);
  ctx.save(); ctx.translate(-ox, -oy); ctx.drawImage(m.bg, 0, 0);
  const L = m.objs.filter(o => o.x < ox + W && o.x + o.img.width > ox && o.y < oy + H && o.base + 4 > oy).map(o => [o.base, () => ctx.drawImage(o.img, o.x, o.y)]);
  const shadow = (x, y, w = 7) => { ctx.fillStyle = 'rgba(25,20,50,.25)'; ctx.beginPath(); ctx.ellipse(x, y, w, 2.5, 0, 0, 7); ctx.fill(); };
  for (const e of m.ents) if (!gone(e)) L.push([e.y, () => { if (e.img) { const i = typeof e.img === 'function' ? e.img() : e.img; shadow(e.x, e.y, i.width * .35); ctx.drawImage(i, Math.round(e.x - i.width / 2), Math.round(e.y - i.height + 2)); } else if (e.look) { shadow(e.x, e.y); ctx.drawImage(sprite(e.look, e.dir, e.mv ? 1 + (Game.t >> 3 & 1) : 0), Math.round(e.x - 9), Math.round(e.y - 24)); } }]);
  for (const f of m.foes) L.push([f.y, () => { const i = enemyMini(f.ids[0]), b = Math.abs(Math.sin(f.t / 9)) * 3; shadow(f.x, f.y); ctx.drawImage(i, Math.round(f.x - i.width / 2), Math.round(f.y - i.height + 2 - b)); if (f.alert && f.t % 20 < 12) T('!', f.x - 4, f.y - i.height - 15, '#ffe14a', 16, 0, K); }]);
  if (!F.hide) L.push([F.y, () => { shadow(F.x, F.y); if (F.safe && !Game.busy && F.safe % 8 < 3) return; ctx.drawImage(sprite(heroLook(), F.dir, F.walk ? 1 + (Math.floor(F.walk / 11) & 1) : 0), Math.round(F.x - 9), Math.round(F.y - 24)); }]);
  L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  if (m.front) m.front(ox, oy);
  const gp = !Game.busy && goalPoint();
  if (gp && Math.hypot(gp.x - F.x, gp.y - F.y) > 20) {
    const b = Math.sin(Game.t / 8) * 2, up = gp.kind === 'npc' ? 34 : gp.kind === 'exit' ? 22 : 30, gx = clamp(gp.x, ox + 10, ox + W - 10), gy = clamp(gp.y - up, oy + 34, oy + H - 14), off = gx !== gp.x || gy !== gp.y - up;
    const c = off ? '#ffffffb0' : '#ffd65a', a = off ? Math.atan2(gp.y - gy, gp.x - gx) : Math.PI / 2;
    ctx.save(); ctx.translate(gx + Math.cos(a) * b, gy + Math.sin(a) * b); ctx.rotate(a); ctx.fillStyle = K; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-6, -8); ctx.lineTo(-6, 8); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-4.5, -5.5); ctx.lineTo(-4.5, 5.5); ctx.fill(); ctx.restore();
  }
  ctx.restore();
  if (m.night) {
    ctx.globalCompositeOperation = 'multiply'; R(0, 0, W, H, '#6a70b8'); ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, r] of m.lights) { const sx = x - ox, sy = y - oy; if (sx < -r || sy < -r || sx > W + r || sy > H + r) continue; ctx.drawImage(glow(), sx - r, sy - r, r * 2, r * 2); }
    ctx.globalCompositeOperation = 'source-over';
  }
  if (m.snow) drawSnow(m.snow, ox, oy, m.wind || 0);
  if (UI.hud && !Game.busy) { T(m.name || '', 6, H - 16, '#ffffffcc', SM, 0, '#17152b'); }
}
const glow = () => cached('glow', () => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,130,.42)'); r.addColorStop(.5, 'rgba(255,180,90,.2)'); r.addColorStop(1, 'rgba(255,160,80,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; });
function drawSnow(n, ox = 0, oy = 0, wind = 0) {
  for (let i = 0; i < n; i++) { const v = .4 + i % 5 * .16, x = ((i * 73.7 + Math.sin(Game.t / 50 + i) * 9 - ox * .6 + Game.t * wind * v) % (W + 10) + W + 10) % (W + 10) - 5, y = ((i * 47.3 + Game.t * v - oy * .6) % (H + 10) + H + 10) % (H + 10) - 5, s = i % 4 ? 1 : 2; R(x, y, s, s, '#ffffffdd'); }
}
