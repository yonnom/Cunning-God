// 감독관에 따라 바뀌는 교실 배경 (11가지)
// 칠판 자리(x42~138, y10~58)는 감독관 정보 글씨가 올라가므로 어느 테마든 어둡게 둔다.

function themeOf(stage){
  if (stage === 1) return 'kinder';
  if (stage === 2) return 'elementary';
  if (stage <= 12) return 'classroom';
  if (stage <= 21) return 'examhall';
  if (stage <= 26) return 'hall';
  if (stage <= 29) return 'police';
  if (stage <= 32) return 'military';
  if (stage <= 36) return 'intel';
  if (stage === 37) return 'crisis';
  if (stage <= 44) return 'tech';
  return 'future';
}

function deskPal(base, chair){
  const ch = chair || PX.shade(base, -0.15);
  return { deskT: base, deskTL: PX.shade(base, 0.2), deskP: PX.shade(base, -0.2), deskD: PX.shade(base, -0.4), leg: PX.shade(base, -0.55), chair: ch, chairL: PX.shade(ch, 0.15), chairD: PX.shade(ch, -0.25) };
}

const THEMES = {
  classroom: { name:'교실', ceil:'#f6f0e0', wall:'#efe2c2', wallD:'#dccaa4', wallS:'#e3d2ad', wains:'#9a6038', floor:'#5e8f7a', grout:'#4c7a66', floorL:'#6c9d87',
    floorType:'tile', win:'sky', door:'#8a5a32', board:'chalk', frame:'#7a4a28', boardC:'#22463a', ...deskPal('#cf9458', '#9c6a3c'), lights:'tube' },
  kinder: { name:'유치원', ceil:'#fff7f2', wall:'#ffe3ea', wallD:'#f7c9d5', wallS:'#ffd6e0', wains:'#8fd0c8', floor:'#f4d58a', grout:'#e3bd6a', floorL:'#ffe7a8',
    floorType:'mat', win:'sky', door:'#7ab0e0', board:'chalk', frame:'#f2a93b', boardC:'#2f6b4f', ...deskPal('#ff9e9e', '#7ab0e0'), lights:'tube' },
  elementary: { name:'초등학교', ceil:'#fffaf0', wall:'#fff0c4', wallD:'#f0dca0', wallS:'#f7e6b2', wains:'#6aa0d8', floor:'#c9925a', grout:'#a87444', floorL:'#d8a46c',
    floorType:'wood', win:'sky', door:'#e9604f', board:'chalk', frame:'#8a5a32', boardC:'#264d3c', ...deskPal('#e0aa6c', '#e9604f'), lights:'tube' },
  examhall: { name:'시험장', ceil:'#eceae2', wall:'#e2ded2', wallD:'#cfcabb', wallS:'#d6d1c3', wains:'#6b5a4a', floor:'#8a9696', grout:'#748080', floorL:'#97a3a3',
    floorType:'tile', win:'sky', door:'#6b5a4a', board:'chalk', frame:'#4a3a2e', boardC:'#1d362c', ...deskPal('#c2a27a', '#6b5a4a'), lights:'tube' },
  hall: { name:'강당', ceil:'#3a2a24', wall:'#b88a5a', wallD:'#a27648', wallS:'#a87c4e', wains:'#6b3c20', floor:'#a8703e', grout:'#8a5a30', floorL:'#b88050',
    floorType:'wood', win:'none', door:'#6b3c20', board:'screen', frame:'#2b1d17', boardC:'#1d1a24', ...deskPal('#8a5a32', '#7a2a2a'), lights:'spot' },
  police: { name:'취조실', ceil:'#4a4f56', wall:'#8a9098', wallD:'#7a8088', wallS:'#7c828a', wains:'#5a6068', floor:'#4e535a', grout:'#41464c', floorL:'#585d64',
    floorType:'concrete', win:'none', door:'#5a6068', board:'mirror', frame:'#3a3f46', boardC:'#1a222c', ...deskPal('#9aa3ad', '#5b6068'), lights:'lamp' },
  military: { name:'군 막사', ceil:'#4a4f36', wall:'#7a8450', wallD:'#6a7444', wallS:'#6e7848', wains:'#4a5232', floor:'#7a6a4a', grout:'#65573a', floorL:'#86765a',
    floorType:'wood', win:'small', door:'#4a5232', board:'brief', frame:'#3a3a28', boardC:'#2a3020', ...deskPal('#8a9458', '#5a6438'), lights:'bulb' },
  intel: { name:'정보기관 작전실', ceil:'#141b2e', wall:'#22304e', wallD:'#1b2742', wallS:'#1d2944', wains:'#121a2c', floor:'#2a3348', grout:'#222a3c', floorL:'#323c54',
    floorType:'grid', win:'none', door:'#121a2c', board:'map', frame:'#0d1320', boardC:'#0b1626', ...deskPal('#3e4862', '#2a3348'), lights:'strip' },
  crisis: { name:'비상 상황실', ceil:'#2a2e36', wall:'#3c414c', wallD:'#343842', wallS:'#353a44', wains:'#24272e', floor:'#30343c', grout:'#282b32', floorL:'#383c45',
    floorType:'grid', win:'none', door:'#24272e', board:'alert', frame:'#1a1c22', boardC:'#2a0c12', ...deskPal('#5b6068', '#3a3f4a'), lights:'alarm' },
  tech: { name:'감시 관제실', ceil:'#a8b0ba', wall:'#c8ced6', wallD:'#b4bbc5', wallS:'#b8bfc9', wains:'#7e8794', floor:'#9aa3ad', grout:'#848d98', floorL:'#a8b0ba',
    floorType:'plate', win:'none', door:'#7e8794', board:'monitor', frame:'#3a3f4a', boardC:'#0b2430', ...deskPal('#e2e7ec', '#7e8794'), lights:'strip' },
  future: { name:'미래 시험장', ceil:'#0d0a24', wall:'#1d1446', wallD:'#18103c', wallS:'#170f3a', wains:'#100a2c', floor:'#1d1446', grout:'#5ff4ff', floorL:'#2a1e5a',
    floorType:'neon', win:'space', door:'#100a2c', board:'holo', frame:'#5ff4ff', boardC:'#0a0a26', ...deskPal('#e8e2ff', '#8b5cd6'), lights:'neon' },
};

const ThemeArt = {
  cache: {},
  get(key){ return this.cache[key] || (this.cache[key] = this.build(key)); },

  build(key){
    const T = THEMES[key], [c, x] = PX.make(SW, SH);
    this.floor(x, T);
    // 천장
    R(x, 0, 0, SW, 7, T.ceil); R(x, 0, 7, SW, 1, PX.shade(T.ceil, -0.12));
    if (T.lights === 'tube'){ R(x, 30, 2, 30, 2, '#ffffff'); R(x, 120, 2, 30, 2, '#ffffff'); R(x, 30, 4, 30, 1, '#e8e2d2'); R(x, 120, 4, 30, 1, '#e8e2d2'); }
    if (T.lights === 'strip'){ R(x, 20, 3, 140, 1, PX.shade(T.ceil, 0.4)); R(x, 20, 4, 140, 1, PX.shade(T.ceil, 0.15)); }
    if (T.lights === 'neon'){ R(x, 0, 6, SW, 1, '#5ff4ff'); R(x, 0, 2, SW, 1, '#b98cff'); }
    if (T.lights === 'alarm'){ R(x, 0, 5, SW, 2, '#5a1a1a'); }
    // 앞 벽
    R(x, 0, 8, SW, 58, T.wall);
    for (let y=10; y<64; y+=6) for (let xx=(y%12===4?3:0); xx<SW; xx+=6) R(x, xx, y, 1, 1, T.wallD);
    // 아래 벽판
    R(x, 0, 66, SW, 14, T.wains); R(x, 0, 66, SW, 1, PX.shade(T.wains, 0.2)); R(x, 0, 79, SW, 1, PX.shade(T.wains, -0.3));
    for (let xx=6; xx<SW; xx+=14) R(x, xx, 68, 1, 10, PX.shade(T.wains, -0.3));
    // 옆 벽 (원근)
    for (let i=0; i<16; i++){
      const top = Math.round(i * 7/16), bot = 96 - i;
      R(x, i, top, 1, bot-top, T.wallS); R(x, SW-1-i, top, 1, bot-top, T.wallS);
      R(x, i, bot-14+Math.round(i*0.2), 1, 14-Math.round(i*0.2), T.wains);
      R(x, SW-1-i, bot-14+Math.round(i*0.2), 1, 14-Math.round(i*0.2), T.wains);
    }
    R(x, 16, 8, 1, 72, T.wallD); R(x, SW-17, 8, 1, 72, T.wallD);
    this.window(x, T);
    // 오른쪽 문
    for (let i=2; i<14; i++){ const t0 = 24 + Math.round(i*0.4), t1 = 92 - Math.round(i*0.6); R(x, SW-1-i, t0, 1, t1-t0, i%5===0 ? PX.shade(T.door, -0.2) : T.door); }
    R(x, SW-12, 56, 2, 2, key === 'police' ? '#c8ccd4' : '#e0b23a');
    this.board(x, T, key);
    // 시계
    if (['tech','future','crisis','intel'].includes(key)){
      R(x, 82, 1, 17, 6, OUT); R(x, 83, 2, 15, 4, '#0b1626');
      const dc = key === 'crisis' ? '#ff5a5a' : '#5ff4ff'; R(x, 85, 3, 2, 2, dc); R(x, 88, 3, 2, 2, dc); R(x, 91, 3, 1, 1, dc); R(x, 91, 4, 1, 1, dc); R(x, 93, 3, 2, 2, dc);
    } else if (key !== 'hall'){
      const cl = new Grid(9, 9); cl.disc(4, 4, 3.6, '#ffffff'); cl.vl(4, 2, 4, OUT); cl.hl(4, 6, 4, OUT); cl.outline(); x.drawImage(cl.canvas(), 86, 0);
    }
    this.lectern(x, T, key);
    (this.deco[key] || (() => {}))(x, T);
    return c;
  },

  floor(x, T){
    R(x, 0, 80, SW, SH-80, T.floor);
    const vpX = 90, vpY = -30;
    const rows = []; for (let k=0, y=80; y<SH; k++){ rows.push(Math.round(y)); y += 5 + k*1.6; }
    const persp = (bx, y) => vpX + (bx - vpX) * ((y - vpY) / (SH - vpY));
    const ft = T.floorType;
    if (ft === 'tile' || ft === 'grid' || ft === 'neon' || ft === 'plate'){
      rows.forEach(y => R(x, 0, y, SW, 1, T.grout));
      for (let i=-12; i<=24; i++){ const bx = 90 + i*22; for (let y=80; y<SH; y++){ const xx = persp(bx, y); if (xx>=0 && xx<SW) R(x, xx, y, 1, 1, T.grout); } }
      if (ft === 'neon'){ for (let i=-12; i<=24; i+=2){ const bx = 90 + i*22; for (let y=80; y<SH; y+=2){ const xx = persp(bx, y); if (xx>=0 && xx<SW) R(x, xx, y, 1, 1, '#b98cff'); } } }
      if (ft === 'plate'){ rows.forEach((y, k) => { for (let i=-12; i<=24; i++){ const xx = persp(90 + i*22 + 3, y + 2); if (xx>=1 && xx<SW-1) R(x, xx, y + 2, 1, 1, PX.shade(T.floor, 0.25)); } }); }
    } else if (ft === 'wood'){
      rows.forEach((y, k) => { R(x, 0, y, SW, 1, T.grout); for (let i=-12; i<=24; i++){ const xx = persp(90 + i*22 + (k%2 ? 11 : 0), y + 1); const nx = rows[k+1] || SH; for (let yy=y+1; yy<nx; yy++){ const px_ = persp(90 + i*22 + (k%2 ? 11 : 0), yy); if (px_>=0 && px_<SW) R(x, px_, yy, 1, 1, T.grout); } } });
      for (let i=0; i<60; i++){ const xx = Math.floor(hash(i, 21)*SW), yy = 82 + Math.floor(hash(i, 22)*(SH-84)); R(x, xx, yy, 3, 1, T.floorL); }
    } else if (ft === 'mat'){
      const cols = ['#a9d8cf','#efd9a0','#efbcc6','#b5cfe8'];
      for (let k=0; k<rows.length; k++){
        const y0 = rows[k], y1 = rows[k+1] || SH;
        for (let i=-12; i<=24; i++){
          const col = cols[((i + k) % 4 + 4) % 4];
          for (let yy=y0; yy<y1; yy++){ const a = Math.round(persp(90 + i*22, yy)), b = Math.round(persp(90 + (i+1)*22, yy)); if (b > 0 && a < SW) R(x, Math.max(0, a), yy, Math.min(SW, b) - Math.max(0, a), 1, col); }
        }
        R(x, 0, y0, SW, 1, '#f6efe4');
      }
    } else if (ft === 'concrete'){
      for (let i=0; i<220; i++){ const xx = Math.floor(hash(i, 31)*SW), yy = 80 + Math.floor(hash(i, 32)*(SH-80)); R(x, xx, yy, 1, 1, hash(i, 33) < 0.5 ? T.grout : T.floorL); }
      D.line(x, 20, 140, 46, 160, T.grout); D.line(x, 46, 160, 52, 190, T.grout); D.line(x, 150, 100, 170, 120, T.grout);
    }
    if (T.win === 'sky'){ for (let y=86; y<130; y++){ const x0 = 8 + (y-86)*0.9; for (let xx=Math.round(x0); xx<x0+26; xx++) if ((xx+y)%2===0) R(x, xx, y, 1, 1, T.floorL); } }
  },

  window(x, T){
    const frame = T.win === 'space' ? '#5ff4ff' : '#f4eedc';
    if (T.win === 'none') return;
    if (T.win === 'small'){
      for (let i=4; i<12; i++){ const t0 = 20 + Math.round(i*0.35), t1 = 38 - Math.round(i*0.3); for (let y=t0; y<t1; y++) R(x, i, y, 1, 1, y < 28 ? '#9fc6e8' : '#b8d8f0'); R(x, i, t0-1, 1, 1, '#3a3a28'); R(x, i, t1, 1, 1, '#3a3a28'); }
      return;
    }
    for (let i=2; i<14; i++){
      const t0 = 12 + Math.round(i*0.35), t1 = 62 - Math.round(i*0.5);
      for (let y=t0; y<t1; y++){
        let sky = y < 26 ? '#7ec8ee' : y < 40 ? '#94d3f2' : '#aedff6';
        if (T.win === 'space') sky = hash(i, y) < 0.06 ? '#ffffff' : (y < 36 ? '#0b0828' : '#1a1050');
        R(x, i, y, 1, 1, sky);
      }
      R(x, i, t0-1, 1, 1, frame); R(x, i, t1, 1, 1, frame); if (T.win !== 'space') R(x, i, Math.round((t0+t1)/2), 1, 1, frame);
    }
    R(x, 2, 11, 1, 52, frame); R(x, 13, 16, 1, 40, frame);
    if (T.win === 'sky'){ R(x, 4, 22, 4, 2, '#ffffff'); R(x, 6, 21, 3, 1, '#ffffff'); R(x, 9, 44, 3, 1, '#ffffff'); }
    if (T.win === 'space'){ const pl = new Grid(7, 7); pl.disc(3, 3, 2.8, '#e8a85a'); pl.hl(1, 5, 3, '#c27a3a'); x.drawImage(pl.canvas(), 4, 24); }
  },

  board(x, T, key){
    const F_ = T.frame, B = T.boardC;
    R(x, 42, 10, 96, 48, F_); R(x, 42, 10, 96, 1, PX.shade(F_, 0.25));
    R(x, 44, 12, 92, 44, B);
    const st = T.board;
    if (st === 'chalk'){
      for (let i=0; i<40; i++){ const xx = 46 + Math.floor(hash(i,3)*88), yy = 14 + Math.floor(hash(i,9)*40); R(x, xx, yy, 2 + (i%3), 1, PX.shade(B, 0.12)); }
      R(x, 42, 58, 96, 2, PX.shade(F_, -0.25)); R(x, 41, 58, 98, 1, PX.shade(F_, 0.25));
      R(x, 60, 57, 4, 1, '#f4f4f0'); R(x, 66, 57, 3, 1, '#f2e27a'); R(x, 116, 57, 3, 1, '#f3a0b8');
    } else if (st === 'mirror'){
      for (let i=0; i<6; i++) D.line(x, 50 + i*14, 54, 62 + i*14, 14, PX.shade(B, 0.12));
      R(x, 44, 12, 92, 1, '#3a4654');
    } else if (st === 'screen'){
      R(x, 44, 12, 92, 44, '#1d1a24'); R(x, 44, 54, 92, 2, '#2a2632');
    } else if (st === 'brief'){
      for (let i=0; i<30; i++){ const xx = 46 + Math.floor(hash(i,5)*86), yy = 14 + Math.floor(hash(i,6)*40); R(x, xx, yy, 2, 1, '#3a4430'); }
      R(x, 47, 14, 3, 3, '#d6453d'); R(x, 129, 14, 3, 3, '#d6453d');
    } else if (st === 'map' || st === 'monitor' || st === 'alert' || st === 'holo'){
      const dot = st === 'alert' ? '#5a1a22' : st === 'holo' ? '#2a2060' : '#123448';
      for (let y=13; y<55; y+=3) for (let xx=45; xx<135; xx+=3) if (hash(xx, y) < 0.35) R(x, xx, y, 1, 1, dot);
      if (st === 'monitor'){ R(x, 89, 12, 1, 44, F_); R(x, 44, 33, 92, 1, F_); }
      if (st === 'map'){ [[56,24,12,6],[72,20,10,10],[96,22,18,8],[112,34,8,6],[64,38,8,8]].forEach(([a,b,w,h]) => { for (let yy=b; yy<b+h; yy++) for (let xx=a; xx<a+w; xx++) if ((xx+yy)%2===0) R(x, xx, yy, 1, 1, '#1f5a6a'); }); }
      if (st === 'holo'){ R(x, 44, 12, 92, 1, '#5ff4ff'); R(x, 44, 55, 92, 1, '#b98cff'); }
    }
  },

  lectern(x, T, key){
    if (key === 'police'){
      // 철제 테이블 + 서류
      R(x, 100, 64, 34, 3, T.deskTL); R(x, 101, 67, 2, 13, T.leg); R(x, 131, 67, 2, 13, T.leg); R(x, 100, 67, 34, 1, T.deskD);
      R(x, 106, 61, 10, 3, '#f4f4f0'); R(x, 107, 62, 6, 1, '#9aa8bd'); R(x, 120, 61, 6, 3, '#c8a36a');
      return;
    }
    if (key === 'military'){
      // 탄약 상자
      R(x, 104, 64, 26, 16, '#5a6438'); R(x, 104, 64, 26, 1, '#7a8450'); R(x, 104, 71, 26, 1, '#3e4628'); R(x, 106, 66, 4, 3, '#e0d6b0'); R(x, 112, 67, 12, 1, '#3e4628');
      return;
    }
    if (key === 'tech' || key === 'crisis' || key === 'intel'){
      R(x, 100, 62, 34, 18, T.deskP); R(x, 100, 62, 34, 2, T.deskTL); R(x, 104, 65, 26, 6, '#0b1626');
      for (let i=0; i<6; i++) R(x, 106 + i*4, 67, 2, 2, ['#5fd36a','#f2d54b','#ff6b6b','#5ff4ff','#5fd36a','#ff6b6b'][i]);
      R(x, 104, 73, 26, 1, T.deskD);
      return;
    }
    if (key === 'future'){
      R(x, 108, 70, 18, 10, '#2a1e5a'); R(x, 108, 70, 18, 1, '#5ff4ff');
      for (let i=0; i<5; i++) R(x, 110 + i*3, 60 - i, 1, 10 + i, i%2 ? '#5ff4ff' : '#b98cff');
      return;
    }
    // 일반 교탁
    R(x, 100, 62, 34, 3, T.deskT); R(x, 100, 62, 34, 1, T.deskTL);
    R(x, 101, 65, 32, 15, T.deskP); R(x, 104, 67, 26, 11, T.deskD); R(x, 105, 68, 24, 9, T.deskP);
    R(x, 100, 65, 1, 15, T.deskD); R(x, 133, 65, 1, 15, T.deskD);
    if (key === 'hall'){ R(x, 112, 54, 2, 8, '#2a2a33'); R(x, 110, 52, 6, 3, '#3a3a44'); return; }
    R(x, 104, 58, 8, 2, '#4a7bd1'); R(x, 105, 56, 7, 2, '#d6453d'); R(x, 104, 60, 9, 2, '#5fa86a');
    if (key !== 'kinder'){ const gl = new Grid(9, 11); gl.disc(4, 4, 3.5, '#4a7bd1'); gl.px(3,3,'#5fa86a').px(4,3,'#5fa86a').px(5,5,'#5fa86a').px(2,5,'#5fa86a'); gl.vl(4, 8, 9, '#7a4a28'); gl.hl(2, 6, 10, '#7a4a28'); gl.outline(); x.drawImage(gl.canvas(), 122, 51); }
  },

  deco: {
    classroom(x){
      R(x, 142, 36, 18, 22, '#7a4a28'); R(x, 143, 37, 16, 20, '#c9945a');
      R(x, 145, 39, 5, 6, '#f4f4f0'); R(x, 152, 40, 5, 4, '#f7e08a'); R(x, 146, 47, 4, 7, '#bfe6f5'); R(x, 152, 46, 5, 8, '#f4f4f0');
      R(x, 147, 39, 1, 1, '#d6453d'); R(x, 154, 40, 1, 1, '#d6453d'); R(x, 147, 47, 1, 1, '#d6453d'); R(x, 154, 46, 1, 1, '#4a7bd1');
      R(x, 153, 48, 3, 1, '#9aa8bd'); R(x, 153, 50, 3, 1, '#9aa8bd');
    },
    kinder(x){
      // 깃발 줄
      const cs = ['#d6453d','#f2c84b','#5fa86a','#4a7bd1','#8b5cd6'];
      for (let i=0; i<14; i++){ const xx = 18 + i*11; const g = new Grid(7, 6); for (let r=0; r<5; r++) g.hl(r >> 1, 6 - (r >> 1), r, cs[i%5]); g.outline(); x.drawImage(g.canvas(), xx, 7 + (i%2)); }
      // 해 그림, 블록
      const sun = new Grid(14, 14); sun.disc(7, 7, 4, '#f2c84b'); for (let a=0; a<8; a++){ const ang = a/8*Math.PI*2; sun.px(7 + Math.round(Math.cos(ang)*6), 7 + Math.round(Math.sin(ang)*6), '#f2a93b'); } sun.px(5,6,OUT).px(9,6,OUT).hl(5,9,9,OUT); x.drawImage(sun.canvas(), 143, 34);
      [[22,72,'#d6453d'],[28,72,'#4a7bd1'],[25,67,'#f2c84b'],[150,74,'#5fa86a'],[156,74,'#f28bb3']].forEach(([a,b,c]) => { R(x, a-1, b-1, 7, 7, OUT); R(x, a, b, 5, 5, c); R(x, a, b, 5, 1, PX.shade(c, 0.3)); });
      // 칠판 크레용 낙서
      R(x, 48, 50, 6, 1, '#f28bb3'); R(x, 126, 50, 6, 1, '#f2c84b'); R(x, 130, 46, 3, 3, '#9ec5f0');
    },
    elementary(x){
      // 아이들 그림
      [[142,34,'#9ec5f0'],[151,34,'#fff2a8'],[142,46,'#f7a8b8'],[151,46,'#c8f0c0']].forEach(([a,b,c], i) => {
        R(x, a-1, b-1, 9, 11, OUT); R(x, a, b, 7, 9, '#f4f4f0'); R(x, a+1, b+1, 5, 5, c);
        R(x, a+2, b+2 + (i%2), 2, 2, ['#d6453d','#4a7bd1','#5fa86a','#f2a93b'][i]); R(x, a+1, b+7, 5, 1, '#5fa86a');
      });
      // 사물함
      for (let i=0; i<3; i++){ R(x, 20 + i*7, 68, 6, 10, '#6aa0d8'); R(x, 20 + i*7, 68, 6, 1, '#9ec5f0'); R(x, 22 + i*7, 72, 2, 1, OUT); }
    },
    examhall(x){
      // '시험 중' 표지(빨간 종이)와 좌석 배치표
      R(x, 141, 34, 20, 12, OUT); R(x, 142, 35, 18, 10, '#d6453d'); R(x, 144, 37, 14, 2, '#f4f4f0'); R(x, 144, 41, 9, 2, '#f4f4f0');
      R(x, 143, 49, 16, 12, OUT); R(x, 144, 50, 14, 10, '#f4f4f0'); for (let r=0; r<3; r++) for (let q=0; q<3; q++) R(x, 146 + q*4, 52 + r*3, 2, 1, '#9aa8bd');
    },
    hall(x){
      // 빨간 커튼
      for (let i=0; i<10; i++){ const c = i%2 ? '#8a1e24' : '#a8282e'; R(x, 30 + i, 8, 1, 58 - Math.max(0, i-6)*3, c); R(x, 149 - i, 8, 1, 58 - Math.max(0, i-6)*3, c); }
      R(x, 28, 8, 124, 3, '#8a1e24'); for (let xx=30; xx<150; xx+=6) R(x, xx, 11, 3, 2, '#a8282e');
      // 깃대
      R(x, 24, 20, 1, 46, '#e0b23a'); R(x, 25, 20, 9, 7, '#f4f4f0'); const em = new Grid(5, 5); em.disc(2, 2, 2, '#4a7bd1'); em.px(1,1,'#d6453d').px(2,1,'#d6453d').px(3,1,'#d6453d'); x.drawImage(em.canvas(), 27, 21);
      // 스포트라이트
      for (let y=8; y<80; y++){ const w = Math.round((y-8)*0.25); for (let xx=90-w; xx<=90+w; xx++) if ((xx + y) % 3 === 0) R(x, xx, y, 1, 1, 'rgba(255,240,200,0.18)'); }
    },
    police(x){
      // 매달린 전등과 불빛
      R(x, 89, 0, 2, 14, '#2a2a33'); R(x, 82, 14, 16, 4, '#3a3f46'); R(x, 84, 18, 12, 1, '#fff6c8');
      for (let y=19; y<96; y++){ const w = Math.round((y-19)*0.55); for (let xx=90-w; xx<=90+w; xx++) if ((xx + y) % 2 === 0) R(x, xx, y, 1, 1, 'rgba(255,246,200,0.16)'); }
      // 키 재는 줄 (오른쪽 벽)
      R(x, 141, 28, 20, 36, '#9aa0a8'); for (let y=30; y<64; y+=4) R(x, 141, y, y%8===2 ? 10 : 5, 1, '#3a3f46');
      // 경찰 배지 마크
      const b = new Grid(11, 12); b.rect(1, 1, 9, 7, '#e0b23a'); b.hl(2, 8, 8, '#e0b23a'); b.hl(3, 7, 9, '#e0b23a'); b.px(5, 10, '#e0b23a'); b.disc(5, 4, 2, '#2d4a86'); b.outline(); x.drawImage(b.canvas(), 22, 26);
    },
    military(x){
      // 위장망
      for (let xx=0; xx<SW; xx+=2){ const h = 2 + Math.floor(hash(xx, 3)*4); R(x, xx, 8, 2, h, hash(xx, 4) < 0.5 ? '#3e4a28' : '#56643a'); }
      // 깃발 (별)
      R(x, 142, 30, 18, 12, OUT); R(x, 143, 31, 16, 10, '#3e4a28'); R(x, 150, 33, 2, 6, '#f2c84b'); R(x, 148, 35, 6, 2, '#f2c84b');
      // 모래주머니
      for (let i=0; i<6; i++){ R(x, 18 + i*8, 74, 8, 5, '#c8b080'); R(x, 18 + i*8, 74, 8, 1, '#ddc898'); R(x, 18 + i*8, 78, 8, 1, '#9a8458'); }
      // 사격 표적
      const tg = new Grid(13, 13); tg.disc(6, 6, 6, '#f4f4f0'); tg.ring(6, 6, 4.5, '#d6453d'); tg.ring(6, 6, 2.5, '#d6453d'); tg.px(6, 6, '#d6453d'); tg.outline(); x.drawImage(tg.canvas(), 146, 46);
    },
    intel(x){
      // 옆 벽 모니터
      [[3,22],[3,40]].forEach(([a,b]) => { R(x, a, b, 10, 12, '#0b1626'); R(x, a, b, 10, 1, '#5ff4ff'); for (let i=0; i<4; i++) R(x, a+2, b+3+i*2, 2 + (i*3)%6, 1, '#2fb8c8'); });
      R(x, 141, 30, 20, 26, '#0b1626'); R(x, 141, 30, 20, 1, '#5ff4ff');
      for (let i=0; i<8; i++) R(x, 143 + (i%4)*4, 34 + Math.floor(i/4)*10, 3, 6, ['#2fb8c8','#5fd36a','#2fb8c8','#f2d54b'][i%4]);
      R(x, 150, 58, 2, 8, '#141b2e');
    },
    crisis(x){
      // 빨간 경광등
      [[30,9],[146,9]].forEach(([a,b]) => { R(x, a, b, 6, 4, '#ff3b3b'); R(x, a+1, b, 4, 1, '#ffb0b0'); R(x, a-1, b+4, 8, 2, '#24272e'); });
      // 작은 모니터 벽
      for (let r=0; r<3; r++) for (let q=0; q<2; q++){ const a = 141 + q*10, b = 22 + r*12; R(x, a, b, 9, 10, '#1a1c22'); R(x, a+1, b+1, 7, 7, r === 1 && q === 0 ? '#5a1a22' : '#0b2430'); R(x, a+2, b+3, 3, 1, r === 1 && q === 0 ? '#ff5a5a' : '#2fb8c8'); }
      // 경고 띠
      for (let xx=0; xx<SW; xx+=8){ R(x, xx, 64, 4, 2, '#f2c84b'); R(x, xx+4, 64, 4, 2, '#24272e'); }
    },
    tech(x){
      // 서버 랙 (양쪽)
      [[141,22],[151,22]].forEach(([a,b]) => { R(x, a, b, 9, 44, '#3a3f4a'); for (let i=0; i<10; i++){ R(x, a+1, b+2+i*4, 7, 3, '#22262e'); R(x, a+2, b+3+i*4, 1, 1, i%3 ? '#5fd36a' : '#ff6b6b'); R(x, a+4, b+3+i*4, 3, 1, '#5b6068'); } });
      R(x, 20, 26, 14, 10, '#3a3f4a'); R(x, 21, 27, 12, 8, '#0b2430'); R(x, 23, 30, 8, 1, '#5ff4ff'); R(x, 23, 32, 5, 1, '#5ff4ff');
      // 바닥 케이블
      D.line(x, 0, 150, 40, 140, '#3a3f4a'); D.line(x, 40, 140, 70, 145, '#3a3f4a');
    },
    future(x){
      // 떠 있는 홀로그램 고리
      for (let a=0; a<48; a++){ const ang = a/48*Math.PI*2; R(x, Math.round(150 + Math.cos(ang)*8), Math.round(40 + Math.sin(ang)*3), 1, 1, a%2 ? '#5ff4ff' : '#b98cff'); }
      for (let i=0; i<6; i++) R(x, 147 + i, 28 + (i%2)*2, 1, 8, 'rgba(95,244,255,0.5)');
      // 벽 네온 줄
      R(x, 16, 40, 1, 40, '#b98cff'); R(x, 163, 40, 1, 40, '#b98cff'); R(x, 0, 66, SW, 1, '#5ff4ff');
    },
  },
};
