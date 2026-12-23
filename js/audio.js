// 사운드 관리자
// 효과음과 BGM 모두 칩튠 소리로 즉석 합성한다. BGM 곡은 music.js (감독관마다 한 곡 + 검증 긴장 음악).
// 나중에 음원 파일을 붙일 때는 SOUND_FILES에 경로만 적으면 된다.
//   예) bgm_main: 'audio/bgm_main.mp3', success: 'audio/success.wav'
const SOUND_FILES = {
  bgm_main: null,      // 메인 BGM (반복 재생)
  bgm_verify: null,    // 검증 미니게임 BGM
  bgm_story: null,     // 스토리·엔딩 BGM
  // 효과음: tap, success, caught, coin, gacha, rare, unlock, click, hit, right, wrong, win, lose
};

const Sound = {
  ctx: null, bgmVol: 0.6, sfxVol: 0.8, buffers: {}, bgmEl: null, bgmName: null,
  unlocked: false,
  unlock(){
    if (!this.ctx){
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { this.ctx = null; }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(()=>{});
    if (!this.unlocked){ this.unlocked = true; this.playBGM(this.bgmName || 'bgm_main', this.bgmArg); }
    else if (!Music.song && this.bgmName) this.playBGM(this.bgmName, this.bgmArg);
  },
  setVolumes(bgm, sfx){
    this.bgmVol = bgm; this.sfxVol = sfx;
    if (this.bgmEl) this.bgmEl.volume = bgm;
    Music.setVol(bgm);
  },
  // 메인 BGM = 지금 보고 있는 감독관의 곡. 단계가 바뀌면 곡도 바뀐다
  stageChanged(){ if (this.bgmName === 'bgm_main') this.playBGM('bgm_main'); },
  playBGM(name, arg){
    this.bgmName = name; this.bgmArg = arg;
    const url = SOUND_FILES[name];
    if (!this.unlocked) return;
    if (url){
      Music.stop();
      if (this.bgmEl && this.bgmEl.dataset.name === name) return;
      if (this.bgmEl){ this.bgmEl.pause(); this.bgmEl = null; }
      const el = new Audio(url); el.loop = true; el.volume = this.bgmVol; el.dataset.name = name;
      el.play().catch(()=>{}); this.bgmEl = el; return;
    }
    if (this.bgmEl){ this.bgmEl.pause(); this.bgmEl = null; }
    const cur = (typeof Game !== 'undefined' && Game.s) ? Game.s.cur : 1;
    Music.play(name === 'bgm_verify' ? 'verify' + (arg || cur) : name === 'bgm_story' ? 'story' : 'st' + cur);
  },
  play(name){
    if (this.sfxVol <= 0) return;
    const url = SOUND_FILES[name];
    if (url){ const a = new Audio(url); a.volume = this.sfxVol; a.play().catch(()=>{}); return; }
    const p = SFX[name]; if (!p || !this.ctx) return;
    try { p(this); } catch (e) {}
  },
  tone(freq, dur, type='square', vol=0.2, slide=0, delay=0){
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    const v = vol * this.sfxVol;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol=0.15, delay=0){
    const c = this.ctx, t = c.currentTime + delay;
    const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
    const d = buf.getChannelData(0); for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = buf;
    g.gain.setValueAtTime(vol*this.sfxVol, t); g.gain.exponentialRampToValueAtTime(0.0001, t+dur);
    s.connect(g); g.connect(c.destination); s.start(t);
  },
};

const SFX = {
  tap:    s => s.tone(880, 0.04, 'square', 0.06),
  click:  s => s.tone(660, 0.05, 'square', 0.08),
  success:s => { s.tone(988, 0.06, 'square', 0.07); s.tone(1319, 0.08, 'square', 0.07, 0, 0.05); },
  coin:   s => { s.tone(1568, 0.05, 'square', 0.06); s.tone(2093, 0.09, 'square', 0.06, 0, 0.05); },
  caught: s => { s.tone(220, 0.25, 'sawtooth', 0.12, -120); s.noise(0.12, 0.08); },
  gacha:  s => { for (let i=0;i<5;i++) s.tone(400+i*120, 0.05, 'square', 0.06, 0, i*0.05); },
  gtick:  s => s.tone(520, 0.035, 'square', 0.05),
  gtickHi:s => s.tone(760, 0.035, 'square', 0.06),
  gburst: s => { s.noise(0.25, 0.12); s.tone(220, 0.25, 'square', 0.08, 660); s.tone(1046, 0.18, 'square', 0.06, 0, 0.06); },
  gcard:  s => s.tone(1175, 0.03, 'square', 0.04),
  gnew:   s => { [1047,1319,1568,2093].forEach((f,i)=>s.tone(f, 0.14, 'square', 0.07, 0, i*0.07)); },
  rare:   s => { [784,988,1175,1568].forEach((f,i)=>s.tone(f, 0.12, 'square', 0.08, 0, i*0.08)); },
  unlock: s => { [523,659,784,1047].forEach((f,i)=>s.tone(f, 0.14, 'triangle', 0.12, 0, i*0.09)); },
  hit:    s => { s.noise(0.15, 0.15); s.tone(180, 0.2, 'square', 0.1, -80); },
  right:  s => { s.tone(784, 0.08, 'square', 0.08); s.tone(1175, 0.15, 'square', 0.08, 0, 0.08); },
  wrong:  s => { s.tone(300, 0.15, 'square', 0.1); s.tone(200, 0.25, 'square', 0.1, 0, 0.12); },
  win:    s => { [523,659,784,1047,784,1047].forEach((f,i)=>s.tone(f, 0.15, 'square', 0.08, 0, i*0.1)); },
  step:   s => { s.tone(90, 0.08, 'triangle', 0.18); s.tone(70, 0.1, 'triangle', 0.14, 0, 0.22); },
  dark:   s => { s.tone(140, 0.3, 'sawtooth', 0.08, -60); },
  lose:   s => { [392,349,311,262].forEach((f,i)=>s.tone(f, 0.2, 'triangle', 0.12, 0, i*0.15)); },
};

function vibrate(ms){
  try { if (Sound.unlocked && Game.s.settings.vib && navigator.vibrate) navigator.vibrate(ms); } catch (e) {}
}
