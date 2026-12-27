'use strict';
// 診断は座標を受け取らない。コピーも本人の操作時だけ行う。
function gpsBrowser(ua=navigator.userAgent){
  const apps=[['Claude',/Claude/i],['LINE',/\bLine\//i],['Instagram',/Instagram/i],['Facebook',/FBAN|FBAV|Facebook/i],['X',/Twitter|\bX\//i],['Gmail',/Gmail|GSA\/.*Gmail/i]];
  const app=apps.find(([,re])=>re.test(ua));
  if(app)return {name:app[0]+'（アプリの中）',inside:true};
  const ios=/iPhone|iPad|iPod/.test(ua);
  if(/Android/.test(ua)&&/; wv\)/.test(ua))return {name:'アプリの中（名前は分からない）',inside:true};
  if(/EdgA?\/|EdgiOS\//.test(ua))return {name:'Edge',inside:false};
  if(/SamsungBrowser\//.test(ua))return {name:'Samsung',inside:false};
  if(/Firefox\/|FxiOS\//.test(ua))return {name:'Firefox',inside:false};
  if(/OPR\/|OPiOS\/|OPT\/|Opera/.test(ua))return {name:'Opera',inside:false};
  if(/GSA\//.test(ua))return {name:'Google（アプリの中）',inside:true};
  if(/CriOS\//.test(ua)||(/Chrome\//.test(ua)&&/Android/.test(ua)))return {name:'Chrome',inside:false};
  if(ios&&!/Safari\//.test(ua))return {name:'アプリの中（名前は分からない）',inside:true};
  if(/Safari\//.test(ua)&&/Version\//.test(ua))return {name:ios?'Safari（アプリの中かもしれません）':'Safari',inside:false};
  return {name:'分からない',inside:false};
}
function createGPSHelp({retry}){
  const get=id=>document.getElementById(id),browser=gpsBrowser();
  const panel=document.createElement('section');panel.id='gpsHelp';panel.hidden=true;panel.setAttribute('role','region');panel.setAttribute('aria-label','位置の理由と直し方');
  panel.innerHTML='<h2 id="gpsReason" role="status"></h2><div id="gpsRemedy"></div><button id="gpsReload" type="button" hidden>読み込み直す</button><p id="gpsExtra"></p><div class="gpsActions"><button id="gpsRetry" type="button">もう1度ためす</button><button id="gpsURL" type="button">このページのURLを写す</button><button id="gpsDismiss" type="button">閉じる</button></div><details id="gpsDetails"><summary>くわしい様子</summary><pre id="gpsDiagnostic"></pre><button id="gpsCopy" type="button">この様子を写す</button></details><textarea id="gpsCopyFallback" readonly hidden aria-label="写す文字（選んでコピーできます）"></textarea><p id="gpsCopyResult" role="status"></p>';
  const body=document.createElement('div');body.className='gpsBody';
  for(const node of [...panel.children])if(!['gpsReason'].includes(node.id)&&!node.classList.contains('gpsActions'))body.append(node);
  panel.append(body);get('app').append(panel);
  const placePanel=()=>panel.style.setProperty('--gps-top',Math.ceil(get('townbar').getBoundingClientRect().bottom+4)+'px');
  new ResizeObserver(placePanel).observe(get('townbar'));placePanel();
  const open=document.createElement('button');open.id='gpsHelpOpen';open.type='button';open.textContent='理由と直し方';open.hidden=true;get('stage').append(open);
  const reasons={
    A:['このスマホが、位置を使う事を、許していません。','①この画面を、Safari(またはChrome)で開き直す ②iPhoneの『設定』→『プライバシーとセキュリティ』→『位置情報サービス』→『Safari』→『このAppの使用中』'],
    B:['今、ほかのアプリの中で開いています。ここでは、位置が使えない事があります。','右下(または右上)の、Safariで開くボタンを押す'],
    C:['位置が、まだ届きません。','①窓のそばか、外でためす ②Wi-Fiを入れる ③もう1度ためす'],
    D:['このスマホは、今、位置を出せません。','①『設定』で位置情報サービスが入っているか見る ②もう1度ためす']
  };
  const mapVisible=()=>get('app').dataset.screen==='map'&&!get('trip').hidden&&!document.querySelector('dialog[open]')&&(get('townMapChoice')?.hidden!==false);
  let wantsPanel=false,dirty=false;
  let dismissed=false,permissionEvidence='',browserPermission='',retryDenied=false,lastDenied=false,reloadAvailable=false;
  let waited=null,started=0,running=false,received=0,lastAccuracy=null,lastTime='',permission='分からない',error=null,errorHistory=[],failureAt=null,ticker,code='',hint='',epoch=0;
  let permissionCleanup=()=>{};
  const elapsed=()=>waited??(started?Math.floor((Date.now()-started)/1000):0);
  const diagnostic=()=>['開いている物：'+browser.name,'安全な通信：'+(window.isSecureContext?'はい':'いいえ'),'許可の状態：'+(permissionEvidence||('まだ分からない'+(browserPermission?'（ブラウザの答え：'+browserPermission+'）':''))),'エラーの番号：'+(errorHistory.join('、')||'なし'),'待った秒数：'+elapsed(),'届いた回数：'+received,'最後の正確さ(m)：'+(lastAccuracy===null?'分からない':Math.round(lastAccuracy)),'時刻：'+(lastTime||new Date().toLocaleTimeString('ja-JP'))].join('\n');
  const summaries={A:'位置の許可がありません',B:'アプリの中で開いています',C:'位置を待っています',D:'位置を出せません',E:'大まかな位置です'};
  const roughFirst=()=> 'だいたいの場所です（約'+Number((lastAccuracy/1000).toFixed(1))+'km）。';
  const roughFull=()=>roughFirst()+'『正確な位置情報』を入れると、正しくなります。';
  function sync(){
    const visible=mapVisible();
    panel.hidden=!visible||!wantsPanel;
    open.hidden=!visible||!started;
    if(!visible){get('notice').hidden=true;return;}
    if(dirty&&code){renderReason();dirty=false;}
    get('noticeBand').classList.toggle('rough-location',code==='E');
    open.textContent=code==='E'?'直し方':code?'理由と直し方':'くわしい様子';
    if(code){
      const message=get('geo-message');
      if(code==='E'){const first=document.createElement('span'),more=document.createElement('span');first.textContent=roughFirst();more.className='rough-remedy';more.textContent='『正確な位置情報』を入れると、正しくなります。';message.replaceChildren(first,more);if(!panel.hidden)get('gpsReason').textContent=roughFull();}
      else message.textContent=summaries[code];
      get('notice').hidden=false;get('gps-wait').hidden=true;
    }else if(running&&!received){
      get('geo-message').textContent='許可の窓で「許可」を押す';get('notice').hidden=false;
    }
  }
  function refresh(){get('gpsDiagnostic').textContent=diagnostic();sync();}
  function remedy(text){
    
    const steps=text.split(/\s+(?=[①②③])/).filter(Boolean);
    get('gpsRemedy').replaceChildren(...steps.map((t,i)=>{
      const line=document.createElement('p'),icon=document.createElement('span');
      icon.className='remedyIcon';icon.setAttribute('aria-hidden','true');icon.textContent=/読み込み直す|もう1度ためす/.test(t)?'↻':/設定/.test(t)?'⚙':/開き直す|開くボタン/.test(t)?'↗':'';icon.hidden=!icon.textContent;
      line.append(icon,document.createTextNode(t));return line;
    }));
  }
  function display(next){
    if(next!==code){dismissed=false;get('gpsCopyResult').textContent='';}
    code=next;wantsPanel=next!=='E'&&!dismissed;dirty=true;refresh();
  }
  function renderReason(){
    const next=code;panel.dataset.reason=next;
    const r=next==='E'?[roughFull(),'']:reasons[next];
    get('gpsReason').textContent=r[0];remedy(r[1]+(reloadAvailable&&(next==='A'||next==='B')?' ③許可を入れた後、下のボタンで読み込み直す':''));
    get('gpsReload').hidden=!reloadAvailable||!['A','B'].includes(next);
    get('gpsExtra').textContent=next==='B'&&error===1?reasons.A[0]:hint;
    if(next==='B'&&error===1)remedy(r[1]+' '+reasons.A[1]+(reloadAvailable?' ③許可を入れた後、下のボタンで読み込み直す':''));
    get('gpsURL').hidden=next!=='B';
  }
  async function copy(text){
    get('gpsCopyResult').textContent='';
    try{await navigator.clipboard.writeText(text);get('gpsCopyResult').textContent='写しました';get('gpsCopyResult').scrollIntoView({block:'nearest'});}
    catch{const box=get('gpsCopyFallback');box.hidden=false;box.value=text;box.focus();box.select();get('gpsCopyResult').textContent='文字を長押しして、コピーしてください';get('gpsCopyResult').scrollIntoView({block:'nearest'});}
  }
  get('gpsCopy').onclick=()=>copy(diagnostic());
  get('gpsURL').onclick=()=>{const u=new URL(location.href);u.search='';u.hash='';copy(u.href);};
  get('gpsDismiss').onclick=()=>{dismissed=true;wantsPanel=false;panel.hidden=true;open.focus({preventScroll:true});};
  get('gpsRetry').onclick=retry;
  get('gpsReload').onclick=()=>location.reload();
  open.onclick=()=>{if(!mapVisible())return;wantsPanel=true;if(code){dismissed=false;display(code);wantsPanel=true;panel.hidden=false;}else{panel.dataset.reason='info';panel.hidden=false;get('gpsReason').textContent=running?(received?'位置を表示しています。':'許可の窓が出たら「許可」を押してください'):'位置の表示を止めています。';remedy('');get('gpsReload').hidden=true;get('gpsExtra').textContent='';get('gpsURL').hidden=true;refresh();}get('gpsDetails').open=!code;};
  new MutationObserver(changes=>{if(changes.some(({target})=>target===get('app')||target===get('trip')||target===get('townMapChoice')||target.tagName==='DIALOG'))sync();}).observe(get('app'),{subtree:true,attributes:true,attributeFilter:['data-screen','hidden','open']});
  return {
    sync,
    begin(usable,retrying=false){
      retryDenied=lastDenied;reloadAvailable=false;dismissed=false;permissionEvidence='';browserPermission='';get('gpsReload').hidden=true;get('gpsDetails').open=false;get('gpsCopyResult').textContent='';
      clearInterval(ticker);permissionCleanup();epoch++;const token=epoch;
      wantsPanel=false;dirty=false;started=Date.now();waited=null;running=true;received=0;error=null;errorHistory=[];lastAccuracy=null;lastTime='';failureAt=null;code='';hint='';panel.hidden=true;open.hidden=false;get('gpsCopyFallback').hidden=true;
      permission='分からない';
      // Safariの許可窓中はdeniedになり得る。診断の表示以外には使わない。
      try{navigator.permissions?.query({name:'geolocation'}).then(p=>{
        if(token!==epoch)return;
        const changed=()=>{if(token!==epoch)return;browserPermission=p.state;refresh();};changed();p.addEventListener?.('change',changed);permissionCleanup=()=>p.removeEventListener?.('change',changed);
      }).catch(()=>{});}catch{}
      ticker=setInterval(()=>{
        refresh();if(!running)return;
        if(failureAt!==null&&Date.now()-failureAt>=10000)display(browser.inside?'B':error===2?'D':'C');
        else if(!received&&elapsed()>=40)display(browser.inside?'B':'C');
      },1000);refresh();
    },
    failure(number,extra=''){
      error=number;hint=extra;
      if(number!=null)errorHistory.push(number);
      if(number===1){reloadAvailable=retryDenied&&Date.now()-started<=2000;lastDenied=true;running=false;permissionEvidence='拒否';display(browser.inside?'B':'A');}
      else if(number===2||number===3){if(failureAt===null)failureAt=Date.now();}
      else {running=false;display(browser.inside?'B':'D');}
      refresh();
    },
    success(accuracy){
      const first=!received;
      if(first)waited=elapsed();
      received++;lastAccuracy=accuracy;lastTime=new Date().toLocaleTimeString('ja-JP');failureAt=null;error=null;hint='';
      permissionEvidence='許可（位置が届いた）';lastDenied=false;
      if(accuracy>1000){if(code!=='E')display('E');else refresh();}
      else if(first||code){code='';dismissed=false;wantsPanel=false;panel.hidden=true;}
      refresh();
    },
    end(){running=false;epoch++;permissionCleanup();clearInterval(ticker);panel.hidden=true;wantsPanel=false;code='';refresh();}
  };
}
