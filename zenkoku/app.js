'use strict';
const get=id=>document.getElementById(id);
const pictures={
 go:'<path d="M9 5l7 7-7 7"/>',
 back:'<path d="M15 5l-7 7 7 7"/>',
 retry:'<path d="M4 10a8.3 8.3 0 0 1 14-4l2 3m0-5v5h-5m5 5a8.3 8.3 0 0 1-14 4l-2-3m5 0H4v5"/>',
 friends:'<circle cx="9" cy="7.4" r="3.5"/><path d="M2.7 20v-1a6.3 6.3 0 0 1 12.6 0v1zM15.7 4.5a3.4 3.4 0 0 1 .5 6.3M17.8 13.4q4.2 1.2 4 6.5h-3"/>',
 walk:'<g fill="currentColor" stroke-width="1"><path d="M4.1 10.3c-1.7-5 0-8.9 3-8.6 3.5.5 3.3 6.8 2.2 8.4zm.5 2.5 4.7-.2c.9 4.4-4.7 4.9-4.7.2zm10.1 3.3c-1.8-3.6-.5-9.1 2.2-9.4 3.4-.3 4.1 5.1 2.5 9.8zm0 2.4 4.2.4c-.2 4.6-5.2 3.9-4.2-.4z"/></g>',
 board:'<path d="M5 3.5h14q2 0 2 2v9L15 21H5q-2 0-2-2V5.5q0-2 2-2Z"/><path d="M14.4 20v-4.3q0-1.6 1.6-1.6h4M7.5 8h9M7.5 12H11"/>',
 pin:'<path d="M20 10c0 5.8-8 12-8 12S4 15.6 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
 camera:'<rect x="2" y="6" width="20" height="15" rx="3"/><circle cx="12" cy="13" r="4.3"/><path d="M7 6l2-3h6l2 3M18.5 9h.2"/>',
 bowl:'<path d="M2 11h20a10 9 0 0 1-20 0ZM8 21h8M7 8l12-6M12 8l10-3"/>',
 pencil:'<path d="M3 21l1.4-5.9L17.2 2.4q.8-.9 1.8 0l2.6 2.7q.9.9 0 1.7L8.9 19.5 3 21ZM14.6 5l4.4 4.4M5 15l4 4"/>',
 star:'<path d="m12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1Z"/>',
 ask:'<path d="M8 8a4 4 0 1 1 6 3.5q-2 1-2 2.5M12 17v.1"/><circle cx="12" cy="12" r="10"/>',
 gate:'<path d="M2 4q10 2 20 0l-1 3q-9 1.3-18 0zM4 11h16M7 8 6 21M17 8l1 13M12 8v3M4 21h4m8 0h4"/>',
 sweet:'<path d="m3 21 5-5"/><circle cx="17.6" cy="6.4" r="3.4"/><circle cx="12.9" cy="11.1" r="3.4"/><circle cx="8.2" cy="15.8" r="3.4"/>',
 ticket:'<path d="M3 6h18v4a2 2 0 0 0 0 4v4H3v-4a2 2 0 0 0 0-4zM15 7v1m0 3v2m0 3v1"/>'
};
const icon=name=>'<svg aria-hidden="true" class="icon" viewBox="0 0 24 24">'+pictures[name]+'</svg>';
document.querySelectorAll('[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i));

const doorPictures={
 map:'<path fill="#fff5ca" d="m6 16 17-7 18 7 17-7v39l-17 7-18-7-17 7z"/><path fill="#9fdc91" d="m8 36 15-8 17 8 16-7v17l-15 6-18-7-15 6z" stroke="none"/><path d="M23 10v37m18-30v35"/><path d="m12 25 8 6 13-7 13 10" fill="none" stroke="#fff" stroke-width="6"/><path fill="#fb6545" d="M48 34S36 23 36 16a12 12 0 0 1 24 0c0 7-12 18-12 18Z"/><circle cx="48" cy="16" r="4" fill="white"/>',
 together:'<path d="M5 53q27-12 54 0" fill="#a6d97a"/><g fill="#ffcf95"><circle cx="21" cy="21" r="10"/><circle cx="45" cy="21" r="10"/></g><path d="M9 18q2-15 13-13 11 1 12 13z" fill="#49b8fa"/><path d="M32 18q3-15 14-13 11 1 12 13z" fill="#ffcd56"/><path d="M12 47V36q9-9 18 0v11z" fill="#34a9ed"/><path d="M36 47V36q9-9 18 0v11z" fill="#fa7866"/><path d="m15 47-3 10m15-10 3 10m9-10-3 10m15-10 3 10M17 23h1m8 0h1m14 0h1m8 0h1" fill="none"/><path d="m29 39 4 5 4-5" fill="none"/>',
 quiz:'<path d="M7 39h39q-2 17-19 17T7 39Z" fill="#fa7960"/><path d="M5 38h44M21 59h14" fill="none"/><circle cx="54" cy="17" r="14" fill="#ffda5d"/><path d="M49 13a5 5 0 1 1 8 4q-4 2-4 5m0 5v.1" fill="none"/><path d="m13 32 9-15m5 15 10-12" fill="none" stroke="#b77836"/><g fill="#ffe8b0"><circle cx="24" cy="20" r="5"/><circle cx="20" cy="27" r="5"/><circle cx="36" cy="23" r="5"/><circle cx="32" cy="30" r="5"/></g>',
 trail:'<path d="M9 55q5-13 18-7t27-12" fill="none" stroke="#b5d58b" stroke-dasharray="3 6"/><g fill="#e19a53" transform="rotate(-18 22 23)"><path d="M13 28q-4-13 0-21 5-8 12-3 8 7 6 24zM14 34h16q2 11-8 11T14 34Z"/></g><g fill="#f7c66b" transform="translate(23 17) rotate(15 22 23)"><path d="M13 28q-4-13 0-21 5-8 12-3 8 7 6 24zM14 34h16q2 11-8 11T14 34Z"/></g>'
};
document.querySelectorAll('[data-door-art]').forEach(el=>el.innerHTML='<svg aria-hidden="true" viewBox="0 0 68 68" fill="none" stroke="#173f56" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+doorPictures[el.dataset.doorArt]+'</svg>');

let partner=0;
const people=[
 ['たび猫',1,'#ffe08a','#f17f36','#994434','#fff0c6',true,true],
 ['あるく雲',0,'#83deff','#1483d6','#493435','#d1eef8',true,false],
 ['花だより',1,'#ffb3cf','#df4984','#583134','#ffdeea',false,true],
 ['風まかせ',0,'#b1eb87','#2d9677','#805030','#e1f4cc',true,false],
 ['月うさぎ',1,'#d6baff','#9354be','#332c45','#ebdefe',false,false],
 ['おむすび',0,'#ff9e65','#ed4c35','#373044','#ffe5cc',false,true],
 ['空いろ',1,'#83deff','#1483d6','#493435','#d1eef8',true,false],
 ['ほし舟',0,'#b1eb87','#2d9677','#805030','#e1f4cc',false,true],
 ['ゆめ羽',1,'#d6baff','#9354be','#332c45','#ebdefe',true,false]
];
const townCounts=[6,7,5,4,3,8,6,9,4,5,3, 5,6,7,8,4,6,5,3,7,9,6,5,4,3,7,8,6,9];
tokyo.towns.forEach((t,i)=>t.count=townCounts[i%townCounts.length]);
document.querySelectorAll('[data-number]').forEach(el=>el.textContent=tokyo.selected.count);
let serial=0;
function portrait(i){
  const self=i===-1;
  const [,girl,top,deep,hair,ground]=self?['',partner,null,null,null,'#fff8e8']:people[i];
  const id='face'+(++serial);
  const src=hikers.draw({...hikers.profiles[girl],id});
  const doc=document.createElement('template');
  doc.innerHTML=src;
  const img=doc.content.firstElementChild;
  const head=img.querySelector('.head');
  const body=img.querySelector('.upper').parentNode;
  body.replaceChildren(head);img.setAttribute('viewBox','22 -7 256 256');img.removeAttribute('class');
  if(!self){
    const stops=img.querySelectorAll('linearGradient stop');
    stops[0].setAttribute('stop-color',top);stops[1].setAttribute('stop-color',deep);
    const colors={'#ef9f36':deep,'#ffe482':top,'#ec3e43':deep,'#df8e2d':deep,'#e69935':deep,'#1455a1':deep,'#30aefa':top,'#134778':deep,'#1d73bc':deep,'#3b2930':hair,'#432929':hair,'#592e31':hair,'#633330':hair};
    head.querySelectorAll('[fill],[stroke]').forEach(n=>{for(const a of ['fill','stroke'])if(colors[n.getAttribute(a)])n.setAttribute(a,colors[n.getAttribute(a)])});
    if(i===3||i===4)head.querySelector('.features').insertAdjacentHTML('beforeend','<g fill="none" stroke="#3f3845" stroke-width="6"><circle cx="107" cy="149" r="28"/><circle cx="193" cy="149" r="28"/><path d="M135 147q15-10 30 0M79 147l-18-6m160 6 18-6"/></g>');
    if(i===0||i===5)head.querySelectorAll('.blink').forEach(n=>n.innerHTML='<path d="M-11 3q11-19 22 0" fill="none" stroke-width="6"/>');
    if(i===2)head.querySelector('.features').insertAdjacentHTML('beforeend','<g fill="#b86141" stroke="none"><circle cx="104" cy="171" r="2.5"/><circle cx="114" cy="168" r="2.5"/><circle cx="123" cy="172" r="2.5"/><circle cx="179" cy="171" r="2.5"/><circle cx="189" cy="168" r="2.5"/><circle cx="199" cy="172" r="2.5"/></g>');
  }
  return '<span class="facePic" style="background:'+ground+'">'+img.outerHTML+'</span>';
}
function mapArt(str){
  return str.replace(/(id="|href="#|url\(#)([a-zA-Z0-9_-]+)/g,'$1atlas-$2');
}
document.querySelectorAll('[data-go]').forEach(btn=>btn.onclick=()=>{
  if(btn.closest('#journeyDoors')&&!buttonsReady)return;
  show(btn.dataset.go);
});
function drawSky(){
  const sky=get('panorama'),w=sky.clientWidth,h=sky.clientHeight;
  if(w&&h)sky.innerHTML='<svg width="100%" height="100%" viewBox="0 0 '+w+' '+h+'">'+mapArt(town.skyline(w,h))+'</svg>';
}
new ResizeObserver(drawSky).observe(get('panorama'));
let chosenFilter='';
function showPeople(){
  const group=get('faces');
  group.replaceChildren();
  people.slice(0,tokyo.selected.count).forEach(([name,,,,,,interest,meal],i)=>{
    if(chosenFilter==='interest'&&!interest||chosenFilter==='meal'&&!meal)return;
    const li=document.createElement('li');
    li.innerHTML=portrait(i)+'<span class="demoTag">見本</span>';li.append(name);group.append(li);
  });
  group.classList.toggle('fewer',!!chosenFilter);
  get('filterMsg').textContent=chosenFilter?'見本・'+(chosenFilter==='meal'?'食事を一緒にしたい人':'写真が好きな人')+'は'+group.childElementCount+'人':'みんな、どんなことを書いてる？';
  document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(chosenFilter===b.dataset.filter)));
}
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{chosenFilter=chosenFilter===b.dataset.filter?'':b.dataset.filter;showPeople()});
showPeople();

const kinds=['おすすめ','食事の相席','いっしょに歩く','質問'], symbols=['star','bowl','walk','ask'];

const sampleWords={
  "浅草": [
    "雷門の大きな赤いちょうちんを眺めてみたい。",
    "伝法院通りを訪ねたあと、相席で食事しませんか。",
    "吾妻橋の赤い欄干をたどって歩く仲間を探しています。",
    "宝蔵門の大きなわらじ、一緒に見てみませんか？"
  ],
  "上野": [
    "東京国立博物館の瓦屋根が気になっています。",
    "上野公園の並木道を歩いたら、食事の相席はいかが？",
    "不忍池のまわりを、ゆっくり歩きませんか。",
    "西郷隆盛像と犬、一緒に眺めたい人は？"
  ],
  "東京駅・丸の内": [
    "東京駅 丸の内駅舎の赤れんがを見に行こうかな。",
    "丸の内仲通りを歩いたあと、相席の仲間を募ります。",
    "皇居東御苑の石垣とお堀を、一緒に見て歩きたいです。",
    "東京駅 丸の内駅舎の丸い屋根、見てみたいですか？"
  ],
  "銀座・築地": [
    "白い壁と瓦屋根の歌舞伎座が、次の行き先の候補です。",
    "築地場外市場へ行きたいです。食事の相席もどうですか。",
    "浜離宮恩賜庭園の池と松を眺める散歩に誘います。",
    "築地本願寺の丸い屋根を見たい人、いますか？"
  ],
  "秋葉原・神田": [
    "朱色の門を目当てに、神田明神へ向かいたいです。",
    "万世橋を眺めてから、食事をご一緒できる方を募集。",
    "黒い壁の湯島聖堂を見に、連れ立って歩こうと思います。",
    "神田明神の門と社殿、どちらから見てみたいですか？"
  ],
  "渋谷": [
    "忠犬ハチ公像の座った姿を見つけたい。",
    "渋谷センター街のアーチをくぐったあと、相席しませんか。",
    "渋谷スクランブル交差点を一緒に渡ってみたいです。",
    "渋谷センター街のにぎやかな通り、歩きたい方は？"
  ],
  "原宿・表参道": [
    "森の中の木の鳥居。明治神宮に行ってみたくなりました。",
    "表参道のけやき並木を見て、食事の相席を相談したい。",
    "竹下通りの細い道を、仲間と歩いてみようかな。",
    "表参道の並木を眺めながら歩くのは好きですか？"
  ],
  "新宿": [
    "大きな木と芝生の新宿御苑が気になる行き先です。",
    "思い出横丁のちょうちんを見たら、相席で食事でも。",
    "ビルの間の花園神社へ歩く予定の仲間はいませんか。",
    "新宿御苑の広い芝生を眺めたい方、お話ししませんか？"
  ],
  "お台場": [
    "お台場海浜公園で砂浜から大きな橋を眺めたいな。",
    "日本科学未来館を訪ねたあと、食事を囲む相席の相談を。",
    "お台場海浜公園の砂浜を見に、一緒に足を運びましょう。",
    "日本科学未来館のガラス張りの建物、見に行きたい？"
  ],
  "芝・東京タワー": [
    "赤と白の東京タワーを、見上げてみたいと思っています。",
    "増上寺の朱色の門を見たら、食事の相席を募りたいです。",
    "芝公園の芝生から塔を見上げる散歩、ご一緒にどうぞ。",
    "東京タワーの赤と白、一緒に見上げてみませんか？"
  ],
  "押上・両国": [
    "東京スカイツリーが空へのびる姿を眺めたいです。",
    "両国国技館を訪ねたあと、相席の食事を相談しませんか。",
    "東京スカイツリーの足元で待ち合わせて歩きませんか。",
    "両国国技館の緑の大きな屋根、見てみたい人はいますか？"
  ]
};
Object.assign(sampleWords,{
  "後楽園": [
    "小石川後楽園の池を巡る古い庭園が気になります。",
    "東京ドームの丸い屋根を話題に、相席の仲間を探したい。",
    "庭園を歩くなら、小石川後楽園へ連れ立ちませんか。",
    "東京ドームの白い屋根を眺めるのはどうでしょう？"
  ],
  "谷中・根津": [
    "朱色の鳥居が続く根津神社を、行き先に選びたい。",
    "相席の相談もしながら、谷中銀座へ向かう仲間を募集。",
    "階段の下の谷中銀座、一緒に商店街を歩きたいな。",
    "根津神社の続く鳥居を見たい方はいらっしゃいますか？"
  ],
  "駒込・巣鴨": [
    "六義園なら、池と築山を眺めてみたいです。",
    "食事の相席仲間と、巣鴨地蔵通り商店街の話もしたい。",
    "旧古河庭園の洋館と庭を見ながら歩く方を募っています。",
    "とげぬき地蔵尊 高岩寺、商店街のお寺を見ませんか？"
  ],
  "池袋": [
    "高いビルのサンシャインシティを候補に入れました。",
    "雑司ヶ谷鬼子母神へ行く方、食事の相席も相談できたら。",
    "建物を眺める道連れを、サンシャインシティで募りたい。",
    "雑司ヶ谷鬼子母神のけやき並木、気になりませんか？"
  ],
  "王子": [
    "小さな山の飛鳥山公園を、散歩先に考えています。",
    "王子神社の大きな木の話を、食事の席でしませんか。",
    "飛鳥山公園へ歩きに行く仲間がいたらうれしいです。",
    "木に囲まれた王子神社、どんなふうに眺めたいですか？"
  ],
  "荒川": [
    "川のそばのあらかわ遊園に目が向きました。",
    "食事を共にする仲間と、荒川自然公園の池の話をしたい。",
    "あらかわ遊園へ向かう散歩、誰かと一緒だと楽しそう。",
    "荒川自然公園の池と緑を、次に見に行きませんか？"
  ],
  "赤塚": [
    "丘の木や草花なら、赤塚植物園を眺めたいところ。",
    "板橋区立美術館の話をしつつ、食事で相席できれば。",
    "黒い東京大仏を眺めに歩く道連れを見つけたいです。",
    "赤塚植物園の丘の地形、歩いて見てみようと思いませんか？"
  ],
  "石神井": [
    "三宝寺池を囲む木々に、興味がわいています。",
    "食事の相席相手を募ります。練馬区立美術館も行き先です。",
    "木に囲まれた三宝寺池へ、ゆるりと歩く連れがほしいな。",
    "練馬区立美術館の建物を見に行く計画はありますか？"
  ],
  "西新井": [
    "大きな山門を見たいので、西新井大師を考え中。",
    "舎人公園の広い芝生を話題に、相席の希望を募ります。",
    "西新井大師の山門に向かって歩く方と合流したいです。",
    "池と芝生の舎人公園へ、足を延ばすのはいかがですか？"
  ],
  "柴又": [
    "柴又帝釈天の木の彫り物、見てみたいものです。",
    "帝釈天参道を候補に、食事の相席を話し合いたいです。",
    "水元公園の水辺と並木をたどる散歩に仲間を誘いたい。",
    "柴又帝釈天の彫り物に関心がある仲間はいますか？"
  ],
  "葛西": [
    "葛西臨海公園の海べりを、行き先のひとつに。",
    "丸い屋根の葛西臨海水族園を、一緒に見に行きたい。",
    "行船公園の池や庭を見に、歩調を合わせて行けたら。",
    "葛西臨海公園の観覧車を眺めたいと思う方はいますか？"
  ],
  "深川": [
    "朱色の社殿が目当てです。富岡八幡宮を訪ねたい。",
    "食事の席を共にする方、清澄庭園の池の話もどうですか。",
    "深川不動尊への参道を、誰かと連れ立って歩けるといいな。",
    "清澄庭園の池と石を見に行くなら、ご一緒できますか？"
  ],
  "品川": [
    "石段の上の品川神社が、行き先として気になるな。",
    "しながわ水族館に興味あり。食事の相席の相談も希望です。",
    "大森貝塚遺跡庭園へ、貝塚のあとを眺める散歩をしたい。",
    "品川神社の急な石段、上ってみたいと思いますか？"
  ],
  "目黒": [
    "駒場公園で、古い洋館と和館を見てみたくなりました。",
    "輪の庭園の目黒天空庭園に関心あり。相席の仲間も募集中。",
    "駒場公園の館を目当てに、何人かで歩いて向かいたい。",
    "目黒天空庭園の輪の形を、一緒に眺めてみませんか？"
  ],
  "池上・洗足": [
    "長い石段と五重塔。池上本門寺が気になる候補です。",
    "洗足池公園の池について話しつつ、相席を相談できたらな。",
    "川を見下ろす多摩川台公園へ、散歩の連れを募りたいな。",
    "池上本門寺の五重塔を見に行く案はどう思いますか？"
  ],
  "世田谷": [
    "噴水がある世田谷公園を散歩先に挙げたいです。",
    "松陰神社に関心がある方と、食事の相席も話し合えたら。",
    "等々力渓谷の谷と川を見ながら、仲間と歩けたらいいな。",
    "砧公園の木と広い芝生、次の散歩先にしませんか？"
  ],
  "中野": [
    "小さな店が入る中野ブロードウェイを見に行きたいな。",
    "哲学堂公園の建物の話を、相席でしてみたい。",
    "落ち着いた新井薬師 梅照院へ歩く、旅の連れを募ります。",
    "中野ブロードウェイの建物を眺める旅、気になりますか？"
  ],
  "杉並": [
    "長い参道と森の大宮八幡宮へ、心が向いています。",
    "阿佐ヶ谷パールセンターへ行く案と、食事の相席の相談を。",
    "善福寺公園の池を囲む散歩に、旅の仲間を誘ってみたい。",
    "純情商店街の駅前から続く道を、一緒に歩きませんか？"
  ]
});
const noteMotifs={
 '水辺':'水面の景色','山':'山の景色','城':'城','温泉':'温泉の風景','洋館':'洋館の外観','町並み':'町並み','遺跡':'遺跡','ビル':'ビルの外観','水族館':'水族館','並木':'並木','教会':'教会の屋根','竹':'竹の風景','観覧車':'観覧車','砂丘':'砂丘','鳥居':'鳥居','公園':'公園','五重塔':'五重塔','塔':'塔','橋':'橋','像':'像のある風景','交差点':'交差点の風景','通り':'通りの景色','寺社':'寺社','駅':'駅','建物':'建物の外観'
};
for(const t of tokyo.towns)if(!sampleWords[t.name]){
 const noteKind=p=>p.artKind==='五重塔'||p.name==='時の鐘'?'塔':p.artKind;
 const motifs=[...new Set(t.places.map(noteKind))];
 const namedPlaces=['鉄道博物館','大谷資料館','佐賀城本丸歴史館','旧金毘羅大芝居','弘道館'];
 const motif=i=>{const kind=motifs[i%motifs.length];const place=t.places.find(p=>noteKind(p)===kind);return namedPlaces.includes(place?.name)?place.name:noteMotifs[kind];};
 const secondKind=motifs[1%motifs.length],second=motif(1);
 const after=namedPlaces.includes(second)||secondKind==='水族館'||secondKind==='遺跡'?'を見学したあと':secondKind==='公園'?'を歩いたあと':secondKind==='寺社'||secondKind==='駅'?'を訪ねたあと':'を眺めたあと';
 sampleWords[t.name]=[
  motif(0)+'を見に行ってみたいです。',
  second+after+'、一緒に食事をしませんか。',
  motif(2)+'を見に、一緒に歩きませんか。',
  motif(3)+'を見に行きたい方はいますか？'
 ];
}

Object.assign(sampleWords,{
 "札幌 円山": [
  "円山公園へ行ってみたいです。",
  "札幌市円山動物園を訪ねたあと、食事の相席を相談しませんか。",
  "円山公園の周辺を、いっしょに歩きませんか。",
  "札幌市円山動物園に興味のある方はいますか？"
 ],
 "平泉": [
  "中尊寺へ行ってみたいです。",
  "毛越寺を訪ねたあと、食事の相席を相談しませんか。",
  "中尊寺の周辺を、いっしょに歩きませんか。",
  "毛越寺に興味のある方はいますか？"
 ],
 "角館": [
  "青柳家へ行ってみたいです。",
  "青柳家を訪ねたあと、食事の相席を相談しませんか。",
  "青柳家の周辺を、いっしょに歩きませんか。",
  "青柳家に興味のある方はいますか？"
 ],
 "草津": [
  "湯畑へ行ってみたいです。",
  "西の河原公園を訪ねたあと、食事の相席を相談しませんか。",
  "草津温泉 熱乃湯の周辺を、いっしょに歩きませんか。",
  "湯畑に興味のある方はいますか？"
 ],
 "富岡": [
  "富岡製糸場へ行ってみたいです。",
  "富岡製糸場を訪ねたあと、食事の相席を相談しませんか。",
  "富岡製糸場の周辺を、いっしょに歩きませんか。",
  "富岡製糸場に興味のある方はいますか？"
 ],
 "金閣寺・北野": [
  "金閣寺へ行ってみたいです。",
  "龍安寺を訪ねたあと、食事の相席を相談しませんか。",
  "仁和寺の周辺を、いっしょに歩きませんか。",
  "北野天満宮に興味のある方はいますか？"
 ],
 "高野山": [
  "金剛峯寺へ行ってみたいです。",
  "金剛峯寺を訪ねたあと、食事の相席を相談しませんか。",
  "金剛峯寺の周辺を、いっしょに歩きませんか。",
  "金剛峯寺に興味のある方はいますか？"
 ],
 "指宿・知覧": [
  "長崎鼻へ行ってみたいです。",
  "池田湖の景色を楽しんだあと、食事の相席を相談しませんか。",
  "長崎鼻の周辺を、いっしょに歩きませんか。",
  "池田湖に興味のある方はいますか？"
 ]
});
Object.assign(sampleWords,{
 '広島':[
  '原爆ドームの前で、静かに手を合わせたいです。',
  '広島平和記念公園を歩いたあと、食事の相席を相談しませんか。',
  '広島城の周辺を、一緒に歩きませんか。',
  '縮景園の庭に興味のある方はいますか？'
 ],
 '佐賀':[
  '佐賀城本丸歴史館へ行ってみたいです。',
  '佐賀県立博物館を訪ねたあと、食事の相席を相談しませんか。',
  '佐嘉神社へ、一緒に歩きませんか。',
  '佐賀城本丸歴史館の展示に興味のある方はいますか？'
 ]
});
sampleWords['那覇'][0]='首里城の赤い御殿を見てみたいです。';
const townBoards=new Map(tokyo.towns.map(t=>{
  return [t.name,[
    {person:0,kind:0,body:sampleWords[t.name][0],ago:2},
    {person:1,kind:1,body:sampleWords[t.name][1],ago:5,capacity:3,interested:2,joined:false},
    {person:2,kind:2,body:sampleWords[t.name][2],ago:8,capacity:4,interested:1,joined:false},
    {person:3%t.count,kind:3,body:sampleWords[t.name][3],ago:12}
  ]];
}));
let notes=townBoards.get(tokyo.selected.name);
const sampleCount=4;
let reading=null;
let toastTimer;
function toast(text){
  clearTimeout(toastTimer);get('toast').textContent=text;get('toast').hidden=false;
  toastTimer=setTimeout(()=>get('toast').hidden=true,3600);
}
function setViewedTown(t){
  tokyo.selected=t;notes=townBoards.get(t.name);
  document.querySelectorAll('[data-number]').forEach(el=>el.textContent=t.count);
  document.querySelectorAll('[data-town-name]').forEach(el=>el.textContent=t.name);
  get('viewingTown').textContent='見ている町：'+townTitle(t);
  townLabelText(t);
  get('list-title').textContent=t.name+'の行き先';
  get('trip').classList.toggle('longTown',t.name.length>4);
  chosenFilter='';showPeople();renderBoard();
}
let pickerRegion='関東';
function openTownPicker(region){
  const picker=get('townPicker'),list=get('townList'),pos=mapView?.position();
  pickerRegion=typeof region==='string'&&regions.includes(region)?region:tokyo.selected.region;
  function option(t,meters){
    const b=document.createElement('button');b.type='button';b.className='townOption';b.dataset.town=t.name;
    const name=document.createElement('strong');townWords(name,townTitle(t)+(t===tokyo.selected?' ✓':''));
    const detail=document.createElement('span');detail.textContent='行き先'+t.places.length+'か所'+(meters==null?'':'・約'+(meters/1000).toFixed(1)+'km');
    b.append(name,detail);
    b.onclick=()=>{if(mapView)mapView.chooseTown(t);else setViewedTown(t);picker.close();};return b;
  }
  list.replaceChildren();
  if(pos){
    const near=document.createElement('section'),heading=document.createElement('h3');heading.textContent='今いる所から近い町';near.append(heading);
    nearbyTown(pos).slice(0,3).forEach(({town:t,meters})=>near.append(option(t,meters)));list.append(near);
  }
  const nav=document.createElement('div');nav.className='regionButtons';nav.setAttribute('role','group');nav.setAttribute('aria-label','地方');
  const towns=document.createElement('div');towns.id='regionTowns';
  function render(){
    nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===pickerRegion)));
    towns.replaceChildren();
    const grouped=new Map();
    for(const t of tokyo.towns.filter(t=>t.region===pickerRegion)){
      if(!grouped.has(t.prefecture))grouped.set(t.prefecture,[]);grouped.get(t.prefecture).push(t);
    }
    for(const [pref,items] of grouped){const section=document.createElement('section'),h=document.createElement('h3');h.textContent=pref;section.append(h,...items.map(t=>option(t)));towns.append(section);}
  }
  for(const region of regions){const b=document.createElement('button');b.type='button';b.textContent=region;b.onclick=()=>{pickerRegion=region;render();};nav.append(b);}
  list.append(nav,towns);render();picker.showModal();picker.scrollTop=0;list.scrollTop=0;towns.scrollTop=0;
  requestAnimationFrame(()=>nav.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'}));
}
get('townSelect').onclick=openTownPicker;
function age(item){
  if(item.ago)return item.ago+'分前';
  const mins=Math.max(0,Math.floor((Date.now()-item.created)/60000));
  return mins?mins+'分前':'たった今';
}
function refreshAges(){
  [...get('paper').children].forEach((el,i)=>el.querySelector('time').textContent=age(notes[i]));
}
function noteCard(item,big=false){
  const card=document.createElement(big?'article':'div');
  card.className='note';card.dataset.kind=item.kind;
  const own=item.person===-1;
  if(own)card.classList.add('mine');
  const name=own?'自分':people[item.person][0];
  const content=document.createElement(big?'div':'button');content.className='noteOpen';
  content.innerHTML='<span class="noteKind">'+icon(symbols[item.kind])+'<span>'+kinds[item.kind]+'</span></span><span class="words" dir="auto"></span><span class="signature">'+portrait(item.person)+'<span>'+name+'<br><time>'+age(item)+'</time><span class="noteSample">'+(own?'自分':'見本')+'</span></span></span>';
  content.querySelector('.words').textContent=item.body;
  if(!big){content.setAttribute('aria-haspopup','dialog');content.onclick=()=>{
    reading=item;get('reportMessage').textContent='';get('large').replaceChildren(noteCard(item,true));get('readNote').showModal();
  };}
  card.append(content);
  if(item.kind===1||item.kind===2){
    const line=document.createElement('p');line.className='interestCount';
    line.textContent=(item.interested+(item.joined?1:0))+'人が行きたい・'+item.capacity+'人の誘い'+(own?'':'（見本）');
    const join=document.createElement('button');join.className='join';
    join.textContent=item.joined?'取り消す':'行きたい！';join.setAttribute('aria-pressed',String(item.joined));
    join.onclick=()=>{
      item.joined=!item.joined;renderBoard();
      if(get('readNote').open)get('large').replaceChildren(noteCard(item,true));
    };
    card.append(line,join);
  }
  if(!big){const leaf=document.createElement('span');leaf.className='leaf';card.prepend(leaf);}
  return card;
}
const paper=get('paper');
function renderBoard(){
  paper.replaceChildren(...notes.map(item=>noteCard(item)));updateBoard();
}
function updateBoard(){
  paper.classList.toggle('added',notes.some(n=>n.person===-1));
  get('status').textContent=notes.some(n=>n.person===-1)?'自分の画面だけに貼りました':'付せんを押すと大きく読めます';
}
renderBoard();
get('report').onclick=()=>get('reportMessage').textContent='見本では、送られません。本物では、運営が見ます。';
const message=get('message'),compose=get('compose'),stick=get('stick');
const splitter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('ja',{granularity:'grapheme'}):null;
function letters(value){
  const arr=[];
  for(const ch of (splitter?splitter.segment(value):value)){
    arr.push(splitter?ch.segment:ch);if(arr.length>40)break;
  }
  return arr;
}
function countLetters(){
  const chars=letters(message.value);
  if(chars.length>40)message.value=chars.slice(0,40).join('');
  const n=Math.min(40,chars.length);
  get('length').textContent=n+' / 40字';
  stick.disabled=!message.value.replace(/[\s\u200b-\u200f\u2060\ufeff]/gu,'');
}
let writing=0, writingTown=null;
function setType(i){
  writing=i;compose.dataset.kind=i;get("partySize").hidden=!(i===1||i===2);
  [...get('types').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
}
kinds.forEach((label,i)=>{
  const b=document.createElement('button');b.dataset.kind=i;
  b.innerHTML=icon(symbols[i])+label;b.onclick=()=>setType(i);get('types').append(b);
});
function write(){
  writingTown=tokyo.selected;
  if(get('readNote').open)get('readNote').close();
  message.value='';get('groupSize').value='3';setType(0);countLetters();compose.showModal();compose.scrollTop=0;
}
get('write').onclick=get('reply').onclick=write;
message.addEventListener('input',countLetters);
message.addEventListener('compositionend',countLetters);
stick.onclick=()=>{
  countLetters();if(stick.disabled||!compose.open)return;
  const item={person:-1,kind:writing,body:message.value,created:Date.now(),capacity:Number(get("groupSize").value),interested:0,joined:false};
  townBoards.get(writingTown.name).unshift(item);renderBoard();
  compose.close();paper.scrollTop=0;paper.firstElementChild.querySelector("button").focus({preventScroll:true});
};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>{
  const dialog=b.closest('dialog');
  if(dialog===compose){message.value='';countLetters()}
  dialog.close();
});
get('readNote').onclose=()=>get('large').replaceChildren();
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
  const r=d.getBoundingClientRect();
  if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
}));
compose.onclose=()=>{if(!compose.open){message.value='';countLetters()}};
window.addEventListener('pagehide',()=>{
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  message.value='';
  for(const t of tokyo.towns){const items=townBoards.get(t.name);for(let i=items.length-1;i>=0;i--){if(items[i].person===-1)items.splice(i,1);else items[i].joined=false;}}
  renderBoard();
  get('large').replaceChildren();updateBoard();
});

get('app').insertAdjacentHTML('afterbegin','<svg width="0" height="0" aria-hidden="true" style="position:absolute">'+mapArt(town.scenery)+'</svg>');
let mapView;
get('quizPicture').innerHTML=icon('bowl');get('trailPicture').innerHTML=icon('walk');
let buttonsReady=false, doorsTimer;
let routeDepth=0;
const screens=['start','walk','map','board','friends','quiz','trail'];
function revealDoors(){
  const doors=get('journeyDoors');
  doors.classList.add('ready');

  const enable=()=>{
    if(!doors.classList.contains('ready'))return;
    if(Number(getComputedStyle(doors).opacity)<1){doorsTimer=setTimeout(enable,16);return;}
    buttonsReady=true;doors.inert=false;doorsTimer=null;
  };
  enable();
}
let screenGuardUntil=0,blockedPress=false;

for(const type of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','dblclick']){
  document.addEventListener(type,e=>{
    const guarded=performance.now()<screenGuardUntil;
    if(type==='pointerdown')blockedPress=guarded;
    const blocked=guarded||blockedPress;
    if(type==='click')blockedPress=false;
    if(blocked){e.preventDefault();e.stopImmediatePropagation();}
  },{capture:true,passive:false});
}
function routeState(screen){return {entrance:true,screen,partner,depth:screen==='start'?0:screen==='walk'?1:2};}
function show(screen,historyAction='push'){
  if(screen==='together')screen='board';
  if(!Number.isInteger(partner)||!hikers.profiles[partner]){partner=0;screen='start';}
  if(!screens.includes(screen))screen='start';
  const changed=get('app').dataset.screen!==screen;
  const start=screen==='start',walking=screen==='walk',home=start||walking;
  if(historyAction!=='pop'){
    const state=routeState(screen);

    history[historyAction==='replace'||state.depth===routeDepth?'replaceState':'pushState'](state,'');
    routeDepth=state.depth;
  }
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  if(get('townMapChoice'))get('townMapChoice').hidden=true;
  get('app').dataset.screen=screen;
  get('townbar').hidden=home;
  get('returnBar').hidden=home;
  for(const id of ['start','friends','board','trip','quiz','trail'])get(id).hidden=id!==(home?'start':screen==='map'?'trip':screen);
  get('start').classList.toggle('walking',walking);
  get('start').setAttribute('aria-label',walking?hikers.profiles[partner].name+'が旅する歩く画面':'旅に出る');
  get('welcome').hidden=walking;get('adult').hidden=walking;
  get('walkAgain').hidden=!walking;get('journeyDoors').hidden=!walking;

  if(walking&&!buttonsReady&&!doorsTimer){
    if(quiet.matches)revealDoors();
    else doorsTimer=setTimeout(revealDoors,1000);
  }
  const community=screen==='friends'||screen==='board';
  get('communityTabs').hidden=!community;
  get('app').classList.toggle('community',community);
  document.querySelectorAll('[data-community]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.community===screen)));
  party.forEach(({box,pick},i)=>{box.hidden=walking&&i!==partner;pick.disabled=walking;});
  get('travelers').setAttribute('aria-label',walking?hikers.profiles[partner].name+'が散歩中':'旅のおともを選ぶ');
  get('screenName').textContent={map:'地図',friends:'共に旅する・旅人',board:'共に旅する・ボード',quiz:'当てよう',trail:'足あと',start:'',walk:''}[screen];
  if(screen==='map'){
    if(!mapView)mapView=initMap();
    else mapView.resume();
  }
  if(screen==='friends'){drawSky();get('panorama').hidden=tokyo.selected.name!=='浅草';}
  if(screen==='board')refreshAges();
  welcome();
  if(start)party[partner].pick.focus({preventScroll:true});
  else if(walking)get('walkAgain').focus({preventScroll:true});
  else get('again').focus({preventScroll:true});
  if(changed)screenGuardUntil=performance.now()+400;
}
function choose(i){
  partner=i;journey=0;
  clearTimeout(doorsTimer);doorsTimer=null;buttonsReady=false;
  get('journeyDoors').classList.remove('ready');get('journeyDoors').inert=true;
  document.querySelectorAll('#paper .mine .facePic').forEach(el=>el.outerHTML=portrait(-1));
  show('walk');

  if(quiet.matches)screenGuardUntil=0;
}
get('again').onclick=()=>{if(routeDepth===2)history.back();else show('walk','replace');};
get('walkAgain').onclick=()=>{if(routeDepth===1)history.back();else show('start','replace');};
document.querySelectorAll('[data-community]').forEach(b=>b.onclick=()=>show(b.dataset.community));
history.replaceState(routeState('start'),'');
window.addEventListener('popstate',e=>{
  if(!e.state?.entrance)return;
  partner=e.state.partner;routeDepth=e.state.depth;
  show(e.state.screen,'pop');
});
const trip=get('start'), travelers=get('travelers');
let scenery,frame,previous=0,time=0,journey=0,stride=0,section=0;
  const party=hikers.profiles.map((p,i)=>{
    const box=document.createElement('div');
    box.className='traveler';
    for(const key of ['light','deep','shade'])box.style.setProperty('--'+key,p[key]);
    box.innerHTML=`<button type="button" class="pick" aria-label="${p.name}と旅に出る">
      ${hikers.draw(p)}
      <span class="choice">${p.name}<svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="13.6" fill="white"/><path d="M12 8l6 6-6 6" fill="none" stroke="${p.deep}" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
    </button>`;
    travelers.append(box);
    const pick=box.querySelector('.pick');
    pick.addEventListener('click',()=>choose(i));
    return {box,pick,pose:hikers.rig(box.querySelector('svg'),p)};
  });


  function cacheScenery(svg){
    const ship=svg.querySelector('.ship');
    if(ship)ship.id='walkingShip';

    const defs=[...svg.children].filter(e=>e.tagName.toLowerCase()==='defs').map(e=>{
      const copy=e.cloneNode(true);copy.querySelectorAll('.ship').forEach(n=>n.remove());return copy.outerHTML;
    }).join('');
    const dynamic=[...svg.querySelectorAll('#streetRow,#clouds,#skyline,#towerRow,#birds,#corners,.row')];
    for(const group of dynamic){

      if(group.querySelector('.ship'))continue;
      const box=group.getBBox(),pad=4;
      const x=box.x-pad,y=box.y-pad,w=box.width+pad*2,h=box.height+pad*2;
      if(!w||!h)continue;
      const source='<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="'+[x,y,w,h].join(' ')+'">'+defs+group.innerHTML+'</svg>';
      const url='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(source);
      const boats=group.id==='streetRow'?[...group.children].filter(e=>e.getAttribute('href')==='#area2').map(e=>{
        const boat=document.createElementNS('http://www.w3.org/2000/svg','g');
        boat.setAttribute('transform',e.getAttribute('transform'));
        const use=document.createElementNS('http://www.w3.org/2000/svg','use');use.setAttribute('href','#walkingShip');boat.append(use);return boat;
      }):[];
      const loaded=new Image();
      loaded.onload=()=>{
        if(!group.isConnected||!svg.contains(group))return;
        const image=document.createElementNS('http://www.w3.org/2000/svg','image');
        image.setAttribute('x',x);image.setAttribute('y',y);image.setAttribute('width',w);image.setAttribute('height',h);image.setAttribute('href',url);
        group.replaceChildren(image,...boats);
      };
      loaded.src=url;
    }
  }
  function layout(){
    const W=trip.clientWidth,H=trip.clientHeight, unit=H/900,V=W/unit;
    const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
    const slim=clamp((935-V)/510,0,1);
    const headline=Math.min(.835*V,653,H<550?515:704);
    const titleTop=H<550&&V>1110?66:Math.max(57+slim*30,(get('intro').getBoundingClientRect().bottom+8)/unit);
    const question=clamp(V*.048,18,29);
    const top=Math.max(272,titleTop+headline*(155/706)+question*1.38+31);
    const base=664-115*slim;
    const sy=Math.max(.50,(base-top)/480);

    const scale=Math.min(sy,V*.00105);
    const walking=get('app').dataset.screen==='walk';
    const actorW=Math.min(V*.459,276+12*slim,walking?282:294);
    const label=clamp(Math.min(W*.049,H*.027),16,35);
    const bh=clamp(H*.07,44,90);
    const gap=clamp(H*.019,8,25);
    const adultSpace=get('adult').offsetHeight+24;
    const foot=walking?Math.min(H*.72,get('journeyDoors').offsetTop-30):Math.min(.849*H,H-bh-gap-Math.max(17,.047*H),H-bh-gap-adultSpace);
    const offset=Math.min(.235*W,unit*277);
    const set=(k,v)=>trip.style.setProperty('--'+k,v+'px');
    set('title-width',headline*unit);set('title-top',titleTop*unit);set('question',Math.max(16,question*unit));
    set('actor-width',actorW*unit);set('label',label);set('foot',foot);set('gap',gap);set('bh',bh);
    party.forEach(({box},i)=>{
      const center=walking?W/2:W/2+(i-(party.length-1)/2)*offset*2;
      box.style.setProperty('--x',center+'px');
    });
      stride=184*actorW/300/hikers.cycle;
      section=Math.max(1.04*V,1500*scale);
      scenery=Asakusa.init(get('sunrise'),get('breeze'),V,base,scale,sy,section);
      cacheScenery(get('sunrise'));

  }

const quiet=matchMedia('(prefers-reduced-motion: reduce)');
function tick(now){
  const dt=quiet.matches?0:previous?Math.min(.1,(now-previous)/1000):0;
  previous=now;time+=dt;
  const walking=get('app').dataset.screen==='walk';
  if(walking)journey+=dt;
  scenery(quiet.matches?0:time,walking?journey/18*section:0,walking?journey*stride:0);
  for(const {box,pick,pose} of party){
    if(!box.hidden)pose(quiet.matches?0:walking?journey:time,walking&&!quiet.matches,!quiet.matches&&pick.matches(':hover,:focus-visible'));
  }
  if(!quiet.matches)frame=requestAnimationFrame(tick);
}
function welcome(){
  cancelAnimationFrame(frame);previous=0;
  if(trip.hidden||document.hidden||!trip.clientWidth||!trip.clientHeight)return;
  if(quiet.matches&&get('app').dataset.screen==='walk'){clearTimeout(doorsTimer);revealDoors();}
  layout();tick(performance.now());
}
new ResizeObserver(welcome).observe(trip);
document.addEventListener('visibilitychange',welcome);
quiet.addEventListener('change',welcome);
welcome();

townLabelText(tokyo.selected);
