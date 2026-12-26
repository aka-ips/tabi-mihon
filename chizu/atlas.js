'use strict';
// 緯度・経度はマーカーの根元に固定する。札と線だけが空きに合わせて動く。
function createAtlas({makePin, tileFailure}) {
  const el=id=>document.getElementById(id);
  const {center,zoom}=asakusa;
  const world=[[-85.05112878,-180],[85.05112878,180]];
  const minimum=()=>Math.max(5,Math.ceil(Math.log2(Math.max(
    el('street-map').clientWidth,el('street-map').clientHeight,1)/256)));
  const map=L.map('street-map',{
    attributionControl:false,zoomControl:false,minZoom:minimum(),maxZoom:19,
    zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false,
    doubleClickZoom:false,trackResize:false,maxBounds:world,maxBoundsViscosity:1
  }).setView(center,zoom);
  let tiles, deadline, items=[], here, accuracy, fix, preferred=[], limit=1, tracking=false;
  const pointAt=point=>map.latLngToContainerPoint(point);
  const marker=(point,html,cls,zIndexOffset=0)=>L.marker(point,{
    keyboard:false,interactive:false,zIndexOffset,
    icon:L.divIcon({className:cls,html,iconSize:[0,0],iconAnchor:[0,0]})
  }).addTo(map);

  function detach(){
    clearTimeout(deadline);
    if(!tiles)return;
    const previous=tiles;
    tiles=null;
    previous.remove();
  }
  function load(){
    detach();
    const layer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      noWrap:true,bounds:world,minZoom:5,maxZoom:19,updateWhenIdle:true,keepBuffer:1
    });
    tiles=layer;
    // 古い読み込みや、すでに取り外したタイルからの通知で画面を戻さない。
    const failed=()=>{
      if(tiles!==layer)return;
      detach();
      tileFailure();
    };
    // 最初の一組は最後の一枚まで待つ。一度でも読めたら単発の失敗や遅れを許す。
    let loaded=false, streak=0;
    layer.on('tileload',()=>{
      if(tiles!==layer)return;
      loaded=true;
      streak=0;
      clearTimeout(deadline);
    });
    layer.on('tileerror',()=>{
      if(tiles===layer && ++streak>=8 && loaded)setTimeout(failed,0);
    });
    layer.on('load',()=>{
      if(tiles===layer && !loaded && streak)setTimeout(failed,0);
    });
    deadline=setTimeout(()=>{if(!loaded)failed();},12000);
    layer.addTo(map);
  }
  function drawPlaces(places){
    items.forEach(i=>i.mark.remove());
    items=places.map(place=>{
      const node=document.createElement('div');
      node.className='pointer';
      node.dataset.kind=place.kind;
      const pin=makePin(place,'spot');
      node.append(pin);
      return {place,node,pin,mark:marker(place.point,node,'geo-pin')};
    });
    arrange();
  }
  function arrange(){
    if(el('atlas').hidden)return;
    const {x:w,y:h}=map.getSize();
    if(!w||!h)return;
    const bounds=el('street-map').getBoundingClientRect();
    const blocked=[];
    const reserve=(x,y,width,height)=>blocked.push({x,y,r:x+width,b:y+height});
    const fits=(x,y,width,height)=>x>=3 && y>=4 && x+width<=w-3 && y+height<=h-3 &&
      blocked.every(a=>x+width<=a.x||x>=a.r||y+height<=a.y||y>=a.b);
    for(const id of ['notices','credit','privacy','locate']){
      const r=el(id).getBoundingClientRect();
      if(r.width && r.height)reserve(r.left-bounds.left-2,r.top-bounds.top-2,r.width+4,r.height+4);
    }
    if(fix && here){
      const {x,y}=pointAt(fix);
      const root=here.getElement();
      root.hidden=x<0||x>=w||y<0||y>=h;
      if(!root.hidden){
        // 行き先へ移動した後、現在地が下端に残ってもラベルを地図の中に収める。
        const mid=Math.max(4,Math.min(w-76,x-36));
        const choices=[[mid,y-48],[mid,y-72],[mid,y-98],[mid,y+17],[mid,y+41]];
        const [left,top]=choices.find(([l,t])=>fits(l,t,72,30))||
          [mid,Math.min(h-35,Math.max(4,y-48))];
        root.style.setProperty('--left',left-x+'px');
        root.style.setProperty('--top',top-y+'px');
        reserve(left,top,72,30);
        reserve(x-18,y-18,36,36);
      }
    }
    const order=item=>{
      const n=preferred.indexOf(item.place);
      return n<0?100:n;
    };
    let free=limit;
    const wide=map.getZoom()<15 && !(fix && asakusa.places.some(p=>fix.distanceTo(p.point)<1500));
    for(const item of [...items].sort((a,b)=>order(a)-order(b))){
      const {node,place,pin}=item;
      const {x,y}=pointAt(place.point);
      node.hidden=x<0||x>=w||y<0||y>=h||(wide && order(item)!==0);
      if(node.hidden)continue;
      const name=pin.querySelector('.name');
      const button=free>0;
      pin.disabled=!button;
      pin.hidden=false;
      name.hidden=!button;
      let box;
      // 白い札を優先。空きの少ない場所には同じ絵の小さい地図記号を置く。
      const placeBox=()=>{
        const width=pin.offsetWidth,height=pin.offsetHeight;
        for(const rad of (button?[27,40,58,77,98,120]:[17,29,41,53])){
          for(const a of [0,-1,1,-2,2,-3,3,4]){
            const cx=Math.round(rad*Math.sin(a*Math.PI/4)),cy=-Math.round(rad*Math.cos(a*Math.PI/4));
            const left=Math.max(4-x,Math.min(w-width-4-x,Math.round(cx-width/2)));
            const top=Math.round(cy-height/2);
            if(fits(x+left,y+top,width,height))return {left,top,width,height,cx:left+width/2,cy};
          }
        }
      };
      box=placeBox();
      if(!box && button){
        // 端の長い名前も、文字の入る空きがあれば残す。
        const width=pin.offsetWidth,height=pin.offsetHeight;
        for(let t=5;t<=h-height-4;t+=5){
          const l=Math.max(4,Math.min(w-width-4,x-width/2));
          if(!fits(l,t,width,height))continue;
          const cx=l+width/2-x,cy=t+height/2-y;
          if(!box||Math.hypot(cx,cy)<Math.hypot(box.cx,box.cy))box={left:l-x,top:t-y,width,height,cx,cy};
        }
        if(!box){name.hidden=true;pin.disabled=true;box=placeBox();}
      }
      if(!box){pin.hidden=true;node.style.setProperty('--length','0px');continue;}
      if(!pin.disabled)free--;
      const {left,top,width,height,cx,cy}=box;
      pin.style.left=left+'px';pin.style.top=top+'px';
      node.style.setProperty('--length',Math.hypot(cx,cy)+'px');
      node.style.setProperty('--angle',Math.atan2(cy,cx)+'rad');
      reserve(x+left-2,y+top-2,width+4,height+4);
    }
  }
  function resize(){
    if(el('atlas').hidden)return;
    map.invalidateSize({animate:false,pan:true});
    map.setMinZoom(minimum());
    if(tracking)overview();
    arrange();
  }
  map.on('moveend',arrange);
  const observer=new ResizeObserver(resize);
  ['street-map','notices','tools'].forEach(id=>observer.observe(el(id)));
  const set=(point,z)=>map.setView(point,z,{animate:false});
  function reset(){tracking=false;set(center,zoom);}
  // 絞り込みや札をめくる操作で、狭い画面の外にある対象も見える縮尺にする。
  function reveal(places){
    resize();
    const {x:w,y:h}=map.getSize();
    const margin=el('privacy').getBoundingClientRect().height;
    const visible=places.every(p=>{
      const {x,y}=pointAt(p.point);
      return x>22 && x<w-22 && y>24 && y<h-Math.max(60,margin+45);
    });
    if(!visible||map.getZoom()<15){
      const level=h<480||w<360?15:zoom;
      set(center,level);
    }
  }
  // 地図の取得中心は浅草の定位置だけ。測位点は画面に収まるかの計算にだけ使う。
  function overview(){
    if(!fix || el('atlas').hidden)return;
    const {x:w,y:h}=map.getSize();
    const frame=el('street-map').getBoundingClientRect();
    const top=Math.max(0,el('notices').getBoundingClientRect().bottom-frame.top);
    const bottom=h-el('credit').offsetHeight;
    const button=el('locate').getBoundingClientRect();
    const target=preferred[0];
    const safe=(x,y)=>x>=39 && x<w-39 && y>=top+54 && y<=bottom-20 &&
      (x+40<button.left-frame.left || y+20<button.top-frame.top);
    // 同じ縮尺のまま、札とボタンを避けられる浅草の定型配置を先に試す。
    const frames=[[0,0],[0,Math.round((h-bottom-top)/2)],[56,0],[56,24]];
    if(w<300 || h<280)frames.push([0,-24],[-32,0],[88,32]);
    const edges=[[0,-60],[56,72],[88,72],[-56,0]];
    for(let z=zoom;z>=map.getMinZoom();z--){
      const base=map.project(center,z);
      const d=map.project(fix,z).subtract(base);
      const dest=target && map.project(target.point,z).subtract(base);
      for(const offset of z<15?[...frames,...edges]:frames){
        const mid=L.point(w/2,h/2).subtract(offset);
        if(!safe(mid.x+d.x,mid.y+d.y))continue;
        if(dest && (mid.x+dest.x<6||mid.x+dest.x>=w-6||
          mid.y+dest.y<top+6||mid.y+dest.y>=bottom-6))continue;
        const next=map.unproject(base.add(offset),z);
        if(z!==map.getZoom()||!map.getCenter().equals(next,1e-7))set(next,z);
        return;
      }
    }
    // 下限でも両方を表示できない遠方は、浅草のまま距離とボタンで案内する。
    if(map.getZoom()!==zoom||!map.getCenter().equals(center,1e-7))set(center,zoom);
  }
  function update(coords,follow){
    fix=L.latLng(coords.latitude,coords.longitude);
    if(!here){
      here=marker(fix,'<span>今ここ</span>','gps',2000);
      here.getElement().setAttribute('role','img');
    }else here.setLatLng(fix);
    const rough=coords.accuracy>1000;
    if(rough){
      accuracy?.remove();
      accuracy=null;
    }else if(!accuracy){
      accuracy=L.circle(fix,{radius:coords.accuracy,color:'#247dc5',weight:2,opacity:.74,
        fillColor:'#5dbafa',fillOpacity:.24,interactive:false}).addTo(map);
    }else accuracy.setLatLng(fix).setRadius(coords.accuracy);
    here.getElement().setAttribute('aria-label',rough?'今ここ。おおよその位置':'今ここ。水色の円は位置の精度');
    tracking=follow;
    resize();
  }
  function clear(){
    here?.remove();accuracy?.remove();
    fix=here=accuracy=null;
    reset();arrange();
  }
  return {drawPlaces,update,clear,resize,load,detach,reset,reveal,
    highlight(order,n){preferred=order;limit=n;arrange();},
    visit(place){tracking=false;set(place.point,Math.max(17,map.getZoom()));arrange();}
  };
}
