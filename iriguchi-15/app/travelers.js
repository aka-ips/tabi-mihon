'use strict';
// 300 × 400 の原画。足裏は y=396。部品の関節位置はこの座標系で扱う。
const hikers = (() => {
  const ink = '#412b35';
  const profiles = [
    { name:'男の子', id:'sora', light:'#1caeff', deep:'#087bdc', shade:'#0664ab', strip:'#244e78', sole:'#c64b32', pack:'#f99c26', sleeve:'#fff8df', cuff:'#198cce' },
    { name:'女の子', id:'hana', light:'#ff7968', deep:'#f34b52', shade:'#d13942', strip:'#be3444', sole:'#d43d3d', pack:'#24aa9d', sleeve:'#fff9db', cuff:'#ffbc53', flower:true }
  ];
  const group = (x,y,m,inner) => '<g transform="translate('+x+' '+y+') scale('+m+' 1)">'+inner+'</g>';
  function daisy(x,y,size) {
    return '<g transform="translate('+x+' '+y+') scale('+size+')" stroke="#793f32" stroke-width="2">'+
      '<path fill="#fffdf1" d="M-6-9C-23-27-32 2-11 3-32 18-5 30 0 11 10 32 31 11 11 3 34-3 14-27 6-9 9-29-10-29-6-9Z"/>'+
      '<circle r="7.6" fill="#ffbd20"/></g>';
  }
  function hairBack(g) {
    return g ? `
      <path d="M48 91Q41 121 39 157T19 195Q24 206 42 206L35 213Q68 236 102 211L206 213Q238 231 266 213L257 206Q273 208 282 195Q267 189 265 151T243 73L128 39Z" fill="#592e31"/>
      <path d="M52 114Q54 185 35 196Q68 202 71 161L72 202Q61 211 54 212Q85 217 103 201L190 206Q216 220 248 212L233 193Q246 202 269 196Q254 182 250 134Z" fill="#854137" stroke="none"/>
      <path d="M48 166q-3 19-12 22M58 181q-1 15-8 17M250 175q1 11 8 15" stroke="#bd6343" stroke-width="4" fill="none"/>
    ` : `
      <path d="M51 85Q41 111 53 148L40 172Q59 174 68 164L61 182Q79 187 90 173H208Q222 181 238 177L232 167Q245 172 254 166L244 149Q260 107 233 79Z" fill="#3b2930"/>
    `;
  }
  function bangs(g) {
    return g ? `
      <path d="M54 130Q40 42 144 46T245 141Q228 133 223 113L218 144Q198 126 196 91Q177 113 151 118L158 96Q128 117 113 117L119 99Q104 115 81 121L79 142Q72 136 67 119Z" fill="#633330"/>
      <path d="M68 111Q85 105 93 94M116 102Q132 97 141 85M158 105Q171 100 179 88M210 97Q213 108 217 112" fill="none" stroke="#a9563b" stroke-width="7"/>
    ` : `
      <path d="M49 123Q35 79 76 57L211 47Q260 62 246 137L232 124L228 143Q206 122 202 95Q188 110 161 118L169 98Q145 113 114 116L126 96Q111 105 85 108Q81 133 69 139L64 123Z" fill="#432929"/>
      <path d="M73 97L104 80M110 94L138 82M143 101L167 84M184 100L202 82" fill="none" stroke="#88503a" stroke-width="6"/>
    `;
  }
  function hat(g,id) {
    return g ? `
      <path d="M22 100C2 87 29 71 58 63Q69 8 132 7C186 2 235 24 245 67Q305 95 268 108Q249 113 229 107Q136 63 61 108Q35 112 22 100Z" fill="#ef9f36"/>
      <path d="M52 78Q60 7 139 7Q225 6 245 73L234 87Q145 53 52 88Z" fill="url(#${id}hat)"/>
      <path d="M69 51Q81 16 131 19M105 26L110 25" stroke="#fff5ad" stroke-width="7" fill="none"/>
      <path d="M80 43Q138 20 210 45M93 30Q143 12 200 35M61 56Q138 29 232 57" stroke="#df8e2d" stroke-dasharray="6 7" stroke-width="2.4" fill="none"/>
      <path d="M54 60Q153 26 239 61L246 81Q147 48 49 82Z" fill="#ec3e43" stroke-width="3"/>
      <path d="M67 63Q143 38 226 61" stroke="#ff8270" stroke-width="4" fill="none"/>
      <path d="M22 101Q3 93 25 79Q53 66 109 61Q198 53 257 77Q298 95 265 106Q177 69 65 97Q37 108 22 101Z" fill="#ffe482"/>
      <path d="M30 89Q66 74 108 73M126 71L154 71" stroke="#fffac3" stroke-width="6"/>
      <path d="M50 90Q147 60 250 93" stroke="#e69935" stroke-width="2.8" stroke-dasharray="5 7" fill="none"/>
      <path d="M79 57Q81 34 56 33Q55 56 79 57M84 61Q107 61 106 41Q86 38 84 61" fill="#64ad68" stroke-width="3"/>${daisy(79,61,1.07)}
    ` : `
      <path fill="url(#${id}hat)" d="M42 106C36 49 80 8 142 8Q227 9 244 76L231 95Q133 72 50 121Z"/>
      <path fill="#1455a1" d="M46 98Q62 58 107 54L137 20Q108 51 106 86L48 116Z" stroke="none"/>
      <path d="M99 81Q104 27 156 11M155 11Q202 19 209 65" fill="none" stroke="#174878" stroke-width="3"/>
      <path d="M60 72Q74 34 119 24M133 20L137 19" fill="none" stroke="#69d8ff" stroke-width="7"/>
      <ellipse cx="145" cy="10" rx="13" ry="6" fill="#1d73bc" stroke-width="3.5"/>
      <path d="M49 107Q102 64 219 67L246 81Q173 75 65 116Q42 128 49 107" fill="#134778"/>
      <path d="M96 88Q158 50 239 68Q276 78 271 90Q268 98 247 96Q169 79 96 91Z" fill="#30aefa"/>
      <path d="M116 83Q187 57 252 81" fill="none" stroke="#9de4ff" stroke-width="4"/>
      <circle cx="159" cy="45" r="21" fill="#fffce4" stroke-width="3.7"/>
      <path d="M145 51l11-15 8 10 5-6 5 11Z" fill="#208abb" stroke="none"/>
      <circle cx="168" cy="35" r="4" stroke="none" fill="#ffad26"/>
    `;
  }
  function head(p) {
    const g=p.flower;
    const eye = s => group(150+43*s,149,s,`
      <path d="M-11-24Q0-32 11-24" stroke="#603434" fill="none" stroke-width="4.1"/>
      <g class="blink">
        <ellipse cy="1" rx="9.5" ry="14" fill="#2b1c28" stroke="none"/>
        <path d="M-5 7Q1 13 5 7" stroke="#a35e3b" stroke-width="3.1" fill="none"/>
        <ellipse cx="${-s*3}" cy="-5" rx="3.4" ry="4" fill="white" stroke="none"/>
        ${g?'<path d="M6-8q6-1 7-6" fill="none" stroke-width="3.2"/>':''}
      </g>
      <ellipse cx="12" cy="20" rx="15" ry="8.3" fill="#ff9078" stroke="none" opacity=".74"/>
      <path d="M6 18l-2 4M14 18l-2 4M21 18l-2 4" stroke="#ee745f" stroke-width="2.2"/>
    `);
    return `<g class="head">
      ${hairBack(g)}
      <g class="face">
        ${[-1,1].map(s=>group(150+85*s,144,s,'<path d="M-1-12C20-34 37 7 9 15L-7 14" fill="#ffbd89"/><path d="M8-4Q16-8 15 3" stroke="#d97356" stroke-width="3.2" fill="none"/>')).join('')}
        <path d="M63 128Q60 64 151 63T238 135C239 148 245 163 232 179Q213 207 151 207Q100 208 77 187Q57 172 63 128Z" fill="url(#${p.id}skin)"/>
        <path fill="#ef9667" opacity=".6" stroke="none" d="M67 140Q74 98 116 126L121 119 153 127 176 115Q200 105 222 131L232 151 230 98 149 73 70 100Z"/>
        <g class="features">
          ${eye(-1)}${eye(1)}
          <path d="M149 159q-4 2 1 4" fill="none" stroke="#e78960" stroke-width="3"/>
          <path d="M134 174Q150 180 167 172Q165 193 151 193Q139 193 134 174Z" fill="#7c3035" stroke-width="3.8"/>
          <path d="M140 183Q152 177 162 183Q152 197 140 183" fill="#ff7f77" stroke="none"/>
          <path d="M138 176q13 5 25-1" fill="none" stroke="#fff9dc" stroke-width="2.5"/>
        </g>
      </g>
      ${bangs(g)}${hat(g,p.id)}
    </g>`;
  }
  function pack(p) {
    return `<g class="pack">
      <rect x="78" y="198" width="141" height="98" rx="27" fill="${p.pack}"/>
      <path d="M85 238Q69 233 69 254V275Q69 290 88 290H104L108 239Z" fill="${p.pack}"/>
      <rect x="74" y="233" width="23" height="35" rx="6" fill="#91e2f8" stroke-width="4"/>
      <rect x="78" y="225" width="15" height="10" rx="3" fill="#ffe6ae" stroke-width="3.6"/>
      <path d="M67 259h32l-2 30H79Q67 286 67 274Z" fill="${p.pack}" stroke-width="4.2"/>
      <path d="M81 265v14M88 265v14" stroke="white" opacity=".45" stroke-width="3"/>
    </g>`;
  }
  function torso(p) {
    return `<g class="shirt">
      <path d="M111 274L190 274 195 315 155 320 150 306 144 320 105 315Z" fill="#235184"/>
      <path d="M109 311l33 5M158 316l34-5" fill="none" stroke="#6897bb" stroke-width="6"/>
      <path d="M110 206Q149 189 190 206L198 286Q154 298 101 286Z" fill="${p.sleeve}"/>
      ${p.flower?`
        <path d="M118 207L133 206L135 222H165L169 206L182 207L189 239L210 308Q151 326 90 308L110 240Z" fill="#fc6157"/>
        <path d="M136 272L126 307M173 272L184 307" stroke="#d73d46" stroke-width="6"/>
        <path d="M100 300Q149 313 200 300" fill="none" stroke="#ffcba1" stroke-width="4"/>
        <circle cx="132" cy="229" r="4" fill="#ffda64" stroke-width="2"/>
        <circle cx="168" cy="229" r="4" fill="#ffda64" stroke-width="2"/>
      `:`
        <path d="M109 238H192M107 257H193M106 276H194" stroke="#208bd2" stroke-width="10"/>
        <path d="M109 206L108 280M189 210L190 282" fill="none" stroke="#50423a" stroke-width="17"/>
        <path d="M109 206L108 277M189 210L190 280" fill="none" stroke="#e58b22" stroke-width="9"/>
        <path d="M131 200Q153 222 174 200L188 202Q170 223 153 226L124 251 127 220 111 204Z" fill="#f84b38" stroke-width="3.6"/>
        <path d="M123 207l15 9" stroke="#ffac77" stroke-width="4"/>
      `}
      ${p.flower?`
        <path d="M109 207Q157 268 192 265" fill="none" stroke="#6d3524" stroke-width="12"/>
        <path d="M109 207Q157 268 192 265" fill="none" stroke="#ffd259" stroke-width="6"/>
        <g class="bag">
          <rect x="157" y="253" width="52" height="43" rx="15" fill="#f5a32c"/>
          <path d="M157 263Q156 250 170 250H195Q211 250 209 264Q187 282 157 263Z" fill="#ffe06b" stroke-width="3.7"/>
          ${daisy(184,271,.44)}
        </g>`:`
        <path d="M119 207L132 249H168L182 205" fill="none" stroke-width="5.2"/>
        <g class="bag">
          <rect x="121" y="242" width="58" height="39" rx="7" fill="#294965"/>
          <path d="M122 254L122 247Q122 242 128 242H138L142 236H158L163 242H174L178 246V254Z" fill="#c7d5d6" stroke-width="3"/>
          <circle cx="151" cy="262" r="14" fill="#a6c4cb" stroke-width="3.7"/>
          <circle cx="151" cy="262" r="9.4" fill="#1b4260" stroke-width="2.5"/>
          <circle cx="148" cy="258" r="3.6" fill="#91e8ff" stroke="none"/>
          <path d="M128 248h5" stroke="#fff7d5" stroke-width="3.7"/>
        </g>`}
    </g>`;
  }
  function leg(p,s) {
    return `<g class="leg">
      <path class="shin" stroke-width="31" fill="none"/>
      <path class="shin" stroke-width="21" stroke="#ffbc86" fill="none"/>
      <path class="sock" stroke-width="26" fill="none"/>
      <path class="sock" stroke-width="18" stroke="#fffbe4" fill="none"/>
      <path class="sockline" stroke-width="5" stroke="${p.cuff}" fill="none"/>
      <g class="boot">
        <path fill="${p.flower?'#f45746':'#2675aa'}" d="M-16-11Q-11-6 4-10L11-17Q19-18 20-9Q39-6 36 9L31 14H-17Q-22 6-16-11Z"/>
        <path d="M-16 4Q7 8 35 3L36 10Q36 16 28 16H-14Q-20 16-18 5Z" fill="#fff5d7" stroke-width="3.8"/>
        <path d="M13-8L8-4M21-5L17-1" stroke="#fff5d7" stroke-width="3.8"/>
      </g>
    </g>`;
  }
  function arm(p) {
    return `<g class="arm">
      <path class="reach" stroke-width="29" fill="none"/>
      <path class="reach" stroke="#ffc48c" stroke-width="19" fill="none"/>
      <path class="tee" stroke-width="37" fill="none"/>
      <path class="tee" stroke="${p.sleeve}" stroke-width="27" fill="none"/>
      <path class="trim" fill="none" stroke="${p.cuff}" stroke-width="5"/>
      <g class="hand" fill="#ffce9b" stroke-width="4.5">
        <path class="fist" d="M-5-10C-19-12-17 9-8 13Q5 20 13 8L15-2Q16-9 9-9Q3-15-5-10Z"/>
        <path class="palm" d="M-10 7Q-20-1-21-10Q-20-16-15-13L-11-8-12-22Q-10-30-5-25L-3-14-2-29Q2-35 6-28L6-14 10-25Q16-29 17-21L14-10 19-15Q25-15 22-7Q20 7 10 12" style="display:none"/>
      </g>
    </g>`;
  }
  function draw(p) {
    const id=p.id;
    return `<svg class="actor" viewBox="0 0 300 400" aria-hidden="true">
      <defs>
        <linearGradient id="${id}hat" x2=".25" y2="1"><stop stop-color="${p.flower?'#ffe98d':'#3fc6ff'}"/><stop offset="1" stop-color="${p.flower?'#ffb22c':'#076fce'}"/></linearGradient>
        <radialGradient id="${id}skin" cx=".48" cy=".64" r=".55"><stop stop-color="#ffe4bb"/><stop offset=".78" stop-color="#ffd2a1"/><stop offset="1" stop-color="#f6a975"/></radialGradient>
      </defs>
      <ellipse cx="147" cy="392" rx="100" ry="11.5" fill="#7a4538" opacity=".2"/>
      <ellipse cx="151" cy="392" rx="72" ry="7.8" fill="#623d36" opacity=".18"/>
      <g stroke="${ink}" stroke-width="5.3" stroke-linejoin="round" stroke-linecap="round">
        ${leg(p,1)}${leg(p,-1)}
        <g class="upper">${pack(p)}${arm(p)}${torso(p)}${arm(p)}${head(p)}</g>
      </g>
    </svg>`;
  }
  const cycle=.94, tau=2*Math.PI;
  const put=(el,v)=>el.setAttribute('transform',v);
  const move=(x,y)=>'translate('+x+' '+y+')';
  const rot=(d,x=0,y=0)=>'rotate('+d+' '+x+' '+y+')';
  const tween=(x)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t)};
  const pulse=(x,a,b)=>tween((x-a)/.48)*tween((b-x)/.46);
  function rig(svg,p){
    const node=n=>svg.querySelector('.'+n);
    const all=n=>Array.from(svg.querySelectorAll('.'+n));
    const upper=node('upper'), headNode=node('head'), face=node('face'), eyes=node('features'), lids=all('blink'), bag=node('bag'), packNode=node('pack');
    const limbs=(name)=>all(name).map(el=>{
      const parts={}; el.querySelectorAll('[class]').forEach(e=>(parts[e.getAttribute('class')]??=[]).push(e));
      return parts;
    });
    const legs=limbs('leg'), arms=limbs('arm'), shirt=node('shirt');
    const armLayers=all('arm');
    const d=(parts,key,path)=>parts[key].forEach(el=>el.setAttribute('d',path));
    const side=p.flower?1:-1;
    return (time,walking,hover)=>{
      const offset=p.flower?1.23:0, idle=time+offset;
      const phase=walking?time/cycle%1:0, swing=Math.cos(tau*phase), step=Math.cos(tau*phase*2);
      const bounce=walking?1+4.7*step:1.8*Math.sin(idle*2.8);
      const sway=walking?3*Math.sin(phase*tau):1.7*Math.sin(idle*1.9);
      const lookTime=(time+offset)%12;
      const look=walking?pulse(lookTime,1.4,4.6)-pulse(lookTime,7.2,9.6):pulse(idle%7,3.2,5.1);
      const wave=walking?pulse(lookTime,5,7.35):Math.max(.95*Number(hover),pulse(idle%6,.15,2.75));
      put(upper,move(sway,bounce)+rot(walking?2.5:0,150,300));
      put(packNode,move(walking?-19:0,walking?-step*2:0));
      put(shirt,walking?move(158+swing*2.3,0)+'scale(.88 1)'+move(-150,0):'');
      put(bag,rot(walking?swing*8:0,150,214));
      put(headNode,move(walking?6:0,walking?-1.45*step:0)+rot((walking?-3-7*look-2*wave:side*2.6+look*4)+Math.sin(idle*3)*1.5,150,190));
      put(face,move(walking?6+3*look:-side*2,-2*Math.abs(look)));
      put(eyes,move(walking?12+13*look:-side*(3+8*look),-4*Math.abs(look)));
      const blink=(idle+.5)%3.57;
      const open=Math.max(.065,Math.min(1,Math.abs(blink-.25)*13));
      lids.forEach(l=>put(l,'scale(1 '+open+')'));
      legs.forEach((leg,i)=>{
        const s=i?-1:1, f=(phase+i*.5)%1;
        // 落ち着いた接地と、膝を上げて靴を前に運ぶ遊脚を交互にする。
        const lift=walking&&f>.5?Math.sin(tau*(f-.5)):0;
        const hx=150+s*(walking?4:23)+sway, hy=303+bounce;
        const fx=walking?150+s*3+(f<.5?46-f*184:-46*Math.cos(tau*(f-.5))):150+s*33;
        const fy=380-23*lift;
        const kneeX=(hx+fx)*.5+(walking?7+lift*19:0),kneeY=hy+.5*(fy-hy)-lift*6;
        const line='M'+hx+' '+hy+' L'+kneeX+' '+kneeY+' '+fx+' '+fy;
        d(leg,'shin',line);
        const a=(kneeX-fx)/Math.max(1,fy-kneeY);
        d(leg,'sock','M'+(fx+a*20)+' '+(fy-20)+'L'+fx+' '+fy);
        d(leg,'sockline','M'+(fx+a*19-8)+' '+(fy-19-8*a)+'l16 '+(16*a));
        put(leg.boot[0],move(fx,fy)+rot(walking?lift*(12+23*Math.cos(tau*(f-.5))):0)+'scale('+(walking?1:s)+' 1)');
      });
      arms.forEach((arm,i)=>{
        const s=i?-1:1;
        const hi=(walking?s===1:s===side)?wave:0;
        const x=150+s*(walking?31:42), y=222;
        const dx=walking?s*(5-49*swing):s*(26+3*Math.sin(idle*3));
        const ex=x+dx*.62+s*13+(walking?-6:0)+s*hi*27, ey=y+33-19*hi-8*Math.abs(dx/55);
        const tx=x+dx+(walking?9:0), ty=y+65-(walking?dx*dx/112+8:0);
        const wx=tx+(150+s*122-tx)*hi, wy=ty+(188-ty)*hi;
        d(arm,'reach','M'+x+' '+y+'L'+ex+' '+ey+' '+wx+' '+wy);
        d(arm,'tee','M'+x+' '+y+'L'+(x*.34+ex*.66)+' '+(y*.34+ey*.66));
        const accentX=x*.2+ex*.8, accentY=y*.2+ey*.8, angle=Math.atan2(ey-y,ex-x);
        const u=10*Math.sin(angle),v=10*Math.cos(angle);
        d(arm,'trim','M'+(accentX-u)+' '+(accentY+v)+'l'+(u*2)+' '+(-2*v));
        put(arm.hand[0],move(wx,wy)+rot(hi*(10*s+22*Math.sin(time*13)))+'scale('+s+' 1)');
        // 手を振る時だけ、手のひらを髪より手前に描く。
        const layer=hi>.6?upper:armLayers[i];
        if(arm.hand[0].parentNode!==layer)layer.append(arm.hand[0]);
        arm.fist[0].style.display=hi>.6?'none':'';
        arm.palm[0].style.display=hi>.6?'':'none';
      });
    };
  }
  return {profiles,draw,rig,cycle};
})();
