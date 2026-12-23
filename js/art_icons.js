// 아이콘: 컨닝 도구 40종(16×16), UI 아이콘, 보조도구 아이콘
const IC = {
  w:'#f4f4f0', p:'#f3ecd2', ink:'#39425a', r:'#d6453d', rd:'#9e2e27', b:'#4a7bd1', bd:'#2f5aa8', bl:'#9ec5f0',
  y:'#f2c84b', yd:'#c98f22', g:'#5fa86a', gd:'#3f7d4c', gr:'#9aa0a8', grd:'#5b6068', pk:'#f28bb3', pkd:'#d9668f',
  pu:'#8b5cd6', pud:'#5e3aa8', cy:'#5ff4ff', cyd:'#2fb8c8', cyl:'#c8fbff', br:'#a9703f', brd:'#7a4a26',
  sk:'#f3c9a0', skd:'#d9a27a', k:'#2a2a33', gold:'#f2c14b', goldd:'#c98f22', lcd:'#9fd99a',
};
const arrowR = (g, x, y, c) => { g.rect(x, y-1, 3, 3, c); g.vl(x+3, y-3, y+3, c); g.vl(x+4, y-2, y+2, c); g.vl(x+5, y-1, y+1, c); g.px(x+6, y, c); };
const sparkle = (g, x, y, c = IC.w) => { g.px(x, y, c).px(x-1, y, c).px(x+1, y, c).px(x, y-1, c).px(x, y+1, c); };

// 컨닝 도구 40개 (베타버전 15에서 다시 그림). 16×16, 테두리 1칸은 비워 둔다 (다듬기가 외곽선·음영을 넣는다)
const SK2 = '#ffd6b4', SKD2 = '#eba987', W2 = '#fbf8f0', P2 = '#f6ecd0', INK2 = '#3a4a7a';
const TOOL_DRAW = {
  1: g => {   // 손바닥 메모
    for (const [x, t] of [[2,4],[5,2],[8,1],[11,3]]) g.rect(x, t, 2, 9 - t, SK2);
    g.rect(2, 8, 11, 5, SK2); g.rect(3, 13, 9, 1, SK2); g.rect(4, 14, 7, 1, SKD2); g.rect(13, 7, 2, 3, SK2);
    g.hl(4, 10, 9, INK2); g.hl(4, 8, 11, INK2); g.px(10, 11, '#e9604f');
  },
  2: g => {   // 지우개 메모
    g.rect(1, 5, 14, 7, W2); g.rect(1, 5, 14, 1, '#ffffff'); g.rect(9, 4, 6, 9, IC.b); g.rect(9, 4, 6, 1, '#7fa6f5'); g.hl(10, 14, 8, '#ffffff');
    g.hl(2, 7, 7, INK2); g.hl(2, 6, 9, INK2); g.hl(1, 8, 11, '#dcd6c8');
  },
  3: g => {   // 필통 메모
    g.rect(4, 1, 6, 7, P2); g.hl(5, 8, 3, INK2); g.hl(5, 7, 5, INK2);
    g.rect(1, 7, 14, 7, '#ff9a5a'); g.rect(1, 7, 14, 2, '#ffbf8a'); for (let x = 2; x < 14; x += 2) g.px(x, 9, IC.gold); g.rect(12, 9, 2, 2, IC.gr);
  },
  4: g => {   // 물병 라벨
    g.rect(6, 0, 4, 2, IC.b); g.rect(5, 2, 6, 1, '#7fa6f5'); g.rect(4, 3, 8, 12, '#bfe6f5'); g.vl(5, 4, 13, '#ecfaff');
    g.rect(4, 7, 8, 5, W2); g.hl(5, 10, 9, INK2); g.hl(5, 9, 10, INK2); g.vl(11, 3, 14, '#8cc8e0');
  },
  5: g => {   // 엿보기 (곁눈질하는 눈)
    g.oval(8, 8, 6.6, 4.2, W2); g.disc(10.5, 8, 2.8, '#6b4a2b'); g.disc(10.5, 8, 1.4, IC.k); g.px(9, 7, '#ffffff');
    g.hl(2, 14, 4, IC.k); g.px(3, 5, IC.k).px(13, 5, IC.k); g.px(4, 3, IC.k).px(8, 2, IC.k).px(12, 3, IC.k);
  },
  6: g => {   // 지우개 전달
    g.rect(1, 6, 8, 5, W2); g.rect(5, 6, 4, 5, IC.b); g.hl(2, 4, 8, INK2); arrowR(g, 9, 8, IC.r);
  },
  7: g => {   // 쪽지 전달
    g.rect(1, 4, 8, 8, P2); g.px(8, 4, null); g.rect(7, 4, 2, 2, '#e6d8b0'); g.hl(2, 6, 7, INK2); g.hl(2, 5, 9, INK2); arrowR(g, 9, 8, IC.r);
  },
  8: g => {   // 볼펜 속 쪽지
    g.line(2, 13, 11, 4, IC.b); g.line(3, 13, 12, 4, IC.b); g.line(3, 14, 12, 5, IC.bd); g.px(1, 14, IC.k);
    g.rect(11, 1, 4, 3, IC.r); g.px(12, 2, '#ff9a90'); g.px(6, 10, W2).px(7, 9, W2).px(8, 8, W2);
  },
  9: g => {   // 깔창 속 쪽지
    g.oval(8, 8, 4.6, 7, '#c9a06a'); g.oval(8, 8, 3.2, 5.6, '#e0c08e'); g.rect(5, 5, 6, 5, P2); g.hl(6, 9, 6, INK2); g.hl(6, 8, 8, INK2);
  },
  10: g => {  // 전자 손목시계
    g.rect(5, 0, 6, 16, '#2a2a33'); g.vl(6, 0, 15, '#4a4a55'); g.rect(2, 4, 12, 8, IC.grd); g.rect(3, 5, 10, 6, '#9fd99a'); g.rect(3, 5, 10, 1, '#c8f0c0');
    g.vl(5, 6, 9, IC.gd); g.vl(7, 6, 9, IC.gd); g.px(8, 7, IC.gd).px(8, 9, IC.gd); g.vl(10, 6, 9, IC.gd); g.vl(12, 6, 9, IC.gd); g.px(14, 6, IC.gr);
  },
  11: g => {  // 전자 계산기
    g.rect(3, 1, 10, 14, '#5b6068'); g.rect(3, 1, 10, 1, '#7a8088'); g.rect(4, 2, 8, 3, '#9fd99a'); g.hl(8, 10, 3, IC.gd);
    for (const y of [7, 9, 11, 13]) for (const x of [5, 7, 9, 11]) g.px(x, y, (x === 11 && y === 13) ? '#ff9a5a' : W2);
  },
  12: g => {  // 줄 이어폰
    g.disc(4, 3, 2.2, W2); g.disc(12, 3, 2.2, W2); g.px(4, 3, IC.gr).px(12, 3, IC.gr);
    g.line(4, 5, 7, 11, '#d8d2c4'); g.line(12, 5, 9, 11, '#d8d2c4'); g.rect(7, 11, 3, 2, '#d8d2c4'); g.vl(8, 13, 15, IC.gr);
  },
  13: g => {  // 무선 이어폰
    for (const x of [3, 10]){ g.disc(x + 1.5, 4, 2.4, W2); g.rect(x + 1, 5, 2, 8, W2); g.px(x + 1, 13, IC.gr).px(x + 2, 13, IC.gr); g.px(x + 2, 3, IC.k); }
  },
  14: g => {  // 스마트폰
    g.rect(4, 1, 8, 14, '#2a2a33'); g.rect(5, 2, 6, 11, '#4a7bd1'); g.rect(5, 2, 6, 3, '#7fb0ff'); g.hl(6, 9, 7, W2); g.hl(6, 8, 9, W2); g.px(7, 14, IC.gr).px(8, 14, IC.gr);
  },
  15: g => {  // 스마트워치
    g.rect(5, 0, 6, 16, '#e85a7a'); g.vl(6, 0, 15, '#ff8aa2'); g.rect(3, 3, 10, 10, '#2a2a33'); g.rect(4, 4, 8, 8, '#1d2a35');
    g.ring(8, 8, 2.5, IC.g); g.px(8, 6, IC.y).px(10, 8, IC.r); g.px(13, 6, IC.gr);
  },
  16: g => {  // 미니 홀로그램 팔찌
    for (let y = 1; y < 9; y++){ const w = Math.round((9 - y) * 0.6); g.hl(8 - w, 8 + w, y, (y % 2) ? '#c8fbff' : '#9ff3ff'); }
    g.oval(8, 12, 6, 2.8, IC.pu); g.oval(8, 12, 3.6, 1.2, null); for (let x = 5; x <= 11; x++) g.clr(x, 12); g.hl(4, 12, 14, IC.pud); g.px(8, 14, IC.y);
  },
  17: g => {  // 초고속 사고 증폭기 (뇌 + 번개)
    g.oval(7, 8, 6, 5.2, '#f5a3bf'); g.line(3, 7, 6, 9, '#d9668f'); g.line(7, 5, 9, 9, '#d9668f'); g.line(10, 7, 11, 11, '#d9668f'); g.px(4, 5, '#ffd0e0').px(5, 4, '#ffd0e0');
    g.line(13, 0, 10, 5, IC.y); g.hl(10, 14, 5, IC.y); g.line(14, 5, 11, 10, IC.y);
  },
  18: g => {  // AI 지우개
    g.rect(1, 5, 14, 7, '#e8f4ff'); g.rect(9, 5, 6, 7, IC.cyd); g.rect(9, 5, 6, 1, IC.cy); g.hl(2, 7, 8, IC.cyd); g.vl(7, 7, 10, IC.cyd); g.px(4, 10, IC.cyd); sparkle(g, 12, 2, IC.cy);
  },
  19: g => {  // AI 안경
    g.rect(1, 5, 6, 5, IC.k); g.rect(9, 5, 6, 5, IC.k); g.rect(2, 6, 4, 3, IC.cy); g.rect(10, 6, 4, 3, IC.cy); g.px(2, 6, IC.cyl).px(10, 6, IC.cyl);
    g.hl(7, 8, 6, IC.k); g.px(0, 6, IC.k).px(15, 6, IC.k); sparkle(g, 13, 2, IC.cy);
  },
  20: g => {  // AI 펜
    g.line(3, 13, 11, 5, IC.pu); g.line(4, 13, 12, 5, IC.pu); g.line(4, 14, 12, 6, IC.pud); g.disc(2, 14, 1.3, IC.cy); g.rect(11, 2, 3, 3, IC.pud); sparkle(g, 5, 4, IC.cy);
  },
  21: g => {  // AI 계산기
    g.rect(3, 1, 10, 14, IC.pu); g.rect(3, 1, 10, 1, '#a884f0'); g.rect(4, 2, 8, 4, '#1d2a35'); g.vl(5, 3, 4, IC.cy); g.px(6, 3, IC.cy); g.vl(7, 3, 4, IC.cy); g.vl(9, 3, 4, IC.cy);
    for (const y of [8, 10, 12]) for (const x of [5, 7, 9, 11]) g.px(x, y, IC.cyl);
  },
  22: g => {  // 단추 카메라
    g.disc(8, 8, 6.4, '#8a5a32'); g.ring(8, 8, 5, '#6b4423'); g.disc(8, 8, 2.6, IC.k); g.disc(8, 8, 1.4, IC.b); g.px(7, 7, '#ffffff');
    g.px(4, 4, '#4a2e16').px(12, 4, '#4a2e16').px(4, 12, '#4a2e16').px(12, 12, '#4a2e16'); g.px(13, 8, IC.r);
  },
  23: g => {  // AI 렌즈
    g.disc(8, 8, 6, '#bff8ff'); g.ring(8, 8, 4, IC.cyd); g.disc(8, 8, 1.6, IC.cyd); g.px(5, 5, '#ffffff').px(6, 5, '#ffffff'); sparkle(g, 13, 3, IC.cy);
  },
  24: g => {  // 스마트 섬유 셔츠
    g.rect(4, 3, 8, 12, W2); g.rect(1, 3, 3, 5, W2); g.rect(12, 3, 3, 5, W2); g.rect(6, 2, 4, 2, '#dcd6c8'); g.px(7, 3, IC.b).px(8, 3, IC.b);
    g.vl(8, 5, 13, IC.cy); g.hl(5, 8, 8, IC.cy); g.hl(8, 11, 11, IC.cy); g.px(5, 8, IC.cyd).px(11, 11, IC.cyd);
  },
  25: g => {  // 골전도 수신기
    for (let x = 3; x <= 12; x++){ const y = 2 + Math.round(Math.abs(x - 7.5) * 0.55); g.px(x, y, '#5b6068'); g.px(x, y + 1, IC.gr); }
    g.rect(2, 7, 3, 5, '#5b6068'); g.rect(11, 7, 3, 5, '#5b6068'); g.px(3, 8, IC.cy); g.px(15, 8, IC.cy).px(15, 10, IC.cy).px(14, 9, IC.cyd);
  },
  26: g => {  // 초소형 카메라
    g.rect(3, 5, 10, 7, '#2a2a33'); g.rect(3, 5, 10, 1, '#4a4a55'); g.rect(5, 3, 3, 2, '#2a2a33'); g.disc(8, 8.5, 2.2, '#5b6068'); g.disc(8, 8.5, 1.1, IC.b); g.px(7, 7, '#ffffff'); g.px(11, 7, IC.y);
  },
  27: g => {  // 초소형 이어폰 (귀 속)
    g.oval(8, 8, 5, 6.5, SK2); g.line(6, 4, 10, 5, SKD2); g.line(10, 5, 10, 10, SKD2); g.line(10, 10, 8, 12, SKD2); g.disc(8, 8, 1.3, IC.k); g.px(7, 7, IC.cy);
  },
  28: g => {  // 초소형 드론 정찰기 (파리)
    g.oval(4, 6, 3.2, 2.2, '#d8f0ff'); g.oval(12, 6, 3.2, 2.2, '#d8f0ff'); g.oval(8, 10, 2.2, 4, '#2a2a33'); g.disc(8, 5, 2.2, '#2a2a33');
    g.px(7, 5, IC.r).px(9, 5, IC.r); g.px(8, 13, IC.r); g.line(5, 14, 6, 11, IC.k); g.line(11, 14, 10, 11, IC.k);
  },
  29: g => {  // 투명망토
    g.hl(5, 10, 2, '#8fc6e8'); for (let y = 3; y < 15; y++){ const w = 3 + Math.round((y - 3) * 0.45); for (let x = 8 - w; x <= 8 + w; x++) g.px(x, y, ((x + y) % 3 === 0) ? '#a8d4f0' : '#d8eefb'); }
    g.px(7, 1, IC.b).px(8, 1, IC.b); sparkle(g, 12, 5, '#ffffff');
  },
  30: g => {  // 뇌파 수신기
    g.rect(3, 6, 10, 2, '#5b6068'); g.vl(4, 1, 5, '#5b6068'); g.vl(11, 1, 5, '#5b6068'); g.px(4, 0, IC.r); g.px(11, 0, IC.cy);
    for (let i = 0; i < 6; i++) g.line(1 + i * 2, i % 2 ? 10 : 13, 3 + i * 2, i % 2 ? 13 : 10, IC.cy);
  },
  31: g => {  // 천재 빙의장치 (학사모 쓴 유령)
    g.oval(8, 8, 5, 5, W2); g.rect(3, 8, 10, 5, W2); g.px(3, 13, W2).px(6, 13, W2).px(9, 13, W2).px(12, 13, W2);
    g.px(6, 8, IC.k).px(10, 8, IC.k); g.hl(7, 9, 10, IC.k); g.rect(4, 1, 8, 2, IC.k); g.rect(6, 3, 4, 1, IC.k); g.vl(12, 2, 5, IC.y);
  },
  32: g => {  // 미래 쪽지
    g.rect(3, 2, 10, 12, P2); g.ring(8, 8, 3, IC.pu); g.vl(8, 6, 8, IC.pu); g.hl(8, 9, 8, IC.pu); g.px(2, 2, IC.pu).px(13, 2, IC.pu).px(2, 13, IC.pu).px(13, 13, IC.pu);
  },
  33: g => {  // 텔레파시 모자 (은박 고깔)
    for (let y = 3; y < 13; y++){ const w = Math.round((y - 3) * 0.6); g.hl(8 - w, 8 + w, y, (y % 3) ? '#c8ccd4' : '#e6e9ee'); }
    g.hl(2, 14, 13, '#9aa0a8'); g.px(8, 2, '#e6e9ee'); g.px(4, 1, IC.cy).px(12, 1, IC.cy).px(2, 4, IC.cy).px(14, 4, IC.cy);
  },
  34: g => {  // 뉴럴링크 (칩)
    g.rect(4, 4, 8, 8, '#5b6068'); g.rect(6, 6, 4, 4, IC.k); g.px(7, 7, IC.cy);
    for (const v of [5, 7, 9, 11]){ g.px(3, v, IC.gold).px(12, v, IC.gold).px(v - 1, 3, IC.gold).px(v - 1, 12, IC.gold); }
  },
  35: g => {  // 독심술
    g.oval(8, 8, 6, 4, IC.pu); g.disc(8, 8, 2.6, IC.pk); g.px(8, 8, IC.k).px(9, 7, IC.k).px(7, 9, IC.k); sparkle(g, 2, 2, IC.pk); sparkle(g, 14, 13, IC.pk);
  },
  36: g => {  // 전 우주 데이터센터 링크 (행성 + 고리)
    g.disc(8, 8, 5, IC.b); g.px(6, 6, IC.g).px(7, 6, IC.g).px(6, 7, IC.g).px(10, 9, IC.g).px(9, 10, IC.g).px(10, 10, IC.g);
    for (let x = 1; x <= 15; x++){ const y = 8 + Math.round(Math.sin((x - 1) / 14 * Math.PI) * -1.5 + 1.5) - 1; g.px(x, y, IC.cy); }
    g.px(1, 7, IC.y).px(15, 9, IC.y).px(8, 2, IC.y);
  },
  37: g => {  // 미래 예언 수정구
    g.disc(8, 7, 5.4, '#b9a2f0'); g.disc(9, 8, 3, '#a184e6'); g.disc(6, 5, 1.4, '#ffffff'); g.px(10, 9, IC.cyl); g.rect(4, 12, 8, 3, '#7a4a26'); g.hl(5, 10, 12, '#a9703f');
  },
  38: g => {  // 시간정지 시계
    g.rect(7, 1, 2, 2, IC.gold); g.ring(8, 1, 1, IC.goldd); g.disc(8, 9, 5.6, IC.gold); g.disc(8, 9, 4, W2); g.rect(6, 7, 1, 5, INK2); g.rect(9, 7, 1, 5, INK2); g.px(13, 6, IC.goldd);
  },
  39: g => {  // 타임 스톤
    for (let y = 2; y <= 13; y++){ const w = y <= 5 ? (y - 2) * 2 + 1 : Math.max(0, 13 - y); g.hl(8 - w, 8 + w, y, '#3fd47a'); }
    g.line(8, 2, 4, 6, '#a8f5c6'); g.line(8, 2, 8, 13, '#2fb866'); g.hl(2, 14, 5, '#1e8a4a'); sparkle(g, 12, 3, '#ffffff');
  },
  40: g => {  // 신의 지혜 반지
    g.oval(8, 11.5, 5.2, 3.6, IC.gold); g.oval(8, 11.5, 3, 1.8, null); for (let y = 10; y <= 13; y++) for (let x = 6; x <= 10; x++) g.clr(x, y);
    g.hl(4, 12, 14, IC.goldd); g.disc(8, 5, 3, '#ffffff'); g.disc(8, 5, 1.8, '#bff8ff'); g.px(7, 4, '#ffffff'); g.px(3, 2, IC.y).px(13, 2, IC.y).px(8, 0, IC.y).px(2, 6, IC.y).px(14, 6, IC.y);
  },
};

function toolCanvas(id, unknown = false){
  return PX.sprite('t:' + id + (unknown ? 'x' : ''), () => {
    const g = new Grid(16, 16);
    (TOOL_DRAW[id] || TOOL_DRAW[1])(g);
    if (unknown){ g.outline(); return PX.silhouette(g.canvas(), '#141418', '#000000'); }
    return g.polish().canvas();
  });
}
const toolURL = (id, unknown) => PX.url('t:' + id + (unknown ? 'x' : ''), () => toolCanvas(id, unknown));

// UI 아이콘 (12×12)
const UI_DRAW = {
  coin: g => { g.disc(6,6,4.6,IC.gold); g.ring(6,6,3.2,IC.goldd); g.vl(6,4,8,IC.goldd); g.px(4,3,'#fff1b0'); },
  gem: g => { g.hl(3,8,2,'#9ff3ff'); g.hl(2,9,3,'#5fe0f0'); g.hl(1,10,4,'#5fe0f0'); for(let y=5;y<=10;y++){ const w=10-y; g.hl(6-w,5+w,y,y%2?'#2fb8c8':'#3fcadb'); } g.px(4,3,IC.w); },
  note: g => { g.rect(2,1,8,10,'#4a7bd1'); g.rect(3,2,6,8,'#5a8be1'); g.rect(4,3,4,2,IC.w); for(let y=2;y<11;y+=2) g.px(1,y,'#c8ccd4'); },
  tv: g => { g.rect(1,3,10,7,IC.k); g.rect(2,4,8,5,'#5fa86a'); g.px(4,5,IC.w); g.line(3,0,5,2,IC.k); g.line(8,0,6,2,IC.k); g.px(3,10,IC.k).px(8,10,IC.k); },
  album: g => { g.rect(0,1,12,10,'#8a5a32'); g.rect(1,2,10,8,'#bfe6f5'); g.disc(8,4,1.3,IC.gold); g.line(1,9,4,6,'#4fa86b'); g.line(4,6,7,9,'#4fa86b'); g.hl(1,10,9,'#4fa86b'); g.line(6,8,8,7,'#3d8a55'); g.line(8,7,10,9,'#3d8a55'); g.hl(5,6,0,IC.r); },   // 앨범 (사진 액자)
  mail: g => { g.rect(1,3,10,7,IC.w); g.line(1,3,5,7,IC.r); g.line(10,3,6,7,IC.r); },
  star: g => { const Y=IC.gold; g.vl(5,0,2,Y).vl(6,0,2,Y); g.hl(0,11,3,Y); g.hl(1,10,4,Y); g.hl(2,9,5,Y); g.hl(2,9,6,Y); g.hl(2,4,7,Y).hl(7,9,7,Y); g.hl(1,3,8,Y).hl(8,10,8,Y); g.px(1,9,Y).px(10,9,Y); g.px(5,2,'#fff1b0'); },
  cart: g => { g.hl(0,1,1,IC.k); g.line(2,1,3,7,IC.k); g.rect(3,3,8,4,IC.r); g.hl(3,10,7,IC.k); g.px(4,9,IC.k).px(9,9,IC.k); g.px(4,4,'#ff8a80'); },
  gear: g => { g.disc(6,6,3.6,IC.grd); [[6,0],[6,11],[0,6],[11,6],[2,2],[10,2],[2,10],[10,10]].forEach(([x,y])=>{ g.px(x,y,IC.grd); g.px(x+(x<6?1:x>6?-1:0), y+(y<6?1:y>6?-1:0), IC.grd); }); g.disc(6,6,1.4,IC.w); },
  lock: g => { g.ring(6,4,2.5,IC.grd); for(let y=4;y<8;y++) for(let x=0;x<12;x++) g.clr(x,y); g.rect(2,5,8,6,IC.gold); g.px(6,7,IC.k).px(6,8,IC.k); g.hl(2,9,5,'#ffe9a0'); },
  t_gacha: g => { g.disc(6,4,4,'#bfe6f5'); g.px(4,3,IC.r).px(7,5,IC.y).px(5,6,IC.g).px(8,2,IC.pk); g.px(4,2,IC.w); g.rect(2,8,8,4,IC.r); g.px(6,10,IC.y); },
  t_aux: g => { g.rect(1,4,10,7,IC.r); g.hl(1,10,6,IC.rd); g.rect(4,2,4,2,IC.k); g.px(6,7,IC.y); },
  t_helper: g => { g.disc(3.5,3.5,2,IC.sk); g.hl(2,5,1,IC.k); g.rect(1,6,5,5,IC.b); g.disc(8.5,4.5,2,IC.sk); g.hl(7,10,2,'#6b4a2b'); g.rect(6,7,5,4,IC.g); },
  t_upgrade: g => { g.rect(1,6,10,5,'#4a7bd1'); g.rect(2,7,8,3,'#5a8be1'); g.vl(6,0,5,IC.y); g.hl(4,8,2,IC.y); g.hl(5,7,1,IC.y); },
  t_verify: g => { g.rect(2,1,8,6,'#5fa86a'); g.hl(3,8,7,'#5fa86a'); g.hl(4,7,8,'#5fa86a'); g.hl(5,6,9,'#5fa86a'); g.line(3,4,5,6,IC.w); g.line(5,6,8,2,IC.w); },
  clock: g => { g.disc(2,2,1.6,IC.r); g.disc(9,2,1.6,IC.r); g.disc(5.5,6.5,4.6,'#e8524a'); g.disc(5.5,6.5,3.4,IC.w); g.vl(5,4,6,IC.k); g.hl(6,7,7,IC.k); g.px(5,7,IC.k); g.px(1,11,IC.k).px(10,11,IC.k); g.px(5,3,'#f0a8a0'); },   // 자명종
  fine: g => { g.rect(3,1,5,2,'#a9703f'); g.px(5,3,'#7a4a26'); g.oval(5.5,7.5,4.6,3.8,'#c98a4b'); g.rect(4,6,3,3,IC.gold); g.px(5,5,IC.gold).px(5,9,IC.gold); g.rect(9,4,3,1,IC.g); g.rect(10,3,1,3,IC.g); g.px(9,8,IC.r).px(10,9,IC.r).px(11,8,IC.r).px(10,7,IC.r).px(10,8,IC.r); },   // 돈 주머니 + 아래 화살표(감면)
  moon: g => { g.disc(5.5,6,5,'#ffd75e'); for(let y=0;y<12;y++) for(let x=0;x<12;x++){ if ((x-8.2)*(x-8.2)+(y-3.8)*(y-3.8) <= 13) g.clr(x,y); } g.px(2,6,'#e9b23a').px(3,8,'#e9b23a'); g.px(10,9,IC.w).px(9,10,'#c8e4ff').px(11,10,'#c8e4ff'); g.px(8,1,'#fff6c8'); },   // 초승달 + 별
  ticket: g => { g.rect(0,3,12,7,IC.y); g.clr(0,6); g.clr(11,6); g.vl(4,3,9,IC.yd); g.px(7,5,IC.r).px(8,6,IC.r).px(9,7,IC.r); },
  env: g => { g.rect(0,3,12,7,'#f0e2b6'); g.line(0,3,5,7,'#c9a66b'); g.line(11,3,6,7,'#c9a66b'); g.px(6,8,IC.r); },
  plus: g => { g.rect(5,1,2,10,IC.w); g.rect(1,5,10,2,IC.w); },
};
function uiCanvas(name){
  return PX.sprite('u:' + name, () => { const g = new Grid(12, 12); (UI_DRAW[name] || UI_DRAW.star)(g); return g.polish().canvas(); });
}
const uiURL = name => PX.url('u:' + name, () => uiCanvas(name));

// 보조도구 아이콘 (베타버전 15): 보조도구 이름마다 다른 그림. 없으면 예전 봉투 그림
const AUX_DRAW = {
  '도둑': g => { g.oval(9,10,6,5.4,'#e8dcc0'); g.px(5,9,'#c9b48a').px(12,12,'#c9b48a').px(8,13,'#c9b48a'); g.rect(6,1,6,4,'#1d1d22'); g.rect(6,3,6,2,IC.sk); g.hl(6,11,3,'#1d1d22'); g.px(7,3,IC.w).px(10,3,IC.w); g.rect(8,5,3,2,'#e8dcc0'); g.rect(7,8,4,4,'#5fbf6a'); g.vl(9,8,11,'#2f7d4c'); g.hl(8,10,9,'#2f7d4c'); },
  '건달': g => { g.disc(8,6,4.6,IC.sk); g.rect(3,1,10,3,'#1d1d22'); g.rect(4,5,4,2,'#16161c'); g.rect(9,5,4,2,'#16161c'); g.hl(7,9,5,'#16161c'); g.px(5,5,'#7a8aa0').px(10,5,'#7a8aa0'); g.hl(7,9,9,'#8a3b2b'); g.line(10,9,14,8,'#e0c080'); g.rect(3,11,10,5,'#d6453d'); g.px(5,13,IC.y).px(10,14,IC.y); g.px(6,11,IC.gold).px(7,12,IC.gold).px(8,12,IC.gold).px(9,11,IC.gold); },
  '테러범': g => { for (let i=0;i<3;i++){ g.rect(2+i*4,6,3,9,IC.r); g.px(2+i*4,6,'#ff8a80'); } g.rect(1,9,13,2,'#2b2b33'); g.rect(4,2,8,5,'#1d1d22'); g.rect(5,3,2,3,IC.r); g.rect(8,3,3,1,IC.r); g.rect(8,5,3,1,IC.r); g.line(12,3,15,1,IC.y); g.px(15,0,'#ff9a30'); },
  '소대장': g => { g.rect(1,7,14,7,'#56643a'); g.hl(1,14,7,'#6f7d48'); g.hl(0,15,13,'#3e4a28'); g.px(3,9,'#3e4a28').px(12,11,'#3e4a28'); g.px(8,1,IC.gold); g.hl(7,9,2,IC.gold); g.hl(6,10,3,IC.gold); g.hl(5,11,4,IC.gold); g.hl(6,10,5,IC.gold); g.hl(7,9,6,IC.gold); g.px(8,7,IC.gold); g.px(7,3,'#fff6c0').px(6,4,'#fff6c0'); },
  '중대장': g => { g.rect(0,8,16,6,'#56643a'); g.hl(0,15,8,'#6f7d48'); g.hl(0,15,13,'#3e4a28'); for (const x of [3,8,13]){ g.px(x,1,IC.gold); g.hl(x-1,x+1,2,IC.gold); g.hl(x-2,x+2,3,IC.gold); g.hl(x-1,x+1,4,IC.gold); g.px(x,5,IC.gold); g.px(x-1,2,'#fff6c0'); } },
  '4스타': g => { g.rect(0,3,16,10,'#c8282c'); g.hl(0,15,3,'#e04a3f'); g.hl(0,15,12,'#8a1e1e'); for (const x of [2,6,10,14]){ g.vl(x,5,9,IC.w); g.hl(x-1,x+1,6,IC.w); g.hl(x-1,x+1,7,IC.w); g.px(x-1,9,IC.w).px(x+1,9,IC.w); } g.vl(0,0,15,'#c8ccd4'); },
  '북한 간첩': g => { g.rect(2,2,12,4,'#5e5a32'); g.hl(1,14,1,'#6e6a3e'); g.hl(2,13,6,IC.r); g.hl(3,12,7,'#2b2a1a'); g.rect(7,2,2,2,IC.r); g.px(8,2,'#ff8a80'); g.rect(4,8,8,6,IC.sk); g.px(6,10,IC.k).px(9,10,IC.k); g.hl(7,8,12,'#8a3b2b'); g.rect(3,14,10,2,'#6e6a3e'); g.px(4,14,IC.r).px(11,14,IC.r); },
  '마피아': g => { g.rect(4,1,8,4,'#2a2a30'); g.hl(4,11,3,'#7a1a1a'); g.hl(1,14,5,'#2a2a30'); g.hl(6,9,1,'#3a3a44'); g.rect(1,9,3,2,'#6b4423'); g.rect(4,8,8,3,'#2b2b33'); g.disc(7,12,2,'#3a3a44'); g.rect(12,8,4,1,'#1d1d22'); g.px(14,9,'#1d1d22'); g.px(6,8,'#5b6068'); },
  '가위': g => { g.line(9,7,3,0,IC.grd); g.line(9,7,15,1,IC.grd); g.line(8,7,3,1,IC.w); g.px(9,8,IC.gr); g.ring(6,12,2.2,IC.r); g.ring(12,12,2.2,IC.r); g.hl(0,4,4,'#2b2b33'); g.hl(11,15,4,'#2b2b33'); g.px(5,3,IC.y).px(10,3,IC.y).px(7,2,IC.y); },
  '교장 스캔들 찌라시': g => { g.rect(2,1,11,14,IC.w); g.rect(3,3,5,4,IC.gr); g.disc(5.5,4.5,1.2,IC.sk); g.rect(9,3,2,4,IC.r); g.rect(9,8,2,1,IC.r); g.hl(3,11,9,IC.ink); g.hl(3,10,11,IC.gr); g.hl(3,11,13,IC.gr); g.px(12,1,null).px(12,2,'#dcdcd4').px(11,1,'#dcdcd4'); },
  '정년퇴직': g => { g.line(8,14,5,8,IC.gd); g.line(8,14,8,7,IC.gd); g.line(8,14,11,8,IC.gd); g.disc(4.5,6,2.3,IC.pk); g.disc(11.5,6,2.3,IC.y); g.disc(8,3.5,2.5,IC.r); g.px(4,6,IC.y).px(11,6,'#e9604f').px(8,3,IC.y); for(let y=9;y<=14;y++){ const w = Math.round((14-y)*0.6)+1; g.hl(8-w,8+w,y,'#f4ecd8'); } g.hl(6,10,11,IC.pu); },
  '감사팀': g => { g.rect(2,2,10,13,'#a9703f'); g.rect(3,4,8,10,IC.w); g.rect(5,1,4,3,IC.gr); g.hl(4,9,6,IC.ink); g.hl(4,8,8,IC.gr); g.hl(4,9,10,IC.gr); g.ring(11,11,2.4,IC.k); g.disc(11,11,1.6,'#bfe6f5'); g.line(13,13,15,15,IC.k); },
  '대치동 맘카페': g => { g.rect(4,1,8,14,IC.k); g.rect(5,2,6,11,'#fde7ef'); g.rect(6,4,4,2,IC.pk); g.rect(6,7,3,2,IC.w); g.rect(7,10,3,2,IC.pk); g.px(8,14,IC.gr); g.disc(13,3,2,IC.r); g.px(13,3,IC.w); },
  '청문회': g => { g.oval(8,4,3,3.4,IC.grd); g.hl(6,10,3,IC.gr); g.hl(6,10,5,IC.gr); g.vl(8,8,13,IC.grd); g.rect(5,13,7,2,IC.k); g.line(3,6,6,8,IC.k); g.line(13,6,10,8,IC.k); },
  '스파이': g => { g.rect(3,1,10,4,'#3a3a44'); g.oval(8,5,7,1.4,'#3a3a44'); g.disc(8,10,5,IC.sk); g.rect(3,8,4,3,IC.k); g.rect(9,8,4,3,IC.k); g.hl(7,8,9,IC.k); g.px(4,8,'#5a6a8a').px(10,8,'#5a6a8a'); g.hl(6,9,13,'#c9a07a'); },
  '국제범죄자': g => { g.rect(2,1,12,14,'#f0e2b6'); g.rect(2,1,12,3,IC.r); g.hl(4,11,2,IC.w); g.disc(8,8,2.4,'#5b6068'); g.rect(5,10,6,3,'#5b6068'); g.hl(4,11,14,'#c9a66b'); },
  '긴급재난': g => { g.oval(8,7,4.5,5,IC.r); for(let y=8;y<16;y++) for(let x=0;x<16;x++) if (y > 9) g.clr(x,y); g.rect(3,10,10,3,IC.grd); g.px(6,4,'#ff9a90').px(6,5,'#ff9a90'); g.line(1,2,2,4,IC.y); g.line(15,2,14,4,IC.y); g.px(8,0,IC.y); g.hl(2,13,13,IC.k); },
  '가림막': g => { for (const [x,c] of [[1,'#b9d4e8'],[6,'#d6e8f5'],[11,'#b9d4e8']]){ g.rect(x,2,4,11,c); g.vl(x,2,12,'#7a8a9a'); } g.vl(15,2,12,'#7a8a9a'); g.hl(1,15,1,'#7a8a9a'); g.px(2,13,'#5b6068').px(14,13,'#5b6068').px(2,14,'#5b6068').px(14,14,'#5b6068'); },
  '암막커튼': g => { g.hl(0,15,1,IC.grd); g.rect(1,2,6,13,'#2a2a3a'); g.rect(9,2,6,13,'#2a2a3a'); for (const x of [3,5,11,13]) g.vl(x,3,14,'#3d3d52'); g.px(0,1,IC.gold).px(15,1,IC.gold); },
  '용광로': g => { g.rect(2,3,12,12,'#6b6f78'); for (const y of [5,9,13]) g.hl(2,13,y,'#545862'); for (const y of [3,7,11]) g.px(7,y+1,'#545862'); g.rect(5,7,6,6,'#2a1d17'); g.rect(6,9,4,4,'#ff7a2a'); g.rect(7,8,2,2,IC.y); g.px(7,10,'#fff3a0'); g.rect(6,0,4,3,'#545862'); },
  'EMP': g => { g.ring(8,8,6.6,'#5ff4ff'); g.disc(8,8,4,'#2f5aa8'); g.disc(8,8,2.4,'#5ff4ff'); g.px(7,7,IC.w); g.px(1,1,IC.y).px(2,2,IC.y).px(14,1,IC.y).px(13,2,IC.y).px(1,14,IC.y).px(14,14,IC.y); },
  '크레딧 제한': g => { g.rect(1,4,14,9,'#4a7bd1'); g.hl(1,14,6,'#1d2a35'); g.rect(3,9,3,2,IC.gold); g.line(4,1,13,14,IC.r); g.line(5,1,14,14,IC.r); g.line(13,1,4,14,IC.r); g.line(14,1,5,14,IC.r); },
  '인공 구름 생성기': g => { g.disc(5,5,3,IC.w); g.disc(9,4,3.6,IC.w); g.disc(12,6,2.6,IC.w); g.rect(3,6,11,3,IC.w); g.rect(4,11,8,4,IC.grd); g.rect(5,12,2,2,IC.cy); g.px(9,12,IC.r); g.vl(8,9,10,IC.gr); },
  '인과율의 돌': g => { g.oval(8,9,5.4,6,'#6b4ab0'); g.oval(7,7,3,3,'#8b6ae0'); g.px(5,5,IC.w).px(6,5,'#d8c8ff'); g.vl(9,6,11,'#c8fbff'); g.hl(7,11,9,'#c8fbff'); g.px(1,2,IC.cyl).px(14,4,IC.cyl).px(13,14,IC.cyl); },
};
function auxCanvas(stage){
  return PX.sprite('a:' + stage, () => {
    const g = new Grid(16, 16), name = (SUPERVISORS[stage-1] || {}).aux;
    if (AUX_DRAW[name]) AUX_DRAW[name](g);
    else {
      const hue = Math.floor(hash(stage, 7) * 360), col = hslHex(hue, 55, 58), dk = hslHex(hue, 55, 38);
      g.rect(2, 3, 12, 10, '#f0e2b6'); g.line(2, 3, 7, 8, '#c9a66b'); g.line(13, 3, 8, 8, '#c9a66b');
      g.disc(8, 9, 2.6, col); g.disc(8, 9, 1.2, dk); g.px(7, 8, '#fff'); g.rect(10, 1, 4, 3, IC.r); g.px(11, 2, IC.w);
    }
    return g.polish().canvas();
  });
}
const auxURL = s => PX.url('a:' + s, () => auxCanvas(s));
function hslHex(h, s, l){
  s/=100; l/=100; const k = n => (n + h/30) % 12, a = s*Math.min(l, 1-l);
  const f = n => Math.round(255*(l - a*Math.max(-1, Math.min(k(n)-3, Math.min(9-k(n), 1)))));
  return '#' + [f(0), f(8), f(4)].map(v => v.toString(16).padStart(2,'0')).join('');
}
