'use strict';
// 緯度・経度はマーカーの根元に固定する。札と線だけが空きに合わせて動く。
function createAtlas({makePin, tileFailure, leavePosition, selectTown}) {
  const el=id=>document.getElementById(id);
  const zoom=asakusa.zoom;
  const world=[[-85.05112878,-180],[85.05112878,180]];
  const minimum=()=>Math.max(2,Math.ceil(Math.log2(Math.max(
    el('street-map').clientWidth,el('street-map').clientHeight,1)/256)));
  const map=L.map('street-map',{
    attributionControl:false,zoomControl:false,minZoom:minimum(),maxZoom:19,
    zoomAnimation:false,fadeAnimation:false,markerZoomAnimation:false,
    doubleClickZoom:false,trackResize:false
  }).setView(tokyo.selected.center,zoom);
  let checkVisible=()=>{};
  let holdPosition=false, hiddenFixChanged=false;
  let tiles, deadline, items=[], here, accuracy, fix, preferred=[], limit=1, tracking=false;
  let listView=false, filterChosen=false, meters=0, approximate=false, stale=false;
  let pendingFrame=false, announceUntil=0, announceTimer, clusterMarks=[];
  let framing=false, manualZoom=null, staleLabel='', destinationFrame=null, destinationTarget=null;
  // 画像の端で現在地が押し出されないよう、画像番号の制限はタイル側に置く。
  const outside=()=>fix && Math.abs(fix.lat)>world[1][0];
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
    checkVisible=()=>{};
    previous.remove();
  }
  function load(){
    detach();
    const layer=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{
      noWrap:true,bounds:world,minZoom:2,maxZoom:19,updateWhenIdle:true,keepBuffer:1
    });
    tiles=layer;
    // 古い読み込みや、すでに取り外したタイルからの通知で画面を戻さない。
    const failed=()=>{
      if(tiles!==layer)return;
      detach();
      tileFailure();
    };
    // 前の町で何枚読めたかに関係なく、今見えている範囲だけで判断する。
    const check=()=>{
      if(tiles!==layer)return;
      const box=el('street-map').getBoundingClientRect();
      const visible=[...layer.getContainer().querySelectorAll('.leaflet-tile')].filter(img=>{
        const r=img.getBoundingClientRect();
        return r.right>box.left && r.left<box.right && r.top<box.bottom && r.bottom>box.top;
      });
      if(visible.length && !visible.some(img=>img.classList.contains('leaflet-tile-loaded')))failed();
    };
    checkVisible=()=>{if(!layer.isLoading())check();};
    layer.on('loading',()=>{
      clearTimeout(deadline);
      deadline=setTimeout(check,12000);
    });
    layer.on('load',()=>{
      clearTimeout(deadline);
      requestAnimationFrame(()=>{if(!layer.isLoading())check();});
    });
    layer.addTo(map);
  }
  function drawPlaces(places,selected){
    // 起動直後の「すべて」と、札を押して戻った「すべて」は区別する。
    filterChosen ||= selected || places.length<tokyo.selected.places.length;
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
  // 端末の精度（半径m）を、その緯度と縮尺での画面上の半径に換算する。
  function radiusAt(z){
    const lat=Math.min(Math.abs(fix.lat),world[1][0])*Math.PI/180;
    return meters*map.options.crs.scale(z)/(2*Math.PI*6371000*Math.cos(lat));
  }
  function describe(clipped){
    const rough=el('rough');
    let text='';
    if(meters>1000){
      const km=Number((meters/1000).toFixed(1));
      text='大まかな位置です（約'+km+'km）';
    }else if(clipped)text='大まかな位置です。';
    if(approximate)text='大まかな位置で表示中'+
      (meters>1000?'（約'+Number((meters/1000).toFixed(1))+'km）':'。');
    if(outside() && tracking)text='地図の範囲外です。方眼に表示します。';
    if(rough.textContent!==text){
      rough.textContent=text;
      el('smallWarning').textContent=text;
    }
    rough.hidden=!text;
  }
  function showAccuracy(x,y,w,h){
    const radius=radiusAt(map.getZoom());
    const inView=x>=0 && x<w && y>=0 && y<h;
    const clipped=inView && radius+1>Math.min(x,y,w-x,h-y);
    if(inView && !clipped){
      accuracy.setRadius(radius);
      if(!map.hasLayer(accuracy))accuracy.addTo(map);
    }else if(map.hasLayer(accuracy))accuracy.remove();
    describe(clipped);
    const label=stale?staleLabel:Date.now()<announceUntil?'あなたは今ここ':'今ここ';
    const node=here.getElement();
    node.firstChild.textContent=label;
    node.classList.toggle('stale',stale);
    node.setAttribute('aria-label',label+(clipped || approximate || meters>1000?'。おおよその位置':'。水色の円は位置の精度'));
  }
  let townMarks=[];
  const choice=document.createElement('div');choice.id='townMapChoice';choice.hidden=true;el('stage').append(choice);
  function closeChoice(){
    if(choice.hidden)return;
    choice.hidden=true;arrange();choice.dispatchEvent(new Event('townchoiceclose'));
  }
  map.on('zoomstart',closeChoice);
  map.on('click',e=>{if(!e.originalEvent.target.closest('button,a,#townMapChoice'))closeChoice();});
  function wideTowns(blocked,w,h){
    townMarks.forEach(m=>m.remove());townMarks=[];
    const wide=map.getZoom()<=13;
    if(!wide){closeChoice();return false;}
    const points=tokyo.towns.map(t=>({town:t,p:pointAt(t.center)})).filter(a=>a.p.x>=0&&a.p.x<w&&a.p.y>=0&&a.p.y<h);
    // 近い円を連結成分にまとめる。各町はちょうど1つの集まりに属する。
    const groups=[];
    for(const a of points){
      const hit=groups.filter(g=>g.some(b=>a.p.distanceTo(b.p)<50));
      const members=[a,...hit.flat()];
      for(const g of hit)groups.splice(groups.indexOf(g),1);
      groups.push(members);
    }
    let circles=groups.map(g=>({g,x:g.reduce((s,a)=>s+a.p.x,0)/g.length,y:g.reduce((s,a)=>s+a.p.y,0)/g.length}));
    // 置けない丸は近い集まりと統合し、全町の平均を計算し直す。
    let occupied,placed;
    for(let attempt=0;attempt<points.length+1;attempt++){
      occupied=[...blocked];placed=[];
      let failed=-1;
      for(let k=0;k<circles.length;k++){
        const a=circles[k];a.ax=a.x;a.ay=a.y;
        const candidates=[[a.x,a.y]];
        for(let radius=6;radius<=54;radius+=6)for(let i=0;i<32;i++)candidates.push([a.x+radius*Math.cos(i*Math.PI/16),a.y+radius*Math.sin(i*Math.PI/16)]);
        const pos=candidates.find(([x,y])=>x>=25&&x<=w-25&&y>=25&&y<=h-25&&!occupied.some(b=>x+24>b.x&&x-24<b.r&&y+24>b.y&&y-24<b.b));
        if(!pos){failed=k;break;}
        const [x,y]=pos;placed.push({...a,x,y});occupied.push({x:x-24,y:y-24,r:x+24,b:y+24});
      }
      if(failed<0 || circles.length===1)break;
      const a=circles[failed];
      const near=circles.filter(b=>b!==a).sort((b,c)=>Math.hypot(b.x-a.x,b.y-a.y)-Math.hypot(c.x-a.x,c.y-a.y))[0];
      const g=[...a.g,...near.g];
      circles=circles.filter(b=>b!==a&&b!==near);
      circles.push({g,x:g.reduce((s,a)=>s+a.p.x,0)/g.length,y:g.reduce((s,a)=>s+a.p.y,0)/g.length});
    }
    // 広域の1集団だけが操作部に重なる時も、空いている地図内へ丸を置く。
    if(!placed.length && circles.length){
      const a=circles[0],candidates=[];
      for(let y=25;y<=h-25;y+=4)for(let x=25;x<=w-25;x+=4)
        if(!blocked.some(b=>x+24>b.x&&x-24<b.r&&y+24>b.y&&y-24<b.b))candidates.push([x,y]);
      candidates.sort((b,c)=>Math.hypot(b[0]-a.x,b[1]-a.y)-Math.hypot(c[0]-a.x,c[1]-a.y));
      if(candidates.length){const [x,y]=candidates[0];placed.push({...a,ax:a.x,ay:a.y,x,y});occupied.push({x:x-24,y:y-24,r:x+24,b:y+24});}
    }
    const labels=[...occupied];
    for(const {g,x,y,ax,ay} of placed){
      const root=document.createElement('div');
      const btn=document.createElement('button');btn.type='button';btn.className='townDot';
      btn.style.left=(x-ax-22)+'px';btn.style.top=(y-ay-22)+'px';
      btn.dataset.towns=g.map(a=>a.town.name).join('|');
      btn.textContent=g.length===1?g[0].town.places.length:g.length+'町';
      btn.setAttribute('aria-label',g.map(a=>a.town.name+' '+a.town.places.length+'か所').join('、'));
      if(g.length===1){const label=document.createElement('span');label.className='townName';label.textContent=g[0].town.name;btn.append(label);}
      btn.onclick=()=>{
        if(g.length>12){
          const counts=new Map();for(const {town} of g)counts.set(town.region,(counts.get(town.region)||0)+1);
          const region=[...counts].sort((a,b)=>b[1]-a[1])[0][0];
          closeChoice();openTownPicker(region);return;
        }
        choice.replaceChildren();choice.hidden=false;
        for(const {town:t} of g){
          const b=document.createElement('button');b.type='button';b.textContent=townTitle(t)+' '+t.places.length+'か所へ';
          b.onclick=()=>{choice.hidden=true;selectTown(t);};choice.append(b);
        }
        const close=document.createElement('button');close.textContent='閉じる';close.onclick=closeChoice;choice.append(close);
      };
      root.append(btn);
      const mark=marker(map.containerPointToLatLng([ax,ay]),root,'townMarker',500);townMarks.push(mark);
      const label=btn.querySelector('.townName');
      if(label){
        const bounds=el('street-map').getBoundingClientRect(),r=label.getBoundingClientRect();
        const box={x:r.left-bounds.left,y:r.top-bounds.top,r:r.right-bounds.left,b:r.bottom-bounds.top};
        if(box.x<2||box.r>w-2||box.b>h-2||labels.some(a=>box.r>a.x&&box.x<a.r&&box.b>a.y&&box.y<a.b))label.hidden=true;
        else labels.push(box);
      }
    }
    blocked.push(...labels.slice(blocked.length));
    return true;
  }
  function arrange(){
    if(el('atlas').hidden || el('trip').hidden)return;
    el('atlas').classList.toggle('polar',!!(tracking && outside()));
    const {x:w,y:h}=map.getSize();
    if(!w||!h)return;
    if(accuracy){
      const {x,y}=pointAt(fix);
      showAccuracy(x,y,w,h);
    }
    const bounds=el('street-map').getBoundingClientRect();
    const blocked=[];
    const reserve=(x,y,width,height)=>blocked.push({x,y,r:x+width,b:y+height});
    const fits=(x,y,width,height)=>x>=3 && y>=4 && x+width<=w-3 && y+height<=h-3 &&
      blocked.every(a=>x+width<=a.x||x>=a.r||y+height<=a.y||y>=a.b);
    for(const id of ['switcher','credit','privacy','locate','self-center','gpsHelpOpen','guide','townMapChoice']){
      const r=el(id).getBoundingClientRect();
      if(r.width && r.height)reserve(r.left-bounds.left-2,r.top-bounds.top-2,r.width+4,r.height+4);
    }
    const selected=items.find(item=>item.place===preferred[0]);
    if(selected && fix){
      const p=pointAt(selected.place.point);
      reserve(p.x-18,p.y-18,36,36);
    }
    if(fix && here){
      const {x,y}=pointAt(fix);
      const root=here.getElement();
      root.hidden=x<0||x>=w||y<0||y>=h;
      if(!root.hidden){
        // 行き先へ移動した後、現在地が下端に残ってもラベルを地図の中に収める。
        const labelWidth=root.firstChild.offsetWidth;
        const mid=Math.max(4,Math.min(w-labelWidth-4,x-labelWidth/2));
        const choices=[[mid,y-48],[mid,y-44],[mid,y-72],[mid,y-98],
          [x-labelWidth-18,y-33],[x+18,y-33],[x-labelWidth-18,y-20],[x+18,y-20],[mid,y+17],[4,y+17],[w-labelWidth-4,y+17],[mid,y+41],[6,y-33]];

        // 自分の丸も避けて、地図内の空きへ札を置く。地図や丸は動かさない。
        reserve(x-18,y-18,36,36);
        for(let t=4;t<=h-32;t+=3)for(let l=4;l<=w-labelWidth-4;l+=4)choices.push([l,t]);
        const [left,top]=choices.find(([l,t])=>fits(l,t,labelWidth,30))||
          [mid,Math.min(h-35,Math.max(4,y-48))];
        root.style.setProperty('--left',left-x+'px');
        root.style.setProperty('--top',top-y+'px');
        reserve(left,top,labelWidth,30);
        reserve(x-18,y-18,36,36);
      }
    }
    wideTowns(blocked,w,h);
    const order=item=>{
      const n=preferred.indexOf(item.place);
      return n<0?100:n;
    };
    clusterMarks.forEach(m=>m.remove());clusterMarks=[];
    const groups=[];
    for(const item of items){
      if(item===selected)continue;
      const p=pointAt(item.place.point);
      if(p.x<0||p.x>w||p.y<0||p.y>h)continue;
      const hit=groups.filter(g=>g.some(i=>p.distanceTo(pointAt(i.place.point))<44));
      for(const g of hit)groups.splice(groups.indexOf(g),1);
      groups.push([item,...hit.flat()]);
    }
    const clustered=new Set();
    for(const group of groups.filter(g=>g.length>1 && map.getZoom()<19)){
      const pt=L.point(group.reduce((n,i)=>n+pointAt(i.place.point).x,0)/group.length,group.reduce((n,i)=>n+pointAt(i.place.point).y,0)/group.length);
      const button=document.createElement('button');button.type='button';button.className='placeCluster';button.textContent=group.length;button.setAttribute('aria-label',group.length+'か所。地図を広げる');
      button.onclick=()=>{browse();manualZoom=Math.min(19,map.getZoom()+2);set(map.containerPointToLatLng(pt),manualZoom);arrange();};
      // Move the group away from the user's marker, labels, and all controls.
      const candidates=[[pt.x-22,pt.y-22]];
      for(let radius=8;radius<=Math.max(w,h);radius+=8)for(let k=0;k<16;k++)candidates.push([pt.x-22+radius*Math.cos(k*Math.PI/8),pt.y-22+radius*Math.sin(k*Math.PI/8)]);
      const free=candidates.find(([x,y])=>fits(x,y,44,44));
      if(!free)continue;
      const [left,top]=free;
      clusterMarks.push(marker(map.containerPointToLatLng([left+22,top+22]),button,'placeClusterRoot',600));
      reserve(left-2,top-2,48,48);
      group.forEach(i=>clustered.add(i));
    }
    // 自分の印と選択中の行き先は集約しない。

    for(const item of [...items].sort((a,b)=>order(a)-order(b))){
      const {node,place,pin}=item;
      const {x,y}=pointAt(place.point);
      node.classList.toggle('selected',place===preferred[0]);
      node.classList.toggle('with-gps',!!fix && pointAt(fix).distanceTo(L.point(x,y))<24);
      node.hidden=clustered.has(item)||x<0||x>=w||y<0||y>=h;
      if(node.hidden)continue;
      const name=pin.querySelector('.name');
      const button=place===preferred[0];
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
      // 一覧に戻った時、近くに空きがなければ案内や他の印の縁まで探す。
      if(!box && (listView || filterChosen || map.getZoom()===19)){
        const width=pin.offsetWidth,height=pin.offsetHeight;
        const xs=[4,x-width/2,w-width-4,...blocked.flatMap(a=>[a.x-width,a.r])];
        const ys=[4,y-height/2,h-height-4,...blocked.flatMap(a=>[a.y-height,a.b])];
        for(const l of xs)for(const t of ys){
          if(!fits(l,t,width,height))continue;
          const cx=l+width/2-x,cy=t+height/2-y;
          if(!box||Math.hypot(cx,cy)<Math.hypot(box.cx,box.cy))box={left:l-x,top:t-y,width,height,cx,cy};
        }
      }
      if(!box){pin.hidden=true;node.style.setProperty('--length','0px');continue;}
      const {left,top,width,height,cx,cy}=box;
      pin.style.left=left+'px';pin.style.top=top+'px';
      node.style.setProperty('--length',Math.hypot(cx,cy)+'px');
      node.style.setProperty('--angle',Math.atan2(cy,cx)+'rad');
      reserve(x+left-2,y+top-2,width+4,height+4);
    }
  }
  function resize(reframe=true){
    if(el('atlas').hidden || el('trip').hidden)return;
    const before=map.getSize();
    map.invalidateSize({animate:false,pan:true});
    map.setMinZoom(minimum());
    const resized=!before.equals(map.getSize());
    const reframeDestination=resized || pendingFrame;
    pendingFrame=false;
    // ふちの表示に伴う知らせの高さの変化だけで、手動の拡大縮小を戻さない。
    if(tracking && (reframe || resized))overview();
    else if(destinationTarget && reframeDestination)frameDestination(destinationTarget);
    else if(destinationFrame && reframeDestination)fit(destinationFrame);
    else if(listView && reframeDestination)fit(items.map(i=>i.place));
    arrange();
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden||!hiddenFixChanged)return;
    resize();
  });
  map.on('moveend',arrange);
  function browse(){
    if(!tracking)return;
    tracking=false;
    manualZoom=null;
    leavePosition();
  }
  map.on('dragstart',browse);
  map.on('zoomstart',()=>{if(!framing)browse();});
  map.on('keydown',e=>{
    if(e.originalEvent.key.startsWith('Arrow'))browse();
  });
  map.on('zoomend',()=>{
    // 指やキーで選んだ縮尺は保ち、拡大のたびに印が外へずれるのを防ぐ。
    if(!tracking || framing)return;
    manualZoom=map.getZoom();
    overview();
  });
  const observer=new ResizeObserver(()=>resize(false));
  ['street-map','mapHead','tools'].forEach(id=>observer.observe(el(id)));
  const controlsObserver=new ResizeObserver(()=>{
    if(!tracking)pendingFrame=true;
    resize(false);
  });
  ['locate','self-center','gpsHelpOpen','notice'].forEach(id=>controlsObserver.observe(el(id)));
  function set(point,z){
    framing=true;
    try{map.setView(point,z,{animate:false});}
    finally{framing=false;}
  }
  function reset(){tracking=false;listView=true;destinationFrame=destinationTarget=null;set(tokyo.selected.center,zoom);pendingFrame=true;}
  // 絞り込みや札をめくる操作で、狭い画面の外にある対象も見える縮尺にする。
  function reveal(places){
    listView=true;
    destinationTarget=null;
    destinationFrame=places;
    resize();
    fit(places);
  }
  function visibleRect(){
    const frame=el('street-map').getBoundingClientRect();
    const obstacles=[];
    for(const id of ['switcher','credit','locate','self-center','gpsHelpOpen','guide','notice','townMapChoice']){
      const node=el(id),r=node.getBoundingClientRect();
      if(!r.width || !r.height || node.hidden)continue;
      obstacles.push({l:Math.max(0,r.left-frame.left),r:Math.min(frame.width,r.right-frame.left),t:Math.max(0,r.top-frame.top),b:Math.min(frame.height,r.bottom-frame.top)});
    }
    const xs=[0,frame.width,...obstacles.flatMap(b=>[b.l,b.r])],ys=[0,frame.height,...obstacles.flatMap(b=>[b.t,b.b])];
    let best={l:0,r:frame.width,t:0,b:frame.height},area=0;
    for(const l of xs)for(const r of xs)for(const t of ys)for(const b of ys){
      if(r-l<48 || b-t<48 || obstacles.some(o=>r>o.l&&l<o.r&&b>o.t&&t<o.b))continue;
      const size=(r-l)*(b-t);
      if(size>area){area=size;best={l,r,t,b};}
    }
    const radius=Math.max(12,...items.map(i=>Math.min(i.pin.offsetWidth,i.pin.offsetHeight)/2));
    return {left:best.l+radius+4,right:best.r-radius-4,top:best.t+radius+4,bottom:best.b-radius-4};
  }

  function fit(places,maxZoom=16,minZoom=-Infinity){
    if(!places.length)return;
    // 隠れている間の選択は、寸法が有効になった時に一度だけ反映する。
    if(el('atlas').hidden || el('trip').hidden){pendingFrame=true;return;}
    const {x:w,y:h}=map.getSize(),r=visibleRect();
    if(r.right<=r.left || r.bottom<=r.top)return;
    const bounds=L.latLngBounds(places.map(p=>p.point));
    const padding=L.point(r.left+w-r.right,r.top+h-r.bottom);
    if(map.getBoundsZoom(bounds,false,padding)<minZoom)return false;
    framing=true;
    try{map.fitBounds(bounds,{
      paddingTopLeft:[r.left,r.top],paddingBottomRight:[w-r.right,h-r.bottom],maxZoom,animate:false
    });}finally{framing=false;}
    arrange();
    return true;
  }
  // 送り・種類・町・札の開閉で同じ距離と縮尺の規則を使う。
  function frameDestination(place){
    if(!place)return;
    if(el('atlas').hidden || el('trip').hidden){pendingFrame=true;return;}
    const nearby=fix && !outside() && fix.distanceTo(place.point)<=30000;
    if(nearby && fit([place,{point:[fix.lat,fix.lng]}],16,11))return;
    const {x:w,y:h}=map.getSize(),r=visibleRect();
    const townZoom=Math.min(16,map.getBoundsZoom(
      L.latLngBounds(tokyo.selected.places.map(p=>p.point)),false,
      L.point(r.left+w-r.right,r.top+h-r.bottom)));
    fit([place],Math.max(11,townZoom));
  }
  // 目的地の距離や選択状態は、現在地の縮尺と中心に影響させない。
  function overview(){
    if(!fix || el('atlas').hidden || el('trip').hidden || document.hidden)return;
    if(holdPosition && !hiddenFixChanged)return;
    hiddenFixChanged=false;
    const {x:w,y:h}=map.getSize();
    describe(manualZoom!==null && radiusAt(manualZoom)+1>Math.min(w/2,h*.44));
    const frame=el('street-map').getBoundingClientRect();
    // 小画面では中央の真上・真下を実際に覆う案内だけを避ける。
    const top=Math.max(0,el('switcher').getBoundingClientRect().bottom-frame.top);
    const guide=el('guide');
    const bottom=(guide.hidden?el('credit'):guide).getBoundingClientRect().top-frame.top;
    const safeBottom=bottom>0?bottom:h-6;
    const y=Math.round(Math.min(h*.48,safeBottom-18,Math.max(top+50,h*.44)));

    // 小画面では案内の影よりも青い輪を優先し、丸の陰に隠さない。
    const room=Math.max(12,Math.min(w/2,y-top,safeBottom-y)-3);
    let z=manualZoom??zoom;
    while(manualZoom===null && z>map.getMinZoom() && radiusAt(z)>room)z--;
    const point=map.project(fix,z);
    point.y+=Math.round(h/2-y);
    const target=map.unproject(point,z);
    if(map.getZoom()!==z || !map.getCenter().equals(target,1e-8))set(target,z);
  }
  function update(coords,follow){
    if(!tracking || !follow || (meters>100 && coords.accuracy<=100))manualZoom=null;
    const nextFix=L.latLng(coords.latitude,coords.longitude);
    if((el('atlas').hidden || el('trip').hidden || document.hidden) && (!fix || !fix.equals(nextFix,1e-8)))hiddenFixChanged=true;
    fix=nextFix;
    meters=coords.accuracy;
    approximate=coords.approximate;
    stale=coords.stale;
    if(!here){
      here=marker(fix,'<span>あなたは今ここ</span><i class=person aria-hidden=true>●</i><i class=ring></i><i class=ring></i>','gps',2000);
      here.getElement().setAttribute('role','img');
    }else here.setLatLng(fix);
    if(!accuracy){
      accuracy=L.circleMarker(fix,{radius:0,color:'#247dc5',weight:2,opacity:.74,
        fillColor:'#5dbafa',fillOpacity:.24,interactive:false});
    }else accuracy.setLatLng(fix);
    if(follow){listView=false;destinationFrame=destinationTarget=null;}
    tracking=follow;
    resize();
  }
  function clear(leaving=false){
    here?.remove();accuracy?.remove();
    fix=here=accuracy=null;hiddenFixChanged=false;
    tracking=false;
    manualZoom=null;
    if(leaving)return;
    reset();arrange();
  }
  function announce(){
    announceUntil=Date.now()+3000;
    el('stage').classList.add('gps-focus');
    clearTimeout(announceTimer);arrange();
    announceTimer=setTimeout(()=>{el('stage').classList.remove('gps-focus');arrange();},3000);
  }
  return {announce,label(value){stale=!!value;staleLabel=value;arrange();},hold(value){holdPosition=value;},drawPlaces,update,clear,resize,load,detach,reset,reveal,checkVisible:()=>checkVisible(),
    destination(place){
      tracking=listView=false;
      manualZoom=null;
      destinationFrame=null;
      destinationTarget=place;
      resize(false);
      frameDestination(place);
    },
    highlight(order,n){preferred=order;limit=n;arrange();},
    visit(place){tracking=listView=false;set(place.point,Math.max(17,map.getZoom()));arrange();}
  };
}
