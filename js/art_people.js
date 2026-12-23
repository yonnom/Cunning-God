// 사람 그리기: 앞모습(감독관·조력자 초상·스토리), 뒷모습(교실 학생)
// 앞모습 칸: 22×40, 발끝이 맨 아래 줄.

const SKIN = '#f3c9a0';
const EYE = '#2a1d17';
const MOUTH = '#8a3b2b';
const BUILD = {
  a: { hy:5,  ty:15, tb:25, tx0:6, tx1:15, ax0:4, ax1:16, armEnd:23, lx:[7,12], lw:3 },
  t: { hy:10, ty:20, tb:28, tx0:7, tx1:14, ax0:5, ax1:15, armEnd:26, lx:[8,12], lw:2 },
  k: { hy:16, ty:25, tb:31, tx0:7, tx1:14, ax0:5, ax1:15, armEnd:29, lx:[8,12], lw:2 },
};

// 주인공: 빨간 모자 + 남색 후드. (베타버전 32: 엔딩에서 이 얼굴은 가면이고, 진짜 얼굴은 scenes.js의 TRUE_FACE)
const PROTAG = { b:'t', h:'short', hc:'#2b2118', hat:'cap', hatc:'#d2453b', m:'flat', top:'hoodie', tc:'#2f3f6a', pc:'#3a3f4a' };
const MOM_A = { b:'a', h:'bun', hc:'#2b2118', m:'flat', top:'suit', tc:'#6a2a34', pc:'#3a2a2e', skirt:1, items:['keys'] };
const MOM_B = { b:'a', h:'bob', hc:'#2b2118', m:'smile', top:'apron', tc:'#4a6a9a', pc:'#4a6a9a', skirt:1 };
const EXAMINER = { b:'a', h:'slick', hc:'#111', m:'grin', top:'suit', tc:'#1a1a20', tie:'#7a1a1a', pc:'#1a1a20' };

function personGrid(sp, fr = 0){
  if (sp.sp) return specialGrid(sp.sp, fr);
  const B = BUILD[sp.b || 'a'];
  const g = new Grid(22, 40);
  const { hy, ty, tb } = B;
  const skin = sp.sk || SKIN, skinD = PX.shade(skin, -0.14);
  const hc = sp.hc || '#2b2118', hcL = PX.shade(hc, 0.28), hcD = PX.shade(hc, -0.28);
  const tc = sp.tc || '#4a6a9a', tcD = PX.shade(tc, -0.22);
  const pc = sp.pc || '#3a3f4a';
  const top = sp.top || 'blazer';
  const items = sp.items || [];
  const back = !!sp.back;                 // 뒷모습(칠판 쪽을 보는 감독관, 검증용)
  const pose = back ? '' : fr === 2 ? 'point' : (sp.pose || '');
  const longCoat = ['trench','lab','robe','toga','royal','hanbok','dress','coat','apron'].includes(top);

  // 1) 뒤쪽 머리·가방
  if (sp.h === 'long') g.rect(6, hy+1, 10, sp.hl || 12, hcD);
  if (sp.h === 'wig') g.rect(5, hy+1, 12, 11, hcD);
  if (sp.h === 'twin'){ g.rect(4, hy+3, 2, 6, hc); g.rect(16, hy+3, 2, 6, hc); g.px(4, hy+3, '#e84a6a').px(17, hy+3, '#e84a6a'); }
  if (sp.h === 'pony') g.rect(15, hy+2, 2, 6, hc);
  if (items.includes('bag')) g.rect(B.tx0-1, ty, B.tx1-B.tx0+3, 6, '#f2c84b');

  // 2) 다리·신발
  const legTop = tb + 1;
  for (const lx of B.lx){
    if (sp.b === 'k' && !sp.skirt){
      g.rect(lx, legTop, B.lw, 2, pc); g.rect(lx, legTop+2, B.lw, 37-legTop-2, skin); g.hl(lx, lx+B.lw-1, 37, '#f4f4f0');
    } else if (sp.skirt){
      g.rect(lx, legTop, B.lw, 38-legTop, skin); g.hl(lx, lx+B.lw-1, 36, '#f4f4f0'); g.hl(lx, lx+B.lw-1, 37, '#f4f4f0');
    } else g.rect(lx, legTop, B.lw, 38-legTop, pc);
    g.rect(lx < 10 ? lx-1 : lx, 38, B.lw+1, 2, '#3a2a22');
  }
  if (sp.skirt && !longCoat){
    const sh = sp.b === 'a' ? 5 : 4;
    g.rect(B.tx0, legTop, B.tx1-B.tx0+1, sh, pc); g.hl(B.tx0-1, B.tx1+1, legTop+sh-1, pc);
  }

  // 3) 몸통
  g.rect(B.tx0, ty, B.tx1-B.tx0+1, tb-ty+1, tc);
  g.vl(B.tx1, ty, tb, tcD);
  if (longCoat){
    const ext = (top === 'robe' || top === 'toga' || top === 'royal' || top === 'dress' || top === 'apron' || top === 'hanbok') ? 37 - tb : (sp.b === 'a' ? 6 : 4);
    const flare = (top === 'dress' || top === 'robe' || top === 'royal' || top === 'apron') ? 1 : 0;
    g.rect(B.tx0-flare, tb+1, B.tx1-B.tx0+1+flare*2, ext, tc); g.vl(B.tx1+flare, tb+1, tb+ext, tcD);
    if (top === 'trench' || top === 'lab' || top === 'coat') g.vl(10, tb+1, tb+ext, tcD);
  }
  if (top === 'smock') g.rect(B.tx0-1, tb-2, B.tx1-B.tx0+3, 3, tc);
  const W = '#f4f4f0';
  if (!back) switch (top){
    case 'blazer': case 'suit':
      g.hl(9, 12, ty, W); g.hl(10, 11, ty+1, W);
      if (sp.tie){ g.vl(10, ty+1, ty+5, sp.tie).vl(11, ty+1, ty+5, sp.tie); g.px(10, ty+1, PX.shade(sp.tie, .25)); }
      else g.rect(10, ty+2, 2, 2, W);
      g.px(9, ty+1, tcD).px(12, ty+1, tcD).px(9, ty+2, tcD).px(12, ty+2, tcD);
      if (top === 'blazer') g.px(12, ty+6, '#e0b23a');
      break;
    case 'shirt':
      g.px(9, ty, W).px(12, ty, W).px(10, ty+3, tcD).px(10, ty+6, tcD);
      if (sp.tie){ g.vl(10, ty+1, ty+5, sp.tie).vl(11, ty+1, ty+5, sp.tie); g.px(9, ty+1, sp.tie); }
      break;
    case 'tshirt': g.px(10, ty, skin).px(11, ty, skin); break;
    case 'hoodie':
      g.hl(8, 13, ty, tcD); g.px(9, ty+1, '#e8e8e8').px(12, ty+1, '#e8e8e8').px(9, ty+2, '#e8e8e8').px(12, ty+2, '#e8e8e8');
      g.hl(B.tx0+1, B.tx1-1, tb-2, tcD); break;
    case 'smock': g.rect(8, ty+2, 3, 2, W); g.px(9, ty+2, '#e84a4a'); break;
    case 'track': g.vl(10, ty, tb, '#e8e8e8'); g.px(9, ty, W).px(12, ty, W); break;
    case 'police':
      g.px(9, ty, '#c9d6f0').px(12, ty, '#c9d6f0'); g.px(13, ty+2, tcD).px(13, ty+3, tcD);
      g.hl(B.tx0, B.tx1, tb-1, '#15151c'); g.px(10, tb-1, '#e0b23a'); break;
    case 'trench':
      g.vl(9, ty, ty+5, tcD).vl(12, ty, ty+5, tcD); g.px(10, ty, '#e8e8e8').px(11, ty, '#e8e8e8');
      g.hl(B.tx0, B.tx1, ty+6, tcD); g.px(10, ty+6, '#6b4a2b'); break;
    case 'tactical':
      g.rect(B.tx0+1, ty+2, B.tx1-B.tx0-1, 5, '#363b44'); g.px(8, ty+3, '#4a505a').px(12, ty+3, '#4a505a'); g.hl(B.tx0, B.tx1, tb-1, '#111'); break;
    case 'fbi': g.rect(8, ty+3, 6, 2, '#f2d54b'); g.px(10, ty, '#e8e8e8').px(11, ty, '#e8e8e8'); break;
    case 'lab':
      g.vl(9, ty, ty+3, '#c9c9c4').vl(12, ty, ty+3, '#c9c9c4'); g.px(10, ty, '#7fa8d8').px(11, ty, '#7fa8d8').px(10, ty+1, '#7fa8d8').px(11, ty+1, '#7fa8d8');
      g.px(13, ty+3, '#c9c9c4'); break;
    case 'cardigan': g.px(9, ty, W).px(12, ty, W); g.vl(10, ty+1, tb, tcD); g.px(11, ty+2, W).px(11, ty+5, W); break;
    case 'vest': g.px(9, ty, W).px(10, ty, W).px(11, ty, W).px(12, ty, W).px(10, ty+1, W).px(11, ty+1, W); break;
    case 'robe': g.vl(10, ty, tb+3, tcD); g.hl(B.tx0, B.tx1, ty+6, '#c9a04a'); break;
    case 'toga': g.line(B.tx0, ty+1, B.tx1, ty+7, PX.shade(tc, -.12)); g.line(B.tx0, ty+3, B.tx1, ty+9, PX.shade(tc, -.12)); g.px(B.tx0, ty, skin).px(B.tx0+1, ty, skin); break;
    case 'hanbok': g.line(10, ty, 13, ty+4, W); g.line(11, ty, 13, ty+3, W); g.hl(B.tx0, B.tx1, ty+7, '#5a3a2a'); break;
    case 'royal': g.disc(10.5, ty+4, 2, '#e0b23a'); g.px(10, ty+4, '#b8322c'); g.hl(B.tx0, B.tx1, ty+8, '#3a2a22'); g.px(10, ty+8, '#e0b23a'); break;
    case 'coat': g.rect(10, ty, 2, 2, W); g.px(13, ty+3, '#e0b23a').px(13, ty+6, '#e0b23a'); g.vl(9, ty, ty+4, tcD); break;
    case 'dress': g.px(10, ty, W).px(11, ty, W); break;
    case 'apron': g.rect(8, ty+3, 6, 23, '#f4f1e6'); g.hl(B.tx0, B.tx1, ty+3, '#f4f1e6'); g.px(10, ty, W).px(11, ty, W); break;
    case 'silver': g.hl(B.tx0, B.tx1, ty+3, '#5ff4ff'); g.vl(10, ty, tb, '#5ff4ff'); break;
    case 'vestE': g.hl(B.tx0, B.tx1, ty+3, '#d9dde3'); g.hl(B.tx0, B.tx1, ty+6, '#d9dde3'); break;
    case 'camo': break;
  }

  // 4) 팔
  const sleeve = top === 'vest' ? '#f4f4f0' : (top === 'toga' ? skin : tc);
  const sleeveD = PX.shade(sleeve, -0.18);
  const handY = B.armEnd + 1;
  const armL = (x, noHand) => { g.rect(x, ty, 2, B.armEnd-ty+1, sleeve); g.vl(x, ty+1, B.armEnd, sleeveD); if (!noHand) g.rect(x, handY, 2, 1, skin); };
  if (pose === 'cross'){
    g.rect(B.ax0, ty, 2, 4, sleeve); g.rect(B.ax1, ty, 2, 4, sleeve);
    g.rect(B.tx0-1, ty+4, B.tx1-B.tx0+3, 2, sleeveD); g.px(B.tx0, ty+4, skin).px(B.tx1, ty+5, skin);
  } else if (pose === 'behind'){
    g.rect(B.ax0, ty, 2, B.armEnd-ty, sleeve); g.rect(B.ax1, ty, 2, B.armEnd-ty, sleeve);
  } else {
    armL(B.ax0);
    if (pose === 'point'){
      const x = B.ax1;
      g.rect(x, ty, 2, 2, sleeve);
      [[0,-1],[1,-2],[1,-3],[2,-4],[2,-5]].forEach(([dx,dy]) => g.rect(x+dx, ty+dy, 2, 1, sleeve));
      g.rect(x+2, ty-7, 2, 2, skin); g.px(x+3, ty-8, skin);
    } else armL(B.ax1);
  }
  if (top === 'track'){ g.vl(B.ax0, ty, B.armEnd, '#e8e8e8'); if (pose !== 'point') g.vl(B.ax1+1, ty, B.armEnd, '#e8e8e8'); }
  if (top === 'camo' || sp.camo){
    for (let y=ty; y<=37; y++) for (let x=2; x<20; x++){
      const v = g.get(x, y); if (v !== tc && v !== pc && v !== sleeve && v !== tcD && v !== sleeveD) continue;
      const r = hash(x, y);
      if (r < 0.22) g.px(x, y, '#3e4a28'); else if (r < 0.34) g.px(x, y, '#7a8450');
    }
  }

  // 5) 목·머리
  if (hy + 9 < ty) g.rect(10, hy+9, 2, ty-hy-9, skinD);
  g.rect(7, hy, 8, 9, skin); g.clr(7, hy).clr(14, hy).clr(7, hy+8).clr(14, hy+8);
  g.hl(8, 13, hy+8, skinD);
  g.px(6, hy+4, skin).px(6, hy+5, skinD).px(15, hy+4, skin).px(15, hy+5, skinD);

  // 6) 얼굴
  const ey = hy + 4, my = hy + 7;
  if (!back){
  let e = sp.e || 'normal';
  if (fr === 1 && ['normal','dots','side','angry','wide','glasses','tired','narrow'].includes(e)) e = (e === 'glasses') ? 'glassesBlink' : 'blink';
  const fc = sp.gc || '#3a3a44';
  const glasses = () => { [8, 11].forEach(x0 => { g.hl(x0, x0+2, ey-1, fc).hl(x0, x0+2, ey+2, fc).vl(x0, ey, ey+1, fc).vl(x0+2, ey, ey+1, fc); }); g.px(7, ey, fc).px(14, ey, fc); };
  switch (e){
    case 'normal': g.vl(9, ey, ey+1, EYE).vl(12, ey, ey+1, EYE); break;
    case 'blink': g.hl(8, 9, ey+1, EYE).hl(12, 13, ey+1, EYE); break;
    case 'dots': g.px(8, ey+1, EYE).px(13, ey+1, EYE); break;
    case 'side': g.px(10, ey+1, EYE).px(13, ey+1, EYE); g.hl(9, 10, ey, EYE).hl(12, 13, ey, EYE); break;
    case 'narrow': g.hl(8, 9, ey+1, EYE).hl(12, 13, ey+1, EYE); g.px(8, ey, skinD).px(13, ey, skinD); break;
    case 'sleepy': g.hl(8, 9, ey+1, EYE).hl(12, 13, ey+1, EYE); g.hl(8, 9, ey, skinD).hl(12, 13, ey, skinD); break;
    case 'tired': g.vl(9, ey, ey+1, EYE).vl(12, ey, ey+1, EYE); g.px(9, ey+2, '#b89ab8').px(12, ey+2, '#b89ab8'); break;
    case 'angry': g.px(9, ey+1, EYE).px(12, ey+1, EYE); g.px(8, ey-1, EYE).px(9, ey, EYE).px(13, ey-1, EYE).px(12, ey, EYE); break;
    case 'wide': g.rect(8, ey, 2, 2, '#fff').px(9, ey+1, EYE); g.rect(12, ey, 2, 2, '#fff').px(12, ey+1, EYE); break;
    case 'glasses': g.vl(9, ey, ey+1, EYE).vl(12, ey, ey+1, EYE); glasses(); break;
    case 'glassesBlink': g.px(9, ey+1, EYE).px(12, ey+1, EYE); glasses(); break;
    case 'shades': g.rect(8, ey, 3, 2, '#16161c').rect(11, ey, 3, 2, '#16161c'); g.px(8, ey, '#7a8aa0').px(11, ey, '#7a8aa0'); g.px(7, ey, '#16161c').px(14, ey, '#16161c'); break;
    case 'goggle': g.rect(7, ey-1, 8, 3, '#1b1d22'); g.rect(8, ey, 2, 1, '#6fd3ff').rect(12, ey, 2, 1, '#6fd3ff'); break;
    case 'visor': g.rect(7, ey-1, 8, 3, '#5ff4ff'); g.hl(8, 10, ey-1, '#d8ffff'); break;
    case 'none': break;
  }
  if (sp.brow){ g.px(8, ey-3, EYE).px(9, ey-2, EYE).px(13, ey-3, EYE).px(12, ey-2, EYE); }
  if (sp.blush){ g.px(8, hy+6, '#f08a8a').px(13, hy+6, '#f08a8a'); }
  switch (sp.m || 'flat'){
    case 'smile': g.hl(10, 11, my, MOUTH); g.px(9, my-1, MOUTH).px(12, my-1, MOUTH); break;
    case 'flat': g.hl(10, 11, my, MOUTH); break;
    case 'frown': g.hl(10, 11, my-1, MOUTH); g.px(9, my, MOUTH).px(12, my, MOUTH); break;
    case 'open': g.rect(10, my-1, 2, 2, '#6a2222'); break;
    case 'yawn': g.rect(10, my-2, 2, 3, '#6a2222'); break;
    case 'smirk': g.hl(10, 11, my, MOUTH); g.px(12, my-1, MOUTH); break;
    case 'grin': g.hl(9, 12, my-1, '#ffffff'); g.hl(9, 12, my, MOUTH); break;
    case 'none': break;
  }
  if (sp.stubble) for (let y=hy+6; y<=hy+8; y++) for (let x=8; x<=13; x++) if ((x+y)%2===0 && !g.get(x,y)?.startsWith('#8a3b')) g.px(x, y, '#b9967c');
  if (sp.beard){ g.rect(8, hy+7, 6, 3, sp.beard); g.rect(9, hy+10, 4, 3, sp.beard); g.px(10, hy+13, sp.beard).px(11, hy+13, sp.beard); g.hl(10, 11, my, PX.shade(sp.beard, -.3)); }
  if (sp.mus) g.hl(9, 12, hy+6, sp.mus);
  if (sp.sweat) g.px(15, hy+1, '#8fd3ff').px(15, hy+2, '#5fb8e8');
  }

  // 7) 앞머리
  const H = sp.h || 'short';
  const shortHair = () => { g.hl(8, 13, hy-1, hc); g.rect(7, hy, 8, 2, hc); g.px(7, hy+2, hc).px(14, hy+2, hc).px(7, hy+3, hc).px(14, hy+3, hc); g.hl(9, 11, hy-1, hcL); };
  switch (H){
    case 'short': shortHair(); g.hl(8, 11, hy+2, hc); break;
    case 'messy': shortHair(); g.hl(8, 12, hy+2, hc); g.px(8, hy-2, hc).px(10, hy-2, hc).px(13, hy-2, hc).px(6, hy+1, hc).px(15, hy+1, hc).px(11, hy+3, hc); break;
    case 'bob': case 'long': case 'curly':
      g.hl(8, 13, hy-1, hc); g.rect(6, hy, 10, 2, hc); g.hl(7, 14, hy+2, hc);
      g.rect(6, hy+2, 2, H === 'long' ? (sp.hl || 12) - 2 : 6, hc); g.rect(14, hy+2, 2, H === 'long' ? (sp.hl || 12) - 2 : 6, hc);
      g.hl(9, 12, hy-1, hcL);
      if (H === 'curly'){ g.px(7, hy-2, hc).px(10, hy-2, hc).px(13, hy-2, hc).px(5, hy+3, hc).px(16, hy+3, hc).px(5, hy+6, hc).px(16, hy+6, hc); }
      break;
    case 'pony': case 'twin': shortHair(); g.hl(8, 12, hy+2, hc); if (H==='pony') g.px(15, hy+1, hc); break;
    case 'bun': shortHair(); g.hl(9, 12, hy+2, hc); g.rect(9, hy-3, 4, 2, hc); g.px(10, hy-3, hcL); break;
    case 'slick': g.hl(8, 13, hy-1, hc); g.rect(7, hy, 8, 2, hc); g.px(7, hy+2, hc).px(14, hy+2, hc); g.hl(9, 12, hy, hcL); break;
    case 'bald': g.px(7, hy+2, hc).px(7, hy+3, hc).px(14, hy+2, hc).px(14, hy+3, hc).px(6, hy+3, hc).px(15, hy+3, hc); g.px(9, hy+1, '#fff3e0').px(10, hy+1, '#fff3e0'); break;
    case 'buzz': g.hl(8, 13, hy-1, hcD); g.hl(7, 14, hy, hcD); g.px(7, hy+1, hcD).px(14, hy+1, hcD); break;
    case 'wild':
      g.rect(5, hy-3, 12, 4, hc); g.rect(4, hy, 3, 5, hc); g.rect(15, hy, 3, 5, hc);
      [[3,hy-1],[18,hy-1],[6,hy-4],[9,hy-4],[13,hy-4],[16,hy-4],[3,hy+3],[18,hy+3]].forEach(([x,y]) => g.px(x, y, hc));
      g.hl(7, 10, hy-3, hcL); break;
    case 'wig':
      g.rect(6, hy-2, 10, 3, hc); g.rect(5, hy+1, 2, 10, hc); g.rect(15, hy+1, 2, 10, hc);
      for (let y=hy+1; y<hy+11; y+=2){ g.px(5, y, hcL).px(16, y+1, hcL); } g.hl(8, 12, hy-2, hcL); break;
    case 'franklin': g.rect(6, hy+2, 2, 7, hc); g.rect(14, hy+2, 2, 7, hc); g.px(9, hy+1, '#fff3e0'); break;
    case 'topknot': g.rect(7, hy-1, 8, 2, hc); g.hl(7, 14, hy+1, hc); g.rect(10, hy-4, 2, 3, hc); g.hl(9, 12, hy-1, '#5a3a2a'); break;
    case 'none': break;
  }
  if (sp.band){ g.hl(7, 14, hy+1, sp.band); g.px(6, hy+1, sp.band); }
  // 뒷모습: 얼굴 자리를 뒷머리로 덮는다 (대머리는 뒤통수 아래쪽만 머리카락)
  if (back){
    if (H === 'none'){ g.rect(7, hy, 8, 8, PX.shade(skin, -0.05)); }
    else if (H === 'bald' || H === 'franklin'){ g.rect(7, hy+5, 8, 3, hc); g.hl(8, 13, hy+8, hcD); }
    else { g.rect(7, hy, 8, H === 'buzz' ? 7 : 8, H === 'buzz' ? hcD : hc); g.hl(8, 13, hy+1, hcL); g.vl(10, hy+3, hy+6, hcD); if (H === 'long' || H === 'wig') g.rect(6, hy+6, 10, (sp.hl || 12) - 6, hc); }
  }

  // 8) 모자
  const hat = sp.hat;
  if (hat === 'kinder'){ const Y='#f5cf3b', Yd='#d9a826'; g.hl(9, 12, hy-4, Y); g.rect(7, hy-3, 8, 3, Y); g.hl(5, 16, hy, Yd); g.px(10, hy-5, '#e84a4a').px(11, hy-5, '#e84a4a'); g.hl(8, 10, hy-3, '#fff0a0'); }
  if (hat === 'police' || hat === 'officer'){
    const N = hat === 'police' ? '#1f2f55' : '#4d5a2e';
    g.rect(6, hy-4, 10, 3, N); g.hl(6, 15, hy-4, PX.shade(N, .2)); g.hl(6, 15, hy-1, hat === 'police' ? '#111' : '#e0b23a'); g.hl(7, 14, hy, '#0d0d12');
    if (hat === 'police') g.px(10, hy-3, '#f2c14b').px(11, hy-3, '#f2c14b'); else [7,9,11,13].forEach(x => g.px(x, hy-3, '#ffe066'));
  }
  if (hat === 'helmet'){ const Hc='#56643a'; g.hl(8, 13, hy-4, Hc); g.rect(6, hy-3, 10, 3, Hc); g.hl(5, 16, hy, PX.shade(Hc, -.25)); g.px(8, hy-2, '#3e4a28').px(12, hy-3, '#6f7d48').px(14, hy-2, '#3e4a28'); g.px(6, hy+5, '#3a3a2a').px(15, hy+5, '#3a3a2a'); }
  if (hat === 'swat'){ const K='#1b1d22'; g.hl(8, 13, hy-4, K); g.rect(6, hy-3, 10, 4, K); g.rect(5, hy, 12, 2, K); g.hl(8, 12, hy-3, '#3a3f48'); }
  if (hat === 'cap'){ const C = sp.hatc || '#d2453b', Cd = PX.shade(C, -.3); g.hl(8, 13, hy-3, C); g.rect(7, hy-2, 8, 3, C); g.hl(6, 15, hy+1, Cd); g.hl(9, 11, hy-2, PX.shade(C, .3)); g.px(10, hy-3, Cd).px(11, hy-3, Cd); }
  if (hat === 'beret'){ const C = sp.hatc || '#7a2030'; g.rect(6, hy-2, 9, 3, C); g.px(15, hy-1, C); g.px(10, hy-3, C); }
  if (hat === 'ikseon'){ const K='#1d1b22'; g.rect(7, hy-4, 8, 6, K); g.rect(4, hy-5, 3, 3, K); g.rect(15, hy-5, 3, 3, K); g.hl(7, 14, hy+1, '#e0b23a'); g.hl(9, 12, hy-4, '#3a3844'); }
  if (hat === 'gat'){ const K='#1d1b22'; g.rect(8, hy-5, 6, 5, '#2d2b33'); g.hl(8, 13, hy-5, K); for (let y=hy-4; y<hy; y++) g.px(9 + (y%3), y, '#4a4852'); g.hl(2, 19, hy, K); g.hl(4, 17, hy-1, '#3a3844'); g.vl(7, hy+5, hy+9, '#3a3844'); g.vl(14, hy+5, hy+9, '#3a3844'); }
  if (hat === 'headset'){ g.hl(7, 14, hy-2, '#444'); g.rect(5, hy+3, 2, 3, '#333'); g.rect(15, hy+3, 2, 3, '#333'); g.line(6, hy+6, 9, hy+8, '#333'); }
  if (hat === 'future'){ g.rect(6, hy-3, 10, 4, '#d9dde3'); g.hl(6, 15, hy, '#9aa3ad'); g.hl(7, 14, hy-2, '#5ff4ff'); }

  // 9) 몸통 장식
  if (!back){
  if (sp.arm && pose !== 'point') g.rect(B.ax1, ty+2, 2, 2, sp.arm);
  if (sp.arm && pose === 'point') g.rect(B.ax0, ty+2, 2, 2, sp.arm);
  if (sp.badge) g.px(8, ty+2, sp.badge).px(8, ty+3, PX.shade(sp.badge, -.25));
  if (sp.nametag){ g.rect(12, ty+2, 3, 2, '#fff'); g.px(13, ty+2, '#4a7bd1'); }
  if (sp.sash){ g.line(B.tx0, ty, B.tx1, tb-1, sp.sash); g.line(B.tx0, ty+1, B.tx1-1, tb-1, sp.sash); g.px(B.tx1-2, tb-3, '#d6453d'); }
  if (sp.medal){ g.px(10, ty+1, '#c0392b').px(11, ty+1, '#2f5aa8'); g.rect(10, ty+2, 2, 2, '#f2c14b'); }
  if (sp.earpiece){ g.px(15, ey, '#222'); g.vl(15, ey+1, ey+4, '#9aa3ad'); g.px(14, ey+5, '#9aa3ad'); }
  if (items.includes('whistle')){ g.px(9, ty, '#d0d0d0').px(10, ty+1, '#d0d0d0').px(11, ty+2, '#d0d0d0'); g.rect(11, ty+3, 2, 1, '#e8e8e8'); g.px(13, ty+3, '#9a9a9a'); }
  if (items.includes('bag')){ g.vl(8, ty, ty+5, '#e0b23a').vl(13, ty, ty+5, '#e0b23a'); }
  if (items.includes('steth')){ g.vl(9, ty, ty+3, '#555').vl(12, ty, ty+2, '#555'); g.px(12, ty+3, '#c0c0c0').px(10, ty+4, '#555'); }

  // 10) 손에 든 물건
  if (pose !== 'point' && pose !== 'cross' && pose !== 'behind'){
    const hx = B.ax1, hyy = handY;
    for (const it of items){
      switch (it){
        case 'coffee': case 'mug': { const C = it === 'mug' ? '#e8735a' : '#f4f4f0'; g.rect(hx+1, hyy-3, 3, 3, C); g.hl(hx+1, hx+3, hyy-3, '#6b3b1e'); g.px(hx+4, hyy-2, C); break; }
        case 'mic': g.rect(hx+2, hyy-2, 1, 3, '#2b2b33'); g.rect(hx+1, hyy-5, 3, 3, '#9aa0a8'); g.px(hx+2, hyy-5, '#d0d4da'); break;
        case 'clipboard': case 'clipboardB': g.rect(hx-1, hyy-6, 5, 7, it === 'clipboardB' ? '#2b2b33' : '#8a5a32'); g.rect(hx, hyy-5, 3, 5, '#f4f4f0'); g.px(hx+1, hyy-6, '#c0c0c0'); g.hl(hx, hx+2, hyy-3, '#9aa8bd'); break;
        case 'book': g.rect(hx, hyy-4, 4, 5, '#3a6a5a'); g.vl(hx, hyy-4, hyy, '#24463a'); g.px(hx+2, hyy-3, '#f2c14b'); break;
        case 'pointer': g.line(hx+1, hyy, hx+5, hyy-12, '#a0703a'); break;
        case 'notepad': g.rect(hx, hyy-3, 3, 4, '#f4f4f0'); g.px(hx+1, hyy-2, '#7a8aa0'); g.line(hx+4, hyy-4, hx+3, hyy-1, '#f2c84b'); break;
        case 'crayon': g.rect(hx+1, hyy-3, 1, 3, '#e84a4a'); g.px(hx+1, hyy-4, '#ff8a80'); break;
        case 'magnifier': g.ring(hx+3, hyy-4, 2, '#5a4a3a'); g.px(hx+3, hyy-4, '#bfe8ff'); g.line(hx+2, hyy-2, hx+1, hyy, '#5a4a3a'); break;
        case 'briefcase': g.rect(hx-1, hyy+1, 5, 4, '#6b4423'); g.hl(hx, hx+2, hyy, '#3a2a1a'); break;
        case 'folder': g.rect(hx-1, hyy-4, 5, 6, '#d8b46a'); g.px(hx+1, hyy-2, '#d6453d').px(hx+2, hyy-2, '#d6453d'); break;
        case 'papers': g.rect(hx-1, hyy-3, 5, 4, '#f4f4f0'); g.hl(hx-1, hx+3, hyy-1, '#d8d8d0'); g.hl(hx, hx+2, hyy-2, '#9aa8bd'); break;
        case 'reject': g.rect(hx-1, hyy-3, 5, 4, '#f4f4f0'); g.hl(hx, hx+2, hyy-2, '#9aa8bd'); g.rect(hx+1, hyy-1, 2, 1, '#c0392b'); g.px(hx+3, hyy-1, '#c0392b'); break;   // 불합격 통지서 (빨간 도장)
        case 'card': g.rect(hx+1, hyy-4, 3, 4, '#e53935'); break;
        case 'radio': g.rect(hx+1, hyy-4, 2, 4, '#222'); g.vl(hx+1, hyy-7, hyy-5, '#222'); g.px(hx+2, hyy-3, '#5fd36a'); break;
        case 'mics': g.rect(hx+1, hy+6, 2, 2, '#e53935'); g.rect(hx+3, hy+8, 2, 2, '#1e88e5'); g.rect(hx, hy+10, 2, 2, '#fbc02d'); g.line(hx+2, hy+8, hx+1, hyy, '#2b2b33'); g.line(hx+4, hy+10, hx+2, hyy, '#2b2b33'); break;
        case 'poster': g.rect(hx-1, hyy-6, 6, 7, '#f1e7c8'); g.rect(hx, hyy-5, 4, 3, '#9a8a7a'); g.hl(hx, hx+3, hyy-1, '#d6453d'); break;
        case 'bulb': g.disc(18, hy-2, 2, '#ffe066'); g.rect(17, hy+1, 2, 1, '#9aa0a8'); g.px(17, hy-3, '#fffbe0'); break;
        case 'bolt': g.line(18, hy-4, 16, hy, '#ffe066'); g.hl(16, 18, hy, '#ffe066'); g.line(18, hy, 16, hy+4, '#ffe066'); break;
        case 'flask': g.rect(hx+1, hyy-5, 1, 2, '#cfeee0'); g.rect(hx, hyy-3, 3, 3, '#7fe0a0'); break;
        case 'envelope': g.rect(hx-1, hyy-3, 5, 3, '#f0e2b6'); g.px(hx+1, hyy-2, '#c9a66b'); break;
        case 'keys': g.px(hx+1, hyy+1, '#e0b23a').px(hx+2, hyy+2, '#e0b23a').px(hx+1, hyy+2, '#b8862a'); break;
      }
    }
  }
  if (items.includes('shield')){ g.rect(2, ty-1, 7, 15, '#1f2329'); g.hl(3, 7, ty+5, '#e8e8e8'); g.rect(3, ty, 5, 3, '#3a4a5a'); g.px(3, ty, '#6a7a8a'); }
  }

  g.outline();
  return g;
}

// 사람 이외의 조력자(인공지능, 외계인, 신 등)
function specialGrid(kind, fr = 0){
  const g = new Grid(22, 40);
  const blinkOn = fr !== 1;
  switch (kind){
    case 'ai': {   // 모니터 머리 로봇
      g.rect(6, 4, 10, 9, '#3a3f4a'); g.rect(7, 5, 8, 6, '#1d2a35');
      if (blinkOn){ g.px(9, 7, '#5ff4ff').px(12, 7, '#5ff4ff'); } else { g.hl(8, 9, 7, '#5ff4ff').hl(12, 13, 7, '#5ff4ff'); }
      g.hl(9, 12, 9, '#5ff4ff'); g.px(8, 8, '#5ff4ff').px(13, 8, '#5ff4ff');
      g.rect(9, 13, 4, 2, '#5a606c'); g.rect(6, 15, 10, 11, '#8a92a0'); g.vl(15, 15, 25, '#6a7280');
      g.rect(4, 15, 2, 9, '#6a7280'); g.rect(16, 15, 2, 9, '#6a7280');
      g.rect(8, 17, 6, 3, '#3a3f4a'); g.px(9, 18, '#5ff4ff').px(12, 18, '#ff6b6b');
      g.rect(7, 26, 3, 12, '#6a7280'); g.rect(12, 26, 3, 12, '#6a7280'); g.rect(6, 38, 4, 2, '#3a3f4a'); g.rect(12, 38, 4, 2, '#3a3f4a');
      g.vl(10, 1, 3, '#8a92a0'); g.px(10, 0, '#ff6b6b');
      break;
    }
    case 'super': {   // 슈퍼컴퓨터 캐비닛
      g.rect(4, 4, 14, 36, '#2b2f3a'); g.rect(5, 5, 12, 34, '#3a3f4a');
      for (let y=7; y<37; y+=3) for (let x=6; x<16; x+=2){ const on = hash(x, y + (fr===1?7:0)) > 0.45; g.px(x, y, on ? (hash(x,y)>0.8 ? '#ff6b6b' : '#5fd36a') : '#22262e'); }
      g.hl(5, 16, 5, '#5a606c');
      break;
    }
    case 'quantum': {   // 금빛 양자컴퓨터(샹들리에 모양)
      const G = '#e0b23a', Gd = '#a8801e';
      g.vl(11, 0, 4, '#9aa0a8'); g.rect(5, 5, 12, 3, G); g.hl(5, 16, 7, Gd);
      g.rect(6, 10, 10, 3, G); g.rect(7, 15, 8, 3, G); g.rect(8, 20, 6, 3, G); g.rect(9, 25, 4, 3, G); g.rect(10, 30, 2, 4, G);
      for (const y of [8,13,18,23,28]) for (const x of [7,10,12,15]) if (x>4 && x<18) g.vl(x, y, y+1, '#c8ccd4');
      g.px(11, 35, blinkOn ? '#5ff4ff' : '#bff8ff');
      break;
    }
    case 'alien': {
      const Gs = '#7fd36a', Gd = '#5aa84a';
      g.vl(8, 1, 4, Gd); g.vl(13, 1, 4, Gd); g.px(8, 0, '#ffe066').px(13, 0, '#ffe066');
      g.oval(10.5, 9, 6, 5, Gs); g.rect(8, 14, 6, 2, Gs);
      g.oval(8, 9, 1.6, 2, '#111'); g.oval(13, 9, 1.6, 2, '#111'); g.px(8, 8, '#fff').px(13, 8, '#fff');
      g.hl(10, 11, 12, Gd);
      g.rect(10, 16, 2, 1, Gd); g.rect(6, 17, 10, 10, '#c8ccd4'); g.hl(6, 15, 20, '#5ff4ff'); g.vl(15, 17, 26, '#9aa0a8');
      g.rect(4, 17, 2, 8, '#c8ccd4'); g.rect(16, 17, 2, 8, '#c8ccd4'); g.px(4, 25, Gs).px(17, 25, Gs);
      g.rect(7, 27, 3, 11, '#9aa0a8'); g.rect(12, 27, 3, 11, '#9aa0a8'); g.rect(6, 38, 4, 2, '#5a606c'); g.rect(12, 38, 4, 2, '#5a606c');
      break;
    }
    case 'shadow': {
      const base = personGrid(EXAMINER, fr);
      base.recolor(Object.fromEntries(base.d.filter(Boolean).map(c => [c, c === OUT ? '#050507' : '#16161d'])));
      base.px(9, 9, '#ff3b3b').px(12, 9, '#ff3b3b');
      return base;
    }
    case 'god': {
      const sp = { b:'a', h:'long', hc:'#f4f4f0', beard:'#f4f4f0', e:'normal', m:'smile', top:'robe', tc:'#fbf7ea', pc:'#fbf7ea', sk:'#f7dcc0' };
      const base = personGrid(sp, fr);
      // 후광
      for (let x=6; x<=15; x++){ base.px(x, 0, '#ffe066'); } base.px(5, 1, '#ffe066').px(16, 1, '#ffe066');
      return base;
    }
  }
  g.outline();
  return g;
}

function personCanvas(sp, fr = 0){
  return PX.sprite('p:' + JSON.stringify(sp) + ':' + fr, () => personGrid(sp, fr).canvas());
}
// 초상(머리+어깨) 22×22
function bustCanvas(sp){
  return PX.sprite('b:' + JSON.stringify(sp), () => {
    const src = personCanvas(sp, 0);
    const B = BUILD[sp.b || 'a'];
    let top = sp.sp ? 0 : B.hy - 6;
    if (sp.sp === 'shadow' || sp.sp === 'god') top = 0;
    const [c, x] = PX.make(22, 22);
    x.drawImage(src, 0, top, 22, 22, 0, 0, 22, 22);
    return c;
  });
}

// ===== 교실 뒷모습 학생 =====
// size: 0(먼 줄) 1(가운데 줄) 2(가까운 줄)
const BACK = [
  { hw:6, hh:6, bw:10, bh:6 },
  { hw:7, hh:7, bw:12, bh:7 },
  { hw:8, hh:8, bw:14, bh:8 },
];
function backGrid(sp, size){
  const S = BACK[size];
  const W = S.bw + 6, top = 4, Hh = top + S.hh + S.bh;
  const g = new Grid(W, Hh);
  const cx = W / 2;
  const hx = Math.round(cx - S.hw/2), bx = Math.round(cx - S.bw/2);
  const by = top + S.hh - 1;
  const kind = sp.sp;
  const tc = kind === 'god' ? '#fbf7ea' : kind === 'alien' ? '#c8ccd4' : (kind === 'ai' || kind === 'super' || kind === 'quantum') ? '#8a92a0' : kind === 'shadow' ? '#16161d' : (sp.top === 'vest' ? '#f4f4f0' : (sp.tc || '#34507f'));
  const tcD = PX.shade(tc, -0.2);
  // 몸통(어깨)
  g.rect(bx, by, S.bw, S.bh, tc);
  g.clr(bx, by).clr(bx+S.bw-1, by);
  g.vl(bx, by+1, by+S.bh-1, tcD); g.vl(bx+S.bw-1, by+1, by+S.bh-1, tcD);
  g.vl(Math.floor(cx)-0, by+2, by+S.bh-1, PX.shade(tc, -0.1));
  if (['blazer','suit','shirt','vest'].includes(sp.top) && !kind){ g.px(Math.floor(cx)-1, by, '#f4f4f0').px(Math.floor(cx), by, '#f4f4f0'); }
  if (sp.top === 'hoodie'){ g.rect(Math.floor(cx)-2, by, 4, 2, tcD); }
  if (sp.camo || sp.top === 'camo') for (let y=by; y<Hh; y++) for (let x=bx; x<bx+S.bw; x++) if (hash(x,y) < 0.25) g.px(x, y, '#3e4a28');
  // 머리
  const skin = kind === 'alien' ? '#7fd36a' : (sp.sk || SKIN);
  const hc = sp.hc || '#2b2118';
  if (kind === 'ai' || kind === 'super' || kind === 'quantum'){
    g.rect(hx-1, top, S.hw+2, S.hh, kind === 'quantum' ? '#e0b23a' : '#3a3f4a'); g.hl(hx, hx+S.hw-1, top+1, '#5a606c');
    g.px(Math.floor(cx), top-1, '#8a92a0').px(Math.floor(cx), top-2, '#ff6b6b');
  } else if (kind === 'shadow'){
    g.rect(hx, top, S.hw, S.hh, '#16161d');
  } else {
    g.rect(hx, top, S.hw, S.hh, skin); g.clr(hx, top).clr(hx+S.hw-1, top);
    g.px(hx-1, top + Math.floor(S.hh/2), skin);
    g.px(hx+S.hw, top + Math.floor(S.hh/2), skin);
    const H = sp.h || 'short';
    if (H !== 'bald' && H !== 'none' && kind !== 'alien'){
      const hb = (H === 'buzz') ? S.hh - 3 : S.hh - 1;
      g.rect(hx, top, S.hw, hb, hc); g.clr(hx, top).clr(hx+S.hw-1, top);
      g.hl(hx+1, hx+S.hw-2, top, PX.shade(hc, .25));
      if (H === 'long' || H === 'wig'){ g.rect(hx, top+S.hh-1, S.hw, Math.round(S.bh*0.8), hc); }
      if (H === 'bob' || H === 'curly'){ g.rect(hx-1, top+1, S.hw+2, S.hh, hc); }
      if (H === 'pony'){ g.rect(Math.floor(cx)-1, top+S.hh-1, 2, 3, hc); g.px(Math.floor(cx)-1, top+S.hh-2, '#e84a6a'); }
      if (H === 'twin'){ g.rect(hx-2, top+2, 2, 4, hc); g.rect(hx+S.hw, top+2, 2, 4, hc); }
      if (H === 'bun'){ g.rect(Math.floor(cx)-1, top-2, 3, 2, hc); }
      if (H === 'wild'){ g.rect(hx-2, top-1, S.hw+4, S.hh-1, hc); }
      if (H === 'topknot'){ g.rect(Math.floor(cx)-1, top-2, 2, 2, hc); }
      if (H === 'messy'){ g.px(hx+1, top-1, hc).px(hx+S.hw-2, top-1, hc); }
    }
    if (H === 'bald' || H === 'franklin'){ g.rect(hx, top+S.hh-3, S.hw, 2, hc); }
    if (kind === 'alien'){ g.px(hx+1, top-1, '#5aa84a').px(hx+1, top-2, '#ffe066').px(hx+S.hw-2, top-1, '#5aa84a').px(hx+S.hw-2, top-2, '#ffe066'); }
  }
  // 모자
  const hat = sp.hat;
  if (hat === 'cap'){
    const C = sp.hatc || '#d2453b', Cd = PX.shade(C, -.3);
    const ch = Math.ceil(S.hh/2);
    g.rect(hx, top, S.hw, ch, C); g.clr(hx, top).clr(hx+S.hw-1, top);
    g.hl(hx, hx+S.hw-1, top+ch-1, Cd);
    g.px(Math.floor(cx)-1, top+ch-1, hc).px(Math.floor(cx), top+ch-1, hc);   // 뒤쪽 조절 구멍
    g.px(Math.floor(cx), top+ch-2, '#c8c8c8');
    g.hl(hx+1, hx+2, top, PX.shade(C, .3));
  }
  if (hat === 'ikseon' || hat === 'gat'){ g.rect(hx-1, top-2, S.hw+2, 4, '#1d1b22'); if (hat === 'gat') g.hl(hx-3, hx+S.hw+2, top+2, '#1d1b22'); else { g.px(hx-2, top-2, '#1d1b22').px(hx+S.hw+1, top-2, '#1d1b22'); } }
  if (hat === 'beret'){ g.rect(hx, top-1, S.hw, 3, sp.hatc || '#2b2b33'); }
  if (hat === 'helmet'){ g.rect(hx-1, top-1, S.hw+2, S.hh-2, '#56643a'); }
  if (sp.band){ g.hl(hx, hx+S.hw-1, top+2, sp.band); }
  if (kind === 'god'){ g.hl(hx, hx+S.hw-1, 0, '#ffe066'); g.px(hx-1, 1, '#ffe066').px(hx+S.hw, 1, '#ffe066'); }
  g.outline();
  return g;
}
// 엎드려 자는 뒷모습 (베타버전 11): 머리를 앞으로 숙여 어깨 아래로 내려가고, 등이 둥글게 굽는다. breath 0/1 = 숨 쉴 때 등이 1칸 오르내림
function backSleepCanvas(sp, size, breath = 0){
  return PX.sprite('ks:' + JSON.stringify(sp) + ':' + size + ':' + breath, () => {
    const src = backCanvas(sp, size), S = BACK[size], by = 4 + S.hh - 1;
    const [c, x] = PX.make(src.width, src.height);
    const drop = Math.ceil(S.hh / 2);
    x.drawImage(src, 0, 0, src.width, by + 1, 0, drop + 1, src.width, by + 1);            // 머리: 아래로 숙임
    x.drawImage(src, 0, by, src.width, src.height - by, 0, by + 1 - breath, src.width, src.height - by);   // 몸: 둥글게 굽혀 조금 낮게
    // 책상 위로 뻗은 팔(옷 색) 끝이 어깨 양옆으로 보인다
    const tc = sp.tc || '#34507f', bx = Math.round(src.width / 2 - S.bw / 2);
    x.fillStyle = OUT; x.fillRect(bx - 1, by + drop - 1, 3, 3); x.fillRect(bx + S.bw - 2, by + drop - 1, 3, 3);
    x.fillStyle = tc; x.fillRect(bx, by + drop, 1, 1); x.fillRect(bx + S.bw - 1, by + drop, 1, 1);
    return c;
  });
}
function backCanvas(sp, size){ return PX.sprite('k:' + JSON.stringify(sp) + ':' + size, () => backGrid(sp, size).canvas()); }
