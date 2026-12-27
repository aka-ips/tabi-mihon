'use strict';
// 出典の絵の種類だけで選ぶ一般的な形。特定の建築物の再現ではない。
function nationalPostcard(kind){
 const shapes={
 '御殿':'<path d="M83 104h184v10H83z" fill="#d8b68e"/><path d="M91 99V62h168v37z" fill="#ca3929"/><path d="M78 65q13-5 22-19h150q9 14 22 19z" fill="#b84b35"/><path d="M132 62V40h86v22" fill="#cf3d29"/><path d="M121 42q16-5 24-18h60q8 13 24 18z" fill="#a94732"/><path d="M162 99V74h26v25m-77-23h28m-28 10h28m72-10h28m-28 10h28" fill="#eabb62"/><path d="M83 104h184M151 105h48" stroke="#fff1ce"/>',
 '城':'<path d="M120 110l13-27h78l15 27z" fill="#a4aaa0"/><path d="M138 83V40h58v43" fill="#fff5dd"/><path d="M119 81l20-17h57l20 17zm8-25 16-17h49l17 17zm12-26 28-19 28 19z" fill="#355a6a"/><path d="M135 99l14-8m16 16 12-17m13 12 16-10"/>',
 '山':'<path d="M91 108l56-78 27 35 24-52 63 95z" fill="#90c46d"/><path d="M179 54l19-41 27 41-28-13z" fill="#fff5dd"/>',
 '水辺':'<path d="M80 66h190v45H80z" fill="#8fcdf0"/><path d="M98 78h38m16 16h49m20-16h33m-145 26h27" stroke="#fff"/>',
 '温泉':'<ellipse cx="175" cy="91" rx="77" ry="21" fill="#a4aaa0"/><ellipse cx="175" cy="86" rx="64" ry="14" fill="#8fcdf0"/><path d="M144 62q-13-12 0-24t0-23m31 47q-13-12 0-24t0-23m31 47q-13-12 0-24t0-23" fill="none"/>',
 '洋館':'<path d="M111 105V43h128v62" fill="#fff0ce"/><path d="M101 43l30-24h88l30 24z" fill="#df7658"/><path d="M158 105V69h27v36m-61-48h15v16h-15zm76 0h15v16h-15z" fill="#8fcdf0"/>',
 '町並み':'<path d="M91 105V65h54v40m4 0V48h54v57m4 0V66h54v39" fill="#f5d79e"/><path d="M84 65l34-21 34 21m-10-17 34-24 34 24m-10 18 34-21 34 21" fill="#355a6a"/><path d="M109 105V80h18v25m40 0V66h18v39m40 0V81h18v24"/>',
 '遺跡':'<path d="M105 109V72h27v37m20 0V47h27v62m21 0V65h27v44m-129 0h143M106 72l26-7m20-18 27-8" fill="#b3b3a2"/>',
 'ビル':'<path d="M113 108V43h49v65m0 0V18h70v90" fill="#b2d0df"/><path d="M124 56h24m-24 17h24m-24 17h24m26-59h45m-45 18h45m-45 18h45m-45 18h45"/>',
 '水族館':'<path d="M103 105V36h144v69z" fill="#f5d79e"/><path d="M117 50h116v42H117z" fill="#8fcdf0"/><path d="M142 71q24-24 48 0-24 24-48 0zm48 0 18-14v28z" fill="#fff0ce"/><circle cx="154" cy="69" r="2"/>',
 '並木':'<path d="M119 105V55m53 50V45m53 60V55"/><g fill="#90c46d"><circle cx="119" cy="47" r="23"/><circle cx="172" cy="36" r="26"/><circle cx="225" cy="47" r="23"/></g>',
 '教会':'<path d="M126 107V57h94v50" fill="#fff5dd"/><path d="M113 57l60-39 60 39z" fill="#df7658"/><path d="M173 18V4m-9 7h18m-22 96V80q13-20 26 0v27" fill="#8fcdf0"/>',
 '竹':'<path d="M131 110V14m40 96V8m40 102V18m-86 15h12m28-5h12m28 10h12m-92 23h12m28-5h12m28 10h12m-92 23h12m28-5h12m28 10h12" stroke="#56854c" stroke-width="7"/><path d="M131 62l-25-14m65 0 25-18m15 49 25-16" stroke="#56854c"/>',
 '観覧車':'<circle cx="175" cy="52" r="39" fill="none"/><path d="M175 13v78m-39-39h78m-67-28 56 56m0-56-56 56m3 31 25-59 25 59" fill="none"/><g fill="#df7658"><rect x="130" y="46" width="13" height="13"/><rect x="207" y="46" width="13" height="13"/><rect x="169" y="7" width="13" height="13"/><rect x="169" y="84" width="13" height="13"/></g>',
 '砂丘':'<path d="M79 107q43-77 91-36 52-64 102 36z" fill="#f4d995"/><path d="M105 101q38-41 74-11m1-7q35-22 65 13" fill="none"/>',
 '鳥居':'<path d="M121 108l6-77m96 77-6-77M108 23q67 10 134 0M112 48h126m-63-17v17" stroke="#df6143" stroke-width="10"/>',
 '公園':'<path d="M125 100V48m85 52V43"/><g fill="#90c46d"><circle cx="125" cy="43" r="22"/><circle cx="210" cy="36" r="26"/></g><ellipse cx="169" cy="94" rx="27" ry="10" fill="#8fcdf0" stroke="none"/>',
 '五重塔':'<path d="M154 109V33h36v76z" fill="#fff0ce"/><path d="M151 35l21-11 21 11zM145 52l27-12 27 12zM139 70l33-13 33 13zM133 89l39-14 39 14zM127 108l45-15 45 15z" fill="#355a6a"/><path d="M172 24V4m-4 7h8m-8 6h8" fill="none"/>',
 '塔':'<path d="M144 106l27-94 27 94M153 75h36M158 55h26M147 96h48" fill="#f57a4c"/><path d="M171 12v-8M158 55l31 20m-5-20-31 20"/>',
 '橋':'<path d="M96 82q75-70 150 0v13H96z" fill="#df6f4c"/><path d="M105 94q66-50 132 0" fill="#8fcdf0"/><path d="M96 74v20m25-38v22m50-36v20m50-7v23m25-4v20"/>',
 '像':'<path d="M145 95h52v14h-52z" fill="#b3b3a2"/><path d="M153 93V65q-14-28 4-33 12-10 24 0 19 5 5 33v28z" fill="#699b8c"/><circle cx="169" cy="24" r="12" fill="#699b8c"/>',
 '交差点':'<path d="M90 107L249 26M90 26l159 81" stroke="#fff" stroke-width="28"/><path d="M103 88l9 17m9-26 9 17m9-26 9 17m9-26 9 17m9-26 9 17" stroke="#548eab" stroke-width="5"/>',
 '通り':'<path d="M103 106V50h136v56" fill="#f6d497"/><path d="M96 42h150v20H96z" fill="#e85b3d"/><path d="M111 43v20m24-20v20m24-20v20m24-20v20m24-20v20" stroke="#fff3d5"/><path d="M149 106V65h44v41" fill="#bb8d59"/>',
 '寺社':'<path d="M118 102V48h108v54" fill="#e96140"/><path d="M102 50l30-23h80l30 23z" fill="#315a6b"/><path d="M151 104V65h42v39" fill="#ffe2a5"/><path d="M111 111h122"/>',
 '駅':'<path d="M108 105V39h128v66" fill="#df7658"/><path d="M98 39l27-22h94l27 22z" fill="#355a6a"/><path d="M159 105V74h26v31" fill="#7da7b0"/><circle cx="171" cy="53" r="11" fill="#fff"/><path d="M171 46v8h6"/>',
 '建物':'<path d="M108 105V39h128v66" fill="#f5d79e"/><path d="M98 39l27-22h94l27 22z" fill="#355a6a"/><path d="M159 105V74h26v31" fill="#7da7b0"/><path d="M122 55h17v15h-17zm34 0h17v15h-17zm34 0h17v15h-17z" fill="#8fcdf0"/>'
 };
 return '<rect width="350" height="122" fill="#dceef8"/><circle cx="231" cy="20" r="11" fill="#ffca52"/><path d="M0 105h350v17H0z" fill="#f4d995"/><g stroke="#254e61" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+shapes[kind]+'</g>';
}
