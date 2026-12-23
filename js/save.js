// 저장 관리자
// 게임은 SaveManager에게만 저장/불러오기를 부탁하고,
// SaveManager가 등록된 저장소(어댑터)들에 나눠 쓴다.
// - 웹 테스트: LocalAdapter (브라우저 저장소)
// - 앱 출시: GoogleCloudAdapter (구글 계정) 를 구현해서 CONFIG.SAVE_TARGETS에 'google' 추가
// 여러 저장소에 데이터가 있으면 savedAt이 가장 최근인 것을 쓴다.

// 후기 설문 보내기 (베타버전 15). 이름·이메일·기기 정보는 보내지 않는다.
// 기기번호는 게임이 만든 무작위 번호 (같은 사람이 여러 번 냈는지 구별하는 용도)
const Feedback = {
  id(s){
    if (!s.deviceId){
      const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let t = '';
      const r = new Uint32Array(8); (self.crypto || {}).getRandomValues ? crypto.getRandomValues(r) : r.forEach((_, i) => r[i] = Math.random() * 4e9);
      for (let i = 0; i < 8; i++) t += A[r[i] % A.length];
      s.deviceId = t.slice(0, 4) + '-' + t.slice(4);
    }
    return s.deviceId;
  },
  async post(item){
    if (!CONFIG.SURVEY_URL) return false;
    const opt = { method:'POST', headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body: JSON.stringify(item) };
    try { const r = await fetch(CONFIG.SURVEY_URL, opt); if (r.ok) return true; } catch (e) {}
    try { await fetch(CONFIG.SURVEY_URL, Object.assign({ mode:'no-cors' }, opt)); return true; } catch (e) { return false; }
  },
  // 보내고, 못 보내면 보관함(s.surveyOutbox)에 남겼다가 다음 실행 때 다시 보낸다
  async send(s, answers){
    const item = Object.assign({ deviceId: this.id(s), version: CONFIG.VERSION, stage: s.maxStage, ending: !!s.seen.ending, at: new Date().toISOString() }, answers);
    const ok = await this.post(item);
    if (!ok) (s.surveyOutbox = s.surveyOutbox || []).push(item);
    return ok;
  },
  async flush(s){
    if (!CONFIG.SURVEY_URL || !s.surveyOutbox || !s.surveyOutbox.length) return;
    const left = []; for (const it of s.surveyOutbox) if (!(await this.post(it))) left.push(it);
    s.surveyOutbox = left;
  },
};

class LocalAdapter {
  constructor(key){ this.name = 'local'; this.key = key; }
  available(){
    try { const k = '__t'; localStorage.setItem(k, '1'); localStorage.removeItem(k); return true; }
    catch (e) { return false; }
  }
  async load(){
    try { const s = localStorage.getItem(this.key); return s ? JSON.parse(s) : null; }
    catch (e) { return null; }
  }
  async save(data){
    try { localStorage.setItem(this.key, JSON.stringify(data)); return true; }
    catch (e) { return false; }
  }
  async clear(){ try { localStorage.removeItem(this.key); } catch (e) {} }
}

// 페이지가 새 버전으로 다시 열릴 때 상태를 넘겨받는 저장소(Claude 아티팩트 화면 전용).
// 브라우저 저장소를 쓸 수 없는 환경에서도 같은 세션 안에서는 진행이 유지된다.
class HotAdapter {
  constructor(){ this.name = 'hot'; this.data = null; this.getter = null; }
  available(){ return !!(window.claude && window.claude.hot); }
  attach(getter){
    this.getter = getter;
    try { window.claude.hot.snapshot(() => this.getter ? this.getter() : null); } catch (e) {}
  }
  async load(){ return this.data; }
  async save(){ return true; }
  async clear(){ this.data = null; }
}

// 앱 출시 때 구현할 자리.
// 추천 구성: Firebase Authentication(구글 로그인) + Cloud Firestore,
// 또는 Google Play Games Services의 '저장된 게임'(안드로이드 전용).
// 아래 메서드 이름과 반환 형식만 지키면 게임 코드는 바꿀 필요가 없다.
class GoogleCloudAdapter {
  constructor(){ this.name = 'google'; this.user = null; }
  available(){ return false; }                 // 로그인 SDK가 붙으면 true
  async signIn(){ throw new Error('앱 버전에서 구현'); }   // 구글 로그인 → this.user
  async signOut(){ this.user = null; }
  async load(){ return null; }                 // users/{uid}/save 문서 읽기 → 저장 데이터(JSON) 또는 null
  async save(data){ return false; }            // users/{uid}/save 문서에 data 쓰기
  async clear(){}
}

class SaveManager {
  constructor(){
    this.adapters = [];
    const targets = CONFIG.SAVE_TARGETS;
    if (targets.includes('local')) this.adapters.push(new LocalAdapter(CONFIG.SAVE_KEY));
    if (targets.includes('google')) this.adapters.push(new GoogleCloudAdapter());
    this.hot = new HotAdapter();
    if (this.hot.available()) this.adapters.push(this.hot);
  }
  usable(){ return this.adapters.filter(a => a.available()); }
  hasPersistent(){ return this.usable().some(a => a.name !== 'hot'); }

  // 가장 최근 저장 데이터를 고른다
  async load(){
    let best = null;
    for (const a of this.usable()){
      const d = await a.load();
      if (d && typeof d === 'object' && (!best || (d.savedAt||0) > (best.savedAt||0))) best = d;
    }
    return best ? SaveManager.migrate(best) : null;
  }
  async save(state){
    state.savedAt = Date.now();
    state.v = CONFIG.SAVE_VERSION;
    const data = JSON.parse(JSON.stringify(state));
    let ok = false;
    for (const a of this.usable()) ok = (await a.save(data)) || ok;
    return ok;
  }
  async clear(){ for (const a of this.adapters) await a.clear(); }

  // 저장 데이터 버전이 바뀌면 여기서 옛 데이터를 새 형식으로 바꾼다
  static migrate(d){
    // v1이 첫 버전
    return d;
  }
  // 웹 테스트용: 텍스트로 옮기기
  exportText(state){
    const json = JSON.stringify(state);
    return 'CG1:' + btoa(unescape(encodeURIComponent(json)));
  }
  importText(text){
    text = String(text).trim();
    if (!text.startsWith('CG1:')) throw new Error('형식이 맞지 않아요');
    const json = decodeURIComponent(escape(atob(text.slice(4))));
    const d = JSON.parse(json);
    if (!d || typeof d !== 'object' || !('maxStage' in d)) throw new Error('저장 데이터가 아니에요');
    return SaveManager.migrate(d);
  }
}
