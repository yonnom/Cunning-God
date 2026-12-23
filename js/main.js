// 시작: 불러오기 → 오프라인 보상 → 화면 → 루프
const Save = new SaveManager();

async function boot(){
  const d = await Save.load();
  Game.load(d);
  if (Save.hot.available()) Save.hot.attach(() => JSON.parse(JSON.stringify(Game.s)));
  const st = Game.s.settings; Sound.setVolumes(st.bgm, st.sfx);

  UI.init();
  Feedback.flush(Game.s);   // 못 보낸 설문이 있으면 다시 보낸다
  if (d){
    const r = Game.offline((Date.now() - (d.lastActive || d.savedAt || Date.now())) / 1000);
    if (r) UI.enqueue(() => UI.offlineModal(r));
  }
  UI.startTutorial();
  App.start();   // 앱: 못 받은 구매 확인, 스토어 가격 불러오기

  // 루프
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.25, (now - last) / 1000); last = now;
    Game.tick(dt);
    UI.frame(now / 1000, dt);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // 자동 저장
  const save = () => { Game.s.lastActive = Date.now(); return Save.save(Game.s); };
  setInterval(save, CONFIG.AUTOSAVE_MS);
  addEventListener('pagehide', save);
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden){ hiddenAt = Date.now(); save(); if (Sound.ctx) Sound.ctx.suspend().catch(()=>{}); }
    else if (Sound.ctx && Sound.unlocked) Sound.ctx.resume().catch(()=>{});
    if (!document.hidden && hiddenAt){
      const r = Game.offline((Date.now() - hiddenAt) / 1000); hiddenAt = 0;
      if (r) UI.enqueue(() => UI.offlineModal(r));
    }
  });
}

(function start(){
  const go = () => boot().catch(e => { console.error(e); document.body.insertAdjacentHTML('beforeend', `<pre style="color:#fff;padding:8px">${esc(e.stack || e)}</pre>`); });
  const fontsReady = (document.fonts && document.fonts.ready) ? Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1500))]) : Promise.resolve();
  const hot = window.claude && window.claude.hot;
  if (hot && typeof hot.ready === 'function'){
    // 아티팩트 화면: 새 버전으로 바뀔 때 넘겨받은 상태가 있으면 그것을 쓴다
    Promise.resolve(hot.ready()).then(prev => { if (prev && typeof prev === 'object' && prev.maxStage) Save.hot.data = prev; }).catch(() => {}).then(() => fontsReady).then(go);
  } else fontsReady.then(go);
})();
