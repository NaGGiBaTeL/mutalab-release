import {hasIndividualArt} from './individual-art.mjs';
import {fusionSpriteAnchors} from './fusion-art.mjs';
import {hybridArt,illustratedHybrids} from './hybrid-art.mjs';
const looks={
 rabbit:['#9ff894','#31c079','blob'],penguin:['#b8cdff','#5265a7','blob'],icefox:['#d0f9ff','#80b6f2','cat'],donut:['#ffa9e7','#834df0','mush'],hamster:['#ffda9d','#9e9bfb','robot'],cloud:['#f5f0ff','#b6ddff','blob'],banana:['#fbdf93','#67cd6c','dragon'],cyclops:['#dac0fd','#a967de','blob'],melon:['#fcf3ff','#abd3fc','blob'],crab:['#ffab60','#766cf0','robot'],phoenix:['#ffe588','#f07544','dragon'],unicorn:['#e8caff','#b786f5','blob'],

 robik:['#9feaff','#7385f2','robot'],cat:['#fbc97e','#f0778e','cat'],dragon:['#e8a3ff','#8d69fc','dragon'],shark:['#8bd9fd','#5579d7','shark'],cactus:['#9bea83','#25b785','plant'],toad:['#9ae88a','#27a993','frog'],tv:['#b8a8fa','#8663d9','robot'],catdragon:['#f7dd9c','#4ec7ba','dragon'],cactula:['#a4f5c2','#42af8a','shark'],toadtv:['#9de9d6','#8476ea','robot'],sprout:['#bbe887','#7cc661','mush'],moss:['#a6d398','#547b66','plant'],slime:['#b8e4ff','#a986ef','blob'],spark:['#ffd795','#ee6485','dragon'],bot:['#8eecd6','#6692dd','robot'],boss:['#ffafce','#c561dd','mush'],king:['#a7d6ff','#705fd4','shark'],titan:['#edb1fe','#ad59e0','robot']
};
const illustrated=new Set(['cat','rabbit','shark','cactus','penguin','toadtv','dragon','icefox','donut','hamster','cloud','phoenix','cactula','banana','cyclops','melon','crab','unicorn','catdragon','robik','toad','tv','sprout','moss','slime']);
const newArt=new Set(['volcano', 'plainham', 'spider', 'pastry', 'ghost', 'watermelon', 'plaincrab', 'rocket', 'duck', 'bolt', 'bear', 'vapor', 'croc', 'plantain', 'pingvolcano', 'thunderduck', 'unicornbase', 'puffeye', 'wingcat', 'sharkpenguin', 'leafflare']);
const enemyArt={spark:'phoenix',bot:'robik',boss:'sprout',king:'shark',titan:'hamster'};
let seq=0;
export function art(id,decorate=()=> ''){
 if(hasIndividualArt(id)){
  const asset='individual-'+id;
  return `<span class="sprite hero-sprite" data-art-source="${asset}"><img src="assets/${asset}.webp" alt="">${decorate(asset)}</span>`;
 }
 const fusion='fusion-'+id;
 if(Object.hasOwn(fusionSpriteAnchors,fusion))
  return `<span class="sprite hero-sprite fusion-sprite" data-art-source="${fusion}"><img src="assets/${fusion}.webp" alt="">${decorate(fusion)}</span>`;
 if(!illustratedHybrids.has(id)){const layered=hybridArt(id,decorate);if(layered)return layered;}
 const [a,b,t]=looks[id]??looks.rabbit, u='s'+(++seq);
 if(illustrated.has(id)||newArt.has(id)||illustratedHybrids.has(id)||enemyArt[id]){
  const asset=enemyArt[id]??id;
  return `<span class="sprite hero-sprite ${enemyArt[id]?'enemy-art enemy-'+id:''}" data-art-source="${asset}"><img src="assets/${asset}.webp" alt="" onerror="this.hidden=true">${svg()}${decorate(asset)}</span>`;
 }
 return '<span class="sprite">'+svg()+'</span>';
 function svg(){
 const silhouette={cat:'M47 61 39 29Q40 17 53 24L77 44Q98 39 119 44L148 23Q159 18 158 32L151 65Q168 81 168 104Q168 139 143 149Q121 159 99 155Q78 159 55 148Q32 135 33 104Q33 78 47 61Z',
 dragon:'M45 75 37 41Q40 29 54 38L69 51Q81 34 85 23L100 44 117 24Q128 28 131 53L147 43Q160 40 158 54L154 76Q171 92 163 123Q153 155 116 156L72 154Q35 148 34 113Q32 93 45 75Z',
 shark:'M35 88Q46 57 77 53L99 24Q110 23 119 53Q156 56 171 87Q184 110 167 133Q151 155 105 156Q47 157 33 130Q23 111 35 88Z',
 plant:'M40 104Q32 67 62 54Q73 48 78 37Q83 14 99 17Q119 16 127 45Q155 48 163 76Q181 103 162 133Q153 155 112 157Q45 159 40 104Z',
 frog:'M41 88Q28 52 54 45Q75 37 86 55L114 55Q129 35 151 47Q170 60 162 87Q177 126 152 146Q124 163 77 155Q34 151 30 119Q26 102 41 88Z',
 robot:'M35 76Q35 49 62 47L140 47Q169 49 169 77L169 126Q168 150 142 154L61 154Q33 149 33 126Z',
 mush:'M45 93Q50 65 75 57Q100 44 129 61Q151 69 155 92L163 129Q158 157 121 157L82 157Q40 155 40 129Z',
 blob:'M30 116Q23 96 50 72Q69 52 77 38Q85 24 95 39Q117 66 138 70Q174 75 174 111Q174 150 128 157L76 156Q36 151 30 116Z'}[t];
 const wing=t==='dragon'?'<path d="M56 113Q26 71 8 80L14 124 40 115 50 133M145 110Q169 70 191 80L185 124 162 115 148 134" fill="#aa8cf5"/><path d="M143 142Q173 155 182 128L193 128Q187 165 149 164" fill="'+b+'"/>':'';
 const tail=t==='shark'?'<path d="M148 102Q178 70 194 82L188 103 193 122 149 114" fill="'+b+'"/>':'';
 const cap=t==='mush'?'<path d="M30 84Q40 28 100 22Q163 25 172 82Q161 102 136 91Q102 109 71 91Q52 105 30 84Z" fill="'+b+'"/><path d="M54 68q10-21 25-18q7 13-7 23q-10 5-18-5m62-23q18-11 30 17q-13 12-23 3q-6-4-7-20" fill="#ffe1e8" stroke="none"/>':'';
 const robot=t==='robot'?'<path d="M100 48V29" fill="none"/><circle cx="100" cy="21" r="10" fill="#ffe1a0"/><rect x="45" y="69" width="112" height="66" rx="22" fill="#252444"/>':'';
 const plant=t==='plant'?'<path d="M76 45Q50 25 53 15q23-1 35 30m29-5q11-24 34-21q-4 22-34 25" fill="#b9f4ab"/><path d="M53 109l-9-5m108 9 10-10M62 64l-12-8m89 5 10-10" fill="none"/>':'';
 const eye=t==='robot'?'#9dfbea':'#201734';
 const markup=`<svg viewBox="0 0 200 185" aria-hidden="true"><defs><linearGradient id="${u}" x2=".28" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><ellipse cx="101" cy="163" rx="67" ry="12" fill="#170a37" opacity=".27"/><g stroke="#281b42" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">${tail}${wing}<path d="M52 136q-13 23 4 25h23l6-14m35 0 6 14h23q15-9 0-23" fill="${b}"/><path d="${silhouette}" fill="url(#${u})"/><path d="M53 133q1-18 25-22q34-9 64 6q14 18-3 29q-62 16-86-13" fill="#ffefdb" opacity=".66" stroke="none"/>${cap}${robot}${plant}</g><g stroke="none"><ellipse cx="77" cy="101" rx="12" ry="15" fill="${eye}"/><ellipse cx="125" cy="101" rx="12" ry="15" fill="${eye}"/><circle cx="80" cy="96" r="4.3" fill="#fff"/><circle cx="128" cy="96" r="4.3" fill="#fff"/><ellipse cx="58" cy="117" rx="10" ry="5" fill="#f885a0" opacity=".8"/><ellipse cx="145" cy="117" rx="10" ry="5" fill="#f885a0" opacity=".8"/><path d="M89 119q12 11 25-1q-4 16-12 16q-9-1-13-15" fill="#38203d"/><path d="M95 130q9-6 14-1q-5 8-14 1" fill="#ff93ac"/></g></svg>`;
 return markup;
 }
}
