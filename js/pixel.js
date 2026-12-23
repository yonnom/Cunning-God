// 픽셀아트 도구: 칸(Grid)에 점을 찍고, 자동 외곽선을 둘러 캔버스로 굽는다.
const OUT = '#2a1d17';   // 공통 외곽선 색

const PX = {
  make(w, h){
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x];
  },
  _rgb: {},
  rgba(hex){
    let v = this._rgb[hex]; if (v) return v;
    let h = hex.slice(1);
    if (h.length === 3) h = h.split('').map(c=>c+c).join('');
    v = [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16), h.length>=8 ? parseInt(h.slice(6,8),16) : 255];
    this._rgb[hex] = v; return v;
  },
  cache: new Map(),
  // 캐시된 스프라이트: key가 같으면 다시 그리지 않는다
  sprite(key, fn){
    let c = this.cache.get(key);
    if (!c){ c = fn(); this.cache.set(key, c); }
    return c;
  },
  urls: new Map(),
  url(key, fn){
    let u = this.urls.get(key);
    if (!u){ u = this.sprite(key, fn).toDataURL(); this.urls.set(key, u); }
    return u;
  },
  // 색 바꾸기(밝게/어둡게)
  shade(hex, amt){
    const [r,g,b] = this.rgba(hex);
    const f = v => Math.max(0, Math.min(255, Math.round(amt >= 0 ? v + (255 - v) * amt : v * (1 + amt))));
    return '#' + [f(r),f(g),f(b)].map(v=>v.toString(16).padStart(2,'0')).join('');
  },
  mix(a, b, t){
    const A = this.rgba(a), B = this.rgba(b);
    return '#' + [0,1,2].map(i => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2,'0')).join('');
  },
  // 모든 칠해진 점을 한 색으로 (실루엣)
  silhouette(src, fill, edge){
    const [c, x] = this.make(src.width, src.height);
    x.drawImage(src, 0, 0);
    const img = x.getImageData(0, 0, c.width, c.height), d = img.data;
    const F = this.rgba(fill), E = this.rgba(edge || fill), O = this.rgba(OUT);
    for (let i=0;i<d.length;i+=4){
      if (d[i+3] === 0) continue;
      const isOut = d[i]===O[0] && d[i+1]===O[1] && d[i+2]===O[2];
      const C = isOut ? E : F;
      d[i]=C[0]; d[i+1]=C[1]; d[i+2]=C[2];
    }
    x.putImageData(img, 0, 0); return c;
  },
  flip(src){
    const [c, x] = this.make(src.width, src.height);
    x.translate(src.width, 0); x.scale(-1, 1); x.drawImage(src, 0, 0); return c;
  },
};

class Grid {
  constructor(w, h){ this.w = w; this.h = h; this.d = new Array(w*h).fill(null); }
  px(x, y, c){
    x = Math.round(x); y = Math.round(y);
    if (!c || x<0 || y<0 || x>=this.w || y>=this.h) return this;
    this.d[y*this.w + x] = c; return this;
  }
  clr(x, y){ x=Math.round(x); y=Math.round(y); if (x>=0&&y>=0&&x<this.w&&y<this.h) this.d[y*this.w+x] = null; return this; }
  get(x, y){ return (x<0||y<0||x>=this.w||y>=this.h) ? null : this.d[y*this.w + x]; }
  rect(x, y, w, h, c){ for (let j=0;j<h;j++) for (let i=0;i<w;i++) this.px(x+i, y+j, c); return this; }
  hl(x1, x2, y, c){ for (let x=Math.min(x1,x2); x<=Math.max(x1,x2); x++) this.px(x, y, c); return this; }
  vl(x, y1, y2, c){ for (let y=Math.min(y1,y2); y<=Math.max(y1,y2); y++) this.px(x, y, c); return this; }
  line(x0, y0, x1, y1, c){
    x0=Math.round(x0); y0=Math.round(y0); x1=Math.round(x1); y1=Math.round(y1);
    const dx = Math.abs(x1-x0), dy = -Math.abs(y1-y0), sx = x0<x1?1:-1, sy = y0<y1?1:-1;
    let e = dx + dy;
    for(;;){ this.px(x0, y0, c); if (x0===x1 && y0===y1) break; const e2 = 2*e; if (e2>=dy){ e+=dy; x0+=sx; } if (e2<=dx){ e+=dx; y0+=sy; } }
    return this;
  }
  disc(cx, cy, r, c){
    for (let y=Math.floor(cy-r); y<=Math.ceil(cy+r); y++)
      for (let x=Math.floor(cx-r); x<=Math.ceil(cx+r); x++)
        if ((x-cx)*(x-cx) + (y-cy)*(y-cy) <= r*r + 0.25) this.px(x, y, c);
    return this;
  }
  ring(cx, cy, r, c){
    for (let y=Math.floor(cy-r-1); y<=Math.ceil(cy+r+1); y++)
      for (let x=Math.floor(cx-r-1); x<=Math.ceil(cx+r+1); x++){
        const d = Math.sqrt((x-cx)*(x-cx) + (y-cy)*(y-cy));
        if (Math.abs(d - r) < 0.55) this.px(x, y, c);
      }
    return this;
  }
  oval(cx, cy, rx, ry, c){
    for (let y=Math.floor(cy-ry); y<=Math.ceil(cy+ry); y++)
      for (let x=Math.floor(cx-rx); x<=Math.ceil(cx+rx); x++)
        if (((x-cx)*(x-cx))/(rx*rx) + ((y-cy)*(y-cy))/(ry*ry) <= 1.05) this.px(x, y, c);
    return this;
  }
  // 칠해진 점 옆(상하좌우) 빈칸에 외곽선
  outline(c = OUT){
    const add = [];
    for (let y=0;y<this.h;y++) for (let x=0;x<this.w;x++){
      if (this.get(x,y)) continue;
      if (this.get(x-1,y) || this.get(x+1,y) || this.get(x,y-1) || this.get(x,y+1)) add.push([x,y]);
    }
    for (const [x,y] of add) this.px(x, y, c);
    return this;
  }
  // 다듬기 (베타버전 15): 왼쪽 위 가장자리는 밝게, 오른쪽 아래는 어둡게, 외곽선은 검정 대신 그 부분 색을 어둡게.
  // 1칸 두께 선은 그대로 둔다. 아이콘(컨닝 도구·보조도구·화면 아이콘)에 쓴다.
  polish(){
    const W = this.w, H = this.h, src = this.d.slice();
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? null : src[y*W + x];
    for (let y=0;y<H;y++) for (let x=0;x<W;x++){
      const v = src[y*W + x]; if (!v) continue;
      const up = !at(x, y-1), dn = !at(x, y+1), lf = !at(x-1, y), rt = !at(x+1, y);
      if ((up && dn) || (lf && rt)) continue;
      if (dn || rt) this.d[y*W + x] = PX.shade(v, -0.2);
      else if (up || lf) this.d[y*W + x] = PX.shade(v, 0.3);
    }
    for (let y=0;y<H;y++) for (let x=0;x<W;x++){
      if (src[y*W + x]) continue;
      const nb = at(x, y+1) || at(x, y-1) || at(x-1, y) || at(x+1, y);
      if (nb) this.d[y*W + x] = PX.mix(nb, OUT, 0.72);
    }
    return this;
  }
  recolor(map){ this.d = this.d.map(v => (v && map[v]) ? map[v] : v); return this; }
  canvas(){
    const [c, x] = PX.make(this.w, this.h);
    const img = x.createImageData(this.w, this.h);
    for (let i=0;i<this.d.length;i++){
      const v = this.d[i]; if (!v) continue;
      const [r,g,b,a] = PX.rgba(v); img.data.set([r,g,b,a], i*4);
    }
    x.putImageData(img, 0, 0); return c;
  }
}

// 캔버스에 바로 그리는 작은 도구들 (배경·장면용)
const D = {
  r(x, ctx, X, Y, W, H, c){ ctx.fillStyle = c; ctx.fillRect(Math.round(X), Math.round(Y), Math.round(W), Math.round(H)); },
  img(ctx, c, x, y){ ctx.drawImage(c, Math.round(x), Math.round(y)); },
  // 점선/디더 채우기
  dither(ctx, X, Y, W, H, c, step=2){
    ctx.fillStyle = c;
    for (let y=0;y<H;y++) for (let x=(y%2);x<W;x+=step) ctx.fillRect(X+x, Y+y, 1, 1);
  },
  line(ctx, x0, y0, x1, y1, c){
    x0=Math.round(x0); y0=Math.round(y0); x1=Math.round(x1); y1=Math.round(y1);
    ctx.fillStyle = c;
    const dx = Math.abs(x1-x0), dy = -Math.abs(y1-y0), sx = x0<x1?1:-1, sy = y0<y1?1:-1;
    let e = dx + dy;
    for(;;){ ctx.fillRect(x0, y0, 1, 1); if (x0===x1 && y0===y1) break; const e2 = 2*e; if (e2>=dy){ e+=dy; x0+=sx; } if (e2<=dx){ e+=dx; y0+=sy; } }
  },
};
const R = (ctx, x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

// 간단한 결정적 난수 (그림이 매번 같게)
function hash(a, b=0){ let h = (a*374761393 + b*668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
