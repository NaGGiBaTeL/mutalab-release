import {hybridRows} from './hybrid-data.mjs';
import {glyph} from './icons.mjs';
export const catalogueRows=[
 'cat','rabbit','shark','cactus','penguin','toadtv',
 'dragon','icefox','donut','hamster','cloud','phoenix',
 'cactula','banana','cyclops','melon','crab','unicorn',
 'catdragon','robik','toad','tv',
 'volcano','plainham','spider','pastry','ghost','watermelon','plaincrab','rocket','duck','bolt','bear','vapor','croc','plantain','pingvolcano','thunderduck','unicornbase','puffeye','wingcat','sharkpenguin','leafflare'
];
export const rarity={cat:'base',rabbit:'base',shark:'odd',cactus:'odd',penguin:'rare',toadtv:'rare',dragon:'rare',icefox:'rare',donut:'epic',hamster:'epic',cloud:'epic',phoenix:'legend',cactula:'rare',banana:'base',cyclops:'odd',melon:'odd',crab:'rare',unicorn:'legend',catdragon:'rare',robik:'odd',toad:'rare',tv:'rare',volcano:'rare',plainham:'base',spider:'base',pastry:'base',ghost:'odd',watermelon:'base',plaincrab:'base',rocket:'odd',duck:'base',bolt:'odd',bear:'base',vapor:'odd',croc:'base',plantain:'base',pingvolcano:'epic',thunderduck:'epic',unicornbase:'legend',puffeye:'rare',wingcat:'rare',sharkpenguin:'rare',leafflare:'legend'};
const present=new Set(catalogueRows);
for(const [id,,,,tier] of hybridRows){if(!present.has(id))catalogueRows.push(id);rarity[id]=tier}
export const rareName={all:'Все',base:'Обычный',odd:'Необычный',rare:'Редкий',epic:'Эпический',legend:'Легендарный'};
export const parts={
 eyes:['Глаза','eye',['Лазурные','Прищур']],mouth:['Рот','mouth',['Открытая улыбка','Ухмылка']],paws:['Лапы','team',['Ледяные','Розовые']],
 wings:['Крылья','wing',['Сиреневые','Розовые']],tail:['Хвост','tail',['Сиреневый','Лазурный']],tint:['Окрас','tint',['Голубой','Лиловый','Коралловый','Солнечный','Радужный']]
};
export const tint=['#9ce751','#50cafa','#ae75fb','#ff647d','#ffd44a','conic-gradient(#4bd9e9,#744df9,#ff75a6,#ffe064,#7fea5e,#4bd9e9)'];
const shapes={
 eye:'<path d="M3 24q21-24 42 0-21 24-42 0Z" fill="#c7d7fd"/><circle cx="24" cy="24" r="10" fill="#425ab0"/><circle cx="26" cy="21" r="3" fill="#fff"/>',
 mouth:'<path d="M7 16q17 7 34 0-4 23-17 23T7 16Z" fill="#52235a"/><path d="M15 31q9-9 18 0-9 11-18 0Z" fill="#f98faf"/>',
 wing:'<path d="M9 34Q8 14 29 11l13-5q1 10-7 13 3 6-5 9 0 7-8 9-5 5-13-3Z" fill="#80dfff"/>',
 tail:'<path d="M7 29q4 13 16 6 8-5 6-14l-2-9 10 5 5-6q4 18-6 28-17 14-30-4Z" fill="#78da73"/>',
 tint:'<path d="M24 7c17 0 22 17 13 24-4 3-9 0-10 5-1 6-6 8-12 5C2 34 5 10 24 7Z" fill="#ffe39e"/><circle cx="17" cy="19" r="4" fill="#ec7da4"/><circle cx="27" cy="16" r="4" fill="#7d83fb"/><circle cx="33" cy="24" r="4" fill="#7bd6fc"/>',
 brush:'<path d="m22 27 15-21q7-4 8 2L30 33Z" fill="#ffb365"/><path d="M24 27q-11 0-10 10-3 5-8 5 13 6 19-1 6-6-1-14Z" fill="#a16b50"/>',
 shine:'<path d="M24 4q2 17 19 20-17 3-19 20Q21 27 5 24 21 21 24 4Z" fill="#d2cdff"/>',
 strength:'<path d="M11 35q-8-8 3-14l5-12q5-7 12-1l-1 8-8 1-3 8q28-16 26 5-2 14-21 13-7-1-13-8Z" fill="#ffcb5c"/>',
 brain:'<path d="M26 8q11-5 12 6 8 2 6 10 4 9-4 12-4 4-13 3-4 8-9 2l-1-6Q6 38 6 26 1 17 12 14q4-10 14-6Z" fill="#fa92d9"/><path d="M25 14q-4 7 0 14m6-10 5 2m-22 0 4 5m13 7 4-3" fill="none"/>',
 clover:'<path d="M24 18q-8-16-15-9t5 15Q1 25 6 35q5 9 16-2l-3 11 8 1 1-13q11 13 16 3 5-9-10-12 14-7 6-15-8-7-16 10Z" fill="#9ae86a"/>',
 heart:'<path d="M24 40 7 25C-7 9 14 2 24 15 34 2 55 9 41 25Z" fill="#ff84a1"/>'
};
export const dexGlyph=(name,cls='')=>shapes[name]?`<svg class="glyph ${cls}" viewBox="0 0 48 48" aria-hidden="true" stroke="#262354" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">${shapes[name]}</svg>`:glyph(name,cls);
