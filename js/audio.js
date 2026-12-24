'use strict';
// ───────────── 音：WebAudio だけで鳴らすオリジナル曲と効果音 ─────────────
const Snd = {
  ac: null, on: true, song: null, want: null, timer: 0,
  unlock() {
    if (!this.ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      try { this.ac = new AC(); } catch (e) { return; }
      const a = this.ac;
      this.master = a.createGain(); this.master.gain.value = this.on ? .5 : 0;
      const comp = a.createDynamicsCompressor(); this.master.connect(comp); comp.connect(a.destination);
      this.bgm = a.createGain(); this.bgm.gain.value = .55; this.bgm.connect(this.master);
      const dl = a.createDelay(.5), fb = a.createGain(), lp = a.createBiquadFilter(), wet = a.createGain();
      dl.delayTime.value = .19; fb.gain.value = .32; wet.gain.value = .28; lp.frequency.value = 2400;
      this.bgm.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(this.master);
      this.fx = a.createGain(); this.fx.gain.value = .6; this.fx.connect(this.master);
      const nb = this.noise = a.createBuffer(1, a.sampleRate, a.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.waves = {};
      for (const [k, duty] of [['p25', .25], ['p12', .125]]) {
        const n = 24, re = new Float32Array(n), im = new Float32Array(n);
        for (let i = 1; i < n; i++) im[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * duty);
        this.waves[k] = a.createPeriodicWave(re, im);
      }
      setInterval(() => this.pump(), 60);
      if (this.want) { const w = this.want; this.want = null; this.play(w); }
    }
    if (this.ac.state === 'suspended') this.ac.resume();
  },
  toggle() { this.on = !this.on; if (this.master) this.master.gain.value = this.on ? .5 : 0; },
  tone(dest, type, f, t, len, vol, f2) {
    const a = this.ac, o = a.createOscillator(), g = a.createGain();
    if (this.waves[type]) o.setPeriodicWave(this.waves[type]); else o.type = type;
    o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008);
    g.gain.setValueAtTime(vol, t + Math.max(.01, len * .5)); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + len + .02);
  },
  hiss(dest, t, len, vol, freq, type = 'highpass') {
    const a = this.ac, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = this.noise; s.loop = true; f.type = type; f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * .5); s.stop(t + len);
  },
  play(name) {
    if (this.want === name) return; this.want = name;
    if (!this.ac) return;
    if (this.out) { const o = this.out; o.gain.setTargetAtTime(0, this.ac.currentTime, .06); setTimeout(() => o.disconnect(), 500); }
    this.out = null; this.song = null;
    if (!name) return;
    this.song = compileSong(name); this.out = this.ac.createGain(); this.out.connect(this.bgm);
    this.i = 0; this.t0 = this.ac.currentTime + .08;
  },
  pump() {
    const s = this.song; if (!s) return;
    const a = this.ac; if (a.state !== 'running') return;
    if (this.t0 + s.len < a.currentTime - 1) { this.t0 = a.currentTime + .05; this.i = 0; }  // 裏タブから復帰
    for (;;) {
      if (this.i >= s.ev.length) { if (s.once) { this.song = null; return; } this.i = 0; this.t0 += s.len; }
      const e = s.ev[this.i], t = this.t0 + e.t; if (t > a.currentTime + .25) return;
      this.i++; if (t < a.currentTime - .05) continue;
      if (e.d) {
        if (e.d === 'k') this.tone(this.out, 'sine', 140, t, .13, .5, 40);
        else if (e.d === 's') { this.hiss(this.out, t, .13, .26, 1400); this.tone(this.out, 'triangle', 190, t, .07, .2, 100); }
        else if (e.d === 'b') this.tone(this.out, 'sine', 2093, t, .22, .07);   // 鈴
        else this.hiss(this.out, t, .035, .1, 7000);
      } else this.tone(this.out, e.w, e.f, t, e.l, e.v);
    }
  },
  sfx(n) {
    if (!this.ac || !this.on) return; const t = this.ac.currentTime, x = this.fx, q = (a, st, l, w = 'p25', v = .16) => a.forEach((f, i) => f && this.tone(x, w, f, t + i * st, l, v));
    ({
      blip: () => this.tone(x, 'square', 620, t, .025, .035),
      cur: () => this.tone(x, 'p25', 880, t, .04, .1),
      ok: () => q([784, 1175], .05, .07), no: () => q([392, 262], .06, .08),
      hit: () => { this.hiss(x, t, .14, .5, 700, 'lowpass'); this.tone(x, 'square', 220, t, .12, .2, 60); },
      just: () => { this.hiss(x, t, .3, .6, 900, 'lowpass'); q([523, 784, 1047, 1568], .04, .12); },
      hurt: () => { this.tone(x, 'sawtooth', 170, t, .22, .25, 50); this.hiss(x, t, .16, .3, 500, 'lowpass'); },
      miss: () => this.tone(x, 'sine', 700, t, .16, .16, 260),
      heal: () => q([523, 659, 784, 1047, 1319], .06, .16, 'triangle', .3),
      skill: () => q([330, 494, 659, 988, 1319, 988], .045, .1),
      get: () => q([659, 784, 1047, 0, 1319, 1568], .08, .2),
      level: () => q([523, 523, 659, 784, 659, 784, 1047], .1, .18),
      win: () => q([784, 784, 784, 1047, 0, 932, 1047], .1, .18),
      door: () => { this.tone(x, 'triangle', 200, t, .08, .3, 140); this.tone(x, 'triangle', 300, t + .09, .1, .25, 220); },
      phone: () => { for (let k = 0; k < 2; k++) for (let i = 0; i < 8; i++) this.tone(x, 'square', i % 2 ? 1320 : 1050, t + k * .7 + i * .045, .04, .08); },
      enc: () => { this.tone(x, 'sawtooth', 200, t, .5, .2, 1400); this.tone(x, 'square', 100, t + .12, .5, .14, 900); },
      fall: () => this.tone(x, 'square', 700, t, .6, .16, 70),
      laugh: () => q([131, 110, 131, 98, 117, 87], .11, .1, 'sawtooth', .2),
      train: () => { for (let i = 0; i < 4; i++) this.hiss(x, t + [0, .13, .7, .83][i], .09, .3, 240, 'lowpass'); },
      shutter: () => { this.hiss(x, t, .04, .5, 3000); this.hiss(x, t + .09, .06, .4, 2000); },
      buzz: () => q([98, 98, 0, 98, 98], .09, .08, 'square', .14),
      plane: () => { this.hiss(x, t, 1.6, .2, 500, 'lowpass'); },
    })[n]?.();
  },
};

// 曲データ。mel は小節ごとに | で区切った MML（o=オクターブ l=長さ ><=上下 &なし .=付点）
const SONGS = {
  title: { bpm: 96, ch: 'C G Am Em F C Dm G C G Am Em F G C C', bass: 'soft', arp: 'roll', dr: 'b-------b-------', lead: 'triangle', v: .3,
    mel: 'o5 l8 e4.d c4<g4|>d4.c<b4g4|a4.b>c4e4|d2.r4|c4.<a>f4e4|e4.d<g4>c4|d4.e f4a4|g2.r4|o5 e4g4>c4<g4|b4.a g4d4|c4e4a4g4|e2.r4|f4.g a4>c4|<b4.a g4f4|e4.d c4<g4|>c2.r4' },
  tokyo: { bpm: 122, ch: 'F Bb F C F Bb C F Dm Am Bb F Gm C F C', bass: 'walk', arp: 'chop', dr: 'k-h-s-hhk-khs-h-', lead: 'p25', v: .17,
    mel: 'o4 l8 rcfa>c4<a4|b-4>d<b-f4r4|r>cc<afa>c4|<g2.r4|rcfa>c4d4|<b-4a g f4d4|e4gb->c<b-g4|f2.r4|r>dd<afa>d4|c4<a e a2|b-4>d<b-a4f4|a2.r4|rgb->d<b-4g4|e4gb->c4<g4|a4g f f4c4|g2.r4' },
  toronto: { bpm: 104, ch: 'D A Bm G D A G A Bm F#m G D Em A D D', bass: 'soft', arp: 'roll', dr: 'k-b-s-b-k-bks-b-', lead: 'p25', v: .15,
    mel: 'o5 l8 d4<a f+a4>d4|e4c+<a>c+4r4|d4<b f+b4>d4|<b2.r4|a4>d e f+4e d|e4.d c+4<a4|b4>d<b g4b4|a2.r4|>f+4.e d4<b4|a4.b >c+4<a4|b4>d g f+4d4|<a2.r4|>g4f+ e g4b4|a4g f+e4c+4|d4.e f+4e4|d2.r4' },
  usa: { bpm: 132, ch: 'G G C G D C G D G G C Cm G D G G', bass: 'boogie', arp: 'chop', dr: 'k-hhs-h-kkh-s-hh', lead: 'p25', v: .17,
    mel: 'o4 l8 b4>d<bg4b4|>dre<bd4r4|e4g e>c4<g4|b2.r4|a4>c<af+4d4|e4g a g4e4|d4g b>d4<b4|a2.r4|b4>d<bg4b4|>dr e g d4r4|e4<g>c e4c4|e-4<g>c e-2|d4<b g b4>d4|c4<a f+ a4>c4|<b4a b g4d4|g2.r4' },
  tense: { bpm: 84, ch: 'Am F Dm E Am F Dm E', bass: 'soft', arp: 'low', dr: 'k-------h-------', lead: 'triangle', v: .28,
    mel: 'o4 l8 a4.b>c4<b4|a2f2|d4.e f4a4|g+2.r4|>c4.<b a4e4|f4.g a4>c4|<b-4a f d4f4|e2.r4' },
  talk: { bpm: 88, ch: 'F Am Bb C F Dm Gm C', bass: 'soft', arp: 'roll', dr: '', lead: 'triangle', v: .28,
    mel: 'o5 l8 c4.<a f4a4|>c4.<b a4e4|d4f b- a4f4|g2.r4|a4.>c f4e4|d4.<a f4a4|b-4a g d4g4|e2.r4' },
  battle: { bpm: 158, ch: 'Am Am G G F F E E Dm Am Dm Am F G E E', bass: 'drive', arp: 'chop', dr: 'k-hks-hhk-hks-ss', lead: 'p12', v: .22,
    mel: 'o4 l8 a>ce<a>c<a e4|a>ce a g e c4|<b>dg<b>d<b g4|b>d g b a g d4|c<a>f c<a>c f4|a f c<a f a>c4|<b g+ e b g+ b>d4|e2.r4|f d<a>d f a d4|e c<a>c e a c4|f d<a>f a f d4|e a g e c<a b4|a>c f a g f c4|<b>d g b a g d4|<b>e g+ b g+ e<b4|>e2.r4' },
  boss: { bpm: 168, ch: 'Em Em C D Em Em C B Am Em Am B C D B B', bass: 'drive', arp: 'low', dr: 'k-kks-hkkhk-s-ss', lead: 'p25', v: .19,
    mel: 'o4 l8 e4b4a+b g f+|e g b>e<b4r4|c4g4f+g e c|d f+a>d<a4r4|e4>e4d+e<b g|b>e g f+e<b g4|c e g>c<b g e4|f+2.r4|a4>c<b a e c4|b4>e<b g e<b4|>a>c e c<a4c4|<b>d+f+a f+4d+4|e g>c e d c<g4|f+a>d f+e d<a4|b>d+f+<b>d+f+b4|b2.r4' },
  final: { bpm: 176, ch: 'Cm Ab Bb G Cm Ab Fm G Ab Bb Cm Cm Fm G Ab G', bass: 'drive', arp: 'low', dr: 'kkh-s-hkk-hks-ss', lead: 'p25', v: .2,
    mel: 'o4 l8 g4>c4d e-c<g|a-4>c4e-d c<a-|b-4>d4f e-d<b-|g4b>d<b4r4|>c4g4f+g e-c|e-4a-4g f e-c|f4a-4g a-f c|d<b>d f g4r4|a-4e-c a-4g4|b-4f d b-4a-4|g4e-c g4f+4|g2r2|f a->c<a-f c f4|g d<b>d g b>d4|c<a-e-c e-a->c4|<b2.r4' },
  hope: { bpm: 176, ch: 'C G Am F C G F G Am Em F C F G C C', bass: 'drive', arp: 'chop', dr: 'k-h-s-hkk-h-s-hh', lead: 'p25', v: .19,
    mel: 'o5 l8 e4.d c4<g4|>d4.c<b4g4|a4.b>c4e4|c2.r4|e4g4>c4<g4|b4.a g4d4|a4g f e4f4|g2.r4|>c4.<b a4e4|g4.f+ g4b4|a4.g f4>c4|<g2.r4|a4.b>c4<a4|b4.>c d4<b4|>c4<g4e4g4|>c2.r4' },
  station: { bpm: 92, ch: 'Eb Bb Cm Ab Eb Bb Ab Bb', bass: 'soft', arp: 'roll', dr: 'b---h-b-s---h-b-', lead: 'triangle', v: .3,
    mel: 'o5 l8 e-4.d e-4b-4|f4.e-d4<b-4|>c4.d e-4g4|c2.r4|e-4.f g4b-4|a-4g f d4f4|e-4.c<a-4>c4|<b-2.r4' },
  train: { bpm: 138, ch: 'Gm Gm Eb F Gm Gm Eb D', bass: 'drive', arp: 'low', dr: 'k-hhs-hkk-hhs-h-', lead: 'p12', v: .2,
    mel: 'o4 l8 g4b->d<b-4g4|a4b->c d4<b-4|g4b->e-d4<b-4|a>c<a f a4r4|b-4>d g f4d4|e-4d c d4<b-4|g b->e-d c<b-g4|f+2.r4' },
  ending: { bpm: 90, ch: 'C G Am Em F C F G C G Am Em F G C C', bass: 'soft', arp: 'roll', dr: 'b-h-s-h-b-hks-h-', lead: 'triangle', v: .32,
    mel: 'o5 l8 c4e4g4.e|d4<b4>d2|c4<a4>e4.c|<b2.r4|a4>c4f4.e|e4c4g2|a4g f e4f4|d2.r4|e4g4>c4.<b|b4a4g4d4|c4e4a4.g|g4e4<b2|>f4a4>c4<a4|g4b4>d4<b4|>c2<g2|>c2.r4' },
  over: { bpm: 66, once: 1, ch: 'Am F Dm E Am', bass: 'soft', arp: 'low', dr: '', lead: 'triangle', v: .3,
    mel: 'o4 l8 e4.d c4<a4|a4>c4<f2|f4e4d4f4|e2.r4|a1' },
};
const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const mf = m => 440 * 2 ** ((m - 69) / 12);
function parseMML(src) {            // → [{t,l,m}] を拍単位で返す
  let o = 4, L = 8; const out = [], bars = [];
  for (const bar of src.split('|')) {
    let t = 0; const re = /o(\d)|l(\d+)|([<>])|([a-gr])([+-]?)(\d*)(\.?)/g; let m; const base = bars.length * 4;
    while ((m = re.exec(bar))) {
      if (m[1]) o = +m[1]; else if (m[2]) L = +m[2]; else if (m[3]) o += m[3] === '>' ? 1 : -1;
      else {
        let l = 4 / (+m[6] || L); if (m[7]) l *= 1.5;
        if (m[4] !== 'r') out.push({ t: base + t, l, m: 12 * (o + 1) + NOTE[m[4]] + (m[5] === '+' ? 1 : m[5] === '-' ? -1 : 0) });
        t += l;
      }
    }
    bars.push(t);
  }
  return { out, bars };
}
const _songs = {};
function compileSong(name) {
  if (_songs[name]) return _songs[name];
  const s = SONGS[name], q = 60 / s.bpm, ev = [], chords = s.ch.split(' ');
  const add = (b, l, m, w, v) => ev.push({ t: b * q, l: l * q * .92, f: mf(m), w, v });
  for (const n of parseMML(s.mel).out) add(n.t, n.l, n.m, s.lead, s.v);
  chords.forEach((c, i) => {
    const m = /^([A-G])([#b]?)(m?)/.exec(c), root = NOTE[m[1].toLowerCase()] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    const b = i * 4, lo = 36 + (root > 7 ? root - 12 : root) + 0, tri = [0, m[3] ? 3 : 4, 7];
    const bs = { soft: [[0, 1.8, 0], [2, 1, 7], [3, 1, 0]], walk: [[0, 1, 0], [1, 1, 7], [2, 1, 12], [3, 1, 7]],
      boogie: [0, 4, 7, 9, 12, 9, 7, 4].map((x, k) => [k / 2, .5, x === 4 && m[3] ? 3 : x]), drive: [0, 0, 12, 0, 0, 12, 0, 7].map((x, k) => [k / 2, .45, x]) }[s.bass];
    for (const [t, l, x] of bs) add(b + t, l, lo + x, 'triangle', .34);
    const mid = 60 + root - (root > 5 ? 12 : 0);
    if (s.arp === 'roll') [0, 1, 2, 3, 2, 1, 2, 1].forEach((k, j) => add(b + j / 2, .6, mid + (k === 3 ? 12 : tri[k]), 'p25', .05));
    if (s.arp === 'chop') for (const t of [.5, 1.5, 2.5, 3.5]) for (const x of tri) add(b + t, .25, mid + x, 'p25', .045);
    if (s.arp === 'low') for (let j = 0; j < 16; j++) add(b + j / 4, .25, mid + tri[j % 3], 'p12', .045);
    [...(s.dr || '')].forEach((d, j) => { if (d !== '-') ev.push({ t: (b + j / 4) * q, d }); });
  });
  ev.sort((a, b) => a.t - b.t);
  return _songs[name] = { ev, len: chords.length * 4 * q, once: s.once };
}
