// 디테일 (베타버전 22): 조력자마다 책상·의자·머리 소품과 효과, 보조도구를 산 감독관을 방해하는 효과
// 교실 그림(Room.draw)이 부른다: HelperFX.behind/desk/after, AuxFX.back/front

// ===== 작은 소품 그림 =====
// 글자 지도로 그린다. 글자 = 색, '.' = 빈칸. 자동으로 진한 외곽선을 두른다.
const DP = {
  r:'#e04a3f', R:'#9e2e27', o:'#e8913a', y:'#f6d050', Y:'#e0a62a', g:'#5fbf6a', G:'#2f7d4c', l:'#a8f0a0',
  b:'#4a7bd1', B:'#24365a', c:'#5ff4ff', C:'#bff8ff', p:'#9b6ad8', P:'#f3a3c0', w:'#fbf8f0', W:'#c8ccd4',
  s:'#9aa0a8', S:'#4a4f5a', n:'#a9703f', N:'#6b4423', t:'#f0e2b6', m:'#f3c9a0', k:'#1d1d22', x:'#3a3a44',
};
const PROP = {
  pillow:  ['wwwwww', 'wWwwWw', 'WWWWWW'],
  chips:   ['.rrr.', 'ryyyr', 'ryryr', 'ryyyr', 'rrrrr'],
  pcase:   ['PPPPPPP', 'PPrPrPP', 'PPrrrPP', 'PPPrPPP'],
  fakebook:['..yy..', 'bbbbbb', 'bwwwwb', 'bbbbbb'],
  dice:    ['y....', 'y.kww', 'y.wkw', 'n.wwk'],
  gnote:   ['gggg', 'gwwg', 'gwwg', 'gggg'],
  clip:    ['.ss.', 'nwwn', 'nkkn', 'nwwn', 'nkkn', 'nnnn'],
  workbk:  ['rrrrr', 'bbbbb', 'yyyyy'],
  books4:  ['.gggg', 'rrrrr', 'bbbbb', 'yyyyy'],
  trophy2: ['WWWWW', '.WWW.', '..W..', '.sss.'],
  trophy1: ['Y.YYY.Y', 'YYYYYYY', '..YYY..', '...Y...', '..NNN..'],
  cans:    ['WW.WW', 'gG.bB', 'gG.bB', 'gG.bB'],
  snu:     ['sBBBBB', 'sBwBB.', 'sBBB..', 'sB....', 's.....'],
  lawbk:   ['RRNN.', 'RRNNy', 'RRNNy', 'RRNNN'],
  prints:  ['wwwww', 'WWWWW', 'wwwww', 'WWWWW'],
  laptop:  ['.SSSSS.', '.SccCS.', '.SSSSS.', 'sssssss'],
  laptopG: ['.SSSSS.', '.SkgkS.', '.SgkkS.', '.SSSSS.', 'sssssss'],
  cup:     ['wwww.', 'wwwwk', 'wwww.', '.ww..'],
  plate:   ['YYYYYYY', 'YNNNNNY', 'YYYYYYY'],
  cam:     ['SSSS.', 'SScSS', 'SSSS.', '.s.s.', 's...s'],
  flask:   ['.WW.', '.WW.', 'WggW', 'gggg'],
  flaskR:  ['.WW.', '.WW.', 'WllW', 'llll'],
  skull:   ['.www.', 'wwwww', 'wkwkw', '.www.', '.w.w.'],
  scroll:  ['tttttN', 'NtttttR'],
  cube:    ['rgy', 'bwr', 'ygb'],
  micro:   ['.S..', '.SS.', '..S.', '.SSS', 'SSSSS'],
  profbk:  ['.wwww', 'nnnnn', 'GGGGG'],
  tubes:   ['w.w.w', 'r.g.c', 'r.g.c', 'nnnnn'],
  rocket:  ['.w.', 'www', 'wbw', 'www', 'r.r'],
  robot:   ['..r..', '.SSS.', '.cSc.', 'SSSSS', '.S.S.'],
  harvard: ['sRRRRR', 'sRwRR.', 'sRRR..', 'sR....', 's.....'],
  encyc:   ['RRRRR', 'NNNNN', 'BBBBB', 'NNNNN', 'GGGGG'],
  medal:   ['b...b', '.b.b.', '.YYY.', 'YYNYY', '.YYY.'],
  crown:   ['Y.Y.Y', 'YYYYY', 'WcccW', '.WWW.'],
  tri:     ['y....', 'yy...', 'y.y..', 'y..y.', 'yyyyy'],
  sundial: ['ooooo', 'oYkYo', '.ooo.', '..n..', '.n.n.'],
  hunmin:  ['BBBBBB', 'BttttB', 'BtNtNB', 'BBBBBB'],
  painting:['YYYYY', 'YGmGY', 'YGNGY', 'YGGGY', 'YYYYY', '.n.n.', 'n...n'],
  mortar:  ['.gGg.', 'WWWWW', '.WWW.'],
  apple:   ['..G.', '.rr.', 'rrwr', 'rrrr', '.rr.'],
  key:     ['YY.', 'YYYYY', '...Y.'],
  slate:   ['nnnnnn', 'nGwGGn', 'nGGwGn', 'nnnnnn'],
  crane:   ['nnnnnn', 'n...s.', 'n...s.', 'n..SSS', 'nn....'],
  bell:    ['wwwwww', 'wwbbww', 'wbwwbw', 'bwwwwb', 'wwwwww'],
  magnet:  ['WW.WW', 'rr.rr', 'rr.rr', '.rrr.'],
  bird:    ['..nn.', '.nnky', 'nnnn.', '.n...'],
  globe:   ['.bbb.', 'bcbcb', 'bbbbb', 'bcbcb', '.bbb.'],
  bulb:    ['.yyy.', 'yywyy', 'yyyyy', '.yyy.', '..s..', '.sss.'],
  coil:    ['.WWW.', '..s..', '..s..', '.sss.', 'SSSSS'],
  einst:   ['nnnnnnn', 'nGwwGwn', 'nGGGGGn', 'nGwGwwn', 'nnnnnnn'],
  rack:    ['SSSS', 'SkkS', 'SkkS', 'SkkS', 'SSSS'],
  env:     ['ttttt', 'tNtNt', 'ttrtt', 'ttttt'],
  kite:    ['..r..', '.rwr.', 'rwrwr', '.rwr.', '..r..'],
  ufo:     ['..cc..', '.SSSS.', 'SyySyS', '.SSSS.'],
  holo:    ['CCCCC', 'CcccC', 'CcCcC', 'CCCCC'],
  mboard:  ['kkkkk', '..k..'],
};
function propCanvas(name){
  return PX.sprite('prop:' + name, () => {
    const m = PROP[name], h = m.length, w = Math.max(...m.map(r => r.length));
    const g = new Grid(w + 2, h + 2);
    m.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') g.px(x + 1, y + 1, DP[ch]); }));
    g.outline(); return g.canvas();
  });
}
// 소품을 (x = 왼쪽, y = 바닥줄)에 놓는다
function drawProp(ctx, name, x, y, a = 1){
  const c = propCanvas(name);
  if (a < 1) ctx.globalAlpha = a;
  ctx.drawImage(c, Math.round(x) - 1, Math.round(y) - c.height + 2);
  ctx.globalAlpha = 1;
}
const P1 = (ctx, x, y, c) => R(ctx, x, y, 1, 1, c);
function sparkleC(ctx, x, y, c, big){
  P1(ctx, x, y, c); P1(ctx, x - 1, y, c); P1(ctx, x + 1, y, c); P1(ctx, x, y - 1, c); P1(ctx, x, y + 1, c);
  if (big){ P1(ctx, x - 2, y, c); P1(ctx, x + 2, y, c); P1(ctx, x, y - 2, c); P1(ctx, x, y + 2, c); }
}
// 작은 글자 (3×5)
const MINI_FONT = { A:['010','101','111','101','101'], I:['111','010','010','010','111'] };
function miniText(ctx, str, x, y, c){
  [...str].forEach((ch, i) => { const f = MINI_FONT[ch]; if (!f) return; f.forEach((row, ry) => [...row].forEach((b, rx) => { if (b === '1') P1(ctx, x + i*4 + rx, y + ry, c); })); });
}

// ===== 조력자 디테일 =====
// desk: 책상 오른쪽 위 소품 / chair: 의자 위 / head: 머리 위·뒤 / fx: 움직이는 효과
const HELPER_DETAIL = {
  '반에서 잠자는 애': { under:'pillow' },
  '절친': { desk:'chips' },
  '소꿉친구': { desk:'pcase' },
  '공부 잘하는 척하는 애': { desk:'fakebook' },
  '찍기의 신': { desk:'dice' },
  '부반장': { desk:'gnote' },
  '반장': { desk:'clip' },
  '반 1등': { desk:'workbk' },
  '전교권': { desk:'books4' },
  '전교 2등': { desk:'trophy2', fx:'shine' },
  '전교 1등': { desk:'trophy1', fx:'shine' },
  '만년 재수생': { desk:'cans' },
  '명문대생': { chair:'jacket' },
  '고시생': { desk:'lawbk' },
  '서울대생': { desk:'snu' },
  '강남 학원 조교': { desk:'prints' },
  '강남 학원 선생님': { desk:'laptop' },
  '대치동 과외 선생님': { desk:'cup', fx:'steam' },
  '강남 학원 원장님': { desk:'plate', fx:'money' },
  '일타 강사': { desk:'cam', fx:'rec' },
  '과학고 1등': { desk:'flask', fx:'bubble' },
  '의대생': { desk:'skull' },
  '석사': { desk:'laptopG', fx:'steamL' },
  '박사': { desk:'scroll', head:'mortar' },
  '천재 소년': { desk:'cube', fx:'think' },
  '연구원': { desk:'micro' },
  '대학교수': { desk:'profbk' },
  '수석 연구원': { desk:'tubes', fx:'bubble' },
  'NASA 연구원': { desk:'rocket', fx:'rocket' },
  'MIT 교수': { desk:'robot', fx:'robot' },
  '하버드 교수': { desk:'harvard' },
  '살아있는 백과사전': { desk:'encyc' },
  '노벨상 수상자': { desk:'medal', fx:'shine' },
  '아르키메데스': { desk:'crown', fx:'splash' },
  '피타고라스': { desk:'tri' },
  '장영실': { desk:'sundial' },
  '세종대왕': { desk:'hunmin', fx:'royal' },
  '레오나르도 다빈치': { desk:'painting' },
  '허준': { desk:'mortar', fx:'herb' },
  '아이작 뉴턴': { desk:'apple', fx:'apple' },
  '벤저민 프랭클린': { desk:'key', fx:'kite' },
  '레온하르트 오일러': { desk:'slate' },
  '정약용': { desk:'crane' },
  '가우스': { desk:'bell' },
  '마이클 패러데이': { desk:'magnet', fx:'spark' },
  '찰스 다윈': { desk:'bird', fx:'bird' },
  '리만': { desk:'globe' },
  '토머스 에디슨': { desk:'bulb', fx:'glow' },
  '테슬라': { desk:'coil', fx:'tesla' },
  '마리 퀴리': { desk:'flaskR', fx:'radium' },
  '아인슈타인': { desk:'einst', fx:'think' },
  '인공지능': { head:'ai' },
  '슈퍼컴퓨터': { desk:'rack', fx:'leds' },
  '양자컴퓨터': { fx:'qubit' },
  '외계인': { fx:'ufo' },
  '미래에서 온 수험생': { fx:'holo' },
  '시험 출제자': { desk:'env', fx:'dark' },
  '신': { fx:'god' },
};

const HelperFX = {
  // 책상 오른쪽 빈 곳 (머리 옆)
  spot(d, st){ return { x: Math.max(d.x0 + d.w - 9, st ? st.sx + st.w - 5 : d.x0 + d.w - 9), y: d.top + 2 }; },
  // 학생보다 먼저 (등 뒤에 깔리는 것). A = Room.anchors
  behind(ctx, t, seat, A){
    const H = HELPERS[seat]; if (!H) return; const D = HELPER_DETAIL[H.n] || {};
    const x = A.cx, sz = A.size;
    if (D.fx === 'god'){   // 등 뒤 빛줄기와 날개
      const cx = x, cy = A.ey;
      ctx.globalAlpha = 0.28 + 0.1 * Math.sin(t * 2);
      for (let i = 0; i < 12; i++){
        const a = t * 0.4 + i * Math.PI / 6, L = 18 + sz * 3;
        for (let k = 7; k < L; k += 2) P1(ctx, cx + Math.cos(a) * k, cy + Math.sin(a) * k * 0.8, '#fff1a8');
      }
      ctx.globalAlpha = 1;
      const flap = Math.round(Math.sin(t * 3));
      const wy = A.by + 2;
      for (let side = -1; side <= 1; side += 2){
        for (let i = 0; i < 5 + sz; i++){
          const wx = cx + side * (A.bw / 2 + 1 + i) - (side > 0 ? 1 : 0), len = 8 + sz - i;
          R(ctx, wx, wy - i - (i > 1 ? flap : 0), 1, len, i % 2 ? '#fbf7ea' : '#ffffff');
          P1(ctx, wx, wy - i - (i > 1 ? flap : 0) + len, '#d8cfa8');
        }
      }
    }
    if (D.fx === 'dark'){   // 검은 기운
      for (let i = 0; i < 6; i++){
        const k = ((t * 0.6) + i / 6) % 1, px = x - 9 + (i * 5) % 18, py = A.dTop - k * 22;
        ctx.globalAlpha = (1 - k) * 0.6; R(ctx, px, py, 2, 2, i % 2 ? '#3a1d4a' : '#16161d');
      }
      ctx.globalAlpha = 1;
    }
    if (D.fx === 'royal'){ ctx.globalAlpha = 0.18 + 0.08 * Math.sin(t * 2); R(ctx, x - 10 - sz, A.ht - 4, 20 + sz * 2, A.dTop - A.ht + 4, '#ffd75e'); ctx.globalAlpha = 1; }
  },
  // 의자 등받이 위 (학생 뒤)
  chair(ctx, t, seat, A){
    const H = HELPERS[seat]; if (!H) return; const D = HELPER_DETAIL[H.n] || {};
    if (D.chair === 'jacket'){   // 의자에 건 과잠: 어깨 양옆으로 남색 과잠과 흰 소매가 보인다
      const cw = A.bw + 6, x0 = A.cx - cw / 2, y0 = A.by;
      R(ctx, x0 - 1, y0 - 1, cw + 2, 5, OUT); R(ctx, x0, y0, cw, 3, '#1f3a6b'); R(ctx, x0, y0, cw, 1, '#3a5a9a');
      for (const sx of [x0, x0 + cw - 2]){ R(ctx, sx - 1, y0 + 2, 4, A.dTop - y0 - 1, OUT); R(ctx, sx, y0 + 3, 2, A.dTop - y0 - 3, '#1f3a6b'); R(ctx, sx, A.dTop - 2, 2, 1, '#f4f1e6'); }
      R(ctx, x0 + 1, y0 + 1, 2, 1, '#f2c14b');
    }
  },
  // 책상 위 소품 (책상을 그린 뒤, 팔보다 먼저)
  desk(ctx, t, seat, A){
    const H = HELPERS[seat]; if (!H) return; const D = HELPER_DETAIL[H.n] || {};
    if (D.under) drawProp(ctx, D.under, A.cx - 3, A.dTop + 2);
    if (D.desk){ const pw = propCanvas(D.desk).width - 2; drawProp(ctx, D.desk, A.dR - pw, A.dTop + 2); }
  },
  // 학생·의자를 다 그린 뒤 (앞에 보이는 것)
  after(ctx, t, seat, st, A){
    const H = HELPERS[seat]; if (!H || !st) return; const D = HELPER_DETAIL[H.n] || {};
    const sz = A.size, dTop = A.dTop, dRight = A.dR + 1;
    const pw = D.desk ? propCanvas(D.desk).width - 2 : 0, px = dRight - pw - 1;   // 소품 왼쪽
    const hx = A.cx, hy = A.ht;                                                 // 머리 위 가운데
    const S = { hw: A.hw };
    // 머리
    if (D.head === 'ai'){
      const ax = hx - 4, ay = A.by + 1;   // 가슴 판에 AI
      const on = 0.75 + 0.25 * Math.sin(t * 4);
      ctx.globalAlpha = on; miniText(ctx, 'AI', ax, ay, '#5ff4ff'); ctx.globalAlpha = 1;
      if (Math.floor(t * 2) % 2) P1(ctx, hx - 1, hy - 4, '#ff6b6b');
    }
    if (D.head === 'mortar'){
      const w = S.hw + 4; R(ctx, hx - w / 2 - 1, hy - 4, w + 2, 3, OUT); R(ctx, hx - w / 2, hy - 3, w, 1, '#1d1d22'); R(ctx, hx - 4, hy - 2, 8, 2, OUT); R(ctx, hx - 3, hy - 2, 6, 2, '#1d1d22');
      const sw = Math.round(Math.sin(t * 2)); P1(ctx, hx + w / 2 - 1, hy - 2, '#f2c14b'); P1(ctx, hx + w / 2 - 1 + sw, hy - 1, '#f2c14b'); P1(ctx, hx + w / 2 - 1 + sw, hy, '#f2c14b');
    }
    // 움직이는 효과
    const f = D.fx;
    if (f === 'shine' && (t % 2.4) < 0.5) sparkleC(ctx, px + pw - 1, dTop - 3, '#ffffff');
    if (f === 'steam' || f === 'steamL'){
      const bx = f === 'steam' ? px + 1 : px + pw - 2;
      for (let i = 0; i < 3; i++){ const k = (t * 0.7 + i / 3) % 1; ctx.globalAlpha = 1 - k; P1(ctx, bx + Math.round(Math.sin(k * 6 + i) * 1), dTop - 3 - Math.round(k * 7), '#ffffff'); }
      ctx.globalAlpha = 1;
    }
    if (f === 'money'){ const k = (t * 0.5) % 1; ctx.globalAlpha = 1 - k; R(ctx, px + 2, dTop - 4 - k * 8, 3, 2, '#5fbf6a'); P1(ctx, px + 3, dTop - 4 - k * 8, '#f2c14b'); ctx.globalAlpha = 1; }
    if (f === 'rec' && Math.floor(t * 2) % 2) P1(ctx, px + pw - 1, dTop - 4, '#ff3b3b');
    if (f === 'bubble'){ for (let i = 0; i < 2; i++){ const k = (t * 0.8 + i * 0.5) % 1; ctx.globalAlpha = 1 - k; P1(ctx, px + 1 + i, dTop - 5 - Math.round(k * 6), '#a8f0a0'); } ctx.globalAlpha = 1; }
    if (f === 'think' && (t % 4) < 1.6){ const bx = hx + S.hw / 2 + 1, by = hy - 4; R(ctx, bx, by + 3, 1, 1, '#ffffff'); R(ctx, bx + 1, by - 1, 5, 4, OUT); R(ctx, bx + 2, by, 3, 2, '#ffffff'); P1(ctx, bx + 3, by, '#f2c14b'); }
    if (f === 'rocket'){ const k = (t % 3) / 3; if (k > 0.7){ const up = (k - 0.7) / 0.3; ctx.globalAlpha = 1 - up; drawProp(ctx, 'rocket', px, dTop + 2 - up * 14); P1(ctx, px + 1, dTop + 3 - up * 14, '#f2884b'); ctx.globalAlpha = 1; } }
    if (f === 'robot' && Math.floor(t * 2) % 2) P1(ctx, px + 2, dTop - 5, '#ffffff');
    if (f === 'splash'){ const k = (t % 2) / 2; if (k < 0.4){ P1(ctx, px - 1, dTop - 1 - Math.round(k * 6), '#5ff4ff'); P1(ctx, px + pw, dTop - 1 - Math.round(k * 6), '#5ff4ff'); } }
    if (f === 'herb'){ const k = (t * 0.6) % 1; ctx.globalAlpha = 1 - k; P1(ctx, px + 2 + Math.round(Math.sin(k * 5)), dTop - 3 - Math.round(k * 6), '#5fbf6a'); ctx.globalAlpha = 1; }
    if (f === 'apple'){   // 사과가 머리 위로 떨어진다
      const k = (t % 5) / 5;
      if (k < 0.25){ const fy = hy - 20 + (k / 0.25) * 18; drawProp(ctx, 'apple', hx - 2, fy); }
      else if (k < 0.32){ sparkleC(ctx, hx + 3, hy - 3, '#f2c14b'); }
    }
    if (f === 'kite'){
      const kx = px + pw + 2 + Math.round(Math.sin(t) * 2), ky = dTop - 18 + Math.round(Math.cos(t * 1.3) * 2);
      for (let i = 1; i < 8; i++) P1(ctx, Math.round(px + 2 + (kx - px - 2) * i / 8), Math.round(dTop - 1 + (ky + 4 - dTop + 1) * i / 8), '#f4f1e6');
      drawProp(ctx, 'kite', kx - 2, ky + 4);
      if ((t % 3) < 0.15){ P1(ctx, kx, ky - 2, '#fff6a0'); P1(ctx, kx + 1, ky - 3, '#fff6a0'); }
    }
    if (f === 'spark' && Math.floor(t * 6) % 3 === 0){ P1(ctx, px + 2, dTop - 4, '#5ff4ff'); P1(ctx, px + 1, dTop - 5, '#ffffff'); }
    if (f === 'bird' && Math.floor(t * 1.5) % 4 === 0){ R(ctx, px, dTop - 2, 2, 1, '#a9703f'); }
    if (f === 'glow'){ ctx.globalAlpha = 0.25 + 0.15 * Math.sin(t * 5); R(ctx, px - 1, dTop - 7, pw + 2, 6, '#fff6a0'); ctx.globalAlpha = 1; }
    if (f === 'tesla' && Math.floor(t * 8) % 2){ const sx = px + 2; P1(ctx, sx - 1, dTop - 6, '#5ff4ff'); P1(ctx, sx - 2, dTop - 7, '#bff8ff'); P1(ctx, sx + 3, dTop - 7, '#5ff4ff'); P1(ctx, sx + 4, dTop - 8, '#bff8ff'); }
    if (f === 'radium'){ ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t * 3); R(ctx, px - 1, dTop - 5, pw + 2, 6, '#7dff7a'); ctx.globalAlpha = 1; }
    if (f === 'leds'){ for (let i = 0; i < 3; i++){ P1(ctx, px + 1, dTop - 3 + i, hash(Math.floor(t * 4), i) < 0.5 ? '#5fbf6a' : '#1d3a22'); P1(ctx, px + 2, dTop - 3 + i, hash(Math.floor(t * 3) + 7, i) < 0.5 ? '#ff6b6b' : '#3a1d1d'); } }
    if (f === 'qubit'){ for (let i = 0; i < 3; i++){ const a = t * 2 + i * 2.1, rx = S.hw / 2 + 3; P1(ctx, hx + Math.cos(a) * rx, A.ey + Math.sin(a) * 3, i === 1 ? '#b98cff' : '#5ff4ff'); } }
    if (f === 'ufo'){
      const ux = dRight - 7 + Math.round(Math.sin(t * 1.4) * 2), uy = dTop - 6 + Math.round(Math.sin(t * 2.6));
      ctx.globalAlpha = 0.25; R(ctx, ux + 1, uy, 4, dTop + 1 - uy, '#a8f0a0'); ctx.globalAlpha = 1;
      drawProp(ctx, 'ufo', ux - 1, uy);
    }
    if (f === 'holo'){ ctx.globalAlpha = 0.55 + 0.2 * Math.sin(t * 7); drawProp(ctx, 'holo', dRight - 7, dTop - 2 + Math.round(Math.sin(t * 2))); ctx.globalAlpha = 1; }
    if (f === 'god'){   // 금빛 후광 + 반짝이
      const hw = S.hw + 2, gy = hy - 4 + Math.round(Math.sin(t * 2));
      R(ctx, hx - hw / 2 - 1, gy - 1, hw + 2, 3, '#b8860b'); R(ctx, hx - hw / 2, gy, hw, 1, '#ffe066'); R(ctx, hx - hw / 2 + 1, gy - 1, hw - 2, 1, '#fff6c8');
      for (let i = 0; i < 4; i++){ const k = (t * 0.5 + i / 4) % 1, ax = hx - 10 + ((i * 7) % 20); if (k < 0.5) sparkleC(ctx, ax, hy - 2 - k * 10, i % 2 ? '#ffe066' : '#ffffff'); }
    }
  },
};

// ===== 보조도구가 감독관을 방해하는 효과 =====
// 그 감독관의 보조도구를 샀을 때(v.aux) 그 단계에서만 보인다. back = 감독관 바로 뒤에, front = 교실 맨 앞에
const SUPC = { x: SUP_X, head: 46, feet: SUP_FEET };
function bubble(ctx, x, y, w, h, fill = '#ffffff'){ R(ctx, x - 1, y - 1, w + 2, h + 2, OUT); R(ctx, x, y, w, h, fill); R(ctx, x + 1, y + h + 1, 2, 1, OUT); P1(ctx, x + 1, y + h, fill); }
function sweat(ctx, t, x, y){ const k = (t % 1.2) / 1.2; ctx.globalAlpha = 1 - k * 0.5; P1(ctx, x, y + Math.round(k * 4), '#7fc0ff'); P1(ctx, x, y + 1 + Math.round(k * 4), '#bfe0ff'); ctx.globalAlpha = 1; }
function heatWave(ctx, t, x0, x1, y0, y1, a){
  for (let y = y0; y < y1; y += 2){ const off = Math.round(Math.sin(t * 6 + y * 0.6) * 2); ctx.globalAlpha = a; R(ctx, x0 + off, y, x1 - x0, 1, '#ffb070'); }
  ctx.globalAlpha = 1;
}
function staticNoise(ctx, t, x, y, w, h, a = 0.6){
  const f = Math.floor(t * 12);
  for (let i = 0; i < w * h / 6; i++){ const px = x + Math.floor(hash(f, i) * w), py = y + Math.floor(hash(i, f) * h); ctx.globalAlpha = a; P1(ctx, px, py, hash(f + i, 3) < 0.5 ? '#ffffff' : '#5b6068'); }
  ctx.globalAlpha = 1;
}
function smallPerson(ctx, sp, x, feet, fr = 0){ const p = personCanvas(sp, fr); ctx.drawImage(p, Math.round(x - p.width / 2), Math.round(feet - p.height)); }

// ===== 문 앞 인물 (베타버전 28) =====
// 오른쪽 문 앞 자리. 인물은 사람 그림(personGrid) 위에 덧칠(paint)과 외곽선 있는 소품(items)을 얹어 만든다
const DOOR = { x: 160, feet: 89 };
function figure(key, sp, fr, W, ox, paint, items){
  return PX.sprite('fig:' + key + ':' + fr, () => {
    const P = personGrid(sp, fr), g = new Grid(W, 40);
    for (let y = 0; y < 40; y++) for (let x = 0; x < 22; x++){ const c = P.get(x, y); if (c) g.px(x + ox, y, c); }
    if (paint) paint(g, ox);
    if (items){ const I = new Grid(W, 40); items(I, ox); I.outline(); for (let y = 0; y < 40; y++) for (let x = 0; x < W; x++){ const c = I.get(x, y); if (c) g.px(x, y, c); } }
    return g.canvas();
  });
}
// 문이 열린 정도 (0~1): 문 안쪽이 어둡게 보인다
function doorGap(ctx, k){
  const n = Math.round(Math.max(0, Math.min(1, k)) * 11); if (!n) return;
  for (let i = 13; i > 13 - n; i--){ const t0 = 24 + Math.round(i * 0.4), t1 = 92 - Math.round(i * 0.6); R(ctx, SW - 1 - i, t0, 1, t1 - t0, '#15121c'); }
  const i = 13 - n + 1, t0 = 24 + Math.round(i * 0.4), t1 = 92 - Math.round(i * 0.6); R(ctx, SW - 1 - i, t0, 1, t1 - t0, '#3a2a22');
}
// 큰 별 (5칸)
function bigStar(ctx, cx, cy, c){ R(ctx, cx, cy - 2, 1, 5, c); R(ctx, cx - 2, cy - 1, 5, 2, c); P1(ctx, cx - 1, cy + 2, c); P1(ctx, cx + 1, cy + 2, c); }
const figThief = () => figure('thief', { b:'a', h:'short', hc:'#2b2118', e:'normal', m:'smirk', top:'tshirt', tc:'#f4f4f0', pc:'#2b2b33' }, 0, 30, 6,
  (g, o) => { for (let y = 17; y <= 24; y += 2) for (let x = 6; x <= 15; x++) if (g.get(x + o, y) === '#f4f4f0') g.px(x + o, y, '#2b2b33');
    g.rect(o + 7, 8, 8, 3, '#1d1d22'); g.px(o + 8, 9, '#ffffff').px(o + 9, 9, EYE).px(o + 12, 9, EYE).px(o + 13, 9, '#ffffff'); },
  (g, o) => { g.rect(o + 7, 1, 8, 4, '#1d1d22'); g.hl(o + 7, o + 14, 4, '#3a3a44'); g.px(o + 10, 0, '#3a3a44');
    g.oval(o - 1, 18, 5, 6.5, '#e8dcc0'); g.px(o - 3, 16, '#c9b48a').px(o - 2, 21, '#c9b48a').px(o + 1, 19, '#c9b48a'); g.rect(o - 2, 17, 3, 3, '#5fbf6a'); g.px(o - 1, 18, '#2f7d4c');
    g.line(o + 2, 12, o + 5, 15, '#c9b48a'); g.rect(o + 3, 11, 3, 2, '#e8dcc0'); g.rect(o + 4, 14, 2, 2, SKIN); });
const figThug = fr => figure('thug', { b:'a', h:'slick', hc:'#1d1d22', e:'shades', m:'smirk', top:'shirt', tc:'#d6453d', pc:'#2b2b33' }, fr, 22, 0,
  (g) => { [[7, 18], [13, 17], [9, 21], [14, 22], [7, 23], [11, 19]].forEach(([x, y]) => { if (g.get(x, y)) g.px(x, y, '#f6d050').px(x + 1, y, '#ffffff'); });
    g.px(10, 15, SKIN).px(11, 15, SKIN).px(10, 16, SKIN).px(11, 16, SKIN); g.px(9, 16, '#f2c14b').px(10, 17, '#f2c14b').px(11, 17, '#f2c14b').px(12, 16, '#f2c14b');
    g.line(12, 12, 15, 11, '#e0c080'); g.px(16, 11, '#e0c080'); });
const figTerror = () => figure('terror', { b:'a', h:'none', hat:'swat', e:'none', m:'none', top:'tactical', tc:'#2a2d33', pc:'#2a2d33' }, 0, 22, 0,
  (g) => { g.rect(7, 5, 8, 9, '#1b1d22'); g.hl(8, 13, 9, SKIN); g.px(9, 9, EYE).px(12, 9, EYE); g.hl(9, 12, 12, '#3a3f48'); });
const figOfficer = (rank, fr) => figure('off' + rank, { b:'a', h:'short', hc:'#2b2118', e:'normal', brow:1, m:'open', top:'camo', tc:'#5f6b3a', pc:'#5f6b3a' }, fr, 22, 0,
  null,
  (g) => { g.rect(6, 1, 10, 4, '#56643a'); g.hl(6, 15, 1, '#6f7d48'); g.hl(5, 16, 5, '#3e4a28'); g.px(8, 2, '#3e4a28').px(13, 3, '#3e4a28').px(11, 1, '#3e4a28');
    const xs = rank === 1 ? [11] : [8, 11, 14];
    xs.forEach(x => { g.px(x, 2, '#ffe066').px(x - 1, 3, '#ffe066').px(x, 3, '#fff6c0').px(x + 1, 3, '#ffe066').px(x, 4, '#ffe066'); }); });
const figGeneral = fr => figure('gen', { b:'a', h:'short', hc:'#c8ccd4', e:'normal', brow:1, m:'frown', mus:'#c8ccd4', top:'suit', tc:'#3f4a2a', tie:'#2b2f1e', pc:'#3f4a2a', medal:1 }, fr, 22, 0,
  (g) => { [[4, 15], [17, 15]].forEach(([x, y]) => { g.rect(x, y, 2, 2, '#1d1d22'); g.px(x, y, '#ffffff').px(x + 1, y + 1, '#ffffff'); });
    g.px(7, 18, '#c0392b').px(8, 18, '#2f5aa8').px(7, 19, '#f2c14b').px(8, 19, '#5fbf6a'); },
  (g) => { g.rect(5, 1, 12, 4, '#3f4a2a'); g.hl(5, 16, 1, '#56643a'); g.hl(4, 17, 5, '#1d1d22'); g.hl(5, 16, 4, '#f2c14b');
    [7, 10, 13, 16].forEach((x, i) => { g.px(x - 1, 2, '#ffffff').px(x, 2, '#ffffff'); g.px(x - 1, 3, '#d8dde3').px(x, 3, '#d8dde3'); }); });
const figSpy = fr => figure('spy', { b:'a', h:'short', hc:'#1d1d22', e: fr ? 'side' : 'narrow', m:'flat', top:'tshirt', tc:'#6e6a3e', pc:'#5e5a32' }, 0 + fr * 10, 26, 2,
  (g, o) => { g.px(o + 7, 15, '#c0392b').px(o + 8, 15, '#c0392b').px(o + 13, 15, '#c0392b').px(o + 14, 15, '#c0392b'); [17, 19, 21].forEach(y => g.px(o + 10, y, '#e0b23a')); g.hl(o + 6, o + 15, 23, '#4a3a22'); g.px(o + 10, 23, '#e0b23a'); },
  (g, o) => { g.rect(o + 5, 1, 12, 3, '#5e5a32'); g.hl(o + 4, o + 17, 0, '#6e6a3e'); g.hl(o + 5, o + 16, 4, '#c0392b'); g.hl(o + 6, o + 15, 5, '#2b2a1a'); g.rect(o + 10, 1, 2, 2, '#e04a3f');
    g.line(o + 3, 26, o + 17, 16, '#3a2a1a'); g.line(o + 4, 26, o + 18, 16, '#5a4630'); g.rect(o + 9, 21, 2, 3, '#2b2b33'); });
const figMafia = n => figure('mafia' + n, { b:'a', h:'slick', hc:'#1d1d22', e:'narrow', m:'flat', top:'suit', tc: n ? '#3a2f2a' : '#2b2b33', tie:'#7a1a1a', pc: n ? '#3a2f2a' : '#2b2b33', stubble: n ? 1 : 0 }, 0, 26, 2,
  (g, o) => { for (let y = 16; y <= 25; y++) for (const x of [7, 9, 13]) if (y % 2 && g.get(x + o, y)) g.px(x + o, y, n ? '#5a4a40' : '#4a4a55');
    if (n){ g.hl(o + 13, o + 15, 12, '#6b4423'); g.px(o + 16, 12, '#ff6b3b'); } },
  (g, o) => { g.rect(o + 7, 1, 8, 4, '#2a2a30'); g.hl(o + 7, o + 14, 3, '#7a1a1a'); g.hl(o + 4, o + 17, 5, '#2a2a30'); g.hl(o + 9, o + 12, 1, '#3a3a44');
    g.rect(o + 1, 20, 4, 2, '#6b4423'); g.rect(o + 5, 19, 10, 3, '#2b2b33'); g.disc(o + 9, 23, 2, '#3a3a44'); g.rect(o + 15, 19, 7, 1, '#1d1d22'); g.px(o + 19, 20, '#1d1d22');
    g.rect(o + 5, 18, 2, 2, SKIN); g.rect(o + 13, 20, 2, 2, SKIN); });
// 가위 (공중에 떠서 전선을 자른다)
function drawScissors(ctx, x, y, open){
  const g = PX.sprite('scis' + open, () => { const s = new Grid(11, 13), B = '#c8ccd4', H = '#e04a3f';
    if (open){ s.line(5, 6, 1, 0, B); s.line(5, 6, 9, 0, B); s.line(4, 6, 1, 1, '#eef1f5'); } else { s.vl(5, 0, 6, B); s.vl(4, 1, 6, '#eef1f5'); }
    s.px(5, 7, '#5b6068'); s.ring(3, 10, 1.8, H); s.ring(7, 10, 1.8, H); s.outline(); return s.canvas(); });
  ctx.drawImage(g, Math.round(x - 5), Math.round(y - 6));
}
// 로봇 전선 (베타버전 28): 로봇 몸 오른쪽 → 바닥의 멀티탭. i = 0~4
function robotCable(i){ return { i, x0: SUP_X + 12, y0: SUP_FEET - 28 + i * 3, x1: 107 + i * 4, y1: SUP_FEET - 2 }; }
function cableAt(C, k){ const cx = (C.x0 + C.x1) / 2 - 2, cy = C.y0 + 4 + C.i * 4; const a = (1 - k) * (1 - k), b = 2 * k * (1 - k), c = k * k; return [Math.round(a * C.x0 + b * cx + c * C.x1), Math.round(a * C.y0 + b * cy + c * C.y1)]; }
// 가위로 자른 전선 수 (0~5). 보조도구를 낀 뒤부터 0.9초마다 한 줄씩 자르고, 다 자르면 그대로
function robotCut(t){
  const last = robotCut.last; robotCut.last = t;
  if (robotCut.t0 == null || last == null || t < last || t - last > 1) robotCut.t0 = t;
  return Math.min(5, Math.floor((t - robotCut.t0) / 0.9));
}

const AUX_FX = {
  // 22 교감: 교장 스캔들 찌라시가 휘날리고, 한 장이 얼굴을 가린다
  '교장 스캔들 찌라시': {
    front(ctx, t){
      for (let i = 0; i < 7; i++){
        const k = (t * 0.18 + i / 7) % 1, fx = 20 + ((i * 37) % 140) + Math.sin(t * 2 + i) * 6, fy = -6 + k * 100;
        R(ctx, fx - 1, fy - 1, 7, 6, OUT); R(ctx, fx, fy, 5, 4, '#fbf8f0'); R(ctx, fx + 1, fy + 1, 3, 1, '#e04a3f'); P1(ctx, fx + 1, fy + 2, '#5b6068');
      }
      const k = (t % 5) / 5;
      if (k < 0.6){ const fx = SUPC.x - 5, fy = SUPC.head + 1; R(ctx, fx - 1, fy - 1, 12, 9, OUT); R(ctx, fx, fy, 10, 7, '#fbf8f0'); R(ctx, fx + 1, fy + 1, 8, 2, '#e04a3f'); R(ctx, fx + 1, fy + 4, 6, 1, '#5b6068'); }
      sweat(ctx, t, SUPC.x + 8, SUPC.head);
    },
  },
  // 23 교장: 정년퇴직 축하 — 현수막, 꽃다발, 꽃가루. 교장은 감동해서 운다
  '정년퇴직': {
    back(ctx, t){
      R(ctx, 30, 4, 120, 9, OUT); R(ctx, 31, 5, 118, 7, '#e04a3f'); R(ctx, 31, 5, 118, 1, '#ff8a80');
      for (let i = 0; i < 9; i++) R(ctx, 38 + i * 12, 7, 6, 3, '#fff1c8');
      R(ctx, 28, 4, 2, 12, '#a9703f'); R(ctx, 150, 4, 2, 12, '#a9703f');
    },
    front(ctx, t){
      const bx = SUPC.x + 6, by = SUPC.head + 18;
      R(ctx, bx - 1, by - 5, 7, 6, OUT); [['#f3a3c0', 0, -4], ['#f6d050', 3, -4], ['#e04a3f', 1, -2], ['#f3a3c0', 4, -2]].forEach(([c, dx, dy]) => R(ctx, bx + dx, by + dy, 2, 2, c)); R(ctx, bx + 2, by, 1, 4, '#2f7d4c');
      for (let i = 0; i < 14; i++){ const k = (t * 0.25 + i / 14) % 1; P1(ctx, 30 + (i * 53) % 120 + Math.sin(t + i) * 3, 12 + k * 70, ['#f3a3c0', '#f6d050', '#5ff4ff', '#a8f0a0'][i % 4]); }
      const tk = (t % 1.4) / 1.4; P1(ctx, SUPC.x - 3, SUPC.head + 6 + Math.round(tk * 4), '#7fc0ff'); P1(ctx, SUPC.x + 2, SUPC.head + 6 + Math.round(((tk + 0.5) % 1) * 4), '#7fc0ff');
    },
  },
  // 24 장학사: 감사팀 두 명이 옆에서 장부를 뒤진다
  '감사팀': {
    front(ctx, t){
      const A = { b:'a', h:'short', hc:'#2b2118', e:'glasses', m:'flat', top:'suit', tc:'#3a3a44', tie:'#1d1e24', pc:'#3a3a44', items:['clipboard'] };
      smallPerson(ctx, A, SUPC.x - 26, SUPC.feet + 2, (t % 3) < 0.12 ? 1 : 0);
      smallPerson(ctx, Object.assign({}, A, { h:'bun', skirt:1 }), SUPC.x + 26, SUPC.feet + 2, 0);
      if ((t % 2) < 1.2){ bubble(ctx, SUPC.x + 20, SUPC.head - 14, 7, 7); R(ctx, SUPC.x + 22, SUPC.head - 13, 3, 1, OUT); P1(ctx, SUPC.x + 24, SUPC.head - 12, OUT); P1(ctx, SUPC.x + 23, SUPC.head - 11, OUT); P1(ctx, SUPC.x + 23, SUPC.head - 9, OUT); }
      sweat(ctx, t, SUPC.x + 7, SUPC.head);
    },
  },
  // 25 교육감: 대치동 맘카페 알림이 쉴 새 없이 뜬다
  '대치동 맘카페': {
    front(ctx, t){
      for (let i = 0; i < 4; i++){
        const k = (t * 0.5 + i / 4) % 1; if (k > 0.8) continue;
        const bx = SUPC.x - 30 + i * 16, by = SUPC.head - 6 - k * 10;
        ctx.globalAlpha = Math.min(1, (0.8 - k) * 4);
        bubble(ctx, bx, by, 11, 6, '#fde7ef'); R(ctx, bx + 1, by + 1, 3, 4, '#f3a3c0'); R(ctx, bx + 5, by + 1, 5, 1, '#9b6ad8'); R(ctx, bx + 5, by + 3, 4, 1, '#c8ccd4');
        R(ctx, bx + 9, by - 2, 3, 3, '#e04a3f');
      }
      ctx.globalAlpha = 1;
      if (Math.floor(t * 8) % 2){ P1(ctx, SUPC.x + 9, SUPC.head + 10, '#f6d050'); P1(ctx, SUPC.x + 10, SUPC.head + 9, '#f6d050'); }
    },
  },
  // 26 장관: 청문회 — 기자들의 마이크가 얼굴 앞으로 몰려들고 카메라 플래시가 터진다
  '청문회': {
    front(ctx, t){
      const hy = SUPC.head + 10;
      [[-1, -18, 2], [1, 16, 0], [-1, -14, 7], [1, 13, 6]].forEach(([side, dx, dy], i) => {
        const tip = SUPC.x + dx, y = hy + dy;
        const len = 12 + (i % 2) * 4, from = side < 0 ? tip - len : tip + 3;
        R(ctx, from, y + 1, len, 1, '#1d1d22');                                    // 막대
        R(ctx, tip - 1, y - 1, 4, 4, OUT); R(ctx, tip, y, 2, 2, i % 2 ? '#5b6068' : '#e04a3f');   // 마이크 머리
        R(ctx, side < 0 ? from - 2 : from + len, y - 1, 3, 4, SKIN);              // 기자 손
      });
      [[18, 30], [150, 28]].forEach(([cx, cy], i) => {
        R(ctx, cx - 1, cy - 1, 11, 8, OUT); R(ctx, cx, cy, 9, 6, '#3a3a44'); R(ctx, cx + 3, cy + 1, 4, 4, '#1d1d22'); P1(ctx, cx + 4, cy + 2, '#7fc0ff');
        R(ctx, cx + 4, cy + 7, 1, 10, '#5b6068');
        if ((t * 1.3 + i * 0.5) % 1 < 0.08){ sparkleC(ctx, cx + 5, cy + 3, '#ffffff', true); ctx.globalAlpha = 0.2; R(ctx, 0, 0, SW, 88, '#ffffff'); ctx.globalAlpha = 1; }
      });
      sweat(ctx, t, SUPC.x + 8, SUPC.head);
    },
  },
  // 27 경찰: 도둑 — 보따리를 멘 도둑이 까치발로 옆걸음질하며 오른쪽 문으로 살금살금 빠져나간다
  '도둑': {
    back(ctx, t){
      const P = 6, k = (t % P) / P, walk = Math.min(1, k / 0.62), x = Math.round(124 + walk * 38), tip = Math.floor(t * 4) % 2;
      const open = k < 0.55 ? 0 : k < 0.66 ? (k - 0.55) / 0.11 : k < 0.88 ? 1 : 1 - (k - 0.88) / 0.12;
      doorGap(ctx, open);
      if (k < 0.8){
        const a = k < 0.66 ? 1 : 1 - (k - 0.66) / 0.14;
        ctx.globalAlpha = a; ctx.drawImage(figThief(), x - 15, DOOR.feet - 40 - tip); ctx.globalAlpha = 1;
        if (k < 0.62 && tip) for (let i = 0; i < 2; i++) P1(ctx, x - 8 - i * 6, DOOR.feet + 1, '#3a2a22');
        if (k < 0.6 && (t % 1.5) < 0.9){ bubble(ctx, x - 6, DOOR.feet - 50, 11, 6); R(ctx, x - 4, DOOR.feet - 48, 2, 2, OUT); R(ctx, x, DOOR.feet - 48, 2, 2, OUT); R(ctx, x + 4, DOOR.feet - 48, 2, 2, OUT); }
      }
    },
    front(ctx, t){ if ((t % 6) / 6 < 0.6 && (t % 2) < 1.2){ bubble(ctx, SUPC.x + 10, SUPC.head - 12, 5, 7); R(ctx, SUPC.x + 11, SUPC.head - 11, 3, 1, OUT); P1(ctx, SUPC.x + 13, SUPC.head - 10, OUT); P1(ctx, SUPC.x + 12, SUPC.head - 9, OUT); P1(ctx, SUPC.x + 12, SUPC.head - 7, OUT); } },
  },
  // 28 형사: 건달 — 문 앞에서 어깨를 들썩이며 꺼드럭대고, 껌을 짝짝 씹는다
  '건달': {
    back(ctx, t){
      const sw = Math.round(Math.sin(t * 3.2) * 2), bob = Math.abs(Math.round(Math.sin(t * 6.4))), x = DOOR.x + sw;
      ctx.drawImage(figThug(Math.floor(t * 3.2 / Math.PI) % 2), x - 11, DOOR.feet - 40 - bob);
      const g = (t % 3) / 3;
      if (g < 0.4){ const r = Math.round(g / 0.4 * 2); if (r > 0){ R(ctx, x + 2 - r, DOOR.feet - 28 - r + 1, r * 2 + 1, r * 2, '#f7a8c8'); P1(ctx, x + 2 - r, DOOR.feet - 28 - r + 1, '#ffffff'); } }
      else if (g < 0.46){ [[-2, -1], [2, -1], [0, -3], [-1, 1], [1, 1]].forEach(([dx, dy]) => P1(ctx, x + 2 + dx, DOOR.feet - 28 + dy, '#f7a8c8')); }
      if ((t % 4) > 2.4){ bubble(ctx, x - 24, DOOR.feet - 50, 11, 8); R(ctx, x - 22, DOOR.feet - 48, 1, 4, '#e04a3f'); R(ctx, x - 20, DOOR.feet - 47, 1, 3, '#e04a3f'); R(ctx, x - 18, DOOR.feet - 48, 1, 4, '#e04a3f'); R(ctx, x - 16, DOOR.feet - 46, 3, 1, '#e04a3f'); P1(ctx, x - 22, DOOR.feet - 43, '#e04a3f'); }
    },
    front(ctx, t){ sweat(ctx, t, SUPC.x + 8, SUPC.head); },
  },
  // 29 특공대: 테러범 — 문 앞에 무릎 꿇고 시한폭탄을 설치한다. 선을 하나씩 잇고, 타이머가 깜빡인다
  '테러범': {
    back(ctx, t){
      const bx = DOOR.x + 7, by = DOOR.feet - 7, P = 5, k = (t % P) / P;
      doorGap(ctx, 0);
      // 폭탄 (다이너마이트 3개 + 타이머)
      R(ctx, bx - 1, by - 1, 10, 9, OUT); for (let i = 0; i < 3; i++){ R(ctx, bx + i * 3, by, 2, 7, '#d6453d'); P1(ctx, bx + i * 3, by, '#ff8a80'); }
      R(ctx, bx, by + 2, 8, 2, '#2b2b33'); R(ctx, bx + 1, by - 4, 6, 4, OUT); R(ctx, bx + 2, by - 3, 4, 2, '#1d1d22');
      const on = Math.floor(t * 2) % 2; if (k > 0.5){ R(ctx, bx + 2, by - 3, 1, 2, on ? '#ff3b3b' : '#7a1a1a'); R(ctx, bx + 4, by - 3, 2, 1, '#ff3b3b'); R(ctx, bx + 4, by - 2, 2, 1, on ? '#ff3b3b' : '#7a1a1a'); }
      const wires = Math.min(3, Math.floor(k / 0.17));
      ['#e04a3f', '#4a7bd1', '#f2c14b'].forEach((c, i) => { if (i < wires){ P1(ctx, bx + 1 + i * 3, by - 5 - (i % 2), c); P1(ctx, bx + 2 + i * 2, by - 5, c); } });
      // 무릎 꿇은 테러범 (상체만, 손이 폭탄으로)
      const f = figTerror(), x = DOOR.x - 8, kneel = 9, hand = Math.floor(t * 5) % 2;
      ctx.drawImage(f, 0, 0, f.width, 31, x - 11, DOOR.feet - 40 + kneel, f.width, 31);
      R(ctx, x - 5, DOOR.feet - 1, 10, 2, '#1b1d22'); R(ctx, x - 6, DOOR.feet + 1, 12, 1, OUT);
      if (k < 0.85){ D.line(ctx, x + 5, DOOR.feet - 22, bx - 1, by - 3 + hand, '#2a2d33'); R(ctx, bx - 2, by - 4 + hand, 2, 2, SKIN); }
      if (k > 0.5 && on){ ctx.globalAlpha = 0.25; R(ctx, bx - 4, by - 7, 16, 16, '#ff3b3b'); ctx.globalAlpha = 1; }
    },
    front(ctx, t){
      if ((t % 2) < 1.3){ bubble(ctx, SUPC.x + 10, SUPC.head - 12, 5, 7, '#ffeeee'); R(ctx, SUPC.x + 12, SUPC.head - 11, 1, 4, '#e04a3f'); P1(ctx, SUPC.x + 12, SUPC.head - 6, '#e04a3f'); }
      sweat(ctx, t, SUPC.x + 8, SUPC.head);
    },
  },
  // 30·31 군대: 상관이 문 앞에 와서 "집합!" — 모자 계급장(소대장 다이아 1개, 중대장 다이아 3개)이 말풍선에 크게 보인다
  '소대장': { back(ctx, t){ AUX_FX._officer(ctx, t, 1); }, front(ctx, t){ AUX_FX._officerTalk(ctx, t, 1); } },
  '중대장': { back(ctx, t){ AUX_FX._officer(ctx, t, 3); }, front(ctx, t){ AUX_FX._officerTalk(ctx, t, 3); } },
  _officer(ctx, t, rank){ ctx.drawImage(figOfficer(rank, (t % 2.5) < 0.12 ? 1 : 0), DOOR.x - 11, DOOR.feet - 40); },
  _officerTalk(ctx, t, rank){
    const ox = DOOR.x, top = DOOR.feet - 40;
    for (let i = 0; i < 3; i++){ const k = (t * 1.5 + i / 3) % 1; ctx.globalAlpha = 1 - k; const r = 4 + k * 10; P1(ctx, ox - 12 - r, top + 12 - r * 0.5, '#ffffff'); P1(ctx, ox - 12 - r, top + 12, '#ffffff'); P1(ctx, ox - 12 - r, top + 12 + r * 0.5, '#ffffff'); }
    ctx.globalAlpha = 1;
    const bw = rank * 6 + 4, bx = ox - bw - 6, by = top - 12;
    bubble(ctx, bx, by, bw, 9);
    for (let i = 0; i < rank; i++){ const cx = bx + 5 + i * 6, cy = by + 4; [[0, -3], [-1, -2], [0, -2], [1, -2], [-2, -1], [-1, -1], [0, -1], [1, -1], [2, -1], [-3, 0], [-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0], [3, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [2, 1], [-1, 2], [0, 2], [1, 2], [0, 3]].forEach(([dx, dy]) => P1(ctx, cx + dx, cy + dy, Math.abs(dx) + Math.abs(dy) === 3 ? '#8a6a12' : (dx < 0 && dy < 0 ? '#fff6c0' : '#f2c14b'))); }
  },
  // 32 군부대: 4스타 장군이 오른쪽 문 앞에 등장 — 붉은 장성기에 흰 별 4개, 모두 경례
  '4스타': {
    back(ctx, t){
      const px = 147; R(ctx, px, 22, 1, DOOR.feet - 22, '#c8ccd4'); R(ctx, px - 1, 20, 3, 2, '#f2c14b');
      const wave = (x) => Math.round(Math.sin(t * 3 + x * 0.35) * 0.8);
      for (let x = 0; x < 28; x++){ const y0 = 23 + wave(x); R(ctx, px + 1 + x, y0 - 1, 1, 14, OUT); R(ctx, px + 1 + x, y0, 1, 12, x < 27 ? '#c8282c' : '#8a1e1e'); }
      for (let i = 0; i < 4; i++){ const cx = px + 5 + i * 6, cy = 29 + wave(cx - px - 1); bigStar(ctx, cx, cy, '#ffffff'); }
      ctx.drawImage(figGeneral((t % 3) < 0.12 ? 1 : 0), DOOR.x - 11 + 4, DOOR.feet - 40);
      if (Math.floor(t * 2) % 2) sparkleC(ctx, px + 27, 22, '#ffe066');
    },
    front(ctx, t){ for (let i = 0; i < 6; i++){ const x = 48 + i * 14; if ((t + i * 0.3) % 2 < 1.4){ R(ctx, x + 3, SUPC.feet - 34, 2, 4, '#5f6b3a'); P1(ctx, x + 3, SUPC.feet - 35, SKIN); } } },
  },
  // 33 국정원: 북한 간첩 — 북한 군복을 입은 병사가 문틈으로 슬쩍 나와 두리번거리다 숨는다
  '북한 간첩': {
    back(ctx, t){
      const P = 6, k = (t % P) / P, out = k < 0.15 ? k / 0.15 : k < 0.8 ? 1 : k < 0.92 ? 1 - (k - 0.8) / 0.12 : 0;
      doorGap(ctx, Math.min(1, out * 1.5 + (k < 0.92 ? 0.3 : 0)));
      if (out > 0){ const x = Math.round(DOOR.x + 10 - out * 10), look = Math.floor(t * 1.2) % 2;
        ctx.globalAlpha = Math.min(1, out * 2); ctx.drawImage(figSpy(look), x - 13, DOOR.feet - 41); ctx.globalAlpha = 1;
        if (out >= 1 && (t % 2.4) < 1.2){ bubble(ctx, x - 22, DOOR.feet - 52, 7, 7); R(ctx, x - 20, DOOR.feet - 51, 3, 1, OUT); P1(ctx, x - 18, DOOR.feet - 50, OUT); P1(ctx, x - 19, DOOR.feet - 49, OUT); P1(ctx, x - 19, DOOR.feet - 47, OUT); } }
    },
    front(ctx, t){ if ((t % 6) / 6 > 0.2 && (t % 6) / 6 < 0.8){ bubble(ctx, SUPC.x + 10, SUPC.head - 12, 5, 7, '#ffeeee'); R(ctx, SUPC.x + 12, SUPC.head - 11, 1, 4, '#e04a3f'); P1(ctx, SUPC.x + 12, SUPC.head - 6, '#e04a3f'); } sweat(ctx, t, SUPC.x + 8, SUPC.head); },
  },
  // 34 FBI: 마피아 — 중절모를 쓴 마피아 둘이 기관총을 들고 문 앞을 지킨다. 시가 연기가 피어오른다
  '마피아': {
    back(ctx, t){
      doorGap(ctx, 0.6);
      const b = Math.floor(t * 2) % 2;
      ctx.drawImage(figMafia(0), DOOR.x + 6 - 13, DOOR.feet - 41 - (b ? 0 : 1));
      ctx.drawImage(figMafia(1), DOOR.x - 14 - 13, DOOR.feet - 41 - (b ? 1 : 0));
      for (let i = 0; i < 3; i++){ const k = (t * 0.5 + i / 3) % 1; ctx.globalAlpha = 0.6 * (1 - k); R(ctx, DOOR.x - 14 + 6 + Math.round(Math.sin(t * 2 + i) * 2 + k * 3), DOOR.feet - 30 - Math.round(k * 14), 2 + Math.round(k * 2), 2, '#d8dde3'); }
      ctx.globalAlpha = 1;
    },
    front(ctx, t){ sweat(ctx, t, SUPC.x + 8, SUPC.head); sweat(ctx, t + 0.6, SUPC.x - 8, SUPC.head + 2); },
  },
  // 35 CIA: 스파이(이중첩자)가 귓속말로 엉뚱한 정보를 준다
  '스파이': {
    front(ctx, t){
      smallPerson(ctx, { b:'a', h:'short', hc:'#1d1d22', hat:'beret', hatc:'#1d1d22', e:'shades', m:'smirk', top:'trench', tc:'#3a3a44', pc:'#2b2b33' }, SUPC.x - 22, SUPC.feet + 1, 0);
      if ((t % 2.4) < 1.6){ bubble(ctx, SUPC.x - 40, SUPC.head - 12, 12, 6); for (let i = 0; i < 3; i++) P1(ctx, SUPC.x - 38 + i * 4, SUPC.head - 9, OUT); }
      bubble(ctx, SUPC.x + 10, SUPC.head - 12, 5, 7); R(ctx, SUPC.x + 11, SUPC.head - 11, 3, 1, OUT); P1(ctx, SUPC.x + 13, SUPC.head - 10, OUT); P1(ctx, SUPC.x + 12, SUPC.head - 9, OUT); P1(ctx, SUPC.x + 12, SUPC.head - 7, OUT);
    },
  },
  // 36 인터폴: 국제범죄자 수배 전단 + 도망치는 범인을 쫓느라 바쁘다
  '국제범죄자': {
    back(ctx, t){ R(ctx, 136, 24, 16, 20, OUT); R(ctx, 137, 25, 14, 18, '#f0e2b6'); R(ctx, 137, 25, 14, 4, '#e04a3f'); R(ctx, 141, 30, 6, 6, '#5b6068'); R(ctx, 139, 37, 10, 4, '#5b6068'); },
    front(ctx, t){
      const k = (t * 0.35) % 1, x = 190 - k * 220;
      smallPerson(ctx, { b:'a', h:'messy', hc:'#1d1d22', m:'grin', top:'tshirt', tc:'#e8913a', pc:'#3a3f4a' }, x, SUPC.feet + 4, 0);
      R(ctx, SUPC.x - 14, SUPC.head + 4, 7, 1, '#f2c14b'); P1(ctx, SUPC.x - 14, SUPC.head + 3, '#f2c14b'); P1(ctx, SUPC.x - 14, SUPC.head + 5, '#f2c14b');
    },
  },
  // 37 비상대책본부: 긴급재난 경보 — 빨간 경고창과 경보등
  '긴급재난': {
    front(ctx, t){
      const on = Math.floor(t * 3) % 2;
      if (on){ ctx.globalAlpha = 0.12; R(ctx, 0, 0, SW, SH, '#ff3b3b'); ctx.globalAlpha = 1; }
      const wx = 50, wy = 20 + Math.round(Math.sin(t * 2));
      R(ctx, wx - 1, wy - 1, 82, 20, OUT); R(ctx, wx, wy, 80, 18, '#fbf8f0'); R(ctx, wx, wy, 80, 5, '#e04a3f');
      R(ctx, wx + 4, wy + 8, 7, 7, '#f6d050'); R(ctx, wx + 7, wy + 9, 1, 3, OUT); P1(ctx, wx + 7, wy + 13, OUT);
      R(ctx, wx + 14, wy + 8, 50, 2, '#5b6068'); R(ctx, wx + 14, wy + 12, 36, 2, '#c8ccd4');
    },
  },
  // 38 CCTV: 가림막이 카메라 앞을 막는다 (화면 잡음)
  '가림막': {
    front(ctx, t){
      R(ctx, 116, 4, 32, 26, OUT); R(ctx, 117, 5, 30, 24, '#b9d4e8'); for (let x = 117; x < 147; x += 6) R(ctx, x, 5, 1, 24, '#7a8a9a');
      R(ctx, 120, 30, 2, 8, '#5b6068'); R(ctx, 142, 30, 2, 8, '#5b6068');
      staticNoise(ctx, t, 117, 5, 30, 24, 0.25);
    },
  },
  // 39 CCTV 10대: 암막커튼 — 주름진 검은 커튼이 위쪽 카메라를 다 덮고, 아래 두 대에도 천을 씌웠다
  '암막커튼': {
    front(ctx, t){
      const drape = (x0, x1, y0, y1, ph) => {
        for (let x = x0; x < x1; x++){
          const f = (x - x0 + ph) % 6, col = f < 2 ? '#2c2842' : f < 4 ? '#221f35' : '#18162a';
          const hem = y1 + (f < 3 ? 1 : 0) + Math.round(Math.sin(t * 1.5 + x * 0.3) * 0.6);
          R(ctx, x, y0, 1, hem - y0, col);
          P1(ctx, x, hem, '#0e0c18');
        }
      };
      drape(0, SW, 2, 38, Math.round(Math.sin(t) * 1));
      R(ctx, 0, 0, SW, 3, '#b8860b'); R(ctx, 0, 1, SW, 1, '#f2c14b');
      for (let x = 6; x < SW; x += 12) R(ctx, x, 2, 2, 2, '#7a5a12');
      // 커튼을 묶은 끈
      R(ctx, 16, 22, 6, 2, '#b8322c'); R(ctx, 158, 22, 6, 2, '#b8322c');
      // 아래 카메라 두 대에 씌운 천
      [[44, 62], [136, 62]].forEach(([cx, cy]) => { drape(cx - 2, cx + 16, cy - 2, cy + 9, cx); R(ctx, cx - 2, cy - 3, 18, 1, '#0e0c18'); });
      // 커튼 틈으로 새어 나오는 카메라 불빛
      if (Math.floor(t * 1.3) % 3 === 0){ ctx.globalAlpha = 0.7; P1(ctx, 62, 39, '#ff3b3b'); P1(ctx, 128, 39, '#ff3b3b'); ctx.globalAlpha = 1; }
    },
  },
  // 40 열화상 카메라: 용광로 — 바닥이 시뻘겋게 달아올라 부글부글 끓고, 열화상 화면이 새하얗게 타서 사람을 못 알아본다
  '용광로': {
    back(ctx, t){
      // 달아오른 바닥 + 갈라진 틈의 용암
      for (let y = 84; y < SH; y += 2){ ctx.globalAlpha = 0.28 + 0.22 * ((y - 84) / (SH - 84)); R(ctx, 0, y, SW, 2, y % 4 ? '#e0441a' : '#c0300f'); }
      ctx.globalAlpha = 1;
      const pulse = 0.6 + 0.4 * Math.sin(t * 3);
      for (let i = 0; i < 9; i++){
        let x = Math.floor(hash(i, 11) * SW), y = 90 + Math.floor(hash(i, 12) * 96);
        for (let k = 0; k < 14; k++){ ctx.globalAlpha = pulse; P1(ctx, x, y, k % 3 ? '#ffb02a' : '#fff07a'); x += hash(i, k) < 0.5 ? 1 : 2; y += hash(k, i) < 0.4 ? 1 : (hash(k, i) < 0.7 ? 0 : -1); }
      }
      ctx.globalAlpha = 1;
    },
    front(ctx, t){
      // 동그란 거품이 부풀었다가 톡 터진다
      for (let i = 0; i < 26; i++){
        const k = (t * 0.7 + hash(i, 1)) % 1, bx = Math.floor(hash(i, 2) * SW), by = 92 + Math.floor(hash(i, 3) * 96);
        if (k < 0.75){
          const r = Math.round(0.5 + k * 3.2);
          for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++){ const d = xx * xx + yy * yy; if (d <= r * r + 0.5) P1(ctx, bx + xx, by + yy, d >= (r - 1) * (r - 1) + 0.5 && r > 1 ? '#c0300f' : '#ffcf3a'); }
          if (r > 1) P1(ctx, bx - 1, by - r + 1, '#fff6c8');
        } else if (k < 0.85){ ctx.globalAlpha = 0.8; [[-3, 0], [3, 0], [0, -3], [-2, -2], [2, -2]].forEach(([dx, dy]) => P1(ctx, bx + dx, by + dy, '#ffe07a')); ctx.globalAlpha = 1; }
        else { const up = (k - 0.85) / 0.15; ctx.globalAlpha = 0.5 * (1 - up); R(ctx, bx - 1, by - 3 - up * 8, 2, 2, '#f4e8e0'); ctx.globalAlpha = 1; }
      }
      heatWave(ctx, t, 0, SW, 50, SH, 0.1);
      // 열화상 화면: 전부 빨강·하양으로 포화되어 깜빡인다
      const sx = SUPC.x - 6, sy = SUPC.feet - 33, w = Math.floor(t * 8) % 2;
      R(ctx, sx, sy, 8, 7, w ? '#ffffff' : '#ff3b1a'); R(ctx, sx + 2, sy + 2, 4, 3, w ? '#ffd0a0' : '#ffffff');
      if ((t % 2) < 1.4){ bubble(ctx, SUPC.x + 10, SUPC.feet - 52, 13, 8, '#ffeeee'); R(ctx, SUPC.x + 12, SUPC.feet - 50, 9, 1, '#e04a3f'); R(ctx, SUPC.x + 12, SUPC.feet - 48, 5, 1, '#e04a3f'); R(ctx, SUPC.x + 19, SUPC.feet - 48, 1, 3, '#e04a3f'); }
    },
  },
  // 41 로봇: 가위 — 콘센트에 꽂힌 전선 5줄을 공중에 뜬 가위가 하나씩 싹둑 자른다. 다 잘리면 로봇이 꺼진다
  '가위': {
    front(ctx, t){
      const n = robotCut(t), i = Math.min(4, n), C = robotCable(i), k = ((t - (robotCut.t0 || 0)) % 0.9) / 0.9;
      let sx, sy;
      if (n < 5){ const m = cableAt(C, 0.5); sx = m[0] + Math.round((1 - Math.min(1, k * 3)) * -10); sy = m[1] - 6 - Math.round((1 - Math.min(1, k * 3)) * 8); }
      else { sx = 104 + Math.round(Math.sin(t * 2) * 4); sy = 54 + Math.round(Math.sin(t * 3) * 2); }
      const open = n < 5 ? (k < 0.75 ? Math.floor(t * 8) % 2 : 0) : Math.floor(t * 5) % 2;
      drawScissors(ctx, sx, sy, open);
      if (n < 5 && k > 0.72){ sparkleC(ctx, sx, sy + 5, '#fff6a0', k > 0.85); }
      if (n >= 5){ const z = (t % 2) / 2; ctx.globalAlpha = 1 - z; drawZ(ctx, SUPC.x + 12 + Math.round(z * 5), SUPC.feet - 44 - Math.round(z * 8)); ctx.globalAlpha = 1;
        if (Math.floor(t * 3) % 4 === 0) sparkleC(ctx, 104, 76, '#5ff4ff'); }
    },
  },
  // 42 최첨단 로봇: EMP — 파란 충격파가 퍼지고 로봇이 지지직
  'EMP': {
    front(ctx, t){
      const k = (t * 0.6) % 1, r = 6 + k * 70;
      ctx.globalAlpha = (1 - k) * 0.8;
      for (let a = 0; a < 60; a++){ const ang = a / 60 * Math.PI * 2; P1(ctx, SUPC.x + Math.cos(ang) * r, SUPC.feet - 20 + Math.sin(ang) * r * 0.6, a % 2 ? '#5ff4ff' : '#ffffff'); }
      ctx.globalAlpha = 1;
      staticNoise(ctx, t, SUPC.x - 12, SUPC.feet - 40, 26, 40, 0.35);
      if (Math.floor(t * 7) % 3 === 0){ R(ctx, SUPC.x - 12, SUPC.feet - 26 + Math.floor(hash(Math.floor(t * 7), 1) * 20), 26, 1, '#5ff4ff'); sparkleC(ctx, SUPC.x + 6, SUPC.feet - 36, '#fff6a0'); }
    },
  },
  // 43 인공지능 감시: 크레딧 제한 — "크레딧 부족" 오류창이 뜨고 눈이 꺼져 간다
  '크레딧 제한': {
    front(ctx, t){
      ctx.globalAlpha = 0.45 + 0.15 * Math.sin(t * 3); R(ctx, SUPC.x - 16, 55, 32, 22, '#1d1d22'); ctx.globalAlpha = 1;
      const wx = SUPC.x + 4, wy = 30 + Math.round(Math.sin(t * 1.5));
      R(ctx, wx - 1, wy - 1, 34, 18, OUT); R(ctx, wx, wy, 32, 16, '#fbf8f0'); R(ctx, wx, wy, 32, 4, '#4a7bd1'); R(ctx, wx + 27, wy + 1, 3, 2, '#e04a3f');
      R(ctx, wx + 3, wy + 7, 6, 6, '#e04a3f'); P1(ctx, wx + 4, wy + 8, '#ffffff'); P1(ctx, wx + 7, wy + 8, '#ffffff'); P1(ctx, wx + 5, wy + 10, '#ffffff'); P1(ctx, wx + 6, wy + 10, '#ffffff');
      R(ctx, wx + 12, wy + 7, 16, 2, '#5b6068'); R(ctx, wx + 12, wy + 11, 4, 2, '#f2c14b'); R(ctx, wx + 17, wy + 11, 1, 2, '#f2c14b');
    },
  },
  // 44 위성: 인공 구름 생성기 — 구름이 위성을 가리고 레이저가 막힌다
  '인공 구름 생성기': {
    front(ctx, t){
      for (let i = 0; i < 5; i++){
        const cx = ((i * 44 + t * 6) % 240) - 30, cy = 50 + (i % 2) * 10;
        ctx.globalAlpha = 0.92;
        R(ctx, cx - 1, cy - 1, 30, 12, '#9aa0a8'); R(ctx, cx, cy, 28, 10, '#f4f6f8'); R(ctx, cx + 5, cy - 5, 14, 6, '#f4f6f8'); R(ctx, cx + 4, cy - 6, 16, 1, '#9aa0a8'); R(ctx, cx, cy + 8, 28, 2, '#d8dde3');
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 18; i++){ const k = (t * 1.4 + hash(i, 5)) % 1; P1(ctx, Math.floor(hash(i, 6) * SW), 66 + k * 40, '#7fc0ff'); }
    },
  },
  // 45 미래인: 인과율의 돌 — 시간이 멈춘 듯 보랏빛 왜곡, 되감기 시계가 맴돈다
  '인과율의 돌': {
    front(ctx, t){
      ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 2); R(ctx, SUPC.x - 16, SUPC.feet - 44, 32, 46, '#7a4ad8'); ctx.globalAlpha = 1;
      for (let y = SUPC.feet - 44; y < SUPC.feet; y += 3){ if (hash(Math.floor(t * 6), y) < 0.3){ ctx.globalAlpha = 0.5; R(ctx, SUPC.x - 16 + Math.round(hash(y, 2) * 6) - 3, y, 32, 1, '#c8fbff'); ctx.globalAlpha = 1; } }
      for (let i = 0; i < 3; i++){
        const a = -t * 1.2 + i * 2.1, cx = SUPC.x + Math.cos(a) * 26, cy = SUPC.feet - 22 + Math.sin(a) * 14;
        R(ctx, cx - 3, cy - 3, 7, 7, OUT); R(ctx, cx - 2, cy - 2, 5, 5, '#fbf8f0'); P1(ctx, cx, cy - 1, OUT); P1(ctx, cx, cy, OUT); P1(ctx, cx - 1, cy, OUT);
      }
      const k = (t % 3) / 3;
      R(ctx, 96, 101, 5, 6, OUT); R(ctx, 97, 102, 3, 4, '#8b6ae0'); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4); P1(ctx, 98, 103, '#ffffff'); ctx.globalAlpha = 1;
      if (k < 0.1) sparkleC(ctx, 98, 98, '#c8fbff', true);
    },
  },
};
const AuxFX = {
  get(v){ if (!v || !v.aux) return null; const S = SUPERVISORS[v.stage - 1]; return S && S.aux ? AUX_FX[S.aux] : null; },
  back(ctx, t, v){ const A = this.get(v); if (A && A.back) A.back(ctx, t, v); },
  front(ctx, t, v){ const A = this.get(v); if (A && A.front) A.front(ctx, t, v); },
};
