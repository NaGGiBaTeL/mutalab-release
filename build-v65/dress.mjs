import {isIndividualAsset} from './individual-art.mjs';
import {spriteAnchors} from './sprite-anchors.mjs';

const colors=['','sky','violet','coral','sun','prism'];
export const tintClass=look=>colors[look?.tint]?' dress-tint-'+colors[look.tint]:'';
const star=(x,y,n,fill)=>`<path d="M${x} ${y-n}q1 ${n-1} ${n} ${n}q-${n-1} 1 -${n} ${n}q-1 -${n-1} -${n} -${n}q${n-1}-1 ${n}-${n}Z" fill="${fill}"/>`;
const dot=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const square=(x,y,n,fill)=>`<rect x="${x}" y="${y}" width="${n}" height="${n}" fill="${fill}"/>`;
export function effectPhase(ms,period,offset=0){
 const t=(Number.isFinite(ms)?Math.max(0,ms):0)+offset;
 return -(t%period);
}
const fx=(kind,svg,style,extra='')=>svg?`<svg class="pet-fx ${kind}" data-effect="${style}" viewBox="0 0 200 185" aria-hidden="true" focusable="false" ${extra}>${svg}</svg>`:'';
const colorsTail=['#ff79ab','#ffb46f','#fff387','#adfb9c','#78e7ff','#b693ff'];
export function effectArt(style,ms=0){
 const loop=(key,period,offset,svg)=>`<g class="fx-motion fx-${key}" style="animation-duration:${period}ms;animation-delay:${effectPhase(ms,period,offset).toFixed(2)}ms">${svg}</g>`;
 const spark=(spots,key='rise')=>spots.map(([x,y,r,c],i)=>loop(key,2350+(i%3)*510,i*731,star(x,y,r,c))).join('');
 let svg='';
 switch(style){
 case 'gold':
  svg=loop('sweep',3200,0,'<path d="M53 140 102 73m-35 79 65-88" fill="none" stroke="#fff4b7" stroke-width="2.1" stroke-linecap="round"/>')+
   spark([[33,110,7,'#ffe178'],[173,112,5,'#fff2b0'],[69,58,5,'#ffec93'],[143,51,7,'#fff6b8'],[137,146,5,'#fff2a4']]);break;
 case 'cosmic':
  svg='<ellipse cx="100" cy="111" rx="78" ry="33" transform="rotate(-16 100 111)" fill="none" stroke="#b48bff" stroke-width="2" opacity=".55"/>'+
   `<g transform="rotate(-16 100 111) translate(100 111) scale(1 .42)">${loop('orbit',4500,0,dot(77,0,6,'#e3ceff')+dot(69,-19,3,'#8bdfff')+dot(58,-35,2,'#b586f9')+dot(-75,0,4,'#e7ebff'))}</g>`+
   spark([[28,79,6,'#abccff'],[166,58,6,'#e1beff'],[143,144,5,'#f8e9ff']],'twinkle');break;
 case 'ice':
  svg=loop('bloom',3650,0,'<path d="m27 143 7-20 9 21-4 9-12 1Zm129 2 12-23 7 19-4 13-13 1Z" fill="#9cf2fa" stroke="#e9fcff" stroke-width="1.5"/>')+
   [[34,52,5],[74,28,4],[153,38,5],[167,76,6],[133,53,4],[56,76,3]].map(([x,y,r],i)=>loop('fall',2650+i*210,i*729,
     `<path d="M${x-r} ${y}h${r*2}m-${r*1.5}-${r*.86} ${r} ${r*1.72}m-${r} 0 ${r}-${r*1.72}" fill="none" stroke="#d4fbff" stroke-width="1.6" stroke-linecap="round"/>`)).join('');break;
 case 'pixel':
  svg=loop('scan',3150,0,'<path d="M37 101h19m94 0h15M32 105h10m125 0h8" stroke="#91effc" stroke-width="2.5" opacity=".7"/>')+
   [[27,127,7,'#8dfdff'],[171,130,6,'#da9cff'],[158,56,6,'#8dfdff'],[44,61,5,'#f2b0e8'],[118,41,5,'#fff1a0'],[33,102,4,'#f2b0e8']].map(([x,y,n,c],i)=>loop('pixel',2800+i*165,i*541,square(x,y,n,c))).join('');break;
 case 'aurora':
  svg=[['#95f8dc',112,0],['#84cbff',127,430],['#c2a7ff',142,825]].map(([c,y,i])=>loop('aurora',4550,i,
    `<path d="M14 ${y}Q57 ${y+32} 98 ${y-3}T188 ${y-13}" fill="none" stroke="${c}" stroke-width="3.3" stroke-linecap="round"/>`)).join('')+
   spark([[32,73,4,'#cbfff3'],[166,62,7,'#b5ffe0'],[125,151,5,'#8fffff']],'twinkle');break;
 case 'comet':
  svg=loop('comet',3600,0,'<path d="M13 142Q56 150 100 98" fill="none" stroke="#f59457" stroke-width="7" stroke-linecap="round" opacity=".5"/><path d="M25 136Q65 139 105 93" fill="none" stroke="#ffd28c" stroke-width="3.6" stroke-linecap="round"/>'+star(103,95,10,'#fff4bf'))+
   spark([[37,145,5,'#faa369'],[151,120,7,'#ffd680'],[166,68,5,'#fff4bf']]);break;
 case 'prism':
  svg=loop('prism',5400,0,'<path d="M100 18 174 61 174 127 100 169 26 127 26 61Z" fill="none" stroke="#adf3ff" stroke-width="2.5" stroke-dasharray="51 17 10 5"/><path d="M100 18 174 61 174 127 100 169 26 127 26 61Z" fill="none" stroke="#f6adff" stroke-width="2" stroke-dasharray="17 51 3 10" stroke-dashoffset="19"/>')+
   spark([[43,54,9,'#95fdff'],[154,69,7,'#ffd5fc'],[51,131,5,'#dfafff'],[143,138,7,'#fff3b7']],'twinkle');break;
 case 'holo':
  svg=spark([[32,76,7,'#91eaff'],[164,83,7,'#efb0fc'],[36,126,5,'#92f3ff'],[167,127,5,'#dcd5ff']],'twinkle');break;
 case 'rainbow':
  svg=spark([[32,115,5,'#ffc4eb'],[164,118,5,'#ffffb7'],[52,148,5,'#a8ffe1']],'twinkle');break;
 }
 return fx('pet-fx-ambient',svg,style);
}
export function attachedEffectArt(asset,style,ms=0){
 const source=spriteAnchors[asset];
 if(!source||!['rainbow','holo'].includes(style))return '';
 const [w,h,,,,,wings,[x,y,right]]=source;
 const loop=(className,period,offset,markup)=>`<g class="fx-motion ${className}" style="animation-duration:${period}ms;animation-delay:${effectPhase(ms,period,offset).toFixed(2)}ms">${markup}</g>`;
 let inner;
 if(style==='rainbow'){
  // Trailing light starts at the painted tail contour, not at a fixed UI position.
  const strokes=colorsTail.map((color,i)=>`<path d="M0 ${-1+(i-3)*1.25} Q-14 ${10+i} -22 ${5+i*.74}Q-26 ${2+i*.9} -27 ${-4+i}" fill="none" stroke="${color}" stroke-width="1.15" stroke-linecap="round" stroke-dasharray="26 5 1 4"/>`).join('');
  inner=`<g transform="translate(${x} ${y}) scale(${right?-1:1} 1)">${loop('fx-rainbow',2700,0,strokes)}</g>`;
 }else{
  inner=wings.map(([x,y],i)=>`<g transform="translate(${x} ${y-5}) scale(${i?-1:1} 1)">${loop('fx-holo',3250,i*580,
   '<path d="M0 5Q-10 0-19-11m18 19Q-12 4-22-9m23 20Q-11 13-23-4" fill="none" stroke="#c0efff" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="17 4 3 5"/>'+star(-22,-7,3.8,'#ffd2fe'))}</g>`).join('');
 }
 return `<svg class="pet-fx pet-fx-attached" data-effect="${style}" viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><g transform="scale(${w/100} ${h/100})">${inner}</g></svg>`;
}

const surfaceLoops=Object.freeze({
 gold:3250,cosmic:5300,rainbow:4100,ice:3900,pixel:3250,holo:4300,aurora:5600,comet:3600,prism:5900,hologram:4700
});
// A texture passing over the monster uses the exact WebP alpha silhouette.
// Free variants preserve that alpha mask, so preview, hybrid and battle align.
export function spriteEffectArt(asset,style,ms=0){
 if((!Object.hasOwn(spriteAnchors,asset)&&!isIndividualAsset(asset))||!Object.hasOwn(surfaceLoops,style))return '';
 const period=surfaceLoops[style];
 return `<span aria-hidden="true" class="sprite-fx-surface sprite-fx-${style}" data-sprite-effect="${style}" style="--sprite-mask:url('assets/${asset}.webp');animation-duration:${period}ms;animation-delay:${effectPhase(ms,period).toFixed(2)}ms"></span>`;
}
