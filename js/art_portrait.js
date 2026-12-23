// 조력자 초상화 (베타버전 24): 32×32 전용 그림. 예전에는 22×40 전신 그림의 머리만 잘라 써서 얼굴이 8칸뿐이었다.
// look(앞모습 규칙, art_people.js와 같은 값)을 그대로 읽어서 큰 얼굴로 다시 그린다. 특별한 조력자(sp)는 따로 그린다.

const PT = {
  W: '#f8f6ee', MOUTH: '#9a3b2b', MOUTHD: '#5a1c1c', TEETH: '#ffffff', EYE: '#2a1d17', BLUSH: '#f4a0a0',
  // 얼굴 칸: x 9~22, y 8~21. 눈 y 13~15, 입 y 18~19
  FX0: 9, FX1: 22, FY0: 8, FY1: 21, EY: 13, MY: 18, EL: 12, ER: 18,
};

function portraitGrid(sp, extra){
  if (sp.sp) return portraitSpecial(sp.sp);
  const g = new Grid(32, 32);
  const skin = sp.sk || SKIN, skD = PX.shade(skin, -0.16), skL = PX.shade(skin, 0.2);
  const hc = sp.hc || '#2b2118', hcL = PX.shade(hc, 0.3), hcD = PX.shade(hc, -0.3);
  const light = PX.rgba(hc).slice(0, 3).reduce((a, b) => a + b, 0) > 520;   // 흰머리·은발
  const brow = light ? PX.shade(hc, -0.25) : PX.shade(hc, -0.2);
  const tc = sp.tc || '#4a6a9a', tcD = PX.shade(tc, -0.22), tcL = PX.shade(tc, 0.18);
  const top = sp.top || 'blazer', H = sp.h || 'short', hat = sp.hat, items = sp.items || [];
  const { EY, MY, EL, ER } = PT;

  // 1) 뒷머리 (몸 뒤)
  if (H === 'long'){ g.rect(7, 9, 18, 23, hcD); g.rect(8, 9, 16, 20, hc); }
  if (H === 'wig'){ for (const x0 of [4, 22]) for (let y = 9; y <= 27; y++) g.hl(x0, x0 + 5, y, (y % 3 === 0) ? hcD : hc); }
  if (H === 'pony'){ g.rect(23, 9, 4, 11, hc); g.vl(26, 10, 19, hcD); g.rect(24, 20, 2, 3, hc); g.px(23, 10, '#e84a6a').px(24, 10, '#e84a6a'); }
  if (H === 'twin'){ for (const x0 of [4, 25]){ g.rect(x0, 11, 3, 10, hc); g.vl(x0 + 2, 12, 20, hcD); } g.px(6, 11, '#e84a6a').px(25, 11, '#e84a6a'); }
  if (H === 'wild'){ g.disc(16, 9, 10, hc); g.disc(6, 13, 4, hc); g.disc(26, 13, 4, hc); g.disc(5, 18, 3, hcD); g.disc(27, 18, 3, hcD); }

  // 2) 몸통·옷
  const body = (c, cD) => {
    g.hl(8, 23, 24, c); g.hl(5, 26, 25, c);
    for (let y = 26; y < 32; y++) g.hl(3, 28, y, c);
    for (let y = 25; y < 32; y++){ g.px(y < 26 ? 26 : 28, y, cD); g.px(y < 26 ? 25 : 27, y, cD); }
    g.hl(9, 13, 24, PX.shade(c, 0.15)); g.px(5, 26, PX.shade(c, 0.15)).px(4, 27, PX.shade(c, 0.15));
    g.vl(8, 27, 31, cD); g.vl(23, 27, 31, cD);   // 팔과 몸 경계
  };
  const W = PT.W;
  const lapel = (inner) => {   // V 옷깃: 안쪽 셔츠
    for (let y = 24; y <= 29; y++){ const w = Math.max(0, 2 - Math.floor((y - 24) / 2)); g.hl(15 - w, 16 + w, y, inner); }
    g.line(13, 24, 15, 30, tcD); g.line(18, 24, 16, 30, tcD);
  };
  const tie = c => { if (!c) return; g.rect(15, 24, 2, 1, PX.shade(c, 0.25)); g.vl(15, 25, 31, c); g.vl(16, 25, 31, PX.shade(c, -0.15)); g.px(15, 31, PX.shade(c, -0.25)); };
  switch (top){
    case 'blazer': body(tc, tcD); lapel(W); tie(sp.tie); g.px(20, 28, '#e0b23a').px(21, 28, '#e0b23a'); g.hl(19, 22, 30, tcD); break;
    case 'suit': body(tc, tcD); lapel(sp.tie ? W : PX.shade(W, -0.05)); tie(sp.tie); g.px(17, 30, PX.shade(tc, -0.4)); break;
    case 'shirt': body(tc, tcD); g.px(13, 24, W).px(14, 25, W).px(18, 24, W).px(17, 25, W).px(14, 24, W).px(17, 24, W); if (sp.tie) tie(sp.tie); else { g.px(15, 24, skin).px(16, 24, skin); for (let y = 26; y < 32; y += 2) g.px(16, y, tcD); } g.rect(20, 27, 3, 2, tcD); break;
    case 'tshirt': body(tc, tcD); g.hl(13, 18, 24, tcD); g.hl(14, 17, 24, skin); g.hl(12, 19, 25, tcD); g.hl(13, 18, 25, tc); g.hl(14, 17, 25, skD); g.rect(11, 28, 10, 2, PX.shade(tc, 0.3)); break;
    case 'hoodie':
      body(tc, tcD); g.hl(10, 21, 23, tcD); g.hl(9, 22, 24, tcD); g.hl(11, 20, 25, tcD); g.hl(13, 18, 24, skD);
      g.vl(13, 26, 29, '#ececec').vl(18, 26, 29, '#ececec'); g.px(13, 30, '#c8c8c8').px(18, 30, '#c8c8c8'); g.hl(11, 20, 31, tcD); break;
    case 'track':
      body(tc, tcD); g.hl(12, 19, 24, W); g.hl(13, 18, 23, W); g.vl(16, 25, 31, W); g.vl(15, 25, 31, tcD);
      g.vl(5, 26, 31, W); g.vl(26, 26, 31, W); break;
    case 'lab': {
      const L = '#f4f4f0', LD = '#cfd0ca'; body(L, LD);
      const sh = sp.pc && sp.pc !== '#3a3f4a' ? sp.pc : '#7fa8d8';
      for (let y = 24; y <= 29; y++){ const w = Math.max(0, 2 - Math.floor((y - 24) / 2)); g.hl(15 - w, 16 + w, y, sh); }
      g.line(13, 24, 15, 31, LD); g.line(18, 24, 16, 31, LD); g.line(12, 25, 14, 31, LD);
      g.rect(20, 28, 3, 3, LD); g.vl(20, 26, 28, '#2f5aa8'); g.vl(22, 26, 28, '#d6453d'); break;
    }
    case 'cardigan': body(tc, tcD); lapel(W); g.vl(16, 30, 31, tcD); g.px(17, 29, '#e8e0c8').px(17, 31, '#e8e0c8'); g.hl(3, 8, 31, tcD); g.hl(23, 28, 31, tcD); break;
    case 'robe': body(tc, tcD); g.line(13, 24, 16, 31, '#c9a04a'); g.line(19, 24, 16, 31, '#c9a04a'); g.hl(15, 16, 24, skD); g.line(8, 26, 10, 31, tcD); break;
    case 'toga': {
      body(tc, tcD); const F = PX.shade(tc, -0.12);
      g.rect(22, 25, 6, 3, skin); g.px(27, 26, skD).px(27, 27, skD);
      g.line(5, 25, 21, 31, F); g.line(5, 28, 14, 31, F); g.line(8, 25, 23, 29, F); break;
    }
    case 'hanbok':
      body(tc, tcD); g.line(13, 24, 20, 31, W); g.line(13, 25, 19, 31, W); g.line(18, 24, 15, 27, tcD);
      g.hl(15, 16, 24, skD); g.px(19, 29, '#5a3a2a').px(20, 30, '#5a3a2a').px(18, 30, '#5a3a2a').px(18, 31, '#5a3a2a'); break;
    case 'royal':
      body(tc, tcD); g.line(13, 24, 16, 27, '#e8e0c8'); g.line(18, 24, 16, 27, '#e8e0c8');
      g.disc(16, 29.5, 2.6, '#e0b23a'); g.disc(16, 29.5, 1.4, '#c03a2c'); g.px(16, 29, '#ffe066');
      g.disc(6, 28, 1.6, '#e0b23a'); g.disc(25, 28, 1.6, '#e0b23a'); break;
    case 'coat':
      body(tc, tcD); g.line(13, 24, 14, 31, tcD); g.line(18, 24, 17, 31, tcD);
      g.rect(14, 24, 4, 3, W); g.px(15, 27, W).px(16, 27, W); g.px(14, 26, '#dcd8cc').px(17, 25, '#dcd8cc');
      for (const y of [28, 30]){ g.px(12, y, '#e0b23a'); g.px(19, y, '#e0b23a'); } break;
    case 'dress': body(tc, tcD); g.hl(13, 18, 24, W); g.hl(12, 19, 25, W); g.px(13, 26, W).px(18, 26, W); g.hl(14, 17, 25, PX.shade(W, -0.1)); g.px(16, 27, '#c0c0c0'); break;
    case 'silver': body(tc, tcD); g.hl(3, 28, 28, '#5ff4ff'); g.vl(16, 24, 31, '#5ff4ff'); g.rect(10, 26, 3, 1, '#5ff4ff'); g.px(16, 28, '#e8ffff'); break;
    default: body(tc, tcD); break;
  }

  // 3) 목·귀·얼굴
  g.rect(14, 21, 4, 3, skD); g.hl(14, 17, 23, PX.shade(skD, -0.1));
  g.rect(7, 13, 2, 4, skin); g.px(7, 14, skD).px(8, 15, skD);
  g.rect(23, 13, 2, 4, skin); g.px(24, 14, skD).px(23, 15, skD);
  for (let y = 7; y <= 21; y++){
    const inset = y === 7 ? 3 : y === 8 ? 1 : y >= 21 ? 3 : y === 20 ? 2 : y === 19 ? 1 : 0;
    g.hl(9 + inset, 22 - inset, y, skin);
  }
  g.vl(22, 9, 18, skD); g.px(21, 19, skD).px(20, 20, skD); g.hl(12, 19, 21, skD);   // 오른쪽 그늘
  g.px(10, 9, skL).px(11, 8, skL);

  // 4) 눈
  const fc = sp.gc || '#3a3a44';
  const eyePair = (fn) => { fn(EL); fn(ER); };
  let e = sp.e || 'normal';
  const nrm = x => { g.rect(x, EY, 2, 3, PT.EYE); g.px(x + 1, EY, '#ffffff'); };
  switch (e){
    case 'normal': eyePair(nrm); break;
    case 'dots': eyePair(x => g.rect(x, EY + 1, 2, 2, PT.EYE)); break;
    case 'side': eyePair(x => { g.rect(x + 1, EY + 1, 1, 2, PT.EYE); g.px(x, EY + 1, '#ffffff').px(x, EY + 2, '#ffffff'); g.hl(x - 1, x + 2, EY, skD); }); break;
    case 'narrow': eyePair(x => { g.hl(x - 1, x + 2, EY + 1, PT.EYE); g.hl(x, x + 1, EY + 2, PT.EYE); }); break;
    case 'sleepy': eyePair(x => { g.hl(x - 1, x + 2, EY + 2, PT.EYE); g.hl(x - 1, x + 2, EY + 1, skD); }); break;
    case 'tired': eyePair(x => { nrm(x); g.hl(x - 1, x + 2, EY - 1, skD); g.hl(x, x + 2, EY + 3, '#c4a0c0'); }); break;
    case 'angry': eyePair(nrm); break;
    case 'wide': eyePair(x => { g.rect(x - 1, EY, 3, 3, '#ffffff'); g.px(x, EY + 1, PT.EYE); }); break;
    case 'glasses': eyePair(nrm); break;
    case 'shades': eyePair(x => { g.rect(x - 1, EY, 4, 3, '#16161c'); g.px(x - 1, EY, '#7a8aa0'); }); g.hl(14, 17, EY, '#16161c'); break;
    case 'visor': g.rect(8, EY - 1, 16, 4, '#2fc8e0'); g.hl(9, 22, EY - 1, '#bff8ff'); g.hl(8, 23, EY + 2, '#1f98b0'); g.px(EL, EY + 1, '#e8ffff').px(ER + 1, EY + 1, '#e8ffff'); break;
    case 'goggle': g.rect(8, EY - 1, 16, 4, '#1b1d22'); g.rect(EL - 1, EY, 3, 2, '#6fd3ff'); g.rect(ER, EY, 3, 2, '#6fd3ff'); break;
    case 'none': break;
  }
  // 눈썹
  if (!['visor', 'goggle', 'shades'].includes(e)){
    if (e === 'angry' || sp.brow){ g.line(EL - 1, EY - 3, EL + 2, EY - 2, brow); g.line(ER + 2, EY - 3, ER - 1, EY - 2, brow); }
    else if (e === 'tired' || e === 'sleepy'){ g.hl(EL - 1, EL + 1, EY - 2, brow); g.hl(ER, ER + 2, EY - 2, brow); g.px(EL - 1, EY - 1, brow).px(ER + 2, EY - 1, brow); }
    else { g.hl(EL - 1, EL + 2, EY - 2, brow); g.hl(ER - 1, ER + 2, EY - 2, brow); }
  }
  // 안경
  if (e === 'glasses'){
    eyePair(x => { g.hl(x - 2, x + 3, EY - 1, fc); g.hl(x - 2, x + 3, EY + 3, fc); g.vl(x - 2, EY, EY + 2, fc); g.vl(x + 3, EY, EY + 2, fc); g.px(x - 1, EY, '#dff3ff'); });
    g.hl(15, 16, EY, fc); g.px(9, EY, fc).px(22, EY, fc);
  }

  // 5) 코·입·볼
  g.px(16, 16, skD); g.px(15, 17, skD).px(16, 17, PX.shade(skD, -0.08));
  if (sp.blush || extra.blush){ g.hl(10, 11, 17, PT.BLUSH); g.hl(20, 21, 17, PT.BLUSH); }
  switch (sp.m || 'flat'){
    case 'smile': g.hl(14, 17, MY + 1, PT.MOUTH); g.px(13, MY, PT.MOUTH).px(18, MY, PT.MOUTH); break;
    case 'flat': g.hl(14, 17, MY + 1, PT.MOUTH); break;
    case 'frown': g.hl(14, 17, MY, PT.MOUTH); g.px(13, MY + 1, PT.MOUTH).px(18, MY + 1, PT.MOUTH); break;
    case 'open': g.rect(14, MY, 4, 2, PT.MOUTHD); g.hl(15, 16, MY + 1, '#e86a6a'); break;
    case 'yawn': g.rect(14, MY - 1, 4, 3, PT.MOUTHD); g.hl(15, 16, MY + 1, '#e86a6a'); break;
    case 'smirk': g.hl(14, 17, MY + 1, PT.MOUTH); g.px(18, MY, PT.MOUTH); break;
    case 'grin': g.hl(13, 18, MY, PT.TEETH); g.hl(14, 17, MY + 1, PT.MOUTHD); g.px(13, MY + 1, PT.MOUTH).px(18, MY + 1, PT.MOUTH); g.px(12, MY - 1, PT.MOUTH).px(19, MY - 1, PT.MOUTH); break;
  }
  if (sp.stubble) for (let y = 17; y <= 21; y++) for (let x = 11; x <= 20; x++) if ((x + y) % 2 === 0 && g.get(x, y) === skin) g.px(x, y, '#c4a084');

  // 6) 수염
  if (sp.beard){
    const bd = sp.beard, bdD = PX.shade(bd, light ? -0.18 : -0.25);
    for (let y = 16; y <= 27; y++){
      const half = y < 19 ? 0 : y <= 22 ? 6 : Math.max(1, 6 - (y - 22));
      if (y < 19){ g.px(9, y, bd).px(22, y, bd); g.px(10, y, bd).px(21, y, bd); continue; }
      g.hl(16 - half, 15 + half, y, bd);
    }
    g.vl(19, 22, 26, bdD); g.vl(13, 22, 25, bdD);
    g.hl(14, 17, MY + 1, bdD); g.hl(15, 16, MY + 2, PX.shade(PT.MOUTH, 0.1));
  }
  if (sp.mus){ const m = sp.mus; g.hl(13, 18, 17, m); g.px(12, 18, m).px(19, 18, m); g.hl(14, 17, 17, PX.shade(m, light ? -0.12 : 0.15)); g.px(11, 19, m).px(20, 19, m); }

  // 7) 앞머리
  const cap = (c) => { g.hl(12, 19, 4, c); g.hl(10, 21, 5, c); g.hl(9, 22, 6, c); g.hl(8, 23, 7, c); g.hl(8, 23, 8, c); };
  const shine = () => { g.hl(12, 15, 5, hcL); g.hl(11, 13, 6, hcL); };
  const sides = (y1) => { g.rect(8, 9, 2, y1 - 8, hc); g.rect(22, 9, 2, y1 - 8, hc); g.vl(23, 9, y1, hcD); };
  switch (H){
    case 'short': cap(hc); sides(12); g.hl(9, 22, 9, hc); [10, 11, 13, 14, 15, 18, 19, 20].forEach(x => g.px(x, 10, hc)); g.px(10, 11, hc).px(14, 11, hc).px(19, 11, hc); g.vl(23, 7, 12, hcD); shine(); break;
    case 'messy':
      cap(hc); sides(13); g.hl(9, 22, 9, hc); [9, 10, 12, 13, 16, 17, 19, 21].forEach(x => g.px(x, 10, hc)); [10, 13, 17, 21].forEach(x => g.px(x, 11, hc));
      [[11, 3], [14, 2], [15, 3], [18, 3], [21, 4], [7, 6], [24, 6], [6, 9], [25, 9], [9, 4]].forEach(([x, y]) => g.px(x, y, hc)); g.vl(23, 7, 13, hcD); shine(); break;
    case 'slick': cap(hc); sides(12); g.hl(9, 15, 9, hc); g.hl(9, 12, 10, hc); g.line(12, 5, 9, 9, hcD); g.line(16, 4, 14, 8, hcL); g.line(19, 5, 17, 8, hcL); g.vl(23, 7, 12, hcD); break;
    case 'bob': case 'curly': case 'long': {
      cap(hc); g.hl(9, 22, 9, hc); g.hl(9, 22, 10, hc); [12, 16, 19].forEach(x => g.px(x, 10, skin));
      const end = H === 'long' ? 27 : 20;
      g.rect(7, 8, 3, end - 7, hc); g.rect(22, 8, 3, end - 7, hc); g.vl(24, 8, end, hcD); g.vl(9, 11, end, hcD);
      if (H !== 'long'){ g.px(6, end, hc).px(25, end, hcD); }
      if (H === 'curly') [[6, 10], [6, 14], [6, 18], [25, 10], [25, 14], [25, 18], [10, 3], [14, 3], [18, 3], [21, 4]].forEach(([x, y]) => g.disc(x, y, 1, hc));
      shine(); break;
    }
    case 'pony': case 'twin': cap(hc); sides(13); g.hl(9, 22, 9, hc); [9, 10, 11, 12, 13, 18, 19, 20, 21, 22].forEach(x => g.px(x, 10, hc)); g.px(9, 11, hc).px(22, 11, hc); shine(); break;
    case 'bun': cap(hc); sides(12); g.hl(9, 22, 9, hc); g.line(9, 10, 13, 9, hc); g.px(9, 11, hc); g.disc(16, 2.5, 2.6, hc); g.hl(15, 16, 1, hcL); g.hl(14, 18, 4, hcD); shine(); break;
    case 'bald': cap(skin); g.hl(8, 23, 8, skin); g.px(12, 5, '#fff6ea').px(13, 5, '#fff6ea').px(11, 6, '#fff6ea'); g.vl(22, 6, 9, skD); g.vl(23, 8, 9, skD);
      g.rect(7, 10, 2, 5, hc); g.rect(23, 10, 2, 5, hc); g.px(9, 10, hc).px(22, 10, hc); break;
    case 'buzz': cap(hcD); for (let y = 4; y <= 8; y++) for (let x = 8; x <= 23; x++) if ((x + y) % 3 === 0 && g.get(x, y) === hcD) g.px(x, y, hc); g.rect(8, 9, 1, 3, hcD); g.rect(23, 9, 1, 3, hcD); break;
    case 'wild':
      cap(hc); g.hl(9, 22, 9, hc); [10, 13, 14, 18, 21].forEach(x => g.px(x, 10, hc)); g.rect(5, 8, 4, 7, hc); g.rect(23, 8, 4, 7, hc);
      [[4, 5], [8, 2], [12, 0], [16, 0], [20, 1], [24, 3], [28, 7], [3, 9], [28, 11]].forEach(([x, y]) => g.disc(x, y, 1.2, hc));
      g.hl(10, 14, 3, hcL); g.hl(18, 21, 4, hcL); g.px(6, 9, hcL).px(25, 9, hcL); break;
    case 'wig':
      cap(hc); g.hl(9, 22, 9, hc); g.hl(10, 21, 4, hcL); g.hl(8, 23, 8, hcL);
      for (const x0 of [5, 22]) for (let y = 8; y <= 24; y += 3){ g.hl(x0, x0 + 4, y, hcL); g.hl(x0, x0 + 4, y + 2, hcD); }
      g.px(14, 6, hcD).px(17, 6, hcD); break;
    case 'franklin': cap(skin); g.hl(8, 23, 8, skin); g.px(12, 5, '#fff6ea').px(13, 5, '#fff6ea'); g.vl(22, 6, 9, skD);
      g.rect(6, 9, 3, 13, hc); g.rect(23, 9, 3, 13, hc); g.vl(25, 9, 21, hcD); g.vl(6, 9, 21, hcL); g.px(9, 9, hc).px(22, 9, hc); break;
    case 'topknot': cap(hc); g.hl(8, 23, 8, '#2a1d17'); g.hl(9, 22, 9, '#3a2a1a'); g.rect(14, 0, 4, 4, hc); g.hl(14, 17, 3, hcD); g.px(15, 0, hcL); g.line(12, 5, 14, 4, hcL); break;
    case 'none': break;
  }
  if (sp.band){ g.hl(8, 23, 9, sp.band); g.hl(8, 23, 10, PX.shade(sp.band, -0.2)); g.px(24, 10, sp.band).px(25, 11, sp.band).px(25, 9, sp.band); }

  // 8) 모자
  if (hat === 'ikseon'){
    const K = '#1d1b22', K2 = '#3a3844';
    g.rect(9, 2, 14, 7, K); g.hl(10, 21, 1, K); g.rect(13, 0, 6, 2, K); g.hl(10, 21, 3, K2); g.hl(14, 17, 0, K2);
    g.rect(3, 3, 6, 3, K); g.rect(23, 3, 6, 3, K); g.hl(4, 7, 3, K2); g.hl(24, 27, 3, K2);
    g.hl(9, 22, 8, '#e0b23a'); g.hl(9, 22, 9, '#a8801e');
  }
  if (hat === 'gat'){
    const K = '#1d1b22', T = '#2d2b33';
    g.rect(11, 0, 10, 7, T); g.hl(11, 20, 0, K); for (let y = 1; y < 7; y++) for (let x = 11; x <= 20; x++) if ((x + y) % 3 === 0) g.px(x, y, '#4a4852');
    g.hl(2, 29, 7, K); g.hl(3, 28, 8, '#3a3844'); g.hl(9, 22, 9, '#2a1d17');
    for (let y = 10; y <= 23; y += 2){ g.px(8, y, '#3a3844'); g.px(23, y, '#3a3844'); }
  }
  if (hat === 'beret'){ const C = sp.hatc || '#7a2030', Cd = PX.shade(C, -0.25); g.hl(10, 23, 3, C); g.hl(8, 25, 4, C); g.hl(7, 25, 5, C); g.hl(8, 23, 6, Cd); g.px(15, 2, C).px(16, 2, C); g.hl(11, 15, 3, PX.shade(C, 0.25)); }
  if (hat === 'cap'){ const C = sp.hatc || '#d2453b', Cd = PX.shade(C, -0.3); g.hl(11, 20, 3, C); g.rect(9, 4, 14, 4, C); g.hl(6, 23, 8, Cd); g.hl(12, 15, 4, PX.shade(C, 0.3)); }

  // 9) 장식·소품
  if (sp.badge){ g.rect(10, 27, 2, 2, sp.badge); g.px(11, 28, PX.shade(sp.badge, -0.3)); g.px(10, 27, PX.shade(sp.badge, 0.35)); }
  if (sp.arm){ g.rect(3, 28, 5, 2, sp.arm); g.hl(3, 7, 28, PX.shade(sp.arm, 0.25)); }
  if (sp.medal){ g.line(13, 24, 15, 28, '#c0392b'); g.line(18, 24, 16, 28, '#2f5aa8'); g.disc(15.5, 29.5, 1.6, '#f2c14b'); g.px(15, 29, '#fff3a0'); }
  if (items.includes('steth')){ g.line(12, 24, 12, 28, '#555'); g.line(19, 24, 19, 27, '#555'); g.line(12, 28, 14, 30, '#555'); g.rect(19, 28, 2, 2, '#c8ccd4'); g.px(19, 28, '#ffffff'); }
  if (items.includes('mic')){ g.rect(25, 24, 3, 3, '#9aa0a8'); g.px(25, 24, '#d8dce2'); g.vl(26, 27, 31, '#2b2b33'); g.hl(25, 27, 27, '#555'); }
  if (items.includes('book')){ g.rect(3, 25, 6, 7, '#3a6a5a'); g.vl(3, 25, 31, '#24463a'); g.hl(4, 8, 25, '#5a9a8a'); g.px(6, 28, '#f2c14b').px(7, 28, '#f2c14b'); }
  if (items.includes('bulb')){ g.disc(27, 4, 2.6, '#ffe066'); g.px(26, 3, '#fffbe0'); g.rect(26, 7, 3, 2, '#9aa0a8'); g.px(30, 2, '#fff3a0').px(24, 1, '#fff3a0').px(30, 6, '#fff3a0'); }
  if (items.includes('bolt')){ g.line(28, 0, 25, 5, '#ffe066'); g.hl(25, 28, 5, '#ffe066'); g.line(28, 5, 25, 10, '#ffe066'); g.px(27, 1, '#fffbe0'); }
  if (items.includes('flask')){ g.rect(25, 23, 2, 3, '#dff6ff'); g.rect(23, 26, 6, 5, '#7fe0a0'); g.hl(23, 28, 26, '#cfeee0'); g.px(24, 28, '#e8fff0').px(27, 29, '#5fc080'); }
  if (sp.nametag){ g.rect(19, 27, 4, 2, '#ffffff'); g.hl(20, 21, 28, '#4a7bd1'); }

  // 10) 조력자마다 한 가지 특징
  if (extra.zzz){ g.px(19, 20, '#8fd3ff'); g.vl(19, 20, 21, '#8fd3ff'); g.hl(26, 28, 1, '#ffffff'); g.px(27, 2, '#ffffff'); g.hl(26, 28, 3, '#ffffff'); g.hl(29, 30, 5, '#dfe8ff'); g.px(30, 6, '#dfe8ff'); g.hl(29, 30, 7, '#dfe8ff'); }
  if (extra.pencil){ g.line(23, 12, 27, 8, '#f2c84b'); g.px(28, 7, '#f4c8a0'); g.px(22, 13, '#ff8a80'); }
  if (extra.apple){ g.disc(19, 2, 2, '#d6453d'); g.px(18, 1, '#ff9a90'); g.px(19, -0 + 0, '#5a3a2a'); g.px(20, 0, '#4fa86b'); }
  if (extra.coffee){ g.rect(24, 26, 4, 5, '#f4f4f0'); g.hl(24, 27, 26, '#6b3b1e'); g.vl(28, 27, 29, '#f4f4f0'); g.px(25, 24, '#dcdcdc').px(26, 23, '#dcdcdc'); }
  if (extra.chalk){ g.hl(1, 6, 1, '#ffffff'); g.px(3, 0, '#ffffff'); g.px(3, 2, '#ffffff'); }
  if (extra.sparkle){ for (const [x, y] of [[2, 3], [29, 5], [3, 20]]){ g.px(x, y, '#ffe066'); g.px(x - 1, y, '#fff3a0').px(x + 1, y, '#fff3a0').px(x, y - 1, '#fff3a0').px(x, y + 1, '#fff3a0'); } }
  if (extra.cap){ g.rect(10, 1, 12, 3, '#1d1e24'); g.hl(7, 24, 4, '#1d1e24'); g.hl(8, 23, 3, '#2b2b33'); g.vl(24, 4, 9, '#f2c14b'); g.px(24, 10, '#f2c14b').px(25, 10, '#f2c14b'); }

  g.outline();
  return g;
}

// 사람이 아닌 조력자
function portraitSpecial(kind){
  const g = new Grid(32, 32);
  switch (kind){
    case 'ai': {
      const F = '#5a606c', F2 = '#8a92a0', S = '#13202a', C = '#5ff4ff';
      g.vl(16, 0, 2, F2); g.disc(16, 0.5, 1, '#ff6b6b');
      g.rect(6, 3, 20, 17, F); g.hl(7, 24, 3, F2); g.vl(6, 4, 19, F2); g.rect(8, 5, 16, 12, S);
      for (let y = 5; y < 17; y += 2) g.hl(8, 23, y, '#182a36');
      g.rect(11, 8, 3, 3, C); g.rect(18, 8, 3, 3, C); g.px(11, 8, '#e8ffff').px(18, 8, '#e8ffff');
      g.line(12, 13, 14, 14, C); g.hl(14, 18, 14, C); g.line(18, 14, 20, 13, C);
      g.px(9, 18, '#5fd36a').px(11, 18, '#ffe066').px(22, 18, '#ff6b6b');
      g.rect(13, 20, 6, 3, '#3a3f4a'); g.hl(13, 18, 21, '#4a505a');
      g.hl(7, 24, 23, F2); g.hl(4, 27, 24, F2); for (let y = 25; y < 32; y++) g.hl(3, 28, y, F2);
      g.vl(27, 25, 31, '#6a7280'); g.vl(28, 25, 31, '#6a7280'); g.rect(10, 26, 12, 5, '#3a3f4a'); g.hl(11, 20, 28, '#2a2e36');
      g.px(12, 27, C).px(14, 27, C).px(19, 27, '#ff6b6b'); g.hl(12, 19, 29, '#5a606c'); break;
    }
    case 'super': {
      g.rect(5, 1, 22, 31, '#2b2f3a'); g.rect(6, 2, 20, 29, '#3a3f4a'); g.hl(6, 25, 2, '#5a606c'); g.vl(6, 3, 30, '#4a505a');
      g.rect(8, 4, 16, 3, '#1d2026'); g.hl(9, 15, 5, '#5ff4ff'); g.px(21, 5, '#5fd36a').px(23, 5, '#ff6b6b');
      for (let y = 9; y < 29; y += 3){ g.rect(8, y, 16, 2, '#22262e'); for (let x = 9; x < 23; x += 2){ const v = hash(x, y); g.px(x, y, v > 0.82 ? '#ff6b6b' : v > 0.4 ? '#5fd36a' : '#2a3a2e'); } g.hl(19, 22, y + 1, '#555c68'); }
      g.hl(8, 23, 30, '#1d2026'); g.px(9, 30, '#5ff4ff'); break;
    }
    case 'quantum': {
      const G = '#e0b23a', Gd = '#a8801e', Gl = '#ffe28a', T = '#c8ccd4';
      g.vl(16, 0, 2, '#9aa0a8');
      const tiers = [[3, 22], [10, 18], [16, 14], [22, 10], [27, 6]];
      tiers.forEach(([y, w], i) => { g.rect(16 - w / 2, y, w, 2, G); g.hl(16 - w / 2, 16 + w / 2 - 1, y, Gl); g.hl(16 - w / 2, 16 + w / 2 - 1, y + 1, Gd);
        if (i < tiers.length - 1){ const ny = tiers[i + 1][0]; for (let k = 0; k < 4; k++){ const x = Math.round(16 - w / 2 + 2 + k * (w - 4) / 3); g.vl(x, y + 2, ny - 1, T); } } });
      g.rect(15, 29, 2, 2, G); g.disc(16, 31, 1, '#5ff4ff'); g.px(16, 31, '#e8ffff');
      g.px(4, 7, '#bff8ff').px(28, 13, '#bff8ff').px(6, 20, '#bff8ff'); break;
    }
    case 'alien': {
      const Gs = '#7fd36a', Gd = '#5aa84a', Gl = '#b4f09a';
      g.line(11, 6, 8, 1, Gd); g.line(21, 6, 24, 1, Gd); g.disc(8, 1, 1.4, '#ffe066'); g.disc(24, 1, 1.4, '#ffe066');
      g.oval(16, 12, 10, 8, Gs); g.oval(16, 20, 5, 3, Gs); g.hl(10, 14, 5, Gl); g.px(8, 8, Gl);
      g.vl(25, 9, 15, Gd); g.vl(26, 11, 14, Gd);
      for (const cx of [11, 21]){ g.oval(cx, 13, 3, 3.4, '#111116'); g.px(cx - 1, 11, '#ffffff'); g.px(cx, 12, '#9aa8ff'); }
      g.hl(15, 17, 20, Gd); g.px(14, 19, Gd).px(18, 19, Gd);
      g.rect(14, 22, 4, 2, Gd);
      g.hl(8, 23, 24, '#c8ccd4'); g.hl(5, 26, 25, '#c8ccd4'); for (let y = 26; y < 32; y++) g.hl(3, 28, y, '#c8ccd4');
      g.vl(27, 25, 31, '#9aa0a8'); g.vl(28, 26, 31, '#9aa0a8'); g.hl(3, 28, 28, '#5ff4ff'); g.disc(16, 28, 1.6, '#5ff4ff'); g.px(16, 28, '#ffffff'); break;
    }
    case 'shadow': {
      const base = portraitGrid(EXAMINER, {});
      base.recolor(Object.fromEntries(base.d.filter(Boolean).map(c => [c, c === OUT ? '#050507' : '#17171f'])));
      base.rect(11, 14, 3, 2, '#ff3b3b'); base.rect(18, 14, 3, 2, '#ff3b3b'); base.px(12, 14, '#ffb0b0').px(19, 14, '#ffb0b0');
      base.hl(13, 18, 19, '#3a0f14'); base.px(13, 18, '#3a0f14').px(18, 18, '#3a0f14');
      for (const [x, y] of [[3, 4], [27, 6], [2, 15], [29, 18]]) base.px(x, y, '#6a2aa8');
      return base;
    }
    case 'god': {
      const sp = { h:'long', hc:'#f4f4f0', beard:'#f4f4f0', mus:'#f4f4f0', e:'normal', m:'smile', top:'robe', tc:'#fbf7ea', pc:'#fbf7ea', sk:'#f7dcc0' };
      const base = portraitGrid(sp, {});
      const halo = new Grid(32, 32);
      for (let x = 9; x <= 22; x++){ halo.px(x, 0, '#ffe066'); } halo.px(8, 1, '#ffe066').px(23, 1, '#ffe066'); halo.hl(10, 21, 1, '#fff3a0');
      for (const [x0, y0, x1, y1] of [[1, 6, 5, 8], [30, 6, 26, 8], [0, 14, 4, 14], [31, 14, 27, 14], [2, 22, 5, 20], [29, 22, 26, 20]]) halo.line(x0, y0, x1, y1, '#ffe9a0');
      halo.d.forEach((v, i) => { if (v && !base.d[i]) base.d[i] = v; });
      base.d = base.d.map((v, i) => (i % 32 >= 7 && i % 32 <= 24 && Math.floor(i / 32) >= 25 && v === '#c9a04a') ? '#e0b23a' : v);
      return base;
    }
  }
  g.outline();
  return g;
}

// 조력자 번호(0부터)마다 한 가지 특징
const PORTRAIT_EXTRA = {
  '반에서 잠자는 애': { zzz: 1 }, '찍기의 신': { pencil: 1 }, '만년 재수생': { coffee: 1 }, '아이작 뉴턴': { apple: 1 },
  '천재 소년': { sparkle: 1 }, '아인슈타인': { chalk: 1 }, '노벨상 수상자': { sparkle: 1 }, '서울대생': { blush: 0 },
  '박사': { cap: 1 },
};
function portraitCanvas(i){
  const H = HELPERS[i];
  return PX.sprite('pt:' + i, () => portraitGrid(H.look, PORTRAIT_EXTRA[H.n] || {}).canvas());
}
