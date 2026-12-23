// 교실 앞모습 학생 (베타버전 25): 책상 뒤에 앉아 우리 쪽을 본다.
// 머리·몸통만 그림에 들어 있고, 팔은 Room이 따로 그린다 (컨닝 모션이 팔·눈·입을 움직인다).
// size: 0(먼 줄) 1(가운데 줄) 2(가까운 줄). 그림 맨 아래 2줄은 책상에 가려진다.
const SEAT = [
  { hw:10, hh:10, bw:14, bh:7 },
  { hw:12, hh:11, bw:16, bh:8 },
  { hw:12, hh:12, bw:18, bh:9 },
];
const SEAT_TM = 4;   // 머리 위 여백 (모자·올림머리)
const SEATC = { W: '#f8f6ee', MOUTH: '#9a3b2b', MOUTHD: '#5a1c1c', TEETH: '#ffffff', BLUSH: '#f4a0a0', GOLD: '#e0b23a' };
function seatMetrics(size){
  const S = SEAT[size], W = S.bw + 10, H = SEAT_TM + S.hh + S.bh, cx = W / 2;
  const hx = cx - S.hw / 2, ht = SEAT_TM, ey = ht + (size === 0 ? 5 : 6);
  const el = hx + (S.hw === 10 ? 2 : 3), er = hx + S.hw - (S.hw === 10 ? 4 : 5);
  return { size, W, H, cx, hx, hw: S.hw, hh: S.hh, ht, ey, my: ey + 3, el, er, bx: cx - S.bw / 2, bw: S.bw, by: ht + S.hh - 1, chin: ht + S.hh - 1 };
}
// 팔 색 (소매, 손)
function seatArmStyle(sp){
  const k = sp.sp;
  if (k === 'super' || k === 'quantum') return null;
  if (k === 'ai') return { sleeve: '#8a92a0', skin: '#c3c8cf' };
  if (k === 'alien') return { sleeve: '#c8ccd4', skin: '#7fd36a' };
  if (k === 'shadow') return { sleeve: '#16161d', skin: '#16161d' };
  if (k === 'god') return { sleeve: '#fbf7ea', skin: '#f7dcc0' };
  const top = sp.top || 'blazer';
  return { sleeve: top === 'lab' ? '#f4f4f0' : (sp.tc || '#4a6a9a'), skin: sp.sk || SKIN, band: sp.arm, stripe: top === 'track' ? '#f8f6ee' : null };
}

// 눈 하나 (x = 왼쪽 칸, y = 윗줄, 2×2). e: c 보통 / l·r·u·d 그쪽을 봄 / x 감음 / n 실눈 / z 졸림 / w 놀람 / s 반짝(빛나는 눈)
function seatEye(g, x, y, e, skD, glow){
  const E = EYE, Wt = '#ffffff';
  switch (e){
    case 'l': g.rect(x, y, 2, 2, Wt); g.vl(x, y, y + 1, E); break;
    case 'r': g.rect(x, y, 2, 2, Wt); g.vl(x + 1, y, y + 1, E); break;
    case 'u': g.rect(x, y, 2, 2, Wt); g.hl(x, x + 1, y, E); break;
    case 'd': g.hl(x, x + 1, y, skD); g.hl(x, x + 1, y + 1, E); break;
    case 'x': g.hl(x, x + 1, y + 1, E); break;
    case 'n': g.hl(x, x + 1, y + 1, E); g.hl(x, x + 1, y, skD); break;
    case 'z': g.hl(x, x + 1, y + 1, E); g.hl(x, x + 1, y, PX.shade(skD, -0.05)); break;
    case 'w': g.rect(x, y, 2, 2, Wt); g.px(x + (x % 2), y + 1, E); break;
    case 's': g.rect(x, y, 2, 2, glow || '#5ff4ff'); g.px(x + 1, y, '#ffffff'); break;
    default: g.rect(x, y, 2, 2, E); g.px(x + 1, y, Wt);
  }
}
function seatMouth(g, M, m, beardC){
  const { cx, my } = M, C = SEATC;
  switch (m){
    case 'smile': g.hl(cx - 1, cx, my, C.MOUTH); g.px(cx - 2, my - 1, C.MOUTH).px(cx + 1, my - 1, C.MOUTH); break;
    case 'grin': g.hl(cx - 2, cx + 1, my, C.TEETH); g.hl(cx - 1, cx, my + 1, C.MOUTHD); g.px(cx - 3, my - 1, C.MOUTH).px(cx + 2, my - 1, C.MOUTH); break;
    case 'frown': g.hl(cx - 1, cx, my, C.MOUTH); g.px(cx - 2, my + 1, C.MOUTH).px(cx + 1, my + 1, C.MOUTH); break;
    case 'open': case 'O': g.rect(cx - 1, my, 2, 2, C.MOUTHD); g.px(cx, my + 1, '#e86a6a'); break;
    case 'yawn': g.rect(cx - 1, my - 1, 2, 3, C.MOUTHD); g.px(cx - 1, my + 1, '#e86a6a'); break;
    case 'smirk': g.hl(cx - 1, cx, my, C.MOUTH); g.px(cx + 1, my - 1, C.MOUTH); break;
    case 'o': g.px(cx - 1, my, C.MOUTHD); break;                                     // 휘파람·오
    case 'w': g.px(cx - 2, my, C.MOUTH).px(cx - 1, my + 1, C.MOUTH).px(cx, my, C.MOUTH).px(cx + 1, my + 1, C.MOUTH); break;   // 떨리는 입
    case 'bite': g.hl(cx - 2, cx + 1, my, C.TEETH); g.hl(cx - 2, cx + 1, my + 1, C.MOUTH); break;   // 이를 꽉
    case 'none': break;
    default: g.hl(cx - 1, cx, my, beardC ? PX.shade(beardC, -0.3) : C.MOUTH);
  }
}

function seatGrid(sp, size, f){
  f = f || {};
  const M = seatMetrics(size);
  if (sp.sp) return seatSpecial(sp, size, f, M);
  const g = new Grid(M.W, M.H);
  const { hx, hw, ht, ey, my, el, er, bx, bw, by, cx, chin } = M;
  const skin = sp.sk || SKIN, skD = PX.shade(skin, -0.16), skL = PX.shade(skin, 0.2);
  const hc = sp.hc || '#2b2118', hcL = PX.shade(hc, 0.3), hcD = PX.shade(hc, -0.3);
  const light = PX.rgba(hc).slice(0, 3).reduce((a, b) => a + b, 0) > 520;
  const brow = PX.shade(hc, light ? -0.25 : -0.2);
  const tc = sp.tc || '#4a6a9a', tcD = PX.shade(tc, -0.22), tcL = PX.shade(tc, 0.18);
  const H = sp.h || 'short', top = sp.top || 'blazer', hat = sp.hat, items = sp.items || [];
  const W = SEATC.W, G = SEATC.GOLD;

  // 1) 뒷머리 (몸 뒤)
  if (H === 'long') g.rect(hx - 1, ht + 2, hw + 2, M.H - ht - 2, hcD);
  if (H === 'wig') g.rect(hx - 3, ht + 1, hw + 6, by + 4 - ht, hcD);
  if (H === 'franklin') g.rect(hx - 2, ht + 3, hw + 4, by + 2 - ht - 2, hcD);
  if (H === 'pony'){ g.rect(hx + hw, ht + 2, 2, 7, hc); g.vl(hx + hw + 1, ht + 3, ht + 8, hcD); g.px(hx + hw, ht + 2, '#e84a6a').px(hx + hw + 1, ht + 2, '#e84a6a'); }
  if (H === 'twin'){ for (const x0 of [hx - 3, hx + hw + 1]){ g.rect(x0, ht + 3, 2, 7, hc); g.vl(x0 + 1, ht + 4, ht + 9, hcD); g.px(x0, ht + 3, '#e84a6a').px(x0 + 1, ht + 3, '#e84a6a'); } }
  if (H === 'wild'){ g.rect(hx - 3, ht - 1, hw + 6, 8, hc); g.rect(hx - 2, ht - 3, hw + 4, 2, hc); g.px(hx - 4, ht + 2, hc).px(hx + hw + 3, ht + 3, hc).px(hx - 4, ht + 5, hc).px(hx + hw + 3, ht, hc); }

  // 2) 몸통·옷 (by 줄은 턱에 가운데가 가려진다)
  const coat = top === 'lab' ? '#f4f4f0' : tc, coatD = top === 'lab' ? '#cfd0ca' : tcD;
  for (let y = by; y < M.H; y++) g.hl(bx, bx + bw - 1, y, coat);
  g.clr(bx, by).clr(bx + bw - 1, by);
  g.vl(bx + bw - 1, by + 1, M.H - 1, coatD); g.vl(bx + bw - 2, by + 2, M.H - 1, PX.shade(coat, -0.1));
  g.hl(bx + 1, bx + 3, by, PX.shade(coat, 0.15));
  const vNeck = (inner) => { g.hl(cx - 2, cx + 1, by + 1, inner); g.px(cx - 2, by + 2, inner).px(cx + 1, by + 2, inner); g.px(cx - 1, by + 2, inner).px(cx, by + 2, inner); g.px(cx - 1, by + 3, inner).px(cx, by + 3, inner);
    g.px(cx - 3, by + 1, coatD).px(cx - 3, by + 2, coatD).px(cx - 2, by + 3, coatD).px(cx + 2, by + 1, coatD).px(cx + 2, by + 2, coatD).px(cx + 1, by + 3, coatD); };
  const tie = c => { if (!c) return; g.px(cx - 1, by + 1, PX.shade(c, 0.2)).px(cx, by + 1, PX.shade(c, 0.2)); for (let y = by + 2; y < M.H; y++){ g.px(cx - 1, y, c); g.px(cx, y, PX.shade(c, -0.15)); } };
  switch (top){
    case 'blazer': vNeck(W); tie(sp.tie); g.px(bx + bw - 4, by + 3, G); break;
    case 'suit': vNeck(sp.tie ? W : PX.shade(W, -0.06)); tie(sp.tie); break;
    case 'shirt': g.px(cx - 2, by + 1, W).px(cx + 1, by + 1, W).px(cx - 3, by + 1, W).px(cx + 2, by + 1, W); if (sp.tie) tie(sp.tie); else { g.px(cx - 1, by + 1, skD).px(cx, by + 1, skD); for (let y = by + 3; y < M.H; y += 2) g.px(cx, y, tcD); } g.rect(bx + bw - 5, by + 3, 2, 2, tcD); break;
    case 'tshirt': g.hl(cx - 2, cx + 1, by + 1, tcD); g.hl(cx - 1, cx, by + 1, skD); g.hl(bx + 3, bx + bw - 4, by + 4, tcL); break;
    case 'hoodie': g.hl(bx + 2, bx + bw - 3, by, tcD); g.hl(cx - 3, cx + 2, by + 1, tcD); g.hl(cx - 1, cx, by + 1, skD);
      g.vl(cx - 2, by + 2, by + 4, '#ececec'); g.vl(cx + 1, by + 2, by + 4, '#ececec'); g.hl(cx - 4, cx + 3, by + 6, tcD); break;
    case 'track': g.px(cx - 2, by + 1, W).px(cx + 1, by + 1, W); g.vl(cx - 1, by + 1, M.H - 1, W); break;
    case 'lab': { const sh = sp.pc && sp.pc !== '#3a3f4a' ? sp.pc : '#7fa8d8'; vNeck(sh); g.px(bx + bw - 4, by + 3, '#2f5aa8').px(bx + bw - 5, by + 3, '#d6453d'); g.hl(bx + bw - 6, bx + bw - 3, by + 4, '#cfd0ca'); break; }
    case 'cardigan': vNeck(W); g.px(cx - 1, by + 4, '#e8e0c8'); g.px(cx - 1, by + 6, '#e8e0c8'); break;
    case 'robe': g.px(cx - 1, by + 1, skD).px(cx, by + 1, skD); g.px(cx - 2, by + 1, '#c9a04a').px(cx - 1, by + 2, '#c9a04a').px(cx + 1, by + 1, '#c9a04a').px(cx, by + 2, '#c9a04a'); g.vl(cx - 1, by + 3, M.H - 1, '#c9a04a'); break;
    case 'toga': { const F = PX.shade(tc, -0.12); g.line(bx + 2, by + 1, cx + 3, by + 6, F); g.line(bx + 1, by + 4, cx, by + 7, F); g.rect(bx + bw - 4, by + 1, 3, 2, skin); break; }
    case 'hanbok': g.line(cx - 3, by + 1, cx + 2, by + 4, W); g.line(cx - 3, by + 2, cx + 1, by + 4, W); g.px(cx - 1, by + 1, skD).px(cx, by + 1, skD); g.px(cx + 2, by + 5, '#5a3a2a').px(cx + 3, by + 6, '#5a3a2a').px(cx + 1, by + 6, '#5a3a2a'); break;
    case 'royal': g.px(cx - 2, by + 1, '#e8e0c8').px(cx + 1, by + 1, '#e8e0c8'); g.disc(cx - 0.5, by + 3.5, 1.7, G); g.px(cx - 1, by + 3, '#c03a2c').px(cx, by + 4, '#c03a2c'); g.px(bx + 2, by + 2, G).px(bx + bw - 3, by + 2, G); break;
    case 'coat': g.rect(cx - 1, by + 1, 2, 2, W); g.px(cx - 2, by + 1, '#dcd8cc').px(cx + 1, by + 1, '#dcd8cc'); g.px(cx - 1, by + 3, '#dcd8cc'); for (const y of [by + 3, by + 5]){ g.px(cx - 3, y, G); g.px(cx + 2, y, G); } break;
    case 'dress': g.hl(cx - 2, cx + 1, by + 1, W); g.px(cx - 3, by + 1, W).px(cx + 2, by + 1, W); g.px(cx - 1, by + 2, '#c0c0c0'); break;
    case 'silver': g.hl(bx, bx + bw - 1, by + 3, '#5ff4ff'); g.vl(cx - 1, by + 1, M.H - 1, '#5ff4ff'); g.px(cx - 1, by + 3, '#e8ffff'); break;
  }
  if (sp.medal){ g.line(cx - 2, by + 1, cx - 1, by + 3, '#c0392b'); g.line(cx + 1, by + 1, cx, by + 3, '#2f5aa8'); g.rect(cx - 1, by + 4, 2, 2, '#f2c14b'); g.px(cx - 1, by + 4, '#fff3a0'); }
  if (sp.badge){ g.rect(bx + 3, by + 2, 2, 2, sp.badge); g.px(bx + 3, by + 2, PX.shade(sp.badge, 0.35)); }
  if (sp.nametag){ g.rect(cx + 2, by + 2, 3, 2, '#ffffff'); g.px(cx + 3, by + 3, '#4a7bd1'); }
  if (items.includes('steth')){ g.vl(cx - 3, by + 1, by + 3, '#555'); g.vl(cx + 2, by + 1, by + 3, '#555'); g.px(cx + 2, by + 4, '#c8ccd4'); }

  // 3) 얼굴
  g.hl(hx + 1, hx + hw - 2, ht, skin);
  for (let y = ht + 1; y <= chin; y++){ const ins = y === chin ? 1 : 0; g.hl(hx + ins, hx + hw - 1 - ins, y, skin); }
  g.vl(hx + hw - 1, ey, chin - 1, skD); g.px(hx + hw - 2, chin, skD);
  g.px(hx + 1, ey - 1, skL);
  g.px(hx - 1, ey, skin).px(hx - 1, ey + 1, skD).px(hx + hw, ey, skin).px(hx + hw, ey + 1, skD);   // 귀

  // 4) 눈 (f.e가 있으면 모션이 정한 눈)
  let e = sp.e || 'normal';
  const look = f.e;
  const nat = { normal:'c', dots:'c', side:'l', narrow:'n', sleepy:'z', tired:'c', angry:'c', wide:'w', glasses:'c', none:null }[e];
  const special = e === 'shades' || e === 'visor' || e === 'goggle';
  if (!special){
    const ee = look || nat;
    if (ee){ seatEye(g, el, ey, ee, skD, f.glow); seatEye(g, er, ey, ee, skD, f.glow); }
    if (e === 'tired' && !look){ g.hl(el, el + 1, ey + 2, '#c4a0c0'); g.hl(er, er + 1, ey + 2, '#c4a0c0'); }
  } else if (e === 'shades'){
    g.rect(el - 1, ey, 4, 2, '#16161c'); g.rect(er - 1, ey, 4, 2, '#16161c'); g.hl(el + 2, er - 1, ey, '#16161c'); g.px(el - 1, ey, '#7a8aa0').px(er - 1, ey, '#7a8aa0');
  } else if (e === 'visor'){
    g.rect(hx, ey - 1, hw, 3, '#2fc8e0'); g.hl(hx, hx + hw - 1, ey - 1, '#bff8ff');
    const o = look === 'l' ? -1 : look === 'r' ? 1 : 0;
    g.px(el + 1 + o, ey, '#e8ffff').px(er + o, ey, '#e8ffff');
  } else if (e === 'goggle'){ g.rect(hx - 1, ey - 1, hw + 2, 3, '#1b1d22'); g.rect(el, ey, 2, 1, '#6fd3ff'); g.rect(er, ey, 2, 1, '#6fd3ff'); }
  // 눈썹 (가운데·가까운 줄만, 앞머리에 가리지 않는 곳)
  const bt = f.b || (e === 'angry' || sp.brow ? 'angry' : (e === 'tired' || e === 'sleepy') ? 'worry' : '');
  if (!special){
    const by_ = ey - 2, bp = (x, y) => { if (g.get(x, y) === skin || g.get(x, y) === skL) g.px(x, y, brow); };
    if (size === 0){ if (bt === 'angry'){ g.px(el + 1, ey - 1, brow); g.px(er, ey - 1, brow); } if (bt === 'worry'){ g.px(el, ey - 1, brow); g.px(er + 1, ey - 1, brow); } }
    else if (bt === 'angry'){ bp(el, by_); bp(el + 1, by_ + 1); bp(er, by_ + 1); bp(er + 1, by_); }
    else if (bt === 'worry'){ bp(el, by_ + 1); bp(el + 1, by_); bp(er, by_); bp(er + 1, by_ + 1); }
    else if (bt === 'up'){ bp(el, by_ - 1); bp(el + 1, by_ - 1); bp(er, by_ - 1); bp(er + 1, by_ - 1); }
    else { bp(el, by_); bp(el + 1, by_); bp(er, by_); bp(er + 1, by_); }
  }
  // 안경: 윗테는 진하게, 아랫테는 렌즈 빛으로 밝게 (눈이 테에 묻히지 않게)
  const specs = (fc, lens) => {
    g.hl(el - 1, el + 2, ey - 1, fc); g.hl(er - 1, er + 2, ey - 1, fc);
    g.vl(el - 1, ey, ey + 1, fc); g.vl(er + 2, ey, ey + 1, fc);
    g.hl(el - 1, el + 2, ey + 2, lens); g.hl(er - 1, er + 2, ey + 2, lens);
    g.px(hx - 1, ey - 1, fc).px(hx + hw, ey - 1, fc);
  };
  if (e === 'glasses') specs(sp.gc || '#3a3a44', '#bcd6ee');
  if (f.glasses) specs(f.glasses, '#bff8ff');   // 모션이 씌우는 안경 (AI 안경)

  // 5) 볼·수염·입
  if (sp.blush || f.blush){ g.px(el - 1, my - 1, SEATC.BLUSH); g.px(er + 2, my - 1, SEATC.BLUSH); }
  if (size === 2) g.px(cx, ey + 2, skD);
  if (sp.beard){
    const bd = sp.beard, bdD = PX.shade(bd, light ? -0.18 : -0.25);
    g.vl(hx, ey + 1, chin, bd); g.vl(hx + hw - 1, ey + 1, chin, bdD);
    for (let y = my - 1; y <= chin; y++){ const ins = y === chin ? 1 : 0; g.hl(hx + ins, hx + hw - 1 - ins, y, y === my - 1 ? (g.get(hx + 2, y) ? bd : bd) : bd); }
    g.hl(hx + 1, hx + hw - 2, chin + 1, bd); g.hl(hx + 2, hx + hw - 3, chin + 2, bd); g.hl(cx - 2, cx + 1, chin + 3, bdD);
    g.px(el - 1, my - 1, skin).px(er + 2, my - 1, skin);   // 볼
    g.hl(cx - 1, cx, my, SEATC.MOUTHD);
    if (f.m) seatMouth(g, M, f.m, bd);
  } else seatMouth(g, M, f.m || sp.m || 'flat');
  if (sp.mus){ const m = sp.mus; g.hl(cx - 2, cx + 1, my - 1, m); g.px(cx - 3, my, m).px(cx + 2, my, m); }
  if (sp.stubble) for (let y = my - 1; y <= chin; y++) for (let x = hx + 1; x < hx + hw - 1; x++) if ((x + y) % 2 === 0 && g.get(x, y) === skin) g.px(x, y, '#c4a084');
  if (items.includes('mic')){ g.line(hx + hw, ey + 1, cx + 2, my, '#3a3a44'); g.px(cx + 2, my, '#9aa0a8'); }

  // 6) 앞머리
  const cap = (c) => { g.hl(hx + 2, hx + hw - 3, ht - 1, c); g.hl(hx, hx + hw - 1, ht, c); g.hl(hx - 1, hx + hw, ht + 1, c); g.hl(hx - 1, hx + hw, ht + 2, c); g.px(hx, ht - 0, c); };
  const shine = () => { g.hl(hx + 1, hx + 3, ht, hcL); g.px(hx + 2, ht - 1, hcL); };
  const sides = (y1) => { g.vl(hx - 1, ht + 3, y1, hc); g.vl(hx + hw, ht + 3, y1, hcD); g.px(hx + hw, ht + 1, hcD).px(hx + hw, ht + 2, hcD); };
  const fringe = (cols, y = ht + 3) => cols.forEach(i => g.px(hx + i, y, hc));
  const all = n => Array.from({ length: n }, (_, i) => i);
  switch (H){
    case 'short': cap(hc); sides(ey - 1); fringe(all(hw).filter(i => i !== 3 && i !== hw - 4)); fringe([0, hw - 1], ht + 4); shine(); break;
    case 'messy': cap(hc); sides(ey); fringe(all(hw)); fringe([0, 1, 4, hw - 3, hw - 1], ht + 4);
      [[2, -2], [5, -2], [hw - 3, -2], [-2, 1], [hw + 1, 2], [-2, 4]].forEach(([x, y]) => g.px(hx + x, ht + y, hc)); shine(); break;
    case 'slick': cap(hc); sides(ey - 1); fringe(all(Math.ceil(hw / 2) + 1)); fringe([0, 1], ht + 4); g.line(hx + 2, ht + 1, hx + hw - 3, ht, hcL); g.px(hx + Math.ceil(hw / 2) + 1, ht + 1, hcD); break;
    case 'bob': case 'curly': case 'long': {
      cap(hc); fringe(all(hw).filter(i => i !== 2 && i !== hw - 3)); fringe(all(hw).filter(i => i % 3 === 0), ht + 4);
      const end = H === 'long' ? by + 4 : chin;
      g.rect(hx - 1, ht + 3, 2, end - ht - 2, hc); g.rect(hx + hw - 1, ht + 3, 2, end - ht - 2, hc); g.vl(hx + hw, ht + 3, end, hcD);
      if (H === 'curly') [[-2, 4], [-2, 7], [hw + 1, 4], [hw + 1, 7], [1, -2], [5, -2], [hw - 2, -2]].forEach(([x, y]) => g.px(hx + x, ht + y, hc));
      shine(); break;
    }
    case 'pony': case 'twin': cap(hc); sides(ey); fringe(all(hw).filter(i => i < 4 || i > hw - 4)); fringe([0, hw - 1], ht + 4); shine(); break;
    case 'bun': cap(hc); sides(ey - 1); fringe(all(hw).filter(i => i < 3 || i > hw - 3)); g.rect(cx - 2, ht - 3, 4, 2, hc); g.hl(cx - 1, cx, ht - 3, hcL); g.hl(cx - 2, cx + 1, ht - 1, hcD); shine(); break;
    case 'bald': g.hl(hx + 2, hx + hw - 3, ht - 1, skin); g.hl(hx, hx + hw - 1, ht + 1, skin); g.hl(hx, hx + hw - 1, ht + 2, skin); g.px(hx + 2, ht, '#fff6ea').px(hx + 3, ht, '#fff6ea'); g.vl(hx + hw - 1, ht + 1, ey - 1, skD);
      g.rect(hx - 1, ht + 3, 2, 3, hc); g.rect(hx + hw - 1, ht + 3, 2, 3, hc); break;
    case 'buzz': { const c = hcD; g.hl(hx + 1, hx + hw - 2, ht, c); g.hl(hx, hx + hw - 1, ht + 1, c); g.px(hx, ht + 2, c).px(hx + hw - 1, ht + 2, c); for (let x = hx + 1; x < hx + hw - 1; x += 2) g.px(x, ht + (x % 2), hc); g.hl(hx + 2, hx + hw - 3, ht - 1, c); break; }
    case 'wild': cap(hc); fringe(all(hw).filter(i => i % 2 === 0)); g.rect(hx - 3, ht + 3, 2, 4, hc); g.rect(hx + hw + 1, ht + 3, 2, 4, hc); g.hl(hx + 1, hx + 4, ht - 2, hcL); g.px(hx + hw - 2, ht - 1, hcL); break;
    case 'wig': cap(hc); g.hl(hx + 1, hx + hw - 2, ht, hcL);
      for (const x0 of [hx - 3, hx + hw]) for (let y = ht + 2; y <= by + 3; y++) g.hl(x0, x0 + 2, y, (y - ht) % 3 === 0 ? hcL : (y - ht) % 3 === 2 ? hcD : hc); break;
    case 'franklin': g.hl(hx + 2, hx + hw - 3, ht - 1, skin); g.hl(hx, hx + hw - 1, ht + 1, skin); g.hl(hx, hx + hw - 1, ht + 2, skin); g.px(hx + 2, ht, '#fff6ea'); g.vl(hx + hw - 1, ht + 1, ey - 1, skD);
      g.rect(hx - 2, ht + 2, 2, by + 2 - ht - 1, hc); g.rect(hx + hw, ht + 2, 2, by + 2 - ht - 1, hc); g.vl(hx - 2, ht + 2, by + 2, hcL); break;
    case 'topknot': cap(hc); sides(ey - 1); g.rect(cx - 1, ht - 3, 2, 2, hc); g.hl(cx - 2, cx + 1, ht - 1, '#3a2a1a'); g.px(cx - 1, ht - 3, hcL); break;
    case 'none': break;
  }
  if (sp.band){ g.hl(hx - 1, hx + hw, ht + 2, sp.band); g.px(hx + hw + 1, ht + 3, sp.band).px(hx + hw + 2, ht + 4, sp.band); }

  // 7) 모자
  if (hat === 'cap'){
    const C = sp.hatc || '#d2453b', Cd = PX.shade(C, -0.3), CL = PX.shade(C, 0.3);
    g.hl(hx + 1, hx + hw - 2, ht - 2, C); g.hl(hx, hx + hw - 1, ht - 1, C); g.rect(hx - 1, ht, hw + 2, 3, C);
    g.hl(hx + 1, hx + 3, ht - 1, CL); g.hl(cx - 1, cx, ht, '#f4f4f0');
    g.hl(hx - 2, hx + hw + 1, ht + 3, Cd); g.hl(hx - 1, hx + hw, ht + 3, PX.shade(C, -0.15));
    g.px(hx - 1, ht + 4, hc).px(hx + hw, ht + 4, hc);
  }
  if (hat === 'ikseon'){
    const K = '#1d1b22', K2 = '#3a3844';
    g.rect(hx - 1, ht - 1, hw + 2, 4, K); g.rect(cx - 3, ht - 3, 6, 2, K); g.hl(cx - 2, cx + 1, ht - 3, K2); g.hl(hx, hx + hw - 1, ht, K2);
    g.rect(hx - 4, ht - 2, 3, 2, K); g.rect(hx + hw + 1, ht - 2, 3, 2, K);
    g.hl(hx - 1, hx + hw, ht + 2, G);
  }
  if (hat === 'gat'){
    const K = '#1d1b22', T = '#2d2b33';
    g.rect(hx + 2, ht - 3, hw - 4, 3, T); g.hl(hx + 2, hx + hw - 3, ht - 3, K); for (let x = hx + 3; x < hx + hw - 2; x += 2) g.px(x, ht - 2, '#4a4852');
    g.hl(hx - 4, hx + hw + 3, ht, K); g.hl(hx - 3, hx + hw + 2, ht + 1, '#3a3844'); g.hl(hx, hx + hw - 1, ht + 2, '#2a1d17');
    for (let y = ey + 1; y <= chin; y += 2){ g.px(hx - 1, y, '#3a3844'); g.px(hx + hw, y, '#3a3844'); }
  }
  if (hat === 'beret'){ const C = sp.hatc || '#7a2030'; g.rect(hx - 1, ht - 2, hw + 2, 3, C); g.hl(hx, hx + hw - 2, ht - 3, C); g.px(cx, ht - 4, C); g.px(hx + hw + 1, ht, C); g.hl(hx - 1, hx + hw, ht + 1, PX.shade(C, -0.25)); g.hl(hx + 1, hx + 3, ht - 2, PX.shade(C, 0.25)); }
  if (f.hat === 'foil'){   // 텔레파시 모자 (모션)
    g.hl(hx + 1, hx + hw - 2, ht - 2, '#c8ccd4'); g.rect(hx - 1, ht - 1, hw + 2, 3, '#dfe3ea'); g.hl(hx - 1, hx + hw, ht + 2, '#9aa0a8'); for (let x = hx; x < hx + hw; x += 3) g.px(x, ht, '#ffffff');
    g.vl(cx - 1, ht - 4, ht - 3, '#9aa0a8');
  }
  if (f.hat === 'band'){   // 뇌파 수신기 머리띠 (모션)
    g.hl(hx - 1, hx + hw, ht + 1, '#3a3f4a'); g.px(hx - 1, ht + 1, '#5fd36a').px(hx + hw, ht + 1, '#5fd36a'); g.vl(hx + 1, ht - 3, ht, '#3a3f4a'); g.vl(hx + hw - 2, ht - 3, ht, '#3a3f4a');
  }
  g.outline();
  return g;
}

// 사람이 아닌 조력자
function seatSpecial(sp, size, f, M){
  const k = sp.sp, g = new Grid(M.W, M.H);
  const { hx, hw, ht, ey, my, el, er, bx, bw, by, cx, chin } = M;
  const lk = f.e;
  if (k === 'shadow'){
    const base = seatGrid(EXAMINER, size, Object.assign({}, f, { e: null }));
    base.recolor(Object.fromEntries(base.d.filter(Boolean).map(c => [c, c === OUT ? '#050507' : '#16161d'])));
    const o = lk === 'l' ? -1 : lk === 'r' ? 1 : 0;
    base.px(el + 1 + o, ey, '#ff3b3b').px(er + o, ey, '#ff3b3b');
    return base;
  }
  if (k === 'god'){
    const base = seatGrid({ b:'a', h:'long', hc:'#f4f4f0', beard:'#f4f4f0', m:'smile', top:'robe', tc:'#fbf7ea', pc:'#fbf7ea', sk:'#f7dcc0' }, size, f);
    return base;
  }
  if (k === 'ai'){
    const Gy = '#9aa0a8', GyL = '#c3c8cf', GyD = '#6a7280';
    g.rect(bx, by, bw, M.H - by, '#8a92a0'); g.vl(bx + bw - 1, by, M.H - 1, GyD); g.rect(cx - 4, by + 1, 8, 6, '#3a3f4a');
    g.rect(hx - 1, ht, hw + 2, M.hh - 1, Gy); g.hl(hx, hx + hw - 1, ht, GyL); g.vl(hx + hw, ht + 1, chin - 1, GyD);
    g.rect(hx, ey - 1, hw, 4, '#1d2a35');
    const o = lk === 'l' ? -1 : lk === 'r' ? 1 : 0, ec = lk === 'x' ? '#2a6a75' : '#5ff4ff';
    g.rect(el + o, ey, 2, lk === 'x' ? 1 : 2, ec); g.rect(er + o, ey, 2, lk === 'x' ? 1 : 2, ec);
    g.hl(cx - 2, cx + 1, my + 1, '#5b6068');
    g.px(hx - 2, ey, '#5b6068').px(hx + hw + 1, ey, '#5b6068');
    g.vl(cx - 1, ht - 3, ht - 1, Gy); g.px(cx - 1, ht - 4, '#ff6b6b');
    g.outline(); return g;
  }
  if (k === 'super'){
    g.rect(hx - 3, ht - 2, hw + 6, M.H - ht + 2, '#2b2f3a'); g.rect(hx - 2, ht - 1, hw + 4, M.H - ht, '#3a3f4a');
    for (let y = ht; y < M.H - 1; y += 2) for (let x = hx - 1; x < hx + hw + 1; x += 2){ const on = hash(x, y) > 0.45; g.px(x, y, on ? (hash(x, y) > 0.8 ? '#ff6b6b' : '#5fd36a') : '#22262e'); }
    g.hl(hx - 2, hx + hw + 1, ht - 1, '#5a606c');
    g.outline(); return g;
  }
  if (k === 'quantum'){
    const Gd = '#e0b23a', GD = '#a8801e';
    g.vl(cx - 1, 0, ht, '#9aa0a8');
    const tiers = [[ht + 1, hw + 2], [ht + 5, hw], [ht + 9, hw - 4], [ht + 13, 4]];
    for (const [y, w] of tiers){ if (y + 2 >= M.H) continue; g.rect(cx - w / 2, y, w, 2, Gd); g.hl(cx - w / 2, cx + w / 2 - 1, y + 1, GD); }
    for (const y of [ht + 3, ht + 7, ht + 11]) for (const x of [cx - 4, cx - 2, cx + 1, cx + 3]) if (y + 1 < M.H) g.vl(x, y, y + 1, '#c8ccd4');
    g.outline(); return g;
  }
  if (k === 'alien'){
    const Gs = '#7fd36a', Gd = '#5aa84a';
    g.rect(bx, by + 1, bw, M.H - by - 1, '#c8ccd4'); g.hl(bx, bx + bw - 1, by + 3, '#5ff4ff'); g.vl(bx + bw - 1, by + 1, M.H - 1, '#9aa0a8');
    g.oval(cx - 0.5, ht + M.hh / 2 - 1, hw / 2 + 1, M.hh / 2, Gs); g.vl(hx + hw, ht + 2, chin - 2, Gd);
    const o = lk === 'l' ? -1 : lk === 'r' ? 1 : 0;
    g.rect(el - 1, ey - 1, 3, 3, '#111'); g.rect(er, ey - 1, 3, 3, '#111'); g.px(el - 1 + (o > 0 ? 2 : 0), ey - 1, '#ffffff'); g.px(er + (o > 0 ? 2 : 0), ey - 1, '#ffffff');
    if (lk === 'x'){ g.rect(el - 1, ey - 1, 3, 2, Gs); g.rect(er, ey - 1, 3, 2, Gs); }
    g.hl(cx - 1, cx, my, Gd);
    g.vl(hx + 1, ht - 3, ht, Gd); g.vl(hx + hw - 2, ht - 3, ht, Gd); g.px(hx + 1, ht - 4, '#ffe066').px(hx + hw - 2, ht - 4, '#ffe066');
    g.outline(); return g;
  }
  return seatGrid({ b:'a' }, size, f);
}

function seatKey(f){ return f ? [f.e || '', f.m || '', f.b || '', f.glow || '', f.glasses || '', f.hat || '', f.blush ? 1 : ''].join('|') : ''; }
function seatCanvas(sp, size, f){ return PX.sprite('st:' + JSON.stringify(sp) + ':' + size + ':' + seatKey(f), () => seatGrid(sp, size, f).canvas()); }

// 엎드려 자는 머리 (정수리가 보인다)
function seatSleepHead(sp, size){
  return PX.sprite('sth:' + JSON.stringify(sp) + ':' + size, () => {
    const M = seatMetrics(size), w = M.hw + 2, h = M.hh - 3, g = new Grid(w + 2, h + 2);
    const hc = sp.hc || '#2b2118', skin = sp.sk || SKIN;
    g.oval(w / 2 + 0.5, h / 2 + 0.5, w / 2, h / 2, hc);
    g.hl(3, w - 2, h, PX.shade(hc, -0.2));
    g.px(1, Math.round(h / 2) + 1, skin).px(w, Math.round(h / 2) + 1, skin);      // 귀
    g.hl(3, 5, 2, PX.shade(hc, 0.3)); g.px(Math.round(w / 2) + 1, 1, PX.shade(hc, -0.3));   // 가르마
    [[2, 0], [w - 2, 1], [Math.round(w / 2), 0]].forEach(([x, y]) => g.px(x, y, hc));
    g.outline(); return g.canvas();
  });
}
