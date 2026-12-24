'use strict';
// ───────────── マップ（呼ばれるたびに物語の進み具合で組み立てる） ─────────────
const at = (...s) => s.includes(G.step);
const chap = () => +G.step[1];
const says = (name, ...t) => async () => { for (const x of t) await say(name, typeof x === 'function' ? x() : x); };

// 自動販売機・売店
async function vending(cur, name = '自動販売機', list) {
  const c = me(), u = HERO[G.hero].unit; list = list || Object.keys(ITEMS).filter(k => ITEMS[k].p[cur]);
  for (;;) {
    UI.dlg = { name, page: [`何を 買いますか？  所持金 ${c.money}${u}`], pos: 'bottom', n: 99, total: 1, t: 0 };
    const i = await menu(list.map(k => ({ t: ITEMS[k].t, r: ITEMS[k].p[cur] + u, dis: c.money < ITEMS[k].p[cur] || c.items.length >= 12 })), { w: 230, cw: 218, y: 14, desc: null }); UI.dlg = null; if (i < 0) return;
    c.money -= ITEMS[list[i]].p[cur]; c.items.push(list[i]); Snd.sfx('get'); toastItem(list[i]);
  }
}
const toastItem = k => { UI.toast = { text: `${ITEMS[k].t}を 手に入れた`, t: 0 }; };
// ポスト：セーブと回復
async function mailPost() {
  const r = await ask('ポスト', 'ここまでの できごとを 手紙に 書いて 投函しますか？\n（セーブして 元気になります）', ['書く', 'やめる']);
  if (r) return; const s = stats(); me().hp = s.hp; me().pp = s.pp; Snd.sfx('heal'); save(); await say('ポスト', 'コトン。\n手紙を 出したら 気分が スッキリした！\n（セーブしました）');
}
const addPost = (m, k, x, y) => { m.prop(k, x, y); m.spot('post', x, y, 1, 1, mailPost); };
const addVend = (m, x, y, cur) => { m.prop('vend', x, y, 1); m.spot('vend', x, y, 1, 1, () => vending(cur)); };
const read = (m, x, y, w, t) => m.spot('r' + x + y, x, y, w, 1, () => tell(t));
const box1 = (m, k, x, y, it) => { if (G.flags[k]) return; m.ents.push({ id: k, x: x * 16 + 8, y: y * 16 + 14, img: giftBox(.55), when: () => !G.flags[k], fix: 1, talk: async () => { if (!giveItem(it)) return tell('プレゼントの箱だ。\nでも 持ちものが いっぱいだ。'); G.flags[k] = 1; Snd.sfx('get'); await tell(`小さな箱を あけた。\n${ITEMS[it].t}が 入っていた！`); } }); };

function interior(id, name, w, h, o) {
  const m = new GameMap(id, w, h, o.floor || 'wood', { name, music: o.music || 'tokyo', outside: '#17152b' }), mx = Math.floor(w / 2);
  m.fill(0, h - 1, w, 1, 'void').fill(mx, h - 1, 1, 1, 'mat').wall(0, 0, w, 2).wall(0, h - 1, w, 1).wall(mx, h - 1, 1, 1, 0);
  m.after = p => { const c = o.wall || '#e8d3a8'; p.r(0, 0, w * 16, 32, c); for (let x = 0; x < w * 16; x += 12) p.r(x, 4, 4, 22, dk(c, .94)); p.r(0, 0, w * 16, 4, dk(c, .6)); p.r(0, 26, w * 16, 6, dk(c, .7)); if (o.after) o.after(p); };
  m.exit(mx, h - 1, 1, 1, { dir: 'down', ...o.exit }); return m;
}
const winArt = (p, x, night, snow) => { p.r(x - 2, 4, 36, 20, '#8a5830'); p.r(x, 6, 32, 16, night ? '#26305e' : '#a8dcf2'); if (night) { p.d(x + 5, 9, '#fff'); p.d(x + 22, 11, '#fff'); } else p.el(x + 12, 13, 7, 3, '#fff'); if (snow) p.r(x, 19, 32, 3, '#fff'); p.r(x + 15, 6, 2, 16, '#8a5830'); };

const MAPS = {
  // ── 東京 ──
  room() {
    const nt = chap() === 5, m = interior('room', `${N.haru}の部屋`, 13, 10, { wall: '#d8e0c0', exit: { to: 'tokyo', tx: 6, ty: 12 }, after: p => { winArt(p, 96, nt, 0); p.r(150, 5, 22, 18, '#fff'); p.r(150, 5, 22, 6, '#d3303a'); p.tx(nt ? '12' : '10', 153, 8, '#3a3f52'); } });
    m.prop('rug', 4, 7, 5, 3).prop('bed', 1, 4, 2, 3).prop('desk', 9, 3, 3, 2).prop('tv', 6, 2, 2, 1).prop('plant', 4, 2);
    m.spot('pc', 9, 2, 3, 2, async () => { if (at('c1_home')) return CH.callCanada(); await tell('パソコンだ。\n海外の友だちとも これひとつで 話せる。'); });
    m.spot('bed', 1, 2, 2, 3, async () => { const r = await ask('', 'ベッドで ひと休みする？', ['休む', 'やめる']); if (r) return; await fade(1); const s = stats(); me().hp = s.hp; me().pp = s.pp; Snd.sfx('heal'); await wait(40); await fade(0); await tell('すっかり 元気になった！'); });
    read(m, 6, 2, 2, 'テレビは いつも 天気予報ばかりだ。\n「全国的に おくれが 出るでしょう」'); return m;
  },
  tokyo() {
    const nt = chap() === 5, m = new GameMap('tokyo', 48, 38, 'pave', { name: nt ? '東京・12月24日の夜' : '東京・夕焼け台', music: nt ? 'tense' : 'tokyo', night: nt, xmas: nt, snow: nt ? 26 : 0 });
    m.fill(0, 15, 48, 3, 'road').fill(0, 16, 48, 1, 'lineH').fill(22, 0, 3, 38, 'road').fill(23, 0, 1, 38, 'lineV').fill(22, 15, 3, 3, 'road').fill(22, 13, 3, 2, 'zebV').fill(22, 18, 3, 2, 'zebV').fill(20, 15, 2, 3, 'zebH').fill(25, 15, 2, 3, 'zebH');
    const gr = 'autumn'; m.fill(1, 20, 19, 17, gr).fill(9, 19, 2, 18, 'path').fill(1, 27, 19, 2, 'path').fill(3, 30, 5, 4, 'water').wall(3, 30, 5, 4).fill(0, 0, 21, 4, gr).fill(26, 0, 22, 3, gr);
    m.bld(3, 4, 7, 8, { style: 'apt', c: '#e6d2b0', roof: '#7a8a9a', to: { to: 'room', tx: 6, ty: 8, dir: 'up', lock: () => at('c1_boss') && 'まだ 帰れない。\nさっきの あやしい男が 気になる。' } });
    m.bld(13, 5, 7, 7, { style: 'house', c: '#f0b8a0', roof: '#4a86a8' }); read(m, 16, 11, 1, 'となりの 田辺さんの家だ。\nカレーの いいにおいがする。');
    const shut = () => nt && 'もう シャッターが しまっている。\n今夜は 行くところが 決まっているはずだ。';
    m.bld(27, 3, 9, 9, { c: '#f2ead8', roof: '#b0586a', sign: 'デパート', signC: '#a83a62', to: { to: 'depa', tx: 7, ty: 9, dir: 'up', lock: shut } });
    m.bld(38, 5, 8, 7, { c: '#b9d8c0', roof: '#3d8a63', sign: '雑貨', signC: '#2f7a52', to: { to: 'zakka', tx: 5, ty: 7, dir: 'up', lock: shut } });
    m.bld(27, 20, 7, 7, { c: '#f7d98a', roof: '#d8583f', sign: 'おもちゃ', to: { to: 'toy', tx: 5, ty: 7, dir: 'up', lock: shut } });
    m.bld(36, 20, 10, 7, { style: 'post', c: '#f4efe6', roof: '#c8323a', sign: '郵便局', to: { to: 'postjp', tx: 6, ty: 8, dir: 'up', lock: () => !nt ? '郵便局だ。\n今は 用事がない。' : at('c5_notice') && 'まずは 家のポストを 見てみよう。' } });
    m.bld(28, 30, 12, 6, { style: 'brick', c: '#c4644a', roof: '#5a6072', sign: '夕焼け台駅', signC: '#22427a', to: { id: 'station', run: () => at('c5_station') ? CH.toStation() : null, lock: () => !at('c5_station') && '駅だ。\n今は 電車に 乗る用事がない。' } });
    addPost(m, 'postJP', 11, 12); addVend(m, 25, 12, 'jp'); addVend(m, 35, 27, 'jp'); m.prop('lamp', 1, 14).prop('lamp', 18, 14).prop('lamp', 27, 14).prop('lamp', 46, 14).prop('lamp', 12, 26).prop('lamp', 26, 28).prop('lamp', 41, 28).prop('lamp', 41, 36).prop('lamp', 20, 21);
    const tr = nt ? 'bare' : 'maple'; for (const [x, y] of [[2, 22], [6, 22], [14, 22], [17, 23], [2, 26], [15, 26], [12, 31], [15, 32], [18, 35], [12, 35], [2, 36], [6, 36], [1, 3], [12, 3], [20, 3], [37, 3], [46, 3], [26, 2]]) m.prop(tr, x, y);
    m.prop('fountain', 13, 30, 4, 2).prop('bench', 7, 24, 2).prop('sign', 11, 20).prop('carR', 14, 16, 0, 0).prop('sign', 37, 28); read(m, 11, 20, 1, '「夕焼け台公園」\n落ち葉を けって歩かないでください。\n（気持ちは わかります）'); read(m, 37, 28, 1, '↑ 郵便局　　↓ 夕焼け台駅');
    if (nt) { m.prop('xtree', 30, 28, 2); }
    m.npc('kenta', 10, 25, { id: 'kenta', when: () => at('c1_go'), talk: () => CH.consult() });
    m.npc('girl', 16, 28, { roam: 1, talk: says('風船の女の子', () => nt ? 'サンタさん いまごろ どのへんかな？' : 'ねえ しってる？\nカラスは 目があうと おこるんだよ。\nうしろから いけば へいき！') });
    m.npc('old', 12, 24, { talk: says('ベンチのおじいさん', () => nt ? '配達の人も 大変じゃのう。\nおこっても 荷物は はやく こんよ。\nていねいに 話すのが いちばんじゃ。' : 'バトルでは 輪が 重なった瞬間に\n決定ボタンを おすといいぞ。\nわしも 若いころは よく おした。') });
    m.npc('salary', 30, 13, { roam: 1, talk: says('会社員', () => nt ? 'ぼくは これから 残業さ…。\n同僚が ゾンビみたいな顔をしてたよ。' : 'HPの数字が まわりきる前なら\n大ダメージでも 助かるらしいよ。\n締め切り前と 同じだね。') });
    m.npc('granny', 33, 28, { roam: 1, talk: says('買いもの帰りのおばあさん', () => nt ? '冷えるねえ。\n自販機で カレーパンが 買えるんだよ。\nおかしな 自販機だねえ。' : '赤いポストに 手紙を出すとね\n気分が スッキリして\n元気に なれるんだよ。') });
    m.npc('boy', 40, 14, { roam: 1, talk: says('少年', () => nt ? 'けいたい持ってる大人って\nみんな 何か 追跡してるよね。' : '「とくぎ」は「きもち」を つかうんだ。\nきもちが たりないときは コーヒー！\n…ぼくは まだ 飲めないけど。') });
    m.ents.push({ id: 'tenbai', x: 20 * 16, y: 13 * 16 + 14, img: () => enemyMini('tenbai'), fix: 1, when: () => at('c1_boss'), talk: () => CH.tenbai(), reach: 26 });
    if (nt) { m.spot('mailbox', 7, 11, 2, 1, () => at('c5_notice') ? CH.notice() : tell('自分の部屋の 郵便受けだ。\nもう 何も 入っていない。')); m.foe('zangyo', 16, 13).foe('lights', 28, 18).foe(['zangyo', 'lights'], 33, 14).foe('drone', 13, 28).foe('lights', 44, 18).foe('zangyo', 39, 29).foe(['lights', 'lights'], 23, 26); box1(m, 'b5a', 4, 25, 'curry'); box1(m, 'b5b', 46, 29, 'kairo'); }
    else { m.foe('crow', 5, 28).foe('crow', 16, 34).foe(['crow', 'crow'], 24, 10).foe('receipt', 29, 18).foe('receipt', 42, 13).foe(['receipt', 'crow'], 26, 30).foe('drone', 44, 29).foe('receipt', 14, 13); box1(m, 'b1a', 18, 21, 'onigiri'); box1(m, 'b1b', 1, 34, 'curry'); box1(m, 'b1c', 44, 35, 'cracker'); }
    return m;
  },
  toy() { return shop('toy', 'おもちゃ屋', 'clerkF', '#f7d98a', { to: 'tokyo', tx: 30, ty: 27 }, () => CH.searchJP('toy')); },
  zakka() { return shop('zakka', '雑貨店', 'granny', '#c8dcc0', { to: 'tokyo', tx: 41, ty: 12 }, () => CH.searchJP('zakka'), 1); },
  depa() {
    const m = interior('depa', 'デパート', 15, 11, { floor: 'mall', wall: '#e6c8c8', exit: { to: 'tokyo', tx: 31, ty: 12 } });
    m.prop('counter', 5, 3, 5).prop('shelf', 0, 4, 3, 2).prop('shelf', 12, 4, 3, 2).prop('shelf', 0, 8, 3, 2).prop('shelf', 12, 8, 3, 2).prop('plant', 4, 2).prop('plant', 10, 2).prop('table', 4, 7, 2).prop('table', 9, 7, 2);
    m.wall(5, 2, 5, 1).npc('clerkM', 7, 2, { id: 'clerk', fix: 1, reach: 44, talk: () => CH.searchJP('depa') }).npc('lady', 10, 5, { roam: 1, talk: says('買いもの客', 'アメリカ限定って 言葉に 弱いのよね。\nわかるわ その気持ち。') }); return m;
  },
  postjp() {
    const m = interior('postjp', '夕焼け台郵便局', 13, 10, { floor: 'tile', wall: '#f0e6d8', music: 'tense', exit: { to: 'tokyo', tx: 40, ty: 27 }, after: p => { p.r(20, 5, 60, 18, '#c8323a'); p.tx('窓口', 34, 5, '#fff'); p.el(180, 14, 9, 9, '#fff'); p.ln(180, 14, 180, 8, K); p.ln(180, 14, 184, 16, K); } });
    m.prop('counter', 4, 4, 5).wall(4, 3, 5, 1).prop('boxes', 0, 3, 2, 2).prop('boxes', 10, 3, 3, 2).prop('boxes', 11, 6, 2, 2).prop('bench', 1, 7, 2).prop('plant', 0, 8);
    m.npc('post', 6, 3, { id: 'clerk', fix: 1, reach: 44, talk: () => at('c5_post') ? CH.counter() : say('局員', '無事に 見つかって 本当に よかったです。\nメリークリスマス！') }); return m;
  },
  // ── トロント ──
  liamhome() {
    const w4 = chap() === 4, m = interior('liamhome', `${N.liam}の家`, 13, 10, { wall: '#c8a888', music: 'toronto', exit: { to: 'toronto', tx: 6, ty: 13 }, after: p => { winArt(p, 90, 0, 1); p.r(160, 6, 24, 16, '#fff'); p.r(160, 6, 6, 16, '#d3303a'); p.r(178, 6, 6, 16, '#d3303a'); p.po([172, 9, 174, 13, 176, 12, 174, 17, 170, 17, 168, 12, 170, 13], '#d3303a'); } });
    m.prop('rug', 4, 7, 5, 3).prop('bed', 1, 4, 2, 3).prop('phone', 10, 2, 1).prop('tv', 6, 2, 2).prop('table', 10, 6, 2).prop('plant', 4, 2);
    m.spot('phone', 10, 2, 1, 1, () => at('c2_home') ? CH.callUSA() : at('c4_price') ? CH.price() : tell('電話だ。\n今は かける用事が ない。'));
    m.spot('bed', 1, 2, 2, 3, async () => { const s = stats(); me().hp = s.hp; me().pp = s.pp; Snd.sfx('heal'); await tell('ちょっと 横になったら 元気になった！'); });
    if (w4) m.ents.push({ id: 'parcel', x: 8 * 16 + 8, y: 5 * 16 + 14, img: giftBox(.7), fix: 1, talk: () => tell(`アメリカの ${N.jake}から 届いた プレゼントだ。\n大切に あずかっている。`), when: () => at('c4_price') });
    return m;
  },
  toronto() {
    const w4 = chap() === 4, m = new GameMap('toronto', 48, 38, 'snow', { name: w4 ? 'トロント・12月' : 'トロント・11月', music: 'toronto', snowy: 1, snow: w4 ? 70 : 24, wind: w4 ? -1.2 : 0, xmas: w4 });
    m.fill(0, 13, 48, 4, 'pavew').fill(0, 20, 48, 3, 'pavew').fill(18, 0, 7, 38, 'pavew').fill(0, 30, 48, 3, 'pavew').fill(0, 17, 48, 3, 'roadw').fill(0, 18, 48, 1, 'lineHw').fill(20, 0, 3, 38, 'roadw').fill(21, 0, 1, 38, 'lineVw').fill(20, 17, 3, 3, 'roadw').fill(12, 24, 5, 5, 'ice');
    m.bld(3, 6, 7, 7, { style: 'house', c: '#b5563e', roof: '#5a4a5a', to: { to: 'liamhome', tx: 6, ty: 8, dir: 'up', lock: () => at('c2_boss') && '家の前に 何か 大きなものがいる！' } });
    m.bld(27, 5, 8, 8, { c: '#e8c86a', roof: '#4a86a8', sign: 'TOYS', signC: '#2f5ca3', to: { to: 'ctoy', tx: 5, ty: 7, dir: 'up' } });
    m.bld(37, 4, 10, 9, { c: '#c8d4e0', roof: '#5a6a8a', sign: 'MALL', signC: '#a83a62', to: { to: 'cmall', tx: 7, ty: 9, dir: 'up' } });
    m.bld(3, 23, 7, 7, { c: '#d8b8d0', roof: '#7a4a8a', sign: 'GIFT', signC: '#7a4a8a', to: { to: 'cgift', tx: 5, ty: 7, dir: 'up' } });
    m.bld(34, 23, 10, 8, { style: 'post', c: '#f0ece4', roof: '#c8323a', sign: 'POST', signC: '#c8262e', to: { to: 'cpost', tx: 6, ty: 8, dir: 'up', lock: () => !w4 ? '郵便局だ。\n今は 送るものが ない。' : at('c4_price') ? '先に 金額を 確認しないと。' : at('c4_post') && !G.flags.blizzard && '入口が ふぶきで ふさがれている！' } });
    m.prop('tower', 13, 13, 2, 2); read(m, 13, 13, 2, '空に つきささりそうな 高い塔だ。\n首が いたい。');
    addPost(m, 'postCA', 11, 14); addVend(m, 25, 14, 'ca'); addVend(m, 32, 31, 'ca');
    for (const [x, y] of [[1, 5], [11, 4], [17, 5], [26, 3], [1, 22], [18, 25], [18, 29], [11, 24], [11, 29], [26, 25], [29, 24], [32, 26], [46, 24], [46, 29], [2, 35], [7, 36], [14, 35], [28, 36], [36, 35], [43, 36], [26, 21]]) m.prop('pine', x, y);
    m.prop('lamp', 2, 16).prop('lamp', 17, 16).prop('lamp', 35, 16).prop('lamp', 46, 16).prop('lamp', 26, 32).prop('carB', 30, 18, 0, 0).prop('bench', 13, 22, 2); if (w4) m.prop('xtree', 28, 32, 2);
    m.npc('lady', 30, 15, { roam: 1, talk: says('通行人', () => w4 ? 'この時期の配達は 時間がかかるわ。\n送るなら エクスプレス便よ。' : 'トロントへ ようこそ！\n11月でも りっぱに 寒いわよ。') });
    m.npc('boy', 14, 27, { roam: 1, talk: says('スケートの少年', '氷の上は すべる…って 思った？\nぼくは すべらない くつなんだ。') });
    m.npc('old', 24, 34, { talk: says('散歩の老人', () => w4 ? '郵便局の前に えらそうな雪男が おる。\n「おくれこそ 冬の楽しみ」じゃと。\nだれかに やとわれた 顔じゃった。' : '最近 リスが いばっておってな。\nどんぐりの 取り立てが きびしいんじゃ。') });
    m.ents.push({ id: 'moose', x: 7 * 16, y: 14 * 16 + 14, img: () => enemyMini('moose'), fix: 1, reach: 28, when: () => at('c2_boss'), talk: () => CH.moose() });
    m.ents.push({ id: 'blizzard', x: 38 * 16 + 8, y: 31 * 16 + 14, img: () => enemyMini('blizzard'), fix: 1, reach: 28, when: () => at('c4_post') && !G.flags.blizzard, talk: () => CH.blizzard() });
    if (w4) { m.foe('gust', 15, 15).foe(['gust', 'skateman'], 28, 21).foe('gust', 40, 21).foe('skateman', 14, 31).foe(['syrup', 'gust'], 23, 28).foe('gust', 34, 34); box1(m, 'b4a', 17, 23, 'poutine'); box1(m, 'b4b', 46, 34, 'kairo'); }
    else { m.foe('squirrel', 16, 21).foe('squirrel', 33, 15).foe(['squirrel', 'squirrel'], 24, 9).foe('skateman', 14, 25).foe('skateman', 30, 28).foe('syrup', 44, 21).foe(['syrup', 'squirrel'], 14, 32).foe('syrup', 40, 33); box1(m, 'b2a', 16, 9, 'cookie'); box1(m, 'b2b', 30, 34, 'poutine'); box1(m, 'b2c', 46, 21, 'cocoa'); }
    return m;
  },
  ctoy() { return shop('ctoy', 'トロントのおもちゃ屋', 'clerkM', '#e8d898', { to: 'toronto', tx: 30, ty: 13 }, () => CH.searchCA('ctoy'), 0, 'toronto'); },
  cgift() { return shop('cgift', 'ギフトショップ', 'lady', '#dcc4d8', { to: 'toronto', tx: 6, ty: 30 }, () => CH.searchCA('cgift'), 1, 'toronto'); },
  cmall() {
    const m = interior('cmall', 'トロントのモール', 15, 11, { floor: 'mall', wall: '#c8d4e0', music: 'toronto', exit: { to: 'toronto', tx: 41, ty: 13 } });
    m.prop('counter', 5, 3, 5).wall(5, 2, 5, 1).prop('shelf', 0, 4, 3, 2).prop('shelf', 12, 4, 3, 2).prop('fountain', 1, 8, 4, 2).prop('kiosk', 11, 8, 4, 2).prop('plant', 4, 2).prop('plant', 10, 2);
    m.npc('clerkF', 7, 2, { id: 'clerk', fix: 1, reach: 44, talk: () => CH.searchCA('cmall') }).npc('punk', 9, 6, { roam: 1, talk: says('パンクな若者', 'モールの中は あったかくて サイコーだぜ。\nあと フードコートの ポテトな。') }); return m;
  },
  cpost() {
    const m = interior('cpost', 'トロント郵便局', 13, 10, { floor: 'tileR', wall: '#e8d8d0', music: 'toronto', exit: { to: 'toronto', tx: 38, ty: 31 }, after: p => { p.r(20, 5, 90, 18, '#c8262e'); p.tx('EXPRESS', 37, 5, '#fff'); } });
    m.prop('counter', 4, 4, 5).wall(4, 3, 5, 1).prop('boxes', 0, 3, 2, 2).prop('boxes', 10, 3, 3, 2).prop('bench', 1, 7, 2); m.npc('postCA', 6, 3, { id: 'clerk', fix: 1, reach: 44, talk: () => CH.ship() }); return m;
  },
  // ── アメリカ ──
  jakehome() {
    const m = interior('jakehome', `${N.jake}の家`, 13, 10, { wall: '#a8c4d8', floor: 'wood', music: 'usa', exit: { to: 'ustown', tx: 7, ty: 12 }, after: p => { winArt(p, 90, 0, 0); p.r(150, 5, 34, 18, '#d3303a'); for (let i = 1; i < 6; i += 2) p.r(150, 5 + i * 3, 34, 3, '#fff'); p.r(150, 5, 14, 9, '#2f5ca3'); } });
    m.prop('rug', 4, 7, 5, 3).prop('bed', 1, 4, 2, 3).prop('tv', 6, 2, 2).prop('shelf', 9, 3, 3, 2).prop('plant', 4, 2); read(m, 6, 2, 2, '「発売日！ 限定プレゼント 本日解禁！」\nCMが 5分おきに 流れている。');
    m.spot('bed', 1, 2, 2, 3, async () => { const s = stats(); me().hp = s.hp; me().pp = s.pp; Snd.sfx('heal'); await tell('5分だけ 寝た！ カンペキ！'); }); return m;
  },
  ustown() {
    const m = new GameMap('ustown', 54, 36, 'desert', { name: 'アメリカ・サニーフィールド', music: 'usa' });
    m.fill(0, 12, 54, 2, 'pave').fill(0, 17, 54, 2, 'pave').fill(14, 0, 7, 36, 'pave').fill(0, 14, 54, 3, 'road').fill(0, 15, 54, 1, 'lineH').fill(16, 0, 3, 36, 'road').fill(17, 0, 1, 36, 'lineV').fill(16, 14, 3, 3, 'road').fill(16, 12, 3, 2, 'zebV').fill(16, 17, 3, 2, 'zebV').fill(22, 29, 30, 3, 'pave').fill(22, 32, 30, 4, 'road');
    for (let x = 23; x < 52; x += 3) m.fill(x, 33, 1, 3, 'park'); m.fill(1, 1, 12, 3, 'grass').fill(2, 21, 11, 13, 'grass');
    m.bld(4, 4, 8, 8, { style: 'house', c: '#f4efe2', roof: '#4a86a8', to: { to: 'jakehome', tx: 6, ty: 8, dir: 'up' } });
    m.bld(23, 4, 8, 8, { c: '#f2b8c0', roof: '#c8485a', sign: 'TOYS', signC: '#d3303a', to: { to: 'utoy', tx: 5, ty: 7, dir: 'up' } });
    m.bld(34, 5, 10, 7, { c: '#bfe0e6', roof: '#c8323a', sign: 'DINER', signC: '#d8583f', to: { to: 'udiner', tx: 6, ty: 8, dir: 'up' } });
    m.bld(24, 19, 22, 10, { c: '#f0dcb0', roof: '#8a5a3a', sign: 'MEGA MALL', signC: '#2f5ca3', d: 18, to: { to: 'umall', tx: 13, ty: 18, dir: 'up', lock: () => !at('c3_mall', 'c3_mall2') && '入口は 大行列だ。\n何か 手がかりが ないと 探しきれない。\n先に 町の店を まわろう。' } });
    addPost(m, 'postUS', 13, 13); addVend(m, 32, 12, 'us'); addVend(m, 22, 29, 'us');
    for (const [x, y] of [[2, 3], [12, 3], [2, 13], [21, 11], [45, 11], [52, 11], [21, 20], [21, 27], [48, 21], [48, 28], [14, 33], [3, 23], [12, 24], [3, 33], [12, 32]]) m.prop('palm', x, y); for (const [x, y] of [[48, 4], [51, 7], [50, 24], [47, 25], [22, 23]]) m.prop('cactus', x, y);
    m.prop('fountain', 5, 28, 4, 2).prop('carR', 25, 34, 3, 1).prop('carB', 31, 34, 3, 1).prop('carY', 40, 34, 3, 1).prop('carB', 46, 34, 3, 1).prop('carY', 40, 15, 0, 0).prop('sign', 22, 18); read(m, 22, 18, 1, '「メガモール ↓\n世界で いちばん 出口が わからない店」');
    m.npc('girl', 8, 25, { roam: 1, talk: says('なわとびの女の子', 'ドーナツに 「穴あいてるよ」って\n言っちゃダメ。\nすっごく おこるから。') }); m.npc('old', 28, 13, { talk: says('カウボーイ風の老人', '今日は みんな 目が血走っとる。\n例の 限定プレゼントの 発売日だからな。') });
    m.npc('punk', 38, 30, { roam: 1, talk: says('行列の人', 'モールの奥に 「セールキング」が いる。\n最後の1個は いつも あいつの ものさ。') }); m.npc('nurse', 10, 18, { roam: 1, talk: says('ジョギング中の人', '「ぼうぎょ」は だいじよ。\n敵が 力をためたら とくにね！') });
    m.foe('cart', 24, 13).foe('donut', 14, 19).foe(['donut', 'flyer'], 30, 18).foe('flyer', 46, 13).foe('cart', 35, 31).foe(['cart', 'cart'], 27, 31).foe('flyer', 15, 26).foe('donut', 50, 18); box1(m, 'b3a', 1, 34, 'hotdog'); box1(m, 'b3b', 52, 3, 'cracker'); return m;
  },
  utoy() { return shop('utoy', 'トイショップ', 'boy', '#f2c4c8', { to: 'ustown', tx: 26, ty: 12 }, () => CH.searchUS('utoy'), 0, 'usa', 1); },
  udiner() {
    const m = interior('udiner', 'ダイナー', 13, 10, { floor: 'tileR', wall: '#bfe0e6', music: 'usa', exit: { to: 'ustown', tx: 38, ty: 12 } });
    m.prop('counter', 4, 3, 5).wall(4, 2, 5, 1).prop('table', 1, 5, 2).prop('table', 1, 8, 2).prop('table', 10, 5, 2).prop('table', 10, 8, 2); m.npc('clerkF', 6, 2, { id: 'clerk', fix: 1, reach: 44, talk: () => CH.searchUS('udiner') }).npc('salary', 9, 6, { fix: 1, dir: 'right', talk: says('常連客', 'コーヒーの おかわりは 無料。\n思いやりも 無料さ。') }); return m;
  },
  umall() {
    const m = interior('umall', 'メガモール', 27, 20, { floor: 'mall', wall: '#e0c8a0', music: 'usa', exit: { to: 'ustown', tx: 34, ty: 29 }, after: p => { for (let x = 20; x < 420; x += 80) { p.r(x, 5, 52, 18, '#d3303a'); p.tx('SALE', x + 10, 5, '#fff'); } } });
    for (const y of [6, 10, 14]) for (const x of [1, 5, 9, 15, 19, 23]) m.prop((x + y) % 3 ? 'shelfE' : 'shelf', x, y, 3, 2); m.prop('fountain', 12, 12, 3, 2).prop('plant', 0, 18).prop('plant', 26, 18); addVend(m, 25, 2, 'us');
    m.npc('clerkM', 10, 17, { talk: says('へとへとの店員', '開店3分で 棚が からっぽです…。\n奥の王さまを なんとかして…。') });
    m.ents.push({ id: 'saleking', x: 13 * 16 + 8, y: 4 * 16 + 4, img: () => enemyMini('saleking'), fix: 1, reach: 30, when: () => !G.flags.saleking, talk: () => CH.saleking() }); m.ents.push({ id: 'lastgift', x: 13 * 16 + 8, y: 2 * 16 + 14, img: giftBox(.7), fix: 1, reach: 30, when: () => at('c3_mall', 'c3_mall2'), talk: () => G.flags.saleking ? CH.gotGift() : null });
    m.foe('cart', 4, 12).foe(['flyer', 'cart'], 20, 12).foe('donut', 13, 9).foe('flyer', 24, 16).foe(['donut', 'donut'], 4, 8).foe('cart', 21, 8); box1(m, 'b3c', 1, 17, 'cola'); box1(m, 'b3d', 25, 8, 'hotdog'); return m;
  },
  // ── 東京駅 ──
  station() {
    const m = new GameMap('station', 40, 26, 'plaza', { name: '東京駅・丸の内広場', music: 'station', night: 1, snow: 34, xmas: 1 }); m.put(stationArt(1), 110, 11 * 16).wall(6, 1, 28, 10); for (let x = 130; x < 520; x += 70) m.lights.push([x, 150, 60]); m.lights.push([320, 160, 90]);
    m.fill(17, 11, 6, 15, 'pavew').fill(2, 13, 9, 8, 'autumn').fill(29, 13, 9, 8, 'autumn'); for (const [x, y] of [[3, 14], [7, 14], [4, 19], [9, 18], [31, 14], [35, 14], [33, 19], [36, 18]]) m.prop('bare', x, y); for (const [x, y] of [[15, 14], [24, 14], [15, 20], [24, 20]]) m.prop('lamp', x, y);
    m.prop('xtree', 26, 16, 2).prop('bench', 12, 22, 2).prop('bench', 26, 22, 2); m.npc('kentaW', 20, 13, { id: 'kenta', talk: () => CH.handoff() }); m.npc('lady', 11, 23, { roam: 1, talk: says('待ちあわせの人', '東京駅の屋根って\nケーキみたいで おいしそう。') }); m.npc('salary', 28, 23, { roam: 1, talk: says('出張帰りの人', '今日は どの電車も おくれぎみだって。\nなんだか いやな感じだよ。') }); m.npc('santa', 8, 23, { talk: says('休憩中のサンタ', 'きみも 配達かい？\nおたがい あと少し がんばろう。') }); return m;
  },
  // ── 電車 ──
  train1() { return trainCar(1, m => { m.npc('granny', 6, 4, { fix: 1, talk: says('席のおばあさん', '大事そうな箱だねえ。\nだれに あげるのかい？ うふふ。') }); m.npc('salary', 17, 6, { talk: says('立っている乗客', 'この電車 さっきから\n同じ駅を 2回 通ったような…。') }); m.foe('sleeper', 13, 5).foe('strap', 24, 5); }); },
  train2() { return trainCar(2, m => { m.npc('girl', 9, 4, { fix: 1, talk: says('旅行中の女の子', 'せんとうの車りょうから\nガハハって 声がするの。') }); m.npc('santa', 20, 6, { talk: says('帰り道のサンタ', '疲れたろう。これを どうぞ。\n…おや もう 元気そうだね。') }); m.foe(['strap', 'strap'], 14, 5).foe(['sleeper', 'strap'], 26, 5); box1(m, 'b6a', 18, 4, 'kairo'); }); },
  train3() { return trainCar(3, m => { m.ents.push({ id: 'chien', x: 26 * 16, y: 5 * 16 + 14, img: () => enemyMini('chien'), fix: 1, reach: 34, talk: () => CH.lastBoss() }); m.spot('bossline', 22, 4, 1, 3, () => CH.lastBoss()); m.spots[m.spots.length - 1].step = () => at('c6_train'); box1(m, 'b6b', 4, 4, 'curry'); box1(m, 'b6c', 6, 6, 'coffee'); }); },
  // ── 千葉 ──
  chiba() {
    const m = new GameMap('chiba', 34, 28, 'plaza', { name: '千葉駅前', music: 'station', night: 1, snow: 40, xmas: 1 }); m.bld(2, 1, 13, 8, { style: 'brick', c: '#d8dce8', roof: '#5a6a8a', sign: '千葉駅', signC: '#2f5ca3' }).bld(20, 2, 11, 7, { c: '#e8c8b0', roof: '#a8583f', sign: 'ケーキ', signC: '#c0487a' });
    m.fill(0, 9, 34, 2, 'pavew').fill(14, 11, 6, 17, 'pavew').fill(2, 15, 9, 9, 'autumn').fill(23, 15, 9, 9, 'autumn'); m.prop('xtree', 16, 17, 2); m.objs.forEach(o => { if (o.img === prop('xtree')) { o.img = cached('bigtree', () => mk(120, 190, p => { p.g.imageSmoothingEnabled = false; p.g.drawImage(prop('xtree'), 0, 0, 120, 190); })); o.x = 17 * 16 - 60; o.y = o.base - 190; } }); m.lights.push([17 * 16, 14 * 16, 120]);
    for (const [x, y] of [[3, 16], [8, 17], [4, 22], [9, 22], [24, 16], [30, 17], [25, 22], [30, 22]]) m.prop('bare', x, y); for (const [x, y] of [[12, 13], [21, 13], [12, 20], [21, 20], [12, 26], [21, 26]]) m.prop('lamp', x, y); m.prop('bench', 12, 23, 2).prop('bench', 20, 23, 2);
    m.npc('misaki', 17, 21, { id: 'misaki', talk: () => CH.ending() }); m.npc('boy', 7, 25, { roam: 1, talk: says('少年', 'あのツリーの下で 待ってる お姉さん\n何回も 時計 見てたよ。') }); m.npc('lady', 27, 25, { roam: 1, talk: says('通行人', 'いい夜ね。\n間に合う人の 顔をしてるわ あなた。') });
    m.front = () => { const y = 176, X = (Game.t * .7) % 760 - 110; for (let x = 40; x < 540; x += 160) R(x, 134, 5, 42, '#5a6478'); R(0, 128, 544, 7, '#7a8498'); R(0, 135, 544, 2, '#4a5268'); ctx.fillStyle = '#e8ecf4'; ctx.fillRect(X, 138, 92, 22); R(X, 152, 92, 3, '#3d9ad8'); for (let i = 0; i < 6; i++) R(X + 5 + i * 14, 141, 10, 8, '#ffe9a0'); R(X + 16, 134, 8, 5, '#4a5268'); R(X + 66, 134, 8, 5, '#4a5268'); };
    return m;
  },
};
function shop(id, name, clerk, wall, exit, talk, alt, music = 'tokyo', empty) {
  const m = interior(id, name, 11, 9, { wall, music, exit, floor: alt ? 'wood' : 'tile' }), s = empty ? 'shelfE' : 'shelf';
  m.prop('counter', 3, 3, 5).wall(3, 2, 5, 1).prop(s, 0, 4, 3, 2).prop(s, 8, 4, 3, 2).prop(alt ? 'table' : s, 0, 7, alt ? 2 : 3, alt ? 1 : 2).prop(alt ? 'plant' : s, alt ? 10 : 8, 7, alt ? 1 : 3, alt ? 1 : 2);
  m.npc(clerk, 5, 2, { id: 'clerk', fix: 1, reach: 44, talk }); return m;
}
function trainCar(n, f) {
  const m = new GameMap('train' + n, 34, 9, 'train', { name: `千葉行き ${n}両目`, music: 'train', outside: '#0b0a16' }); m.wall(0, 0, 34, 4).wall(0, 7, 34, 2).fill(0, 7, 34, 2, 'void');
  m.after = p => { p.r(0, 0, 544, 56, '#e8e2d0'); p.r(0, 0, 544, 5, '#8f97a8'); p.r(0, 50, 544, 6, '#b8b09a'); for (let x = 0; x < 5; x++) { const X = 14 + x * 108; p.g.clearRect(X, 14, 66, 26); p.r(X - 2, 12, 70, 2, '#8f97a8'); p.r(X - 2, 40, 70, 2, '#8f97a8'); p.r(X + 32, 14, 2, 26, '#8f97a8'); p.r(X + 78, 8, 22, 48, '#aab4c6'); p.r(X + 88, 8, 2, 48, '#7a8498'); p.g.clearRect(X + 80, 14, 7, 20); p.g.clearRect(X + 91, 14, 7, 20); p.im(prop('seat'), X - 16, 44); } for (let x = 6; x < 540; x += 18) { p.r(x, 5, 1, 7, '#f4f0e2'); p.r(x - 2, 11, 5, 4, '#f4f0e2'); p.r(x - 1, 12, 3, 2, '#8a8f9f'); } p.r(0, 112, 544, 5, '#8f97a8'); };
  for (const x of [5, 12, 19]) m.put(prop('pole'), x * 16 + 14, 4 * 16 + 10);
  m.back = (ox) => { R(0, 40, W, 60, '#141a3a'); for (let i = 0; i < 46; i++) { const h = 10 + i * 37 % 26, sp = .8 + i % 3 * .5, x = ((i * 41 - Game.t * sp) % 420 + 420) % 420 - 50; R(x, 82 + 26 - h, 26, h + 10, ['#1f2850', '#2a3562', '#222c58'][i % 3]); for (let k = 0; k < 4; k++) R(x + 4 + k * 5, 86 + 26 - h + (k * 5 + i) % 7, 2, 2, '#ffd98a'); } const p = ((-Game.t * 6) % 500 + 500) % 500 - 60; R(p, 40, 4, 80, '#3a4470'); for (let i = 0; i < 20; i++) R((i * 47 - Game.t * 3 + 9999) % 330 - 5, 74 + i * 13 % 40, 2, 1, '#fff'); };
  if (n < 3) m.exit(33, 4, 1, 3, { to: 'train' + (n + 1), tx: 2, ty: 5, dir: 'right' }); if (n > 1) m.exit(0, 4, 1, 3, { to: 'train' + (n - 1), tx: 31, ty: 5, dir: 'left' }); f(m); return m;
}
