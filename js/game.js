// 게임 규칙과 상태 (기획안 v2의 공식)
const MAX_STAGE = 45;
const F = {
  value: s => 10 * Math.pow(2.5, s - 1),
  MY_ACC: 70,          // 나의 기본 정답률
  ACC_FLOOR: 20,       // 정답률은 이 아래로 내려가지 않는다
  AUX_EFF: 10,         // 보조도구: 한 번 사면 그 감독관에게 성공률 +10% (있으면 좋은 보너스, 필수 아님)
  auxCost: s => F.value(s) * 4,
  // 다음 감독관 해금: 성공 횟수 조건 없이 돈만 낸다. 시험 가치 × 11 × 1.072^(i) → 11배 ~ 219배 (베타버전 7, 전 16배)
  // 베타버전 34까지의 해금 비용. 자리 추가·조력자 고용 비용은 그대로 이것의 배수로 쓴다
  unlockBase: s => F.value(s) * 11 * Math.pow(1.072, s - 1),
  // 베타버전 36: 해금 비용만 20% 올림 (배수 11 → 13.2, 베타버전 35는 25%)
  unlockCost: s => F.unlockBase(s) * 1.2,
  fineRate: s => 0.30 + 0.50 * (s - 1) / 44,               // 벌금: 시험 가치의 30% ~ 80%
  // 자리 추가 (베타버전 11): 예전 값(100 × 12^(n−1))과 '(7+n)번 감독관 해금비 × 0.8' 중 큰 값. n = 지금 열린 자리 수
  // → 2번째 자리 8.7만원, 3번째 23.4만원, 4번째 62.8만원, 5번째 168만원, 6번째 451만원 (7·8번째는 그대로) 조력자가 열리자마자 여러 자리를 한 번에 열지 못한다
  seatCost: opened => Math.max(100 * Math.pow(12, opened - 1), 0.8 * F.unlockBase(Math.min(MAX_STAGE - 1, 7 + opened))),
  pullCost: n => n === 100 ? 900 : n === 10 ? 90 : 10 * n,
  // 상점 다이아 (베타버전 12: 무료 초보자 선물 대신 판매). 결제는 UI.purchase (출시 때 스토어 결제)
  DIA_PACKS: [{ dia: 900, won: 1000 }, { dia: 4500, won: 5000 }, { dia: 9000, won: 9000, tag: '10% 이득' }],
  // 조력자 고용비 (베타버전 7): '값 단계'의 해금 비용 × 0.5. 값 단계 = 바로 다음 조력자가 처음 필요해지는 감독관 − 1
  // (필요 단계: 그 조력자 없이는 정답률 100%가 안 되는 첫 감독관. 마지막 조력자는 45). 같은 값 단계면 1.3배씩, 앞 조력자보다 최소 1.2배.
  // → 지금 감독관에서 100%를 만드는 조력자는 해금비의 절반쯤, 다음 감독관을 100%로 만드는 조력자는 지금 해금비보다 비싸다.
  HIRE_K: 0.5, HIRE_G: 1.3, HIRE_FLOOR: 8,   // 값 단계는 최소 8 (베타버전 9: 조력자가 열리는 8~9단계 전 값으로 싸게 팔리지 않게)
  hireCost: j => j === 0 ? 0 : F.hirePrices()[j + 1],    // j = 조력자 번호 - 1 (첫 조력자는 무료)
  needStage(n){        // 조력자 n번이 처음 필요해지는 감독관 번호
    const a = HELPERS.slice(0, n - 1).map(h => h.a).sort((x, y) => y - x).slice(0, 8).reduce((p, q) => p + q, 0);
    for (let st = 1; st <= MAX_STAGE; st++) if (F.MY_ACC + a - SUPERVISORS[st-1].d < 100) return st;
    return MAX_STAGE;
  },
  hirePrices(){
    if (F._hp) return F._hp;
    const pr = [0], grp = {}; let prev = 0;
    const L = HELPERS.length;
    for (let n = 1; n <= L; n++){
      const st = Math.max(F.HIRE_FLOOR, Math.min(MAX_STAGE, n < L ? F.needStage(n + 1) - 1 : MAX_STAGE)), g = grp[st] || 0; grp[st] = g + 1;
      const c = Math.max(F.HIRE_K * F.unlockBase(st) * Math.pow(F.HIRE_G, g), prev * 1.2);
      pr.push(c); prev = c;
    }
    return (F._hp = pr);
  },
  // 뽑기 확률: 가진 최고 도구가 x번이면 x 1%, x+1 0.1%, x+2 0.01%, 나머지 98.89%는 x 미만에 나눈다.
  // 1번만 가진 동안(또는 아무것도 없을 때)은 1번 100%: 2번은 1번 10개를 합성해야 얻는다.
  // x 미만은 x-1이 가장 많고 한 칸 내려갈 때마다 절반(GACHA_Q)이 된다.
  GACHA_Q: 0.5,
  GACHA_P: [0.01, 0.001, 0.0001],
  gachaProbs(x){
    const p = {};
    if (x <= 1) return { 1: 1 };
    const [px, p1, p2] = F.GACHA_P, below = 1 - px - p1 - p2;
    p[x] = px; let rest = 0;
    [[1, p1], [2, p2]].forEach(([d, v]) => { if (x + d <= 40) p[x + d] = v; else rest += v; });
    if (x === 1){ p[1] += below + rest; return p; }
    p[x] += rest;
    let sw = 0; for (let n=1; n<x; n++) sw += Math.pow(F.GACHA_Q, x - 1 - n);
    for (let n=1; n<x; n++) p[n] = below * Math.pow(F.GACHA_Q, x - 1 - n) / sw;
    return p;
  },
  unlockDia: i => 100 + 4 * i,         // 베타버전 7: 2배 (전 50 + 2i)
  // 베타버전 33: 2~9단계 해금은 강화노트 2개로 줄였다 (i = 해금 전 최고 단계 − 1, i 8 = 10단계 해금은 그대로 10개)
  unlockNotes: i => i < 8 ? 2 : 6 + Math.floor(i / 2),
  dropAmt: s => 1 + Math.floor((s - 1) / 10),
  NOTE_P: 0.15,                                      // 컨닝 성공 시 강화노트가 나올 확률
  noteAmt: s => 1 + Math.floor((s - 1) / 15),
  // 검증: 10번째 감독관부터 감독관마다 한 번씩. 정해진 시간 동안 들키지 않고 컨닝하면 성공.
  // 베타버전 39: 버텨야 하는 시간을 단계별로 (10~24단계 10초, 25~39단계 15초, 40단계부터 20초. 전에는 모두 20초)
  vHold: s => s >= 40 ? 20 : s >= 25 ? 15 : 10,
  V_START: 10, V_COOL_MS: 5 * 60 * 1000, V_QTIME: 20,
  verifyDia: s => 300 + 10 * (s - 10),   // 베타버전 7: 2배 (전 150 + 5(i-10))
  // 탭 한 번에 차는 시험 진행도. 베타버전 51: 20단계까지 올림 (15%→2% 를 20%→4% 로), 21단계부터는 2% 그대로
  tapGain: s => (s <= 20 ? 20 - 16 * (s - 1) / 19 : 2) / 100,
  UPG: {
    // 베타버전 33: 비용 2배 (전 2 + L/4 + L²/160 등)
    cycle:   { max:40, name:'시험 주기 단축', icon:'clock', cost: L => Math.round(4 + L/2 + L*L/80) },
    fine:    { max:50, name:'벌금 감면',     icon:'fine',  cost: L => Math.round(4 + 0.3*L + 0.008*L*L) },
    offline: { max:50, name:'오프라인 수익', icon:'moon',  cost: L => Math.round(4 + 0.4*L + 0.01*L*L) },
  },
  cycleSec: L => 5 - 0.1 * L,
  fineMul: L => 1 - L / 75,
  offlinePct: L => 0.10 + 0.008 * L,
  FREE_PULL: [1],                                   // 첫 무료 뽑기: 1회, 1번 도구
  AD_MS: 10 * 60 * 1000,
  AD_SEC: 15,       // 광고 길이 (초, 베타버전 21에서 검증 이어 하기 광고도 같음)
  AD_PRICE: 3900,   // 광고 제거 가격 (원, 베타버전 20)
};

// 퀘스트: 줄마다 따로 진행된다. 보상은 베타버전 7에서 모두 2배. 한 줄에서 하나를 받으면 그 줄의 다음 퀘스트가 열린다.
// 베타버전 34: 모든 퀘스트 보상 −40 다이아 (검증 다이아의 비중을 높이려고) → 베타버전 36: +20 (베타버전 33 대비 −20)
const QUESTS = {
  tap:    { name:'탭', t:[20,50,100,150,250,400,600,800,1000,1300,1600,2000,2500,3000,4000,5000], r:(n, i) => i < 8 ? 220 : 100, label: n => `교실을 ${n}번 탭하기` },
  tool:   { name:'컨닝 도구', t:Array.from({ length: 38 }, (_, i) => i + 3), r: n => n <= 8 ? 380 : n <= 16 ? 220 : 100, label: n => `컨닝 도구 #${n} 얻기` },
  helper: { name:'조력자', t:[1,2,3,4,5,6,8,10,12,14,16,18,20,23,26,29,32,35,38,41,44,47,50,53,56,58], r: n => n <= 10 ? 380 : 140, label: n => `조력자 ${n}명 고용하기` },
  vclear: { name:'검증 성공', t:[1,2,3,5,7,10,13,16,20,24,28,32,36], r: () => 100, label: n => `검증 ${n}번 성공하기` },
  vquiz:  { name:'검증 문제', t:[1,2,3,5,8,12,16,20], r: () => 60, label: n => `검증에서 문제 ${n}개 맞히기 (누적)` },
  upg:    { name:'강화', t:[1,2,3,5,7,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95,100,105,110,115,120,125,130,135,140], r: n => n <= 20 ? 220 : 100, label: n => `강화 레벨 합계 ${n} 만들기` },
};
const QUEST_KEYS = ['tap', 'tool', 'helper', 'upg', 'vclear', 'vquiz'];
const TAP_MAX = 30;   // 1초에 반영하는 탭 최대 횟수 (베타버전 49: 20 → 30, 네 손가락 연타)
const TAP_SAME_MS = 25;   // 이 시간(밀리초) 안에 닿은 손가락들은 동시에 누른 것으로 보고 한 번만 센다

function todayKey(){ const d = new Date(); return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate(); }

function freshState(){
  const now = Date.now();
  return {
    v: CONFIG.SAVE_VERSION, savedAt: 0,
    money: 0, dia: 0, notes: 0,
    maxStage: 1, cur: 1, best45: 0,
    tools: new Array(41).fill(0), topTool: 0, equip: 0, freePull: false, mailGot: {},   // equip 0 = 가장 높은 도구 자동 장착
    helpersUnlocked: false, helpers: 0, seats: new Array(8).fill(-1), firstSeatFree: true,
    aux: {}, auxOff: {}, upg: { cycle: 0, fine: 0, offline: 0 },
    // 검증: done = 성공한 감독관, qs = 감독관별 이미 나온 문제 번호들 (cool·qi는 옛 저장 호환용, 안 씀)
    verify: { done: {}, cool: {}, qi: {}, qs: {} },
    ad: { until: 0, day: '', used: 0 },
    adRemoved: false,
    stats: { succ: 0, caught: 0, earned: 0, exams: 0, verifyBest: 0, verifyRuns: 0 },
    seen: { scenes: [], ending: false, tips: {} },
    settings: { bgm: 0.6, sfx: 0.8, vib: true, test: false, speed5: false, autoMerge: true },
    // vCorrect: 이번 회차 검증에서 맞힌 문제 수 (누적)
    quest: { taps: 0, vCorrect: 0, idx: { tap: 0, tool: 0, helper: 0, upg: 0, vclear: 0, vquiz: 0 } },
    examT: 0, lastActive: now,
  };
}

const Game = {
  s: freshState(),
  listeners: {},
  paused: 0,          // 스토리·검증·엔딩 중에는 시험 정지
  tapLog: [],
  on(ev, fn){ (this.listeners[ev] = this.listeners[ev] || []).push(fn); },
  emit(ev, data){ (this.listeners[ev] || []).forEach(fn => fn(data)); },

  load(d){
    const base = freshState();
    const s = Object.assign(base, d || {});
    s.upg = Object.assign(freshState().upg, s.upg);
    s.stats = Object.assign(freshState().stats, s.stats);
    s.seen = Object.assign(freshState().seen, s.seen); s.seen.tips = s.seen.tips || {};
    s.settings = Object.assign(freshState().settings, s.settings);
    s.ad = Object.assign(freshState().ad, s.ad);
    // 베타버전 7: 자동탭 삭제. 자동탭 속도에 쓴 강화노트는 돌려준다
    if (s.upg.auto > 0){ for (let L=0; L<s.upg.auto; L++) s.notes += Math.round(3 + 0.3*L + 0.01*L*L); }
    delete s.upg.auto; delete s.auto;
    s.quest = Object.assign(freshState().quest, s.quest); s.quest.idx = Object.assign(freshState().quest.idx, s.quest.idx);
    s.verify = Object.assign(freshState().verify, s.verify);
    ['prog', 'tickets', 'ticketTs'].forEach(k => delete s[k]);
    ['vsurv', 'hard'].forEach(k => delete s.quest.idx[k]);
    if (!Array.isArray(s.tools) || s.tools.length < 41) s.tools = new Array(41).fill(0);
    if (!Array.isArray(s.seats) || s.seats.length !== 8) s.seats = new Array(8).fill(-1);
    this.s = s;
  },

  // ===== 계산 =====
  top(){ return this.s.topTool || 0; },                 // 지금까지 얻은 가장 높은 도구 = 뽑기 기준 x
  // 장착 도구: 플레이어가 고른 도구 (고르지 않았으면 가장 높은 도구). 성공률·컨닝 모션에 쓰인다.
  equipped(){ const e = this.s.equip || 0, t = this.top(); return e > 0 && e <= t ? e : t; },
  equip(id){ const t = this.top(); if (id < 1 || id > t) return false; this.s.equip = id === t ? 0 : id; this.emit('equip', id); return true; },
  toolEff(){ const t = this.equipped(); return t ? TOOLS[t-1].e : 0; },
  seated(){ const out = []; this.s.seats.forEach((h, cell) => { if (h >= 0) out.push({ h, cell }); }); return out; },
  openedSeats(){ return this.s.seats.filter(v => v !== -1).length; },
  // 앉힌 조력자 정답률의 합 (자리 위치에 따른 효과는 없다)
  teamBonus(){ return this.seated().reduce((a, o) => a + HELPERS[o.h].a, 0); },
  // 정답률(%) = 나 70 + 조력자 합 − 시험 난이도, 20 ~ 100
  accRaw(stage = this.s.cur){ return F.MY_ACC + this.teamBonus() - SUPERVISORS[stage-1].d; },
  accPct(stage = this.s.cur){ return Math.max(F.ACC_FLOOR, Math.min(100, this.accRaw(stage))); },
  score(stage = this.s.cur){ return Math.floor(this.accPct(stage)); },
  teamAcc(stage){ return this.accPct(stage) / 100; },
  // 보조도구: ownsAux = 샀는지, hasAux = 샀고 장착 중인지 (베타버전 28부터 해제 가능, s.auxOff[단계] = 1이면 해제)
  ownsAux(st){ return (this.s.aux[st] || 0) > 0; },
  hasAux(st){ return this.ownsAux(st) && !(this.s.auxOff && this.s.auxOff[st]); },
  toggleAux(st){ if (!this.ownsAux(st)) return; const o = this.s.auxOff = this.s.auxOff || {}; if (o[st]) delete o[st]; else o[st] = 1; },
  auxMissing(st = this.s.cur){ return !!SUPERVISORS[st-1].aux && !this.ownsAux(st); },
  // 성공률(%) = 75 + 장착한 컨닝 도구 + 보조도구(있으면 +10) − 감시력, 5 ~ 100
  succRate(stage = this.s.cur){
    const r = 75 + this.toolEff() + (this.hasAux(stage) ? F.AUX_EFF : 0) - SUPERVISORS[stage-1].s;
    return Math.max(5, Math.min(100, r)) / 100;
  },
  cycle(){ return F.cycleSec(this.s.upg.cycle); },
  incomeNow(st = this.s.cur){ return F.value(st) * this.score(st) / 100 * this.moneyMul(); },   // 성공 한 번의 수입
  fineNow(st = this.s.cur){ return F.value(st) * F.fineRate(st) * F.fineMul(this.s.upg.fine); },  // 들켰을 때 벌금
  moneyMul(){ return this.adActive() ? 2 : 1; },
  diaP(){ return 0.10; },
  adActive(){ return this.s.adRemoved || this.s.ad.until > Date.now(); },   // 광고 제거를 사면 항상 2배
  atTop(){ const s = this.s; return s.cur === s.maxStage && s.maxStage < MAX_STAGE; },
  canUnlock(){ return this.atTop() && this.s.money >= F.unlockCost(this.s.maxStage); },
  // 검증 오답 지우기: 그 감독관에서의 정답률이 60% 이상 1개, 80% 이상 2개, 100%면 3개
  erase(stage = this.s.cur){ const a = this.accPct(stage); return a >= 100 ? 3 : a >= 80 ? 2 : a >= 60 ? 1 : 0; },
  speed(){ return (this.s.settings.test && this.s.settings.speed5) ? 5 : 1; },
  verifyOpen(){ return this.s.maxStage >= F.V_START; },
  upgOpen(){ return this.s.maxStage >= F.V_START; },
  auxOpen(){ return this.s.maxStage >= 22; },
  testUnlimited(){ return !CONFIG.RELEASE && this.s.settings.test; },

  // ===== 시간 흐름 =====
  tick(dt){
    const s = this.s;
    if (s.ad.day !== todayKey()){ s.ad.day = todayKey(); s.ad.used = 0; }
    if (this.paused) return;
    s.examT += dt * this.speed() / this.cycle();
    if (s.examT >= 1){ s.examT = 0; this.resolveExam(); }
  },
  tap(){
    if (this.paused) return false;
    const now = performance.now();
    this.tapLog = this.tapLog.filter(t => now - t < 1000);
    if (this.tapLog.length >= TAP_MAX) return false;
    this.tapLog.push(now);
    this.s.quest.taps++;
    this.s.examT += F.tapGain(this.s.cur);
    if (this.s.examT >= 1){ this.s.examT = 0; this.resolveExam(); }
    return true;
  },
  resolveExam(){
    const s = this.s, st = s.cur, V = F.value(st);
    s.stats.exams++;
    if (Math.random() < this.succRate(st)){
      const score = this.score(st);                 // 정답률 그대로 점수 (무작위 없음)
      const income = this.incomeNow(st);
      s.money += income; s.stats.succ++; s.stats.earned += income;
      const gotDia = Math.random() < this.diaP() ? F.dropAmt(st) : 0; s.dia += gotDia;
      const gotNotes = s.maxStage >= F.V_START && Math.random() < F.NOTE_P ? F.noteAmt(st) : 0; s.notes += gotNotes;   // 베타버전 33: 강화 탭이 열리기 전에는 안 나온다
      if (st === MAX_STAGE) s.best45 = Math.max(s.best45, score);
      this.emit('success', { income, score, gotDia, gotNotes });
      if (st === MAX_STAGE && score >= 100) this.emit('ending');
    } else {
      const fine = this.fineNow(st);
      s.money = Math.max(0, s.money - fine);
      s.stats.caught++;
      this.emit('caught', { fine });
    }
  },

  // ===== 감독관 =====
  go(dir){
    const s = this.s, n = s.cur + dir;
    if (n < 1 || n > s.maxStage) return;
    s.cur = n; s.examT = 0; this.emit('stage');
  },
  unlock(){
    const s = this.s;
    if (!this.atTop()) return { ok:false };
    const cost = F.unlockCost(s.maxStage);
    if (s.money < cost) return { ok:false, need: cost };
    s.money -= cost;
    const i = s.maxStage - 1;
    s.maxStage++; s.cur = s.maxStage; s.examT = 0;
    const dia = F.unlockDia(i), notes = F.unlockNotes(i);
    s.dia += dia; s.notes += notes;
    if (s.maxStage === 22 && !s.aux[22]) s.aux[22] = 1;
    this.emit('unlock', { stage: s.maxStage, dia, notes });
    return { ok:true };
  },

  // ===== 뽑기 =====
  pull(n, free = false){
    const s = this.s;
    if (free){ if (s.freePull) return null; s.freePull = true; }
    else {
      const cost = F.pullCost(n);
      if (s.dia < cost) return null;
      s.dia -= cost;
    }
    const res = [], merged = [];
    for (let i=0; i<n; i++){
      const k = this.top();
      let got;
      if (free) got = F.FREE_PULL[i];
      else {
        const pr = F.gachaProbs(k); let r = Math.random(); got = k;
        for (const id of Object.keys(pr).map(Number).sort((a,b) => a - b)){ r -= pr[id]; if (r <= 0){ got = id; break; } }
      }
      const up = got > k;
      s.tools[got]++;
      if (up) s.topTool = got;
      res.push({ id: got, up, jump: got - k });   // jump 2 = x+2번(0.01%)
      // 자동 합성: 10번 뽑을 때마다 (100회 뽑기 = 10회 뽑기 10번과 같다)
      if ((i % 10 === 9 || i === n - 1) && this.s.settings.autoMerge) merged.push(...this.mergeAll());
    }
    this.afterToolChange();
    res.merged = merged;
    this.emit('pull', res);
    return res;
  },
  merge(id){
    const s = this.s;
    if (id >= 40 || s.tools[id] < 10) return false;
    s.tools[id] -= 10; s.tools[id+1]++;
    const up = id + 1 > this.top(); if (up) s.topTool = id + 1;
    this.afterToolChange();
    return { id: id + 1, up };
  },
  mergeAll(){
    const made = [];
    for (let id=1; id<40; id++){
      while (this.s.tools[id] >= 10){ const r = this.merge(id); if (r) made.push(r); }
    }
    return made;
  },
  afterToolChange(){
    if (!this.s.helpersUnlocked && this.top() >= 5){ this.s.helpersUnlocked = true; this.emit('helpersUnlocked'); }
  },

  // ===== 조력자·자리 =====
  hire(){
    const s = this.s; if (s.helpers >= 58) return false;
    const cost = F.hireCost(s.helpers);
    if (s.money < cost) return false;
    s.money -= cost; s.helpers++;
    this.emit('hire', s.helpers - 1);
    return true;
  },
  seatCostNext(){ const n = this.openedSeats(); if (n >= 8) return Infinity; if (n === 0 && this.s.firstSeatFree) return 0; return F.seatCost(Math.max(1, n)); },
  buySeat(cell){
    const s = this.s; if (s.seats[cell] !== -1) return false;
    const cost = this.seatCostNext(); if (s.money < cost) return false;
    s.money -= cost; s.seats[cell] = -2;
    if (cost === 0) s.firstSeatFree = false;
    return true;
  },
  seat(h, cell){
    const s = this.s; if (s.seats[cell] === -1) return false;
    const from = s.seats.indexOf(h), prev = s.seats[cell];
    if (from >= 0) s.seats[from] = (prev >= 0 ? prev : -2);
    s.seats[cell] = h; return true;
  },
  unseat(h){ const i = this.s.seats.indexOf(h); if (i >= 0) this.s.seats[i] = -2; },
  autoSeat(){
    const s = this.s;
    const open = s.seats.map((v, i) => v !== -1 ? i : -1).filter(i => i >= 0);
    if (!open.length || !s.helpers) return;
    open.forEach(i => s.seats[i] = -2);
    const hs = []; for (let i=s.helpers-1; i>=0; i--) hs.push(i);   // 높은 번호 = 높은 정답률
    // 정답률이 높은 조력자부터 열린 자리에 앉힌다 (자리 위치 효과는 없다)
    let hi = 0;
    for (const c of open){ if (hi >= hs.length) break; s.seats[c] = hs[hi++]; }
  },

  // ===== 보조도구·강화 =====
  buyAux(stage){
    const s = this.s;
    if (!SUPERVISORS[stage-1].aux || this.ownsAux(stage)) return false;
    const cost = F.auxCost(stage); if (s.money < cost) return false;
    s.money -= cost; s.aux[stage] = 1; return true;
  },
  buyUpg(key){
    const s = this.s, U = F.UPG[key], L = s.upg[key];
    if (L >= U.max) return false;
    const cost = U.cost(L); if (s.notes < cost) return false;
    s.notes -= cost; s.upg[key]++; return true;
  },

  // ===== 광고버프 =====
  // 광고 횟수 제한 없음 (베타버전 20). used는 오늘 본 횟수 기록용
  applyAd(){
    const s = this.s;
    if (s.ad.day !== todayKey()){ s.ad.day = todayKey(); s.ad.used = 0; }
    s.ad.used++; s.ad.until = Math.max(Date.now(), s.ad.until) + F.AD_MS; return true;
  },

  // ===== 오프라인 =====
  offline(sec){
    const s = this.s;
    sec = Math.min(sec, 8 * 3600);
    if (sec < 60) return null;
    const st = s.maxStage, exams = sec / this.cycle();
    const p = this.succRate(st), acc = this.score(st) / 100;
    const pctv = F.offlinePct(s.upg.offline) * (s.adRemoved ? 2 : 1);
    const money = exams * p * F.value(st) * acc * pctv;
    const dia = Math.floor(exams * p * this.diaP() * F.dropAmt(st) * pctv);
    const notes = s.maxStage >= F.V_START ? Math.floor(exams * p * F.NOTE_P * F.noteAmt(st) * pctv) : 0;
    s.money += money; s.dia += dia; s.notes += notes;
    return { sec, money, dia, notes, pct: pctv };
  },

  // ===== 검증 =====
  // 감독관별 검증 상태: locked(아직 못 감) / done(성공) / ready. 베타버전 30부터 실패 쿨타임 없음
  verifyState(st){
    const s = this.s, v = s.verify;
    if (st < F.V_START || st > s.maxStage) return 'locked';
    if (v.done[st]) return 'done';
    return 'ready';
  },
  verifyCoolLeft(st){ return Math.max(0, ((this.s.verify.cool[st] || 0) - Date.now()) / 1000); },
  verifyReady(){ for (let st = F.V_START; st <= this.s.maxStage; st++) if (this.verifyState(st) === 'ready') return st; return 0; },
  verifyDone(){ return Object.keys(this.s.verify.done).length; },
  // 그 감독관의 문제 10개 중 아직 안 나온 것을 무작위로 낸다 (베타버전 30). 나온 문제는 v.qs[st]에 남아
  // 다음 도전에도 다시 안 나온다. 10개가 다 나오면 처음부터 다시 섞는다(방금 나온 문제는 빼고).
  verifyQuestion(st){
    const v = this.s.verify, list = VQ[st]; v.qs = v.qs || {};
    let seen = v.qs[st] || [];
    let left = list.map((_, i) => i).filter(i => !seen.includes(i));
    if (!left.length){ const last = seen[seen.length - 1]; seen = []; left = list.map((_, i) => i).filter(i => i !== last); }
    const i = left[Math.floor(Math.random() * left.length)];
    v.qs[st] = seen.concat(i);
    return list[i];
  },
  verifyCorrect(){ this.s.quest.vCorrect++; },
  verifyClear(st){
    const s = this.s; if (s.verify.done[st]) return { dia: 0 };
    const dia = F.verifyDia(st) * (s.adRemoved ? 2 : 1);
    s.verify.done[st] = 1; delete s.verify.cool[st]; s.dia += dia;
    s.stats.verifyRuns++;
    return { dia };
  },
  verifyFail(st){
    this.s.stats.verifyRuns++;   // 베타버전 30: 실패해도 쿨타임 없이 바로 다시 도전
  },

  // ===== 퀘스트 =====
  questVal(k){
    const s = this.s;
    if (k === 'tap') return s.quest.taps;
    if (k === 'tool') return this.top();
    if (k === 'helper') return s.helpers;
    if (k === 'vclear') return this.verifyDone();
    if (k === 'vquiz') return s.quest.vCorrect;
    return s.upg.cycle + s.upg.fine + s.upg.offline;
  },
  quest(k){
    const Q = QUESTS[k], i = this.s.quest.idx[k];
    if (i >= Q.t.length) return null;
    const target = Q.t[i], val = Math.min(target, this.questVal(k));
    return { k, i, target, val, reward: Q.r(target, i), label: Q.label(target), done: val >= target, total: Q.t.length };
  },
  quests(){ return QUEST_KEYS.map(k => this.quest(k)).filter(Boolean); },
  // HUD에 보일 퀘스트: 받을 수 있는 것 먼저, 없으면 가장 많이 진행된 것
  questShown(){
    const qs = this.quests(); if (!qs.length) return null;
    // 베타버전 22: 처음에는 '교실을 20번 탭하기'를 먼저 보여 줘서 할 일을 알려 준다 (첫 탭 퀘스트를 받기 전까지)
    const tap = qs.find(q => q.k === 'tap');
    if (tap && tap.i === 0) return tap;
    // 베타버전 29: 탭 퀘스트는 진행률이 늘 높아서 그것만 보였다 → 20번 이하로 남았을 때만 보여 준다
    const pool = qs.filter(q => q.k !== 'tap' || q.done || q.target - q.val <= 20);
    const list = pool.length ? pool : qs;
    return list.find(q => q.done) || list.slice().sort((a, b) => b.val / b.target - a.val / a.target)[0];
  },
  questReady(){ return this.quests().filter(q => q.done).length; },
  claimQuest(k){
    const q = this.quest(k); if (!q || !q.done) return 0;
    this.s.quest.idx[k]++; this.s.dia += q.reward;
    this.emit('quest', q);
    return q.reward;
  },

};
