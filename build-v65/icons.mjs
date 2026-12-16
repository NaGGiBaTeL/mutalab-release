const shapes={
 energy:'<path d="M22 4 9 27h13l-2 17 20-26H26l4-14Z" fill="#ffe478"/><path d="m22 13-6 10h8" fill="none" stroke="#fff9dc"/>',
 spark:'<path d="M24 3q2 15 18 21-16 5-18 21Q19 30 5 24 20 18 24 3Z" fill="#ffb5fd"/><path d="M24 11q2 9 10 13-9 4-10 12-3-8-11-12 8-4 11-13Z" fill="#fff3bc"/><circle cx="36" cy="12" r="3" fill="#a5f8ff"/>',
 lab:'<path d="M17 5h14m-11 0v13L10 34c-2 4 0 8 5 8h18c5 0 7-4 5-8L28 18V5" fill="#c6a9ff"/><path d="M15 31q9-7 18 0l4 5q2 5-4 5H15q-6 0-4-5Z" fill="#dc65ff"/><path d="M17 25h8m-6 9h1m8 3h1" fill="none" stroke="#fff"/>',
 team:'<path d="M13 25c-8 9-5 16 1 16 5 0 6-4 10-4s6 4 10 4c7 0 8-7 1-16-5-7-17-7-22 0Z" fill="#fcb476"/><ellipse cx="9" cy="21" rx="5" ry="7" fill="#ffb57d"/><ellipse cx="19" cy="12" rx="5" ry="7" fill="#ffe189"/><ellipse cx="29" cy="12" rx="5" ry="7" fill="#ffe189"/><ellipse cx="39" cy="21" rx="5" ry="7" fill="#ffb57d"/>',
 map:'<path d="m6 11 12-4 12 4 12-4v30l-12 5-12-5-12 5Z" fill="#91e794"/><path d="M18 7v30m12-26v31" fill="none"/><path d="M38 13c0 6-8 14-8 14s-8-8-8-14a8 8 0 1 1 16 0Z" fill="#ff9571"/><circle cx="30" cy="13" r="2" fill="#fff"/>',
 puzzle:'<path d="M16 12h16c6 0 11 17 10 22-1 6-7 7-14-2h-8C13 41 7 40 6 34c-1-5 4-22 10-22Z" fill="#c9bcff"/><path d="M16 18v10m-5-5h10" fill="none"/><circle cx="33" cy="19" r="2" fill="#ff89bc"/><circle cx="36" cy="25" r="2" fill="#80f1cc"/>',
 dex:'<path d="M4 10q11-5 20 1 9-6 20-1v29q-11-3-20 1-9-4-20-1Z" fill="#ffe1a1"/><path d="M24 13v25M9 29l8-1m14 0 8 1" fill="none"/><path d="m14 14 2 4 5 1-4 3 1 5-4-2-4 2 1-5-4-3 5-1Z" fill="#ff9867"/>',
 gold:'<circle cx="24" cy="24" r="19" fill="#ffad20"/><circle cx="24" cy="23" r="13" fill="#ffe16e"/><path d="m24 13 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" fill="#ffab27"/>',
 dna:'<path d="M12 5c35 0 5 38 24 38M36 5C2 5 31 43 12 43M16 11l13 6M16 20l15 7m-12 6 12 4" fill="none" stroke="#ff9bed" stroke-width="4"/>',
 gem:'<path d="m6 16 9-9h18l9 9-18 25Z" fill="#d095ff"/><path d="M6 16h36M15 7l9 34 9-34" fill="none" stroke="#f6dbff"/>',
 bolt:'<path d="M27 4 10 26h13l-2 18 17-24H25Z" fill="#ffe07a"/>',
 chest:'<path d="M6 21q0-12 9-13h18q9 1 9 13v17H6Z" fill="#e1a061"/><path d="M6 22h36v6H6M10 19l3-10m23 10-2-10M12 28v10m24-10v10" fill="none" stroke="#ffe273" stroke-width="4"/><rect x="20" y="21" width="8" height="10" rx="2" fill="#ffdc72"/>',
 star:'<path d="m24 4 6 12 14 2-10 10 2 14-12-7-12 7 2-14L4 18l14-2Z" fill="#ffd66e"/>'
};
// Navigation stickers share the same source everywhere, not just in the dock.
// Per-instance gradient IDs keep repeated icons independent during rerenders.
const stickers={
 gold:{
  palette:[['#fff397','#ffa52b'],['#ffde53','#eb7b21'],['#fffbc5','#ffe154']],
  art:(g,h,j)=>`<circle cx="24" cy="24" r="20" fill="${g}"/><circle cx="24" cy="24" r="14" fill="${h}" stroke-width="1.8"/>
  <path d="m24 13 3.3 6.7 7.3 1-5.3 5.2 1.3 7.3-6.6-3.5-6.6 3.5 1.3-7.3-5.3-5.2 7.3-1Z" fill="${j}" stroke="#ab5723" stroke-width="1.6"/>
  <path d="M8 20q2-9 10-12m9 33q7-1 11-7" fill="none" stroke="#fff9cd" stroke-width="2"/>`
 },
 dna:{
  palette:[['#ffd1fc','#ed63d6'],['#bafcff','#7a90fb'],['#fff6ff','#c6bbff']],
  art:(g,h,j)=>`<path d="M14 9l18 1m-15 7 11 2m-9 9 10 2m-14 8 18 2" fill="none" stroke="#382556" stroke-width="6.8"/>
  <path d="M14 9l18 1m-15 7 11 2m-9 9 10 2m-14 8 18 2" fill="none" stroke="${j}" stroke-width="3.9"/>
  <path d="M12 5c0 11 4 14 12 19s12 8 12 19M36 5c0 11-4 14-12 19s-12 8-12 19" fill="none" stroke="#382556" stroke-width="9"/>
  <path d="M12 5c0 11 4 14 12 19s12 8 12 19" fill="none" stroke="${g}" stroke-width="5.6"/><path d="M36 5c0 11-4 14-12 19s-12 8-12 19" fill="none" stroke="${h}" stroke-width="5.6"/>`
 },
 gem:{
  palette:[['#fff0ff','#de8bff'],['#ea8cff','#8742dc'],['#c174ff','#5b3fcf']],
  art:(g,h,j)=>`<path d="M4 17 13 7h22l9 10-20 25Z" fill="${h}"/>
  <path d="M4 17 13 7h22l9 10H4Z" fill="${g}" stroke-width="1.5"/><path d="m24 42 8-25h12Z" fill="${j}" stroke-width="1.5"/>
  <path d="m13 7 5 10 6 25m11-35-3 10" fill="none" stroke="#f9ceff" stroke-width="1.65"/><path d="m9 16 6-6h8" fill="none" stroke="#fff6ff" stroke-width="2"/>`
 },
 spark:{
  palette:[['#fffbcc','#ff9be1'],['#ffdafa','#d054e8'],['#c5fbff','#6b9bff']],
  art:(g,h,j)=>`<path d="M23 3q2 15 18 21-16 5-18 21Q19 30 5 24 20 18 23 3Z" fill="${h}"/>
  <path d="M23 11q2 9 10 13-9 4-10 12-3-8-11-12 8-4 11-13Z" fill="${g}" stroke-width="1.1"/>
  <path d="m39 4 2.3 5.6L47 12l-5.7 2.2L39 20l-2.2-5.8-5.8-2.2 5.8-2.4Z" fill="${j}" stroke-width="1.4"/>`
 },
 energy:{
  palette:[['#fff9a6','#ffaa3c'],['#fffdf2','#ffd76b'],['#fff4af','#ffa568']],
  art:(g,h)=>`<path d="M25 3 8 27h13l-2 18 21-26H27l6-16Z" fill="${g}"/><path d="m27 6-5 14h12l-7 7H17l-3 1h-2Z" fill="${h}" stroke="none"/><path d="m24 9-7 11" fill="none" stroke="#fffdee" stroke-width="2"/>`
 },
 music:{
  palette:[['#fff5ff','#bde9ff'],['#dabdff','#9a76ee'],['#f5cfff','#c972eb']],
  art:(g,h)=>`<path d="M18 10v20c-5-2-12 0-12 6 0 5 7 7 12 4 3-2 4-5 4-8V17l15-4v12c-5-2-12 0-12 6 0 5 7 7 12 4 3-2 4-5 4-8V5Z" fill="${g}"/><path d="m20 11 19-4v5l-19 4Z" fill="${h}" stroke="none"/><path d="M9 35q2-4 6-3m13-3q2-4 6-3" stroke="#fff" stroke-width="1.8" fill="none"/>`
 },
 lab:{
  palette:[['#fbf8ff','#a88cf8'],['#ffb8ff','#c045e8'],['#98f8ff','#369add']],
  art:(g,h,j)=>`<path d="M17 7h15v6h-3v10l10 13q3 6-4 8H13q-7-2-4-8l10-13V13h-2Z" fill="${g}"/>
  <path d="M13 34q5-7 11-2 7 4 11-1l4 6q2 5-4 5H13q-6 0-3-5Z" fill="${h}"/>
  <path d="M17 7q0-2 2-2h10q3 0 3 2v3H17Z" fill="${j}"/>
  <path d="m18 27-4 7m6-17v5" stroke="#fff6ff" stroke-width="2.1" opacity=".8"/><circle cx="23" cy="36" r="2" fill="#fff3ff" stroke="none"/><circle cx="30" cy="38" r="1.25" fill="#f3d9ff" stroke="none"/><path d="M7 15l1.5 3.5L12 20l-3.5 1L7 25l-1-4-4-1 4-1.5Z" fill="#bafcff" stroke-width="1.2"/>`
 },
 team:{
  palette:[['#ffe69b','#ff9b60'],['#fff2c6','#ffc977'],['#ffc0bd','#fb768f']],
  art:(g,h,j)=>`<path d="M12 30q5-10 12-10t12 10q5 9-2 13c-4 2-7-2-10-2s-6 4-10 2q-7-4-2-13Z" fill="${g}"/>
  <ellipse cx="9.5" cy="21" rx="5.4" ry="7.5" transform="rotate(-23 9.5 21)" fill="${h}"/><ellipse cx="18.2" cy="12.2" rx="5.1" ry="7.5" transform="rotate(-12 18.2 12.2)" fill="${h}"/>
  <ellipse cx="29.8" cy="12.2" rx="5.1" ry="7.5" transform="rotate(12 29.8 12.2)" fill="${h}"/><ellipse cx="38.5" cy="21" rx="5.4" ry="7.5" transform="rotate(23 38.5 21)" fill="${h}"/>
  <path d="M17 32q7-8 14 0-3 6-7 6t-7-6Z" fill="${j}" stroke="none"/><path d="m6 18 2-2m8-5 2-2m11 1 1-1" stroke="#fff8d8" stroke-width="1.7"/>`
 },
 map:{
  palette:[['#e3ffb5','#70d884'],['#92f3ff','#4b9ce7'],['#ffbf6a','#fc5679']],
  art:(g,h,j)=>`<path d="m5 14 12-5 12 4 14-5v28l-14 6-12-5-12 5Z" fill="${g}"/>
  <path d="m17 9 12 4v29l-12-5Z" fill="${h}"/>
  <path d="m9 31 5-4 9 2 6 6 11-3" fill="none" stroke="#fffbe0" stroke-width="2" stroke-dasharray="2.6 3.1"/>
  <path d="M39 13c0 5-5 10-10 14-5-4-10-9-10-14a10 10 0 1 1 20 0Z" fill="${j}"/>
  <circle cx="29" cy="13" r="3.5" fill="#fff6c1" stroke-width="1.4"/><path d="M22 10q2-4 6-4" fill="none" stroke="#fff1d2" stroke-width="1.5"/>`
 },
 chest:{
  palette:[['#e7a767','#a85655'],['#fff2a1','#f6ac39'],['#9be8ff','#5681f6']],
  art:(g,h,j)=>`<path d="M5 22q0-13 12-15h14q12 2 12 15v16q0 4-5 4H10q-5 0-5-4Z" fill="${g}"/>
  <path d="M5 22h38v7H5Z" fill="${h}"/><path d="M15 8q-5 6-5 14m22-14q5 6 5 14M11 30v10m26-10v10" fill="none" stroke="#ffd574" stroke-width="3"/>
  <rect x="19" y="21" width="10" height="13" rx="2.5" fill="${h}"/><path d="m24 24 2.6 3-2.6 3-2.6-3Z" fill="${j}" stroke-width="1.2"/>
  <path d="M17 12h9m8 3 1 2M8 24h7" fill="none" stroke="#fff4cc" stroke-width="1.7"/>`
 },
 dex:{
  palette:[['#dfc2ff','#7045c1'],['#fff4cf','#f2ca8b'],['#ffbc78','#f67f8d']],
  art:(g,h,j)=>`<path d="M3 11q12-5 21 2 9-7 21-2v28q-12-3-21 4-9-7-21-4Z" fill="${g}"/>
  <path d="M5 9q11-5 19 1 8-6 19-1v24q-11-3-19 4-8-7-19-4Z" fill="${h}"/>
  <path d="M24 13v23m5-15 9-2m-9 7 9-1m-28 3 9 1" fill="none" stroke="#b37c66" stroke-width="1.65"/>
  <path d="m14 13 1.6 3.3 3.6.7-2.6 2.5.5 3.6-3.1-1.7-3.2 1.7.6-3.6-2.6-2.5 3.6-.7Z" fill="${j}" stroke-width="1.5"/><path d="M8 10q5-1 9 0m14 0q4-1 8 0" fill="none" stroke="#fffdf3" stroke-width="1.6"/>`
 }
};
let artSerial=0;
export const glyph=(name,cls='')=>{
 const sticker=Object.hasOwn(stickers,name)?stickers[name]:null;
 if(!sticker)return `<svg class="glyph ${cls}" viewBox="0 0 48 48" aria-hidden="true" stroke="#4b2a7c" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${shapes[name]||shapes.star}</svg>`;
 const ids=sticker.palette.map((_,i)=>'sticker-'+artSerial+'-'+i);artSerial++;
 const defs=sticker.palette.map(([top,bottom],i)=>`<linearGradient id="${ids[i]}" x1="0" x2="0" y1="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`).join('');
 return `<svg class="glyph glyph-sticker ${cls}" data-icon="${name}" viewBox="0 0 48 48" aria-hidden="true" stroke="#33204f" stroke-width="2.55" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${sticker.art(...ids.map(id=>'url(#'+id+')'))}</svg>`;
};
