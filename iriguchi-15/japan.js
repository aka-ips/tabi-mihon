'use strict';
(() => {
const title=document.querySelector('#title'),sub=document.querySelector('#subtitle');
const start=document.querySelector('#start');
const languageKey='japan-entrance-language';
let timer=null,backup=null,attempt=0,documentRead=null,documentURL='';
const caption=document.querySelector('#start-caption');
caption.setAttribute('role','status');
function resetTrip(){
 attempt++;backup?.remove();backup=null;clearTimeout(timer);timer=null;
 document.body.classList.remove('departing');start.removeAttribute('aria-busy');
 document.querySelector('#start-label').textContent=document.documentElement.lang==='en'?'Start your trip':'旅に出る';
 caption.textContent=document.documentElement.lang==='en'?'旅に出る':'Start your trip';resetTaps();
}
function readDocument(url){
 if(documentRead&&documentURL===url)return documentRead;
 documentURL=url;
 const controller=new AbortController();let timeout;
 const progress=()=>{clearTimeout(timeout);timeout=setTimeout(()=>controller.abort(),30000);};
 progress();
 const task=fetch(url,{signal:controller.signal,credentials:'same-origin'}).then(async response=>{
  if(!response.ok)throw Error('HTTP '+response.status);
  if(response.body?.getReader){const reader=response.body.getReader();for(;;){const part=await reader.read();if(part.done)break;progress();}}
  else await response.text();
  return url;
 }).finally(()=>clearTimeout(timeout));
 documentRead=task;
 task.catch(()=>{if(documentRead===task)documentRead=null;});
 return task;
}
addEventListener('pageshow',e=>{if(e.persisted)resetTrip();});
addEventListener('pagehide',resetTrip);
function failedTrip(){
 resetTrip();
 caption.textContent=document.documentElement.lang==='en'?'Could not open. Check your connection and press again.':'うまく開けませんでした。電波を確かめて、もう一度押してください';
}
async function prepareTrip(){
 const url=start.href,en=document.documentElement.lang==='en';
 const own=++attempt;clearTimeout(timer);timer=null;
 if(navigator.onLine===false){failedTrip();return;}
 timer=0;start.setAttribute('aria-busy','true');
 caption.textContent='';
 document.querySelector('#start-label').textContent=en?'Preparing…':'じゅんび中…';
 const animate=!!document.querySelector('.zoom-group')&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const delay=new Promise(resolve=>{timer=setTimeout(resolve,animate?800:0);});
 if(animate)document.body.classList.add('departing');
 try{
  await Promise.all([readDocument(url),delay]);if(own!==attempt)return;
  // Only the latest language selection may navigate, even if an older read finishes later.
  location.assign(url);
 }catch{
  if(own!==attempt)return;failedTrip();
 }
}
start.addEventListener('click',event=>{
 if(event.button||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
 event.preventDefault();if(timer!==null)return;
 prepareTrip();
});
function language(en,persist=true){start.href=en?'./app/index.html?lang=en':'./app/index.html';document.documentElement.lang=en?'en':'ja';title.innerHTML=en?'Explore Japan':'<span class="phrase">日本を</span><wbr><span class="phrase">旅しよう</span>';document.querySelector('#eyebrow').innerHTML=en?'<span class="phrase">日本を</span><wbr><span class="phrase">旅しよう</span>':'Explore Japan';sub.innerHTML=en?'Find places to go,<wbr> and people to travel with':'<span class="phrase">行きたい場所と、</span><wbr><span class="phrase">旅の仲間を</span><wbr><span class="phrase">見つけよう</span>';document.querySelector('#start-label').textContent=en?'Start your trip':'旅に出る';document.querySelector('#start-caption').textContent=en?'旅に出る':'Start your trip';document.querySelector('#ja').setAttribute('aria-pressed',String(!en));document.querySelector('#en').setAttribute('aria-pressed',String(en));if(persist)try{localStorage.setItem(languageKey,en?'en':'ja');}catch{}if(timer!==null)prepareTrip();}
document.querySelector('#en').onclick=()=>{language(true);fitEntrance();if(document.readyState==='complete')readDocument(start.href).catch(()=>{});};document.querySelector('#ja').onclick=()=>{language(false);fitEntrance();if(document.readyState==='complete')readDocument(start.href).catch(()=>{});};
let saved='ja';try{saved=localStorage.getItem(languageKey)==='en'?'en':'ja';}catch{}
language(saved==='en',false);

const content=document.querySelector('main');

// C. Measure the original caption edge without ever resetting a scrolled page.
const foot=content.querySelector('footer'),heading=content.querySelector('header');
function fitEntrance(){
 const style=getComputedStyle(content),fs=getComputedStyle(foot);
 const height=foot.getBoundingClientRect().height;
 const available=parseFloat(style.minHeight)-parseFloat(style.paddingBottom)
  -(heading.getBoundingClientRect().bottom+scrollY)-height;
 const short=matchMedia('(orientation:portrait)').matches&&available+parseFloat(fs.paddingBottom)<160;
 const docked=short&&available+parseFloat(fs.paddingBottom)<100;
 content.classList.toggle('short',short);
 content.classList.toggle('docked',docked);
 content.classList.toggle('trim',short&&!docked&&available<100);
 const horizontal=matchMedia('(orientation:landscape) and (max-height:480px)').matches;
 if(!docked&&!horizontal){
  content.style.removeProperty('--foot-row');
  foot.style.removeProperty('--cover');
  return;
 }
 // Move the opaque edge to the start of any line it would bisect on opening.
 const edge=foot.getBoundingClientRect().top;
 let cover=0;
 const range=document.createRange(),walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  range.selectNodeContents(walker.currentNode);
  for(const r of range.getClientRects()){
   const top=r.top+scrollY;
   if(top<edge&&r.bottom+scrollY>edge)cover=Math.max(cover,Math.ceil(edge-top)+1);
  }
 }
 foot.style.setProperty('--cover',cover+'px');
 content.style.setProperty('--foot-row',(height+cover+1)+'px');
}
if(typeof ResizeObserver==='function'){
const layoutObserver=new ResizeObserver(fitEntrance);
for(const el of [content,heading,foot,title,sub,content.querySelector('#eyebrow'),content.querySelector('nav')])layoutObserver.observe(el);
}
addEventListener('resize',fitEntrance);
fitEntrance();

// D. A drag, a second finger or a control breaks the tap sequence.
let finger=null,previous=null;
function resetTaps(){finger=previous=null;}
function moved(t){return t.identifier!==finger.identifier||Math.hypot(t.clientX-finger.clientX,t.clientY-finger.clientY)>10;}
document.addEventListener('touchstart',e=>{
 if(e.touches.length!==1||e.target.closest('button,a'))return resetTaps();
 finger=e.touches[0];
},{passive:true});
document.addEventListener('touchmove',e=>{
 if(!finger||e.touches.length!==1||moved(e.touches[0]))resetTaps();
},{passive:true});
document.addEventListener('touchcancel',resetTaps,{passive:true});
document.addEventListener('touchend',e=>{
 if(!finger||e.touches.length||e.changedTouches.length!==1||e.target.closest('button,a'))return resetTaps();
 const t=e.changedTouches[0];
 if(moved(t))return resetTaps();
 finger=null;
 if(previous&&e.timeStamp-previous.time<=350&&Math.hypot(t.clientX-previous.x,t.clientY-previous.y)<=32&&e.cancelable)e.preventDefault();
 previous={time:e.timeStamp,x:t.clientX,y:t.clientY};
},{passive:false});
let sceneInitialized=false;


function initializeScene(){
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const art=document.querySelector('#landscape');
if(sceneInitialized||typeof japanPaths==='undefined'||typeof hikers==='undefined')return;
sceneInitialized=true;
const glyphs={
 snow:'<path d="M-18 10L-5-14 2-4 8-11 21 10Z" fill="currentColor"/><path d="M-10-5l5-9 7 10-5-1-3 3Z" fill="#fff9eb"/><path d="M4-4l4-7 7 12-7-4Z" fill="#fff9eb"/>',
 gate:'<path d="M-20-8Q0-16 20-8L16-2H-16Z" fill="#514c51"/><path d="M-15 0v21M15 0v21M-19 1h38M-17 20h8M11 20h8" fill="none" stroke="currentColor" stroke-width="4"/><path d="M-5 3Q-9 11-4 17H4Q9 11 5 3Z" fill="currentColor"/><path d="M-3 5h6M-3 15h6" stroke="#f9c17a" stroke-width="1.5"/>',
 torii:'<path d="M-20-12Q0-6 20-12M-16-5h32M-11-7l-2 28M11-7l2 28M-15 4h30" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
 castle:'<path d="M-19 20l4-9h30l4 9Z" fill="#a0a9a4"/><path d="M-13 10V-2h26v12M-8-5v-9H8v9" fill="#fff8e8" stroke="currentColor" stroke-width="1.5"/><path d="M-20 0Q-10-3-9-7H9Q10-3 20 0ZM-13-12Q-5-16-4-19H4Q5-16 13-12Z" fill="currentColor"/><path d="M-4 10V4H4v6" fill="currentColor"/>',
 palm:'<path d="M-1 19Q4 5 1-11" fill="none" stroke="currentColor" stroke-width="4"/><path d="M1-10Q-8-23-20-10Q-8-15 1-10Q-15-13-17 0Q-9-9 1-10Q8-25 20-12Q10-16 1-10Q18-12 20 1Q12-8 1-10Z" fill="currentColor"/><path d="M-11 21Q0 17 12 21" fill="none" stroke="currentColor" stroke-width="2"/>'};
const icon=(name,x,y,s,delay)=>`<g class="icon" style="animation-delay:${delay}s"><g transform="translate(${x} ${y}) scale(${s})">${glyphs[name]}</g></g>`;
art.innerHTML=`<defs>
 <linearGradient id="title-fade-gradient" gradientUnits="userSpaceOnUse" x1="0" y1="10" x2="0" y2="74"><stop stop-color="black"/><stop offset="1" stop-color="white"/></linearGradient><mask id="title-fade" maskUnits="userSpaceOnUse" x="-2000" y="-2000" width="4400" height="4400"><rect x="-2000" y="-2000" width="4400" height="4400" fill="url(#title-fade-gradient)"/></mask>
 <linearGradient id="fuji" x2="0" y2="1"><stop stop-color="#a9b9d1" stop-opacity=".76"/><stop offset=".6" stop-color="#b2c5d4" stop-opacity=".45"/><stop offset="1" stop-color="#f5f7ef" stop-opacity="0"/></linearGradient>
 <linearGradient id="snow" x2="0" y2="1"><stop stop-color="#ffffff"/><stop offset="1" stop-color="#f2f3f5" stop-opacity=".8"/></linearGradient>
 <linearGradient id="island" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#264a64"/><stop offset=".45" stop-color="#355e74"/><stop offset="1" stop-color="#203f58"/></linearGradient>
 <filter id="shadow" x="-20%" y="-15%" width="140%" height="140%"><feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#46697c" flood-opacity=".19"/></filter>
 <clipPath id="coast">${japanPaths}</clipPath>
 </defs>
 <g class="fuji"><path d="M-10 225Q50 198 96 138Q143 79 181 21L205 21Q239 73 286 133Q337 196 415 225Z" fill="url(#fuji)"/><path d="M145 77Q168 42 181 21H205Q222 48 246 78L231 71 224 80 210 65 201 79 188 67 177 78 170 70 158 82Z" fill="url(#snow)"/><path d="M181 85L137 150M213 84L259 153" stroke="#f6f6f5" stroke-width="2" opacity=".3"/></g>
 <g class="zoom-mask"><g class="zoom-group"><g transform="translate(-54 -2) scale(1.04)"><g class="map-shadow land">${japanPaths}</g><g class="mountain-lines" clip-path="url(#coast)"><path d="M307 91l12-20 14 8 8-21M256 178l9-26 12-9 1-17M236 207l-8 13-15 5-5 19-17 12M193 251l-15 2-13 13-22 1M138 286l-12 9-7 22M122 310l-12 18M281 162l-5 18-14 5M218 242l14 13 20 4M175 274l16-2 13 9M148 290l17-3"/></g>
 <g class="leader"><path data-place="tokyo" d="M264.86250 252.36000L322 265.12"/><path data-place="kyoto" d="M190.71510 267.77000L249 326.44"/><path data-place="himeji" d="M170.59470 271.68000L145 254"/><path data-place="naha" d="M79.33868 406.01913L89 396.12"/></g>
 ${icon('snow',294.67050,75.42000,.72,0)}${icon('gate',322,250,.72,.3)}${icon('torii',249,313,.64,.6)}${icon('castle',145,240,.7,.9)}${icon('palm',89,381,.72,1.2)}
 </g></g></g><path d="M239 369Q275 375 310 365" stroke="#bfd3d8" stroke-width="1" fill="none" opacity=".5"/>`;
const shore=document.createElementNS('http://www.w3.org/2000/svg','g');
shore.setAttribute('aria-hidden','true');
shore.innerHTML='<path d="M257 383Q290 377 326 383Q323 390 289 390Q264 389 257 383Z" fill="#e6ddc7" opacity=".62"/><ellipse cx="280" cy="384" rx="10" ry="2" fill="#687d80" opacity=".16"/><ellipse cx="312" cy="384" rx="10" ry="2" fill="#687d80" opacity=".16"/>';
art.append(shore);
// 既存の男の子・女の子の輪郭・服装・顔を継承する。
const rigs=[];document.querySelector('.travelers').remove();[0,1].forEach(i=>{const el=document.createElementNS('http://www.w3.org/2000/svg','g');el.setAttribute('class',i?'girl':'boy');el.innerHTML=hikers.draw(hikers.profiles[i]);const host=document.createElementNS('http://www.w3.org/2000/svg','g');host.setAttribute('transform',`translate(${269+i*47} 320) scale(.16)`);el.querySelector('svg').setAttribute('width','300');el.querySelector('svg').setAttribute('height','400');host.append(el);art.append(host);rigs.push(hikers.rig(el.querySelector('svg'),hikers.profiles[i]));});
const petalPath='M0-6C-7-6-6 2-1 7C5 5 8-2 3-6L1-4Z';
function flower(x,y,s,r){return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M0 0C-12-5-13-18-5-20L0-17 4-21C14-17 10-5 0 0Z" fill="url(#blush)" stroke="#e4b3b7" stroke-width=".55"/>`).join('')}<g stroke="#c18b75" stroke-width=".6">${[0,72,144,216,288].map(a=>`<path transform="rotate(${a})" d="M0 0L0-8M0-8l-2-1"/>`).join('')}</g><circle r="2" fill="#e8bc70"/></g>`;}
const branch=`<svg viewBox="0 0 150 190"><defs><radialGradient id="blush"><stop stop-color="#edc0c7"/><stop offset=".65" stop-color="#f9dfe2"/><stop offset="1" stop-color="#fff6f3"/></radialGradient></defs><path d="M-10 4Q36 49 119 136M29 42Q74 45 115 78M66 80Q59 112 68 157M90 110Q122 113 145 134" fill="none" stroke="#77574a" stroke-width="5" stroke-linecap="round"/><path d="M-10 1Q36 46 119 133" fill="none" stroke="#b2967b" stroke-width="1.5"/>${flower(33,42,.73,-20)}${flower(78,59,.75,15)}${flower(105,83,.9,21)}${flower(67,109,.8,-16)}${flower(104,126,.77,9)}${flower(133,138,.62,-18)}<g fill="#e6b5bd" stroke="#bd8790" stroke-width=".7"><ellipse cx="67" cy="152" rx="4" ry="7" transform="rotate(-20 67 152)"/><ellipse cx="122" cy="91" rx="4" ry="6" transform="rotate(35 122 91)"/></g><path d="M53 76Q39 62 45 56Q58 64 53 76M93 111Q99 96 105 97Q106 108 93 111" fill="#a4b891"/></svg>`;
document.querySelector('#branches').innerHTML=branch.replace('<svg','<svg class="branch-left"')+branch.replace('<svg','<svg class="branch-right"').replaceAll('blush','blushR');
const petals=Array.from({length:10},(_,i)=>{const el=document.createElement('div');el.className='petal';const size=i%2===0?14-(i%3):10+(i%3);el.style.width=`${size}px`;el.style.height=`${size}px`;el.innerHTML=`<svg viewBox="-8 -8 16 16"><defs><linearGradient id="petalTint${i}" x1="0" y1="0" x2=".3" y2="1"><stop stop-color="#f9e4e7"/><stop offset=".7" stop-color="#f2ced8"/><stop offset="1" stop-color="#dfa6b6"/></linearGradient></defs><path d="${petalPath}" fill="url(#petalTint${i})"/></svg>`;document.querySelector('#petals').append(el);return {el,size,duration:7+(i*17%41)/10,phase:(i+.45)/10,x:(i*.61803398875)%1,opacity:i%2===0?.9:.82};});
let protectedBoxes=[];
function textBounds(){
 const group=document.querySelector('.title-group').getBoundingClientRect(),headerBox=document.querySelector('header').getBoundingClientRect(),gutter=parseFloat(getComputedStyle(document.querySelector('main')).paddingLeft);document.querySelector('#branches').style.setProperty('--landscape-branch-height',Math.max(18,((headerBox.width-group.width)/2+gutter-12)*190/150)+'px');
 document.querySelector('#branches').style.setProperty('--branch-lane-px',Math.max(0,Math.min(group.left,innerWidth-group.right))+'px');
 const branch=document.querySelector('#branches > svg');if(branch)document.querySelector('#branches').style.setProperty('--branch-width',branch.getBoundingClientRect().width+'px');
 const matrix=art.getScreenCTM();if(matrix){const bottom=document.querySelector('#subtitle').getBoundingClientRect().bottom+8;const y=new DOMPoint(0,bottom).matrixTransform(matrix.inverse()).y;const grad=art.querySelector('#title-fade-gradient');grad.setAttribute('y1',y);grad.setAttribute('y2',y+64/Math.abs(matrix.d));}
 protectedBoxes=[...document.querySelectorAll('nav,header,footer')].map(e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top+scrollY,bottom:r.bottom+scrollY};});}
if(typeof ResizeObserver==='function'){
const boundsObserver=new ResizeObserver(textBounds);
for(const e of document.querySelectorAll('main,nav,header,footer'))boundsObserver.observe(e);
}
addEventListener('resize',textBounds);document.fonts.ready.then(textBounds);document.fonts.addEventListener('loadingdone',textBounds);textBounds();
let base=performance.now(),last=base;const frameDeltas=[];
function animate(now){const time=(now-base)/1000;frameDeltas.push(now-last);last=now;if(frameDeltas.length>4000)frameDeltas.shift();const W=innerWidth,H=innerHeight;
petals.forEach((p,i)=>{const f=reduced.matches?(i+.8)/5:(time/p.duration+p.phase)%1;const x=12+p.x*(W-32)+Math.sin(f*6.283+i)*11+f*13;const y=10+f*(H-26);p.el.style.width=p.el.style.height=p.size+'px';p.el.style.transform=`translate(${Math.min(W-15,x)}px,${y}px) rotate(${i*41+f*310}deg) scale(${.7+.3*Math.cos(f*6.283+i)**2},1)`;p.el.style.opacity=String(p.opacity*(protectedBoxes.some(r=>y+p.size+8>r.top-scrollY&&y-p.size-8<r.bottom-scrollY)?.38:1)*(f>.94?1-(f-.94)/.06:1));});
rigs.forEach((rig,i)=>rig(reduced.matches?3:time<3?time:3+Math.sin((time-3)*.8)*.08,time<2.1&&!reduced.matches,time>2.1&&time<3));requestAnimationFrame(animate);}
requestAnimationFrame(animate);
// ローカル検査用の読み取り値。保存・送信は行わない。
window.entranceMetrics=()=>({durations:petals.map(p=>p.duration),petals:petals.map(p=>({x:p.el.getBoundingClientRect().x,y:p.el.getBoundingClientRect().y,opacity:Number(p.el.style.opacity),display:getComputedStyle(p.el).display})),frames:frameDeltas.slice(),reduced:reduced.matches});

}
// Warm same-origin resources only after the entrance has painted and finished loading.
addEventListener('load',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{
 if(!/^https?:$/.test(location.protocol)||navigator.connection?.saveData)return;
 readDocument(start.href).catch(()=>{});
 for(const file of ['arrival.js','travelers.js','style.css','map.js','scenery.js','app.css']){
  const hint=document.createElement('link');
  hint.rel='prefetch';
  hint.href='./app/'+file;
  hint.fetchPriority='low';
  document.head.append(hint);
 }
})),{once:true});
initializeScene();
document.querySelector('#scene-art').addEventListener('load',initializeScene,{once:true});
})();
