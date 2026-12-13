import {spriteAnchors} from './sprite-anchors.mjs';
const colors=['','sky','violet','coral','sun','prism'];
const wrap=(kind,svg)=>svg?`<svg class="dress-layer ${kind}" viewBox="0 0 200 185" aria-hidden="true">${svg}</svg>`:'';
const star=(x,y,n=6,fill='#fff5ba')=>`<path d="M${x} ${y-n}q1 5 ${n} ${n}q-5 1 ${-n} ${n}q-1-5 ${-n} ${-n}q5-1 ${n} ${-n}Z" fill="${fill}"/>`;
const outline=(paths,fill='#8157c2')=>`<g fill="${fill}" stroke="#282044" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">${paths}</g>`;
export const tintClass=look=>colors[look?.tint]?' dress-tint-'+colors[look.tint]:'';
function sourceLayer(kind,svg,asset,w,h){
 return svg?`<svg class="dress-layer ${kind}" viewBox="0 0 ${w} ${h}" data-anchor-source="${asset}" aria-hidden="true"><g transform="scale(${w/100} ${h/100})">${svg}</g></svg>`:'';
}
function anchoredWing(p,side,type,color,shimmer){
 const [x,y]=p,sign=side==='right'?-1:1;
 const path=type===1?'M2 5Q-11-14-26-18Q-28-3-18 7Q-24 13-21 17Q-10 21 3 11Z':'M2 3Q-12-10-24-9Q-25 3-17 8Q-15 17 2 11Z';
 return outline(`<g transform="translate(${x} ${y}) scale(${sign} 1)"><path d="${path}"/><path d="M-1 8Q-10 2-19-7" fill="none" stroke="${shimmer}" stroke-width="1.5"/></g>`,color);
}
export function dressArt(asset,look={},style){
 const cfg=spriteAnchors[asset];
 // No universal face coordinates. A replacement image without its own
 // profile must not draw eyes or a mouth in an unrelated location.
 if(!cfg)return '';
 const [w,h,eye,other,mouth,feet,shoulders,[tx,ty,right]]=cfg;
 let back='',front='';
 if(look.eyes){
  for(const [x,y,r] of [eye,other].filter(Boolean)){
   const size=Math.max(1.6,r*.67);
   front+=`<g data-detail="eye">${look.eyes===2?star(x,y,size,'#fff093'):`<circle cx="${x-.5}" cy="${y-.7}" r="${size*.65}" fill="#f3ffff"/><circle cx="${x+size*.7}" cy="${y+size*.68}" r="${size*.3}" fill="#8cecff"/>`}</g>`;
  }
 }
 if(look.mouth&&mouth){
  const [mx,my,mw,mh]=mouth;
  if(mw>=20){
   // A toothy side-view already has a large illustrated mouth. Keep its
   // outline and teeth and layer the expression inside, not over the muzzle.
   const inner=look.mouth===2?'<path d="M-5 4Q0 0 5 4Q6 10 0 10Q-6 10-5 4Z" fill="#ff81ab" stroke="#572d59" stroke-width="1"/>':
    '<path d="M-6 1Q0 7 6 1" fill="none" stroke="#ffabcb" stroke-width="1.7" stroke-linecap="round"/>';
   front+=`<g data-detail="mouth" transform="translate(${mx} ${my}) scale(${mw/24} ${mh/17})">${inner}</g>`;
  }
  else front+=`<g data-detail="mouth" transform="translate(${mx} ${my}) scale(${mw/19} ${mh/12})">${outline(look.mouth===2?'<path d="M-9-3Q0-8 9-3Q7 7 0 7Q-8 6-9-3Z"/><path d="M-4 3q4-8 8-1v6q-4 5-8 0Z" fill="#ff85ad"/>':'<path d="M-9-3Q0 3 9-3Q7 7 0 7Q-7 7-9-3Z"/><path d="M-6-2Q0 2 6-2Q4 2-1 2Z" fill="#fff3ed" stroke="none"/>','#4e234a')}</g>`;
 }
 if(look.paws){
  const p=look.paws===1?'<rect x="-5" y="-2.5" width="10" height="5" rx="2.4"/><path d="M-3-.5h5" stroke="#fff1cd"/>':'<ellipse rx="4" ry="3"/><circle cx="-3.5" cy="-3" r="1"/><circle cx="0" cy="-4" r="1"/><circle cx="3.5" cy="-3" r="1"/>';
  front+=outline(feet.map(([x,y])=>`<g data-detail="paw" transform="translate(${x} ${y})">${p}</g>`).join(''),look.paws===1?'#7fcbed':'#ff9fc4');
 }
 if(look.wings||style==='holo'){
  const type=look.wings||1,main=style==='holo'?'#86e5f1':type===1?'#9c71eb':'#7fcaff';
  back+=`<g data-detail="wings">${anchoredWing(shoulders[0],'left',type,main,'#e9d8ff')}${anchoredWing(shoulders[1],'right',type,main,'#f3d9ff')}</g>`;
 }
 if(look.tail||style==='rainbow'){
  back+=`<g data-detail="tail" transform="translate(${tx} ${ty}) scale(${right?-1:1} 1)">`;
  if(style==='rainbow'){
    back+='<path d="M4 3Q-26 10-25-10Q-25-19-17-20" fill="none" stroke="#382753" stroke-width="14" stroke-linecap="round"/>'+
     ['#ff839b','#ffd96c','#a0ef85','#68ceed','#b493ff'].map((c,i)=>`<path d="M2 ${i*2-2}Q${-21-i*1.1} ${9+i} ${-21-i*1.35}-10Q${-21-i} ${-14-i} -17 ${-15-i*2}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round"/>`).join('');
  }else{
    back+=outline(look.tail===1?'<path d="M4 5Q-18 10-22-9Q-23-18-15-18Q-8-17-11-10Q-13-3-6-1L5-2Z"/>':'<path d="M4 7Q-8 6-19-7L-15-13Q-7-2 5 0Z"/><path d="m-20-19 2-6 4 5 6 1-4 4 2 6-6-2-5 3-1-6-5-3Z" fill="#ffcf60"/>','#a275e2');
  }
  back+='</g>';
 }
 return sourceLayer('dress-back',back,asset,w,h)+sourceLayer('dress-front',front,asset,w,h);
}
export function effectArt(style){
 let svg='';
 if(style==='gold')svg=[star(35,47,8,'#ffe57b'),star(151,46,9,'#ffec92'),star(147,131,6,'#ffe297')].join('');
 if(style==='cosmic')svg='<ellipse cx="100" cy="131" rx="72" ry="20" transform="rotate(-13 100 131)" fill="none" stroke="#be8bff" stroke-width="3" opacity=".8"/>'+star(32,66,8,'#ddd1ff')+star(163,49,9,'#f8e9ff')+star(151,111,5,'#83deff');
 if(style==='ice')svg=outline('<path d="m27 126 7-19 9 21-4 11-12 1Z"/><path d="m148 127 14-18 6 15-6 14-12-1Z"/>','#97e7fd')+star(150,68,7,'#c4faff');
 if(style==='aurora')svg='<path d="M18 127Q68 161 181 105M18 138Q84 174 181 116" fill="none" stroke="#a3ffe6" stroke-width="3" opacity=".7"/>'+star(44,55,7,'#a3ffe6');
 if(style==='comet')svg='<path d="M28 144Q105 159 176 91" fill="none" stroke="#ffd681" stroke-width="4" opacity=".78"/>'+star(174,89,9,'#fff0ab')+star(44,147,6,'#ffe488');
 if(style==='prism')svg='<circle cx="100" cy="98" r="67" fill="none" stroke="#cfb7ff" stroke-width="2.8" opacity=".62"/>'+star(42,57,9,'#94f4ff')+star(160,65,10,'#ffc4eb')+star(142,139,7,'#fff4af');
 return wrap('effect-particles',svg);
}
