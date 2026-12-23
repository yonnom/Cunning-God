// 한국식 단위 표기: 만·억·조·경·해·자·양·구, 유효숫자 3자리
const KUNITS = [['구',1e32],['양',1e28],['자',1e24],['해',1e20],['경',1e16],['조',1e12],['억',1e8],['만',1e4]];
function fmt(n){
  if (!isFinite(n)) return '∞';
  n = Math.max(0, n);
  if (n < 1e4) return Math.floor(n).toLocaleString('ko-KR');
  for (const [unit, v] of KUNITS){
    if (n >= v){
      const x = n / v;
      let s = x >= 100 ? x.toFixed(0) : x >= 10 ? x.toFixed(1) : x.toFixed(2);
      if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
      return s + unit;
    }
  }
  return String(Math.floor(n));
}
function fmtTime(sec){
  sec = Math.max(0, Math.ceil(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return m + ':' + String(s).padStart(2, '0');
}
function fmtDur(sec){
  sec = Math.floor(sec);
  const h = Math.floor(sec / 3600), m = Math.floor(sec % 3600 / 60);
  if (h) return h + '시간 ' + m + '분';
  if (m) return m + '분';
  return sec + '초';
}
function esc(s){ return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function pct(x, d=0){ return (x*100).toFixed(d) + '%'; }
