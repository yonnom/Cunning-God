// 스토리 씬 1~13(게임에서는 안 씀)과 엔딩(베타버전 32 새 엔딩). 장면 캔버스 180×120.
const STW = 180, STH = 120;

// 3×5 숫자 글꼴
const DIGITS = { '0':['111','101','101','101','111'], '1':['010','110','010','010','111'], '5':['111','100','111','001','111'], '8':['111','101','111','101','111'] };
function drawNum(ctx, str, x, y, s, c){ [...str].forEach((ch, i) => { const d = DIGITS[ch]; if (!d) return; d.forEach((row, ry) => [...row].forEach((b, rx) => { if (b === '1') R(ctx, x + (i*4 + rx)*s, y + ry*s, s, s, c); })); }); }

const SK = {
  // 실루엣 엄마: 씬 1~12는 회색, 엔딩에서는 색으로 구별
  mom(which, reveal, fr = 0){
    const sp = which === 'A' ? MOM_A : MOM_B;
    const fill = !reveal ? '#2f3245' : which === 'A' ? '#7a3440' : '#34558a';
    const edge = !reveal ? '#15161f' : which === 'A' ? '#3a1218' : '#14223e';
    return PX.sprite('mom' + which + reveal + fr, () => PX.silhouette(personCanvas(sp, fr), fill, edge));
  },
  examiner(fr = 0){ return personCanvas({ sp:'shadow' }, fr); },
  me(o){ return personCanvas(o ? Object.assign({}, PROTAG, o) : PROTAG, 0); },
};
const flipC = new Map();
function flipped(c){ let f = flipC.get(c); if (!f){ f = PX.flip(c); flipC.set(c, f); } return f; }

// ===== 배경 =====
const BG = {
  room(ctx, night){
    R(ctx, 0, 0, STW, 84, night ? '#3a3550' : '#e8d6b4');
    for (let x=0; x<STW; x+=8) R(ctx, x, 0, 1, 84, night ? '#332f48' : '#dcc8a2');
    R(ctx, 0, 84, STW, 36, night ? '#4a3428' : '#a8744a');
    for (let y=88; y<120; y+=6) R(ctx, 0, y, STW, 1, night ? '#3e2b20' : '#946440');
    R(ctx, 0, 80, STW, 4, night ? '#2a1d17' : '#7a4a28');
  },
  window(ctx, x, y, night){
    R(ctx, x-1, y-1, 32, 26, '#f4eedc'); R(ctx, x, y, 30, 24, night ? '#1d2448' : '#7ec8ee');
    if (night){ const m = new Grid(8,8); m.disc(4,4,3,'#fff6c8'); x && ctx.drawImage(m.canvas(), x+20, y+3); for (let i=0;i<6;i++) R(ctx, x+2+Math.floor(hash(i,2)*26), y+2+Math.floor(hash(i,5)*20), 1, 1, '#ffffff'); }
    else { R(ctx, x+4, y+6, 8, 2, '#fff'); R(ctx, x+6, y+5, 4, 1, '#fff'); }
    R(ctx, x+14, y, 2, 24, '#f4eedc'); R(ctx, x, y+11, 30, 2, '#f4eedc');
  },
  desk(ctx, x, y, w = 40){
    R(ctx, x-1, y-1, w+2, 5, OUT); R(ctx, x, y, w, 3, '#cf9458'); R(ctx, x, y, w, 1, '#e0aa6c');
    R(ctx, x+2, y+3, 2, 14, '#5a3a1e'); R(ctx, x+w-4, y+3, 2, 14, '#5a3a1e');
  },
  books(ctx, x, y, n){ const cs = ['#d6453d','#4a7bd1','#5fa86a','#f2c84b','#8b5cd6']; for (let i=0;i<n;i++){ R(ctx, x-1, y - i*3 - 1, 13, 4, OUT); R(ctx, x, y - i*3, 11 - (i%2)*2, 2, cs[i%5]); } },
  library(ctx){
    R(ctx, 0, 0, STW, 120, '#6b4a30');
    for (let sy=6; sy<80; sy+=18){
      R(ctx, 0, sy+14, STW, 3, '#4a301e');
      for (let x=2; x<STW; ){ const w = 2 + Math.floor(hash(x, sy)*3), h = 9 + Math.floor(hash(sy, x)*5); R(ctx, x, sy+14-h, w, h, ['#d6453d','#4a7bd1','#5fa86a','#f2c84b','#8b5cd6','#e8e2d2'][Math.floor(hash(x+1, sy)*6)]); x += w + 1; }
    }
    R(ctx, 0, 84, STW, 36, '#8a5a3a'); R(ctx, 0, 84, STW, 2, '#4a301e');
  },
  street(ctx, mode){
    const sky = mode === 'dusk' ? ['#5a3a7a','#a8507a','#f2885a','#f7c070'] : mode === 'night' ? ['#0d1028','#151a3a','#1d2448','#252c58'] : ['#7ec8ee','#94d3f2','#aedff6','#c4e8f8'];
    sky.forEach((c,i) => R(ctx, 0, i*18, STW, 18, c));
    for (let i=0; i<9; i++){ const w = 14 + Math.floor(hash(i,1)*14), h = 24 + Math.floor(hash(i,3)*30), x = i*21 - 4; R(ctx, x, 72-h, w, h, mode === 'night' ? '#1a1a2a' : mode === 'dusk' ? '#3a2a4a' : '#9aa8bd'); for (let wy=72-h+4; wy<68; wy+=6) for (let wx=x+3; wx<x+w-2; wx+=5) if (hash(wx,wy) > 0.45) R(ctx, wx, wy, 2, 2, mode === 'day' ? '#d8e8f5' : '#f2d27a'); }
    R(ctx, 0, 72, STW, 14, '#8a8f98'); R(ctx, 0, 72, STW, 1, '#b8bcc4');
    R(ctx, 0, 86, STW, 34, '#3a3d44'); for (let x=4; x<STW; x+=20) R(ctx, x, 101, 10, 2, '#e8e2d2');
  },
  school(ctx){
    R(ctx, 0, 0, STW, 40, '#94d3f2'); R(ctx, 0, 0, STW, 14, '#7ec8ee');
    R(ctx, 10, 6, 160, 74, '#e8dcc0'); R(ctx, 10, 6, 160, 3, '#c9b890'); R(ctx, 9, 5, 162, 1, OUT);
    for (let r=0; r<3; r++) for (let c=0; c<8; c++){ const x = 16 + c*20, y = 14 + r*18; if (c === 3 || c === 4) continue; R(ctx, x, y, 12, 10, '#5a7a9a'); R(ctx, x, y, 12, 1, '#3a4a5a'); R(ctx, x+5, y, 1, 10, '#e8dcc0'); }
    R(ctx, 76, 10, 28, 8, '#2f5aa8'); R(ctx, 79, 13, 22, 2, '#ffffff');   // 학교 현판
    R(ctx, 80, 50, 20, 30, '#5a3a1e'); R(ctx, 89, 50, 2, 30, '#3a2412');   // 정문
    R(ctx, 0, 80, STW, 40, '#b8b0a0'); for (let y=86; y<120; y+=8) R(ctx, 0, y, STW, 1, '#a49c8c');
    R(ctx, 0, 80, STW, 2, '#8a8270');
  },
  dark(ctx, c = '#0d0b10'){ R(ctx, 0, 0, STW, STH, c); },
};

// ===== 씬 1~13 =====  reveal: 엔딩에서 엄마를 구별해서 그릴 때 true
const SCENE_DRAW = {
  1(ctx, t, rv){
    BG.room(ctx, false); BG.window(ctx, 120, 14, false);
    BG.desk(ctx, 94, 80, 40); BG.books(ctx, 120, 77, 3);
    ctx.drawImage(SK.me({ e:'side', sweat:1, m:'frown' }), 100, 44);
    ctx.drawImage(SK.mom('A', rv, 2), 50, 42 + (Math.floor(t*4)%2));
    if (Math.floor(t*3)%2) drawBang(ctx, 66, 22);
  },
  2(ctx, t){
    BG.library(ctx); BG.desk(ctx, 70, 86, 44);
    ctx.drawImage(SK.me({ e:'narrow', items:['book'] }), 80, 48);
    const lx = 108, ly = 70; R(ctx, lx, ly, 2, 16, '#3a3a44'); R(ctx, lx-4, ly-4, 10, 4, '#5fa86a');
    ctx.globalAlpha = 0.18 + 0.05*Math.sin(t*3); ctx.fillStyle = '#fff2a8'; ctx.beginPath(); ctx.moveTo(lx-4, ly); ctx.lineTo(lx-26, 88); ctx.lineTo(lx+14, 88); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  },
  3(ctx, t){
    BG.room(ctx, true); BG.window(ctx, 20, 12, true);
    BG.desk(ctx, 70, 82, 44); BG.books(ctx, 72, 79, 6); BG.books(ctx, 100, 79, 4);
    ctx.drawImage(SK.me({ e:'sleepy', m:'flat' }), 80, 44 + (Math.floor(t*1.5)%2));
    ctx.globalAlpha = 0.2; ctx.fillStyle = '#fff2a8'; ctx.beginPath(); ctx.moveTo(118, 60); ctx.lineTo(70, 90); ctx.lineTo(130, 90); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    R(ctx, 118, 60, 2, 22, '#3a3a44'); R(ctx, 114, 56, 10, 4, '#d6453d');
    const k = (t % 2)/2; ctx.globalAlpha = 1-k; drawZ(ctx, 98 + Math.round(k*6), 44 - Math.round(k*10)); ctx.globalAlpha = 1;
  },
  4(ctx, t){
    BG.room(ctx, false);
    R(ctx, 54, 14, 72, 92, OUT); R(ctx, 55, 15, 70, 90, '#fbf7ea');
    for (let y=24; y<100; y+=8) R(ctx, 62, y, 40, 1, '#c9c9c4');
    for (let y=26; y<96; y+=16){ const g = new Grid(9,9); g.ring(4,4,3.4,'#d6453d'); ctx.drawImage(g.canvas(), 104, y); }
    const s = Math.min(1, t*2); drawNum(ctx, '100', 66, 34, 4, '#d6453d'); R(ctx, 64, 58, Math.round(50*s), 2, '#d6453d');
    ctx.drawImage(SK.me({ m:'grin', e:'normal' }), 130, 58 + (Math.floor(t*6)%2 ? -2 : 0));
    for (let i=0; i<14; i++){ const x = Math.floor(hash(i,4)*180), y = ((t*40 + hash(i,8)*120) % 120); R(ctx, x, y, 2, 2, ['#f2c84b','#d6453d','#4a7bd1','#5fa86a'][i%4]); }
  },
  5(ctx, t){
    BG.room(ctx, true); drawTornPlan(ctx); BG.desk(ctx, 66, 82, 48);
    ctx.drawImage(SK.me({ e:'sleepy', m:'frown' }), 79, 50);
    const cx = 90, cy = 26; for (let i=0;i<5;i++){ const g = new Grid(14,10); g.disc(7,5,4.5,'#5a5a6a'); ctx.drawImage(g.canvas(), cx-30+i*10, cy-4 + (i%2)*2); }
    for (let i=0; i<12; i++){ const x = 64 + Math.floor(hash(i,1)*52), y = 36 + ((t*60 + hash(i,2)*40) % 40); R(ctx, x, y, 1, 3, '#7fa8d8'); }
    [[40,100],[130,104],[56,110],[146,96]].forEach(([x,y]) => { const g = new Grid(7,6); g.disc(3,3,2.6,'#f4f4f0'); g.px(2,2,'#c9c9c4').px(4,3,'#c9c9c4'); g.outline(); ctx.drawImage(g.canvas(), x, y); });
  },
  6(ctx, t){
    // 영재학교 정문 앞 게시판. 손가락으로 이름을 찾아 내려가지만 끝까지 없다 (베타버전 9)
    BG.school(ctx);
    // 게시판
    R(ctx, 58, 18, 84, 64, OUT); R(ctx, 59, 19, 82, 62, '#fbf7ea'); R(ctx, 59, 19, 82, 9, '#2f5aa8');
    R(ctx, 80, 22, 40, 3, '#ffffff');
    R(ctx, 64, 82, 3, 22, '#5a3a1e'); R(ctx, 133, 82, 3, 22, '#5a3a1e');
    for (let y=32; y<78; y+=5){ R(ctx, 64, y, 26 + Math.floor(hash(y,1)*10), 2, '#5b6068'); R(ctx, 102, y, 24 + Math.floor(hash(y,2)*12), 2, '#5b6068'); }
    const k = Math.min(1, t / 2.2), hy = 31 + Math.round(k * 46);
    if (t < 2.4){ ctx.globalAlpha = 0.45; R(ctx, 100, hy, 38, 4, '#f2c84b'); ctx.globalAlpha = 1; }   // 찾는 줄
    // 기뻐하는 다른 학생들(실루엣)
    const jump = i => (Math.floor(t * 4 + i) % 2) * 3;
    [[8, 0], [30, 1], [150, 2]].forEach(([x, i]) => { ctx.drawImage(PX.sprite('kidSil', () => PX.silhouette(personCanvas({ b:'t', h:'short' }, 0), '#4a5266', '#2a2e3a')), x, 64 - jump(i)); });
    // 대리시험자: 처음엔 손을 뻗어 찾고, 끝나면 굳어서 땀
    const done = t > 2.4;
    ctx.drawImage(SK.me(done ? { e:'wide', m:'open', sweat:1 } : { e:'narrow', m:'flat' }), 104, 66 + (done && t < 2.8 ? Math.round((2.8 - t) * 6) : 0));
    if (!done){ const fx = 118, fy = 72; D.line(ctx, fx, fy, 112, hy + 2, '#2f3f6a'); R(ctx, 111, hy + 1, 2, 2, SKIN); }
    if (done && Math.floor(t * 3) % 2) drawBang(ctx, 112, 54, '#9aa8bd');
  },
  7(ctx, t){
    BG.street(ctx, 'dusk');
    const x = 20 + ((t*10) % 140);
    ctx.drawImage(SK.me({ e:'sleepy', m:'frown', items:['reject'] }), Math.round(x), 50 + (Math.floor(t*3)%2));
    R(ctx, 0, 100, STW, 20, '#2a2a33');
  },
  8(ctx, t, rv){
    BG.room(ctx, false);
    ctx.drawImage(SK.me({ e:'sleepy', m:'frown' }), 60, 44);
    ctx.drawImage(SK.mom('B', rv), 50, 42);
    R(ctx, 104, 18, 56, 74, OUT); R(ctx, 105, 19, 54, 72, '#fbf7ea'); R(ctx, 105, 19, 54, 8, '#5fa86a');
    R(ctx, 110, 30, 44, 1, '#9aa8bd'); R(ctx, 110, 34, 12, 2, '#5b6068');
    for (let y=42; y<88; y+=6) R(ctx, 110, y, 44, 1, '#e0dccc');
    if (Math.floor(t*2)%2){ R(ctx, 103, 17, 58, 1, '#f2c14b'); R(ctx, 103, 92, 58, 1, '#f2c14b'); R(ctx, 103, 17, 1, 76, '#f2c14b'); R(ctx, 160, 17, 1, 76, '#f2c14b'); }
  },
  9(ctx, t, rv){
    BG.room(ctx, false);
    R(ctx, 140, 20, 30, 64, '#fff6d8'); R(ctx, 139, 19, 1, 66, OUT); R(ctx, 128, 20, 12, 64, '#8a5a32');
    // 벽에 붙은 입시 컨설팅 학원 전단지(학사모 그림)
    R(ctx, 99, 22, 18, 22, OUT); R(ctx, 100, 23, 16, 20, '#fbf7ea'); R(ctx, 100, 23, 16, 4, '#2f5aa8');
    R(ctx, 103, 30, 10, 2, '#1d1d22'); R(ctx, 105, 32, 6, 3, '#1d1d22'); R(ctx, 112, 31, 1, 4, '#f2c14b');
    R(ctx, 102, 37, 12, 1, '#9aa8bd'); R(ctx, 102, 40, 8, 1, '#9aa8bd');
    const x = 30 + Math.min(1, t/2.2) * 90;
    ctx.drawImage(SK.mom('A', rv), Math.round(x), 42 + (Math.floor(t*8)%2));
    ctx.drawImage(SK.me({ e:'wide', m:'open' }), 20, 46);
    if (Math.floor(t*6)%2) R(ctx, Math.round(x)+19, 66, 2, 2, '#ffe066');
  },
  10(ctx, t, rv){
    // 밤길: 걷던 엄마에게 차가 달려든다 → 섬광 → 멈춘 차와 쓰러진 엄마 (베타버전 9)
    BG.street(ctx, 'night');
    const m = SK.mom('B', rv);
    if (t < 1.6){
      ctx.drawImage(m, Math.round(126 - t * 6), 48 + (Math.floor(t * 4) % 2));
      if (t > 0.9) drawBang(ctx, Math.round(126 - t * 6) + 8, 28);   // 불빛을 보고 놀람
      if (t < 1.0){ ctx.globalAlpha = Math.min(0.6, t * 0.6); ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.moveTo(0, 86); ctx.lineTo(70, 74); ctx.lineTo(70, 104); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1; }
      else drawCar(ctx, Math.round(-44 + (t - 1.0) / 0.6 * 120), 70);
      return;
    }
    if (t < 1.85){ R(ctx, 0, 0, STW, STH, '#ffffff'); return; }
    drawCar(ctx, 34, 70);
    if (Math.floor(t * 2) % 2){ R(ctx, 34 + 36, 79, 2, 3, '#f2a83b'); R(ctx, 34 + 2, 79, 2, 3, '#f2a83b'); }   // 비상등
    drawFallen(ctx, m, 104, 109);
    R(ctx, 96, 104, 6, 5, '#e8e2d2'); R(ctx, 150, 106, 4, 3, '#d6453d'); R(ctx, 90, 110, 4, 2, '#f2c84b');
  },
  11(ctx, t){
    BG.dark(ctx, '#2a0d12');
    for (let i=0; i<24; i++){ const a = i/24*Math.PI*2 + t*0.2; D.line(ctx, 90 + Math.cos(a)*40, 60 + Math.sin(a)*40, 90 + Math.cos(a)*120, 60 + Math.sin(a)*120, '#4a1820'); }
    const b = bustCanvas(Object.assign({}, PROTAG, { e:'angry', m:'flat' }));
    ctx.drawImage(b, 90 - 44, 16, 88, 88);
  },
  12(ctx, t){
    BG.dark(ctx, '#0d0b10');
    R(ctx, 0, 92, STW, 28, '#17141c');
    ctx.drawImage(SK.me({ e:'narrow', m:'flat' }), 40, 50);
    const ex = SK.examiner(); ctx.drawImage(flipped(ex), 112, 46);
    const ey = 46 + 9; if (Math.floor(t*2)%2 === 0){ R(ctx, 112+9, ey, 1, 1, '#ff3b3b'); R(ctx, 112+12, ey, 1, 1, '#ff3b3b'); }
    const k = Math.min(1, t/2); const envX = 112 - Math.round(k*36);
    R(ctx, envX-1, 69, 11, 7, OUT); R(ctx, envX, 70, 9, 5, '#f0e2b6'); R(ctx, envX+3, 72, 3, 1, '#c9a66b');
    R(ctx, 70, 106, 22, 10, '#f4f4f0'); R(ctx, 72, 108, 10, 1, '#9aa8bd'); R(ctx, 72, 111, 16, 1, '#d6453d');
  },
  13(ctx, t){
    BG.dark(ctx, '#1d1410');
    const b = bustCanvas(Object.assign({}, PROTAG, { e:'narrow', m:'flat' }));
    ctx.drawImage(b, 90 - 33, 6, 66, 66);
    const ex = 60, ey = 70;
    R(ctx, ex-2, ey-2, 64, 40, OUT); R(ctx, ex, ey, 60, 36, '#f0e2b6'); D.line(ctx, ex, ey, ex+30, ey+16, '#c9a66b'); D.line(ctx, ex+59, ey, ex+30, ey+16, '#c9a66b');
    R(ctx, ex+6, ey-6, 48, 6, '#7fa86a'); R(ctx, ex+8, ey-5, 10, 1, '#5f8a4a');
    R(ctx, ex-8, ey+10, 10, 12, SKIN); R(ctx, ex+58, ey+10, 10, 12, SKIN);
  },
};

// ===== 씬 재생기 =====
const Story = {
  open(no, opts = {}){
    return new Promise(resolve => {
      Game.paused++;
      const sc = SCENES[no];
      const ov = document.createElement('div'); ov.className = 'full';
      ov.innerHTML = `<button class="pbtn plain skip">건너뛰기</button>
        <div class="stage"><canvas width="${STW}" height="${STH}"></canvas></div>
        <div class="cap"><div class="ct"></div><div class="tapnext">화면을 누르면 넘어가요</div></div>`;
      document.getElementById('layer').appendChild(ov);
      const cv = ov.querySelector('canvas'), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
      const ct = ov.querySelector('.ct');
      const label = no === 13 ? '' : `<b>#${no}</b> `;
      const text = sc.t; let shown = 0, t0 = performance.now(), raf;
      const loop = () => {
        const t = (performance.now() - t0) / 1000;
        ctx.clearRect(0, 0, STW, STH); SCENE_DRAW[no](ctx, t, false);
        shown = Math.min(text.length, Math.floor(t * 18));
        ct.innerHTML = label + esc(text.slice(0, shown)).replace(/\n/g, '<br>');
        raf = requestAnimationFrame(loop);
      };
      loop();
      Sound.play('click');
      const close = () => { cancelAnimationFrame(raf); ov.remove(); Game.paused = Math.max(0, Game.paused - 1); resolve(); };
      ov.addEventListener('click', e => {
        if (e.target.closest('.skip')) return close();
        if (shown < text.length){ t0 -= 10000; return; }
        close();
      });
    });
  },

  // 엔딩 (베타버전 32, 새로 만듦): 100점 시험지를 든 주인공 → 출제자와 똑같이 생긴 사람(도플갱어)이 걸어 들어옴 →
  // 시험지: 주인공 → 출제자 → 도플갱어 → 도플갱어는 기뻐하며 퇴장 → 출제자가 돈뭉치를 주인공에게 주고 퇴장 →
  // 주인공 클로즈업, 가면을 벗자 새로운 얼굴 → 제목.
  // 베타버전 38: 자동으로 넘어가지 않는다. 장면이 끝나면 멈추고 '화면을 누르면 넘어가요'가 깜빡인다.
  // 장면 도중에 누르면 그 장면 끝으로, 끝난 뒤 누르면 다음 장면으로
  ending(){
    return new Promise(resolve => {
      Game.paused++;
      Sound.playBGM('bgm_story');
      const ov = document.createElement('div'); ov.className = 'full';
      ov.innerHTML = `<button class="pbtn plain skip">건너뛰기</button>
        <div class="stage"><canvas width="${STW}" height="${STH}"></canvas>
          <div class="etitle"><small>가면 뒤의 진짜 얼굴</small><b>컨닝의 신</b></div>
          <div class="esay l">“나는 컨닝의 신이 <b>아니다</b>”</div><div class="esay r">“나는 <b>컨닝의 신</b>이다”</div></div>
        <div class="cap"><div class="ct"></div></div>
        <div class="tapnext">화면을 누르면 넘어가요 ▶</div>`;
      document.getElementById('layer').appendChild(ov);
      const cv = ov.querySelector('canvas'), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
      const ct = ov.querySelector('.ct'), titleEl = ov.querySelector('.etitle'), tapEl = ov.querySelector('.tapnext');
      const sayL = ov.querySelector('.esay.l'), sayR = ov.querySelector('.esay.r');
      const fired = new Set(), once = k => !fired.has(k) && !!fired.add(k);
      const tint = (c, a) => { ctx.globalAlpha = a; R(ctx, 0, 0, STW, STH, c); ctx.globalAlpha = 1; };
      const fadeIn = (t, d = 0.35) => { if (t < d) tint('#000000', 1 - t/d); };
      const big = (c, x, y, s = 2) => ctx.drawImage(c, Math.round(x), Math.round(y), c.width*s, c.height*s);
      const clamp = (v) => Math.max(0, Math.min(1, v));
      const ease = k => k * k * (3 - 2 * k);
      const lerp = (a, b, k) => a + (b - a) * k;
      // 사람들 (2배, 발끝 y = 108)
      const Y = 28, PX_ME = 10, PX_EX = 66, PX_DOP = 116;
      const me = (o = {}) => personCanvas({ ...PROTAG, ...o }, 0);
      const ex = fr => flipped(grinExaminer(fr));
      const walkY = (t, on) => on ? -(Math.floor(t * 6) % 2) * 2 : 0;
      const hold = (spr, x, y) => ctx.drawImage(spr, Math.round(x + 22 - spr.width / 2), Math.round(y + 44));   // 몸 앞, 손 높이
      const fly = (spr, x0, x1, k, h = 14) => ctx.drawImage(spr, Math.round(lerp(x0, x1, k) + 22 - spr.width / 2), Math.round(Y + 44 - Math.sin(k * Math.PI) * h));
      const room = (door) => { endRoom(ctx, door); };

      const steps = [
        // 0. 100점 시험지를 든 주인공
        { d:3.4, cap:'“드디어 마지막 시험도 <b>100점</b>이다..!”',
          f: t => {
            room(0); big(me({ e:'narrow', m:'smirk' }), PX_ME, Y); hold(paper100(), PX_ME, Y);
            if (Math.floor(t * 2) % 2 === 0) endSpark(ctx, PX_ME + 30, Y + 42);
            fadeIn(t);
          }},
        // 1. 문이 열리고 출제자와 똑같이 생긴 누군가가 걸어 들어온다
        { d:4.6, cap:'<b>시험 출제자</b>와 함께 들어오는 <b>그 녀석</b>.',
          f: t => {
            const door = clamp(t / 0.6);
            room(door);
            big(me({ e:'narrow', m:'flat' }), PX_ME, Y); hold(paper100(), PX_ME, Y);
            const ke = ease(clamp((t - 0.5) / 2.2)), kd = ease(clamp((t - 0.9) / 2.4));
            const xe = lerp(184, PX_EX, ke), xd = lerp(200, PX_DOP, kd);
            big(me({ e:'normal', m:'flat' }), xd, Y + walkY(t, kd > 0 && kd < 1));
            big(ex(0), xe, Y + walkY(t + 0.3, ke > 0 && ke < 1));
            if (t > 2.8){   // 똑같은 두 얼굴을 번갈아 비춘다
              const on = Math.floor((t - 2.8) * 3) % 2;
              ctx.globalAlpha = 0.35; R(ctx, on ? PX_DOP : PX_ME, Y, 44, 80, '#fff6d8'); ctx.globalAlpha = 1;
              if (once('same')) Sound.play('gcard');
            }
          }},
        // 2. 주인공 → 출제자 → 그 녀석 (베타버전 41: 예전 장면 3·4를 하나로 합침, 장면 4 대사는 뺌)
        { d:4.4, cap:'<b>100점 시험지</b>를 넘겨준다…',
          f: t => {
            room(1);
            big(me({ e:'narrow', m:'flat' }), PX_ME, Y);
            big(ex(Math.floor(t * 2) % 2), PX_EX, Y);
            const k1 = ease(clamp((t - 0.6) / 1.2)), k2 = ease(clamp((t - 2.4) / 1.2));
            big(me({ e: k2 >= 1 ? 'wide' : 'normal', m: k2 >= 1 ? 'open' : 'flat' }), PX_DOP, Y);
            const pp = paper100();
            if (k1 <= 0) hold(pp, PX_ME, Y);
            else if (k1 < 1) fly(pp, PX_ME, PX_EX, k1);
            else if (k2 <= 0){ hold(pp, PX_EX, Y); if (once('p1')) Sound.play('click'); }
            else if (k2 < 1) fly(pp, PX_EX, PX_DOP, k2);
            else { hold(pp, PX_DOP, Y); if (once('p2')) Sound.play('click'); }
          }},
        // 3. 그 녀석은 기뻐한다 (베타버전 40: 문밖으로 나가지 않고 시험지를 든 채 그 자리에 선다)
        { d:3.6, cap:'기뻐하는 <b>그 녀석</b>을 보니 어딘가 씁쓸하다.',
          f: t => {
            room(1);
            big(me({ e:'narrow', m:'frown' }), PX_ME, Y);
            big(ex(0), PX_EX, Y);
            const jump = t < 2.6 ? Math.round(Math.abs(Math.sin(t * Math.PI * 2.2)) * 10) : 0;
            big(me({ e:'blink', m:'grin' }), PX_DOP, Y - jump);
            // 시험지를 머리 위로 흔든다
            ctx.drawImage(paper100(), Math.round(PX_DOP + 30), Math.round(Y - 6 - jump + (t < 2.6 ? (Math.floor(t * 6) % 2) * 2 : 0)));
            if (t < 2.8){ endNote(ctx, PX_DOP + 4, Y + 2 - ((t * 20) % 14)); endNote(ctx, PX_DOP + 40, Y + 10 - ((t * 16 + 6) % 14)); }
            if (jump > 8 && once('j' + Math.floor(t * 2.2))) Sound.play('success');
          }},
        // 4. 출제자가 돈다발을 주고 출제자만 나간다 (그 녀석은 시험지를 든 채 남는다)
        { d:4.6, cap:'나에게 남은 건 <b>작은 돈다발</b>.',
          f: t => {
            room(t < 4.0 ? 1 : 1 - clamp((t - 4.0) / 0.5));
            const k = ease(clamp((t - 0.5) / 1.2));
            const kx = ease(clamp((t - 2.3) / 1.6)), xe = lerp(PX_EX, 190, kx);
            big(me({ e:'narrow', m:'flat' }), PX_ME, Y);
            big(me({ e:'normal', m:'smile' }), PX_DOP, Y); ctx.drawImage(paper100(), Math.round(PX_DOP + 30), Math.round(Y - 6));
            big(ex(Math.floor(t * 2) % 2), xe, Y + walkY(t, kx > 0 && kx < 1));
            if (k <= 0) hold(cashSprite(), PX_EX, Y); else if (k < 1) fly(cashSprite(), PX_EX, PX_ME, k, 10); else { hold(cashSprite(), PX_ME, Y); if (once('cash')) Sound.play('coin'); }
          }},
        // 5. 클로즈업 (베타버전 40): 두 사람이 화면 가득 → 화면이 둘로 갈라진다.
        //    왼쪽(나)은 가면을 벗고 전혀 다른 얼굴, "나는 컨닝의 신이 아니다" / 오른쪽(그 녀석)은 사악하게 웃으며 "나는 컨닝의 신이다"
        { d:10.6, cap:'',
          f: t => {
            endSplit(ctx, t);
            if (t > 3.6 && once('peel')) Sound.play('gcard');
            // 베타버전 44: 양쪽 다 조명이 다 내려온 뒤에 대사와 효과음
            if (t > END_T.lSay && once('reveal')){ Sound.play('rare'); sayL.classList.add('on'); }
            if (t > END_T.rSay && once('sayR')){ Sound.play('rare'); sayR.classList.add('on'); }
            fadeIn(t, 0.4);
          }},
        // 6. 제목
        { d:3.6, cap:'',
          f: t => {
            endSplit(ctx, 20);
            tint('#000000', Math.min(0.72, t * 0.9));
            if (once('title')){ titleEl.classList.add('on'); sayL.classList.remove('on'); sayR.classList.remove('on'); Sound.play('gnew'); }
          }},
      ];
      let i = 0, t0 = performance.now(), raf, lastCap = null;
      const show = t => { const c = typeof steps[i].cap === 'function' ? steps[i].cap(t) : steps[i].cap; if (c !== lastCap){ ct.innerHTML = c; lastCap = c; } };
      // 베타버전 42: 마지막 문구·확인 화면을 없앴다. 제목 화면 다음에 화면이 천천히 어두워지고 "THE END..."가 떠오른 뒤 저절로 닫힌다 (THE END가 뜬 뒤 누르면 바로 닫힌다)
      let ended = false, endShown = false, closed = false, endTimer = 0;
      const close = () => {
        if (closed) return; closed = true; clearTimeout(endTimer);
        ov.remove(); Game.paused = Math.max(0, Game.paused - 1); Sound.playBGM('bgm_main'); resolve();
      };
      const finish = () => {
        if (ended) return; ended = true;
        cancelAnimationFrame(raf);
        endSplit(ctx, 20); tint('#000000', 0.72); sayL.classList.remove('on'); sayR.classList.remove('on');
        titleEl.classList.add('on');
        ov.querySelector('.skip')?.remove(); tapEl.remove(); ct.innerHTML = '';
        const end = document.createElement('div'); end.className = 'theend'; end.innerHTML = 'THE END<i>.</i><i>.</i><i>.</i>';
        ov.appendChild(end);
        requestAnimationFrame(() => ov.classList.add('fadeout'));
        setTimeout(() => { end.classList.add('on'); endShown = true; }, 1700);
        endTimer = setTimeout(close, 6200);
      };
      const next = () => { i++; t0 = performance.now(); lastCap = null; if (i >= steps.length) finish(); else Sound.play('click'); };
      const loop = () => {
        const t = Math.min(steps[i].d, (performance.now() - t0) / 1000);   // 장면 끝에서 멈춘다
        ctx.clearRect(0, 0, STW, STH); steps[i].f(t); show(t);
        tapEl.classList.toggle('ready', t >= steps[i].d);
        raf = requestAnimationFrame(loop);
      };
      loop();
      ov.addEventListener('click', e => {
        if (e.target.closest('.skip')){ cancelAnimationFrame(raf); i = steps.length; return finish(); }
        if (ended){ if (endShown) close(); return; }
        if (i >= steps.length) return;
        if ((performance.now() - t0) / 1000 < steps[i].d) t0 = performance.now() - steps[i].d * 1000;   // 장면 도중: 그 장면 끝으로
        else { next(); }
      });
    });
  },

  // 검증 결과 컷: 의문의 검은 인물
  verifyCut(ctx, success, t){
    R(ctx, 0, 0, 120, 60, '#141018'); R(ctx, 0, 48, 120, 12, '#1d1820');
    const me = SK.me(success ? { e:'normal', m:'smile' } : { e:'sleepy', m:'frown', sweat:1 });
    if (success) ctx.drawImage(me, 30, 12);
    else { const dip = Math.floor(t*3)%2 ? 3 : 1; ctx.drawImage(me, 0, 0, 22, 18, 30, 12 + dip, 22, 18); ctx.drawImage(me, 0, 18, 22, 22, 30, 30, 22, 22); }
    const ex = flipped(SK.examiner()); ctx.drawImage(ex, 70, 10);
    if (Math.floor(t*2)%2 === 0){ R(ctx, 79, 19, 1, 1, '#ff3b3b'); R(ctx, 82, 19, 1, 1, '#ff3b3b'); }
    if (success){ const k = Math.min(1, t/1.2); drawEnv(ctx, Math.round(70 - k*20), 32); }
  },
};
// 씬 5 (베타버전 13): 벽에 붙은 공부 계획표가 대각선으로 찢어져 아래쪽이 떨어져 나갔다. 떨어진 조각은 바닥에.
function drawTornPlan(ctx){
  const x0 = 124, y0 = 10, w = 44, h = 50;
  const plan = PX.sprite('plan', () => {
    const g = new Grid(w, h);
    g.rect(0, 0, w, h, '#fbf7ea'); g.rect(0, 0, w, 7, '#d6453d');           // 빨간 제목 칸
    g.hl(4, 18, 3, '#ffffff'); g.hl(22, 34, 3, '#ffffff');                       // 제목 글씨처럼
    for (let c = 1; c < 5; c++) g.vl(c * 9, 7, h - 1, '#c9c9c4');              // 요일 칸
    for (let r = 0; r < 6; r++) g.hl(0, w - 1, 13 + r * 6, '#c9c9c4');          // 시간 칸
    const cs = ['#7ec8ee', '#f2c84b', '#5fa86a', '#f0a7b8', '#a86ae8'];
    for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) if (hash(r, c) > 0.35) g.rect(c * 9 + 1, 8 + r * 6, 7, 4, cs[(r + c) % 5]);
    g.outline(); return g.canvas();
  });
  // 찢어진 선: 왼쪽 아래에서 오른쪽 위로 들쭉날쭉
  const tear = [];
  for (let i = 0; i <= 11; i++){ const x = i * 4, y = 40 - i * 2.6 + (i % 2 ? 3 : -2); tear.push([x, y]); }
  const clip = (keepTop) => {
    ctx.beginPath(); ctx.moveTo(0, keepTop ? 0 : h); tear.forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(w, keepTop ? 0 : h); ctx.closePath();
  };
  // 벽에 남은 위쪽
  ctx.save(); ctx.translate(x0, y0); clip(true); ctx.clip(); ctx.drawImage(plan, 0, 0); ctx.restore();
  R(ctx, x0 + 20, y0 - 2, 4, 3, '#cfd6de');                                   // 테이프
  // 찢어진 가장자리 (흰 종이 결)
  tear.forEach(([x, y], i) => { if (i) R(ctx, x0 + x - 1, y0 + Math.round(y), 2, 1, '#ffffff'); });
  // 바닥에 떨어진 아래쪽 조각 (기울어져 있음)
  ctx.save(); ctx.translate(140, 96); ctx.rotate(0.35); ctx.scale(0.8, 0.8); ctx.translate(-w / 2, -h + 6);
  clip(false); ctx.clip(); ctx.drawImage(plan, 0, 0); ctx.restore();
}
function drawEnv(ctx, x, y){ R(ctx, x-1, y-1, 12, 8, OUT); R(ctx, x, y, 10, 6, '#f0e2b6'); R(ctx, x+2, y+2, 6, 1, '#c9a66b'); R(ctx, x+3, y-2, 4, 2, '#7fa86a'); }
function drawCar(ctx, x, y, driver){
  const g = PX.sprite('car', () => { const s = new Grid(40, 20); s.rect(2, 8, 36, 8, '#5a2a34'); s.rect(9, 2, 20, 7, '#5a2a34'); s.rect(11, 3, 7, 5, '#9fc6e8'); s.rect(20, 3, 7, 5, '#9fc6e8'); s.disc(10, 16, 3, '#1d1d22'); s.disc(30, 16, 3, '#1d1d22'); s.rect(36, 9, 2, 3, '#fff6c8'); s.outline(); return s.canvas(); });
  ctx.drawImage(g, x, y);
  if (driver){ R(ctx, x+22, y+3, 3, 3, '#7a3440'); R(ctx, x+21, y+6, 5, 2, '#7a3440'); }   // 운전석의 의뢰인 엄마(빨간 실루엣)
  ctx.globalAlpha = 0.35; ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.moveTo(x+38, y+10); ctx.lineTo(x+90, y); ctx.lineTo(x+90, y+30); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
}
// 길에 쓰러진 사람: 머리가 (x, y) 왼쪽, 몸이 오른쪽으로 눕는다
function drawFallen(ctx, spr, x, y){ ctx.save(); ctx.translate(x, y); ctx.rotate(-Math.PI/2); ctx.drawImage(spr, 0, 0); ctx.restore(); }
// 거래 장소(어두운 방), 바닥선
function dealRoom(ctx, wall, floor){ R(ctx, 0, 0, STW, STH, wall); R(ctx, 0, 108, STW, 12, floor); R(ctx, 0, 108, STW, 1, '#05050a'); }
function envSprite(){ return PX.sprite('envS', () => { const g = new Grid(9, 6); g.rect(0, 0, 9, 6, '#f0e2b6'); g.line(0, 0, 4, 3, '#c9a66b'); g.line(8, 0, 4, 3, '#c9a66b'); g.outline(); return g.canvas(); }); }
// 히죽 웃는 출제자: 검은 실루엣 + 빨간 눈 + 하얀 이빨 웃음
function grinExaminer(fr){
  return PX.sprite('grinEx' + fr, () => {
    const g = specialGrid('shadow', 0), W = '#f4f4f0', K = '#16161d';
    g.px(8, 11, W).px(13, 11, W); g.hl(8, 13, 12, W); g.hl(9, 12, 13, W); g.px(10, 12, K).px(12, 12, K).px(11, 13, K);
    if (fr){ g.px(9, 8, '#ff3b3b').px(12, 8, '#ff3b3b'); }   // 눈을 가늘게 뜬다
    return g.canvas();
  });
}


// ===== 새 엔딩 그림 (베타버전 32) =====
// 가면 아래의 진짜 얼굴: 진한 갈색 긴 머리(베타버전 41, 전 은발), 가는 눈, 비뚜름한 웃음, 왼쪽 눈 밑 점
// 베타버전 40: 웃지 않는 지친 얼굴로 (오른쪽의 사악하게 웃는 '그 녀석'과 구별되게)
const TRUE_FACE = { b:'t', h:'long', hl:17, hc:'#5a3520', e:'tired', m:'flat', top:'hoodie', tc:'#2f3f6a', pc:'#3a3f4a' };
function trueBust(){
  return PX.sprite('trueBust', () => { const c = bustCanvas(TRUE_FACE), [o, x] = PX.make(22, 22); x.drawImage(c, 0, 0); x.fillStyle = '#5a3a2a'; x.fillRect(8, 12, 1, 1); return o; });
}
// 엔딩 방: 어두운 방, 위 조명, 오른쪽 문(door 0 = 닫힘 ~ 1 = 열림)
function endRoom(ctx, door){
  R(ctx, 0, 0, STW, STH, '#1e1a26'); for (let x = 0; x < STW; x += 12) R(ctx, x, 0, 1, 108, '#221d2b');
  R(ctx, 0, 108, STW, 12, '#141019'); R(ctx, 0, 108, STW, 1, '#05050a');
  ctx.globalAlpha = 0.14; ctx.fillStyle = '#f7e6b0'; ctx.beginPath(); ctx.moveTo(78, 0); ctx.lineTo(102, 0); ctx.lineTo(150, 108); ctx.lineTo(30, 108); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  R(ctx, 86, 0, 8, 3, '#3a3446');   // 전등
  // 문틀과 문
  R(ctx, 148, 36, 28, 72, '#0d0a12'); R(ctx, 150, 38, 24, 70, '#3a2a20');
  if (door > 0){
    ctx.globalAlpha = door; R(ctx, 150, 38, 24, 70, '#f7e6b0'); R(ctx, 152, 40, 20, 68, '#fff6d8'); ctx.globalAlpha = 1;
    ctx.globalAlpha = door * 0.25; ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.moveTo(150, 108); ctx.lineTo(174, 108); ctx.lineTo(180, 120); ctx.lineTo(120, 120); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  }
  const w = Math.max(3, Math.round(24 * (1 - door)));
  R(ctx, 150, 38, w, 70, '#5a3a24'); if (w > 6){ R(ctx, 152, 42, w - 4, 28, '#6b4630'); R(ctx, 152, 74, w - 4, 30, '#6b4630'); R(ctx, 150 + w - 4, 72, 2, 3, '#f2c14b'); }
}
// 100점 시험지 (빨간 100과 동그라미)
function paper100(){
  return PX.sprite('paper100', () => {
    const g = new Grid(16, 19); g.rect(0, 0, 16, 19, '#fbf7ea');
    for (let y = 11; y < 18; y += 2) g.hl(2, 13, y, '#c9c9c4');
    g.outline(); const c = g.canvas(), x = c.getContext('2d');
    x.strokeStyle = '#d6453d'; x.lineWidth = 1; x.beginPath(); x.ellipse(8.5, 5.5, 7, 4, 0, 0, Math.PI * 2); x.stroke();
    drawNum(x, '100', 3, 3, 1, '#d6453d');
    return c;
  });
}
// 돈뭉치: 초록 지폐 다발 + 띠지
function cashSprite(){
  return PX.sprite('cashB', () => {
    const g = new Grid(18, 12);
    for (let i = 0; i < 4; i++) g.rect(0, 8 - i * 2, 18, 4, i % 2 ? '#5fa86a' : '#4d9258');
    g.rect(0, 2, 18, 4, '#7fc48a'); g.rect(6, 1, 4, 11, '#f2e6c0'); g.vl(7, 1, 11, '#d8c690');
    g.px(2, 3, '#bfe8c4').px(14, 3, '#bfe8c4'); g.outline(); return g.canvas();
  });
}
function endSpark(ctx, x, y){ R(ctx, x, y - 2, 1, 5, '#fff6c8'); R(ctx, x - 2, y, 5, 1, '#fff6c8'); }
function endNote(ctx, x, y){ x = Math.round(x); y = Math.round(y); R(ctx, x + 2, y, 1, 5, '#f2c14b'); R(ctx, x + 2, y, 3, 1, '#f2c14b'); R(ctx, x, y + 4, 3, 2, '#f2c14b'); }
// 가면 벗기 (흉상 배율 S): 0~1.6초 그대로, 1.6~2.2초 손이 턱으로, 2.2~3.4초 턱부터 위로 가면을 말아 올림,
// 3.4~3.9초 남은 윗부분(모자·머리)을 위로 벗겨 냄, 그 뒤 축 늘어진 가면을 손에 든다
function unmask(ctx, bx, by, S, t){
  const mask = bustCanvas({ ...PROTAG, e:'narrow', m:'smirk' }), real = trueBust();
  const FACE = 16;   // 흉상 위쪽 16줄 = 모자·머리·얼굴 (가면)
  const draw = (img, sx, sy, sw, sh, dx, dy, k = 1) => ctx.drawImage(img, sx, sy, sw, sh, Math.round(dx), Math.round(dy), sw * S * k, sh * S);
  const peel = eEase(eClamp((t - 2.2) / 1.2)), lift = eEase(eClamp((t - 3.4) / 0.5));
  const cut = Math.round(FACE - peel * 9);          // 이 줄 위까지 가면이 남아 있다 (턱 → 이마)
  const hand = (x, y) => { x = Math.round(x); y = Math.round(y); R(ctx, x - 1, y - 1, Math.round(4 * S) + 2, Math.round(3 * S) + 2, OUT); R(ctx, x, y, Math.round(4 * S), Math.round(3 * S), SKIN); R(ctx, x, y + Math.round(2 * S), Math.round(4 * S), 1, '#d9a87e'); };
  const arm = (x0, y0, x1, y1) => { ctx.strokeStyle = PROTAG.tc; ctx.lineWidth = Math.round(3 * S); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
  const sx = bx + 30 * S, sy = by + 34 * S;       // 오른팔은 화면 오른쪽 아래에서 올라온다 (얼굴을 가리지 않게)
  if (t < 2.2){
    draw(mask, 0, 0, 22, 22, bx, by);
    if (t >= 1.6){ const k = eEase(eClamp((t - 1.6) / 0.6)); const hx = lerpN(bx + 24 * S, bx + 15 * S, k), hy = lerpN(by + 26 * S, by + 14 * S, k); arm(sx, sy, hx + 2 * S, hy + 2 * S); hand(hx, hy); }
    return;
  }
  draw(real, 0, 0, 22, 22, bx, by);
  if (lift < 1){
    const up = lift * 26 * S;
    draw(mask, 0, 0, 22, cut, bx, by - up);
    // 말려 올라간 가장자리: 가면 안쪽(살색)과 그림자
    const ey = by - up + cut * S;
    R(ctx, Math.round(bx + 6 * S), Math.round(ey), Math.round(10 * S), Math.round(S * 1.5), '#e8c09a');
    R(ctx, Math.round(bx + 6 * S), Math.round(ey + S * 1.5), Math.round(10 * S), Math.max(1, Math.round(S / 2)), '#9a7458');
    const hx = bx + 15 * S, hy = ey - 2 * S;   // 가면 오른쪽 끝을 잡고 올린다
    arm(sx, sy, hx + 2 * S, hy + 2 * S); hand(hx, hy);
    return;
  }
  // 벗긴 가면: 축 늘어져 손에 매달려 있다 (눈구멍이 뚫린 채)
  const mx = bx + 22 * S, my = by + 10 * S;
  arm(sx, sy, mx + 2 * S, my + 2 * S);
  ctx.save(); ctx.translate(Math.round(mx + 2 * S), Math.round(my + 2 * S)); ctx.rotate(0.25);
  const mw = 12 * S * 0.8, mh = 10 * S * 0.9;
  ctx.drawImage(mask, 5, 6, 12, 10, -mw / 2, 0, mw, mh);   // 얼굴 부분만, 아래로 늘어진다
  ctx.fillStyle = '#0d0b14'; ctx.fillRect(Math.round(-mw / 2 + 3.4 * S * 0.8), Math.round(3.5 * S * 0.9), Math.round(2 * S * 0.8), Math.round(S));
  ctx.fillRect(Math.round(-mw / 2 + 6.6 * S * 0.8), Math.round(3.5 * S * 0.9), Math.round(2 * S * 0.8), Math.round(S));
  ctx.restore();
  hand(mx, my);
}
// 엔딩 클로즈업 (베타버전 40): 0~0.6초 두 사람 얼굴이 나란히 → 0.6~1.4초 화면이 둘로 갈라진다 →
// 왼쪽: 1.4초부터 가면 벗기(unmask, 5.3초에 끝) → 5.3~6.7초 밝은 조명이 위에서 아래로 내려온다 → 6.7초 대사
// 오른쪽: 왼쪽 대사 1초 뒤 7.7~9.3초 빨간 조명이 위에서 아래로 내려온다(8.3초부터 사악한 웃음) → 9.3초 대사 (베타버전 44)
const END_T = { lLight: 5.3, lSay: 6.7, rLight: 7.7, rEvil: 8.3, rSay: 9.3 };
function endSplit(ctx, t){
  R(ctx, 0, 0, STW, STH, '#0d0b14');
  const k = eEase(eClamp((t - 0.6) / 0.8)), gap = Math.round(k * 3), S = 2.5 + 0.7 * k;
  const W = 22 * S, by = Math.round(16 - k * 8);
  const lx = lerpN(62, 40, k), rx = lerpN(118, 136, k);
  const evil = t >= END_T.rEvil, laugh = evil ? (Math.floor(t * 8) % 2) * S : 0;
  // 왼쪽: 나
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 90 - gap, STH); ctx.clip();
  // 베타버전 45: 처음에는 조명 없이 어둡다. 가면을 벗은 뒤 스포트라이트가 위에서 내려온다
  const kl = eEase(eClamp((t - END_T.lLight) / (END_T.lSay - END_T.lLight)));
  endSpot(ctx, lx, [255, 236, 190], kl, t, 1, 'back');
  unmask(ctx, Math.round(lx - W / 2), by, S, t - 1.4);
  endSpot(ctx, lx, [255, 236, 190], kl, t, 1, 'front');
  ctx.restore();
  // 오른쪽: 그 녀석
  ctx.save(); ctx.beginPath(); ctx.rect(90 + gap, 0, STW - 90 - gap, STH); ctx.clip();
  // 베타버전 45: 처음 조명 없음 → 빨간 스포트라이트가 위에서 아래로 내려온다
  const red = eEase(eClamp((t - END_T.rLight) / (END_T.rSay - END_T.rLight)));
  endSpot(ctx, rx, [255, 70, 55], red, t, 2, 'back');
  const face = bustCanvas({ ...PROTAG, e: evil ? 'angry' : 'normal', m: evil ? 'grin' : 'flat' });
  const rbx = Math.round(rx - W / 2), rby = Math.round(by + laugh);
  ctx.drawImage(face, rbx, rby, Math.round(W), Math.round(W));
  if (evil){
    // 눈동자(흉상 좌표 9,11 · 12,11)가 빨갛게 빛난다
    if (Math.floor(t * 3) % 3 !== 0) [9, 12].forEach(ex => R(ctx, Math.round(rbx + ex * S), Math.round(rby + 11 * S), Math.ceil(S), Math.ceil(S), '#ff3b3b'));
    ctx.drawImage(paper100(), Math.round(rbx + W - 16), Math.round(rby + W - 20));   // 100점 시험지를 가슴께에 쥐고 있다
  }
  endSpot(ctx, rx, [255, 70, 55], red, t, 2, 'front');
  ctx.restore();
  // 가운데 갈라진 줄
  if (gap > 0){ R(ctx, 90 - gap, 0, gap * 2, STH, '#050409'); R(ctx, 89, 0, 2, STH, '#3a3446'); }
}
// 엔딩 스포트라이트 (베타버전 45): kd = 내려온 정도(0~1). 'back' = 사람 뒤(등·빛기둥·바닥 빛), 'front' = 사람 앞(어둠·얼굴 빛·먼지)
// 빛기둥은 겹겹이(가운데일수록 밝게) 위가 밝고 아래로 갈수록 옅어진다. 빛 끝자락은 부드럽게, 바닥에 닿으면 타원형 빛웅덩이
function endSpot(ctx, cx, rgb, kd, t, seed, layer){
  const c = a => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${a})`;
  const h = STH * kd;
  if (layer === 'front'){
    // 빛이 닿기 전에는 사람도 어둠 속에 있다
    ctx.globalAlpha = 0.5 * (1 - kd); R(ctx, cx - 50, 0, 100, STH, '#05040a'); ctx.globalAlpha = 1;
    if (kd <= 0) return;
    // 얼굴·어깨 위쪽에 비치는 빛 (위에서 아래로)
    const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, h));
    g.addColorStop(0, c(0.16 * kd)); g.addColorStop(1, c(0));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(cx - 9, 6); ctx.lineTo(cx + 9, 6); ctx.lineTo(cx + 36, h); ctx.lineTo(cx - 36, h); ctx.closePath(); ctx.fill(); ctx.restore();
    // 빛 속을 떠다니는 먼지
    for (let j = 0; j < 14; j++){
      const yy = (hash(j, seed) * STH + t * (3 + hash(j, seed + 7) * 4)) % STH;
      if (yy > h - 2) continue;
      const spread = 8 + (yy / STH) * 34, xx = cx + (hash(j, seed + 3) - 0.5) * 2 * spread + Math.sin(t * 1.3 + j) * 1.5;
      ctx.globalAlpha = (0.35 + 0.45 * Math.abs(Math.sin(t * 2 + j * 1.7))) * kd; R(ctx, Math.round(xx), Math.round(yy), 1, 1, c(1)); ctx.globalAlpha = 1;
    }
    return;
  }
  // 등 (천장에 매달린 갓)
  R(ctx, cx - 1, 0, 2, 2, '#2a2633'); R(ctx, cx - 7, 2, 14, 3, '#3a3446'); R(ctx, cx - 6, 2, 12, 1, '#4a4458');
  if (kd <= 0){ R(ctx, cx - 5, 5, 10, 1, '#15121c'); return; }
  R(ctx, cx - 5, 5, 10, 1, c(Math.min(1, 0.4 + kd))); R(ctx, cx - 3, 5, 6, 1, '#ffffff');
  // 등 주변 번짐
  const glow = ctx.createRadialGradient(cx, 5, 0, cx, 5, 22);
  glow.addColorStop(0, c(0.35 * Math.min(1, kd * 3))); glow.addColorStop(1, c(0));
  ctx.fillStyle = glow; ctx.fillRect(cx - 22, 0, 44, 28);
  // 빛기둥: 바깥(넓고 옅게) → 안쪽(좁고 밝게) 네 겹, 위가 밝고 아래로 옅어진다
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, STW, h + 12); ctx.clip();
  const edge = ctx.createLinearGradient(0, Math.max(0, h - 14), 0, h + 12);   // 빛 끝자락을 부드럽게
  [[1.15, 0.05], [0.9, 0.07], [0.62, 0.09], [0.34, 0.11]].forEach(([w, a]) => {
    const g = ctx.createLinearGradient(0, 5, 0, STH);
    g.addColorStop(0, c(a * 2.2)); g.addColorStop(0.55, c(a * 1.1)); g.addColorStop(1, c(a * 0.7));
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(cx - 5 * w - 1, 5); ctx.lineTo(cx + 5 * w + 1, 5); ctx.lineTo(cx + 46 * w, STH); ctx.lineTo(cx - 46 * w, STH); ctx.closePath(); ctx.fill();
  });
  ctx.restore();
  // 끝자락 아래는 어둠으로 녹아들게
  if (kd < 1){ edge.addColorStop(0, 'rgba(13,11,20,0)'); edge.addColorStop(0.55, 'rgba(13,11,20,0.75)'); edge.addColorStop(1, 'rgba(13,11,20,1)'); ctx.fillStyle = edge; ctx.fillRect(cx - 56, h - 14, 112, 26); R(ctx, cx - 56, Math.round(h + 12), 112, STH, '#0d0b14'); }
  // 바닥 빛웅덩이 (빛이 바닥에 닿을 때)
  const fl = eClamp((kd - 0.8) / 0.2);
  if (fl > 0){
    ctx.save(); ctx.translate(cx, 113); ctx.scale(1, 0.16);
    const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, 46);
    pool.addColorStop(0, c(0.35 * fl)); pool.addColorStop(0.6, c(0.16 * fl)); pool.addColorStop(1, c(0));
    ctx.fillStyle = pool; ctx.beginPath(); ctx.arc(0, 0, 46, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}
function lerpN(a, b, k){ return a + (b - a) * k; }
function eClamp(v){ return Math.max(0, Math.min(1, v)); }
function eEase(k){ return k * k * (3 - 2 * k); }
