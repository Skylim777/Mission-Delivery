'use strict';
// ───────────── 物語 ─────────────
const DEFN = { haru: 'ハル', kenta: 'ケンタ', misaki: 'ミサキ', liam: 'リアム', jake: 'ジェイク' };
const N = {}; for (const k in DEFN) Object.defineProperty(N, k, { get: () => (G.names && G.names[k]) || DEFN[k] });
let G = newGame();
function newGame() {
  const c = (lv, money, items) => ({ lv, exp: 0, hp: 999, pp: 999, money, items });
  const g = { v: 1, names: {}, step: 'c1_go', hero: 'haru', flags: {}, map: 'room', x: 0, y: 0, dir: 'down', resume: null, fails: 0, time: 0,
    chars: { haru: c(1, 500, ['onigiri', 'onigiri', 'coffee']), liam: c(3, 25, ['cookie', 'cookie', 'cocoa']), jake: c(5, 30, ['hotdog', 'hotdog', 'cola', 'cracker']), kenta: c(11, 3000, ['curry', 'curry', 'curry', 'coffee', 'coffee', 'kairo', 'cracker']) } };
  return g;
}
function initVitals(id, lv) { const c = G.chars[id]; if (lv && c.lv < lv) { c.lv = lv; c.exp = 0; } const s = stats(id); c.hp = s.hp; c.pp = s.pp; }
const heroLook = () => G.hero === 'haru' ? (chap() >= 5 ? 'haruW' : 'haru') : G.hero === 'kenta' ? 'kentaW' : G.hero;

// 目的。at(map) は、そのマップで向かう場所（exit:行き先 / npc:id / spot:id）
const nav = (home, inner) => m => inner[m] || (m === home ? null : 'exit:');
const seek = (home, list) => m => { const k = list.find(k => !G.flags[k]); if (m === home) return k ? 'exit:' + k : null; if (list.includes(m) && !G.flags[m]) return 'npc:clerk'; return 'exit:'; };
const STEPS = {
  c1_go: { t: () => `公園で ${N.kenta}に会う`, at: nav('tokyo', { tokyo: 'npc:kenta' }) },
  c1_shops: { t: () => `3つの店で プレゼントを探す（${cnt(JP)}/3）`, at: seek('tokyo', ['toy', 'depa', 'zakka']) },
  c1_boss: { t: () => 'あやしい男を 調べる', at: nav('tokyo', { tokyo: 'npc:tenbai' }) },
  c1_home: { t: () => `家のパソコンで ${N.liam}に連絡する`, at: nav('tokyo', { tokyo: 'exit:room', room: 'spot:pc' }) },
  c2_shops: { t: () => `トロントの店で 探す（${cnt(CA)}/3）`, at: seek('toronto', ['ctoy', 'cmall', 'cgift']) },
  c2_boss: { t: () => '家の前の 大きなものを 調べる', at: nav('toronto', { toronto: 'npc:moose' }) },
  c2_home: { t: () => '家の電話で アメリカの友だちに聞く', at: nav('toronto', { toronto: 'exit:liamhome', liamhome: 'spot:phone' }) },
  c3_shops: { t: () => `町の店で 探す（${cnt(US)}/2）`, at: seek('ustown', ['utoy', 'udiner']) },
  c3_mall: { t: () => 'メガモールの奥へ 行く', at: nav('ustown', { ustown: 'exit:umall', umall: 'npc:saleking' }) },
  c3_mall2: { t: () => 'プレゼントを 手に入れる', at: nav('ustown', { ustown: 'exit:umall', umall: 'npc:lastgift' }) },
  c4_price: { t: () => `電話で ${N.haru}と 金額を確認する`, at: nav('toronto', { toronto: 'exit:liamhome', liamhome: 'spot:phone' }) },
  c4_post: { t: () => '郵便局から エクスプレス便で送る', at: m => m === 'toronto' ? (G.flags.blizzard ? 'exit:cpost' : 'npc:blizzard') : m === 'cpost' ? 'npc:clerk' : 'exit:' },
  c5_notice: { t: () => '家の郵便受けを 調べる', at: nav('tokyo', { tokyo: 'spot:mailbox' }) },
  c5_post: { t: () => '不在票を持って 郵便局へ', at: nav('tokyo', { tokyo: 'exit:postjp', postjp: 'npc:clerk' }) },
  c5_station: { t: () => `駅へ。東京駅で ${N.kenta}に渡す`, at: nav('tokyo', { tokyo: 'exit:station', station: 'npc:kenta' }) },
  c6_train: { t: () => '先頭車両へ すすむ', at: m => ({ train1: 'exit:train2', train2: 'exit:train3', train3: 'npc:chien' })[m] },
  c6_chiba: { t: () => `${N.misaki}に プレゼントを渡す`, at: nav('chiba', { chiba: 'npc:misaki' }) },
};
const JP = ['toy', 'depa', 'zakka'], CA = ['ctoy', 'cmall', 'cgift'], US = ['utoy', 'udiner'];
const cnt = l => l.filter(k => G.flags[k]).length;
function setStep(s) { G.step = s; G.dirty = 1; }
function afterRun() { if (Game.busy || Game.mode !== 'field') return; if (G.dirty) { G.dirty = 0; autosave(); toast(STEPS[G.step].t()); } }
// 章のはじまり
async function begin(hero, lv, step, map, x, y, big, small, dir = 'down') {
  G.hero = hero; initVitals(hero, lv); setStep(step); await card(big, small); await fade(1, 16); loadMap(map, x, y, dir); G.resume = null; await fade(0, 20);
}

const CH = {
  // ══ プロローグ ══
  async prologue() {
    await card('10月の ある日', '東京・夕焼け台');
    await scene(houseIn(1, t => { calendar(136, 24, '10月', '12'); B2('haru', t < 200 ? 'normal' : 'shock', 200, 60); if (t % 70 < 36) { R(140, 128, 24, 34, K); R(142, 130, 20, 30, '#58b3dd'); T('♪', 166, 116, '#ffd65a'); } else { R(140, 130, 24, 34, K); R(142, 132, 20, 30, '#58b3dd'); } }), { music: 'talk' });
    await cap(`${N.haru}は ごくふつうの 会社員。\nのんびり 夜を すごしていた。`); Snd.sfx('phone'); await wait(60); await cap('そこへ めずらしい相手から 電話がきた。');
    await say(N.kenta, `もしもし ${N.haru}？ ひさしぶり！\nちょっと 大事な相談が あるんだ。`); await say(N.haru, `数十年来の友人 ${N.kenta}。\nこの声は…… 本気の声だ。`); await say(N.kenta, 'あした 夕焼け台公園に 来てくれないか？');
    initVitals('haru'); G.resume = null; await fade(1); setStep('c1_go'); loadMap('room', 6, 6, 'down'); await fade(0, 24);
    await tell('よく朝。'); await say(N.haru, `よし 公園へ 行こう。\n${N.kenta}が 待っている。`);
    await tell('【そうさ】\n移動：矢印キー　決定：Z　もどる：X\nXを おしながら 移動で ダッシュ。');
    await tell('Cキーで メニュー。\n黄色い矢印が 次の目的地です。\nスマホは 画面のボタンで あそべる。');
  },
  // ══ 第1章 ══
  async consult() {
    const L = N.kenta; await say(L, `おお ${N.haru}！ 来てくれたか！`);
    const park = (a, b, th) => t => { sky('#f2b27a', '#f8dca8'); skyline('tokyo', 0, W, 130, 0); R(0, 128, W, 96, '#b3b766'); for (let i = 0; i < 26; i++) { const y = (i * 37 + t * .5) % 170; R((i * 61 + Math.sin(t / 30 + i) * 12 + 330) % W, y, 4, 3, i % 2 ? '#e2803a' : '#d9a53a'); } B2('haru', a, 34, 76); B2('kenta', b, 210, 76, 1); if (th) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(160, 46, 58, 36, 0, 0, 7); ctx.fill(); R(208, 74, 8, 6, '#fff'); R(218, 82, 5, 4, '#fff'); th(t); } };
    await scene(park('normal', 'normal'), { music: 'talk' });
    await say(L, 'じつは 11月中旬に アメリカ限定で\n発売される プレゼントが あってさ。'); await scene(park('shock', 'happy', () => big(giftBox(1), 160, 74, 1.4)), { out: 8 });
    await say(L, 'それを 何とか 手に入れられないかな？'); await say(N.haru, 'アメリカ限定!?\nなんで また そんなものを。'); await scene(park('normal', 'love', () => ctx.drawImage(bust('misaki', 'happy'), 6, 0, 64, 74, 129, 9, 64, 72)), { out: 8 });
    await say(L, `彼女の ${N.misaki}が ずっと ほしがってるんだ。\nクリスマスまでに わたして\n喜ばせたいんだよ。`); await scene(park('happy', 'sad'), { out: 8 });
    await say(L, 'たのむ！ こんなこと たのめるの\nおまえしか いないんだ！'); await say(N.haru, '……わかった。 ひと肌 脱ごう！'); Snd.sfx('level');
    await cap('こうして 「デリバリー大作戦」が はじまった。'); await fade(1); Game.mode = 'field'; Snd.play('tokyo'); await fade(0);
    await say(N.haru, 'まずは 町の店を まわってみよう。\nデパート 雑貨店 おもちゃ屋の 3つだ。'); setStep('c1_shops');
  },
  async searchJP(k) {
    const nm = { toy: '店員', depa: 'デパートの店員', zakka: '雑貨店のおばあさん' }[k];
    if (chap() === 1 && G.step === 'c1_shops' && !G.flags[k]) {
      await say(N.haru, 'アメリカ限定の プレゼントを さがしてて…'); if (k === 'toy') { await say(nm, 'あー！ あれですね！\n日本では 発売予定が ないんですよ。'); await say(nm, 'かわりに この「しゃべる大根」は どうです？'); await say(N.haru, '……えんりょします。'); }
      if (k === 'depa') { await say(nm, 'お客様 7階の 輸入品売り場にも\n9階の 夢売り場にも ございません。'); await say(N.haru, '夢売り場が あるんだ…。'); }
      if (k === 'zakka') { await say(nm, 'アメリカ？ うちは となり町のものも\nめったに 入らないよ。'); await say(nm, 'でも 人のために さがしてるんだろ。\nこれ 持っておいき。'); if (giveItem('curry')) { Snd.sfx('get'); await tell('カレーパンを もらった！'); } }
      G.flags[k] = 1; G.dirty = 1; if (cnt(JP) === 3) { setStep('c1_boss'); await say(N.haru, '日本じゃ 見つからないか…。\nん？ 大通りに あやしい男が いるぞ。'); } return;
    }
    await say(nm, chap() === 1 && G.step === 'c1_go' ? 'いらっしゃいませ！\nプレゼントを おさがしの 顔ですね。' : { toy: '「しゃべる大根」 きのう 1本 売れました！', depa: '夢売り場は 本日 売り切れです。', zakka: '見つかると いいねえ。' }[k]);
  },
  async tenbai() {
    await say('あやしい男', 'へっへっへ… アメリカ限定の あれを\nおさがしかい？'); await say('あやしい男', 'まだ 発売前だが ここに 1個だけ あるぜ。\n特別価格 98万円！'); await say(N.haru, 'その箱 「メイド・イン・オレんち」って\n書いてあるけど。'); await say('あやしい男', '…………見たな!?');
    if (await battle('tenbai') !== 'win') return; await say('テンバイヤー', 'ちくしょう！ 大王さまに 言いつけてやる！'); await say(N.haru, '大王さま…？ なんのことだ。\nそれより 海外の友だちを たよってみよう。\n家の パソコンで 連絡だ！'); setStep('c1_home');
  },
  async callCanada() {
    await tell('パソコンを つけて カナダの友だちに\n電話を かけた。'); Snd.sfx('phone'); await wait(50);
    const sc = (a, b) => phoneSplit({ city: 'tokyo', look: 'haru', mood: a, tag: '東京 夜9時' }, { city: 'toronto', look: 'liam', mood: b, tag: 'トロント 朝8時', snow: 1 });
    await scene(sc('normal', 'happy'), { music: 'talk' }); await say(N.liam, `ヘイ ${N.haru}！ ひさしぶり！\n日本は 夜だろ？ どうした？`); await say(N.haru, `友だちの 彼女への プレゼントを さがしててさ。\nカナダでは 発売されないかな？`); await scene(sc('normal', 'normal'), { out: 6 });
    await say(N.liam, 'ウーン きいたこと ないなあ。\nでも まかせて！ 町の店を 調べてみるよ！'); await scene(sc('happy', 'happy'), { out: 6 }); await say(N.haru, 'ありがとう！ 恩に着る！'); await say(N.liam, 'オンニキル？ ……あったかそうな服だね！');
    await begin('liam', 3, 'c2_shops', 'liamhome', 6, 6, `第2章　${N.liam}`, 'カナダ・トロント　11月'); await say(N.liam, 'さあて 店を 3つ まわろう。\nTOYSと MALLと GIFTだ。');
  },
  // ══ 第2章 ══
  async searchCA(k) {
    const nm = { ctoy: 'おもちゃ屋の店員', cmall: 'モールの店員', cgift: 'ギフトショップの店員' }[k];
    if (G.step === 'c2_shops' && !G.flags[k]) {
      await say(N.liam, 'やあ！ アメリカ限定の あれ カナダでは出る？');
      await say(nm, { ctoy: 'ざんねん。 カナダでの 発売は ないよ。\n国境って ふしぎだよね。', cmall: 'ソーリー！ 入荷の予定は ありません。\nソーリー ソーリー 本当に ソーリー！', cgift: 'アメリカだけの 発売なのよ。\nアメリカに 友だちは いないの？' }[k]);
      if (k === 'ctoy') await say(nm, '寒いから これ 飲んでって。'); if (k === 'ctoy' && giveItem('cocoa')) { Snd.sfx('get'); await tell('ホットココアを もらった！'); }
      G.flags[k] = 1; G.dirty = 1; if (cnt(CA) === 3) { setStep('c2_boss'); await say(N.liam, 'カナダでは 発売されないのか…。\nよし 家に帰って アメリカの友だちに\n電話してみよう！'); } return;
    }
    await say(nm, chap() === 4 ? 'メリークリスマス！ 荷物は お早めにね。' : 'ソーリー！ 力に なれなくて。');
  },
  async moose() {
    await tell('家の前で 大きなムースが\nカチンコチンに なっている。'); await say(N.liam, 'へい きみ… だいじょうぶかい？\nそこ ぼくの家なんだ。'); await say('ガチガチムース', 'さ さ さ さ さ さむくて\nき き き 気が 立ってるんだモー！'); if (await battle('moose') !== 'win') return;
    await say('ガチガチムース', '動いたら あったまったよ。\nアリガトモー。'); await tell('ムースは 森へ 帰っていった。'); setStep('c2_home');
  },
  async callUSA() {
    await say(N.liam, 'アメリカの友だちに かたっぱしから 電話だ！'); const done = {};
    for (;;) {
      const left = ['エマ（ニューヨーク）', 'ノア（シアトル）', `${N.jake}（サニーフィールド）`].map((t, i) => ({ t, i })).filter(o => !done[o.i]), r = left[await menu(left, { cancel: false })].i; Snd.sfx('phone'); await wait(70);
      if (r === 0) { await say('エマ', 'うちの近所は 予約だけで 売り切れ！\nごめんね。'); done[0] = 1; } else if (r === 1) { await say('ノア', 'こっちは 雨で 店まで いけないよ。\nほかを あたってみて！'); done[1] = 1; }
      else if (!done[0] || !done[1]) await tell('…るすばん電話だ。\n先に ほかの友だちに かけてみよう。'); else break;
    }
    const sc = (a, b) => phoneSplit({ city: 'toronto', look: 'liam', mood: a, tag: 'トロント', snow: 1, sky: '#3a4a78' }, { city: 'usa', look: 'jake', mood: b, tag: 'アメリカ', sky: '#f2c88a' });
    await scene(sc('normal', 'happy'), { music: 'talk' }); await say(N.jake, `ヨー ${N.liam}！ 話は きいたぜ！\n例の プレゼントだろ？`); await say(N.jake, '発売日は もうすぐ。\nこの町の モールなら 入荷するらしい。'); await scene(sc('shock', 'happy'), { out: 6 }); await say(N.liam, 'ほんとかい!? どうやら 入手できそうだ！'); await say(N.jake, '日本の だれかの クリスマスのためだろ？\nさいこうに 燃えるじゃないか！');
    await scene(t => { ctx.drawImage(worldMap(), 0, 0); const k = Math.min(1, t / 60); route(PT_TYO, PT_TOR, k, 60, '#ffd65a'); if (t > 60) route(PT_TOR, PT_USA, Math.min(1, (t - 60) / 30), 14, '#ff9ad0'); pin(PT_TYO, '東京'); if (k === 1) pin(PT_TOR, 'トロント'); if (t > 90) pin([PT_USA[0] - 12, PT_USA[1] + 12], 'アメリカ'); });
    await cap('東京から カナダへ、カナダから アメリカへ。\n友だちの輪が プレゼントに つながった！');
    await begin('jake', 5, 'c3_shops', 'jakehome', 6, 6, `第3章　${N.jake}`, 'アメリカ・サニーフィールド　11月中旬'); await say(N.jake, '今日が 発売日だ！\nまずは TOYSと DINERで 聞きこみだ！');
  },
  // ══ 第3章 ══
  async searchUS(k) {
    if (k === 'utoy') { if (!G.flags.utoy) { await say(N.jake, '例の 限定プレゼントを ひとつ！'); await say('おもちゃ屋の少年', '開店5分で ぜんぶ 売れちゃった！\n見てよ この からっぽの棚！'); await say('おもちゃ屋の少年', 'メガモールなら まだ あるかも。\nおなかすくから これ あげる。'); if (giveItem('hotdog')) { Snd.sfx('get'); await tell('ホットドッグを もらった！'); } } else return say('おもちゃ屋の少年', 'ぼくが 店長だよ。 ほんとだよ。'); }
    else { if (!G.flags.udiner) { await say(N.jake, 'コーヒーと 情報を たのむ。'); await say('ダイナーの店員', 'はい コーヒー。 それと 情報ね。\nメガモールの いちばん奥に\n最後の 1個が あるそうよ。'); await say('ダイナーの店員', 'でも 「セールキング」っていう\nよくばりな王さまが 見張ってるの。'); } else return say('ダイナーの店員', 'がんばって！ パイを 焼いて 待ってるわ。'); }
    G.flags[k] = 1; G.dirty = 1; if (cnt(US) === 2) { setStep('c3_mall'); await say(N.jake, 'よし！ メガモールへ 突撃だ！'); }
  },
  async saleking() {
    await say('セールキング', 'わーはっはっは！\n最後の 1個は ワシのものじゃ！'); await say(N.jake, 'それを 待ってるやつが 日本に いるんだ。\nゆずってくれないか？'); await say('セールキング', 'ならん！ 安いものは ぜんぶ ワシのもの！\n何に使うかは 買ってから 考える！'); if (await battle('saleking') !== 'win') return;
    G.flags.saleking = 1; await say('セールキング', 'そうか… 本当に ほしい人が\n買うのが いちばんか…。 持っていけい！'); if (G.step === 'c3_mall') setStep('c3_mall2');
  },
  async gotGift() {
    await tell('棚の上に 最後の1個が 光っている！');
    await scene(t => { rays(160, 90, '#e8a03a', '#f7c85a'); B2('jake', 'happy', 122, 92); big(giftBox(1), 160, 78 + Math.sin(t / 12) * 3, 1.7); }, { music: 'ending', color: '#fff' }); Snd.sfx('level'); await cap(`${N.jake}は 限定プレゼントを 手に入れた！`); await say(N.jake, `もしもし ${N.liam}か!?\nやったぞ！ ゲットだぜい！`);
    await scene(phoneSplit({ city: 'toronto', look: 'liam', mood: 'happy', tag: 'トロント', snow: 1, sky: '#3a4a78' }, { city: 'usa', look: 'jake', mood: 'happy', tag: 'アメリカ', sky: '#f2a86a' }), { out: 8 }); await say(N.liam, 'ワーオ！ さすが 親友！\nいちど トロントに 送ってくれ。\nそこから 東京へ 送るよ！');
    await scene(t => { ctx.drawImage(worldMap(), 0, 0); const k = Math.min(1, t / 110), [x, y] = route(PT_USA, PT_TOR, k, 26, '#ff9ad0'); pin(PT_TOR, 'トロント'); big(giftBox(1), x, y + 8, .7); }); await cap('プレゼントは まず カナダの トロントへ。\n12月の はじめに 無事 とどいた。');
    await begin('liam', 7, 'c4_price', 'liamhome', 6, 8, `第4章　${N.liam}ふたたび`, 'カナダ・トロント　12月', 'up'); await say(N.liam, `アメリカから 箱が とどいたぞ！\n${N.haru}に 電話して 金額を 確認しよう。`);
  },
  // ══ 第4章 ══
  async price() {
    Snd.sfx('phone'); await wait(60); await scene(phoneSplit({ city: 'tokyo', look: 'haruW', mood: 'happy', tag: '東京' }, { city: 'toronto', look: 'liam', mood: 'happy', tag: 'トロント', snow: 1 }), { music: 'talk' });
    await say(N.liam, 'じゃあ 金額の 確認だ。\nプレゼントが 80ドル。\nアメリカからの 送料が 15ドル。'); await say(N.liam, 'トロントから 東京までは\nエクスプレス便で 45ドル。\nぜんぶで いくらになる？');
    for (;;) { const r = await ask(N.liam, 'ぜんぶで いくらに なるかな？', ['125ドル', '140ドル', '150ドル', '98万円']); if (r === 1) break; await say(N.liam, r === 3 ? 'ハハハ！ テンバイヤーじゃ あるまいし！\n80と 15と 45だよ。' : 'ン？ 計算が あわないな。\n80と 15と 45を たしてみて。'); }
    Snd.sfx('ok'); await say(N.haru, '140ドルだね。 すぐに 送金するよ。\nエクスプレス便なら いつ着く？'); await say(N.liam, '12月22日の 予定だ。\nクリスマスに 余裕で 間に合うよ！'); await say(N.haru, `ありがとう ${N.liam}。 たのんだ！`);
    await fade(1); Game.mode = 'field'; Snd.play('toronto'); await fade(0); await say(N.liam, 'よし 郵便局へ 行こう！\n町の 右下の 赤い看板だ。'); setStep('c4_post');
  },
  async blizzard() {
    await say('ふぶき将軍', '止まれい！ これより先は 通行止めである！'); await say(N.liam, 'クリスマスの 荷物を 出したいんだ。'); await say('ふぶき将軍', '「ちえん大王」さまの ご命令である！\nすべての荷物は おくれる さだめ！'); await say(N.liam, 'ちえん… 大王…？\nよくわからないけど 友だちが 待ってるんだ！'); if (await battle('blizzard') !== 'win') return;
    G.flags.blizzard = 1; G.dirty = 1; await say('ふぶき将軍', 'ふ ふふ… 荷物が 空に出れば\n大王さまの 思うつぼよ……。');
  },
  async ship() {
    if (G.step !== 'c4_post') return say('窓口の人', 'メリークリスマス！\n荷物は お早めに どうぞ。');
    await say('窓口の人', 'ハロー！ どちらまで？'); await say(N.liam, '日本の 東京まで！\nいちばん はやい エクスプレス便で！'); Snd.sfx('ok'); await tell('ペタッ！ 追跡番号の シールが はられた。\n「XP-1224-TYO」'); await say('窓口の人', '到着予定は 12月22日です。\nよい クリスマスを！');
    await scene(t => { sky('#5aa0dc', '#cfeaf6', 10, H); clouds(1.2); plane(160 + Math.sin(t / 40) * 14, 82 + Math.sin(t / 25) * 5, 1); }, { music: 'title' }); Snd.sfx('plane'); await cap('プレゼントを のせた飛行機が\nトロントの空へ 飛びたった。');
    await scene(t => { ctx.drawImage(worldMap(), 0, 0); const k = Math.min(.5, t / 260); const [x, y] = route(PT_TOR, PT_TYO, k, 56, '#fff'); pin(PT_TOR, 'トロント', 0); pin(PT_TYO, '東京'); plane(x, y, 1); if (t > 130) for (let i = 0; i < 14; i++) { const a = i * 2.4 + t / 20; R(158 + Math.cos(a) * (14 + i * 2), 30 + Math.sin(a) * (8 + i), 14, 6, i % 2 ? '#4a4468' : '#6a6488'); } }); await wait(150); await cap('ところが 太平洋の まんなかで\nあやしい雲が うずを まきはじめた……。');
    await scene(t => { R(0, 0, W, H, '#1a1030'); if (t % 90 < 5) R(0, 0, W, H, '#8a7ac0'); clouds(2.2, '#3a2a5ecc', 12); ctx.filter = 'brightness(.25)'; big(enemyArt('chien'), 160, 166 + Math.sin(t / 20) * 3, 1); ctx.filter = 'none'; if (t % 160 > 8) { R(143, 63, 6, 6, '#ff4a5a'); R(170, 63, 6, 6, '#ff4a5a'); } plane(60 + Math.sin(t / 9) * 8, 40 + t % 40 / 6, 1); }, { music: 'tense' }); Snd.sfx('laugh'); await say('？？？', 'グワッハッハ… おくれろ おくれろ。\n楽しみに している者ほど おくれるのだ。'); checkpoint('dec22'); return CH.dec22();
  },
  // ══ 第5章 ══
  async dec22() {
    G.hero = 'haru'; initVitals('haru', 10); await card('第5章　ふたたび 東京', '12月22日　到着予定日');
    await scene(houseIn(1, t => { calendar(136, 24, '12月', '22'); B2('haruW', 'sad', 214, 60); R(150, 116, 40, 26, K); R(152, 118, 36, 22, '#8fd4e8'); R(144, 142, 52, 5, '#5a6078'); }), { music: 'tense' });
    await cap('12月22日。 到着予定日の 夜。\n……プレゼントは とどかない。'); await say(N.haru, 'おかしいな… エクスプレス便なのに。\n追跡番号で 調べてみよう。'); Snd.sfx('ok');
    await scene(trackScreen([...TRK, ['12/22', '到着予定日が 変更されました']], '到着予定 12月25日'), { out: 8 }); await wait(130); Snd.sfx('buzz'); await cap('到着予定は 12月25日。\nクリスマス当日だ！');
    await scene(phoneSplit({ city: 'tokyo', look: 'haruW', mood: 'shock', tag: `${N.haru}` }, { city: 'tokyo', look: 'kentaW', mood: 'sad', tag: N.kenta, night: 1, sky: '#2f2a58' }), { out: 8 }); await say(N.haru, 'ごめん… 25日に なるかもしれない。'); await say(N.kenta, `${N.misaki}と 会えるのは 24日の夜なんだ…。\n25日じゃ 間に合わない……。`); await say(N.haru, '……まだ あきらめるな。\nエクスプレス便だ。 きっと 何かある！'); checkpoint('dec23'); return CH.dec23();
  },
  async dec23() {
    G.hero = 'haru'; await card('12月23日　夜', '運命の わかれ道');
    await scene(houseIn(1, t => { calendar(136, 24, '12月', '23'); B2('haruW', 'normal', 214, 60); R(150, 116, 40, 26, K); R(152, 118, 36, 22, '#8fd4e8'); R(144, 142, 52, 5, '#5a6078'); }), { music: 'tense' });
    const r = await ask('', 'もういちど 追跡番号で 調べてみる？\n（この選択で 運が かわる！）', ['追跡する', '追跡しない'], { y: 104 }); const luck = Math.random() < Math.min(.95, (r === 0 ? .65 : .45) + G.fails * .15);
    if (r === 0) {
      Snd.sfx('phone'); await scene(trackScreen([...TRK, ['12/23', luck ? '成田 通関手続き 完了！' : '悪天候のため 上空で 待機中']], luck ? '到着予定 12月24日' : '到着予定 12月25日', luck ? '#2f8a52' : '#d3303a'), { out: 8 }); await cap('画面を 祈るように 見つめる……', { auto: 60 }); await wait(90);
      if (!luck) { Snd.sfx('laugh'); await cap('到着予定は 25日のまま。\n荷物は まだ 空の上だった……。'); G.fails++; persistFails(); return gameOver('late'); }
      Snd.sfx('level'); await cap('12月24日 到着!!\nさすが エクスプレス便！'); await say(N.haru, 'よし！ 24日なら ギリギリ 間に合う！');
    } else await cap('見るのが こわくて パソコンを とじた。\nあとは 運に まかせよう……。');
    await scene(t => { sky('#9ec4dc', '#e4eef2', 8, H); for (let i = 0; i < 4; i++) { R(20 + i * 76, 14, 60, 60, '#6a7690'); R(23 + i * 76, 17, 54, 54, '#cfe6f2'); } R(0, 122, W, 102, '#8a94a8'); for (let i = 0; i < 3; i++) { const x = 34 + i * 100; R(x - 24, 126, 92, 8, '#d8d4cc'); R(x - 24, 134, 92, 34, '#a8a49c'); R(x, 98, 40, 26, K); R(x + 2, 100, 36, 22, i === 1 ? '#8fd4e8' : '#4a5672'); } big(sprite('haruW', 'down', 0), 150, 128, 2.2); R(140, 104, 40, 24, K); R(250, 20, 34, 34, K); R(252, 22, 30, 30, '#fff'); const a = t / 40; ctx.strokeStyle = K; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(267, 37); ctx.lineTo(267 + Math.sin(a) * 12, 37 - Math.cos(a) * 12); ctx.moveTo(267, 37); ctx.lineTo(267 + Math.sin(a / 12) * 8, 37 - Math.cos(a / 12) * 8); ctx.stroke(); }, { music: 'talk' });
    await cap('12月24日。\nよりによって 仕事が いそがしい。'); await cap('時計の針ばかりが すすんでいく……。');
    if (!luck) { await scene(t => { R(0, 0, W, H, '#1a1c34'); R(110, 40, 100, 90, '#5a6078'); R(116, 46, 88, 78, '#17152b'); T('からっぽ', 160, 76, '#8a97aa', 16, 1); drawSnow(30); }, { music: 'tense' }); await cap('家に帰ると 郵便受けは からっぽだった。\n荷物は まだ 空の上……。'); G.fails++; persistFails(); return gameOver('late'); }
    G.fails = 0; setStep('c5_notice'); await fade(1); loadMap('tokyo', 10, 14, 'left'); G.resume = null; await fade(0, 24); await say(N.haru, 'やっと 帰ってこれた！\n荷物は… 郵便受けを 見てみよう！');
  },
  async notice() {
    await tell('郵便受けに 紙が 1枚 入っている。'); await scene(t => { sky('#1a1c34', '#2a2f5e', 8, H); drawSnow(30); const y = Math.max(0, 40 - t * 2); R(82, 10 + y, 156, 150, K); R(84, 12 + y, 152, 146, '#fff6d8'); R(84, 12 + y, 152, 24, '#d3303a'); T('ご不在連絡票', 160, 16 + y, '#fff', 16, 1); ['お荷物: 国際エクスプレス便', '差出人: カナダ・トロント', '配達日: 12月24日', 'ご不在のため 持ち帰りました'].forEach((s, i) => T(s, 88, 46 + i * 20 + y, '#3a3248', SM)); R(92, 130 + y, 136, 20, '#ffe1a8'); T('郵便局で お受け取り', 160, 134 + y, '#b5384c', SM, 1); }); Snd.sfx('get');
    await cap('「不在票」だ！\nプレゼントは 今日 とどいていたのだ！'); await fade(1); Game.mode = 'field'; await fade(0); await say(N.haru, '仕事で いなかったから…！\nでも まだ 間に合う。 郵便局へ いそげ！'); setStep('c5_post');
  },
  async counter() {
    const P = '郵便局員'; await say(P, 'いらっしゃいませ。\n不在票を おあずかりします。'); await say(P, '……あー この荷物ですが\nただいま 配達員が 持ち出し中ですね。'); await say(P, 'もうしわけ ありませんが\nあす 取りに 来ていただけますか？'); Snd.play('boss'); await say(N.haru, '（あすでは 間に合わない！\n　どうする!?）');
    let r = await ask(N.haru, 'なんと 答える？', ['「わかりました。あす 来ます」', '「いいから 早く出せ！」', '「もう一度 探してもらえませんか？」', '「じゃあ 自分で 探します！」'], { y: 34 }); if (r !== 2) return CH.badAnswer(r);
    await say(N.haru, 'お手数を おかけして すみません。\nもう一度だけ 探して もらえませんか？'); await say(P, 'うーん… しかし 記録では\n「持ち出し中」と なっておりまして……。');
    r = await ask(N.haru, 'もう ひと押し！ なんと言う？', ['「わたしは 社長の 知りあいだ」', '「やっぱり いいです…」', '「友だちの 大切な人への 贈り物なんです」'], { y: 52 }); if (r !== 2) return CH.badAnswer(r + 4);
    await say(N.haru, '友だちが 大切な人に わたす\n贈り物なんです。\nカナダと アメリカの 友だちも\nつないでくれたんです。'); await say(P, '……！\nわかりました。 奥を 探してみます！'); Game.shake = 40; Snd.sfx('fall'); await wait(50); await say(P, 'うわあっ！ に 荷物の山が\n動きだした!?'); if (await battle('mochi', { lose: 'mochi' }) !== 'win') return;
    await say(P, 'た 助かりました…。\nあっ！ 山の下に 何か あります！'); await scene(t => { rays(160, 90, '#3a5a9a', '#4f74b8'); B2('post', 'happy', 28, 78); B2('haruW', 'happy', 216, 78, 1); big(giftBox(1), 160, 112 + Math.sin(t / 12) * 3, 1.8); }, { music: 'ending', color: '#fff' }); Snd.sfx('level');
    await say(P, 'ありました！ XP-1224-TYO！\n持ち出しておらず 局内に ありました！'); await say(N.haru, 'やったーっ!!\n本当に ありがとうございます！'); await cap('ついに プレゼントを 受けとった！'); await say(N.haru, `${N.kenta}に 連絡だ！\n「東京駅で 会おう」！`); await fade(1); Game.mode = 'field'; Snd.play('tense'); await fade(0); setStep('c5_station');
  },
  async badAnswer(r) {
    const P = '郵便局員'; await say(P, ['ありがとうございます。\nでは 25日に お待ちしております。', 'そ そのような 言い方をされましても……\n本日の 受付は 終了しました！', '', 'こ 困ります！ 警備員さーん！', 'さようですか。 規則は 規則ですので。\n本日の 受付は 終了です。', 'さようですか。\nでは 25日に お待ちしております。'][r]); await tell('ガラガラガラ……\n窓口の シャッターが しまった。'); return gameOver('counter');
  },
  async toStation() {
    Snd.sfx('train'); await scene(t => { sky('#141a3a', '#2a3562', 8, H); drawSnow(30); skyline('tokyo', 0, W, 150, 1); R(0, 150, W, 74, '#17152b'); const x = -360 + t * 3.4; R(x, 122, 340, 32, '#d8dce8'); R(x, 142, 340, 5, '#e2803a'); for (let i = 0; i < 20; i++) R(x + 8 + i * 17, 128, 11, 10, '#ffe08a'); R(0, 154, W, 3, '#5a6078'); }, { music: 'station' }); await cap('電車に とびのって 東京駅へ！'); await fade(1); loadMap('station', 20, 23, 'up'); await fade(0); autosave(); toast(STEPS.c5_station.t());
  },
  async handoff() {
    const st = (a, b, f) => t => { sky('#141a3a', '#3a4478', 8, H); ctx.drawImage(stationArt(1), 40, 30, 340, 140, 0, 28, 340, 140); R(0, 166, W, 58, '#4a4468'); ctx.globalAlpha = .35; R(0, 0, W, H, '#1a1c48'); ctx.globalAlpha = 1; B2('haruW', a, 36, 78); B2('kentaW', b, 208, 78, 1); big(giftBox(1), f ? Math.min(196, 124 + t) : 124, 158, 1.2); drawSnow(50); };
    await scene(st('happy', 'sad'), { music: 'station' }); await say(N.haru, `${N.kenta}ーっ！ 待たせたな！`); await scene(st('happy', 'shock', 1), { out: 6 }); await say(N.kenta, 'こ これは… 本当に…… とどいたのか！'); await say(N.haru, `アメリカの ${N.jake}から\nカナダの ${N.liam}へ。\nそして 東京へ。 みんなの リレーだ。`); await scene(st('happy', 'happy', 1), { out: 6 });
    await say(N.kenta, 'ありがとう… 本当に ありがとう！\nおまえが 友だちで よかった！'); Snd.sfx('win'); await cap('東京駅で プレゼントを わたした。\n任務完了！'); await say(N.kenta, `よし！ あとは おれの 番だ。\n千葉で ${N.misaki}が 待ってる。\n行ってくる！`); await say(N.haru, '行ってこい！ メリークリスマス！');
    await scene(t => { R(0, 0, W, H, '#1a1030'); clouds(2, '#3a2a5ecc', 12); if (t % 100 < 5) R(0, 0, W, H, '#8a7ac0'); big(enemyArt('chien'), 160, 164 + Math.sin(t / 20) * 3, 1); }, { music: 'tense' }); Snd.sfx('laugh'); await say('ちえん大王', 'グヌヌ… ここまで とどくとは！\nならば 最後の電車ごと\n永遠に おくらせてくれるわ！');
    await begin('kenta', 11, 'c6_train', 'train1', 2, 5, `最終章　${N.kenta}`, '千葉行き 快速電車　12月24日', 'right'); await say(N.kenta, `プレゼントは しっかり 持ったぞ。\n待ってろよ ${N.misaki}！`); await tell('車内放送\n「この電車は ただいま…… 永遠に\n　おくれて おります。 グハハ」'); await say(N.kenta, '放送が おかしい！\n先頭車両を 見てこよう！');
  },
  // ══ 最終章 ══
  async lastBoss() {
    if (G.step !== 'c6_train') return; Snd.play(null); await say('ちえん大王', 'よくぞ 来た。 我こそは ちえん大王！\nこの世の すべての おくれは\n我が しわざよ！'); await say(N.kenta, '22日に とどかなかったのも\n吹雪も 持ち出し中も…… おまえか！'); await say('ちえん大王', '待たされて がっかりする顔が\n大好物なのだ！ グワッハッハ！'); await say(N.kenta, 'みんなが つないでくれた プレゼントだ。\n1分だって おくらせるもんか！');
    if (await battle('chien', { music: 'boss', quiet: 1, stay: 1, lose: 'chien' }) !== 'win') return;
    const s = stats(), c = me(); await scene(t => { rays(160, 100, '#2a1040', '#4a1a5a'); big(enemyArt(t % 12 < 6 && t < 100 ? 'chien' : 'chien2'), 160, 170, 1); if (t < 100 && t % 14 < 3) R(0, 0, W, H, '#fff'); }, { music: null }); Snd.sfx('laugh'); await say('ちえん大王', 'ヌオオオ… まだだ！\n26日まで 朝は 来させんぞォォ！'); c.hp = Math.min(s.hp, c.hp + Math.round(s.hp * .5)); c.pp = Math.min(s.pp, c.pp + 20); await cap(`${N.kenta}は 箱を 抱きしめた。\nふしぎと 力が わいてきた！`);
    let helped = 0; const hook = async B => {
      const f = B.foes[0]; if (helped || (f.hp > f.max * .5 && B.turn < 9)) return; helped = 1; Snd.play(null); await bsay('……ブルルル！\nスマホが ふるえた。', 140); Snd.sfx('phone'); await wait(50); Snd.play('hope');
      await bsay(`${N.jake}『ヨー！ 箱は 元気か？\nオレたちが ついてるぜ！』`, 200); Snd.sfx('just'); await hitFoe(f, 3);
      await bsay(`${N.liam}『カナダから パワーを 送るよ。\nエクスプレス便でね！』`, 200); await healMe(999);
      await bsay(`${N.haru}『行け ${N.kenta}！\nあと少しだ。 とどけてこい！』`, 200); me().pp = B.st.pp; B.st = { ...B.st, off: Math.round(B.st.off * 1.6) }; Snd.sfx('level'); await bsay(`${N.kenta}の 力が みなぎる！！`, 160); B.floor = 0;
    };
    B.floor = 60; const r = await battle('chien2', { music: 'final', hook, quiet: 1, stay: 1, lose: 'chien' }); B.floor = 0; if (r !== 'win') return;
    await scene(t => { rays(160, 90, '#f7c85a', '#fff3c4'); const k = clamp(1 - t / 150, 0, 1); if (k) big(enemyArt('chien2'), 160 + Math.sin(t) * 4, 160 - (1 - k) * 60, k); }, { color: '#fff', music: 'ending' }); Snd.sfx('fall'); await say('ちえん大王', 'ば ばかな… 定刻どおり… だと……。\n待つ時間も… 思いがあれば……\nわるく ない の か……'); await cap('ちえん大王は 時計の針に なって\n空へ 消えていった。'); await cap('車内放送\n「お待たせいたしました。 まもなく 千葉、千葉です」');
    setStep('c6_chiba'); await fade(1); loadMap('chiba', 8, 12, 'down'); G.resume = null; await fade(0, 24); await say(N.kenta, `着いた…！\n大きな ツリーの下で 待ち合わせだ。`);
  },
  async ending() {
    const sc = (a, b, g) => t => { sky('#141a3a', '#4a3a78', 8, H); stars(30); big(prop('xtree'), 160, 176, 1.9); R(0, 172, W, 52, '#dfe6f2'); B2('kentaW', a, 40, 80); B2('misaki', b, 204, 80, 1); if (g) big(giftBox(1), g === 2 ? 190 : 134, 160, 1.2); if (b === 'love') for (let i = 0; i < 8; i++) { const y = 150 - (t * .6 + i * 23) % 130, x = 160 + Math.sin(i * 3 + t / 30) * 60; R(x, y, 3, 3, '#ff8aa8'); R(x + 4, y, 3, 3, '#ff8aa8'); R(x + 1, y + 3, 5, 2, '#ff8aa8'); R(x + 3, y + 5, 1, 1, '#ff8aa8'); } drawSnow(50); };
    await scene(sc('normal', 'normal'), { music: 'station' }); await say(N.misaki, `${N.kenta}！\nよかった… 電車 止まってたから\n心配してたの。`); await say(N.kenta, `${N.misaki}… おそくなって ごめん。\nでも 今日だけは ぜったいに\nおくれたく なかったんだ。`); await scene(sc('happy', 'shock', 1), { out: 8 }); await say(N.kenta, 'メリークリスマス！'); await say(N.misaki, 'えっ… これ… アメリカ限定の!?\nどうして……！'); await say(N.kenta, '友だちが… 友だちの 友だちが\nここまで つないでくれたんだ。'); await scene(sc('love', 'love', 2), { out: 8, music: 'ending' }); Snd.sfx('level'); await say(N.misaki, 'うれしい……！\n一生の 宝物に するね。 ありがとう！'); await cap('千葉の夜空に 雪が 光っていた。');
    // 主人公に写真がとどく
    await scene(houseIn(1, t => { calendar(136, 24, '12月', '24'); B2('haruW', t > 150 ? 'happy' : 'normal', 214, 60); const s = t > 60 && t < 130 ? Math.sin(t * 1.5) * 2 : 0; R(150 + s, 112, 26, 40, K); R(152 + s, 115, 22, 33, t > 60 ? '#ffe9a0' : '#3a4a78'); })); await cap(`そのころ 東京。\n${N.haru}は 熱いココアを 飲んでいた。`); Snd.sfx('phone'); await wait(70); await cap('……ピロン。\n写真が 1枚 とどいた。');
    await scene(t => { R(0, 0, W, H, '#1a1c34'); drawSnow(40); R(62, 2, 196, 168, K); R(65, 5, 190, 162, '#f4f7fa'); R(65, 5, 190, 17, '#3d8a63'); T(N.kenta, 160, 8, '#fff', SM, 1); const p = photo(), k = clamp((t - 10) / 24, 0, 1); ctx.globalAlpha = k; ctx.drawImage(p, 74, 27 + (1 - k) * 12); ctx.globalAlpha = 1; if (t < 8) R(0, 0, W, H, '#fff'); }, { out: 8 }); Snd.sfx('shutter'); await wait(120); await say(N.kenta, `間に合ったよ！\n${N.haru}、${N.liam}、${N.jake}。`); await say(N.kenta, 'みんな 本当に ありがとう！\n最高の クリスマスに なった！'); await say(N.haru, '……ふふ。 任務完了、だな。');
    await CH.credits();
  },
  async credits() {
    G.flags.clear = 1; const min = Math.floor(G.time / 3600), L = ['デリバリー大作戦', '～クリスマスまでに～', '～プレゼントを入手して届けよう～', '', '', '【配達チーム】', '', `${N.haru}　東京`, `${N.liam}　トロント`, `${N.jake}　アメリカ`, `${N.kenta}　東京 → 千葉`, '', '【受け取った人】', '', N.misaki, '', '【おくらせた人】', '', 'ちえん大王', '', '', `配達にかかった時間　${min}分`, '', '', '世界中の 配達する人と', '待っている人に', '', 'メリークリスマス！', '', '', '', ''], walkers = ['haruW', 'liam', 'jake', 'kentaW', 'misaki', 'santa'];
    await scene(t => { sky('#0f1430', '#2f3568', 10, H); stars(60); skyline('tokyo', 0, W, 196, 1); R(0, 196, W, 28, '#e4ebf5'); drawSnow(50); walkers.forEach((k, i) => { const x = ((t * .6 - i * 34) % 540 + 540) % 540 - 40; ctx.drawImage(sprite(k, 'right', 1 + (Math.floor(t / 10 + i) & 1)), x, 184); }); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 176); ctx.clip(); L.forEach((s, i) => { const y = 180 + i * 19 - t * .42; if (y > -20 && y < 180) T(s, W / 2, y, s[0] === '【' ? '#ffd65a' : '#fff', 16, 1, '#17152b'); }); ctx.restore(); });
    save(); let c = 0; await until(() => ++c > (L.length * 19 + 170) / .42 || (c > 240 && In.held.b && c++ && c++ && c++ && 0)); 
    await scene(t => { R(0, 0, W, H, '#0b0a16'); big(giftBox(1), 160, 118, 1.2); T('おしまい', 160, 132, '#fdf8ec', 16, 1); T('遊んでくれて ありがとう！', 160, 156, '#ffd65a', SM, 1); drawSnow(20); }); await until(() => In.take('a')); await fade(1); toTitle();
  },
};
