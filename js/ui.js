// 화면: HUD, 탭 5개, 팝업, 튜토리얼
const $ = (s, el = document) => el.querySelector(s);
const ico = (name, cls = 'ico') => `<img class="${cls}" src="${uiURL(name)}" alt="">`;
const TAB_LOCK = {
  helper: () => Game.s.helpersUnlocked ? null : "컨닝 도구 5번 '엿보기'를 얻으면 열려요",
  verify: () => Game.verifyOpen() ? null : "10번째 감독관 '전교회장'을 해금하면 열려요",
  upgrade: () => Game.upgOpen() ? null : "10번째 감독관 '전교회장'을 해금하면 열려요",
  aux: () => Game.auxOpen() ? null : "22번째 감독관 '교감'을 해금하면 열려요",
  gacha: () => null,
};

const UI = {
  tab: 'gacha', mode: null, placing: -1, pointerActive: false, q: Promise.resolve(),
  view: { caughtT: 0, tapT: 0 }, newTools: new Set(), lastSfx: 0, endingRunning: false,

  init(){
    document.querySelectorAll('img[data-icon]').forEach(img => { img.src = uiURL(img.dataset.icon); });
    document.documentElement.style.setProperty('--lock-img', `url(${uiURL('lock')})`);
    this.canvas = $('#scene'); this.ctx = this.canvas.getContext('2d'); this.ctx.imageSmoothingEnabled = false;
    this.panel = $('#panel');
    addEventListener('resize', () => this.resize()); this.resize();

    // 입력
    // 여러 손가락으로 번갈아 치는 탭은 모두 센다. 동시에 닿은 것만 onScene에서 하나로 친다 (베타버전 49)
    this.canvas.addEventListener('pointerdown', e => this.onScene(e));
    this.canvas.addEventListener('touchstart', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
    // 베타버전 31: 화면 위 항목을 누르면 설명 말풍선 (아무 곳이나 누르면 닫힘)
    document.addEventListener('pointerdown', e => {
      const el = e.target.closest('[data-info]');
      if (this.infoEl && (!el || el.dataset.info !== this.infoKey)) this.infoClose();
      if (el && !e.target.closest('button')){ e.stopPropagation(); this.infoOpen(el.dataset.info, el); }
    }, true);
    document.body.addEventListener('pointerdown', () => Sound.unlock(), { once: false });
    this.panel.addEventListener('pointerdown', () => { this.pointerActive = true; });
    addEventListener('pointerup', () => setTimeout(() => this.pointerActive = false, 60));
    addEventListener('pointercancel', () => this.pointerActive = false);
    document.addEventListener('click', e => this.onClick(e));
    $('#tabs').addEventListener('click', e => { const b = e.target.closest('button[data-tab]'); if (b) this.setTab(b.dataset.tab); });

    // 게임 이벤트
    Game.on('success', d => this.onSuccess(d));
    Game.on('caught', d => this.onCaught(d));
    Game.on('unlock', d => this.onUnlock(d));
    Game.on('helpersUnlocked', () => this.enqueue(() => this.tipHelpers()));
    Game.on('ending', () => this.onEnding());
    Game.on('stage', () => { this.renderPanel(true); Sound.stageChanged(); });
    Game.on('unlock', () => Sound.stageChanged());

    this.renderPanel(true);
    setInterval(() => this.hud(), 120);
    setInterval(() => { if (!this.pointerActive) this.renderPanel(); }, 600);
  },
  resize(){
    const w = $('#scene-wrap').clientWidth;
    $('#app').style.setProperty('--u', (w / 180) + 'px');
  },
  enqueue(fn){ this.q = this.q.then(fn).catch(err => console.error(err)); return this.q; },

  // ===== 장면 =====
  frame(t, dt){
    const v = this.view, s = Game.s;
    v.mask = this.maskCtx || (this.maskCtx = Object.assign(document.createElement('canvas'), { width: SW, height: SH }).getContext('2d'));
    v.caughtT = Math.max(0, v.caughtT - dt); v.tapT = Math.max(0, v.tapT - dt);
    v.cheatT = (v.cheatT || 0) + dt * (v.tapT > 0 ? 2.5 : 1);
    Object.assign(v, { tool: Game.equipped(), paused: !!this.mode && this.mode !== 'idle',
      stage: s.cur, seats: s.seats, helpersUnlocked: s.helpersUnlocked, examT: s.examT, adBuff: Game.adActive(), aux: Game.hasAux(s.cur),
      pick: this.mode === 'buySeat' || this.mode === 'firstSeat' ? (i => s.seats[i] === -1)
          : this.mode === 'place' ? (i => s.seats[i] !== -1) : null,
    });
    Room.draw(this.ctx, t, v);
    // 이름표 위로 나·컨닝 도구·머리만 다시 얹는다 (베타버전 51: 이름표가 주인공을 가리지 않게)
    const fr = this.frontCtx || (this.frontCtx = $('#front').getContext('2d'));
    fr.globalCompositeOperation = 'copy'; fr.drawImage(v.mask.canvas, 0, 0);
    fr.globalCompositeOperation = 'source-in'; fr.drawImage(this.canvas, 0, 0);
    this.nameTags(s);
    this.meTag(v);
  },
  // 내 책상 앞판의 진행 바 글자 '나 58%' (베타버전 25)
  meTag(v){
    const el = this._meTag || (this._meTag = $('#metag')); if (!el) return;
    const b = Room.meBar, txt = b ? '나 ' + Math.floor(Math.min(1, v.examT || 0) * 100) + '%' : '';
    if (txt !== this._meTxt){ this._meTxt = txt; el.textContent = txt; }
    if (b && !this._mePos){ this._mePos = 1; el.style.left = (b.x / SW * 100) + '%'; el.style.top = (b.y / SH * 100) + '%'; }
  },
  // 조력자 자리마다 책상 앞판에 이름표를 붙인다 (베타버전 25. 자리 배치가 바뀔 때만 다시 그림)
  nameTags(s){
    const key = s.helpersUnlocked ? s.seats.join(',') : '';
    if (key === this._tagKey) return;
    this._tagKey = key;
    const box = $('#nametags'); if (!box) return;
    let h = '';
    if (s.helpersUnlocked) s.seats.forEach((seat, i) => {
      if (seat < 0) return;
      const [r, c] = CELLS[i], { x, y, row } = Room.cellPos(r, c), D = deskDim(row.size), fy = y + D.th + D.ph / 2;
      h += `<span class="s${row.size}" style="left:${x / SW * 100}%;top:${fy / SH * 100}%;max-width:calc(var(--u)*${row.w - 2})">${esc(HELPERS[seat].n)}</span>`;
    });
    box.innerHTML = h;
  },
  toGame(e){ const r = this.canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * SW, (e.clientY - r.top) / r.height * SH]; },
  cellAt(x, y){
    for (let i=0; i<8; i++){
      const [r, c] = CELLS[i], { x: cx, y: cy, row } = Room.cellPos(r, c);
      if (Math.abs(x - cx) <= row.w/2 + 4 && y >= cy - 20 - row.size*2 && y <= cy + 12 + row.size*2) return i;
    }
    return -1;
  },
  onScene(e){
    const [x, y] = this.toGame(e);
    if (this.mode){
      const i = this.cellAt(x, y);
      if (i < 0) return;
      const s = Game.s;
      if (this.mode === 'firstSeat' || this.mode === 'buySeat'){
        if (s.seats[i] !== -1) return this.toast('이미 열린 자리예요');
        const cost = Game.seatCostNext();
        if (!Game.buySeat(i)) return this.toast('돈이 부족해요 (' + fmt(cost) + '원 필요)');
        Sound.play('unlock');
        if (this.mode === 'firstSeat'){ Game.seat(this.placing, i); this.toast('첫 조력자가 자리에 앉았어요!'); }
        else this.toast('자리를 열었어요');
        this.setMode(null); this.renderPanel(true); return;
      }
      if (this.mode === 'place'){
        if (s.seats[i] === -1) return this.toast('잠긴 자리예요. 먼저 자리를 추가하세요');
        Game.seat(this.placing, i); Sound.play('click');
        this.toast(`${HELPERS[this.placing].n}이(가) 자리에 앉았어요`);
        this.setMode(null); this.renderPanel(true); return;
      }
    }
    // 베타버전 31: 감독관을 누르면 처음 몇 번은 '감독관' 설명 (탭도 그대로 센다)
    const ts = Game.s.seen.tips;
    if (!this.mode && Math.abs(x - 74) <= 11 && y >= 42 && y <= 84 && (ts.supTap || 0) < 2 && !this.infoEl){
      ts.supTap = (ts.supTap || 0) + 1; this.infoOpen('sup', $('#b-name'));
    }
    // 교실 어디를 눌러도 탭 (효과는 전처럼 내 자리에서 나온다)
    // 동시에 닿은 손가락은 한 번만. 화면이 잠깐 버벅여 터치가 몰려 들어와도 씹히지 않게, 손가락이 실제로 닿은 시각(timeStamp)으로 잰다
    const at = e.timeStamp;
    if (Math.abs(at - (this.lastTapAt ?? -1e9)) < TAP_SAME_MS) return;
    this.lastTapAt = at;
    if (Game.tap()){ this.view.tapT = 0.25; Sound.play('tap'); }
  },
  setMode(mode, h = -1){
    this.mode = mode; this.placing = h;
    const b = $('#place-banner');
    if (!mode){ b.hidden = true; return; }
    const txt = mode === 'firstSeat' ? '교실의 빈자리를 눌러 앉혀 봐! (첫 자리 무료)'
      : mode === 'buySeat' ? `열 자리를 고르세요 (${fmt(Game.seatCostNext())}원)`
      : `${HELPERS[h].n}을(를) 앉힐 자리를 누르세요`;
    b.innerHTML = `<span>${esc(txt)}</span>${mode === 'firstSeat' ? '' : '<button data-act="cancelMode">취소</button>'}`;
    b.hidden = false;
  },

  // ===== HUD =====
  hud(){
    this.infoMarks();
    const s = Game.s, S = SUPERVISORS[s.cur - 1];
    document.querySelector('[data-act="mail"]')?.classList.toggle('dot', this.mailList().length > 0);
    $('#v-money').textContent = fmt(s.money);
    $('#v-dia').textContent = fmt(s.dia);
    $('#v-notes').textContent = fmt(s.notes);
    $('#v-rate').textContent = '성공 ' + pct(Game.succRate());
    $('#v-acc').textContent = '정답 ' + Game.score() + '%';
    const ad = $('#btn-ad');
    if (s.adRemoved){ ad.className = 'hbtn on'; $('#ad-label').textContent = '×2 상시'; }
    else if (Game.adActive()){ ad.className = 'hbtn on'; $('#ad-label').textContent = fmtTime((s.ad.until - Date.now()) / 1000); }
    else { ad.className = 'hbtn'; $('#ad-label').textContent = '×2 광고'; }
    // 퀘스트
    const q = Game.questShown(), qc = $('#quest');
    qc.hidden = !q;
    if (q){
      qc.classList.toggle('ready', q.done);
      const more = Game.questReady();
      $('#q-rw').innerHTML = `<img src="${uiURL('gem')}" alt=""> ${q.reward}`;
      const others = Game.quests().length - 1;   // 베타버전 29: 다른 퀘스트도 있다는 걸 알려 준다
      qc.querySelector('.qh b').innerHTML = q.done ? (more > 1 ? `받기! (${more}개)` : '받기!') : `퀘스트${others > 0 ? ` <small>외 ${others}개</small>` : ''}`;
      $('#q-text').textContent = q.label;
      $('#q-bar').style.width = (q.val / q.target * 100) + '%';
      $('#q-num').textContent = q.done ? '완료' : `${fmt(q.val)} / ${fmt(q.target)}`;
    }
    // 칠판
    $('#b-name').innerHTML = `${s.cur}. ${esc(S.n)} <small>${esc(S.c)}</small>`;
    const ex = $('#b-exam'); ex.textContent = '「' + S.x + '」 ' + fmt(F.value(s.cur)) + '원'; ex.className = S.x.length > 8 ? 'sm' : '';
    // 지금 정답률·광고버프·벌금 감면을 넣은 한 번의 성공 수입과 벌금 (베타버전 12)
    $('#b-pay').textContent = `성공 +${fmt(Game.incomeNow())}원 · 벌금 −${fmt(Game.fineNow())}원`;
    $('#b-stat').textContent = `감시력 ${S.s}% · 난이도 ${fmt(S.d)}%`;
    const bar = $('#b-bar'), bt = $('#b-prog-t');
    if (s.cur < s.maxStage){ bar.style.width = '100%'; bar.className = 'full'; bt.textContent = '통과한 감독관'; bt.classList.remove('board-warn'); }
    else if (s.cur === MAX_STAGE){ bar.style.width = s.best45 + '%'; bar.className = s.best45 >= 100 ? 'full' : ''; bt.textContent = `엔딩: 100점으로 성공 · 지금 ${Game.score()}점`; bt.classList.toggle('board-warn', Game.score() < 100); }
    else {
      // 다음 감독관 해금: 돈만 모으면 된다 (막대 = 모은 돈 / 해금 비용)
      const cost = F.unlockCost(s.cur), ready = s.money >= cost;
      bar.style.width = Math.min(100, s.money / cost * 100) + '%'; bar.className = ready ? 'full' : '';
      bt.textContent = ready ? `해금 ${fmt(cost)}원 ▶` : `해금까지 ${fmt(cost)}원`;
      bt.classList.remove('board-warn');
    }
    $('#nav-prev').disabled = s.cur <= 1;
    const nx = $('#nav-next');
    nx.className = 'navb' + (Game.canUnlock() ? ' ready' : '');
    nx.disabled = !(s.cur < s.maxStage || Game.atTop());
    // 탭
    document.querySelectorAll('#tabs button').forEach(b => {
      const t = b.dataset.tab, lock = TAB_LOCK[t]();
      b.classList.toggle('on', t === this.tab); b.classList.toggle('locked', !!lock);
      b.classList.toggle('dot', !!(!lock && this.tabDot(t)));   // 값이 없으면(undefined) toggle이 켜졌다 꺼졌다 한다
    });
  },
  tabDot(t){
    const s = Game.s;
    if (t === 'gacha') return !s.freePull || s.dia >= 10 || s.tools.some((n, i) => i < 40 && n >= 10);
    if (t === 'helper') return s.helpers < 58 && s.money >= F.hireCost(s.helpers);
    if (t === 'upgrade') return Object.keys(F.UPG).some(k => s.upg[k] < F.UPG[k].max && s.notes >= F.UPG[k].cost(s.upg[k]));
    if (t === 'verify') return !!Game.verifyReady();
    if (t === 'aux') return Game.auxMissing(s.maxStage) && s.money >= F.auxCost(s.maxStage);
    return false;
  },
  setTab(t){
    const lock = TAB_LOCK[t]();
    if (lock){ this.toast(lock); return; }
    this.tab = t; Sound.play('click'); this.panel.scrollTop = 0; this.renderPanel(true); this.hud();
  },

  // ===== 떠오르는 글자 =====
  float(text, x, y, cls = ''){
    const el = document.createElement('div'); el.className = 'fl ' + cls; el.innerHTML = text;
    el.style.left = `calc(var(--u) * ${x})`; el.style.top = `calc(var(--u) * ${y})`;
    $('#floats').appendChild(el); setTimeout(() => el.remove(), 1150);
  },
  stamp(text){
    const el = document.createElement('div'); el.className = 'stamp'; el.textContent = text;
    el.style.left = `calc(var(--u) * 90)`; el.style.top = `calc(var(--u) * 99)`;   // 내 머리 위 (얼굴을 가리지 않게, 베타버전 49)
    $('#floats').appendChild(el); setTimeout(() => el.remove(), 950);
  },
  toast(msg){
    const t = $('#toast'); t.textContent = msg; t.hidden = false;
    clearTimeout(this._tt); this._tt = setTimeout(() => t.hidden = true, 1800);
  },

  onSuccess(d){
    this.float('+' + fmt(d.income) + '원', 90, 100, d.income >= F.value(Game.s.cur) * 0.95 ? 'big' : '');
    if (d.gotDia) setTimeout(() => this.float(`<img src="${uiURL('gem')}" style="width:12px;vertical-align:-2px"> +${d.gotDia}`, 106, 106, 'cyan'), 200);
    if (d.gotNotes) setTimeout(() => this.float(`<img src="${uiURL('note')}" style="width:12px;vertical-align:-2px"> +${d.gotNotes}`, 74, 106, 'cyan'), 350);
    const now = performance.now(); if (now - this.lastSfx > 350){ this.lastSfx = now; Sound.play(d.gotDia ? 'coin' : 'success'); }
  },
  onCaught(d){
    this.view.caughtT = 0.9; this.stamp('적발!');
    this.float('-' + fmt(d.fine) + '원', 90, 84, 'red');
    Sound.play('caught'); vibrate([40, 30, 40]);
  },
  onUnlock(d){
    Sound.play('unlock');
    this.toast(`${SUPERVISORS[d.stage-1].n} 해금! 다이아 +${d.dia} · 강화노트 +${d.notes}`);
    this.renderPanel(true);
    const st = d.stage, s = Game.s;
    if (SCENE_AT[st] && !s.seen.scenes.includes(SCENE_AT[st])){
      const no = SCENE_AT[st];
      this.enqueue(async () => { await Story.open(no); if (!s.seen.scenes.includes(no)) s.seen.scenes.push(no); Save.save(Game.s); });
    }
    // 베타버전 29: 새 탭이 열리면 손가락 안내로 그 탭까지 데려간다 (스토리 다음에)
    if (st === F.V_START) this.enqueue(() => this.tutVerify());
    if (st === 22) this.enqueue(() => this.tutAux());
  },
  onEnding(){
    const s = Game.s;
    if (s.cleared || this.endingRunning) return;
    this.endingRunning = true; s.cleared = true; s.seen.ending = true;
    Save.save(s);
    this.enqueue(async () => {
      await Story.ending();
      this.endingRunning = false;
      await this.modal({ title:'엔딩을 봤어요!', body:`<p style="text-align:center">축하해요! 컨닝의 신이 되었어요.<br><span class="sm">교실로 돌아가 계속 플레이할 수 있어요.</span></p>`, buttons:[{ t:'확인', cls:'gold' }] });
      this.renderPanel(true);
    });
  },

  // ===== 클릭 처리 =====
  async onClick(e){
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const act = b.dataset.act, id = +b.dataset.id, s = Game.s;
    switch (act){
      case 'prev': Game.go(-1); Sound.play('click'); break;
      case 'next':
        if (s.cur < s.maxStage){ Game.go(1); Sound.play('click'); }
        else if (Game.atTop()){ const r = Game.unlock(); if (!r.ok && r.need) this.toast(`돈이 부족해요 (${fmt(r.need)}원 필요)`); }
        break;
      case 'ad': this.watchAd(); break;
      case 'quest': { const q = Game.questShown(); if (q && q.done) this.claimQuest(q.k); else this.openQuests(); break; }
      case 'mail': this.openMail(); break;
      case 'album': Sound.play('click'); this.openAlbum(); break;
      case 'event': this.toast('이벤트는 준비 중이에요'); break;
      case 'shop': this.openShop(); break;
      case 'settings': this.openSettings(); break;
      case 'cancelMode': this.setMode(null); break;
      case 'free': this.doPull(1, true); break;
      case 'pull1': this.doPull(1); break;
      case 'pull10': this.doPull(10); break;
      case 'pull100': this.doPull(100); break;
      case 'probs': this.openProbs(); break;
      case 'mergeAll': { const made = Game.mergeAll(); if (made.length){ Sound.play('rare'); this.showMerge(made); } break; }
      case 'dex': this.openTool(id); break;
      case 'hire': {
        const first = s.helpers === 0;
        if (!Game.hire()) return this.toast('돈이 부족해요');
        Sound.play('unlock'); this.renderPanel(true);
        if (first && Game.openedSeats() === 0) this.enqueue(async () => { await this.modal({ title:'첫 조력자!', body:`<div class="big1"><img src="${bustURL(0)}" style="width:88px;height:88px"></div><p><b>반에서 잠자는 애</b>가 도와주기로 했어요.</p><p>교실의 빈자리를 직접 눌러서 앉혀 보세요. 조력자는 자리에 앉아야 효과가 나요.</p>`, buttons:[{ t:'자리 고르기', cls:'gold' }] }); this.setMode('firstSeat', 0); });
        break;
      }
      case 'seatBuy': if (Game.openedSeats() >= 8) return; this.setMode(Game.openedSeats() === 0 && s.firstSeatFree ? 'buySeat' : 'buySeat'); break;
      case 'autoSeat': Game.autoSeat(); this.setMode(null); Sound.play('click');   // 베타버전 33: 앉히기 고르던 중이면 그 상태를 끝낸다
 this.renderPanel(true); this.toast('가장 좋은 조력자부터 자리에 앉혔어요'); break;
      case 'place': if (Game.openedSeats() === 0) return this.toast('먼저 자리를 추가하세요'); this.setMode('place', id); break;
      case 'unseat': Game.unseat(id); this.renderPanel(true); break;
      case 'aux': if (!Game.buyAux(id)) return this.toast('돈이 부족해요'); Sound.play('unlock'); this.renderPanel(true); break;
      case 'auxToggle': Game.toggleAux(id); Sound.play('click'); Save.save(s); this.hud(); this.renderPanel(true); this.toast(Game.hasAux(id) ? '보조도구를 장착했어요' : '보조도구를 해제했어요'); break;
      case 'upg': if (!Game.buyUpg(b.dataset.key)) return this.toast('강화노트가 부족해요'); Sound.play('unlock'); this.renderPanel(true); break;
      case 'verify': {
        const st = id || Game.verifyReady(); if (!st || (Game.verifyState(st) !== 'ready' && !(st === F.V_START && Game.verifyState(st) === 'done'))) return this.toast('지금 할 수 있는 검증이 없어요');
        if (st === F.V_START) await this.verifyHowTo();   // 베타버전 33: 검증 설명은 10단계에서만
        // 이 감독관에서 처음 나오는 특수 패턴이면 먼저 알려 준다
        const np = V_PATTERNS.find(p => p.at === st);
        if (np && !s.seen.tips['vp_' + np.k]){
          s.seen.tips['vp_' + np.k] = true;
          await this.modal({ title:`새 검증 패턴: ${np.n}`, body:`<p>${esc(np.d)}</p><p class="muted sm">이 패턴은 ${st}단계부터 그 뒤 모든 감독관의 검증에 섞여 나와요. ${st}단계에서는 특히 자주 나와요.</p>`, buttons:[{ t:'도전!', cls:'gold' }] });
        }
        await Verify.start(st); Save.save(Game.s); this.renderPanel(true); break;
      }
      case 'autoMerge': {
        s.settings.autoMerge = !s.settings.autoMerge; Sound.play('click');
        if (s.settings.autoMerge){ const made = Game.mergeAll(); if (made.length){ Sound.play('rare'); this.showMerge(made); } }
        this.toast(s.settings.autoMerge ? '자동 합성 켜짐: 10개가 모이면 바로 합성해요' : '자동 합성 꺼짐'); Save.save(s); this.renderPanel(true); break;
      }
    }
    this.hud();
  },

  // ===== 뽑기 =====
  doPull(n, free = false){
    const s = Game.s;
    if (!free && s.dia < F.pullCost(n)) return this.toast('다이아가 부족해요');
    const before = Game.top();
    const res = Game.pull(n, free); if (!res) return;
    s.seen.tips.start = true;
    res.forEach(r => { if (r.up) this.newTools.add(r.id); });
    (res.merged || []).forEach(m => { if (m.up) this.newTools.add(m.id); });
    // 등급: 새 도구 = gold, 지금 최고 도구 이상 = purple, 그 밖 = blue
    // (자동 합성으로 생긴 새 도구는 등급에 넣지 않는다: 뽑기에서 직접 나왔을 때만 금색)
    // 빨강 = 0.01%인 두 단계 위 도구가 나옴 (건너뛸 수 없고 반짝이는 특별 연출)
    const tier = res.some(r => r.jump >= 2) ? 'red' : res.some(r => r.up) ? 'gold' : res.some(r => r.id >= before) ? 'purple' : 'blue';
    this.renderPanel(true);
    this.enqueue(async () => { await pullFX(tier); Sound.play(tier === 'red' || tier === 'gold' ? 'gnew' : tier === 'purple' ? 'rare' : 'gacha'); if (tier === 'red') setTimeout(() => Sound.play('win'), 350); await this.showPull(res, tier, before); return this.mailNotice(); });
  },
  // 새 우편 알림 (베타버전 21): 뽑기 결과 창을 닫은 다음에 띄운다. 한 번 알린 우편은 s.mailNoted에 남긴다
  async mailNotice(){
    const s = Game.s; s.mailNoted = s.mailNoted || {};
    const fresh = this.mailList().filter(m => !s.mailNoted[m.id]);
    if (!fresh.length) return;
    fresh.forEach(m => s.mailNoted[m.id] = Date.now()); Save.save(s); Sound.play('rare');
    const m = fresh[0];
    const v = await this.modal({ title:'우편이 왔어요!', body:`<div class="row" style="justify-content:center;margin:6px 0">${ico('mail','ico lg')}</div><p style="text-align:center"><b>${esc(m.title)}</b><br>우편함에 <b>다이아 ${fmt(m.dia)}개</b>가 들어왔어요.<br><span class="sm muted">오른쪽 위 우편함에서 받을 수 있어요.</span></p>`, buttons:[{ t:'나중에', cls:'plain', v:0 }, { t:'우편함 열기', cls:'gold', v:1 }] });
    if (v === 1) this.openMail();
  },
  showPull(res, tier = 'blue', before = 1){
    const hue = id => toolHue(id);
    let body, tally = '';
    if (res.length === 1){
      const r = res[0], T = TOOLS[r.id-1];
      body = `<div class="big1 t-${tier}"><div class="rays"><img src="${toolURL(r.id)}" style="background:${hue(r.id)};box-shadow:0 0 0 3px var(--ink)${r.up ? ',0 0 0 6px var(--gold)' : ''}"></div><b style="font-size:14px">#${r.id} ${esc(T.n)}</b><span class="muted">성공률 +${T.e}%</span>${r.jump >= 2 ? '<span class="tag red">0.01%! 두 단계 점프</span>' : ''}${r.up ? '<span class="tag">NEW! 자동 장착</span>' : ''}${tier === 'red' ? sparkles(14) : ''}</div>`;
    } else if (res.length > 10){
      // 100회: 뽑은 순서대로 100개를 모두 작게 보여 주고, 도구별 개수는 맨 아래에 글로 쓴다 (베타버전 51)
      const cnt = {}; res.forEach(r => { const c = cnt[r.id] || (cnt[r.id] = { n: 0, up: false, jump: false }); c.n++; if (r.up) c.up = true; if (r.jump >= 2) c.jump = true; });
      const ids = Object.keys(cnt).map(Number).sort((a, b) => b - a);
      const best = ids[0] >= before && ids.length > 1 ? ids[0] : 0;
      body = `<div class="gres g100">${res.map((r, i) => `<div class="${r.jump >= 2 ? 'up jump' : r.up ? 'up' : r.id === best ? 'hi' : ''}" style="background:${hue(r.id)};animation-delay:${i*0.015}s"><b>${r.id}</b><img src="${toolURL(r.id)}"></div>`).join('')}</div>`;
      tally = `<div class="box tally"><b>뽑은 개수</b><div>${ids.map(id => `<span>#${id} ${esc(TOOLS[id-1].n)} <b>${cnt[id].n}개</b></span>`).join('')}</div></div>`;
      for (let i = 0; i < 10; i++) setTimeout(() => Sound.play(res.slice(i * 10, i * 10 + 10).some(r => r.up) ? 'success' : 'gcard'), 120 + i * 150);
      const ups = res.filter(r => r.up);
      if (ups.length) body += `<p style="text-align:center">새 도구: <b>${ups.map(r => esc(TOOLS[r.id-1].n)).join(', ')}</b></p>`;
    } else {
      const top10 = Math.max(...res.map(q => q.id)), low10 = Math.min(...res.map(q => q.id));
      body = `<div class="gres">${res.map((r, i) => `<div class="${r.jump >= 2 ? 'up jump' : r.up ? 'up' : r.id === top10 && top10 > low10 && top10 >= before ? 'hi' : ''}" style="background:${hue(r.id)};animation-delay:${i*0.09}s"><b>${r.id}</b><img src="${toolURL(r.id)}"></div>`).join('')}</div>`;
      const ups = res.filter(r => r.up);
      if (ups.length) body += `<p style="text-align:center">새 도구: <b>${ups.map(r => esc(TOOLS[r.id-1].n)).join(', ')}</b></p>`;
    }
    const mg = res.merged || [];
    if (mg.length){
      const cnt = {}; mg.forEach(m => cnt[m.id] = (cnt[m.id] || 0) + 1);
      const ups = mg.filter(m => m.up);
      body += `<div class="box" style="margin:8px 0 0;text-align:center"><b>자동 합성 ${mg.length}회</b><div class="sm">${Object.keys(cnt).map(id => `#${id} ×${cnt[id]}`).join(' · ')}</div>${ups.length ? `<div style="color:var(--red-d)">합성으로 새 도구 <b>#${ups[ups.length-1].id} ${esc(TOOLS[ups[ups.length-1].id-1].n)}</b>!</div>` : ''}</div>`;
    }
    body += tally;
    if (tier === 'red' && res.length > 1) body = body.replace('<div class="gres', '<div class="jumpbanner">0.01%! 두 단계 위 도구가 나왔어요</div><div class="gres');
    if (tier === 'red') body = `<div class="redwrap">${body}${res.length > 1 ? sparkles(18) : ''}</div>`;
    if (res.length > 1 && res.length <= 10) res.forEach((r, i) => setTimeout(() => Sound.play(r.up ? 'success' : 'gcard'), 120 + i * 90));
    return this.modal({ title: res.length === 1 ? '뽑기 결과' : res.length + '회 뽑기 결과', body, buttons:[{ t:'확인', cls:'gold' }], tapAny: true });
  },
  showMerge(made){
    const ups = made.filter(m => m.up);
    this.toast(`합성 ${made.length}회 완료` + (ups.length ? ` · 새 도구 #${ups[ups.length-1].id}` : ''));
    made.forEach(m => { if (m.up) this.newTools.add(m.id); });
    this.renderPanel(true);
  },
  claimQuest(k){
    const rw = Game.claimQuest(k); if (!rw) return 0;
    Sound.play('unlock'); vibrate(20);
    this.float(`<img src="${uiURL('gem')}" style="width:12px;vertical-align:-2px"> +${rw}`, 22, 74, 'cyan');
    this.hud(); if (this.tab === 'gacha') this.renderPanel(true);
    return rw;
  },
  questHTML(){
    const qs = Game.quests();
    if (!qs.length) return '<p>모든 퀘스트를 끝냈어요!</p>';
    return '<div class="qlist">' + qs.map(q => `<div class="box"><div class="q"><div class="grow"><div class="muted sm">${QUESTS[q.k].name} ${q.i + 1}/${q.total}</div><b>${esc(q.label)}</b>
      <div class="qbar2"><i style="width:${q.val / q.target * 100}%"></i><span>${fmt(q.val)} / ${fmt(q.target)}</span></div></div>
      <button class="pbtn ${q.done ? 'gold' : 'plain'}" data-q="${q.k}" ${q.done ? '' : 'disabled'}>${q.done ? '받기' : '진행 중'}<br>${ico('gem', '')} ${q.reward}</button></div></div>`).join('') + '</div>'
      + (Game.upgOpen() ? '' : '<p class="muted sm">강화·검증 퀘스트는 10번째 감독관에서 강화·검증 탭이 열리면 진행돼요.</p>');
  },
  openQuests(){
    this.modal({ title:'퀘스트', closeOnBg:true, body:`<p class="sm" style="margin-top:0">퀘스트를 끝내면 <b>다이아</b>를 받아요. 종류마다 따로 진행돼요.</p><div class="qwrap">${this.questHTML()}</div>`, buttons:[{ t:'닫기', cls:'plain' }],
      mount: (ov) => {
        ov.addEventListener('click', e => {
          const b = e.target.closest('[data-q]'); if (!b || b.disabled) return;
          e.stopPropagation(); this.claimQuest(b.dataset.q); ov.querySelector('.qwrap').innerHTML = this.questHTML();
        });
      } });
  },
  openProbs(){
    const k = Game.top(), pr = F.gachaProbs(k);
    const ids = Object.keys(pr).map(Number).sort((a, b) => b - a);
    const f = v => v >= 0.1 ? (v*100).toFixed(1) : v >= 0.001 ? (v*100).toFixed(2) : (v*100).toFixed(3);
    const rows = ids.map(id => `<tr class="${id === k ? 'cur' : ''}"><td>#${id} ${id <= k ? esc(TOOLS[id-1].n) : '???'}</td><td>${f(pr[id])}%</td></tr>`).join('');
    this.modal({ title:'뽑기 확률표', closeOnBg:true, body:`<p class="sm">지금 가진 가장 높은 도구 <b>#${k}</b> 기준이에요. 더 높은 도구를 얻으면 확률이 바뀌어요.</p><div style="max-height:46vh;overflow:auto"><table class="ptable">${rows}</table></div>`, buttons:[{ t:'닫기', cls:'plain' }] });
  },
  openTool(id){
    const s = Game.s, k = Game.top(), eq = Game.equipped(), known = id <= k, T = TOOLS[id-1], n = s.tools[id];
    this.newTools.delete(id);
    const body = `<div class="big1"><img src="${toolURL(id, !known)}" style="background:${toolHue(id)};box-shadow:0 0 0 3px var(--ink)">
      <b style="font-size:14px">#${id} ${known ? esc(T.n) : '???'}</b>
      <span class="muted">${known ? '성공률 +' + T.e + '%' : '아직 얻지 못한 도구예요'}</span>
      ${id === eq ? '<span class="tag">장착 중</span>' : known ? `<span class="sm">지금 장착: #${eq} (성공률 +${TOOLS[eq-1].e}%)</span>` : ''}</div>
      <div class="row" style="margin:6px 8px"><span>보유</span><div class="bar grow"><i class="${n>=10?'ok':''}" style="width:${Math.min(100,n*10)}%"></i></div><b>${n}/10</b></div>`;
    const canM = known && n >= 10 && id < 40, canE = known && id !== eq;
    const btns = [{ t:'닫기', cls:'plain', v:0 }];
    if (canE) btns.push({ t:'장착하기', cls:'gold', v:2 });
    if (canM) btns.push({ t:'합성 (10개 → #' + (id+1) + ')', cls:'gold', v:1 });
    this.modal({ title:'도감', body, buttons: btns })
      .then(v => {
        if (v === 1){ const r = Game.merge(id); if (r){ Sound.play('rare'); this.showMerge([r]); this.openTool(r.id); } }
        if (v === 2 && Game.equip(id)){ Sound.play('click'); this.toast(`#${id} ${T.n} 장착! 성공률 +${T.e}%`); this.hud(); this.renderPanel(true); }
      });
    this.renderPanel(true);
  },

  // ===== 탭 내용 =====
  renderPanel(force){
    if (!force && this.mode) return;
    const fn = { gacha: this.pGacha, aux: this.pAux, helper: this.pHelper, upgrade: this.pUpgrade, verify: this.pVerify }[this.tab];
    if (TAB_LOCK[this.tab]()) this.tab = 'gacha';
    const html = (fn || this.pGacha).call(this);
    if (html !== this._last){ const st = this.panel.scrollTop; this.panel.innerHTML = html; this.panel.scrollTop = st; this._last = html; }
  },
  pGacha(){
    const s = Game.s, k = Game.top(), eq = Game.equipped(), T = eq ? TOOLS[eq-1] : null;
    const next = (k >= 40 ? '모든 도구를 모았어요! ' : k <= 1 ? '지금은 <b>#1만</b> 나와요 · #1을 10개 모으면 <b>#2로 합성</b> ' : `#${k} ${F.GACHA_P[0]*100}% · <b>#${k+1} ${+(F.GACHA_P[1]*100).toFixed(2)}%</b>${k + 2 <= 40 ? ` · <b>#${k+2} ${+(F.GACHA_P[2]*100).toFixed(2)}%</b>` : ''} `) + `<button class="pbtn plain" data-act="probs" style="padding:1px 6px;margin-left:4px;font-size:10px">확률표</button>`;
    const canMerge = s.tools.some((n, i) => i > 0 && i < 40 && n >= 10);
    let h = `<div class="box"><div class="row">
      ${T ? `<img class="ico lg" src="${toolURL(eq)}" style="background:${toolHue(eq)};box-shadow:0 0 0 2px var(--ink)">` : `<div class="ico lg" style="background:#cdb796;box-shadow:0 0 0 2px var(--ink)"></div>`}
      <div class="grow"><div class="muted sm">장착 중인 컨닝 도구${eq && eq < k ? ` <span style="color:var(--red-d)">(최고 #${k})</span>` : ''}</div><b style="font-size:13px">${T ? '#' + eq + ' ' + esc(T.n) : '없음'}</b><div class="sm">성공률 +${T ? T.e : 0}% · 도감에서 눌러 바꿀 수 있어요</div></div>
      <div style="text-align:right"><div class="row" style="gap:3px;justify-content:flex-end">${ico('gem','ico')}<b style="font-size:13px">${fmt(s.dia)}</b></div></div></div>`;
    if (!s.freePull) h += `<button class="pbtn gold big wide pulse" data-act="free" style="margin-top:10px">무료 1회 뽑기</button>`;
    else h += `<div class="row" style="margin-top:8px"><button class="pbtn gold grow" data-act="pull1" ${s.dia < 10 ? 'disabled' : ''}>1회 ${ico('gem','')} 10</button><button class="pbtn gold grow" data-act="pull10" ${s.dia < 90 ? 'disabled' : ''}>10회 ${ico('gem','')} 90</button><button class="pbtn gold grow" data-act="pull100" ${s.dia < 900 ? 'disabled' : ''}>100회 ${ico('gem','')} 900</button></div>
      <div class="sm" style="margin-top:6px;text-align:center">${next}</div>`;
    h += `</div><div class="row" style="margin:0 4px 8px"><h3 class="grow" style="margin:0;font-family:Galmuri14,Galmuri11,sans-serif;font-size:14px;font-weight:400">도감 <span class="muted">${k}/40</span></h3><button class="pbtn ${s.settings.autoMerge ? 'gold' : 'plain'}" data-act="autoMerge" style="margin-right:4px">자동 합성 ${s.settings.autoMerge ? 'ON' : 'OFF'}</button><button class="pbtn" data-act="mergeAll" ${canMerge ? '' : 'disabled'}>일괄 합성</button></div><div class="dex">`;
    for (let id=1; id<=40; id++){
      const n = s.tools[id], known = id <= k;
      h += `<button data-act="dex" data-id="${id}" class="t${toolTier(id)}${known ? '' : ' unk'}${this.newTools.has(id) ? ' new' : ''}${id === eq ? ' eq' : ''}">
        <span class="well"><img src="${toolURL(id, !known)}" alt=""><span class="n">${id}</span>${id === eq ? '<span class="e">E</span>' : ''}</span>
        <span class="nm">${known ? esc(TOOLS[id-1].n) : '???'}</span>
        <span class="bar"><i class="${n>=10?'ok':''}" style="width:${Math.min(100,n*10)}%"></i></span></button>`;
    }
    return h + '</div>';
  },
  pHelper(){
    const s = Game.s, opened = Game.openedSeats(), S = SUPERVISORS[s.cur-1], er = Game.erase();
    const seatCost = Game.seatCostNext();
    let h = `<div class="box"><div class="row wrap" style="gap:4px 12px">
      <div>정답률 <b style="font-size:14px">${Game.score()}%</b> <span class="sm">= 시험 점수 · 수입</span></div><div>자리 <b>${opened}/8</b></div></div>
      <div class="sm" style="margin:4px 0 2px">나 ${F.MY_ACC} + 조력자 <b>${fmt(Math.floor(Game.teamBonus()))}</b> − 난이도 ${fmt(S.d)} = ${fmt(Math.floor(Game.accRaw()))} <span class="muted">(${F.ACC_FLOOR}~100%)</span></div>
      <div class="muted sm" style="margin:0 0 6px">앉힌 조력자의 정답률은 모두 더해져요 (어느 자리든 효과는 같아요)<br>검증 오답 지우기: 정답률 60%↑ 1개, 80%↑ 2개, 100% 3개 (지금 ${er}개)</div>
      <div class="row"><button class="pbtn grow" data-act="seatBuy" ${opened >= 8 || s.money < seatCost ? 'disabled' : ''}>${opened >= 8 ? '자리 최대' : '자리 추가 ' + (seatCost === 0 ? '무료' : fmt(seatCost) + '원')}</button>
      <button class="pbtn plain grow" data-act="autoSeat" ${!s.helpers || !opened ? 'disabled' : ''}>자동 배치</button></div></div>`;
    if (s.helpers < 58){
      const H = HELPERS[s.helpers], cost = F.hireCost(s.helpers);
      h += `<div class="box"><div class="row"><img class="ico lg" src="${bustURL(s.helpers)}" style="background:#cfe3d6;box-shadow:0 0 0 2px var(--ink)">
        <div class="grow"><div class="muted sm">다음 조력자</div><b>#${H.id} ${esc(H.n)}</b><div class="sm">정답률 +${fmt(H.a)}% <span class="muted">· ${F.needStage(H.id)}번 감독관부터 필요</span></div></div>
        <button class="pbtn gold ${s.helpers === 0 ? 'pulse' : ''}" data-act="hire" ${s.money < cost ? 'disabled' : ''}>고용<br>${cost === 0 ? '무료' : fmt(cost) + '원'}</button></div></div>`;
    }
    if (s.helpers){
      h += `<div class="box"><h3>고용한 조력자 <span class="muted">${s.helpers}명</span></h3>`;
      for (let i = s.helpers - 1; i >= 0; i--){
        const H = HELPERS[i], cell = s.seats.indexOf(i);
        const where = cell < 0 ? '<span class="muted sm">대기 중</span>' : '<span class="tag g">앉음</span>';
        h += `<div class="hl"><img class="ico" src="${bustURL(i)}"><div class="grow"><b>#${H.id} ${esc(H.n)}</b><div class="sm">정답률 +${fmt(H.a)}% ${where}</div></div>
          ${cell < 0 ? `<button class="pbtn" data-act="place" data-id="${i}">앉히기</button>` : `<button class="pbtn plain" data-act="unseat" data-id="${i}">빼기</button>`}</div>`;
      }
      h += '</div>';
    }
    return h;
  },
  pAux(){
    const s = Game.s;
    let h = `<div class="box dark"><div class="sm">보조도구는 한 번 사면 끝! <b>그 감독관에게만</b> 성공률 <b>+${F.AUX_EFF}%</b>.<br>없어도 다음 감독관으로 갈 수 있는 보너스예요. 산 보조도구는 <b>장착·해제</b>할 수 있어요.</div></div>`;
    for (let st = s.maxStage; st >= 22; st--){
      const S = SUPERVISORS[st-1], own = Game.ownsAux(st), on = Game.hasAux(st), cost = F.auxCost(st);
      h += `<div class="box" style="${st === s.cur ? 'box-shadow:0 -2px 0 var(--ink),0 2px 0 var(--ink),-2px 0 0 var(--ink),2px 0 0 var(--ink),0 0 0 5px var(--gold)' : ''}"><div class="row">
        <img class="ico lg" src="${auxURL(st)}"><div class="grow"><div class="muted sm">${st}. ${esc(S.n)}${st === s.cur ? ' · 지금 감독관' : ''}</div><b>${esc(S.aux)}</b>
        <div class="sm">성공률 +${F.AUX_EFF}%${own ? (on ? ' · <b>장착 중</b>' : ' · <span class="muted">해제됨</span>') : ''}</div></div>
        ${own ? `<button class="pbtn ${on ? 'plain' : 'gold'}" data-act="auxToggle" data-id="${st}">${on ? '해제' : '장착'}</button>` : `<button class="pbtn gold" data-act="aux" data-id="${st}" ${s.money < cost ? 'disabled' : ''}>구매<br>${fmt(cost)}원</button>`}</div></div>`;
    }
    return h;
  },
  pUpgrade(){
    const s = Game.s;
    const eff = {
      cycle: L => F.cycleSec(L).toFixed(1) + '초',
      fine: L => '벌금 −' + Math.round(L/75*100) + '%',
      offline: L => '기대 수익의 ' + Math.round(F.offlinePct(L)*100) + '%',
    };
    let h = `<div class="box dark"><div class="row">${ico('note')}<div class="grow">강화노트 <b style="font-size:14px">${fmt(s.notes)}</b></div></div></div>`;
    for (const k of Object.keys(F.UPG)){
      const U = F.UPG[k], L = s.upg[k], max = L >= U.max, cost = max ? 0 : U.cost(L);
      h += `<div class="box"><div class="row">${ico(U.icon, 'ico lg')}<div class="grow"><b>${U.name}</b> <span class="muted">Lv.${L}/${U.max}</span>
        <div class="sm">${eff[k](L)}${max ? '' : ' → <b>' + eff[k](L+1) + '</b>'}</div>${k === 'offline' ? '<div class="muted sm">최대 8시간 · 최고 단계 감독관 기준</div>' : ''}</div>
        ${max ? '<span class="tag">MAX</span>' : `<button class="pbtn gold" data-act="upg" data-key="${k}" ${s.notes < cost ? 'disabled' : ''}>강화<br>${ico('note','')} ${cost}</button>`}</div></div>`;
    }
    return h;
  },
  pVerify(){
    const s = Game.s, unl = Game.testUnlimited();
    let rows = '';
    for (let st = s.maxStage; st >= F.V_START; st--){
      const S = SUPERVISORS[st-1], state = Game.verifyState(st), dia = F.verifyDia(st) * (s.adRemoved ? 2 : 1);
      const btn = state === 'done' && st === F.V_START ? `<span class="tag">성공</span><button class="pbtn plain" data-act="verify" data-id="${st}">다시</button>`   // 베타버전 33: 10단계는 설명을 다시 보려고 반복 가능
        : state === 'done' ? '<span class="tag">성공</span>'
        : `<button class="pbtn gold" data-act="verify" data-id="${st}">도전</button>`;
      rows += `<div class="hl"><img class="ico" src="${PX.url('vbust' + st, () => supBust(st))}"><div class="grow"><b>${st}. ${esc(S.n)}</b><div class="sm">${ico('gem','')} ${dia} · 오답 지우기 ${Game.erase(st)}개${V_PATTERNS.find(p => p.at === st) ? ` · <b style="color:var(--red-d)">새 패턴: ${V_PATTERNS.find(p => p.at === st).n}</b>` : ''}</div></div>${btn}</div>`;
    }
    let h = `<div class="box"><h3>검증 <span class="muted">${Game.verifyDone()}/${Math.max(0, s.maxStage - F.V_START + 1)}</span></h3><p class="muted sm" style="margin:0 0 6px">검증 방법은 <b>10단계 검증</b>에서 알려 줘요. 10단계는 성공한 뒤에도 <b>다시 해 볼 수 있어요</b>(보상은 첫 성공 때만).</p>
      ${rows}</div>
      <div class="box"><h3>기록</h3><div class="sm" style="line-height:1.8">
        검증 성공 <b>${Game.verifyDone()}</b>번 (도전 ${s.stats.verifyRuns}회)<br>
        시험 ${s.stats.exams.toLocaleString()}회 · 성공 ${s.stats.succ.toLocaleString()} · 적발 ${s.stats.caught.toLocaleString()}<br>
        누적 수입 <b>${fmt(s.stats.earned)}원</b></div></div>`;
    return h;
  },

  // ===== 팝업 =====
  modal({ title, body, buttons = [{ t:'확인', cls:'gold' }], dark, mount, closeOnBg, tapAny }){
    return new Promise(resolve => {
      const ov = document.createElement('div'); ov.className = 'ov';
      ov.innerHTML = `<div class="dlg ${dark ? 'dark' : ''}">${title ? `<h2>${title}</h2>` : ''}<div class="mb">${body}</div>
        ${buttons.length ? `<div class="btns">${buttons.map((b, i) => `<button class="pbtn ${b.cls || ''}" data-mi="${i}">${b.t}</button>`).join('')}</div>` : ''}</div>`;
      $('#layer').appendChild(ov);
      const close = (v) => { ov.remove(); resolve(v); };
      const opened = performance.now();
      ov.addEventListener('click', e => {
        if (tapAny && performance.now() - opened < 400) return;   // 앞 화면을 누른 탭이 이어져서 바로 닫히지 않게
        const b = e.target.closest('[data-mi]');
        if (b){ Sound.play('click'); const bt = buttons[+b.dataset.mi]; close(bt.v !== undefined ? bt.v : +b.dataset.mi); return; }
        if (closeOnBg && e.target === ov) close(-1);
        else if (tapAny){ Sound.play('click'); close(0); }      // 화면 어디를 눌러도 첫 번째 버튼을 누른 것과 같다
      });
      if (mount) mount(ov, close);
    });
  },

  watchAd(){
    const s = Game.s;
    if (s.adRemoved) return this.toast('광고 제거: 수입 2배가 항상 적용 중이에요');
    // 앱에서는 진짜 광고 (베타버전 46)
    if (App.on) return App.ad().then(ok => { if (!ok) return; Game.applyAd(); Save.save(s); Sound.play('unlock'); this.toast('10분간 수입 2배!'); });
    // 광고 = 우리 게임의 '광고 제거' 광고 (베타버전 20: 15초, 횟수 제한 없음)
    const SEC = F.AD_SEC;
    this.modal({ title:'광고', dark:true, buttons:[], body: adPromoHTML(SEC) + `<div class="btns"><button class="pbtn gold" data-buy>광고 제거 ₩${F.AD_PRICE.toLocaleString()}</button></div>`,
      mount: (ov, close) => {
        // 베타버전 21: 결제 버튼을 눌러도 광고가 끝나지 않는다. 결제 중에는 초를 멈추고, 안 사면 남은 초부터 이어서 센다
        let n = SEC, paying = false; const cd = ov.querySelector('.cd'), buy = ov.querySelector('[data-buy]');
        const finish = () => { clearInterval(iv); Game.applyAd(); Sound.play('unlock'); close(); this.toast('10분간 수입 2배!'); };
        const iv = setInterval(() => { if (paying) return; n--; cd.textContent = n; if (n <= 0) finish(); }, 1000);
        buy.addEventListener('click', async () => {
          if (paying) return; paying = true; buy.disabled = true;
          const ok = await this.buyAdRemove();
          if (ok){ clearInterval(iv); close(); return; }   // 광고 제거를 샀으면 광고버프는 필요 없다 (항상 2배)
          paying = false; buy.disabled = false;
        });
      } });
  },
  // 결제: 샀으면 true (상품은 이미 지급된 상태). 앱은 스토어 결제 창을 띄우고, 웹 테스트는 돈 없이 바로 지급한다 (베타버전 46)
  purchase(id){
    if (App.on) return App.buy(id);
    const ok = this.applyPurchase(id); Save.save(Game.s); return Promise.resolve(ok);
  },
  // 상품 지급. 모르는 상품이면 false
  applyPurchase(id){
    const s = Game.s;
    if (id === 'ad_remove'){ s.adRemoved = true; s.stats.paidAd = Date.now(); return true; }
    const p = F.DIA_PACKS.find(p => 'dia_' + p.dia === id); if (!p) return false;
    s.dia += p.dia; s.stats.paidDia = (s.stats.paidDia || 0) + p.dia; return true;
  },
  // 광고 제거 ₩3,900. 샀으면 true
  async buyAdRemove(){
    const s = Game.s;
    if (s.adRemoved){ this.toast('이미 광고가 없어요. 고마워요!'); return true; }
    const ok = await this.purchase('ad_remove');
    if (!ok) return false;
    Sound.play('gnew'); vibrate(20);
    this.hud(); this.renderPanel(true);
    this.modal({ title:'고마워요!', body:`<p style="text-align:center">응원 고마워요. <b>광고가 사라졌어요!</b><br><span class="sm">수입 2배 상시 · 검증 보상 2배 · 오프라인 보상 2배</span></p>` });
    return true;
  },
  // 플레이스토어 리뷰 (베타버전 26): 게임 안 설문 대신 스토어의 리뷰 쓰는 곳으로 보낸다
  openStoreReview(){
    const s = Game.s, id = CONFIG.PLAY_PACKAGE, web = `https://play.google.com/store/apps/details?id=${encodeURIComponent(id)}&showAllReviews=true`;
    const android = /Android/i.test(navigator.userAgent);
    s.review = { via:'store', at: Date.now() }; Save.save(s);
    if (android && window.top === window.self){ location.href = `market://details?id=${encodeURIComponent(id)}`; setTimeout(() => { if (!document.hidden) window.open(web, '_blank', 'noopener'); }, 800); }
    else window.open(web, '_blank', 'noopener');
  },
  // 개인정보처리방침 (베타버전 49). 웹 주소(CONFIG.PRIVACY_URL)가 정해지면 그 페이지를 열고, 그 전에는 요약을 보여 준다
  openPrivacy(){
    if (CONFIG.PRIVACY_URL){ window.open(CONFIG.PRIVACY_URL, '_blank', 'noopener'); return; }
    this.modal({ title:'개인정보처리방침', closeOnBg:true, buttons:[{ t:'닫기', cls:'plain' }], body:`<div style="max-height:52vh;overflow:auto;line-height:1.6">
      <p>· 회원가입이 없고 이름·전화번호·주소를 묻지 않아요.</p>
      <p>· <b>게임 진행</b>은 이 기기에 저장돼요. 휴대폰 백업이 켜져 있으면 내 구글 계정에 백업될 수 있어요.</p>
      <p>· <b>광고</b>(안드로이드 앱): 광고를 보여 주기 위해 광고 ID, IP 주소, 앱 이용 기록이 구글로 전송돼요. 광고 ID는 휴대폰 설정에서 지울 수 있어요.</p>
      <p>· <b>결제</b>(안드로이드 앱): 구글 플레이가 처리하고, 카드 정보는 저희가 받지 않아요.</p>
      <p class="muted sm">출시 전 요약본이에요. 전체 내용은 출시할 때 이 버튼에서 볼 수 있어요.</p></div>` });
  },
  // 우편함 (베타버전 14): 받을 선물 목록. 받은 것은 s.mailGot[id]에 남는다
  mailList(){
    const s = Game.s, got = s.mailGot || {};
    return MAIL.filter(m => !got[m.id] && (!m.need || m.need(s)));
  },
  openMail(){
    const s = Game.s; s.mailGot = s.mailGot || {};
    const list = this.mailList();
    const row = m => `<div class="row shoprow">${ico('gem','ico lg')}<div class="grow" style="text-align:left"><b style="font-size:14px">${esc(m.title)}</b><div class="sm muted">${esc(m.text)}</div><div class="sm"><b>다이아 ${fmt(m.dia)}개</b></div></div><button class="pbtn gold" data-mail="${m.id}">받기</button></div>`;
    const body = list.length ? `<div class="box">${list.map(row).join('')}</div>` : '<p style="text-align:center">새 우편이 없어요.</p>';
    this.modal({ title:'우편함', body, closeOnBg:true, buttons:[{ t:'닫기', cls:'plain', v:0 }], mount: (ov, close) => {
      ov.querySelectorAll('[data-mail]').forEach(b => b.addEventListener('click', () => {
        const m = MAIL.find(x => x.id === b.dataset.mail); if (!m || s.mailGot[m.id]) return;
        s.mailGot[m.id] = Date.now(); s.dia += m.dia; Save.save(s); Sound.play('rare'); vibrate(20);
        this.float(`<img src="${uiURL('gem')}" style="width:12px;vertical-align:-2px"> +${fmt(m.dia)}`, 22, 74, 'cyan');
        this.toast(`다이아 ${fmt(m.dia)}개를 받았어요`); close(0); this.hud(); this.renderPanel(true);
      }));
    } });
  },
  openShop(){
    const s = Game.s;
    const pack = (p, i) => `<div class="row shoprow">${ico('gem','ico lg')}<div class="grow"><b style="font-size:14px">다이아 ${fmt(p.dia)}개</b>${p.tag ? ` <span class="tag">${p.tag}</span>` : ''}<div class="sm muted">100회 뽑기 ${p.dia / 900}번</div></div><button class="pbtn gold" data-pack="${i}">${App.price('dia_' + p.dia, p.won)}</button></div>`;
    const body = `<div class="box" style="text-align:left"><b>다이아</b>${F.DIA_PACKS.map(pack).join('')}</div>
      <div class="box" style="text-align:left"><div class="row">${ico('tv','ico lg')}<div class="grow"><b style="font-size:14px">광고 제거</b><div class="sm" style="color:var(--red-d)">다음 게임을 만들 수 있게 응원해 주세요!</div></div>${s.adRemoved ? '<span class="tag">구매함</span>' : `<button class="pbtn gold" data-adbuy>${App.price('ad_remove', F.AD_PRICE)}</button>`}</div>
      <div class="sm" style="margin-top:6px;line-height:1.8">· 광고버프(수입 2배)가 항상 적용<br>· 검증 보상 2배<br>· 오프라인 보상 2배<br>· 일일미션 보상 2배 (추후 추가)</div></div>
`;
    this.modal({ title:'상점', body, closeOnBg:true, buttons:[{ t:'닫기', cls:'plain', v:0 }], mount: (ov, close) => {
      ov.querySelector('[data-adbuy]')?.addEventListener('click', () => { close(0); this.buyAdRemove(); });
      ov.querySelectorAll('[data-pack]').forEach(b => b.addEventListener('click', async () => {
        const p = F.DIA_PACKS[+b.dataset.pack]; close(0);
        const ok = await this.purchase('dia_' + p.dia);
        if (!ok) return;
        Sound.play('rare'); vibrate(20);
        this.float(`<img src="${uiURL('gem')}" style="width:12px;vertical-align:-2px"> +${fmt(p.dia)}`, 22, 74, 'cyan');
        this.toast(`다이아 ${fmt(p.dia)}개를 받았어요`); this.hud(); this.renderPanel(true);
      }));
    } });
  },
  openSettings(){
    const s = Game.s, st = s.settings;
    const testHtml = CONFIG.RELEASE ? '' : `<div class="box dark" style="margin-top:10px"><div class="set-row"><label>테스트 모드</label><button class="pbtn tog ${st.test ? 'gold' : 'plain'}" data-k="test">${st.test ? '켜짐' : '꺼짐'}</button></div>
      ${st.test ? `<div class="set-row"><label>속도 5배</label><button class="pbtn tog ${st.speed5 ? 'gold' : 'plain'}" data-k="speed5">${st.speed5 ? '켜짐' : '꺼짐'}</button></div>
      <div class="row wrap" style="gap:2px"><button class="pbtn sm" data-t="dia">다이아 +1000</button><button class="pbtn sm" data-t="money">돈 +시험가치×200</button><button class="pbtn sm" data-t="notes">노트 +300</button><button class="pbtn sm" data-t="prog">해금 비용만큼 돈</button><button class="pbtn sm" data-t="best">미래인으로 이동</button><button class="pbtn sm" data-t="tools">컨닝 도구 전부 해금</button><button class="pbtn sm" data-t="helpers">조력자 전부 + 자리 8개</button><button class="pbtn sm" data-t="ending">엔딩 바로 보기</button></div>
      <button class="pbtn red wide" data-t="reset" style="margin-top:6px">데이터 초기화</button><div class="muted sm">검증 쿨타임 없음 · 출시 버전에서는 이 메뉴가 숨겨져요</div>` : ''}</div>`;
    const body = `<div class="set-row"><label>배경음악</label><input type="range" min="0" max="100" value="${Math.round(st.bgm*100)}" id="s-bgm"></div>
      <div class="set-row"><label>효과음</label><input type="range" min="0" max="100" value="${Math.round(st.sfx*100)}" id="s-sfx"></div>
      <div class="set-row"><label>진동</label><button class="pbtn tog ${st.vib ? 'gold' : 'plain'}" data-k="vib">${st.vib ? '켜짐' : '꺼짐'}</button></div>
      <div class="row" style="margin:8px 0"><button class="pbtn gold grow" data-t="review">플레이스토어 리뷰 남기기</button></div>
      <div class="row" style="margin:8px 0"><button class="pbtn plain grow" data-t="privacy">개인정보처리방침</button></div>
      <div class="row"><button class="pbtn plain grow" data-t="export">저장 데이터 복사</button><button class="pbtn plain grow" data-t="import">저장 데이터 붙여넣기</button></div>
      <div class="muted sm" style="margin-top:4px">${Save.hasPersistent() ? '진행은 이 브라우저에 자동 저장돼요.' : '이 환경에서는 브라우저 저장소를 쓸 수 없어요. 저장 데이터 복사로 옮겨 두세요.'}</div>${testHtml}<div class="muted sm" style="text-align:center;margin-top:8px">${esc(CONFIG.VERSION)}</div>`;
    this.modal({ title:'설정', body, closeOnBg:true, buttons:[{ t:'닫기', cls:'plain' }], mount: (ov, close) => {
      ov.querySelector('#s-bgm').addEventListener('input', e => { st.bgm = e.target.value/100; Sound.setVolumes(st.bgm, st.sfx); });
      ov.querySelector('#s-sfx').addEventListener('input', e => { st.sfx = e.target.value/100; Sound.setVolumes(st.bgm, st.sfx); });
      ov.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', () => { st[b.dataset.k] = !st[b.dataset.k]; Save.save(s); close(); this.openSettings(); }));
      ov.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', async () => {
        const t = b.dataset.t;
        if (t === 'review'){ close(); return this.openStoreReview(); }
        if (t === 'privacy'){ close(); return this.openPrivacy(); }
        if (t === 'export'){ close(); return this.openExport(); }
        if (t === 'import'){ close(); return this.openImport(); }
        if (t === 'dia'){ s.dia += 1000; this.toast('다이아 +1000'); }
        if (t === 'money'){ s.money += F.value(s.maxStage) * 200; this.toast('돈 추가'); }
        if (t === 'notes'){ s.notes += 300; this.toast('강화노트 +300'); }
        if (t === 'tools'){ for (let i=1; i<=40; i++) s.tools[i] = Math.max(1, s.tools[i]); s.topTool = 40; s.equip = 0; Game.afterToolChange(); this.toast('컨닝 도구 40개를 모두 해금하고 #40을 장착했어요'); }
        if (t === 'helpers'){ s.helpersUnlocked = true; s.helpers = HELPERS.length; s.seats = s.seats.map(v => v === -1 ? -2 : v); Game.autoSeat(); this.toast('조력자 58명을 고용하고 자리 8개에 앉혔어요'); }
        if (t === 'ending'){ close(); this.q = Promise.resolve(); await Story.ending(); return; }
        if (t === 'prog'){ if (s.maxStage < MAX_STAGE){ s.cur = s.maxStage; s.money += F.unlockCost(s.maxStage); this.toast('해금 비용만큼 돈을 넣었어요. ▶를 누르세요'); } }
        if (t === 'best'){
          while (s.maxStage < MAX_STAGE){ s.money += F.unlockCost(s.maxStage); s.cur = s.maxStage; Game.unlock(); }
          this.q = Promise.resolve(); document.querySelectorAll('#layer .full').forEach(x => x.remove()); Game.paused = 0;
          s.dia += 3000; s.money += F.value(45) * 5000; this.toast('미래인까지 해금했어요'); close();
          SCENE_AT && Object.values(SCENE_AT).forEach(no => { if (!s.seen.scenes.includes(no)) s.seen.scenes.push(no); });
        }
        if (t === 'reset'){
          close();
          const r = await this.modal({ title:'데이터 초기화', body:'<p>모든 진행이 지워지고 처음부터 시작해요.<br><b>되돌릴 수 없어요.</b></p>', buttons:[{ t:'취소', cls:'plain', v:0 }, { t:'초기화', cls:'red', v:1 }] });
          if (r === 1){ await Save.clear(); Game.load(null); this.newTools.clear(); this.setMode(null); this.tab = 'gacha'; this.renderPanel(true); await Save.save(Game.s); this.startTutorial(); }
          return;
        }
        this.renderPanel(true); this.hud(); Save.save(s);
      }));
    } });
  },
  openAlbum(){
    const s = Game.s, seen = s.seen.scenes.slice().sort((a,b) => a-b);
    // 베타버전 20: 씬 1~12를 빼고 엔딩만 남겼다
    let body = '<div class="row wrap" style="gap:6px;justify-content:center">';
    body += `<button class="pbtn ${s.seen.ending ? 'red' : 'plain'}" style="width:160px" data-sc="end" ${s.seen.ending ? '' : 'disabled'}>엔딩</button></div><p class="muted sm" style="text-align:center">${s.seen.ending ? '엔딩을 다시 볼 수 있어요' : '마지막 감독관을 100점으로 넘으면 열려요'}</p>`;
    this.modal({ title:'앨범', body, closeOnBg:true, buttons:[{ t:'닫기', cls:'plain' }], mount: (ov, close) => {
      ov.querySelectorAll('[data-sc]').forEach(b => b.addEventListener('click', async () => {
        close(); const v = b.dataset.sc;
        if (v === 'end'){ await Story.ending(); } else await Story.open(+v);
        this.openAlbum();
      }));
    } });
  },
  openExport(){
    const code = Save.exportText(Game.s);
    this.modal({ title:'저장 데이터 복사', closeOnBg:true, body:`<p class="sm">아래 글자를 복사해 두면 다른 기기나 브라우저에서 붙여넣어 이어 할 수 있어요.</p><textarea readonly id="exp">${esc(code)}</textarea>`,
      buttons:[{ t:'닫기', cls:'plain', v:0 }, { t:'복사', cls:'gold', v:1 }], mount: (ov, close) => {
        const btn = ov.querySelector('[data-mi="1"]');
        btn.addEventListener('click', e => { e.stopPropagation(); const ta = ov.querySelector('#exp'); ta.select();
          (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(() => this.toast('복사했어요')).catch(() => { try { document.execCommand('copy'); this.toast('복사했어요'); } catch (er) { this.toast('직접 길게 눌러 복사하세요'); } }); }, true);
      } });
  },
  openImport(){
    this.modal({ title:'저장 데이터 붙여넣기', closeOnBg:true, body:`<p class="sm">복사해 둔 저장 데이터(CG1:로 시작)를 붙여넣으세요. <b>지금 진행은 덮어써져요.</b></p><textarea id="imp" placeholder="CG1:..."></textarea>`,
      buttons:[{ t:'취소', cls:'plain', v:0 }, { t:'불러오기', cls:'gold', v:1 }], mount: (ov, close) => {
        ov.querySelector('[data-mi="1"]').addEventListener('click', e => {
          e.stopPropagation();
          try { const d = Save.importText(ov.querySelector('#imp').value); Game.load(d); Save.save(Game.s); close(1); this.newTools.clear(); this.renderPanel(true); this.toast('불러왔어요'); }
          catch (er) { this.toast(er.message || '불러오지 못했어요'); }
        }, true);
      } });
  },
  offlineModal(r){
    return this.modal({ title:'자리를 비운 동안', body:`<p style="text-align:center">${fmtDur(r.sec)} 동안 컨닝이 계속됐어요<br><span class="muted sm">기대 수익의 ${Math.round(r.pct*100)}% · 최고 단계 감독관 기준</span></p>
      <div class="box"><div class="row" style="justify-content:space-around"><span class="row" style="gap:4px">${ico('coin','')}<b>${fmt(r.money)}</b></span><span class="row" style="gap:4px">${ico('gem','')}<b>${r.dia}</b></span><span class="row" style="gap:4px">${ico('note','')}<b>${r.notes}</b></span></div></div>`, buttons:[{ t:'받기', cls:'gold' }] });
  },

  // ===== 튜토리얼 =====
  startTutorial(){
    const s = Game.s;
    if (s.seen.tips.start && s.freePull) return;
    this.enqueue(async () => {
      await this.modal({ title:'컨닝의 신', body:`<div class="big1"><img src="${PX.url('meBig', () => personCanvas(PROTAG, 0))}" style="width:66px;height:120px;animation:none"></div>
        <p>시험은 <b>자동으로</b> 반복돼요. 컨닝에 성공하면 돈을 벌고, 들키면 벌금을 내요. 돈을 모아 다음 감독관을 해금해요.</p>
        <p style="color:var(--red-d)"><b>교실 아무 곳이나 탭하면 컨닝이 빨라져!</b></p><p>왼쪽 위 <b>퀘스트</b>를 끝내면 다이아를 받아요. 다이아로 컨닝 도구를 뽑아요.</p>
        <p>화면 위 <span class="imark">i</span> 표시가 붙은 곳(성공률·정답률·감독관·벌금 등)을 누르면 설명이 나와요.</p>
        <p>먼저 컨닝 도구부터 챙기자. 첫 뽑기는 공짜야! 같은 도구 10개를 모으면 다음 도구로 합성돼요.</p>`, buttons:[{ t:'무료 1회 뽑기', cls:'gold big' }] });
      this.tab = 'gacha';
      this.doPull(1, true);
    });
  },
  // ===== 손가락 안내 (베타버전 29) =====
  // 화면을 어둡게 하고 target만 밝게 비춘 뒤 화살표와 설명을 띄운다. target을 누르면 끝난다(다른 곳은 막힘).
  // opt.tap: 아무 곳이나 눌러도 끝남(설명만), opt.click: 끝날 때 target을 실제로 누른다
  guide(target, text, opt = {}){
    return new Promise(resolve => {
      // 패널은 자주 다시 그려지므로, 선택자로 받은 target은 매번 다시 찾는다
      const sel = typeof target === 'string' ? target : null;
      let el = sel ? $(sel) : target;
      if (!el){ resolve(false); return; }
      if (el.closest('#panel')) el.scrollIntoView({ block: 'center' });
      const ov = document.createElement('div'); ov.className = 'guide';
      ov.innerHTML = `<div class="g-hole"></div><div class="g-arrow">▼</div><div class="g-text">${text}${opt.tap ? '<div class="g-sub">화면을 누르면 계속</div>' : ''}</div>`;
      document.body.appendChild(ov);
      const hole = ov.querySelector('.g-hole'), arrow = ov.querySelector('.g-arrow'), cap = ov.querySelector('.g-text');
      const place = () => {
        if (!el.isConnected && sel){ const n = $(sel); if (n) el = n; }
        const r = el.getBoundingClientRect(), p = 4, H = innerHeight;
        Object.assign(hole.style, { left: (r.left - p) + 'px', top: (r.top - p) + 'px', width: (r.width + p * 2) + 'px', height: (r.height + p * 2) + 'px' });
        const below = r.top < H * 0.45;
        arrow.textContent = below ? '▲' : '▼'; arrow.className = 'g-arrow ' + (below ? 'up' : 'dn');
        arrow.style.left = (r.left + r.width / 2) + 'px';
        arrow.style.top = (below ? r.bottom + p + 4 : r.top - p - 26) + 'px';
        const cw = Math.min(300, innerWidth - 24); cap.style.width = cw + 'px';
        cap.style.left = Math.max(12, Math.min(innerWidth - cw - 12, r.left + r.width / 2 - cw / 2)) + 'px';
        if (below){ cap.style.top = (r.bottom + p + 30) + 'px'; cap.style.bottom = ''; } else { cap.style.bottom = (H - r.top + p + 30) + 'px'; cap.style.top = ''; }
      };
      place(); const iv = setInterval(place, 150);
      const end = (hit) => { clearInterval(iv); ov.remove(); resolve(hit); if (hit && opt.click){ const n = sel ? $(sel) : el; if (n) n.click(); } };
      hole.addEventListener('click', e => { e.stopPropagation(); Sound.play('click'); end(true); });
      ov.addEventListener('click', e => { if (opt.tap){ end(true); return; } cap.classList.remove('shake'); void cap.offsetWidth; cap.classList.add('shake'); });
      if (opt.tap) hole.style.pointerEvents = 'none';
    });
  },
  // 검증 방법 (베타버전 33: 10단계 검증을 시작할 때마다 보여 준다)
  verifyHowTo(){
    return this.modal({ title:'검증 방법', body:`<p>감독관이 <b>칠판을 볼 때</b> 아래 <b>컨닝 버튼</b>을 꾹 누르고, 노란 <b style="color:var(--gold-d)">!</b>가 뜨거나 뒤돌아보면 <b>손을 떼요</b>. 들키지 않고 <b>${F.vHold(F.V_START)}초</b> 컨닝하면 성공!</p>
      <p>· 들킬 때마다 그 감독관의 문제를 풀어요. <b>맞히면 이어서</b>, <b>틀리면 끝</b>.<br>· 실패해도 바로 다시 도전할 수 있어요. 문제는 무작위로 나오고, 나온 문제는 다시 안 나와요.<br>· 나를 끌면 조력자와 자리를 바꿀 수 있어요.<br>· 컨닝 도구가 좋을수록 감독관이 늦게 돌아봐요.<br>· 15단계부터 40단계까지 <b>5단계마다</b> 새 검증 패턴이 하나씩 나와요.<br>· 성공하면 다이아를 받고, 광고를 보면 <b>2배</b>로 받을 수 있어요.</p>
      <p class="muted sm">10단계 검증은 성공한 뒤에도 다시 해서 이 설명을 볼 수 있어요(보상은 첫 성공 때만).</p>`, buttons:[{ t:'시작!', cls:'gold' }] });
  },
  // 10단계: 검증 탭 → 첫 검증 한 판 → 강화 설명 → 강화 탭
  async tutVerify(){
    const s = Game.s, st = F.V_START;
    await this.modal({ title:'검증 탭이 열렸어요!', body:`<p>이제 감독관마다 <b>검증</b>에 도전할 수 있어요. 성공하면 <b>다이아</b>를 받아요.</p><p>감독관이 칠판을 볼 때 맨 아래 <b>컨닝 버튼을 꾹 누르고</b>, 뒤돌아보면 <b>손을 떼요</b>. 들키지 않고 ${F.vHold(F.V_START)}초를 채우면 성공!</p><p>바로 한 판 해 보자!</p>`, buttons:[{ t:'검증하러 가기', cls:'gold' }] });
    await this.guide('#tabs [data-tab="verify"]', '<b>검증</b> 탭을 눌러요');
    this.setTab('verify');
    await new Promise(r => setTimeout(r, 120));
    if (Game.verifyState(st) === 'ready'){
      await this.guide(`#panel [data-act="verify"][data-id="${st}"]`, `<b>${esc(SUPERVISORS[st-1].n)}</b>의 검증에 <b>도전</b>해요`);
      await this.verifyHowTo(); await Verify.start(st); Save.save(s); this.renderPanel(true);
    }
    await this.modal({ title:'강화 탭도 열렸어요!', body:`<p><b>강화노트</b>로 실력을 올려요. 강화노트는 컨닝에 성공할 때 가끔 나오고, 감독관을 해금할 때도 받아요.</p>
      <div class="box" style="margin:6px 0"><div class="sm" style="line-height:1.7">· <b>${F.UPG.cycle.name}</b>: 시험이 더 빨리 돌아와요<br>· <b>${F.UPG.fine.name}</b>: 들켰을 때 내는 벌금이 줄어요<br>· <b>${F.UPG.offline.name}</b>: 게임을 꺼 둔 동안에도 더 많이 벌어요</div></div>`, buttons:[{ t:'강화하러 가기', cls:'gold' }] });
    await this.guide('#tabs [data-tab="upgrade"]', '<b>강화</b> 탭을 눌러요');
    this.setTab('upgrade');
    await new Promise(r => setTimeout(r, 120));
    const b = $('#panel [data-act="upg"]:not([disabled])');
    if (b) await this.guide(`#panel [data-act="upg"][data-key="${b.dataset.key}"]`, '강화노트로 첫 강화를 해 봐요!', { click: true });
    else await this.guide('#panel .box', '강화노트가 모이면 여기서 강화해요', { tap: true });
  },
  // 22단계: 보조 탭으로 데려가 선물 보조도구를 보여 준다
  async tutAux(){
    await this.modal({ title:'보조 탭이 열렸어요!', body:`<p>이제부터 감독관마다 <b>보조도구</b>가 하나씩 있어요. 사면 그 감독관에게 <b>성공률 +${F.AUX_EFF}%</b>. 없어도 진행할 수 있는 보너스예요.</p><div class="row" style="justify-content:center;margin:8px 0"><img class="ico lg" src="${auxURL(22)}"><div><b>교장 스캔들 찌라시</b><br><span class="muted">첫 보조도구는 선물이에요!</span></div></div>`, buttons:[{ t:'받으러 가기', cls:'gold' }] });
    await this.guide('#tabs [data-tab="aux"]', '<b>보조</b> 탭을 눌러요');
    this.setTab('aux');
    await new Promise(r => setTimeout(r, 120));
    await this.guide($('#panel [data-act="auxToggle"][data-id="22"]') ? '#panel .box:has([data-act="auxToggle"][data-id="22"])' : '#panel .box', '선물받은 보조도구가 <b>장착</b>됐어요! 오른쪽 버튼으로 <b>해제</b>할 수도 있어요. 다음 감독관부터는 돈으로 사요', { tap: true });
  },
  // ===== 설명 말풍선 (베타버전 31) =====
  infoText(k){
    const s = Game.s, st = s.cur, S = SUPERVISORS[st-1], pc = v => Math.round(v) + '%';
    const tool = Game.equipped(), te = Game.toolEff(), aux = Game.hasAux(st) ? F.AUX_EFF : 0;
    const succ = Math.round(Game.succRate() * 100), acc = Game.score();
    switch (k){
      case 'rate': return ['성공률', `시험 한 번에 <b>안 들킬 확률</b>이에요. 시험은 몇 초마다 자동으로 치고, 성공하면 돈을 벌고 들키면 벌금을 내요.
        <div class="ibox">기본 75% ${tool ? `+ 컨닝 도구 ${te}%` : ''}${aux ? ` + 보조도구 ${aux}%` : ''} − 감독관 감시력 ${S.s}% = <b>${succ}%</b></div>
        <span class="muted">더 좋은 컨닝 도구를 뽑아 장착하면 올라가요.</span>`];
      case 'acc': return ['정답률', `컨닝에 <b>성공했을 때 받는 돈의 비율</b>이에요. 정답률이 높을수록 성공 한 번에 더 많이 벌어요.
        <div class="ibox">나 ${F.MY_ACC}%${Game.teamBonus() ? ` + 조력자 ${Game.teamBonus()}%` : ''} − 시험 난이도 ${fmt(S.d)}% = <b>${acc}%</b><br>(${F.ACC_FLOOR}%보다 낮아지지 않고 100%가 최고)</div>
        <span class="muted">${s.helpersUnlocked ? '조력자를 고용해 자리에 앉히면 올라가요.' : '나중에 조력자를 앉히면 올라가요.'}</span>`];
      case 'sup': return ['감독관', `앞에 서 있는 사람이 <b>시험 감독관</b>이에요. 내 컨닝을 감시해요. 감독관은 모두 <b>45명</b>이고, 위로 갈수록 시험 돈이 크지만 감시가 심해요.
        <div class="ibox">지금 ${st}번째 감독관: <b>${esc(S.n)}</b> (${esc(S.c)})</div>
        <span class="muted">돈을 모아 칠판 아래 막대를 채우면 다음 감독관을 해금해요. ◀ ▶로 지나온 감독관에게 갈 수 있어요.</span>`];
      case 'exam': return ['시험', `이 감독관이 감독하는 시험과 <b>시험 가치</b>예요. 정답률 100%로 성공하면 이만큼 벌어요.
        <div class="ibox">「${esc(S.x)}」 ${fmt(F.value(st))}원</div>`];
      case 'pay': return ['성공 수입 · 벌금', `시험을 칠 때마다 성공률(${succ}%)만큼의 확률로 성공하고, 나머지는 들켜요.
        <div class="ibox">성공하면 <b>+${fmt(Game.incomeNow())}원</b> (시험 가치 × 정답률 ${acc}%${Game.moneyMul() > 1 ? ' × 2' : ''})<br>들키면 <b style="color:var(--red-d)">벌금 −${fmt(Game.fineNow())}원</b></div>
        <span class="muted">벌금은 <b>들킨 순간</b> 바로 빠져요(돈이 0원 아래로 내려가지는 않아요). 강화 탭의 벌금 감면으로 줄일 수 있어요.</span>`];
      case 'stat': return ['감시력 · 난이도', `감독관마다 두 가지 능력이 있어요.
        <div class="ibox"><b>감시력 ${S.s}%</b>: 내 <b>성공률</b>에서 빠져요 (잘 들키게 함)<br><b>난이도 ${fmt(S.d)}%</b>: 내 <b>정답률</b>에서 빠져요 (덜 벌게 함)</div>
        <span class="muted">감시력은 컨닝 도구로, 난이도는 조력자로 이겨내요.</span>`];
      case 'prog': return ['해금', st < s.maxStage ? '이미 통과한 감독관이에요. ▶를 눌러 최고 단계로 돌아갈 수 있어요.' : st === MAX_STAGE ? '마지막 감독관이에요. 정답률 100%로 성공하면 엔딩!' : `돈을 모아 막대를 채우면 <b>다음 감독관</b>을 해금해요. 해금하면 다이아와 강화노트도 받아요.<div class="ibox">해금 비용 ${fmt(F.unlockCost(st))}원</div>`];
      case 'money': return ['돈', '컨닝에 성공하면 벌어요. 다음 감독관 해금, 조력자 고용, 자리 추가, 보조도구에 써요.'];
      case 'dia': return ['다이아', '퀘스트·검증·해금으로 받아요. <b>뽑기</b> 탭에서 컨닝 도구를 뽑는 데 써요.'];
      case 'notes': return ['강화노트', '해금할 때 받고, 강화 탭이 열린 뒤(10단계부터)에는 컨닝에 성공할 때도 가끔 나와요. <b>강화</b> 탭에서 써요.'];
    }
    return null;
  },
  infoOpen(k, el){
    const t = this.infoText(k); if (!t) return;
    this.infoClose();
    const s = Game.s; if (!s.seen.tips['i_' + k]){ s.seen.tips['i_' + k] = true; Save.save(s); this.infoMarks(); }
    const b = document.createElement('div'); b.className = 'infob';
    b.innerHTML = `<h4>${t[0]}</h4><div>${t[1]}</div>`;
    const app = $('#app'); app.appendChild(b);
    const A = app.getBoundingClientRect(), r = el.getBoundingClientRect();
    const w = Math.min(250, A.width - 16); b.style.width = w + 'px';
    b.style.left = Math.max(8, Math.min(A.width - w - 8, r.left - A.left + r.width / 2 - w / 2)) + 'px';
    const bot = el.closest('#board') ? $('#board').getBoundingClientRect().bottom : el.closest('#hud-left') ? Math.max(r.bottom, $('#quest').getBoundingClientRect().bottom) : r.bottom;   // 칠판·왼쪽 위 항목은 그 아래에 띄워 다른 항목을 가리지 않는다
    b.style.top = (bot - A.top + 6) + 'px';
    const ar = document.createElement('i'); ar.className = 'iarr'; ar.style.left = (r.left - A.left + r.width / 2 - parseFloat(b.style.left) - 5) + 'px'; b.appendChild(ar);
    Sound.play('click');
    this.infoEl = b; this.infoKey = k;
  },
  infoClose(){ if (this.infoEl){ this.infoEl.remove(); this.infoEl = null; this.infoKey = null; } },
  // 처음 하는 사람에게: 아직 안 눌러 본 항목에 작은 i 표시
  infoMarks(){
    const ts = Game.s.seen.tips;
    document.querySelectorAll('[data-info]').forEach(el => {
      const k = el.dataset.info, show = ['rate', 'acc', 'sup', 'pay', 'stat'].includes(k) && !ts['i_' + k];
      el.classList.toggle('qmark', show);
    });
  },
  async tipHelpers(){
    await this.modal({ title:'엿보기 획득!', body:`<div class="big1"><img src="${toolURL(5)}" style="background:${toolHue(5)}"></div><p>이제 옆자리 친구의 답안을 <b>엿볼 수 있어!</b></p><p>조력자 책상과 조력자 탭이 열렸어요. 첫 조력자 <b>반에서 잠자는 애</b>를 무료로 데려오자.</p>`, buttons:[{ t:'조력자 탭으로', cls:'gold' }] });
    this.tab = 'helper'; this.renderPanel(true);
  },
};

// 도구 등급 색 (베타버전 18): 8개씩 5단계. 도감 카드 테두리·아이콘 뒤 빛에 쓴다
const TOOL_TIER = ['#8a9bb0', '#5fa86a', '#4a7bd1', '#9b6ad8', '#e0a62a'];
function toolTier(id){ return Math.min(4, Math.floor((id - 1) / 8)); }
function toolHue(id){ return PX.mix(TOOL_TIER[toolTier(id)], '#fff6e2', 0.55); }
function bustURL(i){ return PX.url('pt' + i, () => portraitCanvas(i)); }   // 조력자 초상화 32×32 (베타버전 24)


// ===== 뽑기 연출 (베타버전 9) =====
// 보물상자가 점점 세게 흔들리고(등급 색 빛이 새어 나옴) → 상자 둘레가 빛나며 → 빛기둥과 조각이 터진다(화면 전체 번쩍임 없음). 화면을 누르면 건너뜀.
// 반짝이 별 (빨강 등급 결과 창): 자리와 박자를 흩어 깜빡이지 않고 하나씩 반짝인다
// 광고 화면: 우리 게임의 '광고 제거'를 광고한다 (베타버전 12)
function adPromoHTML(sec){
  return `<div class="adpromo"><div class="ap-cry">ㅠㅠ</div><div class="ap-big">다음 게임 개발할 수 있게 해주세요ㅠㅠ</div>
    <p><b>지원해주세요ㅠㅠ</b><br>광고 제거(₩${F.AD_PRICE.toLocaleString()})를 사 주시면 <b>광고가 영원히 사라지고</b><br>수입 2배가 항상 적용돼요.</p>
    <p class="ap-sub">작은 응원이 다음 게임이 돼요 🙏</p>
    <p class="cd" style="font-size:26px;font-family:Galmuri14,Galmuri11,sans-serif;color:var(--gold)">${sec}</p></div>`;
}
function sparkles(n){
  let h = '<span class="spk" aria-hidden="true">';
  for (let i = 0; i < n; i++) h += `<i style="left:${(i * 37 + 11) % 96}%;top:${(i * 53 + 7) % 90}%;animation-delay:${(i * 0.29) % 1.8}s"></i>`;
  return h + '</span>';
}
function pullFX(tier){
  return new Promise(resolve => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const C = { blue:['#5fb8e8','#bfe8ff'], purple:['#a86ae8','#e0c8ff'], gold:['#f2c14b','#fff2a8'], red:['#e8333a','#ffd0c8'] }[tier];
    const RED = tier === 'red';   // 빨강: 건너뛸 수 없고 더 길게, 반짝이 별
    const W = 120, H = 120;
    const ov = document.createElement('div'); ov.className = 'pullfx' + (tier === 'red' ? ' red' : '');
    ov.innerHTML = `<canvas width="${W}" height="${H}"></canvas><div class="pfx-hint${RED ? ' red' : ''}">${RED ? '!! 엄청난 기운이 느껴진다 !!' : '화면을 누르면 건너뛰어요'}</div>`;
    $('#layer').appendChild(ov);
    const cv = ov.querySelector('canvas'), ctx = cv.getContext('2d'); ctx.imageSmoothingEnabled = false;
    const box = PX.sprite('gbox', () => { const g = new Grid(30, 24);
      g.rect(1, 8, 28, 15, '#8a5a32'); g.rect(1, 8, 28, 2, '#a8744a'); g.vl(14, 8, 22, '#5a3a1e'); g.vl(15, 8, 22, '#5a3a1e');
      g.rect(0, 2, 30, 7, '#a8744a'); g.hl(0, 29, 2, '#c99a62'); g.rect(13, 1, 4, 11, '#f2c14b'); g.rect(14, 9, 2, 3, '#7a5a1a');
      g.vl(1, 10, 22, '#6b4423'); g.vl(28, 10, 22, '#6b4423'); g.outline(); return g.canvas(); });
    const lid = PX.sprite('glid', () => { const g = new Grid(30, 8); g.rect(0, 1, 30, 7, '#a8744a'); g.hl(0, 29, 1, '#c99a62'); g.rect(13, 0, 4, 8, '#f2c14b'); g.outline(); return g.canvas(); });
    const parts = Array.from({ length: RED ? 90 : tier === 'gold' ? 60 : 40 }, (_, i) => { const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 70; return { a, v, c: RED ? ['#e8333a','#ffffff','#ff8a7a','#f2c14b'][i % 4] : tier === 'gold' && i % 3 === 0 ? ['#ff6b6b','#5fd36a','#5fb8e8','#f2c14b','#a86ae8'][i % 5] : C[i % 2], s: 1 + (i % 3 === 0) }; });
    const T_SHAKE = reduce ? 0.2 : RED ? 2.0 : 1.1, T_FLASH = T_SHAKE + (RED ? 0.3 : 0.12), T_END = T_FLASH + (reduce ? 0.2 : RED ? 1.3 : 0.75);
    const stars = Array.from({ length: 22 }, (_, i) => ({ x: (i * 47 + 13) % W, y: (i * 71 + 5) % H, p: (i * 0.37) % 1 }));
    // 반짝이 별: 십자 모양이 커졌다 작아진다 (별마다 박자가 달라 화면 전체가 깜빡이지는 않는다)
    const twinkle = t => { if (!RED) return; for (const s of stars){ const k = Math.sin((t * 1.6 + s.p) * Math.PI * 2); if (k < 0.2) continue; const r = Math.round(k * 3); ctx.globalAlpha = k; R(ctx, s.x - r, s.y, r * 2 + 1, 1, '#fff'); R(ctx, s.x, s.y - r, 1, r * 2 + 1, '#fff'); R(ctx, s.x, s.y, 1, 1, '#ffd0c8'); } ctx.globalAlpha = 1; };
    let t0 = performance.now(), raf, ticks = 0, burst = false, done = false;
    const end = () => { if (done) return; done = true; cancelAnimationFrame(raf); ov.remove(); resolve(); };
    // 누르면 상자 여는 연출만 건너뛰고 결과 창을 보여 준다 (손을 뗀 click에서 끝내고, 그 click은 여기서 막아 결과 창이 바로 닫히지 않게)
    ov.addEventListener('pointerdown', e => e.stopPropagation());
    ov.addEventListener('click', e => { e.stopPropagation(); e.preventDefault(); if (!RED) end(); });
    const cx = W / 2, cy = 72;
    const big = (img, x, y) => ctx.drawImage(img, Math.round(x), Math.round(y), img.width * 2, img.height * 2);
    const loop = () => {
      const t = (performance.now() - t0) / 1000;
      ctx.clearRect(0, 0, W, H);
      R(ctx, 0, 0, W, H, RED ? '#1e0a0e' : '#120c16');
      twinkle(t);
      if (t < T_SHAKE){
        const k = t / T_SHAKE;
        // 뒤에서 도는 빛줄기 (흔들릴수록 진해짐)
        ctx.save(); ctx.translate(cx, cy - 6); ctx.rotate(t * 1.2);
        ctx.globalAlpha = 0.1 + k * 0.35; ctx.fillStyle = C[0];
        for (let i = 0; i < 8; i++){ ctx.rotate(Math.PI / 4); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, -80); ctx.lineTo(6, -80); ctx.closePath(); ctx.fill(); }
        ctx.restore(); ctx.globalAlpha = 1;
        const amp = Math.round(k * k * 4), sx = (Math.floor(t * 30) % 2 ? amp : -amp), hop = k > 0.6 && Math.floor(t * 12) % 2 ? -2 : 0;
        big(box, cx - 30 + sx, cy - 24 + hop);
        // 틈새로 새는 빛
        ctx.globalAlpha = 0.3 + k * 0.7; R(ctx, cx - 28 + sx, cy - 8 + hop, 56, 2, C[1]); ctx.globalAlpha = 1;
        const nt = Math.floor(k * k * 10); if (nt > ticks){ ticks = nt; Sound.play(nt > 6 ? 'gtickHi' : 'gtick'); vibrate(8); }
      } else if (t < T_FLASH){
        if (!burst){ burst = true; Sound.play('gburst'); vibrate(30); }
        // 화면 전체를 번쩍이지 않고(깜빡임 금지) 상자 둘레만 부드럽게 빛난다
        const k = (t - T_SHAKE) / (T_FLASH - T_SHAKE);
        const gr = ctx.createRadialGradient(cx, cy - 10, 4, cx, cy - 10, 30 + k * 30); gr.addColorStop(0, C[1]); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        big(box, cx - 30, cy - 24);
      } else {
        const k = Math.min(1, (t - T_FLASH) / (T_END - T_FLASH));
        // 빛기둥
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.9 * (1 - k); R(ctx, cx - 14 - k * 8, 0, 28 + k * 16, cy - 8, C[0]); R(ctx, cx - 6, 0, 12, cy - 8, C[1]); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        // 퍼지는 고리
        ctx.globalAlpha = 1 - k; ctx.strokeStyle = C[1]; ctx.lineWidth = 3 - k * 2; ctx.beginPath(); ctx.arc(cx, cy - 10, 10 + k * 70, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
        big(box, cx - 30, cy - 24 + 6);
        big(lid, cx - 30 + k * 30, cy - 34 - k * 70);
        for (const p of parts){ const d = p.v * k, x = cx + Math.cos(p.a) * d, y = cy - 10 + Math.sin(p.a) * d + k * k * 24; ctx.globalAlpha = 1 - k * 0.7; R(ctx, Math.round(x), Math.round(y), p.s + 2, p.s + 2, p.c); }
        ctx.globalAlpha = 1;
        if (k >= 1) return end();
      }
      raf = requestAnimationFrame(loop);
    };
    loop();
  });
}
