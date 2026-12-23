// 검증 미니게임 (베타버전 5 → 12): 감독관이 칠판을 볼 때 맨 아래 '컨닝' 버튼을 꾹 눌러 컨닝, 뒤돌아보면 손을 뗀다.
// 들키지 않고 정해진 시간(누른 시간 누적, F.vHold: 10·15·20초)을 채우면 성공. 들키면 그 감독관의 문제를 풀고, 맞히면 이어서 한다.
// 베타버전 30: 몇 번 들켜도 문제를 맞히면 계속, 틀리면(시간 초과 포함) 실패. 쿨타임 없음. 성공하면 광고로 다이아 2배.
// 베타버전 12: 나(대리시험자)를 끌어서 다른 자리로 옮길 수 있다(그 자리 조력자와 자리를 바꾼다). 레이저를 피할 때 쓴다.

const lerp = (a, b, k) => a + (b - a) * k;

// 검증 특수 패턴 6종 (베타버전 12). 처음 나오는 감독관부터 그 뒤 모든 감독관에 섞여 나오고, 처음 나오는 감독관에서는 더 자주 나온다.
const V_PATTERNS = [
  { k:'recheck', at:15, n:'재확인',     d:'돌아섰다가 곧바로 다시 돌아본다. 감독관이 칠판으로 돌아섰다고 바로 누르지 마세요.' },
  { k:'mirror',  at:20, n:'거울 감시',  d:'칠판을 보면서 손거울로 뒤를 본다. 거울이 반짝이면 손을 떼요.' },
  { k:'nobang',  at:25, n:'느낌표 없음', d:'돌아보기 전에 ! 표시가 뜨지 않는다. 감독관의 몸이 떨리는 것만 보고 손을 떼야 한다.' },
  { k:'dark',    at:30, n:'정전',       d:'가끔 불이 꺼진다. 어둠 속에서는 감독관의 눈빛과 발소리만 단서다.' },
  { k:'laser1',  at:35, n:'레이저 1줄', d:'천장에서 한 줄(가로 한 줄 또는 세로 한 줄)에 빨간 점선이 깜빡이다가 레이저를 쏜다. 내 자리가 그 줄에 있으면 컨닝을 안 해도 들킨다. 점선이 보이면 나를 끌어서 다른 줄의 자리로 옮겨요.' },
  { k:'laser2',  at:40, n:'레이저 2줄', d:'레이저가 가로 한 줄과 세로 한 줄을 동시에 쏜다. 두 줄이 겹치지 않는 자리로 옮겨야 한다.' },
];
const inLaser = (cell, lines) => lines.some(l => l.k === 'r' ? cell[0] === l.i : cell[1] === l.i);

const Verify = {
  // 감독관 단계·장착한 컨닝 도구로 정하는 반응 시간 (단계가 높을수록 빠르고, 도구가 좋을수록 느려진다)
  params(stage, tool){
    const d = Math.max(0, Math.min(1, (stage - F.V_START) / (MAX_STAGE - F.V_START)));
    const h = Math.max(0, Math.min(1, tool / 40));
    const has = k => { const p = V_PATTERNS.find(x => x.k === k); return p && stage >= p.at ? (stage === p.at ? 1.6 : 1) * (stage >= 40 ? 1.4 : 1) : 0; };
    const early = stage < 25, e = Math.max(0, Math.min(1, (stage - F.V_START) / 14));   // 베타버전 51: 10~24단계는 더 자주 돌아본다
    return {
      hold: F.vHold(stage),                                         // 베타버전 39: 버텨야 하는 시간
      backMin: early ? lerp(1.4, 1.1, e) : lerp(2.6, 1.3, d), backMax: early ? lerp(2.8, 2.3, e) : lerp(5.0, 2.6, d),     // 칠판을 보는 시간 (10~24단계 전 2.6~5.0초부터)
      first: early ? [1.0, 2.0] : [2.2, 2.2],                       // 시작하고 처음 돌아보기까지
      warn: lerp(0.9, 0.28, d) + 0.35 * h,                          // 돌아보기 전 낌새 (어깨가 들썩, 노란 !)
      grace: lerp(0.30, 0.10, d) + 0.15 * h,                        // 돌아본 뒤 손을 뗄 수 있는 여유
      lookMin: 1.0, lookMax: 2.2,                                   // 이쪽을 보는 시간
      feint: lerp(0.05, 0.35, d),                                   // 낌새만 보이고 안 돌아볼 확률
      recheck: (early ? 0.45 : 0.3) * has('recheck'),                                // 돌아섰다가 곧 다시 돌아볼 확률
      mirror: (early ? 0.35 : 0.2) * has('mirror'),                                  // 칠판을 보다가 거울로 볼 확률
      nobang: has('nobang') > 0,                                    // 25단계부터 ! 표시 없음
      dark: has('dark') > 0, darkGap: stage >= 40 ? [7, 11] : [9, 14], darkLen: [3, 4.5],
      // 레이저: 35단계부터 1줄, 40단계부터 가로+세로 2줄. 점선 경고(옮길 시간) → 발사
      laser: stage >= 40 ? 2 : stage >= 35 ? 1 : 0,
      laserGap: stage === 35 || stage === 40 ? [4.5, 7] : stage >= 43 ? [5, 8] : [6, 9.5],
      laserWarn: stage >= 40 ? 2.0 : 1.8, laserFire: 0.6,
    };
  },
  patterns(stage){ return V_PATTERNS.filter(p => stage >= p.at && !(p.k === 'laser1' && stage >= 40)); },
  // 9칸 자리 배치: 내 자리는 가운데, 나머지는 지금 자리 값 그대로
  layoutOf(seats){ const L = new Array(9); L[4] = 'me'; CELLS.forEach(([r, c], i) => L[r*3+c] = seats ? seats[i] : -2); return L; },

  // 검증 상태 (그림·입력과 떨어진 순수한 상태: 봇으로 시험할 수 있게)
  newState(P, layout){
    return {
      t: 0, prog: 0, holding: false, paused: false, over: false,
      phase: 'back', phaseT: 0, dur: P.first[0] + Math.random() * (P.first[1] - P.first[0]), feint: false, looked: false, ready: 1.2,
      recheck: false, layout: layout || this.layoutOf(null), dragging: false,
      laser: { phase: 'off', t: 0, dur: P.laser ? 2.5 + Math.random() * 2 : 1e9, lines: [] },
      dark: { on: false, t: 0, dur: P.dark ? 4 + Math.random() * 4 : 1e9 },
      caught: 0, caughtT: 0, adUsed: false, correct: 0, cheatT: 0, ev: [],
    };
  },
  setPhase(st, P, ph){
    const rnd = (a, b) => a + Math.random() * (b - a);
    st.phase = ph; st.phaseT = 0;
    if (ph === 'back'){
      if (st.recheck){ st.dur = rnd(0.35, 0.7); }                               // 재확인: 돌아섰다가 금방 다시
      else st.dur = rnd(P.backMin, P.backMax);
    }
    if (ph === 'warn'){
      st.dur = st.recheck ? Math.max(0.25, P.warn * 0.55) : P.warn;
      st.feint = st.recheck || !st.looked ? false : Math.random() < P.feint;   // 속임 동작은 한 번 돌아본 뒤에만, 연달아서는 안 한다
      st.looked = !st.feint;
      st.recheck = false;
      st.ev.push('warn');
    }
    if (ph === 'mwarn'){ st.dur = Math.max(0.3, P.warn * 0.8); st.ev.push('mwarn'); }
    if (ph === 'mlook') st.dur = rnd(0.8, 1.3);
    if (ph === 'look'){ st.dur = rnd(P.lookMin, P.lookMax); st.recheck = Math.random() < P.recheck; }
  },
  // dt만큼 진행. 들키면 'caught'를 돌려준다
  advance(st, P, dt){
    st.t += dt;
    if (st.caughtT > 0){ st.caughtT = Math.max(0, st.caughtT - dt); return null; }
    if (st.paused) return null;
    if (st.ready > 0){ st.ready -= dt; if (st.holding && !st.dragging){ st.prog += dt; st.cheatT += dt; } return null; }
    st.phaseT += dt;
    if (st.phase === 'back' && st.phaseT >= st.dur){
      // 거울: 몸은 칠판을 본 채로 손거울로 뒤를 본다 (짧은 박자·재확인 중에는 안 함)
      if (P.mirror && Math.random() < P.mirror) this.setPhase(st, P, 'mwarn');
      else this.setPhase(st, P, 'warn');
    }
    else if (st.phase === 'warn' && st.phaseT >= st.dur) this.setPhase(st, P, st.feint ? 'back' : 'look');
    else if (st.phase === 'look' && st.phaseT >= st.dur) this.setPhase(st, P, 'back');
    else if (st.phase === 'mwarn' && st.phaseT >= st.dur) this.setPhase(st, P, 'mlook');
    else if (st.phase === 'mlook' && st.phaseT >= st.dur){ this.setPhase(st, P, 'back'); st.dur = Math.max(0.8, st.dur * 0.6); }
    // 레이저: 감독관과 따로 돈다. 점선 경고 → 발사 → 쉼
    const Lz = st.laser; Lz.t += dt;
    if (Lz.t >= Lz.dur){
      Lz.t = 0;
      if (Lz.phase === 'off'){ const lines = this.pickLaser(st, P); if (lines){ Lz.phase = 'warn'; Lz.lines = lines; Lz.dur = P.laserWarn; st.ev.push('lwarn'); } else Lz.dur = 1; }
      else if (Lz.phase === 'warn'){ Lz.phase = 'fire'; Lz.dur = P.laserFire; st.ev.push('lfire'); }
      else { Lz.phase = 'off'; Lz.lines = []; Lz.dur = P.laserGap[0] + Math.random() * (P.laserGap[1] - P.laserGap[0]); }
    }
    if (Lz.phase === 'fire' && inLaser(this.meCell(st), Lz.lines)){
      Lz.phase = 'off'; Lz.t = 0; Lz.dur = P.laserGap[0] + Math.random() * (P.laserGap[1] - P.laserGap[0]); st.hitBy = 'laser';
      return 'caught';
    }
    // 정전
    const K = st.dark; K.t += dt;
    if (K.t >= K.dur){ K.t = 0; K.on = !K.on; K.dur = K.on ? P.darkLen[0] + Math.random() * (P.darkLen[1] - P.darkLen[0]) : P.darkGap[0] + Math.random() * (P.darkGap[1] - P.darkGap[0]); st.ev.push(K.on ? 'darkOn' : 'darkOff'); }
    const cheating = st.holding && !st.dragging;                 // 자리를 옮기는 동안에는 컨닝이 멈춘다
    if (cheating){ st.prog += dt; st.cheatT += dt; }
    const seen = (st.phase === 'look' || st.phase === 'mlook') && st.phaseT >= P.grace;
    if (seen && cheating){ st.hitBy = 'look'; return 'caught'; }
    if (st.prog >= P.hold) return 'win';
    return null;
  },
  meCell(st){ const i = st.layout.indexOf('me'); return [Math.floor(i / 3), i % 3]; },
  // 레이저 줄 고르기: 대개 내 줄을 노린다. 피할 수 있는 자리(잠기지 않은 칸)가 하나도 없으면 쏘지 않는다.
  pickLaser(st, P){
    const me = this.meCell(st), open = i => st.layout[i] !== -1;
    const ok = lines => st.layout.some((o, i) => o !== 'me' && open(i) && !inLaser([Math.floor(i / 3), i % 3], lines));
    const rnd = n => Math.floor(Math.random() * n);
    for (let tries = 0; tries < 20; tries++){
      let lines;
      if (P.laser >= 2){
        const aim = Math.random();
        lines = [{ k:'r', i: aim < 0.85 ? me[0] : rnd(3) }, { k:'c', i: aim < 0.55 || aim >= 0.85 ? me[1] : rnd(3) }];
      } else {
        const k = Math.random() < 0.5 ? 'r' : 'c';
        lines = [{ k, i: Math.random() < 0.8 ? (k === 'r' ? me[0] : me[1]) : rnd(3) }];
      }
      if (ok(lines)) return lines;
    }
    return null;
  },
  // 나를 다른 칸으로 옮긴다 (그 칸의 조력자·빈자리와 바꾼다). 잠긴 칸으로는 못 간다.
  moveMe(st, to){
    const from = st.layout.indexOf('me');
    if (to === from || to < 0 || to > 8 || st.layout[to] === -1) return false;
    st.layout[from] = st.layout[to]; st.layout[to] = 'me'; return true;
  },
  // 봇 시험: reaction초 늦게 반응하는 플레이어로 n판 해 보고 성공률(들키지 않고 P.hold초)을 돌려준다
  botTest(stage, tool, n = 200, reaction = 0.3){
    const P = this.params(stage, tool); let win = 0, caughtSum = 0, timeSum = 0;
    for (let i=0; i<n; i++){
      const st = this.newState(P); st.ready = 0; let danger = 0, safe = 0, caught = 0;
      for (let k=0; k<20000; k++){
        const dt = 1/60;
        const warnSeen = st.phase === 'warn' || st.phase === 'look' || st.phase === 'mwarn' || st.phase === 'mlook';
        // 레이저 점선을 보고 (reaction + 0.5초) 뒤에 안전한 칸으로 옮긴다
        if (st.laser.phase === 'warn' && st.laser.t >= reaction + 0.5 && inLaser(this.meCell(st), st.laser.lines)){
          const to = st.layout.findIndex((o, j) => o !== 'me' && o !== -1 && !inLaser([Math.floor(j / 3), j % 3], st.laser.lines));
          if (to >= 0) this.moveMe(st, to);
        }
        if (warnSeen){ danger += dt; safe = 0; } else { safe += dt; danger = 0; }
        if (danger >= reaction) st.holding = false;
        if (safe >= 0.15) st.holding = true;
        const r = this.advance(st, P, dt);
        if (r === 'caught'){ caught++; st.holding = false; danger = 0; safe = 0; this.setPhase(st, P, 'back'); if (caught >= 1) break; }
        if (r === 'win'){ win++; break; }
      }
      caughtSum += caught; timeSum += st.t;
    }
    return { win: win / n, time: +(timeSum / n).toFixed(1) };
  },

  // 특수 패턴 그림: 손거울, 창문 감시자, 정전
  drawExtras(ctx, st, P, stage, ph){
    const R_ = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
    const hd = supHead(stage), blink = Math.floor(st.t * 8) % 2 === 0, caughtNow = st.caughtT > 0;
    // 손거울
    if ((ph === 'mwarn' || ph === 'mlook') && !caughtNow){
      const mx = hd.x + 8, my = hd.y - 2;
      R_(mx - 1, my - 1, 6, 8, '#2a1d17'); R_(mx, my, 4, 6, '#c8ccd4'); R_(mx + 1, my + 6, 2, 3, '#7a4a26');
      if (ph === 'mwarn'){ if (blink){ R_(mx + 1, my + 1, 2, 2, '#ffffff'); R_(mx - 2, my + 2, 8, 1, '#ffffff'); R_(mx + 1, my - 2, 1, 9, '#ffffff'); } if (!P.nobang) drawBang(ctx, mx + 5, my - 12, '#f2c14b'); }
      else { R_(mx + 1, my + 2, 2, 2, '#d6453d'); drawEye(ctx, mx + 5, my - 10); }
    }
    // 정전: 어둠 속에서는 눈빛만 보인다
    if (st.dark.on){
      ctx.fillStyle = 'rgba(6,6,16,0.88)'; ctx.fillRect(0, 0, SW, SH);
      const look = ph === 'look' || caughtNow, warn = ph === 'warn';
      if (look){ R_(hd.x - 3, hd.y, 2, 1, '#ff3b3b'); R_(hd.x + 2, hd.y, 2, 1, '#ff3b3b'); ctx.globalAlpha = 0.35; R_(hd.x - 5, hd.y - 1, 11, 3, '#ff3b3b'); ctx.globalAlpha = 1; }
      else if (warn && Math.floor(st.t * 10) % 3 === 0){ R_(hd.x - 3, hd.y, 2, 1, '#8a7a30'); R_(hd.x + 2, hd.y, 2, 1, '#8a7a30'); }
      if (ph === 'mwarn' && blink) R_(hd.x + 9, hd.y - 1, 2, 2, '#ffffff');
      if (ph === 'mlook') R_(hd.x + 9, hd.y, 2, 2, '#ff3b3b');
      const mc = this.meCell(st), mp = Room.cellPos(mc[0], mc[1]);
      R_(mp.x - 6, mp.y - 1, 12, 1, '#3a3a55');                              // 내 자리 윤곽만 희미하게
    }
    this.drawLaser(ctx, st);
  },
  // 레이저 (35단계~): 경고 = 줄을 따라 흐르는 빨간 점선 + 그 줄 자리에 붉은 빛, 발사 = 굵은 빛줄기
  laserEnds(l){
    if (l.k === 'r'){ const row = ROWS[l.i], y = row.y - 8 - row.size; return [row.xs[0] - row.w, y, row.xs[2] + row.w, y]; }
    const a = ROWS[0], b = ROWS[2], x0 = a.xs[l.i], x1 = b.xs[l.i], y0 = a.y - 22, y1 = b.y + 16;
    return [x0 + (x0 - x1) * 0.1, y0, x1 + (x1 - x0) * 0.05, y1];
  },
  drawLaser(ctx, st){
    const Lz = st.laser; if (Lz.phase === 'off') return;
    const R_ = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
    const seg = (x0, y0, x1, y1, w, col, dash, off) => {
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
      for (let i = 0; i <= n; i++){ if (dash && ((i + off) % 6) >= 3) continue; R_(x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w, col); }
    };
    for (const l of Lz.lines){
      const [x0, y0, x1, y1] = this.laserEnds(l);
      // 그 줄의 자리들을 붉게
      for (let j = 0; j < 3; j++){
        const r = l.k === 'r' ? l.i : j, c = l.k === 'r' ? j : l.i, p = Room.cellPos(r, c), w = p.row.w + 6;
        ctx.globalAlpha = Lz.phase === 'fire' ? 0.35 : 0.14 + 0.08 * Math.sin(st.t * 10);
        R_(p.x - w / 2, p.y - 19 - p.row.size * 2, w, 31 + p.row.size * 4, '#ff3b3b'); ctx.globalAlpha = 1;
      }
      // 양 끝의 발사기
      R_(x0 - 3, y0 - 3, 6, 6, '#2a1d17'); R_(x0 - 2, y0 - 2, 4, 4, '#ff3b3b'); R_(x1 - 3, y1 - 3, 6, 6, '#2a1d17'); R_(x1 - 2, y1 - 2, 4, 4, '#ff3b3b');
      if (Lz.phase === 'warn'){
        const k = Lz.t / Lz.dur;
        seg(x0, y0, x1, y1, 1, k > 0.7 ? '#ff6b6b' : '#d6453d', true, Math.floor(st.t * 24));
      } else {
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.55; seg(x0, y0, x1, y1, 5, '#ff3b3b');
        ctx.globalAlpha = 1; seg(x0, y0, x1, y1, 2, '#ffd0c8');
        ctx.globalCompositeOperation = 'source-over';
      }
    }
  },
  // 끌고 있는 나 (반투명) 그리기
  drawDrag(ctx, drag){
    if (!drag) return;
    const size = drag.to >= 0 ? ROWS[Math.floor(drag.to / 3)].size : 1, img = seatCanvas(PROTAG, size, { e: 'w', m: 'o' });
    ctx.globalAlpha = 0.75; ctx.drawImage(img, Math.round(drag.x - img.width / 2), Math.round(drag.y - img.height + 6)); ctx.globalAlpha = 1;
  },
  // 캔버스 좌표 → 가장 가까운 칸 (r*3+c). 멀면 -1
  cellAt(x, y){
    let best = -1, bd = 1e9;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++){
      const p = Room.cellPos(r, c), dx = (x - p.x) / (p.row.w / 2 + 6), dy = (y - (p.y - 6)) / (16 + p.row.size * 3), d = dx * dx + dy * dy;
      if (d < bd){ bd = d; best = r * 3 + c; }
    }
    return bd <= 1.6 ? best : -1;
  },

  start(stage){
    return new Promise(resolve => {
      Game.paused++;
      Music.setTension({ prog: 0, cue: false, look: false, hold: false, dark: false, quiz: false });
      Sound.playBGM('bgm_verify', stage);
      const s = Game.s, S = SUPERVISORS[stage - 1];
      const tool = Game.equipped(), P = this.params(stage, tool);
      const ov = document.createElement('div'); ov.className = 'full verify';
      ov.innerHTML = `
        <div class="vhead"><button class="vexit" id="vx">나가기</button><span class="grow">${stage}. ${esc(S.n)}의 검증</span><span class="vstate" id="vs">준비</span></div>
        <div class="vbar"><i id="vb"></i><span id="vbt">0.0 / ${P.hold}초</span></div>
        <div class="stage" id="vstage"><canvas width="${SW}" height="${SH}"></canvas><div class="vhold" id="vh">컨닝 중</div></div>
        <div class="cap vcap">${stage === F.V_START ? `<b>칠판을 볼 때</b> 아래 <b>컨닝 버튼</b>을 꾹 누르고, 노란 <b style="color:#f2c14b">!</b>가 뜨면 <b>손을 떼요</b>. 나를 끌면 조력자와 자리를 바꿀 수 있어요.` : ''}${this.patterns(stage).length ? `<div class="vpat">${this.patterns(stage).map(p => `<span class="${p.at === stage ? 'new' : ''}">${p.n}</span>`).join('')}</div>` : ''}</div>
        <button class="vcheat" id="vbtn">꾹 눌러서 컨닝</button>`;
      document.getElementById('layer').appendChild(ov);
      const cv = ov.querySelector('canvas'), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
      const stageEl = ov.querySelector('#vstage'), vs = ov.querySelector('#vs'), vb = ov.querySelector('#vb'), vbt = ov.querySelector('#vbt'), vh = ov.querySelector('#vh');

      const st = this.newState(P, this.layoutOf(s.helpersUnlocked ? s.seats : null));
      Verify.cur = st;                                       // 확인용 (지금 진행 중인 검증 상태)
      const setPhase = ph => this.setPhase(st, P, ph);

      // 컨닝: 맨 아래 버튼을 꾹 누르는 동안만 (베타버전 12). 나를 끌면 다른 자리로 옮긴다. 손가락은 버튼 하나, 끌기 하나만 센다.
      const vbtn = ov.querySelector('#vbtn');
      let cpid = null, dpid = null, drag = null;
      vbtn.addEventListener('pointerdown', e => {
        if (cpid !== null) return; cpid = e.pointerId; st.holding = true; vbtn.classList.add('on');
        try { vbtn.setPointerCapture(e.pointerId); } catch (er) {}
        e.preventDefault(); e.stopPropagation();
      });
      const cup = e => { if (e.pointerId !== cpid) return; cpid = null; st.holding = false; vbtn.classList.remove('on'); };
      vbtn.addEventListener('pointerup', cup); vbtn.addEventListener('pointercancel', cup); vbtn.addEventListener('lostpointercapture', cup);
      const toCanvas = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SW, (e.clientY - r.top) / r.height * SH]; };
      cv.addEventListener('pointerdown', e => {
        if (dpid !== null || st.paused || st.over) return;
        const [x, y] = toCanvas(e), at = this.cellAt(x, y);
        if (at < 0 || st.layout[at] !== 'me') return;
        dpid = e.pointerId; st.dragging = true; drag = { x, y, to: -1 };
        try { cv.setPointerCapture(e.pointerId); } catch (er) {}
        e.preventDefault(); Sound.play('click');
      });
      cv.addEventListener('pointermove', e => {
        if (e.pointerId !== dpid || !drag) return;
        const [x, y] = toCanvas(e); drag.x = x; drag.y = y;
        const at = this.cellAt(x, y); drag.to = at >= 0 && st.layout[at] !== 'me' && st.layout[at] !== -1 ? at : -1;
      });
      const dup = e => {
        if (e.pointerId !== dpid) return; dpid = null; st.dragging = false;
        if (drag && drag.to >= 0 && !st.paused && this.moveMe(st, drag.to)){ Sound.play('gcard'); vibrate(10); }
        drag = null;
      };
      cv.addEventListener('pointerup', dup); cv.addEventListener('pointercancel', dup);
      ov.addEventListener('touchmove', e => { if (!e.target.closest('.quiz')) e.preventDefault(); }, { passive: false });
      ov.addEventListener('contextmenu', e => e.preventDefault());
      const kd = e => { if (e.code === 'Space'){ e.preventDefault(); if (!e.repeat){ st.holding = true; vbtn.classList.add('on'); } } };
      const ku = e => { if (e.code === 'Space'){ e.preventDefault(); st.holding = false; vbtn.classList.remove('on'); } };
      addEventListener('keydown', kd); addEventListener('keyup', ku);

      const step = (dt) => {
        const r = this.advance(st, P, dt);
        // 소리 단서: ! 표시가 있는 단계에서는 돌아보기 전에 딸깍, 정전 중에는 발소리
        for (const e of st.ev){
          if (e === 'warn' && (!P.nobang || st.dark.on)) Sound.play(st.dark.on ? 'step' : 'click');
          if (e === 'darkOn') Sound.play('dark');
          if (e === 'lwarn'){ Sound.play('gtickHi'); vibrate(15); }
          if (e === 'lfire') Sound.play('gburst');
        }
        st.ev.length = 0;
        // 검증 BGM 긴장도 (베타버전 23). 돌아보기 전 신호는 소리 단서가 있는 단계에서만 음악에도 드러난다
        const ph = st.phase, cueOk = !P.nobang || st.dark.on;
        Music.setTension({ prog: st.prog / P.hold, cue: cueOk && (ph === 'warn' || ph === 'mwarn'), look: ph === 'look' || ph === 'mlook' || st.caughtT > 0,
          hold: st.holding && !st.dragging && !st.paused, dark: !!st.dark.on, quiz: !!st.paused });
        if (r === 'caught') return caught();
        if (r === 'win') end(true);
      };

      const caught = () => {
        st.caught++; st.caughtT = 0.9; st.holding = false; cpid = null; vbtn.classList.remove('on'); st.dragging = false; dpid = null; drag = null;
        Sound.play('caught'); vibrate([40, 30, 40]);
        setTimeout(() => {
          if (st.over) return;
          quiz();   // 베타버전 30: 들킬 때마다 문제를 푼다. 맞히면 이어서, 틀리면 끝
        }, 900);
      };

      const resume = () => { st.paused = false; setPhase('back'); st.ready = 1.0; };

      // 문제 풀기: 그 감독관의 문제 10개 중 아직 안 나온 것을 무작위로. 정답률에 따라 오답을 지워 준다.
      const quiz = () => {
        st.paused = true;
        const [qt, opts, ans] = Game.verifyQuestion(stage);
        const erase = Game.erase(stage);
        const wrong = [0,1,2,3,4].filter(i => i !== ans).sort(() => Math.random() - 0.5).slice(0, erase);
        const numeric = opts.every(o => /^-?[\d.]+$/.test(o));
        const box = document.createElement('div'); box.className = 'quiz';
        box.innerHTML = `<div class="qtime"><i style="width:100%"></i></div><div class="q"><span class="qcat">${stage}단계 · ${esc(S.x)}</span> ${esc(qt)}</div>
          <div class="opts ${numeric ? 'num' : ''}">${opts.map((o, i) => `<button data-i="${i}" ${wrong.includes(i) ? 'disabled' : ''}>${numeric ? '' : '①②③④⑤'[i] + ' '}${esc(o)}</button>`).join('')}</div>
          ${erase ? `<div class="muted sm" style="margin-top:6px">조력자 덕분에 오답 ${erase}개를 지웠어요 (정답률 ${Game.score(stage)}%)</div>` : ''}`;
        stageEl.appendChild(box);
        const bar = box.querySelector('.qtime i'); const t0 = performance.now(); let done = false;
        const qloop = () => {
          if (done || st.over) return;
          const left = F.V_QTIME - (performance.now() - t0) / 1000;
          bar.style.width = Math.max(0, left / F.V_QTIME * 100) + '%';
          if (left <= 0){ answer(-1); return; }
          requestAnimationFrame(qloop);
        };
        const answer = (i) => {
          if (done || st.over) return; done = true;
          const ok = i === ans;
          box.querySelectorAll('button').forEach(b => { const bi = +b.dataset.i; if (bi === ans) b.classList.add('right'); else if (bi === i) b.classList.add('wrong'); b.disabled = true; });
          Sound.play(ok ? 'right' : 'wrong');
          setTimeout(() => {
            if (st.over) return;
            box.remove();
            if (ok){ st.correct++; Game.verifyCorrect(); resume(); }
            else end(false, i < 0 ? '시간 안에 못 풀었어요' : '문제를 틀렸어요');
          }, ok ? 700 : 1200);
        };
        box.addEventListener('pointerdown', e => e.stopPropagation());
        box.addEventListener('click', e => { const b = e.target.closest('button[data-i]'); if (b && !b.disabled) answer(+b.dataset.i); });
        qloop();
      };

      // 나가기 (베타버전 51): 보상 없이 바로 끝낸다. 문제를 푸는 중에도 된다
      ov.querySelector('#vx').addEventListener('click', () => {
        if (st.over) return; st.over = true; cancelAnimationFrame(raf);
        removeEventListener('keydown', kd); removeEventListener('keyup', ku);
        Game.verifyFail(stage); Sound.play('click'); ov.remove();
        Game.paused = Math.max(0, Game.paused - 1); Sound.playBGM('bgm_main'); resolve({ success: false, exit: true, dia: 0 });
      });

      const view = { caughtT: 0, tapT: 0 };
      const draw = () => {
        const ph = st.caughtT > 0 ? 'look' : st.ready > 0 ? 'back' : st.phase;
        const face = ph === 'mwarn' || ph === 'mlook' ? 'back' : ph;
        Object.assign(view, {
          stage, seats: s.seats, helpersUnlocked: s.helpersUnlocked, tool, aux: Game.hasAux(stage),
          paused: !st.holding || st.paused || st.caughtT > 0, cheatT: st.cheatT, caughtT: st.caughtT,
          examT: st.prog / P.hold, adBuff: false, supFace: face, noBang: P.nobang, layout: st.layout,
          pick: drag ? (idx => drag.to >= 0 && idx === 100 + drag.to) : null,
        });
        if (st.dragging) view.paused = true;
        Room.draw(ctx, st.t, view);
        this.drawExtras(ctx, st, P, stage, ph);
        this.drawDrag(ctx, drag);
        const k = Math.min(1, st.prog / P.hold);
        vb.style.width = (k * 100) + '%';
        vbt.textContent = `${Math.min(P.hold, st.prog).toFixed(1)} / ${P.hold}초`;
        const hide = P.nobang;          // 25단계부터는 상태 표시도 낌새를 알려 주지 않는다
        const Lz = st.laser, aimed = Lz.phase !== 'off' && inLaser(this.meCell(st), Lz.lines);
        const lab = st.caughtT > 0 && st.hitBy === 'laser' ? ['레이저에 걸렸다!', 'bad'] : st.ready > 0 ? ['준비… 칠판 보는 중', 'ok']
          : ph === 'look' ? ['보고 있다!', 'bad'] : ph === 'mlook' ? ['거울로 보고 있다!', 'bad']
          : aimed ? ['! 레이저 조준 · 자리를 옮겨요', 'warn'] : st.dragging ? ['자리 옮기는 중', 'ok']
          : hide ? ['눈치 싸움 중…', 'ok']
          : ph === 'warn' ? ['! 돌아보려 한다', 'warn'] : ph === 'mwarn' ? ['! 거울이 반짝', 'warn'] : ['칠판 보는 중', 'ok'];
        vs.textContent = (st.dark.on ? '정전 · ' : '') + lab[0]; vs.className = 'vstate ' + lab[1];
        vh.hidden = !(st.holding && !st.dragging && !st.paused && st.caughtT <= 0);
        vh.className = 'vhold' + (lab[1] === 'bad' ? ' bad' : lab[1] === 'warn' ? ' warn' : '');
      };

      let last = performance.now(), raf;
      const loop = () => {
        if (st.over) return;
        const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
        step(dt);
        if (!st.over) draw();
        raf = requestAnimationFrame(loop);
      };
      loop();

      const end = (success, why = '') => {
        if (st.over) return; st.over = true; cancelAnimationFrame(raf);
        removeEventListener('keydown', kd); removeEventListener('keyup', ku);
        let rw = { dia: 0 }; const replay = !!s.verify.done[stage];   // 베타버전 33: 이미 성공한 10단계를 다시 하는 판
        if (success) rw = Game.verifyClear(stage); else Game.verifyFail(stage);
        Sound.play(success ? 'win' : 'lose');
        ov.innerHTML = `<div class="dlg dark" style="text-align:center">
          <div style="font-family:Galmuri14,Galmuri11,sans-serif;font-size:32px;color:${success ? '#f2c14b' : '#ff8a80'};margin:4px 0 8px">${success ? '성공!' : '실패'}</div>
          <canvas width="120" height="60" style="width:100%;image-rendering:pixelated;box-shadow:0 0 0 2px #000"></canvas>
          <p style="color:#cdb796;margin:8px 0">${success ? '검은 인물이 말없이 봉투를 건넨다.' : '“죄송합니다… 죄송합니다…”'}</p>
          <p>${stage}. ${esc(S.n)} · 컨닝 <b style="color:#f2c14b">${Math.min(P.hold, st.prog).toFixed(1)}초</b>${why ? ` · ${esc(why)}` : ''}</p>
          ${success && replay ? `<p class="muted sm">연습으로 다시 한 판이라 보상은 없어요. (보상은 첫 성공 때만)</p>`
            : success ? `<div class="row" style="justify-content:center;gap:6px;margin:6px 0"><img class="ico" style="width:20px;height:20px" src="${uiURL('gem')}"><b style="font-size:16px" class="vdia">+${rw.dia}</b></div>${s.adRemoved ? '<div class="muted sm">광고 제거 보너스 2배 적용</div>' : ''}`
            : `<p class="muted sm">바로 다시 도전할 수 있어요. 다음에는 다른 문제가 나와요.</p>`}
          <div class="btns">${success && rw.dia > 0 && !s.adRemoved ? '<button class="pbtn plain" data-ok>확인</button><button class="pbtn gold" data-ad>광고 보고 2배 받기</button>' : '<button class="pbtn gold big" data-ok>확인</button>'}</div></div>`;
        const c2 = ov.querySelector('canvas').getContext('2d'); c2.imageSmoothingEnabled = false;
        const t0 = performance.now(); let r2;
        const cut = () => { Story.verifyCut(c2, success, (performance.now() - t0) / 1000); r2 = requestAnimationFrame(cut); }; cut();
        const close = () => { cancelAnimationFrame(r2); ov.remove(); Game.paused = Math.max(0, Game.paused - 1); Sound.playBGM('bgm_main'); resolve({ success, ...rw }); };
        ov.querySelector('[data-ok]').addEventListener('click', close);
        // 베타버전 30: 끝날 때 광고를 보면 받은 다이아를 2배로 (광고 제거를 샀으면 이미 2배)
        const adb = ov.querySelector('[data-ad]');
        if (adb) adb.addEventListener('click', async () => {
          const dlg = ov.querySelector('.dlg');
          const give = () => {
            s.dia += rw.dia; rw.dia *= 2; Save.save(s); Sound.play('coin');
            dlg.innerHTML = `<h2>2배!</h2><div class="row" style="justify-content:center;gap:6px;margin:10px 0"><img class="ico" style="width:24px;height:24px" src="${uiURL('gem')}"><b style="font-size:20px">+${rw.dia}</b></div><div class="btns"><button class="pbtn gold big" data-ok>확인</button></div>`;
            dlg.querySelector('[data-ok]').addEventListener('click', close);
          };
          // 앱에서는 진짜 광고 (베타버전 46). 못 봤으면 버튼을 다시 누를 수 있다
          if (App.on){
            const btns = dlg.querySelectorAll('button'); btns.forEach(b => b.disabled = true);
            const ok = await App.ad(); btns.forEach(b => b.disabled = false);
            if (ok){ cancelAnimationFrame(r2); give(); }
            return;
          }
          cancelAnimationFrame(r2);
          dlg.innerHTML = `<h2>광고</h2>${adPromoHTML(F.AD_SEC)}`;
          let n = F.AD_SEC; const cd = dlg.querySelector('.cd');
          const iv = setInterval(() => { n--; if (cd) cd.textContent = n; if (n > 0) return; clearInterval(iv);
            give();
          }, 1000);
        });
      };
    });
  },
};
