// 컨닝 도구 40종의 고유 컨닝 모션 (베타버전 25: 앞모습). 교실의 '나'가 팔·눈·입·몸을 움직이고, 조력자도 함께 움직인다.
// 도구마다 MOTION[id] = { body(S) → {dx, dy, alpha, face}, arms(S) → {L, R}, back(S) 내 뒤, desk(S) 책상 위(팔보다 먼저), fx(S) 맨 앞, helper(S, hp) → 조력자 자세 }
// 팔 = { e: 팔꿈치 [x,y], h: 손 [x,y], hand: 'up'(손바닥 세움)·'point', hide: 책상 아래로 숨김 }
const CHEAT_PERIOD = 3.2;
const CC = { ink: '#3a5fd6', paper: '#f4f4f0', paperD: '#c8ccd4', text: '#39425a', cyan: '#5ff4ff', pink: '#f28bb3', purple: '#b98cff', green: '#5fd36a', gold: '#f2c14b', red: '#ff3b3b', white: '#ffffff', dark: '#2a2a33' };

const Cheat = {
  phase(t){ return (t % CHEAT_PERIOD) / CHEAT_PERIOD; },
  loop(t){ return Math.floor(t / CHEAT_PERIOD); },
  active(v){ return v && v.tool > 0 && !(v.caughtT > 0) && !v.paused; },
  // 이번 반복에 컨닝을 도와줄 조력자 (반복마다 돌아가며 바뀐다). Room이 먼저 모은 v.helperPos에서 고른다.
  pick(v, t, k = 0){
    const list = v.helperPos || []; if (!list.length) return null;
    return list[(this.loop(t) + k) % list.length];
  },
  // 내 모션 계산 (Room.draw가 자리를 그리기 전에 부른다)
  motion(v, t){
    const out = { dx: 0, dy: 0, alpha: 1, face: null, L: null, R: null, S: null, Mo: null };
    this.cur = out;
    if (!this.active(v)) return out;
    const Mo = MOTION[v.tool]; if (!Mo) return out;
    const mc = Room.meCell(v), a = this.phase(t);
    const k01 = (s, e) => Math.max(0, Math.min(1, (a - s) / (e - s)));
    const env = (s0, s1, e0, e1) => a < s0 ? 0 : a < s1 ? k01(s0, s1) : a < e0 ? 1 : 1 - k01(e0, e1);
    const A0 = Room.anchors(mc[0], mc[1]);
    const S = { v, t, a, k01, env, u: env(0.16, 0.3, 0.8, 0.92), hold: a > 0.3 && a < 0.8, blink: Math.floor(t * 8) % 2 === 0, step: Math.floor(t * 12),
      A0, mc, hp: this.pick(v, t, 0), hp2: this.pick(v, t, 1), sup: supHead(v.stage) };
    S.look = (x, y) => { const dx = x - A0.cx, dy = y - A0.ey; return Math.abs(dx) > Math.abs(dy) * 0.9 ? (dx < 0 ? 'l' : 'r') : (dy < 0 ? 'u' : 'd'); };
    Object.assign(out, Mo.body ? Mo.body(S) || {} : {});
    S.A = Room.anchors(mc[0], mc[1], out.dx, out.dy);
    S.restL = Room.restArm(S.A, -1); S.restR = Room.restArm(S.A, 1);
    S.lerp = (p, q, k) => ({ e: [p.e[0] + (q.e[0] - p.e[0]) * k, p.e[1] + (q.e[1] - p.e[1]) * k], h: [p.h[0] + (q.h[0] - p.h[0]) * k, p.h[1] + (q.h[1] - p.h[1]) * k], hand: k > 0.6 ? q.hand : p.hand, hide: k > 0.6 ? q.hide : p.hide });
    S.toL = (q, k = S.u) => S.lerp(S.restL, q, k); S.toR = (q, k = S.u) => S.lerp(S.restR, q, k);
    const ar = Mo.arms ? Mo.arms(S) || {} : {};
    out.L = ar.L || null; out.R = ar.R || null; out.S = S; out.Mo = Mo;
    return out;
  },
  // 시간정지 시계(38)가 시간을 멈춘 동안이면 true. Room은 이때 감독관·조력자를 멈춘 시각으로 그린다
  frozen(v, t){ if (!this.active(v) || v.tool !== 38) return false; const a = this.phase(t); return a > 0.3 && a < 0.82; },
  helperPose(v, t, idx){
    const M = this.cur; if (!M || !M.Mo || !M.Mo.helper) return null;
    const hp = (v.helperPos || []).find(p => p.idx === idx); if (!hp) return null;
    return M.Mo.helper(M.S, hp) || null;
  },
  tools(ctx, S){
    S.ctx = ctx;
    S.P = (x, y, col, w = 1, h = 1) => R(ctx, Math.round(x), Math.round(y), w, h, col);
    S.box = (x, y, w, h, col) => { S.P(x - 1, y - 1, OUT, w + 2, h + 2); S.P(x, y, col, w, h); };
    S.dots = (x0, y0, x1, y1, col, step = 3, off = 0) => {
      const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
      for (let i = 0; i <= n; i++){ if ((i + off) % 2) continue; S.P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, col); }
    };
    S.alpha = (al, fn) => { ctx.globalAlpha = al; fn(); ctx.globalAlpha = 1; };
    S.spark = (x, y, c) => { S.P(x, y, c); S.P(x - 1, y, c); S.P(x + 1, y, c); S.P(x, y - 1, c); S.P(x, y + 1, c); };
    S.ring = (x, y, r, c, n = 20, sk = 0, ry = 1) => { for (let i = 0; i < n; i++){ if (sk && (i + S.step) % sk === 0) continue; const g = i / n * Math.PI * 2; S.P(x + Math.cos(g) * r, y + Math.sin(g) * r * ry, c); } };
    S.sweat = (x, y) => { const k = (S.t % 1) / 1; S.alpha(1 - k * 0.6, () => { S.P(x, y + k * 4, '#7fc0ff'); S.P(x, y + 1 + k * 4, '#bfe0ff'); }); };
    S.note = (x, y, c) => { S.P(x, y, c, 1, 3); S.P(x - 1, y + 2, c, 1, 1); S.P(x + 1, y, c, 1, 1); };
    return S;
  },
  back(ctx, v, t, A, M){ if (M && M.Mo && M.Mo.back) M.Mo.back(this.tools(ctx, M.S)); },
  desk(ctx, v, t, A, M){ if (M && M.Mo && M.Mo.desk) M.Mo.desk(this.tools(ctx, M.S)); },
  fx(ctx, v, t, me, A, M){
    if (!M || !M.Mo || !me) return;
    const S = this.tools(ctx, M.S);
    if (M.Mo.fx) M.Mo.fx(S);
    this.bubble(ctx, v.tool, S.a, me);
  },
  // 어떤 도구를 쓰는지 보여 주는 작은 말풍선
  bubble(ctx, id, a, me){
    if (a < 0.25 || a > 0.8) return;
    const s = a < 0.3 ? 0.5 : 1;
    const x = me.sx + me.w + 4, y = me.sy - 18;
    const g = PX.sprite('bub', () => {
      const b = new Grid(22, 26); b.rect(1, 1, 20, 20, '#ffffff'); b.clr(1,1).clr(20,1).clr(1,20).clr(20,20);
      b.px(3, 21, '#ffffff').px(4, 21, '#ffffff').px(2, 22, '#ffffff').px(1, 23, '#ffffff'); b.outline(); return b.canvas();
    });
    if (s < 1){ ctx.drawImage(g, x + 5, y + 5, 11, 13); return; }
    ctx.drawImage(g, x - 1, y - 1);
    ctx.drawImage(toolCanvas(id), x + 2, y + 2);
  },
};

// ===== 자주 쓰는 자세 =====
const POSE = {
  // 팔꿈치를 책상에 대고 손을 얼굴 쪽으로 세운다
  elbowUp: (S, side, hx, hy, hand) => ({ e: [side < 0 ? S.A.shL[0] - 2 : S.A.shR[0] + 2, S.A.dTop], h: [hx, hy], hand }),
  // 왼손으로 시험지를 가린다 (감독관 쪽 벽)
  shield: (S) => ({ e: [S.A.shL[0] - 1, S.A.dTop], h: [S.A.cx - 4, S.A.dTop - 1], hand: 'up' }),
  under: (S, side) => ({ e: [side < 0 ? S.A.shL[0] : S.A.shR[0], S.A.dTop + 1], h: [side < 0 ? S.A.shL[0] + 1 : S.A.shR[0] - 1, S.A.dTop + 6], hide: true }),
  // 조력자가 나를 향해 팔을 뻗는다
  reach: (hp, me, k, lift = 0) => {
    const A = hp.A, side = me.cx < A.cx ? -1 : 1, sh = side < 0 ? A.shL : A.shR;
    const tx = side < 0 ? A.dL + 1 : A.dR - 1;
    const arm = { e: [sh[0] + side * 3, A.dTop - 1 - lift], h: [A.cx + (tx - A.cx) * k + side * 2 * k, A.dTop + 1 - lift * k * 2] };
    return side < 0 ? { L: arm, face: { e: side < 0 ? 'l' : 'r', m: 'smirk' } } : { R: arm, face: { e: 'r', m: 'smirk' } };
  },
  // 조력자가 손을 입가에 대고 속삭인다
  whisper: (hp, me) => {
    const A = hp.A, side = me.cx < A.cx ? -1 : 1, sh = side < 0 ? A.shL : A.shR;
    const arm = { e: [sh[0] + side * 2, A.dTop], h: [A.cx + side * 3, A.my + 1], hand: 'up' };
    return Object.assign(side < 0 ? { L: arm } : { R: arm }, { face: { e: side < 0 ? 'l' : 'r', m: 'o' } });
  },
};
// 책상 위 내 시험지 자리 (Room.drawPaper와 같은 크기)
function paperBox(A){ const w = 6 + A.size; return { x: A.cx - Math.floor(w / 2), y: A.dTop + 1, w, h: deskDim(A.size).th - 2 }; }
// 작은 물건 그림
const ITEM = {
  memoLines(S, x, y, w, h, col = CC.text){ for (let j = 0; j < h; j += 2) S.P(x, y + j, col, Math.max(1, w - (j % 4 ? 1 : 0)), 1); },
  eraser(S, x, y, slide = 0){ S.box(x, y, 4, 2, CC.white); S.P(x + 2 + slide, y, '#4a7bd1', 2, 2); if (slide > 0) S.P(x + 2, y, CC.text, slide, 1); },
  paperBall(S, x, y){ S.box(x, y, 3, 2, '#f1ecd8'); S.P(x + 1, y, '#d8cfa8'); },
  phone(S, x, y, scr){ S.box(x, y, 3, 4, CC.dark); S.P(x, y, scr, 3, 3); },
};

const MOTION = {
  // 1 손바닥 메모: 왼손바닥을 얼굴 앞에 세우고 손바닥에 적힌 메모를 훔쳐본다
  1: {
    body: S => ({ face: S.u > 0.7 ? { e: (S.a > 0.55 && S.a < 0.62) ? 'u' : 'd', m: 'flat', b: 'worry' } : null }),
    arms: S => ({ L: S.toL(POSE.elbowUp(S, -1, S.A.hx + 1, S.A.my + 2, 'up')) }),
    fx: S => { if (S.u < 0.9) return; const x = S.A.hx, y = S.A.my - 1; S.P(x, y, CC.ink); S.P(x + 2, y, CC.ink); S.P(x + 1, y + 1, CC.ink); if (S.blink) S.P(x, y + 1, CC.ink); },
  },
  // 2 지우개 메모: 지우개 껍데기를 밀어 안쪽 메모를 본다. 왼손으로 가린다
  2: {
    body: S => ({ face: S.u > 0.5 ? { e: 'd', m: 'smirk' } : null, dy: S.hold ? 1 : 0 }),
    arms: S => ({ L: S.toL(POSE.shield(S)), R: S.toR({ e: [S.A.shR[0] + 1, S.A.dTop], h: [S.A.cx + 2, S.A.dTop + 1] }) }),
    fx: S => { const sl = Math.round(S.k01(0.32, 0.45) * 2 - S.k01(0.78, 0.86) * 2); ITEM.eraser(S, S.A.cx + 3, S.A.dTop, Math.max(0, sl)); },
  },
  // 3 필통 메모: 책상 왼쪽 필통 뚜껑을 열어 안쪽에 붙인 메모를 본다
  3: {
    body: S => ({ face: S.u > 0.5 ? { e: 'd', m: 'flat' } : null }),
    desk: S => { const x = S.A.dL + 2, y = S.A.dTop + 1, open = S.u > 0.5; S.box(x, y, 8, 2, '#4a7bd1'); if (open){ S.box(x, y - 4, 8, 3, '#6f9ae0'); S.P(x + 1, y - 3, CC.paper, 6, 2); if (S.blink) S.P(x + 1, y - 3, CC.text, 4, 1); } else S.P(x, y, '#6f9ae0', 8, 1); },
    arms: S => ({ L: S.toL({ e: [S.A.shL[0] - 2, S.A.dTop], h: [S.A.dL + 3, S.A.dTop - 2 - S.u * 2] }), R: S.toR({ e: [S.A.shR[0] + 1, S.A.dTop], h: [S.A.cx + 2 + (S.step % 2), S.A.dTop + 2] }) }),
    fx: S => { if (S.hold){ const x = S.A.cx + 2 + (S.step % 2); D.line(S.ctx, x + 1, S.A.dTop + 1, x + 3, S.A.dTop - 2, '#f2c84b'); } },
  },
  // 4 물병 라벨: 물을 마시는 척 병을 입에 대고, 병 안쪽 라벨의 답을 읽는다
  4: {
    body: S => ({ face: S.u > 0.6 ? { e: 'd', m: 'o' } : null, dy: S.u > 0.6 ? -1 : 0 }),
    desk: S => { if (S.u < 0.05){ const x = S.A.dR - 4, y = S.A.dTop - 6; S.box(x, y, 3, 7, '#bfe6f5'); S.P(x, y + 3, CC.white, 3, 2); S.P(x, y - 1, '#4a7bd1', 3, 1); } },
    arms: S => ({ R: S.lerp({ e: [S.A.shR[0] + 2, S.A.dTop], h: [S.A.dR - 3, S.A.dTop - 1] }, POSE.elbowUp(S, 1, S.A.cx + 3, S.A.my + 2), S.u) }),
    fx: S => { if (S.u < 0.05) return; const h = S.lerp({ h: [S.A.dR - 3, S.A.dTop - 1], e: [0, 0] }, { h: [S.A.cx + 3, S.A.my + 2], e: [0, 0] }, S.u).h, x = Math.round(h[0]) - 1, y = Math.round(h[1]);
      S.box(x, y - 2, 3, 7, '#bfe6f5'); S.P(x, y, CC.white, 3, 2); if (S.u > 0.9 && S.blink) S.P(x, y, CC.text, 2, 1); S.P(x, y - 3, '#4a7bd1', 3, 1);
      if (S.u > 0.9) for (let i = 0; i < 2; i++){ const k = (S.t * 2 + i / 2) % 1; S.P(x + 1, y + 5 + k * 3, '#7fc0ff'); } },
  },
  // 5 엿보기: 몸을 기울여 양옆 조력자 답안지를 번갈아 훔쳐본다. 조력자는 몰래 시험지를 기울여 준다
  5: {
    body: S => {
      const k = (S.a > 0.12 && S.a < 0.45) ? 0 : (S.a > 0.55 && S.a < 0.88) ? 1 : -1;
      if (k < 0) return { face: { e: 'u', m: 'flat' } };
      const h = k ? S.hp2 : S.hp, tx = h ? h.x : (k ? S.A0.cx + 30 : S.A0.cx - 30), ty = h ? h.A.dTop : S.A0.dTop;
      S.peek = { h, tx, ty, k };
      return { dx: 2 * Math.sign(tx - S.A0.cx || (k ? 1 : -1)), dy: h && h.r !== S.mc[0] && h.x === S.A0.cx ? (h.r < S.mc[0] ? -1 : 1) : 0, face: { e: S.look(tx, ty), m: 'smirk', b: 'up' } };
    },
    helper: (S, hp) => { const p = S.peek; if (!p || !p.h || p.h.idx !== hp.idx) return null; const side = S.A0.cx < hp.x ? -1 : 1, sh = side < 0 ? hp.A.shL : hp.A.shR;
      const arm = { e: [sh[0] + side * 2, hp.A.dTop], h: [hp.A.cx + side * 5, hp.A.dTop - 1] }; return side < 0 ? { L: arm } : { R: arm }; },
    fx: S => { const p = S.peek; if (!p) return; const side = Math.sign(p.tx - S.A.cx) || 1;
      if (p.h){ const A = p.h.A, sd = S.A0.cx < A.cx ? -1 : 1; S.box(A.cx + sd * 6 - 2, A.dTop - 3, 5, 3, CC.paper); S.P(A.cx + sd * 6 - 1, A.dTop - 2, CC.text, 3, 1); }
      S.dots(S.A.cx + side * 3, S.A.ey + 1, p.tx, p.ty - 2, '#fff6a0', 3, S.step); },
  },
  // 6 지우개 전달: 조력자가 팔을 뻗어 지우개를 굴려 보내고, 내가 손을 뻗어 받아 지우개 속 메모를 본다
  6: {
    body: S => { const h = S.hp; if (!h) return { face: { e: 'd' } }; const fl = S.k01(0.22, 0.5); S.fly = fl; return { face: S.a < 0.22 ? { e: S.look(h.x, h.A.dTop), m: 'flat' } : S.a < 0.52 ? { e: S.look(h.x + (S.A0.cx - h.x) * fl, h.A.dTop), m: 'o', b: 'up' } : { e: 'd', m: 'smirk' } }; },
    helper: (S, hp) => S.hp && hp.idx === S.hp.idx && S.a < 0.5 ? POSE.reach(hp, S.A0, S.k01(0.05, 0.22)) : null,
    arms: S => { if (!S.hp) return {}; const side = S.hp.x < S.A.cx ? -1 : 1, k = S.env(0.3, 0.48, 0.82, 0.92);
      const out = { e: [side < 0 ? S.A.shL[0] - 3 : S.A.shR[0] + 3, S.A.dTop], h: [side < 0 ? S.A.dL + 2 : S.A.dR - 2, S.A.dTop + 1] };
      const read = { e: [side < 0 ? S.A.shL[0] - 1 : S.A.shR[0] + 1, S.A.dTop], h: [S.A.cx + side * 2, S.A.dTop + 1] };
      const arm = S.a < 0.6 ? S.lerp(side < 0 ? S.restL : S.restR, out, k) : S.lerp(side < 0 ? S.restL : S.restR, read, k);
      return side < 0 ? { L: arm } : { R: arm }; },
    fx: S => { const h = S.hp; if (!h){ if (S.hold) ITEM.eraser(S, S.A.dR - 6, S.A.dTop + 1, 1); return; } const side = h.x < S.A.cx ? -1 : 1;
      if (S.a > 0.2 && S.a < 0.5){ const k = S.k01(0.22, 0.5), x0 = h.A.cx + (side < 0 ? 1 : -1) * 6, y0 = h.A.dTop, x1 = side < 0 ? S.A.dL + 2 : S.A.dR - 4, y1 = S.A.dTop;
        ITEM.eraser(S, x0 + (x1 - x0) * k, y0 + (y1 - y0) * k - Math.sin(Math.PI * k) * (h.r === S.mc[0] ? 3 : 6), 0); }
      else if (S.a >= 0.5 && S.a < 0.9) ITEM.eraser(S, S.A.cx + side * 2 - 1, S.A.dTop, S.a > 0.6 ? 2 : 0); },
  },
  // 7 쪽지 전달: 조력자가 팔을 들어 쪽지를 던지고, 내가 손을 번쩍 들어 받아 책상 위에 펼쳐 본다
  7: {
    body: S => { const h = S.hp, fl = S.k01(0.2, 0.45); if (!h || S.a > 0.48) return { face: S.a > 0.5 ? { e: 'd', m: 'flat' } : null };
      const bx = h.x + (S.A0.cx - h.x) * fl, by = (h.A.ht - 4) + (S.A0.ht - 6 - h.A.ht + 4) * fl - Math.sin(Math.PI * fl) * 18; S.ball = [bx, by];
      return { face: { e: S.a < 0.2 ? S.look(h.x, h.A.ht) : S.look(bx, by), m: 'o', b: 'up' } }; },
    helper: (S, hp) => { if (!S.hp || hp.idx !== S.hp.idx || S.a > 0.3) return null; const side = S.A0.cx < hp.x ? -1 : 1, sh = side < 0 ? hp.A.shL : hp.A.shR, k = S.k01(0.04, 0.18);
      const arm = { e: [sh[0] + side * 3, hp.A.by + 2 - k * 4], h: [sh[0] + side * (2 + k * 2), hp.A.ht - 1 - k * 3] }; return Object.assign(side < 0 ? { L: arm } : { R: arm }, { face: { e: side < 0 ? 'l' : 'r', m: 'grin' } }); },
    arms: S => { if (!S.hp) return {}; const side = S.hp.x < S.A.cx ? -1 : 1;
      if (S.a < 0.5){ const k = S.k01(0.3, 0.42), arm = S.lerp(side < 0 ? S.restL : S.restR, POSE.elbowUp(S, side, S.A.cx + side * 7, S.A.ht - 4, 'up'), k); return side < 0 ? { L: arm } : { R: arm }; }
      const k = S.env(0.5, 0.58, 0.84, 0.92); return { L: S.toL({ e: [S.A.shL[0] - 1, S.A.dTop], h: [S.A.cx - 4, S.A.dTop + 1] }, k), R: S.toR({ e: [S.A.shR[0] + 1, S.A.dTop], h: [S.A.cx + 3, S.A.dTop + 1] }, k) }; },
    fx: S => { if (S.ball && S.a >= 0.2) ITEM.paperBall(S, S.ball[0] - 1, S.ball[1]);
      if (S.a >= 0.5 && S.a < 0.9){ const w = Math.round(3 + S.k01(0.5, 0.6) * 5); S.box(S.A.cx - Math.floor(w / 2), S.A.dTop, w, 2, '#f1ecd8'); if (w > 5){ S.P(S.A.cx - 2, S.A.dTop, CC.text, 3, 1); if (S.blink) S.P(S.A.cx - 1, S.A.dTop + 1, CC.text, 2, 1); } } },
  },
  // 8 볼펜 속 쪽지: 볼펜을 딸깍 누르고, 몸통 속에 돌돌 만 쪽지를 왼손으로 뽑아 펼쳐 본다
  8: {
    body: S => ({ face: S.u > 0.4 ? { e: 'd', m: S.a < 0.4 ? 'o' : 'flat' } : null, dy: S.hold ? 1 : 0 }),
    arms: S => { const len = Math.round(S.k01(0.36, 0.55) * 6);
      return { R: S.toR({ e: [S.A.shR[0] + 1, S.A.dTop], h: [S.A.cx + 3, S.A.by + 4] }), L: S.toL({ e: [S.A.shL[0] - 1, S.A.dTop], h: [S.A.cx - 1 - len, S.A.by + 4] }) }; },
    fx: S => { if (S.u < 0.5) return; const px = S.A.cx + 3, py = S.A.by + 4, len = Math.round(S.k01(0.36, 0.55) * 6);
      S.P(px, py - 6, OUT, 3, 7); S.P(px + 1, py - 5, '#4a7bd1', 1, 5); S.P(px + 1, py - 6 + (S.a < 0.34 && S.blink ? 1 : 0), '#9aa8bd');
      if (len > 0){ S.box(px - len, py + 2, len, 2, CC.paper); if (S.blink) S.P(px - len, py + 2, CC.text, Math.max(1, len - 1), 1); } },
  },
  // 9 깔창 속 쪽지: 신발 끈을 묶는 척 몸을 숙이고, 책상 옆으로 신발을 빼서 깔창 밑 쪽지를 꺼낸다
  9: {
    body: S => ({ dy: Math.round(S.u * 4), face: S.u > 0.4 ? { e: 'd', m: 'bite', b: 'worry' } : null }),
    arms: S => (S.u > 0.3 ? { L: POSE.under(S, -1), R: POSE.under(S, 1) } : {}),
    fx: S => { if (S.u < 0.6) return; const x = S.A.dR + 3, y = S.A.dBot + 4, lift = S.blink ? 1 : 0;
      S.box(x, y, 6, 2, CC.dark); S.P(x + 4, y - 1, CC.dark, 2, 1); S.box(x + 1, y - 2 - lift, 4, 1, '#d8cfa8');
      S.box(x - 3, y - 3, 3, 2, SKIN); S.box(x - 1, y - 4 - lift, 3, 2, CC.paper); S.sweat(S.A.hx + S.A.hw + 1, S.A.ht + 3); },
  },
  // 10 전자 손목시계: 왼팔을 가슴 앞으로 들어 시계를 보고, 오른손으로 버튼을 눌러 답을 넘긴다
  10: {
    body: S => ({ face: S.u > 0.5 ? { e: 'd', m: 'flat' } : null }),
    arms: S => ({ L: S.toL({ e: [S.A.shL[0] - 1, S.A.by + 5], h: [S.A.cx - 1, S.A.by + 3] }), R: S.toR({ e: [S.A.shR[0] + 1, S.A.dTop], h: [S.A.cx + 2 + (S.hold && S.step % 6 < 2 ? 0 : 1), S.A.by + 4] }) }),
    fx: S => { if (S.u < 0.7) return; const x = S.A.cx - 3, y = S.A.by + 2; S.box(x, y, 4, 3, '#1d2a35'); const on = Math.floor(S.t * 3) % 2;
      S.P(x, y + 1, '#9fd99a', 1, 1); S.P(x + 1, y + (on ? 0 : 2), '#9fd99a'); S.P(x + 2, y + 1, '#9fd99a'); S.P(x + 3, y + (on ? 2 : 0), '#9fd99a'); S.dots(x + 1, y - 1, S.A.cx - 1, S.A.ey + 3, '#9fd99a', 2, S.step); },
  },
  // 11 전자 계산기: 책상 오른쪽 계산기를 검지로 톡톡 두드리고, 화면에 뜬 답을 본다. 왼손으로 가린다
  11: {
    body: S => ({ face: S.u > 0.4 ? { e: 'd', m: 'flat', b: 'up' } : null }),
    desk: S => { const x = S.A.dR - 7, y = S.A.dTop - 3; S.box(x, y, 6, 5, '#3a3f4a'); S.alpha(0.7 + 0.3 * Math.sin(S.t * 10), () => S.P(x + 1, y, '#9fd99a', 4, 1)); for (let i = 0; i < 3; i++) S.P(x + 1 + i * 2, y + 2, '#c8ccd4', 1, 1), S.P(x + 1 + i * 2, y + 4, '#c8ccd4', 1, 1); },
    arms: S => ({ L: S.toL(POSE.shield(S)), R: S.toR({ e: [S.A.shR[0] + 2, S.A.dTop], h: [S.A.dR - 4 - (S.step % 3), S.A.dTop - (S.step % 2) - 1], hand: 'point' }) }),
    fx: S => { if (S.hold && S.blink) S.P(S.A.dR - 6 + (S.step % 3), S.A.dTop - 4, CC.white); },
  },
  // 12 줄 이어폰: 귀를 손으로 가리고 턱을 괸 채, 소매 속으로 이어진 이어폰 줄로 답을 듣는다
  12: {
    body: S => ({ face: S.u > 0.6 ? { e: S.a < 0.55 ? 'u' : 'x', m: S.step % 6 < 3 ? 'o' : 'flat' } : null, dx: S.u > 0.6 ? -1 : 0 }),
    arms: S => ({ L: S.toL(POSE.elbowUp(S, -1, S.A.earL[0] + 1, S.A.ey + 1, 'up')) }),
    fx: S => { const ex = S.A.earR[0], ey = S.A.ey; S.P(ex, ey, CC.white); D.line(S.ctx, ex, ey + 1, ex + 1, S.A.by + 1, '#f4f4f0'); D.line(S.ctx, ex + 1, S.A.by + 1, S.A.shR[0] + 1, S.A.dTop - 1, '#f4f4f0');
      if (S.u > 0.8){ const r = S.step % 3; S.P(ex + 2 + r, ey - 1, '#f4f4f0'); S.P(ex + 3 + r, ey, '#f4f4f0', 1, 2); S.note(ex + 4, ey - 6 - (S.step % 4), CC.white); } },
  },
  // 13 무선 이어폰: 오른쪽 이어폰을 톡 눌러 켜고, 눈을 감고 들으며 고개를 끄덕인다. 조력자가 입을 가리고 불러 준다
  13: {
    body: S => ({ dy: S.hold && Math.floor(S.t * 4) % 2 ? 1 : 0, face: S.hold ? { e: 'x', m: 'flat' } : null }),
    arms: S => ({ R: S.lerp(S.restR, POSE.elbowUp(S, 1, S.A.earR[0] - 1, S.A.ey + 1, 'point'), S.env(0.12, 0.22, 0.3, 0.4)) }),
    helper: (S, hp) => S.hp && hp.idx === S.hp.idx && S.hold ? POSE.whisper(hp, S.A0) : null,
    fx: S => { S.P(S.A.earL[0] + 1, S.A.ey, CC.white); S.P(S.A.earR[0] - 1, S.A.ey, CC.white); if (!S.hold) return; if (S.hp) S.dots(S.hp.x, S.hp.mouth, S.A.cx + Math.sign(S.hp.x - S.A.cx || 1) * 7, S.A.ey, '#f4f4f0', 3, S.step);
      const r = S.step % 3; [-1, 1].forEach(sd => { const x = S.A.cx + sd * (S.A.hw / 2 + 2 + r); S.P(x, S.A.ey - 1, '#f4f4f0', 1, 3); }); },
  },
  // 14 스마트폰: 책상 아래 무릎에 폰을 숨기고 엄지로 두드린다. 화면 빛이 턱을 파랗게 비춘다
  14: {
    body: S => ({ dy: S.u > 0.4 ? 1 : 0, face: S.u > 0.4 ? { e: 'd', m: S.a > 0.6 ? 'smirk' : 'flat' } : null }),
    arms: S => (S.u > 0.3 ? { L: Object.assign(POSE.under(S, -1), { e: [S.A.shL[0] + (S.step % 2), S.A.dTop + 1] }), R: Object.assign(POSE.under(S, 1), { e: [S.A.shR[0] - ((S.step >> 1) % 2), S.A.dTop + 1] }) } : {}),
    fx: S => { if (S.u < 0.6) return; const al = 0.22 + 0.08 * Math.sin(S.t * 9);
      S.alpha(al, () => { S.P(S.A.hx + 1, S.A.my - 1, '#7fb0ff', S.A.hw - 2, 3); S.P(S.A.bx + 2, S.A.by + 1, '#7fb0ff', S.A.bw - 4, S.A.dTop - S.A.by - 1); });
      S.alpha(0.5, () => { for (let i = 0; i < 3; i++) S.P(S.A.cx - 4 + i * 3, S.A.dTop - 1 - ((S.step + i) % 3), '#bfe0ff'); }); },
  },
  // 15 스마트워치: 오른 손목을 얼굴 앞으로 들어 시계를 보고, 왼손 검지로 화면을 넘긴다
  15: {
    body: S => ({ face: S.u > 0.5 ? { e: 'r', m: 'o' } : null, dx: S.u > 0.5 ? -1 : 0 }),
    arms: S => ({ R: S.toR(POSE.elbowUp(S, 1, S.A.cx + 4, S.A.my + 2)), L: S.toL({ e: [S.A.shL[0] - 1, S.A.dTop], h: [S.A.cx + 1 + (S.step % 4 < 2 ? 0 : 1), S.A.my + 3], hand: 'point' }, S.env(0.35, 0.45, 0.75, 0.85)) }),
    fx: S => { if (S.u < 0.7) return; const x = S.A.cx + 3, y = S.A.my + 4; S.box(x - 1, y, 4, 3, '#1d1d22'); S.alpha(0.7 + 0.3 * Math.sin(S.t * 10), () => S.P(x - 1, y, CC.pink, 4, 3)); S.P(x - 1, y + ((S.step >> 1) % 3), CC.white, 3, 1); },
  },
  // 16 미니 홀로그램 팔찌: 왼손바닥을 펴면 팔찌에서 홀로그램 화면이 떠오르고, 올려다본다
  16: {
    body: S => ({ face: S.u > 0.5 ? { e: 'u', m: 'o', b: 'up' } : null }),
    arms: S => ({ L: S.toL({ e: [S.A.shL[0] - 2, S.A.dTop], h: [S.A.cx - 5, S.A.dTop - 2], hand: 'up' }) }),
    fx: S => { const x = S.A.cx - 5, y = S.A.dTop - 3; S.P(x - 1, y + 2, CC.cyan, 1, 2); if (S.u < 0.8) return;
      S.alpha(0.35, () => { for (let i = 0; i < 9; i++){ const w = Math.round(i * 0.7); S.P(x - w, y - i, CC.cyan, w * 2 + 1, 1); } });
      S.alpha(0.8, () => { S.P(x - 5, y - 15, CC.cyan, 11, 6); }); S.P(x - 4, y - 14, '#e8ffff', 6, 1); S.P(x - 4, y - 12, '#e8ffff', 8, 1); if (S.blink) S.P(x - 4, y - 10, '#e8ffff', 4, 1); },
  },
  // 17 초고속 사고 증폭기: 두 손가락을 관자놀이에 대고 집중하다가, 번뜩이며 눈을 크게 뜬다
  17: {
    body: S => ({ face: S.u > 0.5 ? (S.a < 0.6 ? { e: 'x', m: 'bite', b: 'angry' } : { e: 'w', m: 'grin', b: 'up' }) : null, dy: S.a > 0.6 && S.a < 0.66 ? -1 : 0 }),
    arms: S => ({ L: S.toL(POSE.elbowUp(S, -1, S.A.hx - 1, S.A.ey - 1, 'point')), R: S.toR(POSE.elbowUp(S, 1, S.A.hx + S.A.hw, S.A.ey - 1, 'point')) }),
    fx: S => { if (S.u < 0.7) return; const r = S.A.hw / 2 + 3 + ((S.t * 8) % 4); S.ring(S.A.cx, S.A.ey, r, CC.pink, 22, 3, 0.85);
      if (S.a > 0.6){ const x = S.A.cx - 1, y = S.A.ht - 9; S.box(x - 1, y, 3, 3, '#ffe066'); S.P(x, y + 3, '#9aa0a8'); if (S.blink){ S.P(x - 3, y, '#fff3a0'); S.P(x + 3, y, '#fff3a0'); S.P(x, y - 2, '#fff3a0'); } } },
  },
  // 18 AI 지우개: 지우개가 혼자 시험지 위를 오가며 답을 써 넣는다. 깜짝 놀라 두 손을 든다
  18: {
    body: S => ({ face: S.u > 0.4 ? { e: S.hold ? 'd' : 'w', m: 'O', b: 'up' } : null }),
    arms: S => ({ L: S.toL({ e: [S.A.shL[0] - 2, S.A.dTop - 1], h: [S.A.shL[0] - 2, S.A.by + 2], hand: 'up' }), R: S.toR({ e: [S.A.shR[0] + 2, S.A.dTop - 1], h: [S.A.shR[0] + 3, S.A.by + 2], hand: 'up' }) }),
    fx: S => { if (S.u < 0.5) return; const k = Math.sin(S.t * 5), x = S.A.cx - 2 + Math.round(k * 3), y = S.A.dTop;
      ITEM.eraser(S, x, y, 0); S.P(x + 2, y, CC.cyan, 2, 2); S.alpha(0.5, () => S.P(x - 1, y + 2, CC.cyan, 6, 1)); if (S.blink) S.spark(x + 5, y - 2, '#e8ffff'); },
  },
  // 19 AI 안경: 안경을 검지로 쓱 올리고 고개를 숙이면, 렌즈에서 나온 빛이 내 시험지를 위아래로 스캔하고 시험지 위에 답 화면(AR)이 뜬다
  19: {
    body: S => ({ face: { e: S.u > 0.5 ? 'd' : 'c', m: S.a > 0.6 && S.u > 0.5 ? 'smirk' : 'flat', glasses: '#2fb8c8' }, dy: S.u > 0.5 ? 1 : 0 }),
    arms: S => ({ R: S.lerp(S.restR, POSE.elbowUp(S, 1, S.A.cx, S.A.ey + 2, 'point'), S.env(0.12, 0.22, 0.28, 0.38)), L: S.toL(POSE.shield(S), S.env(0.4, 0.5, 0.82, 0.92)) }),
    fx: S => { const al = 0.35 + 0.2 * Math.sin(S.t * 12); S.alpha(al, () => { S.P(S.A.el - 1, S.A.ey, CC.cyan, 4, 2); S.P(S.A.er - 1, S.A.ey, CC.cyan, 4, 2); });
      if (S.u < 0.7) return; const pp = paperBox(S.A0), sc = S.k01(0.3, 0.55), sx = pp.x + Math.round((pp.w - 1) * (0.5 - 0.5 * Math.cos(sc * Math.PI * 2)));
      if (S.a < 0.58){ S.alpha(0.13, () => { const c = S.ctx; c.fillStyle = CC.cyan; c.beginPath(); c.moveTo(S.A.cx - 2, S.A.my + 1); c.lineTo(S.A.cx + 2, S.A.my + 1); c.lineTo(pp.x + pp.w, pp.y + pp.h); c.lineTo(pp.x, pp.y + pp.h); c.closePath(); c.fill(); });
        S.P(sx, pp.y - 1, CC.cyan, 1, pp.h + 2); S.alpha(0.5, () => S.P(pp.x, pp.y, CC.cyan, Math.max(1, sx - pp.x), pp.h)); }
      else { const x = S.A.hx + S.A.hw + 3, y = S.A.ey - 6; S.alpha(0.85, () => { S.P(x - 1, y - 1, CC.cyan, 13, 7); S.P(x, y, '#0d2f3a', 11, 5); });
        S.P(x + 1, y + 1, '#e8ffff', 2, 1); S.P(x + 4, y + 1, CC.green, 1, 1); S.P(x + 5, y + 2, CC.green, 1, 1); S.P(x + 6, y + 1, CC.green, 1, 1); S.P(x + 7, y, CC.green, 1, 1);
        S.P(x + 1, y + 3, '#e8ffff', 6, 1); if (S.blink) S.P(x + 8, y + 3, CC.cyan, 2, 1); S.alpha(0.4, () => S.dots(x, y + 5, S.A0.cx + 2, pp.y, CC.cyan, 2, S.step)); } },
  },
  // 20 AI 펜: 펜이 저절로 미친 듯이 답을 써 내려간다. 왼손으로 오른 손목을 붙잡고 진땀을 흘린다
  20: {
    body: S => ({ face: S.u > 0.4 ? { e: 'w', m: 'w', b: 'worry' } : null, dx: S.hold ? (S.step % 2) : 0 }),
    arms: S => { const j = S.hold ? [-2, 1, 3, 0][S.step % 4] : 0; const R_ = S.toR({ e: [S.A.shR[0] + 1, S.A.dTop], h: [S.A.cx + 1 + j, S.A.dTop + 1 + (S.step % 2)] });
      return { R: R_, L: S.toL({ e: [S.A.shL[0] - 1, S.A.dTop], h: [S.A.cx - 1 + j, S.A.dTop + 1] }) }; },
    fx: S => { if (S.u < 0.6) return; const j = S.hold ? [-2, 1, 3, 0][S.step % 4] : 0, x = S.A.cx + 2 + j, y = S.A.dTop + 1;
      D.line(S.ctx, x, y, x + 3, y - 4, '#8b5cd6'); S.P(x, y, OUT); for (let i = 0; i < 4; i++) if ((S.step + i) % 2) S.P(S.A.cx - 3 + i * 2, S.A.dTop + 2, '#8b5cd6');
      S.sweat(S.A.hx - 1, S.A.ht + 3); S.sweat(S.A.hx + S.A.hw, S.A.ht + 4); },
  },
  // 21 AI 계산기: 계산기를 두드리면 보라색 숫자가 떠올라 공중에 답을 띄운다. 눈이 숫자를 따라간다
  21: {
    body: S => ({ face: S.u > 0.4 ? { e: S.a > 0.5 ? 'u' : 'r', m: 'o' } : null }),
    desk: S => { const x = S.A.dR - 7, y = S.A.dTop - 3; S.box(x, y, 6, 5, '#2b2740'); S.alpha(0.7 + 0.3 * Math.sin(S.t * 10), () => S.P(x + 1, y, CC.purple, 4, 1)); for (let i = 0; i < 3; i++) S.P(x + 1 + i * 2, y + 2, '#b9a2f0'), S.P(x + 1 + i * 2, y + 4, '#b9a2f0'); },
    arms: S => ({ R: S.toR({ e: [S.A.shR[0] + 2, S.A.dTop], h: [S.A.dR - 4 - (S.step % 3), S.A.dTop - 1 - (S.step % 2)], hand: 'point' }) }),
    fx: S => { if (S.u < 0.6) return; for (let i = 0; i < 4; i++){ const k = ((S.t * 0.6) + i / 4) % 1, x = S.A.dR - 5 - i * 3 - k * 6, y = S.A.dTop - 5 - k * 18; S.alpha(1 - k, () => { S.P(x, y, CC.purple, 1, 3); S.P(x + 1, y, CC.purple); S.P(x + 1, y + 2, CC.purple); }); } },
  },
  // 22 단추 카메라: 가슴 단추를 꾹 눌러 내 시험지를 찰칵 찍어 밖으로 보내고, 답이 돌아오면 휘파람을 불며 받아 적는다
  22: {
    body: S => ({ dy: S.a > 0.3 && S.a < 0.5 ? -1 : 0, face: S.u > 0.4 ? (S.a < 0.6 ? { e: 'd', m: 'bite' } : { e: 'u', m: 'o' }) : null }),
    arms: S => { const w = S.a > 0.62 && S.a < 0.86, j = w ? [0, 2, 1, 3][S.step % 4] : 0;
      return { L: S.toL({ e: [S.A.shL[0] - 1, S.A.dTop], h: [S.A.cx - 1, S.A.by + 3], hand: 'point' }, S.env(0.15, 0.26, 0.5, 0.6)), R: w ? S.toR({ e: [S.A.shR[0] + 1, S.A.dTop], h: [S.A.cx + j, S.A.dTop + 1] }, 1) : null }; },
    fx: S => { const x = S.A.cx - 1, y = S.A.by + 3, pp = paperBox(S.A0); S.P(x - 1, y - 1, OUT, 3, 3); S.P(x, y, S.blink ? CC.red : '#f2a93b');
      if (S.a > 0.3 && S.a < 0.36) S.alpha(0.7, () => { const c = S.ctx; c.fillStyle = CC.white; c.beginPath(); c.moveTo(x, y + 1); c.lineTo(pp.x + pp.w + 2, pp.y + pp.h + 1); c.lineTo(pp.x - 2, pp.y + pp.h + 1); c.closePath(); c.fill(); });
      if (S.a > 0.36 && S.a < 0.6) for (let i = 0; i < 3; i++){ const k = ((S.t * 1.4) + i / 3) % 1, r = 2 + k * 9; S.alpha(1 - k, () => { for (let g = -3; g <= 3; g++) S.P(x + 1 + Math.sin(g * 0.4) * r, y - 2 - Math.cos(g * 0.4) * r * 0.8 - k * 10, '#f2a93b'); }); }
      if (S.a > 0.58 && S.a < 0.66){ const k = S.k01(0.58, 0.66); S.box(S.A.cx + 6, Math.round(4 + (y - 8) * k), 3, 2, '#f1ecd8'); }
      if (S.a > 0.62 && S.a < 0.86){ S.note(S.A.cx + 5, S.A.my - 3 - (S.step % 3), CC.white); if (S.blink) S.P(pp.x + 1, pp.y + 1, CC.ink, pp.w - 2, 1); } },
  },
  // 23 AI 렌즈: 눈에 렌즈를 끼우면 눈동자가 하늘색으로 빛나고, 초점 상자가 내 시험지 문제로 좁혀 들어가 답이 시험지 위에 빛으로 겹쳐 보인다
  23: {
    body: S => ({ face: S.a < 0.3 ? { e: S.a > 0.15 ? 'n' : 'c', m: 'flat' } : S.u > 0.4 ? { e: S.a < 0.6 ? 'd' : 's', m: 'smirk', glow: CC.cyan } : null, dy: S.a > 0.3 && S.u > 0.4 ? 1 : 0 }),
    arms: S => ({ R: S.lerp(S.restR, POSE.elbowUp(S, 1, S.A.er + 1, S.A.ey + 2, 'point'), S.env(0.08, 0.18, 0.26, 0.36)) }),
    fx: S => { if (S.u < 0.6) return; const pp = paperBox(S.A0), tx = pp.x + Math.floor(pp.w / 2), ty = pp.y + Math.floor(pp.h / 2);
      const sz = Math.max(Math.ceil(pp.w / 2) + 1, Math.round(4 + (1 - S.k01(0.3, 0.5)) * 5));
      const C = (x, y, dx, dy) => { S.P(x, y, CC.cyan, 2, 1); S.P(x + (dx > 0 ? 0 : 1), y + dy, CC.cyan, 1, 1); };
      S.P(tx - sz, ty - sz, CC.cyan, 2, 1); S.P(tx - sz, ty - sz, CC.cyan, 1, 2); S.P(tx + sz - 1, ty - sz, CC.cyan, 2, 1); S.P(tx + sz, ty - sz, CC.cyan, 1, 2);
      S.P(tx - sz, ty + sz, CC.cyan, 2, 1); S.P(tx - sz, ty + sz - 1, CC.cyan, 1, 2); S.P(tx + sz - 1, ty + sz, CC.cyan, 2, 1); S.P(tx + sz, ty + sz - 1, CC.cyan, 1, 2);
      S.alpha(0.35, () => S.dots(S.A.el, S.A.ey + 1, tx, ty, CC.cyan, 3, S.step));
      if (S.a > 0.5 && S.a < 0.85){ const n = Math.round(S.k01(0.5, 0.7) * (pp.w - 2)); S.alpha(0.6 + 0.3 * Math.sin(S.t * 10), () => { S.P(pp.x + 1, pp.y + 1, CC.cyan, Math.max(1, n), 1); if (pp.h > 2) S.P(pp.x + 1, pp.y + pp.h - 1, CC.cyan, Math.max(1, n - 1), 1); });
        if (S.blink) S.spark(pp.x + pp.w + 1, pp.y - 2, '#e8ffff'); } },
  },
  // 24 스마트 섬유 셔츠: 셔츠 자락을 잡아 펴면 가슴에 답이 글자로 흐르고, 고개를 숙여 읽는다
  24: {
    body: S => ({ face: S.u > 0.4 ? { e: 'd', m: 'flat' } : null }),
    arms: S => ({ L: S.toL({ e: [S.A.shL[0] - 2, S.A.dTop], h: [S.A.bx + 2, S.A.by + 4] }), R: S.toR({ e: [S.A.shR[0] + 2, S.A.dTop], h: [S.A.bx + S.A.bw - 3, S.A.by + 4] }) }),
    fx: S => { if (S.u < 0.6) return; S.alpha(0.85, () => { for (let i = 0; i < 3; i++){ const y = S.A.by + 1 + ((S.step + i * 2) % 5); S.P(S.A.cx - 4 + (i % 2), y, CC.cyan, 3 + (i % 3), 1); } }); },
  },
  // 25 골전도 수신기: 주먹으로 턱을 괴고 생각하는 척. 턱뼈가 덜덜 울리며 답이 들린다
  25: {
    body: S => ({ dx: S.hold && S.step % 2 ? 1 : 0, face: S.u > 0.5 ? { e: 'u', m: 'bite' } : null }),
    arms: S => ({ R: S.toR(POSE.elbowUp(S, 1, S.A.cx + 1, S.A.my + 3)) }),
    fx: S => { if (!S.hold) return; const r = S.step % 2; [-1, 1].forEach(sd => { const x = S.A.cx + sd * (S.A.hw / 2 + 1 + r) - (sd > 0 ? 1 : 0); S.P(x, S.A.my - 1, '#c8ccd4', 1, 2); S.P(x + sd, S.A.my + 1, '#c8ccd4'); }); S.P(S.A.hx - 1, S.A.my, '#c8ccd4'); },
  },
  // 26 초소형 카메라: 손가락 사이에 낀 깨알 카메라를 조력자 답안지 쪽으로 슬쩍 내민다 (빨간 녹화등)
  26: {
    body: S => { const h = S.hp, tx = h ? h.x : S.A0.cx + 30; return { face: S.u > 0.4 ? { e: S.look(tx, h ? h.A.dTop : S.A0.dTop), m: 'flat' } : null }; },
    arms: S => { const h = S.hp, side = h ? (h.x < S.A.cx ? -1 : 1) : 1; const arm = (side < 0 ? S.toL : S.toR)({ e: [side < 0 ? S.A.shL[0] - 3 : S.A.shR[0] + 3, S.A.dTop], h: [side < 0 ? S.A.dL : S.A.dR, S.A.dTop] }); return side < 0 ? { L: arm } : { R: arm }; },
    fx: S => { if (S.u < 0.7) return; const h = S.hp, side = h ? (h.x < S.A.cx ? -1 : 1) : 1, x = side < 0 ? S.A.dL - 2 : S.A.dR + 1, y = S.A.dTop - 1;
      S.box(x, y, 2, 1, CC.dark); if (S.blink) S.P(x + (side < 0 ? 0 : 1), y - 2, CC.red);
      if (h){ const A = h.A; S.alpha(0.25, () => { S.ctx.fillStyle = CC.red; S.ctx.beginPath(); S.ctx.moveTo(x + 1, y); S.ctx.lineTo(A.cx - 5, A.dTop - 1); S.ctx.lineTo(A.cx + 5, A.dTop - 1); S.ctx.closePath(); S.ctx.fill(); }); } },
  },
  // 27 초소형 이어폰: 귀를 긁는 척 손을 대면 귓속의 작은 초록불이 깜빡이고, 조력자가 옷깃 마이크에 속삭인다
  27: {
    body: S => ({ face: S.hold ? { e: 'n', m: 'flat' } : null }),
    arms: S => ({ L: S.lerp(S.restL, POSE.elbowUp(S, -1, S.A.earL[0] + 1, S.A.ey, 'point'), S.env(0.15, 0.26, 0.4, 0.52)) }),
    helper: (S, hp) => { if (!S.hp || hp.idx !== S.hp.idx || !S.hold) return null; const side = S.A0.cx < hp.x ? -1 : 1, sh = side < 0 ? hp.A.shL : hp.A.shR;
      const arm = { e: [sh[0] + side, hp.A.dTop], h: [hp.A.cx + side * 2, hp.A.by + 2], hand: 'point' }; return Object.assign(side < 0 ? { L: arm } : { R: arm }, { face: { e: 'd', m: 'o' } }); },
    fx: S => { if (S.blink) S.P(S.A.earL[0] + 1, S.A.ey, CC.green); if (S.hold && S.hp) S.alpha(0.6, () => S.dots(S.hp.x, S.hp.A.by + 1, S.A.earL[0], S.A.ey, CC.green, 4, S.step)); },
  },
  // 28 초소형 드론(파리): 손바닥에서 파리 드론이 날아올라 조력자 책상을 찍고 돌아온다. 눈이 파리를 따라간다
  28: {
    body: S => { const h = S.hp, gx = h ? h.x : 100, gy = h ? h.A.dTop - 3 : 40; const k = S.a < 0.4 ? S.k01(0.08, 0.4) : S.a < 0.6 ? 1 : 1 - S.k01(0.6, 0.95);
      const sx = S.A0.cx - 4, sy = S.A0.dTop - 3; const x = sx + (gx - sx) * k + Math.sin(S.t * 13) * (k >= 1 ? 2 : 3), y = sy + (gy - sy) * k - Math.sin(Math.PI * k) * 10 + Math.cos(S.t * 11) * 2;
      S.fly = [x, y, k]; return { face: { e: k > 0.05 ? S.look(x, y) : 'd', m: 'smirk' } }; },
    arms: S => ({ L: S.toL({ e: [S.A.shL[0] - 1, S.A.dTop], h: [S.A.cx - 4, S.A.dTop], hand: 'up' }, S.env(0.0, 0.08, 0.9, 1)) }),
    fx: S => { const [x, y, k] = S.fly; const h = S.hp, gx = h ? h.x : 100, gy = h ? h.A.dTop - 3 : 40;
      if (k >= 1 && S.blink) S.P(gx - 3, gy + 2, '#fff6a0', 7, 1);
      S.P(x - 1, y - 1, OUT, 5, 4); S.P(x, y, CC.dark, 3, 2); S.P(x + 2, y, CC.red); const wy = S.blink ? y - 2 : y - 1; S.P(x - 2, wy, OUT, 3, 2); S.P(x + 2, wy, OUT, 3, 2); S.P(x - 1, wy, '#d8f0ff', 2, 1); S.P(x + 2, wy, '#d8f0ff', 2, 1); },
  },
  // 29 투명망토: 두 손으로 망토를 머리 위로 뒤집어쓰면 몸이 일렁이며 투명해지고, 그 틈에 조력자 쪽으로 몸을 쭉 빼서 답안지를 훔쳐본다
  29: {
    body: S => { const inv = S.a > 0.3 && S.a < 0.85; if (!inv) return { alpha: 1 };
      const h = S.hp, tx = h ? h.x : S.A0.cx + 30, ty = h ? h.A.dTop : S.A0.dTop, lean = Math.round(S.env(0.4, 0.5, 0.75, 0.82) * 4);
      S.peek = S.a > 0.45 && S.a < 0.78 ? { tx, ty } : null;
      return { alpha: 0.25 + 0.15 * Math.sin(S.t * 9), dx: lean * Math.sign(tx - S.A0.cx || 1), dy: h && h.r !== S.mc[0] && h.x === S.A0.cx ? (h.r < S.mc[0] ? -1 : 1) * Math.min(2, lean) : 0, face: { e: S.look(tx, ty), m: 'smirk' } }; },
    arms: S => ({ L: S.toL(POSE.elbowUp(S, -1, S.A.hx, S.A.ht - 1), S.env(0.12, 0.26, 0.32, 0.4)), R: S.toR(POSE.elbowUp(S, 1, S.A.hx + S.A.hw - 1, S.A.ht - 1), S.env(0.12, 0.26, 0.32, 0.4)) }),
    fx: S => { if (S.a > 0.2 && S.a < 0.36){ const k = S.k01(0.2, 0.36); S.alpha(0.6, () => S.P(S.A.hx - 3, S.A.ht - 2, '#bfe6f5', S.A.hw + 6, Math.round(k * (S.A.dTop - S.A.ht + 2)))); }
      if (S.a > 0.3 && S.a < 0.85){ for (let i = 0; i < 6; i++) if ((S.step + i) % 3 === 0) S.P(S.A.sx + 2 + Math.floor(hash(i, S.step) * (S.A.w - 4)), S.A.sy + 2 + Math.floor(hash(S.step, i) * (S.A.dTop - S.A.sy)), '#e8f8ff');
        S.P(S.A.el, S.A.ey, CC.white); S.P(S.A.er, S.A.ey, CC.white); }
      if (S.peek) S.alpha(0.7, () => S.dots(S.A.cx, S.A.ey + 1, S.peek.tx, S.peek.ty - 2, '#e8f8ff', 3, S.step)); },
  },
  // 30 뇌파 수신기: 안테나 머리띠를 쓰고 눈을 감으면, 조력자가 끙 하고 답을 떠올리고 그 뇌파가 초록 물결로 내 안테나에 들어온다
  30: {
    body: S => ({ face: { e: S.u > 0.4 ? 'x' : 'c', m: S.hold ? 'o' : 'flat', hat: 'band' } }),
    helper: (S, hp) => S.hp && hp.idx === S.hp.idx && S.u > 0.4 ? { face: { e: 'x', m: 'bite', b: 'angry' } } : null,
    fx: S => { const x0 = S.A.hx + 1, x1 = S.A.hx + S.A.hw - 2, y = S.A.ht - 4; S.P(x0, y, S.blink ? CC.green : '#2f7d4c'); S.P(x1, y, S.blink ? '#2f7d4c' : CC.green);
      if (S.u < 0.6) return; const h = S.hp, fx_ = h ? h.x : S.A.cx, fy = h ? h.A.ht - 1 : S.A.ht - 30;
      if (h) S.ring(fx_, h.A.ey - 1, h.A.hw / 2 + 2 + (S.step % 3), CC.green, 16, 3, 0.8);
      for (let i = 0; i < 4; i++){ const k = ((S.t * 0.7 + i / 4) % 1), px = fx_ + (S.A.cx - fx_) * k, py = fy + (y - fy) * k - Math.sin(Math.PI * k) * 8;
        S.alpha(0.4 + 0.6 * k, () => { for (let d = -3; d <= 3; d++) S.P(px + d, py + Math.round(Math.sin(d * 1.2 + S.t * 10) * 1.5), CC.green); }); }
      if (S.hold && S.blink){ S.spark(x0, y - 2, '#b8ffb8'); S.spark(x1, y - 2, '#b8ffb8'); } },
  },
  // 31 천재 빙의장치: 천재의 혼이 등 뒤에 겹쳐 떠오르고, 눈이 하얗게 빛나며 손이 저절로 답을 갈긴다
  31: {
    body: S => ({ face: S.u > 0.5 ? { e: 's', m: 'grin', glow: '#ffffff', b: 'up' } : null, dy: S.hold ? -1 : 0 }),
    arms: S => { const j = S.hold ? [0, 2, -1, 1][S.step % 4] : 0; return { R: S.toR({ e: [S.A.shR[0] + 1, S.A.dTop], h: [S.A.cx + 1 + j, S.A.dTop + 1] }) }; },
    back: S => { if (S.u < 0.1) return; const g = seatCanvas(HELPERS[50].look, S.A.size); S.alpha(0.3 * S.u + 0.08 * Math.sin(S.t * 6), () => S.ctx.drawImage(g, Math.round(S.A.cx - g.width / 2), S.A.sy - 6 - Math.round(Math.sin(S.t * 2)))); },
    fx: S => { if (S.u < 0.6) return; S.ring(S.A.cx, S.A.ey, S.A.hw / 2 + 4, '#ffffff', 18, 3, 0.9); for (let i = 0; i < 3; i++) if ((S.step + i) % 2) S.P(S.A.cx - 3 + i * 2, S.A.dTop + 2, '#2a2a33'); },
  },
  // 32 미래 쪽지: 책상 위에 시공간 포털이 열려 미래의 내가 보낸 쪽지가 떨어지고, 손을 들어 받는다
  32: {
    body: S => ({ face: S.a < 0.55 ? { e: S.a > 0.15 ? 'u' : 'c', m: 'O', b: 'up' } : { e: 'd', m: 'smirk' } }),
    arms: S => ({ R: S.a < 0.55 ? S.lerp(S.restR, { e: [S.A.shR[0] + 3, S.A.dTop], h: [S.A.dR - 4, S.A.dTop - 6], hand: 'up' }, S.k01(0.3, 0.45)) : S.lerp(S.restR, { e: [S.A.shR[0] + 1, S.A.dTop], h: [S.A.cx + 3, S.A.dTop + 1] }, 1 - S.k01(0.85, 0.95)) }),
    fx: S => { const r = S.a < 0.3 ? Math.round(S.k01(0.05, 0.3) * 6) : S.a < 0.8 ? 6 : Math.round((1 - S.k01(0.8, 0.95)) * 6), qx = S.A.dR - 4, qy = S.A.dTop - 16;
      if (r > 0) S.ring(qx, qy, r, (S.step % 2) ? '#8b5cd6' : CC.cyan, 18, 0, 0.5);
      if (S.a > 0.35 && S.a < 0.55){ const y = qy + S.k01(0.35, 0.5) * 9; S.box(qx - 1, y, 3, 2, '#f3ecd2'); }
      if (S.a >= 0.55 && S.a < 0.9){ S.box(S.A.cx + 1, S.A.dTop, 5, 2, '#f3ecd2'); if (S.blink) S.P(S.A.cx + 1, S.A.dTop, CC.text, 4, 1); } },
  },
  // 33 텔레파시 모자: 나와 조력자가 은박 모자를 쓰고 눈을 감으면, 조력자가 떠올린 답이 보라색 전파로 모자에서 모자로 건너온다
  33: {
    body: S => ({ face: { e: S.u > 0.5 ? 'x' : 'c', m: S.hold ? 'smirk' : 'flat', hat: 'foil', b: S.u > 0.5 ? 'up' : '' } }),
    arms: S => { const k = S.env(0.1, 0.2, 0.28, 0.38); return { L: S.toL(POSE.elbowUp(S, -1, S.A.hx, S.A.ht + 2), k), R: S.toR(POSE.elbowUp(S, 1, S.A.hx + S.A.hw - 1, S.A.ht + 2), k) }; },
    helper: (S, hp) => S.hp && hp.idx === S.hp.idx ? { face: { e: S.u > 0.4 ? 'x' : 'c', m: S.u > 0.4 ? 'flat' : 'smile', hat: 'foil' } } : null,
    fx: S => { const ax = S.A.cx - 1, ay = S.A.ht - 5; S.P(ax, ay, S.blink ? CC.purple : CC.white); const h = S.hp; if (!h) return;
      const hx = h.A.cx - 1, hy = h.A.ht - 5; S.P(hx, hy, S.blink ? CC.white : CC.purple); if (S.u < 0.6) return;
      for (let i = 0; i < 3; i++){ const k = (S.t * 0.8 + i / 3) % 1, x = hx + (ax - hx) * k, y = hy + (ay - hy) * k - Math.sin(Math.PI * k) * 10, w = 1 + Math.round(Math.sin(Math.PI * k) * 3); S.P(x - w, y, CC.purple, w * 2 + 1, 1); S.P(x - w - 1, y + 1, CC.purple); S.P(x + w + 1, y + 1, CC.purple); }
      if (S.hold){ const bx = h.A.cx + 3, by = h.A.ht - 13; S.box(bx, by, 7, 5, '#ffffff'); S.P(bx + 1, by + 1, CC.purple, 2, 1); S.P(bx + 4, by + 1, CC.purple, 2, 1); S.P(bx + 1, by + 3, CC.purple, 4, 1); S.P(bx - 1, by + 5, '#ffffff'); S.P(bx - 2, by + 7, '#ffffff');
        if (S.a > 0.55){ const cx = S.A.cx + 3, cy = S.A.ht - 13; S.box(cx, cy, 7, 5, '#ffffff'); S.P(cx + 1, cy + 1, CC.purple, 2, 1); S.P(cx + 4, cy + 1, CC.purple, 2, 1); S.P(cx + 1, cy + 3, CC.purple, 4, 1); } } },
  },
  // 34 뉴럴링크: 관자놀이 칩이 깜빡이면 내 머리와 모든 조력자의 머리가 빛줄로 이어지고, 다 같이 눈이 빛난다
  34: {
    body: S => ({ face: S.u > 0.4 ? { e: 's', m: 'flat', glow: CC.cyan } : null }),
    helper: (S, hp) => S.u > 0.5 ? { face: { e: 's', glow: CC.cyan, m: 'flat' } } : null,
    fx: S => { S.P(S.A.hx + S.A.hw, S.A.ey - 2, S.blink ? CC.cyan : '#2fb8c8'); if (S.u < 0.5) return;
      (S.v.helperPos || []).forEach((p, i) => { S.dots(S.A.cx, S.A.ht + 1, p.x, p.head + 1, CC.cyan, 3, S.step + i); S.P(p.x - 1, p.head - 2, CC.cyan, 2, 1); });
      S.P(S.A.cx - 1, S.A.ht - 2, CC.cyan, 2, 1); },
  },
  // 35 독심술: 관자놀이에 검지를 대고 실눈으로 조력자를 노려보면, 문제를 풀던 조력자 머릿속 답이 생각 풍선으로 떠오르고 분홍 파동이 그 생각을 읽어 온다 (조력자는 모른다)
  35: {
    body: S => { const h = S.hp; return { face: S.u > 0.4 ? { e: h ? S.look(h.x, h.A.ht) : 'n', m: 'smirk', b: 'angry' } : null }; },
    arms: S => ({ R: S.toR(POSE.elbowUp(S, 1, S.A.hx + S.A.hw, S.A.ey - 2, 'point')) }),
    helper: (S, hp) => S.hp && hp.idx === S.hp.idx && S.u > 0.3 ? { face: { e: 'd', m: S.hold ? 'smile' : 'flat' } } : null,
    fx: S => { if (S.u < 0.6) return; const h = S.hp; if (!h) return; const bx = h.A.cx + 2, by = h.A.ht - 14;
      S.P(h.A.cx + 1, h.A.ht - 3, '#ffffff'); S.P(h.A.cx + 2, h.A.ht - 6, '#ffffff', 2, 2);
      S.box(bx, by, 9, 6, '#ffffff'); S.P(bx + 1, by + 1, CC.pink, 3, 1); S.P(bx + 5, by + 1, CC.text, 2, 1); S.P(bx + 1, by + 3, CC.text, 6, 1); if (S.blink) S.P(bx + 7, by + 4, CC.pink);
      for (let i = 0; i < 3; i++){ const k = ((S.t * 0.8 + i / 3) % 1), x = bx + 4 + (S.A.cx - bx - 4) * k, y = by + 3 + (S.A.ht - 2 - by - 3) * k, w = 1 + Math.round(k * 3); S.P(x - w, y, CC.pink, w * 2 + 1, 1); S.P(x - w - 1, y + 1, CC.pink); S.P(x + w + 1, y + 1, CC.pink); }
      if (S.hold && S.a > 0.55){ const cx = S.A.cx - 12, cy = S.A.ht - 8; S.box(cx, cy, 7, 4, '#ffffff'); S.P(cx + 1, cy + 1, CC.pink, 2, 1); S.P(cx + 1, cy + 2, CC.text, 5, 1); } },
  },
  // 36 전 우주 데이터센터 링크: 하늘에서 초록 데이터 비가 머리로 쏟아지고, 눈에 숫자가 흐른다
  36: {
    body: S => ({ face: S.u > 0.4 ? { e: 's', m: 'O', glow: CC.green } : null, dy: S.hold ? -1 : 0 }),
    arms: S => ({ L: S.toL({ e: [S.A.shL[0] - 3, S.A.dTop], h: [S.A.dL + 3, S.A.dTop + 2], hand: 'up' }), R: S.toR({ e: [S.A.shR[0] + 3, S.A.dTop], h: [S.A.dR - 3, S.A.dTop + 2], hand: 'up' }) }),
    fx: S => { if (S.u < 0.5) return; for (let i = 0; i < 7; i++){ const x = S.A.cx - 9 + i * 3, y0 = S.A.ht - ((S.step * 2 + i * 7) % 44); for (let j = 0; j < 4; j++) if ((i + j) % 2 === 0 && y0 - j * 3 < S.A.ht) S.P(x, y0 - j * 3, CC.green, 1, 2); }
      S.alpha(0.3, () => S.P(S.A.cx - 4, 0, '#7dff7a', 8, S.A.ht)); },
  },
  // 37 미래 예언 수정구: 책상 위 수정구를 두 손으로 감싸면 보랏빛 영상이 소용돌이치고, 그 빛이 얼굴을 비춘다
  37: {
    body: S => ({ face: S.u > 0.4 ? { e: 'd', m: 'o', b: 'up' } : null }),
    desk: S => { const ox = S.A.cx, oy = S.A.dTop - 6; const g = PX.sprite('orb', () => { const o = new Grid(9, 9); o.disc(4, 4, 3.6, '#b9a2f0'); o.disc(5, 5, 2, '#a184e6'); o.px(3, 3, '#ffffff'); o.outline(); return o.canvas(); });
      S.box(ox - 4, S.A.dTop + 1, 8, 1, '#7a4a26'); S.ctx.drawImage(g, ox - 5, oy - 1);
      if (S.hold){ const a = S.t * 4; S.P(ox - 1 + Math.cos(a) * 2, oy + 3 + Math.sin(a) * 2, '#ffffff'); S.P(ox - 1 - Math.cos(a) * 2, oy + 3 - Math.sin(a) * 2, '#f3a3c0'); } },
    arms: S => ({ L: S.toL({ e: [S.A.shL[0] - 2, S.A.dTop], h: [S.A.cx - 6, S.A.dTop - 4], hand: 'up' }), R: S.toR({ e: [S.A.shR[0] + 2, S.A.dTop], h: [S.A.cx + 5, S.A.dTop - 4], hand: 'up' }) }),
    fx: S => { if (S.u < 0.6) return; S.alpha(0.2 + 0.08 * Math.sin(S.t * 6), () => S.P(S.A.hx, S.A.ey, '#c9a8ff', S.A.hw, S.A.dTop - S.A.ey));
      for (let i = 0; i < 10; i++){ if ((i + S.step) % 2) continue; const g = i / 10 * Math.PI * 2; S.P(S.A.cx + Math.cos(g) * 8, S.A.dTop - 2 + Math.sin(g) * 5, CC.purple); } },
  },
  // 38 시간정지 시계: 회중시계를 딸깍 누르면 감독관·조력자·교실이 모두 멈추고(회색) 나만 움직인다. 그 사이 양옆 조력자 답을 마음껏 본다
  38: {
    body: S => { if (S.a < 0.3) return { face: { e: S.a > 0.2 ? 'r' : 'c', m: 'bite' } };
      if (S.a < 0.82){ const k = S.a < 0.56 ? 0 : 1, h = k ? S.hp2 : S.hp, tx = h ? h.x : S.A0.cx + (k ? 30 : -30), ty = h ? h.A.dTop : S.A0.dTop, lean = S.a < 0.36 || S.a > 0.76 ? 0 : 1;
        S.peek = lean ? { tx, ty } : null; return { dx: lean * 3 * Math.sign(tx - S.A0.cx || 1), dy: lean && h && h.r !== S.mc[0] && h.x === S.A0.cx ? (h.r < S.mc[0] ? -2 : 2) : 0, face: { e: lean ? S.look(tx, ty) : 'w', m: 'grin', b: 'up' } }; }
      return null; },
    arms: S => ({ R: S.lerp(S.restR, POSE.elbowUp(S, 1, S.A.cx + 6, S.A.ey + 1, 'point'), S.env(0.12, 0.24, 0.32, 0.4)) }),
    fx: S => { const watch = S.env(0.12, 0.24, 0.32, 0.4); if (watch > 0.7){ const x = S.A.cx + 6, y = S.A.ey - 1; S.box(x - 1, y - 1, 4, 4, '#e0b23a'); S.P(x, y, '#fbf8f0', 2, 2); S.P(x + 1, y, OUT); S.P(x, y - 2, '#e0b23a'); }
      if (S.a > 0.3 && S.a < 0.82){ const c = S.ctx, hole = () => { c.beginPath(); c.rect(0, 0, SW, SH); c.arc(S.A.cx, S.A.ey + 4, 19, 0, Math.PI * 2, true); };
        c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; hole(); c.fill('evenodd'); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(90,110,160,0.22)'; hole(); c.fill('evenodd'); c.restore();
        S.alpha(0.8, () => S.ring(S.A.cx, S.A.ey + 4, 19, CC.white, 40, 4));
        const pause = (x, y) => { S.box(x, y, 1, 4, CC.white); S.box(x + 3, y, 1, 4, CC.white); };
        pause(S.sup.x + 8, S.sup.y - 8); (S.v.helperPos || []).forEach(p => pause(p.x + p.A.hw / 2 + 1, p.head - 3));
        S.ring(S.A.cx + 6, S.A.ey - 12, 3, '#e0b23a', 10); S.P(S.A.cx + 6, S.A.ey - 14, '#e0b23a', 1, 2); S.P(S.A.cx + 6, S.A.ey - 12, '#e0b23a', 2, 1); }
      if (S.peek) S.dots(S.A.cx, S.A.ey + 1, S.peek.tx, S.peek.ty - 2, '#fff6a0', 3, S.step); },
  },
  // 39 타임 스톤: 초록 돌을 높이 들면 시간이 되감기는 물결이 퍼지고, 시험지에 답이 미리 나타난다
  39: {
    body: S => ({ face: S.u > 0.5 ? { e: 's', m: 'smirk', glow: '#3fd47a' } : null }),
    arms: S => ({ L: S.toL(POSE.elbowUp(S, -1, S.A.hx - 2, S.A.ht + 1, 'up')) }),
    fx: S => { if (S.u < 0.7) return; const x = S.A.hx - 3, y = S.A.ht - 3; S.box(x, y, 3, 3, '#3fd47a'); S.P(x, y, '#b8ffd0'); S.alpha(0.3, () => S.P(x - 2, y - 2, '#3fd47a', 7, 7));
      for (let j = 0; j < 2; j++){ const r = ((S.a + j * 0.5) % 1) * 46; S.alpha(1 - r / 46, () => S.ring(x + 1, y + 1, r, '#3fd47a', 36, 2, 0.55)); }
      if (S.blink) S.P(S.A.cx - 2, S.A.dTop + 1, '#2f7d4c', 4, 1); },
  },
  // 40 신의 지혜 반지: 두 손을 모아 기도하면 하늘에서 금빛이 내려오고, 반지가 반짝이며 머리 위에 후광이 뜬다
  40: {
    body: S => ({ dy: S.hold ? -1 : 0, face: S.u > 0.4 ? { e: 'x', m: 'smile', blush: 1 } : null }),
    arms: S => ({ L: S.toL({ e: [S.A.shL[0] - 1, S.A.dTop - 1], h: [S.A.cx - 2, S.A.by + 3], hand: 'up' }), R: S.toR({ e: [S.A.shR[0] + 1, S.A.dTop - 1], h: [S.A.cx + 1, S.A.by + 3], hand: 'up' }) }),
    fx: S => { const al = S.hold ? 0.32 + 0.12 * Math.sin(S.t * 8) : 0.1 * S.u; S.alpha(al, () => { S.P(S.A.cx - 6, 0, '#fff1b0', 12, S.A.dTop); S.P(S.A.cx - 3, 0, '#ffffff', 6, S.A.dTop); });
      for (let i = 0; i < 5; i++){ const y = (S.step * 3 + i * 17) % S.A.ht; S.P(S.A.cx - 7 + (i * 3) % 15, y, CC.gold); }
      if (S.u > 0.6){ const hw = S.A.hw + 2; S.P(S.A.cx - hw / 2 - 1, S.A.ht - 7, '#b8860b', hw + 2, 3); S.P(S.A.cx - hw / 2, S.A.ht - 6, '#ffe066', hw, 1); S.P(S.A.cx - 1, S.A.by + 2, CC.gold, 2, 1); if (S.blink) S.spark(S.A.cx + 3, S.A.by, '#ffffff'); } },
  },
};
