'use strict';
// 歩く人物の見本 v3 の原画から、絵地図で使う部品を継承。
const artwork = (() => {
  const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const rng=(seed)=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const use=(id,x,y,s=1,v=s)=>`<use href="#${id}" transform="translate(${x} ${y}) scale(${s} ${v})"/>`;
  const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const circle=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  const path=(d,c,more='')=>`<path d="${d}" fill="${c}" ${more}/>`;
  const line=(d,c,w)=>path(d,'none',`stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`);
  const gradient=(id,colors,horizontal=false)=>`<linearGradient id="${id}" x2="${horizontal?1:0}" y2="${horizontal?0:1}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const colors=['#ffd561','#ff7650','#3b87af','#f9e8bb','#51aa94'];
  function blossom(n,seed) {
    const random=rng(seed);
    return times(n,i=>{
      const r=random()*25+12, a=random()*6.28, d=random()*70;
      const x=Math.cos(a)*d, y=Math.sin(a)*d*.7;
      return circle(x,y,r,['#ed8191','#f698a6','#ffb8c2','#ffdae0','#fff2ef'][Math.max(0,Math.min(4,Math.floor(1.8-y/20+random()*1.8)))]);
    })+times(24,i=>{
      const x=random()*147-76,y=random()*91-52;
      return use('sakura',x,y,.36+random()*.63);
    });
  }
  function foliage(seed){
    const r=rng(seed);
    return times(56,i=>{
      const a=r()*6.28,d=r()*77,x=Math.cos(a)*d,y=Math.sin(a)*d*.8;
      return circle(x,y,r()*22+11,['#1a7162','#248759','#409948','#64b647','#9ed643'][Math.max(0,Math.min(4,Math.floor(1.7-y/19+r()*1.75)))]);
    })+times(48,i=>{
      const x=r()*147-83,y=r()*93-50;
      return path(`M${x} ${y}q2-13 15-13q0 14-15 13`,['#bde548','#e1f275','#4eac41','#80c743'][i%4]);
    });
  }
  function cloud(seed){
    const r=rng(seed);
    let base='',top='';
    for(let i=0;i<20;i++){
      const x=i*24-224, radius=24+r()*28+80*Math.pow(Math.sin(i/20*Math.PI),4);
      base+=circle(x,-radius*.58,radius,'#d7f3fc');
      top+=circle(x-7,-radius*.84,radius*.89,'#fffef6');
    }
    return base+top+path('M-290 2q102-54 160-24q35-36 118-36q51-8 62 19q16-22 72-4q41 1 49 13Q231-35 298 0Q-55 23-290 2','#e8faff')+
      line('M-315 9h88m-8 14h71M97 14h190','#fffdf4',7);
  }
  function tree(pink){
    const b=pink?'bouquet':'leaf';
    return `<g>
      ${path('M-23 0Q-6-38-19-138L-85-217-71-226-12-176-30-278-12-266 4-172 73-244 84-229 18-141 13-23 26 0','#624038')}
      ${line('M-8-6L-6-143-20-224M-6-117l27-55','#885443',8)}
      ${use(b,-83,-203,.9)}${use(b,72,-216,.94)}${use(b,9,-280,1.1)}${use(b,-30,-236,.9)}${use(b,88,-174,.58)}
    </g>`;
  }
  function skyTree(){
    return `
      ${path('M-51 0L-25-168-16-309-10-409H10L16-309 25-168 51 0Z','#e3f4f6')}
      ${path('M9-405L16-307 25-169 50 0H17Z','#8caec4')}
      ${times(15,i=>{
        const y=i*22, a=50-38*y/330, b=a-2.4;
        return line(`M-${a} -${y}L${b} -${y+22}H-${b}L${a} -${y}`,'#78a6bd',2.6);
      })}
      ${line('M-46 0L-20-196 -12-350M6-392L12-229 27 0M-8 0L-5-263','#fcffff',5)}
      ${rect(-6,-486,12,117,'#f3fdff')}${rect(2,-490,4,117,'#80b7cf')}
      ${line('M0-480v-61','#f8ffff',5)}${line('M2-487v-54','#5894b4',1.6)}
      ${times(10,i=>rect(-6,-488+i*6,12,2,'#a0c9dc'))}
      ${path('M-20-393l7 21h26l7-21Z','#7ba1b7')}${rect(-21,-398,42,8,'#edf7fe',3)}
      ${line('M-19-383l39-10','#eaf9ff',5)}
      ${path('M-38-323L-21-282H21L38-323Z','#8bafc7')}${rect(-39,-327,78,6,'#ecfbff',3)}
      ${path('M-35-319L-32-311H32L35-319Z','#5a8aa8')}
      ${line('M-30-307H30M-24-294H24','#f7ffff',5)}
      ${rect(-12,-369,24,7,'#6696ba')}${rect(-11,-420,22,12,'#f0ffff')}
    `;
  }
  function definitions(){
    return `<defs>
      ${gradient('blueSky',['#41b1f5','#82dcff','#dcf6f9','#fff8cc'])}
      ${gradient('paving',['#f3c797','#ffe1b0','#fff0c9'])}
      ${gradient('river',['#47b6d4','#72d5df','#4bb9d1'])}
      ${gradient('tile',['#32506a','#698b9e','#3b6078'])}
      ${gradient('column',['#a32626','#ff663b','#ee4024','#ad2020'],true)}
      ${gradient('redSilk',['#95212a','#f43b24','#ff7050','#f43c21','#c8211f','#841924'],true)}
      ${gradient('metal',['#9f6334','#f8bd4a','#ffe38c','#ce8130','#ffe390','#996133'],true)}
      <g id="sakura">
        ${times(5,i=>`<path transform="rotate(${i*72})" fill="${i%2?'#fff5e7':'#ffe1e0'}" d="M0 1C-10-2-8-14-3-13L0-10 3-13C9-11 10-3 0 1"/>`)}
        ${circle(0,0,3,'#ffa856')}
      </g>
      <g id="bouquet">${blossom(40,263)}</g>
      <g id="leaf">${foliage(71)}</g>
      <g id="greenTree">${tree(false)}</g>
      <g id="cherryTree">${tree(true)}</g>
      <g id="cloud">${cloud(7)}</g>
      <g id="cloud2">${cloud(454)}</g>
      <g id="tower">${skyTree()}</g>
      <g id="bird">${path('M-26-7Q-9-11 0 2Q8-12 30-12Q8-5 1 10Q-8-3-26-7','#fffef6')}</g>
      <g id="lamp">${rect(-9,-25,18,52,'#382e3a',2)}${rect(-17,-20,34,41,'url(#redSilk)',13)}${times(7,i=>rect(-16,-14+i*5,32,1,'#bf3425'))}${path('M-9-11Q-14-2-10 8L-6 7-5-12','#ffb377')}</g>
      <g id="stall">${shop(0)}</g>
      <g id="tea">${shop(1)}</g>
      <g id="fan">${shop(2)}</g>
      <g id="buns">${shop(3)}</g>
      <g id="gate">${gate()}</g>
      <g id="nakamise">${marketSign()}</g>
      <g id="ferry">${boat()}</g>
    </defs>`;
  }
  function shop(type){
    const shade=['#c6362e','#22786b','#285c85','#dc5835'][type], cloth=['#f84b36','#4da17b','#337aad','#ff7253'][type];
    const wood='#764636';
    return `<g>
       ${rect(-154,-244,308,241,'#b6573a')}
       ${rect(-152,-238,304,50,'#ffe7ae')}
       ${times(15,i=>rect(-142+20*i,-241,7,49,wood))}
       ${rect(-150,-185,300,183,'#663b35')}
       ${rect(-145,-155,290,134,'#422f34')}
       ${times(3,k=>rect(-142+k*101,-128,82,79,'#9e5e3c')+rect(-139+k*101,-120,76,27,'#ffbf57'))}
       ${times(33,i=>rect(-138+(i%11)*25,-112+Math.floor(i/11)*32,14,22,colors[(i*7+type)%5],2))}
       ${times(3,i=>rect(-144,-95+i*30,288,7,wood))}
       ${rect(-149,-49,298,44,'#c37a3b')}${rect(-152,-55,304,10,'#f6c165')}
       ${times(20,i=>rect(-140+i*14,-41,5,34,'#995134'))}
       ${times(4,i=>rect(-152+i*99,-184,12,184,wood)+rect(-151+i*99,-185,5,184,'#ef7144'))}
       ${path('M-162-190H162L149-140H-150Z','#432634')}
       ${times(8,i=>rect(-150+i*37.5,-175,35.5,47,shade,3)+rect(-150+i*37.5,-175,34,36,cloth,3)+circle(-133+i*37.5,-149,8,'#ffedbd')+circle(-133+i*37.5,-149,4,cloth))}
       ${path('M-168-190L-141-231H141L168-190Z','url(#tile)')}
       ${times(25,i=>line(`M${-138+i*11.5}-231L${-162+i*13.5}-191`,'#304964',5))}
       ${rect(-168,-194,336,11,'#263948',4)}${rect(-166,-194,332,4,'#92a8ad')}
       ${rect(-158,-184,316,8,'#df4528')}${rect(-161,-181,323,3,'#ffbe54')}
       ${line('M-144-232H144','#1c3849',10)}${line('M-144-237H144','#88adbc',4)}
       ${use('lamp',-118,-145,1.22)}${use('lamp',118,-145,1.22)}
       ${line('M-135-5v-124h40','#4d3b38',5)}${rect(-130,-126,36,102,type%2?'#037570':'#e93830')}
       ${times(3,j=>circle(-112,-105+j*27,6,'#ffeebe'))}
       ${type===2?times(3,i=>path('M'+(15+i*31)+'-53l-21-32q20-15 42 0Z',colors[i+1])):''}
       ${rect(-153,-6,306,8,'#8c7562')}
    </g>`;
  }
  function guardian(s) {
    return `<g transform="translate(${s*219} 310) scale(${s} 1)">
      ${circle(0,8,63,'#342d32')}${line('M-35 68Q-24 46-28 27M29 64Q34 46 16 24M-16-18Q-62-22-53 8M16-23Q42 14 53-29','#ae6242',19)}
      ${path('M-26-29Q-42-11-15 12L-36 42Q-8 24 40 46L19 8Q39-25 9-32Z',s>0?'#ad5041':'#668d78')}
      ${path('M-27 12Q-8 18 24 4L31 14Q4 27-28 22Z','#e5a94d')}
      ${circle(0,-44,19,'#bf7051')}${path('M-21-47Q-26-66-14-73L-9-66 0-80 9-65 19-73 24-53 3-59Z','#352831')}
      ${line('M-12-47L-5-44M12-47L5-44M-6-35Q0-38 5-35','#382633',3)}
      ${times(12,i=>line(`M${-60+i*11}-90v167`,'#a24d37',2))}
      ${times(16,i=>line(`M-68 ${-84+i*11}h136`,'#97634c',1.5))}
    </g>`;
  }
  function gate(){
    const beam='#a2231c',red='#e73b24',lit='#ff6734',slate='#253c50';
    return `<g transform="translate(0 -480)">
      ${rect(-375,462,750,18,'#9e8170',2)}${rect(-381,466,762,8,'#ffe3bc')}
      ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
        ${rect(149,193,179,246,'#4e3130')}${rect(174,209,120,203,'#633930')}
        ${rect(169,386,131,58,'#cb3620')}${times(12,i=>rect(169+i*11,389,6,51,beam))}
        ${rect(117,215,31,233,beam)}${rect(134,200,10,247,lit)}
        ${path('M118 205L87 237 88 416 115 451Z','#84322b')}
        ${rect(91,235,14,186,'#b4382d')}
        ${rect(314,180,62,265,'#bc3225')}
      </g>`).join('')}
      ${guardian(1)}${guardian(-1)}
      ${rect(-350,144,700,45,'#672a29')}
      ${rect(-355,182,710,24,red)}${rect(-355,177,710,7,lit)}${rect(-355,203,710,9,beam)}
      ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
        ${rect(161,372,167,18,'#f34b28')}${rect(162,372,166,5,'#ffa059')}
        ${rect(165,436,154,13,beam)}
        ${[137,318].map((x,i)=>`
          ${rect(x-23,186,46,263,'url(#column)')}
          ${rect(x-20,209,5,212,'#ff8e48')}${rect(x-24,202,48,21,'#b22c23')}
          ${rect(x-26,435,52,27,slate,5)}${rect(x-26,433,52,6,'#edb948')}
          ${rect(x-32,457,64,9,'#735b4f',4)}${rect(x-35,462,70,5,'#eee5cb')}
          ${rect(x-40,179,80,13,'#67292a')}${rect(x-39,170,78,13,lit)}
          ${rect(x-31,193,62,12,'#f34527')}
          ${rect(x-11,194,22,20,'#78251d',3)}${circle(x,204,7,'#f5bb42')}
          ${rect(x-15,251,30,108,'#f4bd59',2)}${rect(x-12,253,24,104,'#fcf1cd')}
        `).join('')}
        ${rect(353,228,14,201,lit)}${rect(348,428,25,28,slate)}
      </g>`).join('')}
      ${[-318,-137,137,318].map(x=>times(3,i=>circle(x,278+29*i,6,'#b63b25'))).join('')}
      ${path('M-403 110Q0 151 403 110L352 171H-354Z','#66272b')}
      ${times(23,i=>{
        const x=(i-11)*31,y=131-13*Math.pow((i-11)/11,2);
        return rect(x-9,y,18,29,'#b52a20')+rect(x-11,y+23,22,8,'#ff753f')+rect(x-7,y+4,14,11,'#fff4cb',1);
      })}
      ${rect(-369,162,738,12,red)}${rect(-369,162,738,4,'#ff8449')}
      ${times(11,i=>rect((i-5)*63-7,165,14,9,'#852f25')+circle((i-5)*63,169,3,'#ffd45a'))}
      ${path('M-431 39Q-361 67-285 28L-263 12H263L285 28Q361 67 431 39L411 117Q226 147 0 143Q-226 147-411 117Z','#1c3346')}
      ${path('M-439 66Q-344 75-271 10H271Q344 75 439 66L411 105Q257 139 0 134Q-257 139-411 105Z','url(#tile)')}
      ${times(55,i=>{
        const f=(i-27)/27;
        return line('M'+(f*269)+' 16L'+(f*409)+' '+(126-23*f*f),'#304a5e',7)+line('M'+(f*269-2)+' 17L'+(f*409-3)+' '+(124-23*f*f),'#89b1bf',2.7);
      })}
      ${line('M-438 69Q-334 106 0 105Q334 106 438 69','#1a3043',11)}
      ${line('M-438 63Q-334 100 0 99Q334 100 438 63','#7ca0af',6)}
      ${line('M-424 103Q-269 140 0 134Q269 140 424 103','#2a4257',17)}
      ${line('M-425 97Q-269 134 0 128Q269 134 425 97','#9dbecc',4)}
      ${times(61,i=>{
        const f=(i-30)/30;return circle(418*f,136-28*f*f,6.7,slate)+circle(418*f-1,134-28*f*f,3.2,'#7593a0');
      })}
      ${line('M-283 6Q-221 17 0 14Q221 17 283 6','#233649',19)}
      ${line('M-283 0Q-221 11 0 8Q221 11 283 0','#678e9e',6)}
      ${[-1,1].map(s=>`<g transform="scale(${s} 1)">
        ${path('M267 14Q299 4 296-16L307-10 304 1 322-8Q313 18 294 26L279 25Z','#294256')}
        ${line('M282 13Q303 11 315-4','#7393a4',5)}
        ${path('M263 22Q348 91 442 61L450 39Q368 83 279 14Z','#344a5c')}
        ${line('M278 14Q380 83 452 37','#7395a2',5)}
        ${circle(423,85,13,'#24394b')}${circle(423,85,8,'#f8b63f')}${circle(423,85,4,'#fff4bf')}
      </g>`).join('')}
      ${rect(-35,80,70,103,'#722513',4)}${rect(-31,82,62,97,'url(#metal)',3)}
      ${rect(-25,88,50,85,'#173e43')}${times(3,i=>circle(0,107+i*23,7,'#ffe07e'))}
      ${lamp()}
    </g>`;
  }
  function lamp() {
    return `<g>
      ${rect(-12,179,24,37,'#37232b')}${rect(-61,192,122,27,'#212534',5)}
      ${rect(-55,194,110,6,'#e8b447')}
      ${path('M-53 206C-126 219-116 385-58 405Q0 421 58 405C116 385 126 219 53 206Z','url(#redSilk)','stroke="#621c23" stroke-width="4"')}
      ${times(26,i=>{
        const f=(i-12.5)/13;
        const x=104*Math.sqrt(1-f*f*.57);
        return line(`M-${x} ${216+i*7.3}q${x} ${f*15} ${2*x} 0`,'#932126',1.9);
      })}
      ${path('M-83 238Q-104 290-86 353Q-90 275-73 240Z','#ff9371')}
      ${rect(-63,398,126,19,'#22212a',5)}${rect(-57,415,114,23,'url(#metal)',5)}
      ${rect(-50,435,100,8,'#935121',4)}${circle(0,427,14,'#ffc857')}${circle(0,427,9,'#a75a22')}${circle(0,427,5,'#ffe097')}
      ${times(6,i=>circle(-43+i*17,406,3,'#f5c662'))}
      <g fill="none" stroke-linecap="square" stroke-linejoin="round">
        <g stroke="#fff2ce" stroke-width="13">
          <path id="lanternStrokes" d="M-28 227L28 225M-43 242L-41 257M-40 241L42 238 39 251M-1 230L-1 263M-26 250L-14 249M-26 261L-14 260M13 249L23 248M13 260L24 259M-30 272L-28 304M-25 272L31 270 28 302M-23 288L26 286M-26 302L28 301M0 277L0 301M-44 324L-41 368-46 386M-41 324L-9 322-10 355-38 357M-38 341L-14 339M11 323L10 355M13 323L43 321 42 380Q42 390 24 383M13 339L39 337M13 354L38 353"/>
        </g>
        <use href="#lanternStrokes" stroke="#201c22" stroke-width="9"/>
      </g>
    </g>`;
  }
  function marketSign(){
    return `<g transform="translate(0 -5)">
      ${[-1,1].map(s=>rect(217*s-12,-286,24,289,'url(#column)')+rect(217*s-16,-30,32,34,'#263c4c',4)+use('lamp',s*190,-225,1.35)).join('')}
      ${rect(-273,-284,546,20,'#a22b26')}${rect(-273,-284,546,9,'#ff6338')}
      ${rect(-167,-355,334,100,'#b62c19',10)}${rect(-160,-349,320,88,'#ffe298',7)}
      ${rect(-154,-343,308,76,'#ce2c24',5)}
      ${times(3,i=>use('sakura',(i-1)*66,-306,1.65))}
      ${use('sakura',-125,-306,1.12)}${use('sakura',125,-306,1.12)}
      ${[-1,1].map(s=>use('bouquet',207*s,-302,.59)+use('bouquet',259*s,-324,.44)).join('')}
      ${times(9,i=>use('lamp',i*42-168,-218+23*Math.sin(i/8*Math.PI),.83))}
      ${line('M-217-252Q0-163 217-252','#6e3c33',3)}
    </g>`;
  }
  function boat(){
    return `${path('M-157-18H158L123 3H-119Z','#254762')}
      ${path('M-134-22L-110-53H71L136-22Z','#fffadf')}
      ${times(10,i=>rect(-104+i*20,-47,16,17,'#4986aa',3))}
      ${rect(-135,-25,271,7,'#e84538')}${rect(-94,-66,138,11,'#f8fff6',4)}
      ${line('M-130 4H108M-162 9H0M-196 1H-151','#deffff',4)}`;
  }
  return {definitions, times, rng, use, rect, circle, path, line, gradient};
})();
