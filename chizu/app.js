'use strict';
(() => {
  const get=id=>document.getElementById(id);
  const trip=get('trip'), stage=get('stage'), world=get('world'), rows=get('rows');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const places=asakusa.places;
  const pictured=new Set(['amusement','theater','mainHall','street','stalls','gate']);
  let picture=false, offline=false, atlas, category='すべて', page=0, results=[], current=0;
  let interruption, precision, preferNearby=true;
  const illustrated=()=>picture && !(offline && position);
  let active=null, opener=null, position=null, geo=null, watch=null, generation=0, follow=true;
  const shapes={
    'すべて':'<path d="M3 7l7-3 8 3 7-3v17l-7 3-8-3-7 3zM10 4v17M18 7v17"/>',
    '見る所':'<path d="M2 4q12 3 24 0l-1 3Q14 10 3 7zM4 12h20M8 8 6 25m14-17 2 17M14 9v3M4 25h5m10 0h5"/>',
    '食事':'<path d="M3 14h21q-1 9-10.5 9T3 14zM10 25h7M8 10 24 2M10 11l16-4"/><path d="M5 17h17q-2 5-8.5 5T5 17" fill="currentColor" stroke="none"/>',
    '名物':'<path d="M3 25 21 6"/><circle cx="20.5" cy="7" r="4.5"/><circle cx="14" cy="13.5" r="4.5"/><circle cx="7.5" cy="20" r="4.5"/>',
    '体験・イベント':'<path d="M10 3h8m-8 22h8M9 6h10q4 2 4 8t-4 8H9q-4-2-4-8t4-8zM6 10h16M5 14h18M6 18h16"/>',
    '天気':'<circle cx="11" cy="11" r="5"/><path d="M11 1v2m-10 8h2m0-7 2 2m14-2-2 2m4 18H9a4 4 0 0 1 0-8 6 6 0 0 1 12 0 4 4 0 0 1 0 8Z" fill="white"/>'
  };
  const icon=kind=>'<svg class="icon" viewBox="0 0 28 28" aria-hidden="true">'+shapes[kind]+'</svg>';
  function button(cls){
    const el=document.createElement('button');
    el.type='button';el.className=cls;
    return el;
  }
  function makePin(p,cls){
    const el=button(cls);
    el.dataset.kind=p.kind; el.dataset.place=p.id;
    el.setAttribute('aria-label',p.name+'（'+p.kind+'）');
    el.setAttribute('aria-controls','detail');
    el.innerHTML='<span class="seal">'+icon(p.kind)+'</span><span class="name">'+p.name+'</span>';
    el.onclick=()=>show(p,el);
    return el;
  }
  // 絵地図の人物は測位を表さない。元の二つの原画をタップで切り替える。
  let chosen=0, pose, frame;
  function animate(){
    cancelAnimationFrame(frame);
    pose(.76,false,false);
    if(!illustrated()||document.hidden||quiet.matches)return;
    let last=0;
    function tick(t){
      if(t-last>48){pose(t/1000+.76,false,false);last=t;}
      frame=requestAnimationFrame(tick);
    }
    frame=requestAnimationFrame(tick);
  }
  function choose(i){
    chosen=i;
    const profile=hikers.profiles[i];
    get('who').innerHTML=hikers.draw(profile);
    pose=hikers.rig(get('who').querySelector('svg'),profile);
    get('here').setAttribute('aria-label',profile.name+'の見本の固定位置。旅人を切り替える');
    animate();
  }
  choose(0);
  get('here').onclick=()=>choose(1-chosen);
  quiet.addEventListener('change',animate);
  document.addEventListener('visibilitychange',animate);
  world.innerHTML=town.scenery+'<g id="island"></g>';
  const pins=places.filter(p=>pictured.has(p.id)).map(place=>{
    const pin=makePin(place,'pin');
    get('pins').append(pin);
    return {place,pin};
  });
  let geometry, drawing;
  function layout(){
    const sky=get('sky'), header=sky.parentElement;
    const key=header.clientWidth+' '+header.clientHeight;
    if(sky.getAttribute('viewBox')!=='0 0 '+key){
      sky.setAttribute('viewBox','0 0 '+key);
      sky.innerHTML=town.skyline(header.clientWidth,header.clientHeight);
    }
    if(!picture)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    const top=get('notices').offsetHeight+6;
    const bottom=Math.max(top+128,h-36);
    const next=[w,h,top,bottom].join('/');
    if(next!==geometry){
      geometry=next;
      drawing=town.draw(w,h,top,bottom);
      world.setAttribute('viewBox','0 0 '+w+' '+h);
      get('island').innerHTML=drawing.art;
    }
    if(!illustrated()){
      get('atlas').style.setProperty('--notice-height',top+10+'px');
      return;
    }
    const here=get('here');
    here.style.setProperty('--actor',Math.max(34,Math.min(76,drawing.size*89))+'px');
    const footX=offline ? Math.min(w-70,w*.74) : Math.min(w-70,drawing.foot.x);
    here.style.left=footX+'px';
    const floor=offline && !get('locate').classList.contains('retry') ? h-142 : h-44;
    here.style.top=Math.max(top+here.offsetHeight,Math.min(floor,drawing.foot.y))+'px';
    const bounds=stage.getBoundingClientRect();
    const occupied=[here,get('locate'),get('privacy'),get('credit')].map(el=>el.getBoundingClientRect())
      .filter(r=>r.width&&r.height).map(r=>[r.left-bounds.left,r.top-bounds.top,r.right-bounds.left,r.bottom-bounds.top]);
    const priority=order();
    const sorted=[...pins].sort((a,b)=>priority.indexOf(a.place)-priority.indexOf(b.place));
    let free=budget();
    for(const {place,pin} of sorted){
      pin.hidden=!results.includes(place);
      if(pin.hidden)continue;
      const pt=drawing.pins[place.id];
      const name=pin.querySelector('.name');
      function arrange(){
        const a=pin.offsetWidth/2,b=pin.offsetHeight/2;
        for(const dy of [0,-18,18,-42,42,-65,65,-95,95]){
          for(const dx of [0,-25,25,-54,54]){
            const x=Math.min(w-a-5,Math.max(a+5,pt.x+dx));
            const y=Math.min(h-b-4,Math.max(top+b+5,pt.y+dy));
            if(y-b<top||occupied.some(([l,t,r,d])=>x+a+3>l&&x-a-3<r&&y+b+3>t&&y-b-3<d))continue;
            occupied.push([x-a,y-b,x+a,y+b]);
            pin.style.left=x+'px';pin.style.top=y+'px';
            return true;
          }
        }
        return false;
      }
      pin.disabled=free===0;name.hidden=pin.disabled;
      if(!arrange()){
        name.hidden=true;
        if(!arrange()){pin.hidden=true;continue;}
      }
      if(!pin.disabled)free--;
    }
  }
  function distance(place){
    const m=position.distanceTo(place.point);
    return '約'+(m<1000?Math.round(m)+'m':(m/1000).toFixed(1)+'km')+'（直線）';
  }
  // 小さい画面でも「ちょうちん」「約131m」などの途中では改行しない。
  const breaks={
    gate:'大きな赤い',stalls:'小さな屋根が',gate2:'大きなわらじが',pagoda:'五つの屋根が',
    mainHall:'大きな屋根と',shrine:'石の鳥居の奥に',amusement:'曲がりくねった',
    theater:'看板とちょうちんが',info:'傾いた屋根が',street:'軒の低い建物が',bridge:'赤い欄干が'
  };
  function caption(place){
    return place.word.replace(breaks[place.id],'$&<wbr>');
  }
  function setDistance(el,place){
    el.hidden=!place||!position;
    el.textContent='';
    if(el.hidden)return;
    const value=document.createElement('span');
    value.textContent=distance(place);
    el.append('ここから ',value);
  }
  function updateDistance(){
    setDistance(get('distance'),active);
    rows.querySelectorAll('.meters').forEach((el,i)=>{
      const p=results[i];
      setDistance(el,p);
      el.closest('.row').setAttribute('aria-label',p.name+'。'+p.word+(position?'。'+el.textContent:''));
    });
  }

  // 同時に操作できるのは8か所以内。小さい記号は全地点、白い札は今選べる地点。
  function order(){
    const first=results[current];
    if(!first)return [];
    if(position && follow && preferNearby && !active && asakusa.places.some(p=>position.distanceTo(p.point)<1500)){
      return [...results].sort((a,b)=>position.distanceTo(a.point)-position.distanceTo(b.point));
    }
    // 札を開いたら、周りの行き先も続けて選べる。
    const rest=results.filter(p=>p!==first);
    const at=L.latLng(first.point);
    if(active)rest.sort((a,b)=>at.distanceTo(a.point)-at.distanceTo(b.point));
    return [first,...rest];
  }
  function budget(){
    const used=[...document.querySelectorAll('header button:enabled,#stage a,#stage button:enabled:not([data-place]),#filters button:enabled,#detail a,#close')]
      .filter(e=>e.getClientRects().length).length;
    return Math.max(0,8-used-(active?0:1));
  }
  function highlight(){
    if(illustrated())layout();
    else atlas.highlight(order(),budget());
  }
  const filters=Object.keys(shapes).map((kind,i)=>{
    const el=i===5?document.createElement('span'):button('filter');
    el.className='filter';
    el.dataset.kind=kind;
    const label=i===5?'天気<wbr><b>（準備中）</b>':i===4?'体験・<wbr><b>イベント</b>':kind;
    el.innerHTML=icon(kind)+'<span>'+label+'</span>';
    if(i!==5){
      el.setAttribute('aria-label',kind);
      el.onclick=()=>filter(kind,true);
    }
    get('tabs').append(el);
    return el;
  });
  function pages(n){
    page=n;
    filters.forEach((el,i)=>{el.hidden=Math.floor(i/3)!==page;});
    get('filters').dataset.page=page;
    get('turn').setAttribute('aria-label',page?'すべて・見る所・食事へ戻る':'名物・体験・イベント・天気を表示');
    highlight();
  }
  get('turn').onclick=()=>pages(1-page);
  function swipe(el,change){
    let start=null, suppress=false;
    el.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      start=[e.clientX,e.clientY];suppress=false;
    });
    el.addEventListener('pointermove',e=>{
      if(!start||Math.abs(e.clientX-start[0])<12)return;
      if(!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointercancel',()=>{start=null;});
    el.addEventListener('pointerup',e=>{
      if(!start)return;
      const dx=e.clientX-start[0],dy=e.clientY-start[1];
      start=null;
      if(Math.abs(dx)>28 && Math.abs(dx)>Math.abs(dy)){
        suppress=true;change(dx<0?1:-1);
      }
    });
    el.addEventListener('click',e=>{
      if(suppress&&e.detail){e.preventDefault();e.stopPropagation();}
      suppress=false;
    },true);
  }
  swipe(get('tabs'),d=>pages(d>0?1:0));
  const selectCard=i=>{
    current=(i+results.length)%results.length;
    get('index').textContent=(current+1)+' / '+results.length;
    get('hint').hidden=results.length===1;
    Array.from(rows.children).forEach((el,j)=>{el.hidden=j!==current;});
    highlight();
  };
  function step(d){
    const focused=rows.contains(document.activeElement);
    preferNearby=false;
    selectCard(current+d);
    if(!illustrated()){
      if(position && follow)atlas.resize();
      else atlas.reveal([results[current]]);
    }
    if(focused)rows.children[current].focus({preventScroll:true});
    get('count').textContent=results[current].name+'、'+get('index').textContent;
  }
  swipe(rows,step);
  rows.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();step(e.key==='ArrowRight'?1:-1);
    }
  };
  let wheelTime=0;
  rows.addEventListener('wheel',e=>{
    if(Math.abs(e.deltaX)<8||e.ctrlKey)return;
    e.preventDefault();
    if(Date.now()-wheelTime>240)step(Math.sign(e.deltaX));
    wheelTime=Date.now();
  },{passive:false});
  function filter(kind,focus=false){
    category=kind;
    preferNearby=true;
    const picked=filters.find(el=>el.dataset.kind===kind);
    for(const el of filters.slice(0,5)){
      el.setAttribute('aria-pressed',el===picked);
      el.disabled=el===picked;
    }
    results=places.filter(p=>(!illustrated()||pictured.has(p.id))&&(kind==='すべて'||kind===p.kind));
    active=opener=null;
    get('chooser').hidden=false;get('detail').hidden=true;
    rows.replaceChildren(...results.map((p,i)=>{
      const row=button('row');
      row.dataset.place=p.id;row.dataset.kind=p.kind;row.hidden=i>0;
      row.setAttribute('aria-controls','detail');
      row.innerHTML='<svg class="thumb" aria-hidden="true" viewBox="78 0 194 122" preserveAspectRatio="xMidYMid slice">'+town.postcard(p.id)+'</svg>'+
        '<span class="copy"><strong>'+p.name+'</strong><span class="word">'+caption(p)+'</span><span class="meters"></span></span>'+
        '<svg class="arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 4l8 8-8 8"/></svg>';
      row.onclick=()=>show(p,row);
      return row;
    }));
    if(!illustrated()){
      if(focus && !follow)atlas.reset();
      atlas.drawPlaces(results);
    }
    current=0;
    pages(filters.indexOf(picked)>2?1:0);
    selectCard(0);updateDistance();
    get('count').textContent=kind+'の行き先、'+results.length+'か所';
    if(focus){
      if(!illustrated()){
        if(position && follow)atlas.resize();
        else atlas.reveal(results);
      }
      rows.firstElementChild.focus({preventScroll:true});
    }
  }
  function show(p,target){
    if(!results.includes(p))return;
    active=p;opener=target;
    get('detail').hidden=false;get('chooser').hidden=true;
    get('destination').textContent=p.name;
    get('word').innerHTML=caption(p);
    get('scene').innerHTML=town.postcard(p.id);
    get('detail').dataset.kind=p.kind;
    get('map').href='https://www.openstreetmap.org/'+p.osm;
    get('map').setAttribute('aria-label',p.name+'を地図で見る（新しいタブ）');
    updateDistance();
    selectCard(results.indexOf(p));
    if(illustrated() && target.classList.contains('row') && !quiet.matches){
      const chosen=pins.find(i=>i.place===p).pin;
      chosen.animate([{scale:'1'},{scale:'1.09'},{scale:'1'}],{duration:360});
    }
    if(!illustrated() && target.classList.contains('row')){
      follow=false;
      if(position)locationStatus();
      atlas.resize();atlas.visit(p);
    }
    get('close').focus({preventScroll:true});
  }
  function close(){
    if(!active)return;
    active=null;
    get('detail').hidden=true; get('chooser').hidden=false;
    highlight();
    const target=opener?.isConnected&&!opener.disabled&&opener.getClientRects().length?opener:
      filters.find(f=>!f.hidden&&f.matches('button:enabled'))||rows.children[current];
    target.focus({preventScroll:true});
    opener=null;
  }
  get('close').onclick=close;
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape')close();
    // 地図にフォーカスしたときだけ Leaflet に矢印キーを渡す。
    if(e.key==='Enter'&&e.target.matches('button:enabled')){
      e.preventDefault();
      if(!e.repeat)e.target.click();
    }
  });
  stage.addEventListener('click',e=>{if(!e.target.closest('button,a'))close();});

  const denied='位置が使えません。浅草の地図を出します。';
  const unknown='今いる所が、まだ分かりません。空の見える所で、もう1度ためしてください。';
  const local=location.protocol==='http:' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const usable=window.isSecureContext && (location.protocol==='https:'||local);
  function status(text='',far=false,retry=false){
    get('message').textContent=text;
    get('notice').hidden=!text;
    get('home').hidden=!far;
    get('locate').classList.toggle('retry',retry);
    const watching=!!geo && (!position||follow);
    get('locate-text').textContent=retry?'もう1度ためす':watching?'表示を止める':'今いる所';
    get('locate').classList.toggle('watching',watching);
    get('privacy').hidden=!!geo;
    highlight();
  }
  function locationStatus(){
    const meters=position.distanceTo(asakusa.center);
    get('rough').hidden=precision<=1000;
    status(meters>5000?'浅草まで 約'+(meters/1000).toFixed(1)+'km':'',meters>5000 && follow);
  }
  function refreshLocation(){
    updateDistance();
    locationStatus();
    if(picture)layout();
    atlas.update({latitude:position.lat,longitude:position.lng,accuracy:precision},follow);
  }
  function stop(reason=''){
    clearTimeout(interruption);
    ++generation;
    if(watch!==null)geo.clearWatch(watch);
    const returnToPicture=picture && position;
    watch=geo=position=precision=null;
    follow=preferNearby=true;
    get('rough').hidden=true;
    atlas.clear();
    if(returnToPicture)change(true,true);
    else updateDistance();
    status(reason,false,!!reason);
  }
  function startLocation(){
    if(position && !follow){
      follow=preferNearby=true;
      refreshLocation();
      return;
    }
    if(geo){stop();return;}
    if(!usable){stop(denied);return;}
    const token=++generation;
    function fail(error){
      if(token!==generation)return;
      // 一度測れた後、端末の切替時に「測位不能」→「更新」が連続することがある。
      // 拒否は即時に消し、一時的な中断だけ次の通知を短く待つ。
      if(error?.code===1||!position){stop(error?.code===1?denied:unknown);return;}
      clearTimeout(interruption);
      interruption=setTimeout(()=>{if(token===generation)stop(unknown);},450);
    }
    function success({coords}){
      if(token!==generation)return;
      clearTimeout(interruption);
      const {latitude,longitude,accuracy}=coords||{};
      if(![latitude,longitude,accuracy].every(Number.isFinite)||
        Math.abs(latitude)>90||Math.abs(longitude)>180||accuracy<0){fail();return;}
      const previous=position;
      position=L.latLng(latitude,longitude);
      precision=accuracy;
      const meters=position.distanceTo(asakusa.center);
      const far=meters>5000;
      if(!previous || (far && previous.distanceTo(asakusa.center)<=5000))follow=preferNearby=true;
      if(picture && !previous)change(true,true);
      else refreshLocation();
    }
    try{
      const device=navigator.geolocation;
      if(!device?.watchPosition||!device.clearWatch){stop(denied);return;}
      geo=device;
      status('今いる所を確かめています…');
      const id=device.watchPosition(success,fail,{enableHighAccuracy:true,maximumAge:0,timeout:12000});
      if(token===generation)watch=id;
      else device.clearWatch(id);
    }catch{fail();}
  }
  get('locate').onclick=startLocation;
  get('home').onclick=()=>{
    follow=false;
    atlas.reset();
    locationStatus();
    get('street-map').focus({preventScroll:true});
  };
  window.addEventListener('pagehide',()=>{if(geo)stop();});

  function change(toPicture,failed=false){
    const wasInside=stage.contains(document.activeElement)||get('detail').contains(document.activeElement);
    const selected=active?.id||results[current]?.id;
    const retryMap=!toPicture && offline;
    if(!failed && !retryMap && (geo || usable))stop();
    if(toPicture)atlas.detach();
    picture=toPicture; offline=failed;
    trip.dataset.view=picture?'picture':'real';
    trip.dataset.offline=String(offline);
    get('picture').disabled=picture;get('real').disabled=!picture;
    get('picture').setAttribute('aria-pressed',picture);
    get('real').setAttribute('aria-pressed',!picture);
    get('credit').hidden=picture;
    get('atlas').hidden=illustrated();
    get('pins').hidden=get('here').hidden=!illustrated();
    get('tools').hidden=picture&&!offline;
    get('here').disabled=offline;
    get('notice').hidden=(picture&&!offline)||!get('message').textContent;
    get('tiles').hidden=!offline;
    get('tiles').textContent=!offline?'':position?'地図が読めず、絵の地図に切り替えました。位置は方眼に出ます。':'地図を読み込めないため、絵の地図に切り替えました。';
    if(picture)layout();
    if(!illustrated())atlas.resize();
    filter(category);
    const i=results.findIndex(p=>p.id===selected);
    if(i>0)selectCard(i);
    if(!illustrated()){
      if(position)refreshLocation();
      else {atlas.reset();atlas.reveal(results);}
      if(!offline)atlas.load();
    }
    animate();
    if(wasInside)get(picture?'real':'picture').focus({preventScroll:true});
  }
  get('real').onclick=()=>{change(false);get('picture').focus({preventScroll:true});};
  get('picture').onclick=()=>{change(true);get('real').focus({preventScroll:true});};
  atlas=createAtlas({makePin,tileFailure(){
    if(picture)return;
    change(true,true);
  }});
  const observer=new ResizeObserver(()=>{layout();if(!illustrated())atlas.resize();});
  [stage,get('notices'),get('tools'),document.querySelector('header')].forEach(el=>observer.observe(el));
  filter(category);
  if(!usable)status(denied,false,true);
  layout();
  atlas.load();
})();
