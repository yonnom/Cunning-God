// 배경음악 (베타버전 23): 음원 파일 없이 칩튠으로 즉석 합성한다.
// 감독관 45명마다 곡이 하나씩 있다 (MUSIC_TRACKS). 곡은 16마디 = A(4) A'(4) B(4) B'(4).
// 멜로디는 감독관 번호로 정해진 씨앗에서 만들어져서 늘 같은 곡이 나온다.
// 검증 BGM은 따로 (Music.verifyStep): 진행도가 오를수록 빨라지고, 감독관이 돌아보면 음악이 끊기고 심장 소리만 남는다.

const MUS_SC = {
  major:[0,2,4,5,7,9,11], minor:[0,2,3,5,7,8,10], dorian:[0,2,3,5,7,9,10], mixo:[0,2,4,5,7,9,10],
  lydian:[0,2,4,6,7,9,11], phryg:[0,1,3,5,7,8,10], harm:[0,2,3,5,7,8,11], phrdom:[0,1,4,5,7,8,10],
  whole:[0,2,4,6,8,10],
};

// 드럼 패턴 (16칸 = 1마디, 16분음표). k 킥, s 스네어, h 하이햇, o 열린 하이햇
const MUS_DRUM = {
  none:  {},
  light: { k:'x.......x.......', h:'....x.......x...' },
  pop:   { k:'x.....x.x.......', s:'....x.......x...', h:'x.x.x.x.x.x.x.x.' },
  march: { k:'x.......x.......', s:'x..xx.x.x..xx.xx', h:'' },
  rock:  { k:'x.x...x.x.x...x.', s:'....x.......x...', h:'x.x.x.x.x.x.x.x.' },
  fast:  { k:'x...x...x...x...', s:'....x.......x...', h:'xxxxxxxxxxxxxxxx' },
  swing: { k:'x.......x.......', s:'....x.......x...', h:'x...x.xxx...x.xx' },
  electro:{ k:'x...x...x...x...', s:'....x.......x...', h:'..x...x...x...x.', o:'..............x.' },
  heavy: { k:'xx..x.x.xx..x.xx', s:'....x.......x...', h:'x.x.x.x.x.x.x.x.' },
  tick:  { k:'x.......x.......', h:'x...x...x...x...' },
  waltz: { k:'x...........', s:'....x...x...', h:'' },
};

// [bpm, 음 높이(MIDI, 멜로디의 으뜸음), 음계, 코드 진행 A, 코드 진행 B, 멜로디 소리, 베이스, 화음, 드럼, 옵션]
// 소리: sq 사각파, p25·p12 좁은 펄스, tri 삼각파, saw 톱니파, sin 사인파
// 베이스: root4 oct8 walk drive oompah long pulse funk / 화음: none arp8 arp16 stab pad oompah alberti bell
// 옵션: sw.N 스윙, d.N 멜로디 밀도, stac 짧게, leg 길게, vib 비브라토, echo 메아리, dbl 두 겹, m3 3박자, sl 미끄러짐
const MUSIC_TRACKS = [
  [112, 72, 'major', [0,3,4,0], [3,4,2,5], 'tri', 'root4', 'bell',   'light', 'd.55 stac'],        // 1 유치원생: 동요
  [126, 74, 'major', [0,4,5,3], [3,0,4,4], 'p25', 'oct8',  'stab',   'pop',   'd.65'],             // 2 초등학생: 신나는 쉬는 시간
  [118, 70, 'major', [0,0,3,4], [3,3,0,4], 'sq',  'oompah','oompah', 'light', 'sw.25 d.6 sl'],     // 3 눈치 없는 친구: 엉뚱한 튜바
  [116, 69, 'dorian',[0,3,0,4], [5,3,6,4], 'p12', 'walk',  'stab',   'swing', 'sw.2 stac d.5'],    // 4 눈치 빠른 친구: 살금살금
  [124, 72, 'major', [0,5,3,4], [3,4,0,4], 'p25', 'drive', 'arp8',   'pop',   'd.6'],              // 5 부반장
  [108, 67, 'major', [0,4,5,3], [3,0,1,4], 'tri', 'root4', 'alberti','light', 'd.55 vib'],         // 6 반장: 모범생 클래식
  [132, 70, 'mixo',  [0,6,3,0], [3,4,6,4], 'sq',  'root4', 'stab',   'march', 'd.55 stac'],        // 7 생활부장: 호루라기 행진
  [138, 64, 'minor', [0,3,6,5], [3,5,6,4], 'saw', 'drive', 'stab',   'rock',  'd.6'],              // 8 선도부: 험악한 록
  [104, 65, 'major', [0,2,3,4], [5,3,1,4], 'p25', 'walk',  'arp8',   'pop',   'd.55 vib'],         // 9 전교부회장: 우아하게
  [120, 67, 'major', [0,4,3,4], [5,3,0,4], 'sq',  'oct8',  'stab',   'rock',  'dbl d.6'],          // 10 전교회장: 당선 팡파르
  [ 96, 65, 'harm',  [0,3,4,0], [5,3,4,4], 'saw', 'oompah','oompah', 'waltz', 'm3 d.5 vib'],       // 11 꼰대 학생: 거드름 왈츠
  [112, 68, 'minor', [0,3,0,4], [5,6,4,4], 'p12', 'oct8',  'none',   'tick',  'stac sw.15 d.65'],  // 12 고자질쟁이: 몰래 적는 소리
  [ 72, 65, 'major', [0,5,3,4], [3,0,1,4], 'tri', 'long',  'pad',    'none',  'sw.15 d.35 vib leg echo'], // 13 졸린 감독관: 자장가
  [144, 69, 'major', [0,4,5,4], [3,4,1,4], 'p25', 'pulse', 'arp16',  'fast',  'd.75 stac'],        // 14 교생: 허둥지둥
  [ 92, 67, 'dorian',[0,3,0,3], [5,6,0,4], 'tri', 'walk',  'pad',    'swing', 'sw.2 d.45 vib'],    // 15 기간제 선생님: 피곤한 재즈
  [100, 72, 'major', [0,5,1,4], [3,4,2,5], 'p25', 'root4', 'arp8',   'pop',   'd.5'],              // 16 일반 선생님: 평범한 하루
  [112, 69, 'lydian',[0,1,0,1], [3,4,5,4], 'tri', 'oct8',  'arp8',   'pop',   'dbl d.55 echo'],    // 17 옆 반 담임: 다정하게
  [104, 62, 'harm',  [0,3,4,0], [5,2,3,4], 'sq',  'root4', 'stab',   'pop',   'd.5'],              // 18 담임 선생님: 엄격하게
  [ 96, 67, 'dorian',[0,1,3,0], [3,4,1,4], 'p12', 'root4', 'arp16',  'tick',  'd.45'],             // 19 교무부장: 서류 시계태엽
  [140, 64, 'phryg', [0,1,0,6], [3,1,5,4], 'saw', 'drive', 'stab',   'rock',  'd.6'],              // 20 학생부장: 공포의 복도
  [152, 62, 'harm',  [0,5,3,4], [3,4,5,4], 'sq',  'pulse', 'stab',   'heavy', 'dbl d.65'],         // 21 학주: 폭주
  [100, 63, 'harm',  [0,4,5,4], [3,0,1,4], 'p25', 'root4', 'pad',    'march', 'd.5 vib dbl'],      // 22 교감: 근엄하게
  [ 92, 65, 'major', [0,3,4,0], [5,3,1,4], 'sq',  'root4', 'pad',    'march', 'd.45 vib dbl'],     // 23 교장: 조회 시간 행진
  [116, 66, 'minor', [0,0,5,4], [3,3,5,4], 'p12', 'oct8',  'arp16',  'tick',  'd.45 stac'],        // 24 교육청 장학사: 차가운 감사
  [108, 67, 'mixo',  [0,6,3,0], [5,3,6,4], 'p25', 'walk',  'stab',   'pop',   'dbl d.55'],         // 25 교육감: 선거 유세
  [100, 62, 'harm',  [0,5,3,4], [0,5,1,4], 'saw', 'oct8',  'pad',    'pop',   'dbl d.45 vib'],     // 26 교육부 장관: 권력의 그림자
  [128, 64, 'minor', [0,6,5,4], [3,6,5,4], 'sq',  'drive', 'stab',   'rock',  'd.6 sl'],           // 27 경찰: 순찰차
  [ 96, 62, 'dorian',[0,3,0,4], [5,3,6,4], 'tri', 'walk',  'pad',    'swing', 'sw.3 d.45 vib echo'], // 28 강력계 형사: 누아르
  [156, 64, 'phryg', [0,1,6,0], [3,1,6,4], 'saw', 'pulse', 'stab',   'heavy', 'dbl d.7'],          // 29 경찰 특공대: 진압 작전
  [120, 67, 'minor', [0,3,4,0], [5,3,6,4], 'sq',  'root4', 'stab',   'march', 'd.55 stac'],        // 30 군인 1개 분대: 군가
  [126, 65, 'harm',  [0,5,3,4], [3,4,0,4], 'sq',  'oct8',  'stab',   'march', 'dbl d.6'],          // 31 군인 1개 소대: 더 큰 군가
  [132, 62, 'minor', [0,5,6,0], [3,5,6,4], 'saw', 'drive', 'pad',    'heavy', 'dbl d.6'],          // 32 군부대 전체: 전쟁
  [118, 64, 'minor', [0,0,5,5], [3,3,6,4], 'sq',  'funk',  'stab',   'pop',   'echo d.5'],         // 33 국가정보원 요원: 첩보
  [124, 65, 'minor', [0,6,5,6], [3,4,5,4], 'p25', 'funk',  'arp8',   'rock',  'd.55'],             // 34 FBI 요원: 수사극
  [112, 67, 'dorian',[0,1,3,4], [5,3,1,4], 'p12', 'walk',  'stab',   'swing', 'sw.25 d.5 echo'],   // 35 CIA 요원: 스파이 재즈
  [140, 64, 'phrdom',[0,1,0,6], [5,1,6,0], 'p25', 'drive', 'arp16',  'fast',  'dbl d.65'],         // 36 인터폴: 국경 추격전
  [150, 62, 'phryg', [0,1,0,1], [3,1,5,6], 'saw', 'pulse', 'arp16',  'heavy', 'sl d.6'],           // 37 국가 비상대책본부: 경보
  [120, 69, 'minor', [0,5,3,4], [0,5,6,4], 'p12', 'oct8',  'arp16',  'electro','d.35 stac echo'],  // 38 CCTV: 기계음
  [126, 70, 'minor', [0,6,5,6], [3,4,5,4], 'sq',  'pulse', 'arp16',  'electro','d.5 stac echo dbl'], // 39 CCTV 10대
  [132, 64, 'phrdom',[0,1,5,0], [3,1,6,0], 'saw', 'drive', 'stab',   'rock',  'd.6 vib'],          // 40 열화상 카메라: 뜨거운 사막
  [120, 72, 'whole', [0,1,0,2], [3,2,1,2], 'sq',  'oct8',  'arp16',  'electro','stac d.55'],       // 41 로봇 감독관
  [128, 69, 'minor', [0,5,2,6], [3,5,2,6], 'saw', 'oct8',  'pad',    'electro','echo d.5 vib dbl'], // 42 최첨단 로봇: 신스웨이브
  [110, 70, 'whole', [0,1,4,1], [2,3,4,1], 'sin', 'long',  'arp16',  'tick',  'echo d.35 vib'],    // 43 인공지능 감시 시스템: 섬뜩한 계산
  [ 90, 72, 'lydian',[0,1,0,1], [5,4,1,1], 'tri', 'long',  'pad',    'light', 'echo d.3 vib leg'], // 44 위성 감시 시스템: 우주
  [100, 62, 'harm',  [0,5,3,4], [5,3,0,4], 'saw', 'oct8',  'pad',    'heavy', 'echo vib dbl d.5'], // 45 미래인: 신의 시험
];
const MUSIC_STORY = [84, 67, 'major', [0,5,3,4], [3,4,2,5], 'tri', 'long', 'pad', 'none', 'echo vib d.35 leg'];

function musRng(seed){
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

const Music = {
  id: null, song: null, step: 0, next: 0, timer: null, bus: null, vol: 0.6, waves: {}, noiseBuf: null,
  tn: { prog: 0, cue: false, look: false, hold: false, dark: false, quiz: false },

  ensure(){
    const c = Sound.ctx; if (!c) return false;
    if (!this.bus){
      this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -14; this.comp.ratio.value = 4;
      this.bus = c.createGain(); this.bus.gain.value = this.vol * 0.55;
      this.duck = c.createGain(); this.duck.gain.value = 1;
      this.bus.connect(this.duck); this.duck.connect(this.comp); this.comp.connect(c.destination);
      this.delay = c.createDelay(1.5); this.fb = c.createGain(); this.fb.gain.value = 0.32;
      this.send = c.createGain(); this.send.gain.value = 0.35;
      this.send.connect(this.delay); this.delay.connect(this.fb); this.fb.connect(this.delay); this.delay.connect(this.bus);
      const n = c.createBuffer(1, c.sampleRate, c.sampleRate), d = n.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = n;
    }
    return true;
  },
  setVol(v){ this.vol = v; if (this.bus) this.bus.gain.setTargetAtTime(v * 0.55, Sound.ctx.currentTime, 0.05); },
  pulse(duty){
    if (this.waves[duty]) return this.waves[duty];
    const c = Sound.ctx, N = 32, re = new Float32Array(N), im = new Float32Array(N);
    for (let k = 1; k < N; k++) im[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * duty);
    return this.waves[duty] = c.createPeriodicWave(re, im);
  },

  play(id){
    if (this.id === id && this.song) return;
    if (!this.ensure()) return;
    this.id = id; this.song = this.build(id); this.step = 0;
    this.next = Sound.ctx.currentTime + 0.1;
    this.duck.gain.cancelScheduledValues(Sound.ctx.currentTime); this.duck.gain.setValueAtTime(1, Sound.ctx.currentTime);
    if (this.song.echo) this.delay.delayTime.value = Math.min(1.4, 60 / this.song.bpm0 * 0.75);
    if (!this.timer) this.timer = setInterval(() => this.tick(), 25);
  },
  stop(){ this.id = null; this.song = null; if (this.timer){ clearInterval(this.timer); this.timer = null; } },
  tick(){
    const c = Sound.ctx; if (!this.song || !c || c.state !== 'running') return;
    if (this.next < c.currentTime - 0.25) this.next = c.currentTime + 0.05;   // 탭이 멈췄다 돌아오면 건너뛴다
    let guard = 0;
    while (this.next < c.currentTime + 0.18 && guard++ < 16){
      const sd = 60 / this.song.bpm() / 4, sw = this.song.swing, q = this.step % 4;
      const dur = sd * (q < 2 ? 1 + sw : 1 - sw);
      if (this.vol > 0) { try { this.song.render(this.next, this.step, sd); } catch (e) {} }
      this.next += dur; this.step++;
    }
  },

  // ---- 소리 내기 ----
  osc(t, midi, dur, wave, vol, o = {}){
    const c = Sound.ctx, f = 440 * Math.pow(2, (midi - 69) / 12);
    const os = c.createOscillator(), g = c.createGain();
    let mul = 1;
    if (wave === 'p25'){ os.setPeriodicWave(this.pulse(0.25)); mul = 0.55; }
    else if (wave === 'p12'){ os.setPeriodicWave(this.pulse(0.125)); mul = 0.6; }
    else { os.type = { sq:'square', tri:'triangle', saw:'sawtooth', sin:'sine' }[wave] || wave; mul = { sq:0.5, tri:1.15, saw:0.5, sin:1.25, square:0.5, triangle:1.15, sawtooth:0.5, sine:1.25 }[wave] || 1; }
    os.frequency.setValueAtTime(o.from ? f * Math.pow(2, o.from / 12) : f, t);
    if (o.from) os.frequency.exponentialRampToValueAtTime(f, t + Math.min(0.08, dur * 0.5));
    if (o.det) os.detune.value = o.det;
    const v = vol * mul, a = o.att || 0.005, end = t + Math.max(0.03, dur);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a);
    if (o.pluck) g.gain.setTargetAtTime(v * 0.25, t + a, dur * 0.35);
    g.gain.setValueAtTime(o.pluck ? v * 0.25 : v, Math.max(t + a, end - 0.03)); g.gain.linearRampToValueAtTime(0, end);
    if (o.vib && dur > 0.28){
      const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(18, t + 0.25);
      l.connect(lg); lg.connect(os.detune); l.start(t); l.stop(end + 0.02);
    }
    os.connect(g); g.connect(this.bus); if (o.echo) g.connect(this.send);
    os.start(t); os.stop(end + 0.02);
  },
  noise(t, dur, vol, hp, bp){
    const c = Sound.ctx, s = c.createBufferSource(), g = c.createGain(), fl = c.createBiquadFilter();
    s.buffer = this.noiseBuf; fl.type = bp ? 'bandpass' : 'highpass'; fl.frequency.value = bp || hp;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dur);
    s.connect(fl); fl.connect(g); g.connect(this.bus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  kick(t, vol = 0.5){
    const c = Sound.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
    o.connect(g); g.connect(this.bus); o.start(t); o.stop(t + 0.2);
  },
  snare(t, vol = 0.16){ this.noise(t, 0.13, vol, 0, 1800); this.osc(t, 50, 0.06, 'tri', vol * 0.6); },
  hat(t, vol = 0.05, open){ this.noise(t, open ? 0.14 : 0.035, vol, 7000); },

  // ---- 곡 만들기 ----
  build(id){
    if (id.startsWith('verify')) return this.buildVerify(+id.slice(6) || 1);
    const spec = id === 'story' ? MUSIC_STORY : MUSIC_TRACKS[Math.max(0, Math.min(MUSIC_TRACKS.length - 1, (+id.slice(2) || 1) - 1))];
    return this.buildSong(spec, id === 'story' ? 999 : +id.slice(2));
  },
  buildSong(spec, seed){
    const [bpm, key, scn, progA, progB, lw, bs, hs, ds, opt] = spec;
    const has = f => (' ' + opt + ' ').includes(' ' + f + ' ');
    const num = (f, d) => { const m = opt.match(new RegExp('(?:^| )' + f + '\\.(\\d+)')); return m ? +('0.' + m[1]) : d; };
    const sc = MUS_SC[scn], L = sc.length, m3 = has('m3'), BS = m3 ? 12 : 16, beat = 4;
    const dens = num('d', 0.5), swing = num('sw', 0) * 0.6, rng = musRng(seed * 7919 + 13);
    const idx = i => key + 12 * Math.floor(i / L) + sc[((i % L) + L) % L];
    const tones = c => { const r = []; for (let o = -14; o <= 21; o += L) [0, 2, 4].forEach(k => r.push(c + k + o)); return r; };
    const near = (arr, x, lo, hi) => { let b = arr[0], bd = 1e9; arr.forEach(v => { if (v < lo || v > hi) return; const d = Math.abs(v - x) + rng() * 0.6; if (d < bd){ bd = d; b = v; } }); return b; };

    const rhythm = cad => {
      const r = [];
      if (cad){ r.push(0); if (dens > 0.5) r.push(beat); if (rng() < 0.5) r.push(beat * 2); return r; }
      for (let s = 0; s < BS; s += 2){
        const strong = s % beat === 0;
        if (s === 0 || rng() < dens * (strong ? 1.15 : 0.75)){
          r.push(s);
          if (dens > 0.55 && !has('leg') && rng() < (dens - 0.45) * 0.8 && s + 1 < BS) r.push(s + 1);
        }
      }
      return r;
    };
    const melody = (prog, lo, hi, endRoot) => {
      const bars = []; let cur = lo + 3, last = 0;
      const rA = rhythm(false), rB = rhythm(false);
      const rs = [rA, rB, rA, rhythm(true)];
      for (let b = 0; b < 4; b++){
        const c = prog[b], ct = tones(c), notes = {};
        const on = rs[b];
        on.forEach((s, j) => {
          const d = (j + 1 < on.length ? on[j + 1] : BS) - s;
          let i;
          if (b === 3 && j === on.length - 1) i = near(tones(endRoot ? 0 : c).filter((v, k) => endRoot ? true : k % 3 !== 1), cur, lo, hi);
          else if (s % (m3 ? BS : beat * 2) === 0) i = near(ct, cur + (rng() < 0.5 ? -1 : 1), lo, hi);
          else {
            let st = [-2, -1, -1, -1, 1, 1, 1, 2, 0, 3, -3][Math.floor(rng() * 11)];
            if (Math.abs(last) >= 2) st = -Math.sign(last) * (rng() < 0.7 ? 1 : 2);
            i = cur + st; if (i > hi) i = hi - 1; if (i < lo) i = lo + 1;
          }
          last = i - cur; cur = i; notes[s] = { i, d };
        });
        bars.push({ c, mel: notes });
      }
      return bars;
    };
    const A = melody(progA, 0, L + 3, false), A2 = melody(progA, 0, L + 3, true);
    const B = melody(progB, 2, L + 5, false), B2 = melody(progB, 2, L + 5, false);
    const copy = (src, last) => [src[0], src[1], src[2], last[3]];
    const bars = [...A, ...copy(A, A2), ...B, ...copy(B, B2)].map((b, k) => ({ ...b, sec: k < 8 ? 0 : 1 }));

    const lead = { wave: lw, vib: has('vib'), echo: has('echo'), dbl: has('dbl'), stac: has('stac'), leg: has('leg'), sl: has('sl') };
    let drum = MUS_DRUM[m3 ? (ds === 'none' ? 'none' : 'waltz') : ds] || {};
    const self = this;
    return {
      bpm0: bpm, bpm: () => bpm, swing, echo: lead.echo,
      render(t, step, sd){
        const bi = Math.floor(step / BS) % bars.length, s = step % BS, bar = bars[bi], c = bar.c;
        const root = sc[((c % L) + L) % L], ch = [0, 2, 4].map(k => idx(c + k) - key);
        const B8 = key - 24 + root, sec = bar.sec;
        // 멜로디
        const n = bar.mel[s];
        if (n){
          const g = lead.stac ? 0.5 : lead.leg ? 1.0 : 0.85, dur = n.d * sd * g;
          const mid = idx(n.i), vol = 0.12;
          self.osc(t, mid, dur, lead.wave, vol, { vib: lead.vib, echo: lead.echo, from: lead.sl && n.d >= 4 ? -2 : 0, att: lead.leg ? 0.04 : 0.005 });
          if (lead.dbl) self.osc(t, mid + (sec ? 12 : 0) - (sec ? 0 : 12), dur, lead.wave === 'saw' ? 'saw' : 'p25', vol * 0.45, { det: 7 });
        }
        // 베이스
        const bv = 0.16, bw = 'tri';
        const bq = (m, d) => self.osc(t, m, d * sd * 0.9, bw, bv);
        if (bs === 'root4'){ if (s % 4 === 0) bq(B8, 3); }
        else if (bs === 'oct8'){ if (s % 2 === 0) bq(B8 + (s % 4 === 2 ? 12 : 0), 1.6); }
        else if (bs === 'drive'){ if (s % 2 === 0) bq(B8, 1.5); }
        else if (bs === 'pulse'){ bq(B8 + (s % 8 === 6 ? 12 : 0), 0.8); }
        else if (bs === 'long'){ if (s === 0) self.osc(t, B8, BS * sd * 0.95, bw, bv * 0.9, { att: 0.03 }); }
        else if (bs === 'oompah'){ if (m3 ? s === 0 : s % 8 === 0) bq(B8 + (s === 8 ? 7 : 0), 3); }
        else if (bs === 'funk'){ const p = 'x..x..x...x.x..x'; if (p[s] === 'x') bq(B8 + (s === 10 || s === 15 ? 12 : 0), 1.5); }
        else if (bs === 'walk'){
          if (s % 4 === 0){
            const nb = bars[(bi + 1) % bars.length], nr = key - 24 + sc[((nb.c % L) + L) % L];
            const w = [B8, key - 24 + ch[1], key - 24 + ch[2], nr - 1][s / 4 | 0];
            bq(w, 3.2);
          }
        }
        // 화음
        const hv = 0.045, hm = key - 12;
        if (hs === 'arp8'){ if (s % 2 === 0) self.osc(t, hm + [ch[0], ch[1], ch[2], ch[0] + 12][(s / 2) % 4], sd * 1.6, 'p25', hv * 1.2, { pluck: 1 }); }
        else if (hs === 'arp16'){ self.osc(t, hm + 12 + [ch[0], ch[1], ch[2], ch[1]][s % 4], sd * 0.8, 'p12', hv * (sec ? 1.1 : 0.8), { pluck: 1 }); }
        else if (hs === 'stab'){ if (s % 4 === 2) ch.forEach(x => self.osc(t, hm + x, sd * 1.2, 'p25', hv)); }
        else if (hs === 'pad'){ if (s === 0) ch.forEach(x => self.osc(t, hm + x, BS * sd * 0.98, 'tri', hv * 1.2, { att: 0.15, echo: lead.echo })); }
        else if (hs === 'oompah'){ if (m3 ? s === 4 || s === 8 : s % 8 === 4) ch.forEach(x => self.osc(t, hm + x, sd * 1.5, 'p25', hv)); }
        else if (hs === 'alberti'){ if (s % 2 === 0) self.osc(t, hm + [ch[0], ch[2], ch[1], ch[2]][(s / 2) % 4], sd * 1.8, 'tri', hv * 2); }
        else if (hs === 'bell'){ if (s === 0 || s === 6 || s === 12) self.osc(t, key + 12 + ch[(s / 6) % 3], sd * 3, 'sin', hv * 1.4, { pluck: 1 }); }
        // 드럼
        if (drum.k && drum.k[s] === 'x') self.kick(t, 0.45);
        if (drum.s && drum.s[s] === 'x') self.snare(t, ds === 'march' && s % 4 ? 0.08 : 0.15);
        if (drum.h && drum.h[s] === 'x') self.hat(t, 0.04 + (sec ? 0.01 : 0));
        if (drum.o && drum.o[s] === 'x') self.hat(t, 0.04, true);
        if (s === 0 && (bi === 0 || bi === 8) && ds !== 'none' && ds !== 'light') self.noise(t, 0.6, 0.07, 4000);   // 심벌
      },
    };
  },

  // ---- 검증 BGM: 긴장감 ----
  setTension(o){ Object.assign(this.tn, o); },
  buildVerify(stage){
    const self = this, tn = this.tn, key = 57 + (stage % 6), sc = MUS_SC.harm, prog = [0, 5, 3, 4];
    const rng = musRng(stage * 31 + 7);
    const mel = [0, 1, 2, 3].map(b => [0, 6, 8, 12, 14].map(s => ({ s, i: prog[b] + [0, 2, 4, 7][Math.floor(rng() * 4)] })));
    return {
      bpm0: 110, swing: 0, echo: false,
      bpm: () => tn.quiz ? 96 : 108 + Math.min(1, tn.prog) * 60,
      render(t, step, sd){
        const s = step % 16, bi = Math.floor(step / 16) % 4, c = prog[bi], p = Math.min(1, tn.prog);
        const up = p >= 0.75 ? 1 : 0, k = key + up;                     // 마지막 1/4은 반음 올라간다
        const L = sc.length, idx = i => k + 12 * Math.floor(i / L) + sc[((i % L) + L) % L];
        const ch = [0, 2, 4].map(x => idx(c + x) - k);
        const dk = tn.dark ? 0.45 : 1;
        // 심장 소리: 늘 들린다. 위험할수록 빨라진다
        const fast = tn.cue || tn.look;
        const lub = fast ? s % 4 === 0 : s === 0 || (p > 0.5 && s === 8), dub = fast ? s % 4 === 2 : s === 3 || (p > 0.5 && s === 11);
        if (lub) self.kick(t, 0.5 * dk); else if (dub) self.kick(t, 0.3 * dk);
        if (tn.quiz){                                                    // 문제 풀이: 째깍째깍 + 낮은 화음
          if (s % 4 === 0) self.osc(t, k + 24, 0.03, 'sq', 0.05);
          if (s === 0) ch.forEach(x => self.osc(t, k - 12 + x, 16 * sd, 'tri', 0.04, { att: 0.2 }));
          return;
        }
        if (tn.look){                                                    // 감독관이 보고 있다: 낮은 울림만
          if (s === 0) self.osc(t, k - 24, 16 * sd, 'saw', 0.05 * dk, { att: 0.1 });
          if (s % 2 === 0) self.osc(t, k + 13, sd * 0.9, 'sin', 0.025 * dk);
          return;
        }
        if (tn.cue){                                                     // 돌아보려 한다: 날카로운 떨림
          self.osc(t, k + 12 + (s % 2), sd * 0.9, 'p12', 0.06 * dk);
          if (s === 0) self.osc(t, k - 24, 16 * sd, 'saw', 0.06 * dk, { att: 0.05 });
          return;
        }
        // 평소: 낮은 오스티나토 베이스
        if (s % 2 === 0) self.osc(t, k - 24 + ch[0] + (s % 8 === 6 ? 1 : 0), sd * 1.5, 'tri', 0.16 * dk);
        // 화음 반복음: 컨닝 중이면 16분, 아니면 8분
        if (tn.hold || s % 2 === 0) self.osc(t, k + [ch[0], ch[1], ch[2], ch[1]][s % 4], sd * 0.8, 'p12', (tn.hold ? 0.05 : 0.03) * dk, { pluck: 1 });
        // 컨닝 중이면 사각사각 하이햇
        if (tn.hold && !tn.dark) self.hat(t, s % 4 === 0 ? 0.05 : 0.03);
        if (p > 0.3 && s === 12) self.snare(t, 0.12 * dk);
        // 진행도 절반이 넘으면 불안한 멜로디
        if (p > 0.45){ const n = mel[bi].find(m => m.s === s); if (n) self.osc(t, idx(n.i), sd * 1.8, 'p25', 0.07 * dk, { vib: 1 }); }
        // 마지막 구간: 스네어 연타가 점점 커진다
        if (p > 0.85 && bi === 3 && s >= 8) self.snare(t, (0.04 + (s - 8) * 0.012) * dk);
        if (s === 0 && bi === 0 && p > 0.3) self.noise(t, 0.5, 0.05 * dk, 4000);
      },
    };
  },
};
