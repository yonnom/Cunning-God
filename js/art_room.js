// 교실 장면: 뒤쪽 위에서 앞(칠판)을 보는 정면 투시, 180×192 픽셀
const SW = 180, SH = 192;
const COL = {
  ceil:'#f6f0e0', wall:'#efe2c2', wallD:'#dccaa4', wallS:'#e3d2ad', wains:'#9a6038', wainsL:'#b97a48', wainsD:'#6b3c20',
  frame:'#7a4a28', frameL:'#a0683a', board:'#22463a', boardL:'#2b5446',
  floor:'#5e8f7a', floorL:'#6c9d87', grout:'#4c7a66',
  deskT:'#cf9458', deskTL:'#e0aa6c', deskP:'#a26a36', deskD:'#7a4e26', leg:'#5a3a1e', chair:'#9c6a3c', chairD:'#74482a',
};
// 교실 3×3: 0~7은 조력자 자리, 가운데(-1)가 나. y = 책상 윗면, 학생은 책상 뒤에 앉아 우리 쪽을 본다 (베타버전 25)
const ROWS = [
  { y:100, w:30, size:0, xs:[54, 90, 126] },
  { y:130, w:36, size:1, xs:[46, 90, 134] },
  { y:164, w:44, size:2, xs:[36, 90, 144] },
];
const CELLS = [[0,0],[0,1],[0,2],[1,0],[1,2],[2,0],[2,1],[2,2]];
const ADJ = new Set([1,3,4,6]);
const DIAG = new Set([0,2,5,7]);
const ME_CELL = [1,1];
const SUP_X = 74, SUP_FEET = 82;
const deskDim = size => ({ th: 4 + size, ph: 7 + size, lh: 4 + size });

const Room = {
  pal: null,

  cellPos(r, c){ const row = ROWS[r]; return { x: row.xs[c], y: row.y, row }; },
  // 검증에서는 나를 다른 자리로 옮길 수 있다 (베타버전 12): v.layout = 9칸(r*3+c)에 'me' 또는 자리 값(-1 잠김, -2 빈자리, 0~ 조력자)
  meCell(v){ if (v && v.layout){ const i = v.layout.indexOf('me'); return [Math.floor(i / 3), i % 3]; } return ME_CELL; },
  // 자리의 기준점: 머리·눈·입·어깨·책상 (dx, dy = 몸을 움직인 만큼)
  anchors(r, c, dx = 0, dy = 0){
    const { x, y, row } = this.cellPos(r, c), M = seatMetrics(row.size), D = deskDim(row.size);
    const sx = Math.round(x - M.W / 2) + dx, sy = y + 2 - M.H + dy;
    const cx = sx + M.cx, x0 = Math.round(x - row.w / 2);
    return { r, c, size: row.size, M, sx, sy, w: M.W, h: M.H, cx, hx: sx + M.hx, hw: M.hw, ht: sy + M.ht, ey: sy + M.ey, my: sy + M.my, el: sx + M.el, er: sx + M.er,
      by: sy + M.by, bx: sx + M.bx, bw: M.bw, shL: [sx + M.bx, sy + M.by + 1], shR: [sx + M.bx + M.bw - 2, sy + M.by + 1],
      earL: [sx + M.hx - 2, sy + M.ey], earR: [sx + M.hx + M.hw + 1, sy + M.ey],
      dTop: y, dL: x0, dR: x0 + row.w - 1, dFront: y + D.th, dBot: y + D.th + D.ph, deskX: x, deskW: row.w };
  },
  restArm(A, side){
    return side < 0 ? { e: [A.shL[0] - 1, A.dTop], h: [A.cx - 5, A.dTop + 2] } : { e: [A.shR[0] + 1, A.dTop], h: [A.cx + 4, A.dTop + 2] };
  },

  drawDesk(ctx, r, c, dim){
    const COL = this.pal || THEMES.classroom;
    const { x, y, row } = this.cellPos(r, c);
    const w = row.w, { th, ph, lh } = deskDim(row.size);
    const x0 = Math.round(x - w/2);
    if (dim) ctx.globalAlpha = 0.35;
    R(ctx, x0, y+th+ph, 2, lh, COL.leg); R(ctx, x0+w-2, y+th+ph, 2, lh, COL.leg);
    R(ctx, x0+1, y+th+ph, 1, lh, OUT); R(ctx, x0+w-2, y+th+ph, 1, lh, OUT);
    R(ctx, x0, y, w, th, COL.deskT); R(ctx, x0, y+th-1, w, 1, COL.deskTL);
    R(ctx, x0, y+th, w, ph, COL.deskP); R(ctx, x0, y+th+ph-1, w, 1, COL.deskD); R(ctx, x0, y+th, w, 1, PX.shade(COL.deskP, -0.12));
    R(ctx, x0-1, y, 1, th+ph, OUT); R(ctx, x0+w, y, 1, th+ph, OUT); R(ctx, x0, y-1, w, 1, OUT); R(ctx, x0, y+th+ph, w, 1, OUT);
    ctx.globalAlpha = 1;
    return { x0, w, top: y, front: y + th, bottom: y + th + ph };
  },
  // 책상 위 시험지 (두 손 사이)
  drawPaper(ctx, A){
    const w = 6 + A.size, x0 = A.cx - Math.floor(w / 2), y0 = A.dTop + 1, h = deskDim(A.size).th - 2;
    R(ctx, x0, y0, w, h, '#f4f4f0'); R(ctx, x0 + 1, y0 + 1, w - 3, 1, '#9aa8bd');
    if (h > 2) R(ctx, x0 + 1, y0 + h - 1, w - 2, 1, '#c8d0dc');
  },
  // 의자 등받이 (학생 뒤, 어깨 양옆으로 보인다)
  drawChair(ctx, A){
    const COL = this.pal || THEMES.classroom;
    const cw = A.bw + 4, x0 = A.cx - cw / 2, y0 = A.by + 1, h = A.dTop - y0;
    R(ctx, x0 - 1, y0 - 1, cw + 2, h + 1, OUT);
    R(ctx, x0, y0, cw, h, COL.chair); R(ctx, x0, y0, cw, 1, COL.chairL || PX.shade(COL.chair, 0.2)); R(ctx, x0 + cw - 1, y0, 1, h, COL.chairD);
  },
  // 학생(앞모습) 몸통·머리. 팔은 drawArms로 따로
  drawStudent(ctx, A, spec, face, sleep = -1){
    const s = seatCanvas(spec, A.size, sleep >= 0 ? { e: 'x' } : face);
    if (sleep >= 0){
      // 엎드려 잔다: 머리는 책상 위로 내려가고 어깨만 보인다
      const cut = A.by - A.sy;
      ctx.drawImage(s, 0, cut, s.width, s.height - cut, A.sx, A.by + 2 - sleep, s.width, s.height - cut);
    } else ctx.drawImage(s, A.sx, A.sy);
    return { sx: A.sx, sy: A.sy, w: s.width, h: s.height, bottom: A.dTop, headTop: A.ht, A };
  },
  drawArm(ctx, A, sty, side, spec){
    if (!sty || !spec) return;
    const sh = side < 0 ? A.shL : A.shR, e = spec.e, h = spec.h;
    const pts = [];
    const seg = (a, b) => { let [x0, y0] = a.map(Math.round), [x1, y1] = b.map(Math.round); const dx = Math.abs(x1-x0), dy = -Math.abs(y1-y0), sx = x0<x1?1:-1, sy = y0<y1?1:-1; let er = dx + dy;
      for(;;){ pts.push([x0, y0]); if (x0===x1 && y0===y1) break; const e2 = 2*er; if (e2>=dy){ er+=dy; x0+=sx; } if (e2<=dx){ er+=dx; y0+=sy; } } };
    seg(sh, e); seg(e, h);
    const lim = spec.hide ? A.dTop + 1 : 999;
    const use = pts.filter(p => p[1] <= lim);
    ctx.fillStyle = OUT; use.forEach(p => ctx.fillRect(p[0] - 1, p[1] - 1, 4, 4));
    const hx = Math.round(h[0]), hy = Math.round(h[1]);
    if (!spec.hide){ ctx.fillRect(hx - 2, hy - 1, 5, 4); }
    ctx.fillStyle = sty.sleeve; use.forEach(p => ctx.fillRect(p[0], p[1], 2, 2));
    if (sty.band && side < 0 && use.length > 3){ const p = use[2]; R(ctx, p[0], p[1], 2, 2, sty.band); }
    if (sty.stripe && use.length > 2) use.forEach((p, i) => { if (i % 2 === 0) R(ctx, p[0] + (side < 0 ? 0 : 1), p[1], 1, 1, sty.stripe); });
    if (!spec.hide){
      R(ctx, hx - 1, hy, 3, 2, sty.skin); R(ctx, hx - 1, hy, 3, 1, PX.shade(sty.skin, 0.12));
      if (spec.hand === 'point'){ R(ctx, hx + (side < 0 ? 2 : -2), hy - 1, 1, 1, OUT); }
      if (spec.hand === 'up'){ R(ctx, hx - 2, hy - 3, 5, 3, OUT); R(ctx, hx - 1, hy - 2, 3, 2, sty.skin); R(ctx, hx, hy - 2, 1, 2, PX.shade(sty.skin, -0.12)); }   // 손바닥을 세움
    }
  },

  draw(ctx, t, v){
    ctx.imageSmoothingEnabled = false;
    const th = THEMES[themeOf(v.stage)];
    ctx.drawImage(ThemeArt.get(themeOf(v.stage)), 0, 0);
    this.pal = th;
    const ct = v.cheatT || t;
    // 시간정지 시계: 멈춘 동안 감독관·조력자·보조도구 효과는 멈춘 순간의 시각으로 그린다
    if (Cheat.frozen(v, ct)){ if (this.frzT == null) this.frzT = t; } else this.frzT = null;
    const ft = this.frzT == null ? t : this.frzT;
    AuxFX.back(ctx, ft, v);   // 보조도구 방해 효과 (베타버전 22)
    this.drawSupervisor(ctx, ft, v);
    const blink = Math.floor(t * 4) % 2 === 0;
    const out = {};
    v.helperPos = [];
    // 컨닝 모션이 조력자를 쓰므로 자리 위치를 먼저 모은다
    for (let r=0; r<3; r++) for (let c=0; c<3; c++){
      const L = v.layout, isMe = L ? L[r*3+c] === 'me' : r === ME_CELL[0] && c === ME_CELL[1];
      if (isMe || !v.helpersUnlocked) continue;
      const idx = L ? 100 + r*3 + c : CELLS.findIndex(([a,b]) => a===r && b===c);
      const seat = L ? L[r*3+c] : v.seats[idx];
      if (seat >= 0){ const A = this.anchors(r, c); v.helperPos.push({ idx, r, c, seat, x: A.cx, head: A.ht, eye: A.ey, mouth: A.my, hand: A.dTop + 1, w: A.w, A }); }
    }
    const M = Cheat.motion(v, ct);
    const mk = v.mask; if (mk){ mk.globalAlpha = 1; mk.globalCompositeOperation = 'source-over'; mk.clearRect(0, 0, SW, SH); }   // 이름표보다 앞에 보일 부분 (UI.frame에서 쓴다)
    for (let r=0; r<3; r++){
      for (let c=0; c<3; c++){
        const L = v.layout, isMe = L ? L[r*3+c] === 'me' : r === ME_CELL[0] && c === ME_CELL[1];
        const idx = isMe ? -1 : L ? 100 + r*3 + c : CELLS.findIndex(([a,b]) => a===r && b===c);
        if (!isMe && !v.helpersUnlocked) continue;
        const seat = isMe ? null : L ? L[r*3+c] : v.seats[idx];
        const locked = !isMe && seat === -1;
        if (isMe){
          const shake = v.caughtT > 0 ? (Math.floor(v.caughtT*30)%2 ? 1 : -1) : 0;
          const bob = v.tapT > 0 ? -1 : 0;
          const A = this.anchors(r, c, shake + M.dx, bob + M.dy), A0 = this.anchors(r, c);
          const face = v.caughtT > 0 ? { e: 'w', m: 'O', b: 'worry' } : M.face;
          this.drawChair(ctx, A0);
          Cheat.back(ctx, v, ct, A, M);
          if (M.alpha < 1) ctx.globalAlpha = M.alpha;
          const st = this.drawStudent(ctx, A, PROTAG, face);
          ctx.globalAlpha = 1;
          const d = this.drawDesk(ctx, r, c, false);
          this.drawPaper(ctx, A0);
          this.drawMeBar(ctx, d, v);
          Cheat.desk(ctx, v, ct, A, M);
          if (M.alpha < 1) ctx.globalAlpha = Math.max(M.alpha, 0.3);
          const sty = seatArmStyle(PROTAG);
          this.drawArm(ctx, A, sty, -1, M.L || this.restArm(A, -1));
          this.drawArm(ctx, A, sty, 1, M.R || this.restArm(A, 1));
          ctx.globalAlpha = 1;
          if (mk){
            Cheat.back(mk, v, ct, A, M); this.drawStudent(mk, A, PROTAG, face);
            mk.fillStyle = '#000'; mk.fillRect(d.x0 - 1, d.top - 1, d.w + 2, d.bottom - d.top + 2);
            Cheat.desk(mk, v, ct, A, M); this.drawArm(mk, A, sty, -1, M.L || this.restArm(A, -1)); this.drawArm(mk, A, sty, 1, M.R || this.restArm(A, 1));
          }
          out.me = st; out.meA = A;
          continue;
        }
        if (locked){
          this.drawDesk(ctx, r, c, true);
          const d = this.cellPos(r, c), lk = uiCanvas('lock'); ctx.globalAlpha = 0.8; ctx.drawImage(lk, Math.round(d.x - 6), d.y - 6); ctx.globalAlpha = 1;
        } else if (seat >= 0){
          const h = HELPERS[seat];
          const sleeping = seat === 0;   // 1번 조력자 '반에서 잠자는 애'는 엎드려 잔다
          const ov = Cheat.helperPose(v, ct, idx) || {};
          const A = this.anchors(r, c, ov.dx || 0, ov.dy || 0);
          const sty = seatArmStyle(h.look);
          HelperFX.behind(ctx, ft, seat, A);   // 등 뒤 효과 (베타버전 22)
          if (sty) this.drawChair(ctx, A);
          HelperFX.chair(ctx, ft, seat, A);
          const breath = Math.floor(ft / 1.6) % 2;
          const st = this.drawStudent(ctx, A, h.look, ov.face, sleeping ? breath : -1);
          const d = this.drawDesk(ctx, r, c, false);
          this.drawPaper(ctx, A);
          if (mk && r > 0 && !sleeping){       // 책상 위쪽 몸만 (자기 책상의 이름표는 가리지 않는다)
            mk.save(); mk.beginPath(); mk.rect(0, 0, SW, d.top); mk.clip();
            this.drawStudent(mk, A, h.look, ov.face); mk.restore();
          }
          HelperFX.desk(ctx, ft, seat, A);     // 책상 소품
          if (sleeping){
            // 팔을 포개고 그 위에 엎드린다
            const fy = A.dTop + 1;
            this.drawArm(ctx, A, sty, -1, { e: [A.shL[0] - 1, fy + 1], h: [A.cx - 1, fy + 1] });
            this.drawArm(ctx, A, sty, 1, { e: [A.shR[0] + 1, fy + 1], h: [A.cx, fy + 2] });
            const hd = seatSleepHead(h.look, A.size);
            ctx.drawImage(hd, Math.round(A.cx - hd.width / 2), fy - hd.height + 4 + breath);
            for (let z = 0; z < 2; z++){   // Z가 천천히 떠오르며 사라진다 (두 개가 번갈아)
              const k = ((ft / 2.4) + z * 0.5) % 1;
              ctx.globalAlpha = k < 0.15 ? k / 0.15 : 1 - (k - 0.15) / 0.85;
              drawSleepZ(ctx, A.cx + 6 + Math.round(k * 5), fy - 8 - Math.round(k * 12), z === 0 ? 1 : 0);
            }
            ctx.globalAlpha = 1;
          } else {
            this.drawArm(ctx, A, sty, -1, ov.L || this.restArm(A, -1));
            this.drawArm(ctx, A, sty, 1, ov.R || this.restArm(A, 1));
          }
          HelperFX.after(ctx, ft, seat, st, A);
        } else {
          this.drawDesk(ctx, r, c, false);
        }
        // 자리 고르기 표시
        if (v.pick && v.pick(idx) && blink){
          const { x, y, row } = this.cellPos(r, c), sz = row.size;
          const w = row.w + 6, h = 32 + sz * 4, x0 = Math.round(x - w/2), y0 = y - 19 - sz * 2;
          ctx.fillStyle = '#f2c14b';
          ctx.fillRect(x0, y0, w, 1); ctx.fillRect(x0, y0+h, w, 1); ctx.fillRect(x0, y0, 1, h); ctx.fillRect(x0+w-1, y0, 1, h+1);
          const pl = uiCanvas('plus'); ctx.drawImage(pl, Math.round(x-6), y - 10);
        }
      }
    }
    Cheat.fx(ctx, v, ct, out.me, out.meA, M);
    if (mk && M.Mo && out.me){
      if (v.tool === 38) Cheat.bubble(mk, v.tool, M.S.a, out.me);   // 시간정지는 화면 전체를 칠해서 말풍선만
      else Cheat.fx(mk, v, ct, out.me, out.meA, M);
    }
    if (out.me){
      const hx = out.meA.cx;
      if (v.tapT > 0){
        const k = v.tapT;
        [[-12,-2],[12,-4],[-9,-9],[10,-10]].forEach(([dx,dy],i) => { if ((i + Math.floor(k*20))%2) R(ctx, hx+dx, out.me.headTop+dy, 1, 3, '#fff6a0'), R(ctx, hx-1+dx, out.me.headTop+dy+1, 3, 1, '#fff6a0'); });
      }
      v.meRect = { x: out.me.sx - 4, y: out.me.sy - 4, w: out.me.w + 8, h: out.me.h + 14 };
    }
    AuxFX.front(ctx, ft, v);
    // 적발 섬광
    if (v.caughtT > 0.5){ ctx.fillStyle = 'rgba(214,69,61,' + ((v.caughtT-0.5)*0.6).toFixed(2) + ')'; ctx.fillRect(0, 0, SW, SH); }
  },
  // 내 책상 앞판: 시험 진행 바 (글자 '나 58%'는 HTML로 위에 얹는다)
  drawMeBar(ctx, d, v){
    const bx = d.x0 + 3, bw = d.w - 6, by = d.front + 1, bh = d.bottom - d.front - 3;
    R(ctx, bx - 1, by - 1, bw + 2, bh + 2, OUT); R(ctx, bx, by, bw, bh, '#3a2a22');
    const k = Math.min(1, v.examT || 0), fw = Math.round(bw * k);
    R(ctx, bx, by, fw, bh, v.adBuff ? '#f2c14b' : '#5fbf6a'); R(ctx, bx, by, fw, 1, '#ffffff55');
    Room.meBar = { x: bx + bw / 2, y: by + bh / 2, w: bw, h: bh };
  },

  drawSupervisor(ctx, t, v){
    const S = SUPERVISORS[v.stage - 1];
    const pointing = v.caughtT > 0;
    // 검증: supFace = back(칠판 보는 중) / warn(돌아보려는 중) / look(이쪽을 봄)
    const face = pointing ? 'look' : (v.supFace || '');
    Room.supBack = face === 'back' || face === 'warn';
    const jig = face === 'warn' ? (Math.floor(t * 16) % 2 ? 1 : -1) : 0;
    if (face){ ctx.save(); ctx.translate(jig, 0); }
    const machine = !!S.dev && MACHINE_DEV.has(S.dev);
    if (machine && Room.supBack) ctx.globalAlpha = 0.45;
    const blink = (t % 3.2) < 0.13;
    const fr = pointing ? 2 : blink ? 1 : 0;
    const bob = Math.floor(t * 2) % 2;
    if (S.dev){ DEV[S.dev](ctx, t, v, pointing); }
    else {
      const p = PC(S.look, fr);
      ctx.drawImage(p, SUP_X - 11, SUP_FEET - 40 + (pointing ? 0 : bob));
      if (S.look.zzz && !pointing){
        const k = (t % 2) / 2;
        const zx = SUP_X + 6 + Math.round(k*6), zy = 44 - Math.round(k*10);
        ctx.globalAlpha = 1 - k; drawZ(ctx, zx, zy); ctx.globalAlpha = 1;
      }
    }
    ctx.globalAlpha = 1;
    if (face){ ctx.restore(); }
    Room.supBack = false;
    const by = S.dev ? 40 : (SUP_FEET - 40 + BUILD[S.look.b||'a'].hy - 12);
    if (pointing){ drawBang(ctx, SUP_X + 4, by); }
    else if (face === 'warn' && !v.noBang) drawBang(ctx, SUP_X + 4, by, '#f2c14b');
    else if (face === 'look') drawEye(ctx, SUP_X + 2, by + 1);
  },
};

// 잠자는 조력자의 Z: 어느 배경에서도 보이게 진한 남색 + 밝은 테두리. big 1 = 5칸, 0 = 4칸
function drawSleepZ(ctx, x, y, big){
  const n = big ? 5 : 4, dk = '#2f3f6a', lt = '#fbf7ea';
  const pts = [];
  for (let i=0;i<n;i++){ pts.push([x+i, y]); pts.push([x+i, y+n-1]); }
  for (let i=1;i<n-1;i++) pts.push([x+n-1-i, y+i]);
  pts.forEach(([a,b]) => R(ctx, a-1, b-1, 3, 3, lt));
  pts.forEach(([a,b]) => R(ctx, a, b, 1, 1, dk));
}
// 전투기 (옆모습, 기수가 왼쪽)
function drawJet(ctx, x, y, t){
  const g = PX.sprite('jet', () => {
    const s = new Grid(64, 22), G = '#8a929c', Gl = '#aab2bc', Gd = '#5b6068';
    s.rect(8, 9, 50, 5, G); s.hl(10, 56, 9, Gl); s.hl(8, 57, 13, Gd);
    for (let i = 0; i < 8; i++) s.vl(i + 1, 11 - Math.floor(i / 3), 11 + Math.floor(i / 3), G);
    s.px(0, 11, Gd);
    s.rect(12, 6, 10, 3, '#4fa8e0'); s.hl(14, 20, 6, '#bfe6f5'); s.px(12, 8, G).px(21, 6, G);
    for (let i = 0; i < 10; i++) s.hl(48 + i, 56, 9 - i, G);
    s.hl(50, 56, 0, Gd); s.rect(52, 4, 3, 2, '#c8282c');
    for (let i = 0; i < 8; i++) s.hl(26 + i, 44, 14 + i, i % 3 ? G : Gd);
    s.rect(44, 15, 12, 2, Gd); s.rect(58, 10, 2, 3, '#3a3f4a');
    s.px(30, 11, '#3a3f4a').px(31, 11, '#c8282c').px(32, 11, '#3a3f4a');
    s.outline(); return s.canvas();
  });
  ctx.drawImage(g, x, y);
  const f = Math.floor(t * 10) % 2; R(ctx, x + 61, y + 11, f ? 3 : 2, 1, f ? '#ffb02a' : '#ff6b3b');
}
function drawZ(ctx, x, y){ R(ctx, x, y, 4, 1, '#eef0e2'); R(ctx, x+2, y+1, 1, 1, '#eef0e2'); R(ctx, x+1, y+2, 1, 1, '#eef0e2'); R(ctx, x, y+3, 4, 1, '#eef0e2'); }
function drawBang(ctx, x, y, col = '#d6453d'){
  const g = PX.sprite('bang' + col, () => { const b = new Grid(9, 12); b.rect(0, 0, 9, 9, '#ffffff'); b.clr(0,0).clr(8,0).clr(0,8).clr(8,8); b.px(2, 9, '#ffffff').px(1, 10, '#ffffff'); b.rect(4, 1, 1, 5, col); b.px(4, 7, col); b.outline(); return b.canvas(); });
  ctx.drawImage(g, Math.round(x), Math.round(y));
}
// 감독관 머리 위치 (검증 정전·거울 그림용)
function supHead(stage){
  const S = SUPERVISORS[stage - 1];
  if (S.dev) return { x: SUP_X + 1, y: 50 };
  return { x: SUP_X, y: SUP_FEET - 40 + BUILD[S.look.b || 'a'].hy };
}
// 이쪽을 보고 있다는 눈 표시 (검증)
function drawEye(ctx, x, y){
  const g = PX.sprite('eyeMark', () => { const b = new Grid(13, 9); b.rect(1, 2, 11, 5, '#ffffff'); b.hl(3, 9, 1, '#ffffff').hl(3, 9, 7, '#ffffff'); b.rect(5, 2, 3, 5, '#d6453d'); b.px(6, 4, '#2a1d17'); b.px(5, 2, '#ff8a80'); b.outline(); return b.canvas(); });
  ctx.drawImage(g, Math.round(x), Math.round(y));
}
// 사람 감독관 그림 (검증 중 칠판을 볼 때는 뒷모습)
function PC(sp, fr){ return Room.supBack ? personCanvas(Object.assign({}, sp, { back: 1 }), 0) : personCanvas(sp, fr); }
const MACHINE_DEV = new Set(['cctv', 'cctv10', 'thermal', 'robot', 'android', 'aieye', 'satellite']);
// 검증 목록용 감독관 초상 (24×24)
function supBust(st){
  const S = SUPERVISORS[st - 1];
  if (!S.dev) return bustCanvas(S.look);
  const big = document.createElement('canvas'); big.width = SW; big.height = SH;
  const bx = big.getContext('2d'); bx.imageSmoothingEnabled = false;
  DEV[S.dev](bx, 0.3, { stage: st }, false);
  const out = document.createElement('canvas'); out.width = 24; out.height = 24;
  const ox = out.getContext('2d'); ox.imageSmoothingEnabled = false;
  const box = S.dev === 'cctv' ? [112, 4, 32, 32] : S.dev === 'cctv10' ? [40, 2, 100, 60] : [SUP_X - 26, SUP_FEET - 52, 52, 52];
  ox.drawImage(big, box[0], box[1], box[2], box[3], 0, 0, 24, 24);
  return out;
}

// 사람이 아닌/여러 명인 감독관
const SOLDIER = { b:'a', h:'none', hat:'helmet', m:'flat', top:'camo', tc:'#5f6b3a', pc:'#5f6b3a' };
const OFFICER = { b:'a', h:'short', hc:'#2b2118', hat:'officer', m:'frown', e:'angry', top:'suit', tc:'#4d5a2e', tie:'#3a4422', pc:'#4d5a2e', medal:1, mus:'#2b2118' };
const CRISIS = { b:'a', h:'short', hc:'#2b2118', hat:'headset', m:'open', top:'vestE', tc:'#e8b730', pc:'#3a3f4a' };
const FUTURE = { b:'a', h:'none', hat:'future', e:'visor', m:'flat', top:'silver', tc:'#d9dde3', pc:'#9aa3ad', sk:'#e8d8f0' };

const DEV = {
  squad(ctx, t, v, p){ [60,74,88,102,116].forEach((x,i) => ctx.drawImage(PC(SOLDIER, p && i===1 ? 2 : ((t+i*0.7)%3.1<0.12 ? 1 : 0)), x-11, SUP_FEET-40 + ((Math.floor(t*2)+i)%2))); },
  platoon(ctx, t, v, p){
    [56,70,84,98,112].forEach((x,i) => ctx.drawImage(PC(SOLDIER, 0), x-11, SUP_FEET-42));
    drawFlag(ctx, 137, 36, t);
    [63,77,91,105].forEach((x,i) => ctx.drawImage(PC(SOLDIER, p && i===0 ? 2 : ((t+i)%2.9<0.12?1:0)), x-11, SUP_FEET-37 + ((Math.floor(t*2)+i)%2)));
  },
  // 군부대 전체 (베타버전 28): 뒤에 전투기, 병사들, 부대 앞에 탱크 2대 (지휘관은 없다. 4스타 장군은 보조도구로 문 앞에 온다)
  army(ctx, t, v, p){
    drawJet(ctx, 58, 20, t);
    [48,60,72,84,96,108,120].forEach((x,i) => ctx.drawImage(PC(SOLDIER, (t+i*0.6)%3.3<0.12 ? 1 : 0), x-11, SUP_FEET-43));
    [54,66,78,90,102,114].forEach((x,i) => ctx.drawImage(PC(SOLDIER, p && i===2 ? 2 : 0), x-11, SUP_FEET-40));
    drawTank(ctx, 30, 62, t, false); drawTank(ctx, 106, 62, t, true);
  },
  crisis(ctx, t, v, p){
    if (Math.floor(t*3)%2) { R(ctx, 64, 8, 4, 3, '#ff3b3b'); R(ctx, 112, 8, 4, 3, '#ff3b3b'); } else { R(ctx, 64, 8, 4, 3, '#8a1e1e'); R(ctx, 112, 8, 4, 3, '#8a1e1e'); }
    [60,76,92].forEach((x,i) => ctx.drawImage(PC(CRISIS, p && i===1 ? 2 : ((t+i*0.9)%3<0.12?1:0)), x-11, SUP_FEET-40 + ((Math.floor(t*3)+i)%2)));
  },
  cctv(ctx, t, v, p){ drawCam(ctx, 128, 13, t, 0, p, true); },
  cctv10(ctx, t, v, p){
    const pos = [[20,10],[40,9],[60,8],[108,8],[128,9],[150,10],[20,30],[160,30],[44,62],[136,62]];
    pos.forEach(([x,y],i) => drawCam(ctx, x, y, t, i*0.37, p, i===4));
  },
  thermal(ctx, t, v, p){
    const y = 80 + ((t*28) % 112);
    const cols = ['#2b2b8a','#3a5fd6','#2fd6b8','#9fe04a','#f2d54b','#f2884b','#e0443a'];
    cols.forEach((c,i) => { ctx.globalAlpha = 0.35; R(ctx, 0, Math.round(y)+i, SW, 1, c); });
    ctx.globalAlpha = 1;
    const g = PX.sprite('tripod', () => {
      const s = new Grid(24, 40);
      s.rect(5, 6, 14, 9, '#3a3f4a'); s.rect(6, 7, 8, 7, '#1d1e24');
      for (let i=0;i<7;i++) s.vl(6+i, 7, 13, ['#2b2b8a','#3a5fd6','#2fd6b8','#9fe04a','#f2d54b','#f2884b','#e0443a'][i]);
      s.disc(17, 10, 2.5, '#22262e'); s.px(17, 10, '#ff6b6b'); s.rect(11, 15, 2, 4, '#5b6068');
      s.line(12, 19, 4, 38, '#5b6068'); s.line(12, 19, 20, 38, '#5b6068'); s.vl(12, 19, 38, '#5b6068');
      s.outline(); return s.canvas();
    });
    ctx.drawImage(g, SUP_X - 12, SUP_FEET - 40);
    if (p || Math.floor(t*2)%2) R(ctx, SUP_X + 5, SUP_FEET - 31, 1, 1, '#ff3b3b');
  },
  robot(ctx, t, v, p){
    const fr = p ? 'p' : (Math.floor(t*2)%2 ? 'a' : 'b');
    const g = PX.sprite('robot' + fr, () => {
      const s = new Grid(26, 40);
      s.vl(13, 0, 3, '#9aa0a8'); s.px(13, 0, fr==='a' ? '#ff6b6b' : '#ffb0b0');
      s.rect(6, 4, 14, 11, '#9aa0a8'); s.rect(7, 5, 12, 2, '#c3c8cf');
      s.rect(8, 7, 10, 6, '#1d2a35'); s.rect(9, 8, 3, 2, '#ff3b3b'); s.rect(14, 8, 3, 2, '#ff3b3b'); s.hl(10, 15, 11, '#5ff4ff');
      s.px(5, 9, '#5b6068').px(20, 9, '#5b6068');
      s.rect(11, 15, 4, 2, '#5b6068');
      s.rect(5, 17, 16, 12, '#8a92a0'); s.rect(8, 19, 10, 5, '#3a3f4a'); s.px(9, 20, '#5fd36a').px(11, 20, '#f2d54b').px(13, 20, '#ff6b6b'); s.hl(9, 16, 22, '#5ff4ff');
      s.vl(20, 17, 28, '#6a7280');
      if (fr === 'p'){ s.rect(21, 13, 3, 4, '#8a92a0'); s.rect(22, 9, 3, 4, '#8a92a0'); s.rect(22, 6, 3, 3, '#5b6068'); }
      else { s.rect(21, 17, 3, 10, '#8a92a0'); s.rect(21, 27, 3, 2, '#5b6068'); }
      s.rect(2, 17, 3, 10, '#8a92a0'); s.rect(2, 27, 3, 2, '#5b6068');
      s.rect(7, 29, 4, 9, '#6a7280'); s.rect(15, 29, 4, 9, '#6a7280'); s.rect(6, 38, 6, 2, '#3a3f4a'); s.rect(14, 38, 6, 2, '#3a3f4a');
      s.outline(); return s.canvas();
    });
    ctx.drawImage(g, SUP_X - 13, SUP_FEET - 40);
    // 전선 5줄 → 바닥 멀티탭 (베타버전 28). 보조도구 '가위'를 끼면 한 줄씩 잘리고, 다 잘리면 로봇이 꺼진다
    const cut = v && v.aux ? robotCut(t) : 0;
    R(ctx, 104, SUP_FEET - 4, 22, 5, OUT); R(ctx, 105, SUP_FEET - 3, 20, 3, '#eef1f5'); P1(ctx, 123, SUP_FEET - 3, cut >= 5 ? '#5b6068' : '#ff3b3b');
    const cols = ['#1d1d22', '#3a3f4a', '#c0392b', '#2f5aa8', '#e0b23a'];
    for (let i = 0; i < 5; i++){
      const C = robotCable(i), col = cols[i];
      if (i >= cut){ for (let k = 0; k <= 1.001; k += 0.03){ const [x, y] = cableAt(C, k); P1(ctx, x, y, col); } }
      else {
        // 잘린 전선: 로봇 쪽은 아래로 늘어지고, 멀티탭 쪽은 바닥에 눕는다. 끝에서 구리선이 보인다
        const hx = C.x0 + 2 + i, hy = SUP_FEET - 3 - (i % 2);
        D.line(ctx, C.x0, C.y0, hx, C.y0 + 3, col); D.line(ctx, hx, C.y0 + 3, hx, hy, col); P1(ctx, hx, hy + 1, '#ff9a30');
        const fx = C.x1 - 7 - i; D.line(ctx, C.x1, C.y1, fx, C.y1 + 1, col); P1(ctx, fx - 1, C.y1 + 1, '#ff9a30');
        if (Math.floor(t * 6 + i) % 5 === 0) P1(ctx, fx - 2, C.y1, '#fff6a0');
      }
      R(ctx, C.x1 - 1, C.y1 - 1, 3, 2, col);
    }
    if (cut >= 5){ R(ctx, SUP_X - 13 + 9, SUP_FEET - 40 + 8, 8, 2, '#1d2a35'); R(ctx, SUP_X - 13 + 10, SUP_FEET - 40 + 11, 6, 1, '#1d2a35'); R(ctx, SUP_X, SUP_FEET - 40, 1, 1, '#5b6068'); }
  },
  android(ctx, t, v, p){
    const fr = p ? 'p' : 'i';
    const g = PX.sprite('android' + fr, () => {
      const s = new Grid(22, 40), W = '#eef1f5', Wd = '#c3c9d2';
      s.oval(10.5, 8, 4.5, 5, W); s.rect(7, 6, 8, 3, '#1d2a35'); s.hl(8, 13, 7, '#5ff4ff'); s.px(9, 7, '#d8ffff');
      s.rect(10, 13, 2, 2, Wd);
      s.rect(6, 15, 10, 11, W); s.vl(15, 15, 25, Wd); s.disc(10.5, 19, 1.4, '#5ff4ff'); s.hl(7, 14, 23, Wd);
      s.rect(4, 15, 2, 9, W); s.vl(4, 16, 23, Wd);
      if (fr === 'p'){ s.rect(16, 13, 2, 3, W); s.rect(17, 9, 2, 4, W); s.rect(18, 7, 2, 2, Wd); } else { s.rect(16, 15, 2, 9, W); s.vl(17, 16, 23, Wd); }
      s.rect(7, 26, 3, 12, W); s.rect(12, 26, 3, 12, W); s.vl(9, 27, 37, Wd); s.vl(14, 27, 37, Wd); s.rect(6, 38, 4, 2, Wd); s.rect(12, 38, 4, 2, Wd);
      s.outline(); return s.canvas();
    });
    ctx.drawImage(g, SUP_X - 11, SUP_FEET - 40 + (Math.floor(t*1.5)%2));
  },
  aieye(ctx, t, v, p){
    const cx = SUP_X, cy = 66 + Math.round(Math.sin(t*1.5)*2);
    ctx.globalAlpha = 0.25; R(ctx, cx-1, cy+10, 2, SUP_FEET-cy-10, '#5ff4ff'); ctx.globalAlpha = 1;
    const look = p ? 0 : Math.round(Math.sin(t*0.9)*3);
    const g = PX.sprite('aieye' + look + (p?'p':''), () => {
      const s = new Grid(32, 22);
      s.oval(16, 11, 14, 8, '#bff8ff'); s.oval(16, 11, 12, 6.5, '#e8fdff');
      s.disc(16 + look, 11, 5, p ? '#ff3b3b' : '#2fb8c8'); s.disc(16 + look, 11, 2.4, '#0d2a35'); s.px(14 + look, 9, '#ffffff');
      for (let x=3; x<30; x+=3) s.px(x, 2 + (x%2), '#5ff4ff');
      s.outline('#1e6f7a'); return s.canvas();
    });
    ctx.globalAlpha = 0.92; ctx.drawImage(g, cx - 16, cy - 11); ctx.globalAlpha = 1;
    for (let i=0; i<6; i++){ const yy = (t*20 + i*13) % 30; R(ctx, cx - 20 + i*8, cy + 14 + yy, 1, 2, '#5ff4ff'); }
  },
  satellite(ctx, t, v, p){
    const cx = SUP_X, cy = 60 + Math.round(Math.sin(t*1.2)*2);
    const g = PX.sprite('sat', () => {
      const s = new Grid(36, 18);
      s.rect(0, 5, 11, 8, '#2f4a8a'); s.rect(25, 5, 11, 8, '#2f4a8a');
      for (let x=1; x<11; x+=3) s.vl(x, 5, 12, '#4a7bd1'); for (let x=26; x<36; x+=3) s.vl(x, 5, 12, '#4a7bd1');
      s.hl(11, 13, 9, '#9aa0a8'); s.hl(22, 24, 9, '#9aa0a8');
      s.rect(14, 3, 8, 12, '#e0b23a'); s.hl(14, 21, 5, '#f2d54b'); s.disc(18, 15, 2, '#c8ccd4'); s.vl(18, 0, 2, '#9aa0a8');
      s.outline(); return s.canvas();
    });
    ctx.drawImage(g, cx - 18, cy - 9);
    // 레이저가 내 자리를 조준
    const on = p || Math.floor(t*4)%2;
    if (on){ const x1 = 90, y1 = 118; const n = 24; for (let i=0;i<n;i++){ if ((i + Math.floor(t*12))%3===0) continue; const k = i/n; R(ctx, Math.round(cx + (x1-cx)*k), Math.round(cy+8 + (y1-cy-8)*k), 1, 1, '#ff3b3b'); } R(ctx, 88, 117, 5, 1, '#ff3b3b'); R(ctx, 90, 115, 1, 5, '#ff3b3b'); }
  },
  future(ctx, t, v, p){
    const r = 10 + ((t*14) % 16);
    ctx.globalAlpha = Math.max(0, 1 - (r-10)/16) * 0.8;
    const cx = SUP_X, cy = SUP_FEET - 20;
    for (let a=0; a<40; a++){ const ang = a/40*Math.PI*2; R(ctx, Math.round(cx + Math.cos(ang)*r), Math.round(cy + Math.sin(ang)*r*0.8), 1, 1, a%2 ? '#b98cff' : '#5ff4ff'); }
    ctx.globalAlpha = 1;
    ctx.drawImage(PC(FUTURE, p ? 2 : ((t%3)<0.12?1:0)), SUP_X - 11, SUP_FEET - 40 + (Math.floor(t*2)%2));
  },
};

function drawCam(ctx, x, y, t, ph, p, cone){
  const g = PX.sprite('cam', () => {
    const s = new Grid(14, 9);
    s.rect(0, 0, 3, 2, '#9aa0a8'); s.vl(1, 2, 3, '#9aa0a8');
    s.rect(2, 3, 9, 4, '#e8e8e8'); s.hl(2, 10, 6, '#b8bcc4'); s.rect(11, 3, 2, 4, '#3a3f4a'); s.px(12, 4, '#6fa0d8');
    s.outline(); return s.canvas();
  });
  ctx.drawImage(g, Math.round(x - 7), Math.round(y));
  const on = p || Math.floor((t + ph) * 2) % 2 === 0;
  R(ctx, Math.round(x - 3), Math.round(y + 4), 1, 1, on ? '#ff3b3b' : '#6a1e1e');
  if (cone){
    ctx.globalAlpha = p ? 0.28 : 0.12; ctx.fillStyle = p ? '#ff3b3b' : '#ffffff';
    ctx.beginPath(); ctx.moveTo(x + 6, y + 6); ctx.lineTo(70, 150); ctx.lineTo(112, 150); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }
}
function drawFlag(ctx, x, y, t){
  R(ctx, x, y, 1, 50, '#8a6a40');
  const wave = Math.floor(t*4)%2;
  for (let i=0;i<10;i++){ const yy = y + 1 + ((i + wave) % 2); R(ctx, x+1+i, yy, 1, 7, i%3===0 ? '#e8e2d2' : '#d6453d'); }
}
function drawTank(ctx, x, y, t, flip){
  if (flip){ ctx.save(); ctx.translate(x * 2 + 42, 0); ctx.scale(-1, 1); drawTank(ctx, x, y, t, false); ctx.restore(); return; }
  const g = PX.sprite('tank', () => {
    const s = new Grid(42, 24), O = '#56643a', Od = '#3e4a28';
    s.rect(4, 14, 36, 8, Od); for (let i=6; i<40; i+=5) s.disc(i, 18, 2, '#2b2b22');
    s.rect(2, 9, 38, 6, O); s.hl(2, 39, 9, '#6f7d48');
    s.rect(14, 3, 16, 7, O); s.hl(14, 29, 3, '#6f7d48'); s.rect(0, 5, 15, 2, Od);
    s.px(22, 5, '#e8e2d2').px(23, 5, '#e8e2d2');
    s.outline(); return s.canvas();
  });
  ctx.drawImage(g, x, y);
}
