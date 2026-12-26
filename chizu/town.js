'use strict';
// 道は画面の広さに合わせ、建物は縦横比を保って足元から配置する。
const town = (() => {
  const {definitions,times,rng,use,rect,circle,path,line,gradient}=artwork;
  const tag=(x,y,s,body,angle=0)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${body}</g>`;
  const oval=(x,y,w,h,c='#8c643b',a=.22)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" opacity="${a}"/>`;
  const pair=fn=>[-1,1].map(fn).join('');
  const roof=(x,y,w,h)=>tag(x,y,w/200,`<g transform="scale(1 ${h*200/(w*50)})">
    ${path('M-100 -25Q-74 -25 -49 -49H49Q74 -25 100 -25L94 -8Q0 9 -94 -8Z','#233e53')}
    ${path('M-99 -27Q-67 -28 -51 -50H51Q67 -28 99 -27L94 -14Q0 1 -94 -14Z','url(#tile)')}
    ${times(29,i=>{const u=(i-14)/14;return line(`M${51*u} -48L${u*94} ${-7-u*u*8}`,'#28445f',2.6)+line(`M${51*u-1} -48L${u*94-1} ${-8-u*u*8}`,'#9bbeca',.95)})}
    ${line('M-99 -28Q-79 -16 -51 -49M99 -28Q79 -16 51 -49M-55 -50Q0 -46 55 -50','#19374d',5)}
    ${line('M-99 -30Q-79 -18 -51 -51M99 -30Q79 -18 51 -51M-55 -52Q0 -48 55 -52','#92b5c4',2.4)}
    ${line('M-98 -13Q0 4 98 -13','#203d52',6)}${line('M-97 -15Q0 2 97 -15','#8eafbb',2)}
    ${pair(k=>circle(k*93,-15,2,'#ffce54'))}</g>`);
  function temple(){
    return oval(2,0,102,10)+rect(-87,-14,174,15,'#926659')+
      rect(-82,-69,164,56,'#82332a')+times(7,i=>rect(-76+i*22,-63,19,39,'#ffe1a7')+
        rect(-75+i*22,-55,17,29,'#603129')+times(3,j=>rect(-73+i*22+j*5,-51,2,20,'#b76436')))+
      times(8,i=>rect(-81+i*22,-65,8,53,'url(#column)')+rect(-81+i*22,-21,8,8,'#203b4e'))+
      rect(-88,-70,176,13,'#af2921')+rect(-90,-63,180,4,'#ff7841')+
      times(19,i=>rect(-84+i*9,-70,5,6,'#ffe7b6'))+
      rect(-74,-100,148,29,'#b53e28')+roof(0,-66,224,65)+roof(0,-56,216,28)+
      path('M-46 -57Q-24 -60 0 -81Q24 -60 46 -57Z','#f44826')+
      path('M-30 -60L0 -76L30 -60Z','#ffdb84')+line('M-46 -57Q-24 -60 0 -81Q24 -60 46 -57','#1b3d56',7)+
      line('M-46 -59Q-24 -62 0 -83Q24 -62 46 -59','#a4c2cb',2)+
      rect(-8,-65,16,20,'#ffcc59',1)+rect(-6,-63,12,16,'#193c46')+circle(0,-55,3,'#f6c752')+
      use('lamp',0,-33,.59)+pair(s=>use('lamp',s*45,-37,.42)+rect(s*60-27,-25,54,6,'#f45731')+rect(s*60-27,-24,54,1.6,'#ffc049'))+
      times(6,i=>rect(-30-i*3,-17+i*3.4,60+i*6,3.7,i%2?'#c4b5a2':'#fff5d3'))+
      pair(s=>line(`M${s*32} -19l${s*16} 19`,'#f14726',4)+circle(s*32,-21,2.5,'#ffcc4e'));
  }
  function pagoda(){
    return oval(0,1,40,6)+rect(-28,-7,56,8,'#af8060')+
      times(5,i=>tag(0,-5-i*22,1-i*.069,rect(-24,-24,48,23,'#b6271f')+
        rect(-20,-17,40,14,'#ffe3b1')+times(5,j=>rect(-22+j*10,-17,4,15,'#e53a20'))+
        rect(-26,-5,52,3,'#ff7031')+roof(0,-13,84,i===4?36:18)))+
      line('M0 -127v-39','#b46e26',3)+times(9,i=>circle(0,-133-2.8*i,4-i*.15,'#ffbf36'))+
      circle(0,-162,3,'#ffe468');
  }
  function amusement(){
    const track='M-97 -6C-71 -50 -61 -107 -22 -83S6 -22 47 -30Q74 -33 98 -61';
    return oval(0,0,115,13)+
      times(13,i=>{const x=-91+15*i,y=-[15,42,66,82,85,78,62,40,33,30,31,38,53][i];return line(`M${x} -5V${y}l15 ${-y-5}M${x} -5l15 ${y+5}`,'#49869e',3.1)+line(`M${x-1} -5V${y}`,'#fff8dc',1.5)})+
      line(track,'#ab412e',9)+line(track,'#ff7952',5)+line(track,'#fff3a9',2)+
      tag(-35,-88,1,times(3,i=>rect(i*13-20,-8,12,9,'#ffe13a',2)+circle(i*13-15,1,2.5,'#273e4b')+rect(i*13-19,-6,9,2,'#ff613a')),7)+
      pair(s=>tag(s*60,-4,1,rect(-13,-50,26,49,'#ffb83e')+rect(-10,-49,6,46,'#fff1c3')+rect(3,-49,6,46,'#fff1c3')+
        line('M0 -56v-37','#98593d',2)+path('M0 -93l24 5-24 7Z','#fa4541')+
        path('M-21 -49Q-8 -57 0 -77Q8 -57 21 -49Z','#ed3934')+path('M-8 -49L0 -77 8 -49Z','#fffae4')+
        rect(-20,-51,40,6,'#f1652a',3)+circle(0,-76,3,'#ffdb5a')))+
      rect(-46,-26,92,26,'#d04c32')+rect(-37,-20,74,20,'#5b3d46')+
      path('M-48 -19V-33Q0 -68 48 -33V-19Z','#ff6436','stroke="#a4352b" stroke-width="3"')+
      path('M-43 -22V-31Q0 -60 43 -31L43 -22Z','#ffed96')+
      times(3,i=>use('sakura',(i-1)*18,-32,.56))+
      times(6,i=>rect(-37+13*i,-18,9,3,'#ffc845',1))+
      tag(67,1,1,oval(3,0,31,5)+rect(-13,-25,40,21,'#fffdf3',9)+pair(k=>circle(6+k*13,-4,6,'#263747')+circle(-10+k*12,-37,7,'#25364a'))+
        oval(-10,-24,19,17,'#fffef5',1)+pair(k=>oval(-10+k*8,-24,5,6,'#283541',1)+circle(-11+k*8,-25,1.4,'white'))+oval(-10,-18,3,2,'#1c3141',1));
  }
  function theater(){
    return oval(0,0,96,10)+rect(-75,-78,150,78,'#8d3833')+
      rect(-72,-78,144,39,'#ffedb4')+times(18,i=>rect(i*8-71,-76,4,36,'#cd5536'))+
      roof(0,-72,170,24)+rect(-63,-48,126,48,'#442e3b')+
      times(6,i=>rect(-60+i*20,-28,18,21,'#176580',2)+circle(-51+i*20,-19,4,'#fff1bc'))+
      times(11,i=>use('lamp',i*13-65,-39,.36))+
      rect(-75,-69,150,22,'#e83626',4)+rect(-72,-67,144,17,'#fff8d9',3)+
      times(7,i=>circle((i-3)*17,-58,4,'#d84a29'))+pair(k=>tag(k*66,0,1,rect(-6,-32,12,32,'#ffcd69')+rect(-5,-31,10,25,'#fffce7')+
        circle(0,-19,3,'#c13020')+use('lamp',k*14,-21,.64)))+
      pair(k=>tag(k*83,0,1,line('M0 0v-67','#70483d',2.5)+rect(-7,-64,14,44,k>0?'#147d83':'#f84e3e')+use('sakura',0,-45,.45),k*5));
  }
  function skyline(w,h){
    const s=Math.min(1.1,h/107,w/629);
    const y=h+5;
    const rand=rng(61);
    return rect(0,0,w,h,'url(#sunny)')+
      use('cloud',w*.06,h*.68,w/1530,h/312)+use('cloud2',w*.94,h*.57,w/1620,h/306)+
      use('cloud2',w*.48,h*.85,w/1460,h/318)+
      use('bird',w*.26,h*.34,.43*s)+use('bird',w*.28,h*.27,.28*s)+
      times(Math.ceil(w/30),i=>{
        const x=i*30,t=(8+rand()*17)*s;
        return rect(x,y-t,29,t,i%3?'#a4d4e3':'#cbdcdb')+
          times(4,j=>rect(x+3+j*6,y-t+3,3,5,'#83bdd4'));
      })+use('tower',w*.82,y,.17*s)+use('pagoda',w*.12,y,.43*s)+
      pair(k=>use('cherryTree',k===1?w-6:6,h+32*s,.24*s)+use('leaf',k===1?w-68*s:68*s,h+6*s,.58*s,.23*s)+
        use('bouquet',k===1?w-30*s:30*s,h+8*s,.46*s,.32*s));
  }
  function bench(){
    return oval(0,0,55,6)+pair(k=>line(`M${k*31} -2v-26`,'#425269',5))+
      rect(-42,-31,84,9,'#a65031',2)+rect(-42,-31,84,6,'#ec974e',2)+rect(-42,-20,84,5,'#d57735',2)+
      rect(-45,-12,90,7,'#9e4f2d',2)+path('M-39 -16H39L45 -10H-45Z','#ffc16a');
  }
  function park(){
    return oval(0,0,95,11,'#75b954',.65)+use('greenTree',-15,-13,.21)+use('cherryTree',-56,-4,.265)+use('cherryTree',53,-13,.246)+
      use('seat',2,1,.69)+pair(k=>use('leaf',k*57,-6,.24,.12)+times(4,i=>use('sakura',k*(36+i*10),-6-i%2*6,.34)));
  }
  function bridge(){
    return oval(0,9,140,10,'#137aa0',.32)+
      times(3,i=>path(`M${-141+94*i} -17h94V5h-7q-40-29-80 0h-7Z`,'#bd3428'))+
      times(4,i=>rect(i*94-149,1,16,11,'#756c63',2)+rect(i*94-150,2,18,4,'#afa590',1))+
      rect(-148,-19,296,7,'#fb4b30')+rect(-148,-18,296,2,'#ff9361')+
      times(46,i=>rect(i*6.4-145,-28,2.5,10,'#c62e26'))+rect(-148,-29,296,3,'#f94527')+
      times(7,i=>rect(-145+i*48,-34,4,16,'#ae3728')+circle(-143+i*48,-34,2.8,'#ffca5d'));
  }
  function house(i){
    const walls=['#ffe0ab','#fff0ce','#ffc89a','#ffe7ac','#fffae5'];
    const tiles=['#567e95','#dd6f49','#428d8c','#627b9a','#dc9660'];
    const c=tiles[i],shade=['#325772','#aa4330','#206762','#405873','#b96d40'][i];
    return oval(3,1,35,5,'#966336',.19)+rect(-26,-33,51,33,walls[i])+path('M25 -33l10 -6v32L25 0Z','#ca8d59')+
      rect(-26,-30,51,5,'#db965f')+rect(-8,-18,13,18,'#9a5135')+
      pair(k=>rect(k*16-6,-20,11,11,'#6e5852')+rect(k*16-5,-19,9,8,'#9cd9dc')+rect(k*16-1,-19,1.6,8,'#795750'))+
      path('M-32 -27L-16 -47H29L40 -35L29 -27Z',c)+path('M29 -27L29 -47L40 -35Z',shade)+
      line('M-32 -27H29L40 -35M-18 -47H30',shade,3.5)+line('M-17 -48H30','#fffbde',1.7)+
      times(8,j=>line(`M${-16+j*6} -45L${-28+j*7.7} -30`,shade,1.6))+
      (i%2?rect(-25,-23,50,4,'#dc512e')+times(6,j=>rect(-24+j*8,-23,4,4,'#fff3c9')):'');
  }

  function symbols(){
    const parts={mainHall:temple(),pagoda:pagoda(),amusement:amusement(),theater:theater(),seat:bench(),park:park(),bridge:bridge(),
      stalls:use('stall',-151,0,.91)+use('buns',151,0,.91)+use('nakamise',0,0,.84)};
    return definitions()+'<defs>'+Object.entries(parts).map(([id,v])=>`<g id="${id}">${v}</g>`).join('')+
      times(5,i=>`<g id="home${i}">${house(i)}</g>`)+gradient('water',['#70d9eb','#4bbfdf','#36abdd','#61d7ec'])+
      gradient('lawn',['#b6dd71','#bde879','#d4ef89','#a6d761'])+gradient('sunny',['#45b4f9','#88deff','#e3faff'])+'</defs>';
  }
  const scenery=symbols();
  function postcard(id){
    const sizes={mainHall:.76,gate:.194,amusement:.96,theater:.94,stalls:.29,pagoda:.60,bridge:.97,street:.34};
    // 札の挿絵は既存の風景と意匠を使う。現地の写真とは区別する。
    const vignette={
      street:use('stall',129,115,.28)+use('tea',223,115,.28),
      bridge:rect(0,93,350,30,'url(#water)')+use('bridge',175,100,.92),
      gate2:use('lamp',175,62,1.85)+pair(k=>use('lamp',175+k*65,61,1.04)),
      shrine:rect(116,26,9,88,'#d9472c')+rect(225,26,9,88,'#d9472c')+
        rect(102,39,146,8,'#fa5634')+rect(96,22,158,11,'#ec4928')+
        line('M91 18Q175 26 259 18','#173f55',8)+rect(166,31,18,24,'#f7b541'),
      info:use('home1',175,112,1.54)+circle(205,74,23,'#0780ca')+circle(205,63,3.5,'white')+rect(202,70,6,17,'white',2)
    };
    return rect(0,0,350,123,'url(#sunny)')+use('cloud',20,54,.3)+use('cloud2',320,62,.32)+
      rect(0,88,350,36,'#b6e680')+rect(0,105,350,20,'#ffe5ac')+
      pair(k=>use('home1',175+122*k,98,.82)+use('greenTree',175+k*116,109,.19)+use('cherryTree',175+k*158,118,.285))+
      (id==='mainHall'?use('pagoda',76,108,.56):'')+(vignette[id] || use(id,175,113,sizes[id]));
  }
  function draw(w,h,top,bottom){
    const rand=rng(82), range=bottom-top;
    const slim=Math.min(1,Math.max(0,(1.42-w/h)/.77));
    const mix=(a,b)=>a+(b-a)*slim;
    const size=Math.min(w/mix(1200,690),range/mix(580,785));
    const x=u=>u*w, y=v=>top+v*range;
    const pt=(u,v)=>x(u)+' '+y(v);
    const pos=(a,b,c,d)=>({x:x(mix(a,c)),y:y(mix(b,d))});
    const pins={
      amusement:pos(.144,.192,.203,.174),mainHall:pos(.46,.06,.588,.065),
      street:pos(.308,.372,.195,.394),theater:pos(.177,.57,.175,.607),
      stalls:pos(.46,.423,.502,.451),gate:pos(.46,.668,.449,.731)
    };
    const foot=pos(.607,.969,.632,.976);
    pins.mainHall.y=Math.max(top+24,pins.mainHall.y);
    pins.street.y=Math.max(pins.amusement.y+47,pins.street.y);
    pins.theater.y=Math.max(pins.street.y+47,pins.theater.y);
    pins.stalls.x=Math.max(pins.stalls.x,Math.min(w*.654,pins.street.x+116));
    if(w<h && range<348){
      const gap=Math.max(46,range*.14);
      pins.theater.y=Math.max(pins.street.y+gap,y(.585));
      pins.stalls.y=pins.theater.y-gap;
      pins.gate.y=pins.theater.y+gap;

    }
    if(w<430) pins.gate.x=Math.max(pins.gate.x,Math.min(w*.48,160));
    const obj=(id,u,v,s)=>use(id,x(u),y(v),s*size);
    const tree=(u,v,s,pink=false)=>obj(pink?'cherryTree':'greenTree',u,v,s/356);
    const horizon=y(.121);
    const river=`M${pt(.93,.11)}C${pt(.98,.49)} ${pt(.67,.84)} ${pt(.706,1.29)}L${pt(.975,1.31)}C${pt(.836,.87)} ${pt(1.065,.51)} ${pt(.985,.11)}Z`;
    const bg=`<defs><clipPath id="stream"><path d="${river}"/></clipPath></defs>`;
    let art=bg+rect(0,0,w,h,'#bbe684')+rect(0,0,w,horizon+2,'url(#sunny)')+
      use('cloud',x(.05),horizon*.85,w/1450,horizon/400)+use('cloud2',x(.93),horizon*.73,w/1400,horizon/420)+
      use('cloud2',x(.255),horizon*.71,w/3100,horizon/840)+use('cloud',x(.658),horizon*.61,w/3550,horizon/1120)+
      use('bird',x(.259),horizon*.39,.40*size)+use('bird',x(.227),horizon*.47,.27*size)+use('bird',x(.715),horizon*.30,.38*size);
    // かすむ遠景と、川の向こうに見える塔
    const cityCount=Math.ceil(w/(31*size));
    art+='<g opacity=".73">'+times(cityCount,i=>{
      const a=i*w/cityCount,b=(19+rand()*45)*size,c=42*size;
      return rect(a+3,horizon-b-4*size,c*.51,b,'#c0dfdc')+rect(a,horizon-b,c,b+1,['#b3dae5','#fff1d0','#c3deed','#fbf3e5'][i%4])+
        rect(a+c*.59,horizon-b,c*.38,b,'#91c1d5')+times(4,j=>rect(a+3,horizon-b*(.91-j*.22),c*.38,b*.09,'#80b4cb'));
    })+'</g>'+use('tower',x(mix(.797,.859)),horizon+7,Math.min(size*.398,horizon/585))+
      rect(0,horizon,w,h-horizon,'url(#lawn)')+
      times(cityCount+1,i=>use(i%6===0?'bouquet':'leaf',i*w/cityCount,horizon+size*6,(.2+rand()*.17)*size,(.15+rand()*.13)*size));
    const lane=(d,sw,fill='#fff2bf')=>line(d,'#ddb576',sw*size+4)+line(d,'#fffcdf',sw*size+2)+line(d,fill,sw*size-2);
    const way=(u,v,a,b)=>`M${pt(u,v)}L${pt(a,b)}`;
    const curve=(u,v,a,b,c,d,e,f)=>`M${pt(u,v)}C${pt(a,b)} ${pt(c,d)} ${pt(e,f)}`;
    // ひと続きの参道。奥へ行くほど少し狭くする。
    const center=t=>mix(.46,.59-.19*t);
    const avenue=`M${pt(center(.18)-.085,.18)}L${pt(center(.879)-.117,.879)}L${pt(center(.879)+.117,.879)}L${pt(center(.18)+.085,.18)}Z`;
    art+=lane(curve(-.02,.455,.231,.526,.58,.358,.932,.408),30)+
      lane(curve(-.1,.774,.281,.655,.481,.758,.915,.579),36)+
      lane(curve(.055,.161,.181,.38,-.06,.715,.119,1.29),28)+
      lane(way(.322,.17,.185,1.3),26)+lane(way(.588,.166,.697,.885),30)+
      lane(way(-.02,.302,.89,.226),20)+lane(way(-.03,.613,.427,.526),17)+
      lane(way(.057,.92,.447,.80),18)+lane(way(.4,.833,.34,1.30),53)+
      lane(curve(.835,.166,.91,.416,.54,.985,.608,1.304),24)+
      lane(curve(-.02,.98,.226,.864,.48,.965,.854,.815),56,'#ffdf9c')+
      lane(way(.323,.385,.449,.353),23)+lane(way(.393,.25,.837,.55),18)+
      path(avenue,'#ffebbd','stroke="#fffade" stroke-width="5"');
    art+=line(river,'#74b555',24*size)+line(river,'#fff4ca',18*size)+line(river,'#b79568',5*size)+path(river,'url(#water)')+
      '<g clip-path="url(#stream)">'+times(166,i=>{
        const cx=x(.68+rand()*.36),cy=y(.14+rand()*1.14);
        return line(`M${cx} ${cy}h${(6+rand()*38)*size}`,['#c4f8f5','#8be6ef','#5fcfef','#fffde8'][i%4],(1+rand()*2)*size)
      })+'</g>';
    // 河岸、船、橋
    art+=times(6,i=>use(i%4?'leaf':'bouquet',x(.87+i*.031),horizon+5*size,.22*size,.19*size));
    art+=tag(x(.849),y(.836),w/1075,use('bridge',0,0),-7)+
      tag(x(.892),y(.599),mix(.382,.347)*size,use('ferry',0,0),-9)+
      tag(x(.807),y(1.021),.49*size,use('ferry',0,0),6);
    // 路地の小さな家には屋根と軒下の影を一軒ずつ。
    function block(u,v,n,step,s,dy=0){
      return times(n,i=>obj('home'+Math.floor(rand()*5),u+i*step,v+i*dy,s*(.85+rand()*.2)));
    }
    art+=block(-.009,.229,5,.061,.88,-.006)+block(.615,.215,5,.055,.82,.007)+
      block(-.023,.407,2,.061,.88)+block(.286,.425,2,.054,.8,-.01)+
      block(.008,.593,6,.061,.88,-.013)+block(.291,.669,2,.058,.78,-.004)+
      block(-.013,.846,3,.056,.84,-.011)+block(.262,.868,2,.06,.9,-.013)+
      block(.566,.601,3,.052,.77,-.004)+block(.69,.721,2,.044,.71,-.023)+
      block(.004,1.097,5,.065,1.07,-.009)+block(.95,.975,2,.067,.97)+
      block(.928,1.11,3,.058,.97,-.007);
    art+=times(152,i=>{
      const u=rand(),v=.18+rand()*1.06;
      if(u>.75&&u<.97||Math.abs(u-center(v))<.13)return '';
      return tag(x(u),y(v),size*(rand()*.56+.39),i%5?line('M-4 -4L-2 0M1 -1l3 -6','#87be4e',2.3):use('sakura',0,0,.31));
    });
    const copses=[[.002,.36,92,1],[.045,.322,64],[.095,.246,49],[.205,.236,52,1],[.255,.303,63],[.254,.441,68,1],
      [.317,.249,62],[.344,.336,78],[.37,.35,63,1],[.545,.289,70,1],[.576,.344,68],[.636,.278,48],
      [.68,.218,52,1],[.769,.253,48],[.824,.289,52,1],[.864,.226,57],[.881,.388,56,1],[.851,.436,74],
      [.022,.518,55],[.118,.537,47,1],[.241,.522,48],[.309,.511,57],[.339,.591,62,1],
      [.027,.707,84,1],[.062,.727,67],[.282,.752,55],[.32,.809,77,1],[.354,.866,48],
      [.068,.858,63],[.139,.903,54,1],[.213,.881,65],[.025,1.001,77],[.251,1.056,69,1],
      [.606,.501,64],[.571,.556,49,1],[.691,.573,56],[.75,.563,50,1],[.784,.581,81,1],[.819,.523,50],
      [.588,.709,61],[.621,.684,57,1],[.737,.751,63,1],[.77,.669,44],[.684,.795,54],[.713,.818,58,1],
      [.68,.988,51],[.631,1.11,93,1],[.666,1.145,52],[.995,.744,78],[.979,.79,76,1],[.936,1.02,71],[.985,1.011,89,1]];
    art+=copses.filter(([u,v])=>Math.abs(u-center(v))>.071).map(([u,v,s,p])=>tree(u,v,s,p)).join('');
    const place=(id,end,ratio)=>use(id,pins[id].x,y(end),ratio*size);
    art+=obj('pagoda',mix(.313,.348),mix(.373,.312),mix(1,.632))+
      place('amusement',mix(.414,.35),mix(1.02,1.12))+
      place('theater',mix(.82,.794),mix(1.09,1.04))+
      obj('park',mix(.71,.77),mix(.508,.52),mix(1.12,1.02));
    // 石畳と、左右に向き合う仲見世の店先。
    art+=times(18,i=>{
      const t=.31+i*.033, mid=x(center(t)),dy=y(t),a=(.04+.016*t)*w;
      return line(`M${mid-a} ${dy}h${2*a}`,'#ecc895',1.1*size)+line(`M${mid-a} ${dy+1}h${2*a}`,'#fff8d8',1.25*size)+
        line(`M${mid+(i%2-.5)*a} ${dy}v${.033*range}`,'#eac992',1*size);
    });
    art+=place('mainHall',mix(.36,.306),mix(1.02,1.17));
    art+=times(4,i=>{
      const t=mix(.455,.411)+i*mix(.078,.08);
      return pair(k=>{
        const px=x(center(t)+k*mix(.084,.106));
        const s=Math.min(.286*size,w*.134/336)*(.88+i*.05);
        return oval(px,y(t),159*s,26*s)+use(['tea','stall','fan','buns'][(i+(k+1))%4],px,y(t),s,s*1.13);
      });
    });
    art+=use('nakamise',x(center(.62)),y(.646),Math.min(w*.00027,.266*size))+
      oval(pins.gate.x,y(.943),124*size,11*size)+place('gate',mix(.94,.944),mix(.25,.258));
    // 近くの枝と、画面の隅の花びら。
    art+=pair(k=>tag(k<0?0:w,h,size*mix(1,.79),use('leaf',0,-32,1.26)+use('leaf',-k*103,-9,.72)+
      use('bouquet',0,-101,.92)+use('bouquet',-k*66,-52,.63)+
      times(8,i=>use('sakura',-k*(85+rand()*106),-rand()*36,.53+rand()*.54))));
    art+=times(26,i=>tag(x(rand()),y(rand()*1.1),(.44+rand()*.49)*size,path('M0 0Q-10 -6 -4 -12L0 -10 2 -14Q9 -10 0 0',i%3?'#ffacb5':'#fff8ef'),rand()*360));
    return {art,pins,foot,size};
  }
  return {scenery,draw,postcard,skyline};
})();
