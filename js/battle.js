'use strict';
// ───────────── バトル ─────────────
const ITEMS = {
  onigiri: { t: 'おにぎり', d: 'HPが 40 回復する。', hp: 40, p: { jp: 120 } },
  curry: { t: 'カレーパン', d: 'HPが 100 回復する。', hp: 100, p: { jp: 260 } },
  coffee: { t: '缶コーヒー', d: 'きもちが 20 回復する。', pp: 20, p: { jp: 150 } },
  cookie: { t: 'メープルクッキー', d: 'HPが 50 回復する。', hp: 50, p: { ca: 4 } },
  poutine: { t: 'プーティン', d: 'HPが 110 回復する。', hp: 110, p: { ca: 9 } },
  cocoa: { t: 'ホットココア', d: 'きもちが 20 回復する。', pp: 20, p: { ca: 5 } },
  hotdog: { t: 'ホットドッグ', d: 'HPが 70 回復する。', hp: 70, p: { us: 5 } },
  cola: { t: 'よく冷えたコーラ', d: 'きもちが 20 回復する。', pp: 20, p: { us: 4 } },
  cracker: { t: 'クラッカー', d: '敵ぜんたいを びっくりさせて ダメージ。', dmg: 1.6, p: { jp: 300, ca: 8, us: 8 } },
  kairo: { t: 'あったかカイロ', d: 'HPも きもちも 全回復する。', hp: 9999, pp: 9999, p: {} },
};
const HERO = {
  haru: { unit: '円', off: 0, def: 0, hp: 0, skills: [
    { lv: 1, t: 'ねばりの交渉', c: 4, k: 'one', m: 1.9, s: 'は あきらめずに 語りかけた！', d: '敵1体に 大ダメージ。' },
    { lv: 2, t: 'しんこきゅう', c: 5, k: 'heal', m: .45, s: 'は 深く 息をすいこんだ。', d: 'HPを 半分ちかく 回復。' },
    { lv: 4, t: '再配達のおねがい', c: 6, k: 'stun', s: 'は 「あとで もう一度！」と たのんだ！', d: '敵の行動を おくらせる。' }] },
  liam: { unit: 'ドル', off: 1, def: 1, hp: 8, skills: [
    { lv: 1, t: '雪玉ラッシュ', c: 5, k: 'all', m: 1.4, s: 'は 雪玉を 投げまくった！', d: '敵ぜんたいに ダメージ。' },
    { lv: 1, t: 'メープルパワー', c: 5, k: 'heal', m: .5, s: 'は シロップを ひとくち なめた。', d: 'HPを 半分くらい 回復。' },
    { lv: 5, t: 'スラップショット', c: 7, k: 'one', m: 2.2, s: 'は 全力で パックを打った！', d: '敵1体に 特大ダメージ。' }] },
  jake: { unit: 'ドル', off: 2, def: -1, hp: 0, skills: [
    { lv: 1, t: 'ロングパス', c: 4, k: 'one', m: 2, s: 'は はるか遠くから ボールを投げた！', d: '敵1体に 大ダメージ。' },
    { lv: 1, t: 'ビッグスマイル', c: 5, k: 'heal', m: .45, s: 'は ニカッと 笑って 元気になった！', d: 'HPを 半分ちかく 回復。' },
    { lv: 6, t: 'クーポンばらまき', c: 6, k: 'stun', s: 'は 期限切れクーポンを ばらまいた！', d: '敵の行動を おくらせる。' }] },
  kenta: { unit: '円', off: 0, def: 2, hp: 10, skills: [
    { lv: 1, t: '想いの強さ', c: 5, k: 'one', m: 2, s: 'は 伝えたい言葉を さけんだ！', d: '敵1体に 大ダメージ。' },
    { lv: 1, t: 'ふたりの写真', c: 6, k: 'heal', m: .55, s: 'は スマホの写真を 見つめた。', d: 'HPを 半分以上 回復。' },
    { lv: 1, t: '箱をかばう', c: 4, k: 'guard', s: 'は プレゼントを しっかり 抱えた！', d: '3ターン ダメージを 半分にする。' }] },
};
const expNeed = lv => 8 * lv * lv + 12 * lv;
function stats(id = G.hero) {
  const c = G.chars[id], h = HERO[id], L = c.lv;
  return { hp: 40 + 12 * L + h.hp, pp: 10 + 4 * L, off: 8 + 3 * L + h.off, def: 4 + 2 * L + h.def };
}
const me = () => G.chars[G.hero], myName = () => N[G.hero];

const B = { foes: [], on: false };
function makeFoe(id) {
  const d = FOES[id], L = d.lv, def = 2 + L, dmg = 8 + 3 * L - def * .5;
  const hp = Math.round(dmg * d.hp);
  return { id, d, name: d.name, hp, max: hp, def, off: (40 + 12 * L) * .12 * d.atk + (4 + 2 * L) * .5, img: enemyArt(id), hurt: 0, die: 0, act: 0, charge: 0, stun: 0, x: 0 };
}
function layoutFoes() {
  const n = B.foes.length, tw = B.foes.reduce((s, f) => s + f.img.width + 14, -14), gap = tw > 300 ? (300 - tw) / Math.max(1, n - 1) + 14 : 14; let x = W / 2 - (tw + (gap - 14) * (n - 1)) / 2;
  for (const f of B.foes) { f.x = x + f.img.width / 2; x += f.img.width + gap; }
}
const alive = () => B.foes.filter(f => f.hp > 0);
const pop = (x, y, t, c = '#fff', big) => B.pops.push({ x, y, t, c, n: 0, big });
const bsay = (t, auto = 46) => say('', t, { pos: 'top', auto });

async function encounterWipe() {
  Snd.sfx('enc'); const w = { t: 0 }; Game.wipe = w; await until(() => ++w.t >= 46); 
}
async function battle(ids, o = {}) {
  ids = [].concat(ids); const cnt = {};
  Snd.play(null); await encounterWipe();
  const st = stats(), c = me();
  Object.assign(B, { on: true, foes: ids.map(makeFoe), pops: [], fx: null, tgt: -1, guard: 0, shield: 0, lost: false, st, hp: c.hp, shown: c.hp, turn: 0, o, cry: false, ring: null, over: false });
  for (const f of B.foes) { cnt[f.name] = (cnt[f.name] || 0) + 1; if (B.foes.filter(q => q.id === f.id).length > 1) f.name += 'ＡＢＣ'[cnt[f.name] - 1]; }
  layoutFoes(); B.bg = BG[B.foes[0].d.bg]; B.bgT = 0;
  const prev = Game.mode; Game.mode = 'battle'; Game.wipe = null;
  const boss = B.foes.some(f => f.d.boss); Snd.play(o.music || (boss ? 'boss' : 'battle'));
  Game.fade = 1; Game.fadeC = '#fff'; await fade(0, 14);
  await bsay((B.foes.length > 1 ? B.foes[0].d.intro.replace('{e}', B.foes[0].name) + '\n仲間も いっしょだ！' : B.foes[0].d.intro.replace('{e}', B.foes[0].name)), 80);
  if (o.first === 'me') await bsay('うしろから 先手を とった！');
  if (o.first === 'foe') { await bsay('背後を とられた！'); await foesTurn(); }
  let res = null;
  while (!res) {
    B.turn++; B.guard = 0;
    if (B.lost) { B.lost = false; B.lostCd = 2; await bsay(`${myName()}は うごけない！`); }
    else { if (B.lostCd) B.lostCd--; const r = await myTurn(); if (r === 'run') { res = 'run'; break; } }
    if (o.hook) await o.hook(B);
    if (!alive().length) { res = 'win'; break; }
    if (o.first === 'me' && B.turn === 1) continue;
    await foesTurn();
    if (!alive().length) res = 'win';
  }
  B.over = true; c.hp = clamp(Math.ceil(B.shown), 1, st.hp);
  if (res === 'win' && !o.quiet) await victory(boss);
  await fade(1, 14, '#000'); B.on = false; Game.mode = prev; UI.dlg = null;
  if (!o.stay) { Snd.play(prev === 'field' ? F.map.music : null); await fade(0, 14); }
  return res;
}
async function victory(boss) {
  Snd.play(null); Snd.sfx('win'); const c = me();
  let ex = 0, yen = 0; for (const f of B.foes) { ex += (6 + f.d.lv * 6) * (f.d.boss ? 5 : 1); yen += f.d.yen; }
  c.exp += ex; c.money += yen; await wait(20);
  await bsay(`${myName()}の 勝ち！\n${ex}の経験と ${yen}${HERO[G.hero].unit}を 手に入れた。`, 200);
  const dr = B.foes.find(f => f.d.drop && (f.d.boss || Math.random() < .35));
  if (dr && giveItem(dr.d.drop)) { Snd.sfx('get'); await bsay(`おとしもの！\n${ITEMS[dr.d.drop].t}を ひろった。`, 160); }
  while (c.exp >= expNeed(c.lv)) {
    c.exp -= expNeed(c.lv); const a = stats(); c.lv++; const b = stats(); c.hp = Math.min(b.hp, c.hp + b.hp - a.hp + 10); c.pp = Math.min(b.pp, c.pp + 6); B.st = b; B.hp = B.shown = c.hp; Snd.sfx('level');
    await bsay(`${myName()}は レベル${c.lv}に なった！\nHP+${b.hp - a.hp} 力+${b.off - a.off} 守り+${b.def - a.def}`, 220);
    const sk = HERO[G.hero].skills.find(s => s.lv === c.lv && c.lv > 1); if (sk) { Snd.sfx('get'); await bsay(`とくぎ「${sk.t}」を おぼえた！`, 200); }
  }
}
function giveItem(id, who = G.hero) { const c = G.chars[who]; if (c.items.length >= 12) return false; c.items.push(id); return true; }

async function myTurn() {
  const c = me();
  for (;;) {
    const k = await menu(['こうげき', 'とくぎ', 'アイテム', 'ぼうぎょ', { t: 'にげる', dis: B.foes.some(f => f.d.boss) }], { cols: 3, cw: 96, x: 8, y: 5, cancel: false, sel: B.last || 0 });
    B.last = k;
    if (k === 0) { const t = await target(); if (!t) continue; await strike(t, 1, `${myName()}の こうげき！`); return; }
    if (k === 1) {
      const sk = HERO[G.hero].skills.filter(s => s.lv <= c.lv);
      const i = await menu(sk.map(s => ({ t: s.t, r: `きもち${s.c}`, dis: c.pp < s.c })), { x: 8, y: 5, w: 196, cw: 184, desc: i => sk[i].d }); if (i < 0) continue;
      const s = sk[i]; let t = null; if (s.k === 'one' || s.k === 'stun') { t = await target(); if (!t) continue; }
      c.pp -= s.c; Snd.sfx('skill'); B.fx = { k: s.k, t: 0 }; await bsay(myName() + s.s);
      if (s.k === 'one') await strike(t, s.m); else if (s.k === 'all') { const ts = alive(), q = await ring(ts[0]); for (const f of ts) await hitFoe(f, s.m * q); }
      else if (s.k === 'heal') await healMe(Math.round(B.st.hp * s.m));
      else if (s.k === 'stun') { if (t.d.boss && Math.random() < .4) await bsay(`${t.name}には きかなかった！`); else { t.stun = t.d.boss ? 1 : 2; await bsay(`${t.name}は 予定が くるった！`); } }
      else { B.shield = 4; await bsay('受けるダメージが 半分になる！'); }
      return;
    }
    if (k === 2) {
      if (!c.items.length) { Snd.sfx('buzz'); await bsay('何も 持っていない。', 50); continue; }
      const i = await menu(c.items.map(x => ITEMS[x].t), { x: 8, y: 5, cols: 2, cw: 142, rows: 3, desc: i => ITEMS[c.items[i]].d }); if (i < 0) continue;
      const it = ITEMS[c.items.splice(i, 1)[0]]; await bsay(`${myName()}は ${it.t}を つかった！`);
      if (it.dmg) { Snd.sfx('just'); for (const f of alive()) await hitFoe(f, it.dmg); } else { if (it.hp) await healMe(it.hp); if (it.pp) { c.pp = Math.min(B.st.pp, c.pp + it.pp); Snd.sfx('heal'); await bsay('きもちが 回復した！'); } }
      return;
    }
    if (k === 3) { B.guard = 1; await bsay(`${myName()}は 身を守っている。`); return; }
    if (k === 4) { await bsay(`${myName()}は 逃げだした！`); if (Math.random() < .7) { Snd.sfx('door'); return 'run'; } await bsay('しかし 回りこまれてしまった！'); return; }
  }
}
async function target() {
  const a = alive(); if (a.length === 1) return a[0]; let i = 0;
  UI.dlg = null; const r = await until(() => {
    if (In.take('left')) { i = (i + a.length - 1) % a.length; Snd.sfx('cur'); } if (In.take('right')) { i = (i + 1) % a.length; Snd.sfx('cur'); }
    B.tgt = B.foes.indexOf(a[i]); if (In.take('a')) { Snd.sfx('ok'); return 1; } if (In.take('b')) { Snd.sfx('no'); return 2; }
  }); B.tgt = -1; return r === 1 ? a[i] : null;
}
// タイミング：輪が重なった瞬間に決定ボタンで威力アップ
async function ring(f) {
  const g = B.ring = { f, t: 0, hit: 0 }; In.take('a');
  await until(() => { g.t++; if (!g.hit && In.take('a')) { g.hit = g.t >= 27 && g.t <= 37 ? 2 : 1; if (g.hit === 2) return true; } return g.t > 38; });
  B.ring = null; return g.hit === 2 ? 1.45 : 1;
}
async function strike(f, m, text) { if (text) await bsay(text, 24); if (f.hp <= 0) f = alive()[0]; if (!f) return; const q = await ring(f); await hitFoe(f, m * q, q > 1); }
async function hitFoe(f, m, just) {
  let dmg = Math.max(1, Math.round((B.st.off * m - f.def * .5) * rnd(.88, 1.12))); const crit = Math.random() < .07; if (crit) dmg = Math.round(dmg * 1.6);
  const y = 100; f.hurt = 22;
  if (B.floor && f.hp - dmg < B.floor) dmg = Math.max(1, f.hp - B.floor);
  f.hp = Math.max(0, f.hp - dmg); Snd.sfx(just || crit ? 'just' : 'hit'); Game.shake = just || crit ? 12 : 5; if (just || crit) Game.flash = 6;
  pop(f.x, y, String(dmg), '#fff', 1); if (just) pop(f.x, y - 26, 'ジャスト！', '#ffe14a'); else if (crit) pop(f.x, y - 26, 'どっかーん！', '#ff9ad0');
  await wait(20); if (f.hp <= 0) { f.die = 1; Snd.sfx('fall'); if (f.d.end) await bsay(f.d.end.replace('{e}', f.name), 70); }
}
async function healMe(n) { B.hp = Math.min(B.st.hp, B.hp + n); Snd.sfx('heal'); B.fx = { k: 'heal', t: 0 }; B.cry = false; await bsay(`HPが ${n >= 999 ? 'すべて' : n} 回復した！`); }
async function hitMe(dmg) {
  if (B.guard) dmg *= .5; if (B.shield) dmg *= .5; dmg = Math.max(1, Math.round(dmg));
  B.hp = Math.max(0, B.hp - dmg); Snd.sfx('hurt'); Game.shake = 14; Game.flash = 0; pop(W / 2, 168, String(dmg), '#ff8a8a', 1); await wait(16);
  if (B.hp <= 0 && !B.cry) { B.cry = true; await bsay('致命的なダメージ！\nHPが 0になる前に なんとかしろ！', 40); }
}
async function foesTurn() {
  for (const f of alive()) {
    if (f.stun) { f.stun--; await bsay(`${f.name}は 順番を 待っている…`); continue; }
    if (f.charge) { f.act = 16; await bsay(`${f.name}は ためた力を ときはなった！`); await hitMe((f.off * 1.9 - B.st.def * .5) * rnd(.9, 1.1)); f.charge = 0; continue; }
    const acts = f.d.acts.filter(a => !(a[2] === 'slow' && (B.lost || B.lostCd)) && !(a[2] === 'heal' && f.hp === f.max)); let r = rnd(acts.reduce((s, a) => s + a[0], 0)), a = acts.find(a => (r -= a[0]) < 0) || acts[0];
    f.act = 16; await bsay(a[1].replace('{e}', f.name), 34);
    if (a[2] === 'hit') { if (Math.random() < .07) { Snd.sfx('miss'); await bsay(`${myName()}は ひらりと かわした！`); } else await hitMe((f.off * a[3] - B.st.def * .5) * rnd(.88, 1.12)); }
    if (a[2] === 'pp') { const c = me(), n = Math.min(c.pp, a[3]); c.pp -= n; Snd.sfx('miss'); await bsay(n ? `きもちが ${n} へった！` : 'しかし 気にしなかった！'); }
    if (a[2] === 'slow') { Snd.sfx('miss'); if (Math.random() < .65) { B.lost = true; await bsay(`${myName()}は 足止めされた！`); } else await bsay('なんとか ふんばった！'); }
    if (a[2] === 'heal') { const n = Math.round(f.max * a[3]); f.hp = Math.min(f.max, f.hp + n); Snd.sfx('heal'); pop(f.x, 100, '+' + n, '#9adf5a', 1); await wait(24); }
    if (a[2] === 'self') { const n = Math.min(f.hp - 1, Math.round(f.max * a[3])); f.hp -= n; f.hurt = 16; pop(f.x, 100, String(n), '#fff', 1); await wait(24); }
    if (a[2] === 'charge') { f.charge = 1; await bsay('次の こうげきに 気をつけろ！'); }
  }
  if (B.shield && !--B.shield) await bsay('箱をかばう構えが とけた。');
}
function tickBattle() {
  B.bgT++; const c = me();
  if (!B.over) {        // HPはドラムがまわるように少しずつ動く
    const v = B.st.hp / 480 * (B.shown < B.hp ? 5 : 1); B.shown += clamp(B.hp - B.shown, -v, v); c.hp = Math.max(1, Math.ceil(B.shown));
    if (B.shown <= 0 && B.hp <= 0) { B.on = false; return gameOver(B.o.lose || 'battle'); }
  }
  for (const f of B.foes) { if (f.hurt) f.hurt--; if (f.act) f.act--; if (f.die && f.die < 40) f.die++; }
  for (const p of B.pops) p.n++; B.pops = B.pops.filter(p => p.n < 46); if (B.fx && ++B.fx.t > 40) B.fx = null;
}

// ── 背景：模様をゆがめながら色を回す ──
const pat = f => (x, y) => f(x, y) & 31;
const PT = {
  wave: pat((x, y) => (Math.sin(x / 10.2) + Math.sin(y / 10.2)) * 8 + 16), diag: pat((x, y) => (x + y) / 2), check: pat((x, y) => ((x >> 4) + (y >> 4)) % 2 ? 6 : 20),
  ring: pat((x, y) => Math.hypot((x & 63) - 32, (y & 63) - 32) * .9), dia: pat((x, y) => (Math.abs((x & 63) - 32) + Math.abs((y & 63) - 32)) / 2),
  grid: pat((x, y) => (x & 15) < 2 || (y & 15) < 2 ? 24 : 6 + ((x >> 4) * 3 + (y >> 4) * 5) % 8), gift: pat((x, y) => { x &= 31; y &= 31; return x > 5 && x < 27 && y > 7 && y < 27 ? (Math.abs(x - 16) < 2 || Math.abs(y - 17) < 2 ? 28 : 18) : 4; }),
  clock: pat((x, y) => { const a = (x & 63) - 32, b = (y & 63) - 32, r = Math.hypot(a, b); return r > 27 ? 3 : r > 24 ? 26 : Math.abs(Math.atan2(b, a) * 6 / Math.PI % 1) < .16 && r > 17 ? 22 : 10 + r / 4; }),
};
const BG = {
  dusk: { p: 'wave', c: ['#3a2a5e', '#8a4a7a', '#d9785a'], ax: 9, f: .05, sp: .6 }, paper: { p: 'diag', c: ['#2f5e6e', '#4f8f92', '#a8c89a'], ax: 5, f: .09, sp: .8 },
  grid: { p: 'grid', c: ['#1f2f5a', '#35589a', '#6fc0c8'], ax: 7, f: .04, sp: .3 }, gold: { p: 'dia', c: ['#5a2a3a', '#a85a2a', '#e8b84a'], ax: 12, f: .04, sp: .7 },
  leaf: { p: 'wave', c: ['#2a4a3a', '#5a7a3a', '#c98a3a'], ax: 8, f: .07, sp: .5 }, ice: { p: 'dia', c: ['#24406e', '#4a80b0', '#a8dcea'], ax: 6, f: .06, sp: .5 },
  candy: { p: 'ring', c: ['#6a2a5e', '#c04a86', '#f2a0a8'], ax: 10, f: .05, sp: .9 }, storm: { p: 'diag', c: ['#1a2450', '#3a5a9a', '#b8d8f2'], ax: 16, f: .05, sp: 1.6 },
  parcel: { p: 'gift', c: ['#3a2430', '#7a4a34', '#d29a58'], ax: 8, f: .05, sp: .25 }, train: { p: 'grid', c: ['#1c2440', '#2f6e5e', '#c8b85a'], ax: 14, f: .03, sp: .5 },
  clock: { p: 'clock', c: ['#1c1238', '#4a2a7a', '#b06ac0'], ax: 9, f: .04, sp: .35 }, final: { p: 'clock', c: ['#12081e', '#5a1a5a', '#e0584a'], ax: 20, f: .045, sp: 1 },
};
const bgBuf = new Px(160, 112), bgIm = bgBuf.g.createImageData(160, 112);
function patData(k) { return cached('pt' + k, () => { const a = new Uint8Array(16384), f = PT[k]; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) a[y * 128 + x] = f(x, y); return a; }); }
function palette(b) { return b.pal || (b.pal = (() => { const h = b.c.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16))), a = []; for (let i = 0; i < 32; i++) { const t = (1 - Math.cos(i / 32 * Math.PI * 2)) * 1, k = Math.min(1, Math.floor(t)), q = Math.round((t - k) * 5) / 5; a.push([0, 1, 2].map(j => (h[k][j] + (h[k + 1][j] - h[k][j]) * q) * .8)); } return a; })()); }
function drawBg(b, t) {
  const d = bgIm.data, P = patData(b.p), pal = palette(b), sh = Math.floor(t * b.sp * .5); let i = 0;
  for (let y = 0; y < 112; y++) {
    const ox = Math.floor(Math.sin(y * b.f + t * .03) * b.ax + t * .3 + 512), oy = Math.floor(y + Math.sin(y * b.f * .7 + t * .02) * b.ax * .6 + t * .15 + 512) & 127, k = (y & 1) ? 1 : .9;
    for (let x = 0; x < 160; x++) { const c = pal[(P[oy * 128 + ((x + ox) & 127)] + sh) & 31]; d[i++] = c[0] * k; d[i++] = c[1] * k; d[i++] = c[2] * k; d[i++] = 255; }
  }
  bgBuf.g.putImageData(bgIm, 0, 0); ctx.drawImage(bgBuf.c, 0, 0, W, H);
}
function drawBattle() {
  if (!B.foes.length) return; drawBg(B.bg, B.bgT); R(0, 0, W, 8, '#0b0a16'); R(0, H - 8, W, 8, '#0b0a16');
  B.foes.forEach((f, i) => {
    if (f.die >= 40) return; const w = f.img.width, h = f.img.height, y = Math.min(168, 122 + h / 2) - h + Math.sin(B.bgT / 26 + i * 2) * 2 + (f.act ? 6 : 0), x = f.x - w / 2 + (f.hurt ? Math.sin(f.hurt * 2) * 4 : 0);
    if (f.die) { for (let j = 0; j < h; j += 2) { if ((j / 2 * 7) % 20 < f.die / 2) continue; ctx.drawImage(f.img, 0, j, w, 2, x + (j & 2 ? 1 : -1) * f.die * .8, y + j - f.die * .4, w, 2); } return; }
    if (f.hurt && f.hurt % 6 < 3) ctx.filter = 'brightness(2.4)'; else if (f.charge) ctx.filter = `brightness(${1.2 + Math.sin(B.bgT / 5) * .25}) saturate(1.5)`;
    ctx.drawImage(f.img, Math.round(x), Math.round(y)); ctx.filter = 'none';
    if (B.tgt === i) { const a = Math.sin(B.bgT / 6) * 2; for (let j = 0; j < 6; j++) R(f.x - 6 + j, y - 12 + a + j, 12 - j * 2, 1, '#ffe14a'); T(f.name, clamp(f.x, 60, W - 60), y - 28 + a, '#fff', SM, 1, K); }
  });
  if (B.ring) { const g = B.ring, r = 26 + Math.max(0, 32 - g.t) * 2.3, y = 112; ctx.lineWidth = 3; ctx.strokeStyle = '#ffffffb0'; ctx.beginPath(); ctx.arc(g.f.x, y, 26, 0, 7); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = g.hit ? '#8a8a9a' : g.t >= 27 ? '#ffe14a' : '#ff5a7a'; ctx.beginPath(); ctx.arc(g.f.x, y, r, 0, 7); ctx.stroke(); }
  if (B.fx) { const t = B.fx.t; for (let i = 0; i < 14; i++) { const a = i * 2.4 + t * .1, heal = B.fx.k === 'heal' || B.fx.k === 'guard', cx = W / 2, cy = heal ? 190 : 112, r = heal ? 20 + i * 5 : t * 3 + i * 4; const x = cx + Math.cos(a) * r * 1.5, y = cy + Math.sin(a) * r * .6 - (heal ? t : 0); R(x - 1, y - 4, 2, 8, heal ? '#b8ffb0' : '#ffe99a'); R(x - 4, y - 1, 8, 2, heal ? '#b8ffb0' : '#ffe99a'); } }
  for (const p of B.pops) { const y = p.y - Math.min(22, Math.sin(Math.min(1, p.n / 16) * 1.9) * 24), o = p.big ? 26.667 : 16; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1.5]]) T(p.t, p.x + a, y + b, K, o, 1); T(p.t, p.x, y, p.c, o, 1); }
  // ステータス
  const x = 92, y = 172 + (B.hp <= 0 ? Math.sin(B.bgT * .8) * 2 : 0); box(x, y, 136, 46); T(myName(), x + 68, y + 4, '#ffd65a', SM, 1);
  if (B.shield) T('かばう', x + 100, y + 4, '#9ae0ff', SM);
  T('HP', x + 9, y + 17.5, '#ff9a9a', SM); drum(x + 28, y + 16, B.shown); T('きもち', x + 66, y + 17.5, '#9ac8ff', SM); T(String(me().pp), x + 126, y + 16, '#fff', 16, 2);
  R(x + 9, y + 36, 118, 3, '#3a3658'); R(x + 9, y + 36, 118 * clamp(B.shown / B.st.hp, 0, 1), 3, B.shown / B.st.hp < .3 ? '#ff5a5a' : '#6fe08a');
}
function drum(x, y, v) {       // 数字が縦にまわる表示
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, 32, 17); ctx.clip(); R(x, y, 32, 17, '#2a2648'); const fr = v - Math.floor(v); let carry = fr; const n = Math.floor(v);
  for (let i = 0; i < 3; i++) { const p = 10 ** i, d = Math.floor(n / p) % 10, X = x + 22 - i * 10; const k = carry; if (n >= p || i === 0 || k) { if (n >= p || i === 0) T(String(d), X, y - k * 17, '#fff'); if (k) T(String((d + 1) % 10), X, y + 17 - k * 17, '#fff'); } carry = d === 9 ? carry : 0; }
  ctx.restore();
}
