import {supportLooks} from './support-catalog.mjs';
import {hybridRows} from './hybrid-data.mjs';
export const stats = ['Сила','Скорость','Интеллект','Удача','Выносливость'];
export const statNotes=[
 'Повышает урон обычной атаки и немного усиливает спецприём.',
 'Чем выше скорость, тем раньше монстр ходит в раунде.',
 'Усиливает спецприём. С 15 интеллекта он стоит 2 энергии вместо 3.',
 'Повышает шанс критического удара обычной атакой, до 33%.',
 'Увеличивает запас здоровья: +4 ОЗ за пункт у твоих монстров.'
];
const labDiscounts=[0,3,6,10,12,14,15,17,19,20,22,25];
const labPrices=[65,90,120,165,235,325,450,620,850,1130,1490];
export const labMax=labDiscounts.length;
export function labInfo(level){
 const cap=level+2;
 const tier=level>=11?5:level>=9?4:level>=6?3:level>=3?2:1;
 return {level,cap,tier,discount:labDiscounts[level-1],price:labPrices[level-1]??null};
}
export function fusionCost(level,baseCost){
 return Math.max(1,Math.round(baseCost*(100-labInfo(level).discount)/100));
}
export const elements = {leaf:['Природа','♧','#80ed99'],fire:['Огонь','✷','#ffae72'],water:['Вода','◈','#66deff'],tech:['Техника','ϟ','#e8a9ff']};
export const M={
 cat:['Пушистик','leaf',[7,12,8,11,7],'Любопытный разведчик. Быстрее большинства соперников.'],
 robik:['Робик','tech',[8,8,11,7,10],'Заряжается быстрее рядом с командой и силён против природы.'],
 dragon:['Дракоша','fire',[12,6,9,6,10],'Мощный огненный удар, но не любит спешку.'],
 shark:['Акулик','water',[11,8,8,6,11],'Спокойный боец с большим запасом выносливости.'],
 cactus:['Кактусик','leaf',[8,7,10,9,12],'Колючий защитник.'],
 toad:['Квак','water',[7,10,12,9,9],'Выигрывает за счёт точных спецприёмов.'],
 tv:['Телевичок','tech',[9,6,14,8,10],'Умеет вычислять чужой следующий ход.'],
 catdragon:['Котодракон','fire',[14,11,12,10,11],'Быстрый огненный гибрид с мощным спецприёмом.'],
 cactula:['Кактула','leaf',[12,10,12,10,15],'Колючая акула: природа и выносливость.'],
 toadtv:['Жабовизор','tech',[11,11,16,11,12],'Ловит сигнал и пробивает защиту спецприёмом.'],
 rabbit:['Слизайчик','leaf',[7,11,8,10,9],'Прыгучий слизень с длинными ушами.'],
 penguin:['Пингвинчик','water',[9,8,10,9,10],'Маленький, но крепкий водный боец.'],
 icefox:['Ледолис','water',[10,12,10,7,9],'Быстрая лисица с ледяными иголками.'],
 donut:['Пончупаук','leaf',[10,10,11,9,9],'Паучок в хрустящей сахарной броне.'],
 hamster:['Хомяк 3000','tech',[10,7,12,8,12],'Хомяк управляет механической бронёй.'],
 cloud:['Облачный мишка','water',[9,9,11,8,12],'Мягкий с виду, выносливый в бою.'],
 banana:['Бананодил','leaf',[10,8,8,10,11],'Солнечный зелёный крокодил в банановой кожуре.'],
 cyclops:['Глазастик','tech',[8,10,11,10,8],'Одноглазый разведчик с антеннами.'],
 melon:['Арбузрак','leaf',[9,10,9,10,9],'Добрый призрак с любимым арбузом.'],
 crab:['Крабонавт','tech',[10,8,11,9,11],'Краб в скафандре с прочными клешнями.'],
 phoenix:['Феникс','fire',[12,11,10,9,9],'Огненная птица с быстрым ходом.'],
 unicorn:['Слизерог','leaf',[10,11,11,11,10],'Пружинистый слизень с радужным хвостом и волшебным рогом.'],
 volcano:['Лавалун','fire',[12, 5, 8, 7, 13],'Каменный малыш с горячей лавой внутри.'],
 plainham:['Хомяк','leaf',[7, 9, 10, 12, 8],'Маленький, запасливый и на удивление удачливый.'],
 spider:['Паучок','leaf',[8, 12, 10, 8, 7],'Шустрый разведчик с восемью лапами.'],
 pastry:['Пончик','leaf',[7, 6, 9, 12, 11],'Сладкий кругляш. Любит собирать посыпку.'],
 ghost:['Привиденька','tech',[7, 12, 11, 9, 8],'Бесшумно парит и застает соперников врасплох.'],
 watermelon:['Арбузик','leaf',[8, 6, 8, 11, 12],'Полосатый и крепкий, хоть с виду и мягкий.'],
 plaincrab:['Крабик','water',[11, 8, 8, 7, 12],'Сильные клешни и крепкий панцирь.'],
 rocket:['Ракетик','tech',[10, 12, 10, 7, 8],'Стартует первым, но не любит долгие бои.'],
 duck:['Кряк','water',[8, 11, 9, 10, 9],'Юркий утёнок с громким кряком.'],
 bolt:['Молния','tech',[9, 13, 9, 7, 8],'Резкий электрический разряд, который почти невозможно догнать.'],
 bear:['Мишка','leaf',[11, 6, 8, 8, 13],'Удерживает первую линию, пока команда готовится к атаке.'],
 vapor:['Облачко','water',[6, 11, 10, 11, 8],'Лёгкое облачко, которое ловит попутный ветер.'],
 croc:['Кроки','water',[11, 8, 8, 8, 11],'Зубастый пловец, хорош в затяжных боях.'],
 plantain:['Бананчик','leaf',[8, 8, 8, 12, 9],'Солнечный фрукт с удивительным везением.'],
 pingvolcano:['Пингвулкан','fire',[13, 7, 10, 8, 14],'Вулканическая шапка превращает снежки в огненные заряды.'],
 thunderduck:['Громокряк','tech',[10, 13, 11, 9, 10],'Разгоняет электричество быстрыми взмахами крыльев.'],
 unicornbase:['Единорожек','leaf',[9, 10, 10, 12, 10],'Радужный единорог. Его рог приносит удачу.'],
 puffeye:['Пушеглаз','tech',[9, 11, 14, 9, 11],'Пушистый гибрид с огромным глазом-сканером.'],
 wingcat:['Крылолап','water',[9, 13, 10, 10, 9],'Снежный котёнок с крыльями и быстрым первым ходом.'],
 sharkpenguin:['Акулопинг','water',[12, 9, 9, 10, 13],'Быстро ныряет и держит удар в акульем капюшоне.'],
 leafflare:['Листокрыл','fire',[13, 11, 10, 10, 11],'Огненная птица и кактус подарили ему крылья и шипы.'],
 sprout:['Споровик','leaf',[7,6,6,4,6],'Проверяет, как ты выбираешь стихию.'],
 moss:['Мохолап','leaf',[10,9,7,7,9],'Перед тяжёлым ударом замирает на ход.'],
 slime:['Желейник','water',[10,11,8,9,10],'Тушит огонь. Природа даёт преимущество.'],
 spark:['Карамельная Искра','fire',[12,13,9,9,11],'Силен в атаке. Вода охлаждает его.'],
 bot:['Пузырьбот','tech',[14,10,12,8,13],'Часто закрывается щитом.'],
 boss:['Король Спор','leaf',[14,9,13,10,15],'Хранитель грибного леса.'],
 king:['Капитан Глубин','water',[15,12,13,10,16],'Хранитель подводного города.'],
 titan:['Титан МутаЛаб','tech',[17,12,15,12,17],'Хранитель реактора. Чередует рывки и щит.']
};
export const catalogueUnlocks={
 1:['rabbit','spider'],2:['penguin','pastry'],3:['shark','cactus'],
 4:['icefox','volcano'],5:['duck','plainham'],6:['toad','tv'],
 7:['bear','vapor'],8:['croc','plantain'],9:['cyclops','ghost','watermelon'],
 10:['plaincrab','rocket'],11:['phoenix','bolt'],12:['unicornbase']
};
export const styleIDs=Object.keys(supportLooks);
export const lookLevels={eyes:[1,2,5],mouth:[1,3,6],paws:[1,4,7],wings:[1,5,9],tail:[1,6,10],tint:[1,2,4,6,8,12]};
export const lookKeys=Object.keys(lookLevels);
export function customize(s,id,slot,variant){
 if(!Object.hasOwn(s.owned,id)||!Object.hasOwn(lookLevels,slot)||!Number.isInteger(variant))return false;
 const threshold=lookLevels[slot][variant];
 if(!threshold||s.owned[id]+1<threshold)return false;
 (s.appearance[id]??={})[slot]=variant;return true;
}
const reserveID=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
export function syncReserve(s,reserve){
 const {scope,gold,dna}=reserve??{};
 if(!reserveID(scope)||![gold,dna].every(n=>Number.isSafeInteger(n)&&n>=0)){
   s.paidScope=null;return false;
 }
 const current=s.supportReserves[scope]??{gold:0,dna:0,spentGold:0,spentDna:0};
 const increased=gold>current.gold||dna>current.dna;
 current.gold=Math.max(gold,current.gold);current.dna=Math.max(dna,current.dna);
 s.supportReserves[scope]=current;s.paidScope=scope;
 return increased;
}
export function supply(s,key){
 const r=s.supportReserves?.[s.paidScope];
 return r?Math.max(0,r[key]-r[key==='gold'?'spentGold':'spentDna']):0;
}
export function canTrain(s,id){
 if(!Object.hasOwn(s.owned,id))return false;
 const rank=s.owned[id];
 return rank<labInfo(s.lab).cap&&s.gold+supply(s,'gold')>=38+rank*13&&s.dna+supply(s,'dna')>=6+rank*3;
}
export function crystalDNA(s){
 if(s.gems<1||s.dna>999987)return false;
 s.gems--;s.dna+=12;return true;
}
function pay(s,key,amount){
 const fromReserve=Math.min(amount,supply(s,key));
 if(fromReserve)s.supportReserves[s.paidScope][key==='gold'?'spentGold':'spentDna']+=fromReserve;
 s[key]-=amount-fromReserve;
}
const discoveryCosts={base:8,odd:12,rare:17,epic:25,legend:36};
const discoveryWeights={base:16,odd:10,rare:6,epic:3,legend:1};
const expeditionKits=Object.freeze({
 7:Object.freeze({name:'Стабилизатор глубины',gold:560,dna:100,guard:4}),
 10:Object.freeze({name:'Защита реактора',gold:530,dna:130,guard:8})
});
export function expeditionPrep(s,id){
 if(!Number.isInteger(id)||!Object.hasOwn(expeditionKits,id))return null;
 const kit=expeditionKits[id],opened=s.next>id||(s.preparedExpeditions??[]).includes(id),eligible=!opened&&s.next===id;
 const missingGold=Math.max(0,kit.gold-s.gold-supply(s,'gold')),missingDna=Math.max(0,kit.dna-s.dna-supply(s,'dna'));
 return {id,...kit,opened,eligible,ready:eligible&&!missingGold&&!missingDna,missingGold,missingDna};
}
export function prepareExpedition(s,id){
 const p=expeditionPrep(s,id);
 if(!p?.ready)return false;
 pay(s,'gold',p.gold);pay(s,'dna',p.dna);
 (s.preparedExpeditions??=[]).push(id);return true;
}
export function expeditionGuard(s,id){
 if(id>=10&&expeditionPrep(s,10).opened)return expeditionKits[10].guard;
 if(id>=7&&expeditionPrep(s,7).opened)return expeditionKits[7].guard;
 return 0;
}
export const recipes=hybridRows.map(([out,a,b,,tier])=>({a,b,out,cost:discoveryCosts[tier],weight:discoveryWeights[tier]}));
export const researchIDs=new Map(Object.entries(catalogueUnlocks).flatMap(([stage,list])=>list.map(id=>[id,Number(stage)])));
export const researchCost=id=>researchIDs.has(id)?5+researchIDs.get(id):null;
export function research(s,id){
 const stage=researchIDs.get(id),cost=researchCost(id);
 if(!stage||s.next<=stage||Object.hasOwn(s.owned,id)||s.dna<cost)return false;
 s.dna-=cost;s.owned[id]=0;return true;
}
export const dnaPacks=Object.freeze({
 sample:Object.freeze({name:'Малая пробирка',gold:45,dna:15,stage:0}),
 crate:Object.freeze({name:'Набор пробирок',gold:125,dna:48,stage:3}),
 tank:Object.freeze({name:'Резервуар ДНК',gold:260,dna:110,stage:7})
});
export function buyDNA(s,id){
 if(!Object.hasOwn(dnaPacks,id))return false;
 const {gold,dna,stage}=dnaPacks[id];
 if(s.next<=stage||s.gold<gold||s.dna+ dna>999999)return false;
 s.gold-=gold;s.dna+=dna;return true;
}
export const adDNA=30, adDailyLimit=3;
const adWindow=24*60*60*1000,adCooldown=90*1000;
const recentAds=(s,now)=>s.adGrants.filter(t=>t<=now&&now-t<adWindow);
export function adAllowance(s, now=Date.now()){
 const history=recentAds(s,now);
 return {remaining:Math.max(0,adDailyLimit-history.length),wait:history.length?Math.max(0,history.at(-1)+adCooldown-now):0};
}
export function grantAdDNA(s,now=Date.now()){
 const {remaining,wait}=adAllowance(s,now);
 if(!remaining||wait||s.dna+adDNA>999999)return false;
 s.adGrants=[...recentAds(s,now),now];s.dna+=adDNA;return true;
}
export const byResult=new Map(recipes.map(r=>[r.out,r]));
for(const [id,,,name,,element,attributes,art] of hybridRows){
 if(!Object.hasOwn(M,id))M[id]=[name,element,attributes,art];
}
const pairKey=(a,b)=>a<b?a+':'+b:b+':'+a;
const byPair=new Map(recipes.map(r=>[pairKey(r.a,r.b),r]));
const order=new Map(recipes.map((r,i)=>[r.out,i]));
export const findRecipe=(a,b)=>a&&b&&a!==b?byPair.get(pairKey(a,b)):undefined;
const baseIDs=new Set(['cat','dragon','robik',...Object.values(catalogueUnlocks).flat()]);
const genesOf=id=>{
 const r=byResult.get(id);
 return r?[r.a,r.b]:baseIDs.has(id)?[id]:[];
};
export function crossOptions(a,b){
 if(!a||!b||a===b)return [];
 const results=new Map();
 for(const x of genesOf(a))for(const y of genesOf(b)){
  const r=findRecipe(x,y);
  if(r)results.set(r.out,r);
 }
 return [...results.values()].sort((a,b)=>order.get(a.out)-order.get(b.out));
}
export function experiment(s,a,b){
 if(!a||!b||a===b||![a,b].every(id=>Object.hasOwn(s.owned,id)))return {state:'missing',count:0,cost:0};
 const complete=crossOptions(a,b), remaining=complete.filter(r=>!Object.hasOwn(s.owned,r.out));
 if(!remaining.length)return {state:complete.length?'known':'missing',count:0,cost:0};
 // Keep the price unchanged as this pair's results are discovered.
 const baseCost=complete.length===1?complete[0].cost:Math.ceil(complete.reduce((n,r)=>n+r.cost,0)/complete.length);
 const cost=fusionCost(s.lab,baseCost);
 return {state:s.dna>=cost?'ready':'dna',count:remaining.length,cost};
}
const row=[
 ['Грибная тропа','sprout',0,'Грибной лес'],['Мшистый мост','moss',1,'Грибной лес'],
 ['Споровый круг','boss',2,'Грибной лес'],['Сахарная отмель','slime',4,'Конфетная долина'],
 ['Пекарня искр','spark',4,'Конфетная долина'],['Врата долины','spark',5,'Конфетная долина'],
 ['Подводный шлюз','bot',6,'Подводный город'],['Сад медуз','slime',7,'Подводный город'],
 ['Трон глубин','king',8,'Подводный город'],['Роботный квартал','bot',9,'Город роботов'],
 ['Горячий реактор','spark',10,'Город роботов'],['Ядро МутаЛаб','titan',16,'Город роботов']
];
export const levels=row.map(([name,foe,rank,world],i)=>({id:i+1,name,foe,rank,world,boss:i%3===2,gold:44+i*9,labGrant:i===8?100:0,dna:13+i*3,chapter:Math.floor(i/3)}));
export const fresh=()=>({version:1,economy:2,labScale:2,next:1,gold:100,dna:30,lab:1,active:'cat',owned:{cat:0,dragon:0,robik:0},team:['cat','dragon','robik'],gems:0,styles:{},unlockedStyles:{},appearance:{},favorites:[],supportReserves:{},paidScope:null,preparedExpeditions:[],adGrants:[],sound:true});
const int=(n,lo,hi,d)=>Number.isInteger(n)?Math.min(hi,Math.max(lo,n)):d;
export function clean(x){
 const s=fresh();
 if(x?.version!==1) return s;
 s.next=int(x.next,1,levels.length+1,1);s.gold=int(x.gold,0,999999,100);s.dna=int(x.dna,0,999999,30);s.lab=x.labScale===2?int(x.lab,1,labMax,1):[0,1,4,7,10][int(x.lab,1,4,1)];s.sound=x.sound!==false;
 for(const id of ['cat','dragon','robik',...Object.values(catalogueUnlocks).flat(),...recipes.map(r=>r.out)]) if(Number.isInteger(x.owned?.[id]))s.owned[id]=int(x.owned[id],0,labInfo(labMax).cap,0);
 if(x.economy!==2){
   for(let i=1;i<s.next;i++)for(const id of catalogueUnlocks[i]??[])s.owned[id]??=0;
   // A previous build gave these samples automatically. Never charge for old collections.
   for(const r of recipes)if(Object.hasOwn(s.owned,r.out)){s.owned[r.a]??=0;s.owned[r.b]??=0}
 }
 if(x.supportReserves&&typeof x.supportReserves==='object'){
  for(const [id,v] of Object.entries(x.supportReserves).slice(0,64))if(reserveID(id)&&v&&typeof v==='object'){
   const gold=int(v.gold,0,999999999,0),dna=int(v.dna,0,999999999,0);
   s.supportReserves[id]={gold,dna,spentGold:int(v.spentGold,0,gold,0),spentDna:int(v.spentDna,0,dna,0)};
  }
 }
 if(Array.isArray(x.preparedExpeditions))s.preparedExpeditions=[...new Set(x.preparedExpeditions.filter(id=>Number.isInteger(id)&&id<=s.next&&Object.hasOwn(expeditionKits,id)))];
 if(Array.isArray(x.adGrants))s.adGrants=[...new Set(x.adGrants.filter(t=>Number.isSafeInteger(t)&&t>0&&t<=Date.now()))].sort((a,b)=>a-b).slice(-adDailyLimit);

 if(Object.hasOwn(s.owned,x.active))s.active=x.active;
 const rawTeam=Array.isArray(x.team)?x.team:[s.active,'cat','dragon','robik'];
 const team=[...new Set(rawTeam)].filter(id=>typeof id==='string'&&Object.hasOwn(s.owned,id)).slice(0,3);
 s.team=team.length?team:[s.active];
 s.gems=int(x.gems,0,999,0);
 for(const id of Object.keys(s.owned)){
   const ownedLook=x.appearance?.[id];
   if(ownedLook&&typeof ownedLook==='object')s.appearance[id]=Object.fromEntries(lookKeys.map(k=>[k,int(ownedLook[k],0,lookLevels[k].length-1,0)]));
   const unlocked=x.unlockedStyles?.[id];
   const list=Array.isArray(unlocked)?[...new Set(unlocked)].filter(x=>styleIDs.includes(x)):[];
   if(list.length)s.unlockedStyles[id]=list;
   if(styleIDs.includes(x.styles?.[id]))s.styles[id]=x.styles[id];
 }
 if(Array.isArray(x.favorites))s.favorites=[...new Set(x.favorites)].filter(id=>Object.hasOwn(s.owned,id));
 return s;
}
export function genes(id,rank=0,owned=null){
 const base=M[id][2], recipe=byResult.get(id);
 const inherited=recipe&&owned?M[recipe.a][2].map((v,i)=>Math.floor(((owned[recipe.a]||0)+(owned[recipe.b]||0))/4)):null;
 return base.map((v,i)=>v+Math.round(rank*(i===0||i===4?1.85:1.55))+(inherited?.[i]||0))
}
export function matchup(a,b){return ({fire:'leaf',leaf:'water',water:'fire',tech:'leaf'})[a]===b?1.28:({fire:'leaf',leaf:'water',water:'fire',tech:'leaf'})[b]===a?.82:1}
export const levelSort=stats.length;
export function sortMonsters(ids,owned,statIndex){
 if(!Number.isInteger(statIndex)||statIndex<0||statIndex>levelSort)return [...ids];
 return ids.map((id,i)=>{
  const mine=Object.hasOwn(owned,id);
  const value=statIndex===levelSort?(mine?owned[id]+1:0):genes(id,owned[id]??0,mine?owned:null)[statIndex];
  return {id,i,value};
 }).sort((a,b)=>b.value-a.value||a.i-b.i).map(v=>v.id);
}
export function parentOptions(ids,owned,slots,slot){
 if(slot!==0&&slot!==1)return [];
 return ids.filter(id=>Object.hasOwn(owned,id)&&id!==slots[1-slot]);
}
export function train(s,id){
 if(!Object.hasOwn(s.owned,id))return false;
 const r=s.owned[id], gold=38+r*13, dna=6+r*3;
 if(!canTrain(s,id))return false;
 pay(s,'gold',gold);pay(s,'dna',dna);s.owned[id]++;return true
}
export function upgrade(s){const c=labInfo(s.lab).price;if(c===null||s.gold+supply(s,'gold')<c)return false;pay(s,'gold',c);s.lab++;return true}
export function fuse(s,a,b,random=Math.random){
 const e=experiment(s,a,b);
 if(e.state!=='ready'||typeof random!=='function')return null;
 const candidates=crossOptions(a,b).filter(r=>!Object.hasOwn(s.owned,r.out));
 const total=candidates.reduce((n,r)=>n+r.weight,0);
 const roll=random();
 if(!Number.isFinite(roll)||roll<0||roll>=1)return null;
 let ticket=roll*total;
 let r=candidates.at(-1);
 for(const option of candidates){ticket-=option.weight;if(ticket<0){r=option;break}}
 s.dna-=e.cost;s.owned[r.out]=0;s.active=r.out;return r.out;
}
const plan={sprout:['hit','hit','charge'],moss:['hit','focus','charge','guard'],boss:['focus','charge','hit','guard'],slime:['hit','guard','charge'],spark:['hit','focus','charge'],bot:['guard','hit','charge'],king:['focus','charge','guard','hit'],titan:['hit','guard','focus','charge']};
export const intents={hit:['Удар','Обычная атака.'],guard:['Щит','Снижает обычный урон. Мутация пробивает щит.'],focus:['Подготовка','Соперник не атакует. Следом обычно идёт рывок.'],charge:['Рывок','Сильная атака. Блок снижает урон и даёт энергию.']};
export const intent=b=>plan[b.level.foe][b.turn%plan[b.level.foe].length];
export function newBattle(s,id){
 if(!Number.isInteger(id)||id<1||id>levels.length||id>s.next) return null;
 const pGate=expeditionPrep(s,id);if(pGate&&!pGate.opened)return null;
 const level=levels[id-1], p=genes(s.active,s.owned[s.active],s.owned), e=genes(level.foe,level.rank);
 const pm=37+4*p[4]+expeditionGuard(s,id), em=32+4*e[4];
 return {level,hero:s.active,p,e,pm,em,hp:pm,ehp:em,energy:1,turn:0,result:null,note:'Выбери действие. Соперник заранее показывает свой ход.'}
}
export function action(b,a){
 if(!b||b.result||!['hit','guard','special'].includes(a)||a==='special'&&b.energy<2)return false;
 const [pow,speed,mind,luck]=b.p,[ep,es]=b.e, ai=intent(b);const adv=matchup(M[b.hero][1],M[b.level.foe][1]);
 const crit=(b.turn*37+b.level.id*13+3)%100<Math.min(32,luck);
 let hit=a==='hit'?Math.round((8+pow*1.3)*adv*(crit?1.4:1)*(ai==='guard'?.43:1)):a==='special'?Math.round((12+pow*.64+mind*1.45)*adv):0;
 let enemy=ai==='hit'?8+ep*1.05:ai==='charge'?13+ep*1.47:0;
 if(a==='guard')enemy=Math.round(enemy*.28);else enemy=Math.round(enemy*(adv<1?1.12:adv>1?.93:1));
 const youFirst=a==='guard'||speed>=es;
 if(youFirst){b.ehp=Math.max(0,b.ehp-hit);if(b.ehp>0)b.hp=Math.max(0,b.hp-enemy);else enemy=0}
 else {b.hp=Math.max(0,b.hp-enemy);if(b.hp>0)b.ehp=Math.max(0,b.ehp-hit);else hit=0}
 const change=a==='special'?-2:a==='guard'&&ai==='charge'?2:1;
 b.energy=Math.max(0,Math.min(4,b.energy+change));b.turn++;
 b.note=a==='guard'?enemy?'Блок сработал: потеряно '+enemy+' ОЗ.':'Защита заряжает энергию.':(crit&&a==='hit'?'Крит! ':'')+'Урон сопернику: '+hit+(enemy?' · получено: '+enemy:'.');
 if(!b.ehp)b.result='win';else if(!b.hp)b.result='loss';
 return true
}
export function settle(s,b){
 if(!b?.result||b.paid)return null;b.paid=true;
 const {id,gold,dna}=b.level, first=b.result==='win'&&s.next===id;
 const pay=b.result==='loss'?[10,3]:first?[gold+(b.level.labGrant??0),dna]:[Math.ceil(gold*.43),Math.ceil(dna*.43)];
 s.gold+=pay[0];s.dna+=pay[1];const unlock=[];
 if(first){s.next++;for(const creature of catalogueUnlocks[id]??[])if(!Object.hasOwn(s.owned,creature))unlock.push(creature)}
 return {gold:pay[0],dna:pay[1],first,unlock};
}
export function puzzleDeck(r=Math.random){const a=[0,0,1,1,2,2,3,3,4,4,5,5];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
