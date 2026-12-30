'use strict';
// This runs before the national scripts, under their existing self-only CSP.
if(typeof window.ResizeObserver!=='function'){
 window.ResizeObserver=class {
  constructor(callback){this.callback=()=>callback([]);}
  observe(){window.addEventListener('resize',this.callback);}
 };
}
// Only install the dialog substitute when the browser lacks native modal dialogs.
function installDialogs(){
 if(typeof document.createElement('dialog').showModal==='function')return;
 const dialogs=[...document.querySelectorAll('dialog')];
 const shade=document.createElement('div');shade.className='dialogShade';shade.hidden=true;document.body.append(shade);
 const stack=[];let previous=null;
 const top=()=>stack[stack.length-1];
 const inside=e=>top()?.contains(e.target);
 const focus=()=>{const d=top();(d?.querySelector('button:not(:disabled),textarea,input,select,[tabindex]')||d)?.focus();};
 function update(){
  shade.hidden=!stack.length;
  dialogs.forEach(d=>d.style.zIndex=String(1002+Math.max(0,stack.indexOf(d))*2));
  shade.style.zIndex=String(1001+Math.max(0,stack.length-1)*2);
 }
 for(const d of dialogs){
  // Share the shade's stacking context; #app isolates its descendants.
  document.body.append(d);
  d.classList.add('dialogFallback');d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.tabIndex=-1;
  Object.defineProperty(d,'open',{configurable:true,get(){return this.hasAttribute('open');},set(v){if(v)this.setAttribute('open','');else this.removeAttribute('open');}});
  d.showModal=function(){if(this.open)return;if(!stack.length)previous=document.activeElement;this.open=true;stack.push(this);update();focus();};
  d.close=function(value){if(!this.open)return;this.open=false;if(value!==undefined)this.returnValue=String(value);const i=stack.indexOf(this);if(i>=0)stack.splice(i,1);update();setTimeout(()=>this.dispatchEvent(new Event('close')),0);if(stack.length)focus();else previous?.focus();};
 }
 shade.onclick=()=>top()?.close();
 // Capture blocks pointer, touch, keyboard and programmatic click on the background.
 for(const name of ['click','pointerdown','touchstart'])document.addEventListener(name,e=>{
  if(!stack.length||inside(e)||e.target===shade)return;e.preventDefault();e.stopImmediatePropagation();
 },{capture:true,passive:false});
 document.addEventListener('focusin',e=>{if(stack.length&&!inside(e))focus();},true);
 document.addEventListener('keydown',e=>{
  if(!stack.length)return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();const d=top(),cancel=new Event('cancel',{cancelable:true});if(d.dispatchEvent(cancel))d.close();}
  if(e.key==='Tab'){
   const list=[...top().querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),textarea:not(:disabled),select:not(:disabled),[tabindex="0"]')].filter(e=>e.getClientRects().length);
   const first=list[0],last=list[list.length-1];if(!first){e.preventDefault();focus();}else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }
 },true);
}
installDialogs();
(()=>{
 const loader=window.journeyLoading;
 const styles=['vendor/leaflet','style','welcome','community','app','tokyo','entrance','national','gps','arrival'];
 const scripts=['vendor/leaflet','artwork','travelers','scenery','town','places','national-art','national','atlas','gps-help','map','app'];
 async function prepare(){
  let scriptError=false;const onError=()=>{scriptError=true;loader.fail();};
  addEventListener('error',onError);
  const [_,code]=await Promise.all([
   Promise.all(styles.map(name=>loader.receive(name+'.css','text/css'))).then(blobs=>Promise.all(blobs.map(b=>loader.attach(b,'link')))),
   Promise.all(scripts.map(name=>loader.receive(name+'.js','text/javascript')))
  ]);
  for(const blob of code){await loader.attach(blob,'script');if(scriptError)return;}
  if(document.querySelectorAll('.pick:not(:disabled) .actor').length!==2||!document.querySelector('#sunrise>*'))return loader.fail();
  removeEventListener('error',onError);
  showLanguage();watchFit();loader.finish();
 }
 prepare().catch(loader.fail);
})();

function watchFit(){
 const start=document.getElementById('start');
 const row=document.getElementById('travelers');
 const adult=document.getElementById('adult');
 const welcome=document.getElementById('welcome');
 const choices=[...row.querySelectorAll('.choice')];
 function fit(){
  if(start.hidden||start.classList.contains('walking'))return;
  start.classList.remove('compact','tight','stack');
  const fits=()=>choices.every(el=>el.offsetWidth<=el.parentElement.clientWidth-10);
  for(const mode of ['compact','tight','stack']){
   if(fits())break;
   start.classList.add(mode);
  }
  const extra=Math.max(0,adult.offsetHeight-70)+Math.max(0,welcome.offsetHeight-start.clientWidth*.26);
  const height=start.clientHeight;
  const slim=Math.max(0,Math.min(1,(935-start.clientWidth*900/height)/510));
  start.style.setProperty('--ground',(664-115*slim)/9+'%');
  start.style.setProperty('--art-scale',Math.max(.72,1-extra/height));
 }
 fit();
 const observer=new ResizeObserver(fit);
 for(const el of [start,adult,welcome,...choices])observer.observe(el);
 new MutationObserver(fit).observe(document.getElementById('app'),{attributes:true,attributeFilter:['data-screen']});
 addEventListener('resize',fit);
}

function showLanguage(){
 if(new URLSearchParams(location.search).get('lang')!=='en')return;
 const key='japan-entrance-english-shown';
 const note=document.getElementById('languageNote');
 const url=new URL(location.href);
 url.searchParams.delete('lang');
 history.replaceState(history.state,'',url.href);
 for(const store of ['localStorage','sessionStorage']){
  try{
   if(window[store].getItem(key))return;
   window[store].setItem(key,'1');
   break;
  }catch{}
 }
 note.hidden=false;
 function dismiss(){note.hidden=true;}
 document.getElementById('travelers').addEventListener('click',dismiss,{once:true});
 addEventListener('pagehide',dismiss,{once:true});
 setTimeout(dismiss,4000);
}
