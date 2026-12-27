'use strict';
function initMap(){
  const get=id=>document.getElementById(id);
  const trip=get('trip'), stage=get('stage'), world=get('world'), rows=get('rows');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  let places=tokyo.selected.places;
  const pictured=new Set(['amusement','theater','mainHall','street','stalls','gate']);
  let picture=false, offline=false, atlas, category='すべて', page=0, results=[], current=0;
  let precision, measuredAt, refineTimer, initialTimer, waitingTimer, preferNearby=true;
  let pending=false, slow=false, watchEpoch=0;
  let waitingForAccuracy=false, approximate=false, stale=false;
  const illustrated=()=>picture && tokyo.selected.name==='浅草' && !(offline && position);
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
  // 絵の地図には架空の現在地や他の旅人を置かない。
  world.innerHTML='<g id="island"></g>';
  const pins=places.filter(p=>pictured.has(p.id)).map(place=>{
    const pin=makePin(place,'pin');
    get('pins').append(pin);
    return {place,pin};
  });
  let geometry, drawing;
  function layout(){
    if(!illustrated() || !stage.clientWidth)return;
    const w=stage.clientWidth,h=stage.clientHeight;
    const top=get('mapHead').offsetHeight+4;
    const bottom=Math.max(top+128,h-36);
    const next=[w,h,top,bottom].join('/');
    if(next!==geometry){
      geometry=next;
      drawing=town.draw(w,h,top,bottom);
      world.setAttribute('viewBox','0 0 '+w+' '+h);
      get('island').innerHTML=mapArt(drawing.art);
    }
    const bounds=stage.getBoundingClientRect();
    const occupied=[get('switcher'),get('locate'),get('privacy'),get('credit')].map(el=>el.getBoundingClientRect())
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
    return '約'+(m<1000?Math.round(m)+'m':(m/1000).toFixed(1)+'km');
  }
  // 小さい画面でも「ちょうちん」「約131m」などの途中では改行しない。
  const breaks={
    gate:'大きな赤い',stalls:'小さな屋根が',gate2:'大きなわらじが',pagoda:'五つの屋根が',
    mainHall:'大きな屋根と',shrine:'石の鳥居の奥に',amusement:'曲がりくねった',
    theater:'看板とちょうちんが',info:'傾いた屋根が',street:'軒の低い建物が',bridge:'赤い欄干が'
  };
  function caption(place){
    return breaks[place.id]?place.word.replace(breaks[place.id],'$&<wbr>'):place.word;
  }
  function setDistance(el,place){
    el.hidden=!place||!position;
    el.textContent='';
    if(el.hidden)return;
    const value=document.createElement('span');
    value.textContent=distance(place);
    el.append('ここから ',value);
    el.title='直線距離';
  }
  function updateDistance(){
    setDistance(get('distance'),active);
    rows.querySelectorAll('.meters').forEach((el,i)=>{
      const p=results[i];
      setDistance(el,p);
      el.closest('.row').setAttribute('aria-label',p.name+'。'+p.word+(position?'。'+el.textContent:''));
    });
    fitFooter();
  }

  // 外に渡すのは出典にある目的地の座標のみ。現在地と混ぜない。
  function destinationLink(link,p){
    link.href='https://www.google.com/maps/search/?api=1&query='+p.point.join(',');
    link.setAttribute('aria-label',p.name+'をGoogle マップで開く（新しいタブ）');
  }
  function order(){
    const first=results[current];
    if(!first)return [];
    if(position && follow && preferNearby && !active && places.some(p=>position.distanceTo(p.point)<1500)){
      return [...results].sort((a,b)=>position.distanceTo(a.point)-position.distanceTo(b.point));
    }
    // 札を開いたら、周りの行き先も続けて選べる。
    const rest=results.filter(p=>p!==first);
    const at=L.latLng(first.point);
    if(active)rest.sort((a,b)=>at.distanceTo(a.point)-at.distanceTo(b.point));
    return [first,...rest];
  }
  function budget(){
    // 共通の帯のボタン数で選べる札を消さない。
    return active?3:1;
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
      el.onclick=()=>{if(el.getAttribute('aria-disabled')==='true'){toast('この町には、まだありません');return;}filter(kind,true);};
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
    destinationLink(get('cardMap'),results[current]);
    get('index').textContent=(current+1)+' / '+results.length;
    get('hint').hidden=results.length===1;
    Array.from(rows.children).forEach((el,j)=>{el.hidden=j!==current;});
    fitFooter();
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
      const empty=el.dataset.kind!=='すべて'&&!places.some(p=>p.kind===el.dataset.kind);
      el.setAttribute('aria-disabled',String(empty));el.classList.toggle('empty',empty);
      el.title=empty?'この町には、まだありません':'';
    }
    results=places.filter(p=>(!illustrated()||pictured.has(p.id))&&(kind==='すべて'||kind===p.kind));
    if(position)results.sort((a,b)=>position.distanceTo(a.point)-position.distanceTo(b.point));
    active=opener=null;
    get('chooser').hidden=false;get('detail').hidden=true;
    rows.replaceChildren(...results.map((p,i)=>{
      const row=button('row');
      row.dataset.place=p.id;row.dataset.kind=p.kind;row.hidden=i>0;
      row.setAttribute('aria-controls','detail');
      row.innerHTML='<svg class="thumb" aria-hidden="true" viewBox="78 0 194 122" preserveAspectRatio="xMidYMid slice">'+mapArt(placePostcard(p))+'</svg>'+
        '<span class="copy"><strong>'+placeName(p)+'</strong><span class="word">'+caption(p)+'</span><span class="meters"></span></span>'+
        '<svg class="arrow" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 4l8 8-8 8"/></svg>';
      row.onclick=()=>show(p,row);
      return row;
    }));
    if(!illustrated()){
      // 離れた町で札を見ても、現在地から離れない。
      if(focus && !follow)atlas.reset();
      atlas.drawPlaces(results,focus);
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
    get('destination').innerHTML=placeName(p);
    get('word').innerHTML=caption(p);
    get('scene').innerHTML=mapArt(placePostcard(p));
    get('detail').dataset.kind=p.kind;
    destinationLink(get('map'),p);
    updateDistance();
    selectCard(results.indexOf(p));
    if(illustrated() && target.classList.contains('row') && !quiet.matches){
      const chosen=pins.find(i=>i.place===p).pin;
      chosen.animate([{scale:'1'},{scale:'1.09'},{scale:'1'}],{duration:360});
    }
    if(!illustrated() && target.classList.contains('row') && !(position && follow)){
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
    if(trip.hidden)return;
    if(e.key==='Escape')close();
    // 地図にフォーカスしたときだけ Leaflet に矢印キーを渡す。
    if(e.key==='Enter'&&e.target.matches('button:enabled')){
      e.preventDefault();
      if(!e.repeat)e.target.click();
    }
  });
  stage.addEventListener('click',e=>{if(!e.target.closest('button,a'))close();});

  const denied='位置が使えません。町を選べます。';
  const unknown='まだ分かりません。もう1度ためせます。';
  const local=location.protocol==='http:' && ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
  const usable=window.isSecureContext && (location.protocol==='https:'||location.protocol==='file:'||local);
  function status(text='',far=false,retry=false){
    get('geo-message').textContent=text;
    get('notice').hidden=!text;
    get('gps-wait').hidden=!pending;
    get('guide').hidden=get('home').hidden=true;
    get('fix-info').hidden=!position||illustrated();
    const back=position && !follow;
    get('locate').classList.toggle('returning',!!back);
    get('locate').classList.toggle('retry',retry);
    const watching=!!geo && !!position && follow;
    get('locate-text').textContent=retry?'もう1度ためす':pending?'今いる所':watching?'表示を止める':'今いる所';
    if(back)get('locate-text').innerHTML='<span>今いる所へ</span><span>もどる</span>';
    get('locate').classList.toggle('watching',watching);
    get('privacy').hidden=true;
    highlight();
  }
  const townLocked=()=>['compose','readNote','townPicker'].some(id=>get(id).open) || !get('townMapChoice').hidden;
  function reconcileTown(force=false){
    if(!position || !follow || townLocked())return;
    const ranked=nearbyTown(position),near=ranked[0];
    if(near.meters>30000 || near.town===tokyo.selected)return;
    const current=ranked.find(n=>n.town===tokyo.selected);
    if(force || current.meters-near.meters>150)chooseTown(near.town,true);
  }
  for(const id of ['compose','readNote','townPicker'])get(id).addEventListener('close',()=>{
    if(townLocked() || !position || !follow)return;
    reconcileTown(true);refreshLocation();
  });
  function locationStatus(){
    const near=nearbyTown(position)[0];
    const located=near.meters<1200;
    const displayed=follow && near.meters<=30000?tokyo.selected:near.town;
    const taken=new Date(measuredAt);
    const clock=taken.getHours()+'時'+String(taken.getMinutes()).padStart(2,'0')+'分';
    const accuracy=Math.round(precision)<1000?Math.round(precision)+'m':Number((precision/1000).toFixed(precision<10000?1:0))+'km';
    get('measured').textContent='正確さ 約'+accuracy+' ・ '+clock;
    get('townLabel').classList.toggle('outside',follow&&!located);
    const far=near.meters>30000;
    const km=(near.meters/1000).toFixed(1);
    if(follow && located)townLabelText(displayed,'今いる町：',Math.round(precision)>=1000?'（大まか）':'');
    else if(follow && !far)townLabelText(displayed,'近い町：','約'+km+'km');
    else if(follow)townLabelText(near.town,'東京23区の外です。近い町：','約'+km+'km');
    else townLabelText(tokyo.selected);
    get('viewingTown').textContent='見ている町：'+townTitle(tokyo.selected);
    get('away').textContent='近い町：'+townTitle(near.town)+' 約'+km+'km';
    status(stale?(offline?'位置が取れません（方眼表示）。':'位置が取れません。'):'');
    if(stale){
      // 帯の2行目と印に測定時刻を残す。時刻の途中は折らない。
      const time=document.createElement('span');time.className='locationTime';time.textContent=clock+'の位置';
      get('measured').replaceChildren('正確さ 約'+accuracy+' ・ ',time);
    }
    atlas.label(stale?clock+'の位置':'');
  }
  function chooseTown(t,fromGPS=false){
    if(!fromGPS)follow=false;
    places=t.places;setViewedTown(t);
    get('picture').textContent=t.name==='浅草'?'絵の地図':'方眼の地図';
    if(!places.some(p=>p.kind===category))category='すべて';
    if(picture)change(false);
    else filter(category);
    if(!fromGPS){atlas.reset();atlas.reveal(results);}
    if(position)locationStatus();
  }
  function refreshLocation(){
    if(offline && position)get('tiles').textContent=Math.round(precision)>=1000?'方眼・大まかな位置で表示中':'方眼で表示中';
    updateDistance();
    locationStatus();
    if(trip.hidden)return;
    if(picture)layout();
    atlas.update({latitude:position.lat,longitude:position.lng,accuracy:precision,approximate,stale},follow);
  }
  function stop(reason='',leaving=false){
    clearTimeout(initialTimer);
    clearTimeout(waitingTimer);
    clearTimeout(refineTimer);
    pending=slow=false;
    ++watchEpoch;
    atlas.hold(false);
    waitingForAccuracy=approximate=stale=false;
    measuredAt=null;
    get('measured').textContent=get('away').textContent='';
    ++generation;
    if(watch!==null)geo.clearWatch(watch);
    const returnToPicture=picture && position;
    watch=geo=position=precision=null;
    follow=preferNearby=true;
    get('rough').hidden=true;
    get('townLabel').classList.remove('outside');
    townLabelText(tokyo.selected);
    atlas.clear(leaving);
    // 閉じる途中に浅草へ移動すると、不要な地図画像の要求が発生する。
    if(leaving){
      updateDistance();
      status();
      return;
    }
    if(returnToPicture)change(true,offline);
    else updateDistance();
    status(reason,false,!!reason);
    if(!illustrated())atlas.reveal(results);
  }
  function arrive(){
    // 遠くの町まで途中のタイルを読み続けず、到着先だけを短く表示する。
    if(!quiet.matches&&!trip.hidden) get('atlas').animate([{opacity:.5},{opacity:1}],{duration:210,easing:'ease-out'});
  }
  function startLocation(){
    if(position && !follow){
      follow=preferNearby=true;
      const near=nearbyTown(position)[0];
      if(near.meters<=30000)chooseTown(near.town,true);
      atlas.hold(false);
      filter(category);refreshLocation();
      atlas.hold(stale);
      arrive();
      return;
    }
    if(pending)return;
    if(geo){
      if(get('locate-text').textContent==='表示を止める')stop();
      return;
    }
    if(!usable){stop(denied);return;}
    follow=preferNearby=true;
    const token=++generation;
    function fail(error){
      if(token!==generation)return;
      if(error?.code===1){stop(denied);return;}
      // 初回は端末の一時エラーで終了せず、25秒＋15秒の期限まで待つ。
      if(!position)return;
      stale=true;
      atlas.hold(true);
      locationStatus();
    }
    function success({coords,timestamp}){
      if(token!==generation)return;

      const {latitude,longitude,accuracy}=coords||{};
      if(![latitude,longitude,accuracy].every(Number.isFinite)||
        Math.abs(latitude)>90||Math.abs(longitude)>180||accuracy<0){fail();return;}
      const time=Number.isFinite(timestamp)?timestamp:Date.now();
      if(position && time<measuredAt)return;
      clearTimeout(initialTimer);
      clearTimeout(waitingTimer);
      pending=false;
      stale=false;
      atlas.hold(false);
      const previous=position;
      position=L.latLng(latitude,longitude);
      precision=accuracy;
      measuredAt=time;
      // 手動で町を選んだ場合、初回の位置通知でも選択を保持する。

      // 同じ高精度の見張りを維持し、粗い通知が重なっても20秒を延ばさない。
      if(accuracy<=100){
        clearTimeout(refineTimer);
        waitingForAccuracy=approximate=false;
      }else if(!waitingForAccuracy && !approximate){
        waitingForAccuracy=true;
        refineTimer=setTimeout(()=>{
          if(token!==generation)return;
          waitingForAccuracy=false;
          approximate=true;
          refreshLocation();
        },20000);
      }
      reconcileTown(!previous);
      filter(category);
      if(offline && !previous)change(true,true);
      else refreshLocation();
      if(!previous)arrive();
    }
    try{
      const device=navigator.geolocation;
      if(!device?.watchPosition||!device.clearWatch){stop(denied);return;}
      geo=device;
      pending=true;slow=false;
      status('今いる所を確かめています…');
      waitingTimer=setTimeout(()=>{
        if(token===generation && pending){slow=true;status('もう少し、このままお待ちください。');}
      },10000);
      function begin(highAccuracy){
        const epoch=++watchEpoch;
        if(watch!==null){device.clearWatch(watch);watch=null;}
        // アプリ側の期限も置き、通知が来ない端末でも次へ進める。
        initialTimer=setTimeout(()=>{
          if(token!==generation || !pending || epoch!==watchEpoch)return;
          if(highAccuracy)begin(false);
          else stop(unknown);
        },highAccuracy?25000:15000);
        const id=device.watchPosition(
          value=>{if(epoch===watchEpoch)success(value);},
          error=>{if(epoch===watchEpoch)fail(error);},
          {enableHighAccuracy:highAccuracy,maximumAge:0,timeout:highAccuracy?25000:15000});
        if(token===generation && epoch===watchEpoch)watch=id;
        else device.clearWatch(id);
      }
      begin(true);
      // 許可が後から取り消された場合も、古い印を残さない。
      navigator.permissions?.query({name:'geolocation'}).then(permission=>{
        const changed=()=>{if(token===generation && permission.state==='denied')fail({code:1});};
        permission.addEventListener('change',changed);
        changed();
      }).catch(()=>{});
    }catch{stop(unknown);}
  }

  get('locate').onclick=startLocation;
  get('home').onclick=openTownPicker;
  let restoreMap=false;
  window.addEventListener('pagehide',()=>{
    if(!geo)return;
    restoreMap=true;
    stop('',true);
  });
  window.addEventListener('pageshow',()=>{
    if(!restoreMap)return;
    restoreMap=false;
    if(picture)change(true,offline);
    else {atlas.reset();atlas.reveal(results);}
  });

  function change(toPicture,failed=false){
    const wasInside=stage.contains(document.activeElement)||get('detail').contains(document.activeElement);
    const selected=active?.id||results[current]?.id;
    if(toPicture)atlas.detach();
    picture=toPicture; offline=failed;
    trip.dataset.view=picture?'picture':'real';
    trip.dataset.offline=String(offline);
    get('picture').disabled=picture;get('real').disabled=!picture;
    get('picture').setAttribute('aria-pressed',picture);
    get('real').setAttribute('aria-pressed',!picture);
    get('credit').hidden=picture;
    get('atlas').hidden=illustrated();
    get('pins').hidden=!illustrated();
    get('picture').textContent=tokyo.selected.name==='浅草'?'絵の地図':'方眼の地図';
    get('tools').hidden=illustrated()&&!offline;
    get('fix-info').hidden=!position||illustrated();

    get('notice').hidden=(picture&&!offline)||!get('geo-message').textContent;
    get('tiles').hidden=!offline;
    get('tiles').textContent=!offline?'':position?'方眼で表示中':tokyo.selected.name==='浅草'?'地図を読めず、絵で表示中':'地図を読めず、方眼で表示中';
    if(picture)layout();
    if(!illustrated())atlas.resize();
    filter(category);
    const i=results.findIndex(p=>p.id===selected);
    if(i>0)selectCard(i);
    if(!illustrated()){
      if(position)refreshLocation();
      else {atlas.reset();atlas.reveal(results);}
      if(!offline&&!picture)atlas.load();
    }

    if(wasInside)get(picture?'real':'picture').focus({preventScroll:true});
  }
  get('real').onclick=()=>{change(false);get('picture').focus({preventScroll:true});};
  get('picture').onclick=()=>{change(true);get('real').focus({preventScroll:true});};
  atlas=createAtlas({makePin,selectTown:t=>chooseTown(t),leavePosition(){
    if(!position || !follow)return;
    follow=false;
    locationStatus();
  },tileFailure(){
    if(picture)return;
    change(true,true);
  }});
  get('townMapChoice').addEventListener('townchoiceclose',()=>{
    if(!townLocked() && position && follow){reconcileTown(true);refreshLocation();}
  });
  function fitFooter(){
    // 家にいる間の0pxを地図の寸法として覚えない。
    if(trip.hidden)return;
    const foot=trip.querySelector('footer');
    if(matchMedia('(orientation:landscape) and (max-height:540px)').matches){foot.style.height='';return;}
    const section=get('detail').hidden?get('chooser'):get('detail');
    const padding=parseFloat(getComputedStyle(foot).paddingBottom)||0;
    const height=Math.max(120,section.getBoundingClientRect().height+padding);
    if(foot.style.height!==height+'px')foot.style.height=height+'px';
  }
  const footerObserver=new ResizeObserver(fitFooter);
  [get('chooser'),get('detail')].forEach(el=>footerObserver.observe(el));
  const observer=new ResizeObserver(()=>{fitFooter();layout();if(!illustrated())atlas.resize(false);});
  [stage,get('mapHead'),get('tools')].forEach(el=>observer.observe(el));
  filter(category);
  // カードが入った後の地図の寸法で最初の画像を選ぶ。
  layout();
  atlas.resize(false);
  atlas.reveal(results);
  atlas.load();
  return {chooseTown,position:()=>position,resume(){
    fitFooter();
    if(position)refreshLocation();
    layout();
    atlas.resize(false);
    highlight();
    atlas.checkVisible();
  }};
}
