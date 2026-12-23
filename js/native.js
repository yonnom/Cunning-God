// 안드로이드 앱과 이어 주는 다리 (베타버전 46)
// 앱에서는 window.NativeApp(자바)이 있고, 웹 테스트에서는 없다(App.on = false → 가짜 결제·광고를 쓴다).
const App = {
  on: !!window.NativeApp,
  prices: {},          // 스토어에 등록된 가격 글자 { dia_900: '₩1,000' }
  _buy: null, _ad: null,

  // 게임을 다 불러온 뒤 한 번 부른다. 아직 못 받은 구매가 있으면 여기서 받는다
  start(){
    if (!this.on) return;
    NativeApp.syncShop();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) NativeApp.syncShop(); });
  },
  price(id, won){ return this.prices[id] || '₩' + won.toLocaleString(); },

  // 결제: 샀으면 true. 상품 지급은 onPurchase에서 끝난 뒤다
  buy(id){
    if (this._buy) return Promise.resolve(false);
    return new Promise(resolve => { this._buy = { id, resolve }; NativeApp.buy(id); });
  },
  _endBuy(ok){ const b = this._buy; this._buy = null; if (b) b.resolve(ok); },

  // ===== 자바가 부르는 것 =====
  onPrices(p){ this.prices = p || {}; },
  // 결제가 끝난 구매. 같은 구매(token)는 한 번만 지급하고, 저장한 뒤에 스토어에 '지급 완료'를 알린다
  async onPurchase(id, token){
    const s = Game.s, got = s.paidTokens = s.paidTokens || [], mine = !!this._buy && this._buy.id === id;
    if (!got.includes(token)){
      if (!UI.applyPurchase(id)) return;
      got.push(token); if (got.length > 100) got.shift();
      if (!mine){ UI.hud(); UI.renderPanel(true); UI.toast(id === 'ad_remove' ? '광고 제거가 적용됐어요' : '구매한 다이아를 받았어요'); }
    }
    const saved = await Save.save(s);
    if (mine) this._endBuy(true);
    // 저장이 휴대폰에 실제로 쓰일 시간을 준 뒤 알린다. 저장을 못 했으면 알리지 않고 다음에 다시 한다
    if (saved) setTimeout(() => NativeApp.finish(id, token), 3000);
  },
  onBuyEnd(why){
    const msg = { pending:'결제 승인을 기다리고 있어요. 승인되면 자동으로 지급돼요', owned:'앞선 구매를 처리하고 있어요. 잠시 뒤 다시 눌러 주세요', fail:'지금은 결제할 수 없어요. 잠시 뒤 다시 눌러 주세요' }[why];
    if (msg && this._buy) UI.toast(msg);
    this._endBuy(false);
  },

  // 광고: 끝까지 봤으면 true
  ad(){
    if (this._ad) return Promise.resolve(false);
    return new Promise(resolve => { this._ad = resolve; NativeApp.showAd(); });
  },
  onAd(why){   // 'ok' 끝까지 봄 / 'closed' 중간에 닫음 / 'fail' 광고 없음
    const r = this._ad; this._ad = null;
    if (why === 'fail') UI.toast('광고를 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요');
    if (r) r(why === 'ok');
  },
};
