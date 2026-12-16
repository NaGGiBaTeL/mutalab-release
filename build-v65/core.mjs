import {resourceCap} from './wallet.mjs';
import {cleanWeeklyTrial} from './weekly-save.mjs';
import {normalizeTacticalModules} from './tactical-modules.mjs';
import {normalizePresets,updatePresetSpecimen} from './team-presets.mjs';
import {starCount,starsOf,boostForStars} from './star-upgrade.mjs';
import {speciesOf,specimenNumber,validCopy,createSpecimen,speciesRepresentative,rememberLineage} from './specimens.mjs';
import {cleanBattleEnergy} from './battle-energy.mjs?v=62';
import {generatedExpedition,maxExpedition} from './endless.mjs';
import {supportLooks} from './support-catalog.mjs';
import {rarity} from './catalogue.mjs';
import {hybridRows} from './hybrid-data.mjs';
export const stats = ['Сила','Скорость','Интеллект','Удача','Выносливость'];
export const statNotes=[
 'Повышает урон обычной атаки и немного усиливает спецприём.',
 'Чем выше скорость, тем раньше монстр ходит в раунде.',
 'Усиливает классовую способность. Она срабатывает на каждом четвёртом личном ходу.',
 'Повышает шанс критического удара обычной атакой, до 33%.',
 'Увеличивает запас здоровья: +4 ОЗ за пункт у твоих монстров.'
];
const labDiscounts=[0,3,6,10,12,14,15,17,19,20,22,25];
const labPrices=[65,90,120,165,235,325,450,620,850,1130,1490];
export const labMax=labDiscounts.length;
export function labInfo(level,endless=false){
 const cap=level+2;
 const tier=level>=11?5:level>=9?4:level>=6?3:level>=3?2:1;
 return {level,cap,tier,mutationTier:Math.floor(level/20),discount:labDiscounts[Math.min(level,labMax)-1],price:labPrices[level-1]??(endless&&level<maxExpedition?Math.min(850000,1600+65*(level-labMax)):null)};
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
 10:['plaincrab','rocket'],11:['bolt']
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
const trainingCurves=[[38,13,650000],[6,3,450000]];
export const trainCost=rank=>trainingCurves.map(([base,step,cap])=>Math.min(cap,base+rank*step));

export function trainingTotal(rank,count){
 return trainingCurves.map(([base,step,cap])=>{
  const linear=Math.min(count,Math.max(0,Math.ceil((cap-base)/step)-rank));
  return linear*(base+rank*step)+step*linear*(linear-1)/2+(count-linear)*cap;
 });
}

export function trainingPlan(s,id,mode=1){
 const rank=s.owned?.[id];
 if(!Object.hasOwn(s.owned??{},id)||!Number.isSafeInteger(rank)||rank<0||![1,5,10,'max'].includes(mode))return {count:0,gold:0,dna:0,ready:false,reason:'invalid'};
 const room=Math.max(0,labInfo(s.lab).cap-rank);
 const wallet=[s.gold+supply(s,'gold'),s.dna+supply(s,'dna')];
 const fits=nums=>nums.every((n,i)=>n<=wallet[i]);
 let count=mode;
 if(mode==='max'){
  let low=0,high=room;
  while(low<high){
   const mid=low+Math.ceil((high-low)/2);
   if(fits(trainingTotal(rank,mid)))low=mid;else high=mid-1;
  }
  count=low;
 }
 const [gold,dna]=trainingTotal(rank,count||1);
 const reason=!room?'cap':count>room?'limit':!count||!fits([gold,dna])?'funds':null;
 const missing=reason==='funds'?[Math.max(0,gold-wallet[0]),Math.max(0,dna-wallet[1])]:[0,0];
 return {count,gold:count?gold:0,dna:count?dna:0,ready:reason===null,reason,missing,room};
}
export function canTrain(s,id){return trainingPlan(s,id).ready}
export function crystalDNA(s){
 if(s.gems<1||s.dna>(resourceCap-12))return false;
 s.gems--;s.dna+=12;return true;
}
function pay(s,key,amount){
 const fromReserve=Math.min(amount,supply(s,key));
 if(fromReserve)s.supportReserves[s.paidScope][key==='gold'?'spentGold':'spentDna']+=fromReserve;
 s[key]-=amount-fromReserve;
}
const discoveryCosts={base:18,odd:30,rare:42,epic:60,legend:90};
const discoveryGold={base:40,odd:75,rare:95,epic:160,legend:260};
const discoveryWeights={base:16,odd:10,rare:6,epic:3,legend:1};
const expeditionKits=Object.freeze({
 10:Object.freeze({name:'Защита реактора',gold:210,dna:65,guard:8})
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
 if(id>=7)return 4;
 return 0;
}
const originalRecipes=hybridRows.map(([out,a,b,,tier])=>({a,b,out,cost:discoveryCosts[tier],gold:discoveryGold[tier],weight:discoveryWeights[tier]}));
// These former samples keep their species genetics. The extra outcome does
// not replace the original hybrid of either pair.
const rareRootRecipes=[
 ['phoenix','volcano','bolt'],
 ['unicornbase','vapor','ghost']
].map(([out,a,b])=>({out,a,b,cost:discoveryCosts.legend,gold:discoveryGold.legend,weight:discoveryWeights.legend,extra:true}));
export const recipes=[...rareRootRecipes,...originalRecipes];
export const researchIDs=new Map(Object.entries(catalogueUnlocks).flatMap(([stage,list])=>list.map(id=>[id,Number(stage)])));
export const researchCost=id=>researchIDs.has(id)?5+researchIDs.get(id):null;
export function research(s,id){
 const stage=researchIDs.get(id),cost=researchCost(id);
 if(!stage||s.next<=stage||speciesRepresentative(s.owned,id)||s.dna<cost)return false;
 s.dna-=cost;createSpecimen(s.owned,id,s.specimenNext??={});return true;
}
export const dnaPacks=Object.freeze({
 sample:Object.freeze({name:'Малая пробирка',gold:55,dna:18,stage:0}),
 crate:Object.freeze({name:'Набор пробирок',gold:140,dna:50,stage:3}),
 tank:Object.freeze({name:'Резервуар ДНК',gold:320,dna:125,stage:7})
});
export const dnaPackModes=Object.freeze([1,10,50,'max']);
export function dnaPackQuote(s,id,mode=1){
 if(!Object.hasOwn(dnaPacks,id)||!dnaPackModes.includes(mode))return null;
 const {gold,dna,stage}=dnaPacks[id],wallet=Number(s.gold)||0,stock=Number(s.dna)||0;
 const limit=s.next>stage?Math.max(0,Math.min(Math.floor(wallet/gold),Math.floor((resourceCap-stock)/dna))):0;
 const count=mode==='max'?limit:Math.min(mode,limit);
 return {count,limit,gold:count*gold,dna:count*dna,ready:count>0,locked:s.next<=stage};
}
export function buyDNA(s,id,mode=1){
 const q=dnaPackQuote(s,id,mode);
 if(!q?.ready)return false;
 s.gold-=q.gold;s.dna+=q.dna;return true;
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
 if(!remaining||wait||s.dna+adDNA>resourceCap)return false;
 s.adGrants=[...recentAds(s,now),now];s.dna+=adDNA;return true;
}
export const byResult=new Map(recipes.map(r=>[r.out,r]));
for(const [id,,,name,,element,attributes,art] of hybridRows){
 if(!Object.hasOwn(M,id))M[id]=[name,element,attributes,art];
}
export const creatureInfo=id=>Object.hasOwn(M,speciesOf(id))?M[speciesOf(id)]:null;
export const creatureRarity=id=>rarity[speciesOf(id)];
const pairKey=(a,b)=>a<b?a+':'+b:b+':'+a;
const byPair=new Map(originalRecipes.map(r=>[pairKey(r.a,r.b),r]));
const extraByPair=new Map(rareRootRecipes.map(r=>[pairKey(r.a,r.b),r]));
const order=new Map(recipes.map((r,i)=>[r.out,i]));
export const findRecipe=(a,b)=>a&&b&&a!==b?byPair.get(pairKey(a,b)):undefined;
const baseIDs=new Set(['cat','dragon','robik',...Object.values(catalogueUnlocks).flat(),...rareRootRecipes.map(r=>r.out)]);
const starterSpecies=new Set(['cat','dragon','robik']);
const salePrices=Object.freeze({base:6,odd:9,rare:13,epic:18,legend:25});
export const speciesDiscovered=(s,id)=>{
 const species=speciesOf(id);
 return Boolean(speciesRepresentative(s.owned,species)||Object.hasOwn(s.soldSpecies??{},species));
};
export function monsterSale(s,id){
 const species=speciesOf(id),tier=creatureRarity(id);
 if(!Object.hasOwn(s.owned,id)||!Object.hasOwn(salePrices,tier))return null;
 const price=salePrices[tier];
 const spare=()=>Object.keys(s.owned).some(other=>other!==id&&speciesOf(other)===species);
 const reason=s.team?.includes(id)?'team':s.favorites?.includes(id)?'favorite':
  starterSpecies.has(species)&&!spare()?'starter':s.gold+price>resourceCap?'wallet':null;
 return {price,reason,ready:reason===null};
}
export function sellMonster(s,id){
 const sale=monsterSale(s,id);
 if(!sale?.ready)return null;
 const species=speciesOf(id);
 (s.specimenNext??={})[species]=Math.max(s.specimenNext?.[species]??2,specimenNumber(id)+1);
 (s.soldSpecies??={})[species]=true;
 const legacyLooks=s.unlockedStyles?.[id]??[];
 rememberLineage(s,id);
 for(const store of [s.owned,s.stars,s.styles,s.appearance,s.unlockedStyles])if(store)delete store[id];
 if(legacyLooks.length){
  const keep=speciesRepresentative(s.owned,species)??species;
  s.unlockedStyles[keep]=[...new Set([...(s.unlockedStyles[keep]??[]),...legacyLooks])];
 }
 updatePresetSpecimen(s,id);
 if(s.equippedModules)delete s.equippedModules[id];
 if(s.active===id)s.active=s.team?.find(x=>Object.hasOwn(s.owned,x))??Object.keys(s.owned)[0];
 s.gold+=sale.price;
 return sale.price;
}

const genesOf=id=>{
 const r=byResult.get(id);
 return r&&!r.extra?[r.a,r.b]:baseIDs.has(id)?[id]:[];
};
export function crossOptions(a,b){
 if(!a||!b||a===b)return [];
 const results=new Map();
 for(const x of genesOf(a))for(const y of genesOf(b)){
  const r=findRecipe(x,y);
  if(r)results.set(r.out,r);
  const extra=extraByPair.get(pairKey(x,y));if(extra)results.set(extra.out,extra);
 }
 return [...results.values()].sort((a,b)=>order.get(a.out)-order.get(b.out));
}
const fallbackMutations=recipes.filter(r=>['base','odd'].includes(rarity[r.out]));
const normalMutation=r=>!['epic','legend'].includes(rarity[r.out]);
const weightSum=pool=>pool.reduce((n,r)=>n+r.weight,0);
function fallbackMutation(a,b){
 const lineage=new Set([...genesOf(a),...genesOf(b)]);
 return fallbackMutations.find(r=>(lineage.has(r.a)||lineage.has(r.b))&&r.out!==a&&r.out!==b)
  ??fallbackMutations.find(r=>r.out!==a&&r.out!==b);
}
export const legendaryBaseChance=.005,legendaryMaxChance=.02;
export function mutationPool(a,b){
 if(!a||!b||a===b)return [];
 const left=speciesOf(a),right=speciesOf(b);
 if(!genesOf(left).length||!genesOf(right).length)return [];
 const authored=left===right?(byResult.has(left)?[byResult.get(left)]:[]):crossOptions(left,right);
 const nativeWeight=weightSum(authored);
 const legend=authored.filter(r=>rarity[r.out]==='legend'),epic=authored.filter(r=>rarity[r.out]==='epic');
 const regular=authored.filter(normalMutation);
 const shares={
  legend:nativeWeight?Math.min(legendaryBaseChance,weightSum(legend)/nativeWeight):0,
  epic:nativeWeight?Math.min(.25,weightSum(epic)/nativeWeight):0
 };
 shares.regular=1-shares.legend-shares.epic;
 const fallback=regular.length?null:fallbackMutation(left,right);
 const regularWeight=weightSum(regular);
 return [...authored,...(fallback?[fallback]:[])].map(recipe=>{
  const tier=rarity[recipe.out];
  const chance=recipe===fallback?shares.regular:tier==='legend'?recipe.weight/weightSum(legend)*shares.legend:
   tier==='epic'?recipe.weight/weightSum(epic)*shares.epic:recipe.weight/regularWeight*shares.regular;
  return {recipe,tier,chance,fallback:recipe===fallback};
 });
}
const mutationPairKey=(a,b)=>[speciesOf(a),speciesOf(b)].sort().join('|');
export const mutationSurchargeCap=100;
// Draws only from outcomes already in the pair. Shift weight upwards one
// tier at a time; the remaining headroom shrinks at each 20-level milestone.
function capsuleMutationPool(pool,tier){
 if(!tier||pool.length<2)return pool;
 const chance=pool.map(x=>x.chance);
 const rank={base:0,odd:1,rare:2,epic:3,legend:4};
 const reach=1-.9**tier;
 for(const [target,cap] of [['legend',legendaryMaxChance],['epic',.42],['rare',.75]]){
  const winners=[],donors=[];
  for(const [i,x] of pool.entries()){
   if(x.tier===target)winners.push(i);
   else if(rank[x.tier]<rank[target])donors.push(i);
  }
  const total=list=>list.reduce((n,i)=>n+chance[i],0);
  const old=total(winners),supply=total(donors);
  if(!old||!supply||old>=cap)continue;
  const gain=Math.min(cap-old,supply)*reach;
  winners.forEach(i=>chance[i]*=1+gain/old);
  donors.forEach(i=>chance[i]*=1-gain/supply);
 }
 return pool.map((x,i)=>({...x,chance:chance[i]}));
}
const repeatPrice=(last,key)=>last?.pair===key?Math.min(mutationSurchargeCap,last.count*20):0;

export const mutationStreakLimit=12;
function capLegendAfterRepeat(boosted,base){
 const legend=x=>x.tier==='legend';
 const cap=base.filter(legend).reduce((a,b)=>a+b.chance,0);
 const total=boosted.pool.filter(legend).reduce((a,b)=>a+b.chance,0);
 if(total<=cap+1e-12)return boosted;
 const regular=boosted.pool.filter(x=>!legend(x)).reduce((a,b)=>a+b.chance,0);
 const result=boosted.pool.map((x,i)=>({...x,chance:legend(x)?x.chance*cap/total:
  regular>0?x.chance*(1-cap)/regular:base[i].chance}));
 return {...boosted,pool:result};
}
function mutationProtection(pool,last){
 const repeat=last&&pool.find(x=>x.recipe.out===last.result);
 if(!repeat||pool.length<2||last.count<2)return {pool,protection:null};
 // Move part of the last result's chance to the alternatives, retaining
 // their relative weights. The first repeat is unchanged; 12 force variety.
 const transfer=(Math.min(last.count,mutationStreakLimit)-1)/(mutationStreakLimit-1);
 const repeatChance=repeat.chance*(1-transfer**2);
 const otherTotal=pool.reduce((n,x)=>n+(x===repeat?0:x.chance),0);
 return {
  pool:pool.map(x=>({...x,chance:x===repeat?repeatChance:x.chance/otherTotal*(1-repeatChance)})),
  protection:{count:last.count,otherChance:1-repeatChance,guaranteed:repeatChance===0}
 };
}
export function experiment(s,a,b){
 if(!a||!b||a===b||![a,b].every(id=>Object.hasOwn(s.owned,id)))return {state:'missing',count:0,cost:0,gold:0};
 const pool=mutationPool(a,b);
 if(!pool.length)return {state:'missing',count:0,cost:0,gold:0};
 const native=pool.filter(x=>!x.fallback).map(x=>x.recipe);
 const priced=native.length?native:pool.map(x=>x.recipe);
 const key=mutationPairKey(a,b),surcharge=repeatPrice(s.mutationRun,key);
 const baseCost=fusionCost(s.lab,Math.ceil(priced.reduce((n,r)=>n+r.cost,0)/priced.length));
 const baseGold=Math.ceil(priced.reduce((n,r)=>n+r.gold,0)/priced.length);
 const cost=Math.ceil(baseCost*(100+surcharge)/100);
 const gold=Math.ceil(baseGold*(100+surcharge)/100);
 const missingDna=Math.max(0,cost-s.dna),missingGold=Math.max(0,gold-s.gold);
 const mutationTier=labInfo(s.lab).mutationTier;
 const initial=capsuleMutationPool(pool,mutationTier),last=s.mutationStreaks?.[key];
 const boosted=capLegendAfterRepeat(mutationProtection(initial,last),initial);
 if(boosted.protection){
  const repeat=boosted.pool.find(x=>x.recipe.out===last.result);
  boosted.protection.otherChance=1-(repeat?.chance??0);
  boosted.protection.guaranteed=!repeat?.chance;
 }
 return {state:missingDna&&missingGold?'funds':missingDna?'dna':missingGold?'gold':'ready',
   count:pool.length,cost,gold,missingDna,missingGold,mutationTier,surcharge,...boosted};
}
const row=[
 ['Грибная тропа','sprout',0,'Грибной лес'],['Мшистый мост','moss',1,'Грибной лес'],
 ['Споровый круг','boss',2,'Грибной лес'],['Сахарная отмель','slime',4,'Конфетная долина'],
 ['Пекарня искр','spark',4,'Конфетная долина'],['Врата долины','spark',5,'Конфетная долина'],
 ['Подводный шлюз','bot',6,'Подводный город'],['Сад медуз','slime',7,'Подводный город'],
 ['Трон глубин','king',8,'Подводный город'],['Роботный квартал','bot',9,'Город роботов'],
 ['Горячий реактор','spark',10,'Город роботов'],['Ядро МутаЛаб','titan',16,'Город роботов']
];
export const levels=row.map(([name,foe,rank,world],i)=>({id:i+1,name,foe,rank,world,boss:i%3===2,gold:44+i*9,labGrant:i===8?100:i===10?170:0,dna:13+i*3,chapter:Math.floor(i/3)}));
export const levelAt=id=>Number.isSafeInteger(id)&&id>0?(levels[id-1]??generatedExpedition(id)):null;
export const teamCapacity=5;
export const frontlineCapacity=2;
export function normalizeFormation(owned={},raw,fallback=[]){
 const valid=id=>typeof id==='string'&&Object.hasOwn(M,speciesOf(id))&&Object.hasOwn(owned,id);
 const source=Array.isArray(raw)?raw:[],seen=new Set();
 const pick=id=>{if(!valid(id)||seen.has(id))return null;seen.add(id);return id};
 let result;
 if(source.length===teamCapacity)result=source.map(pick); // Current sparse formation: keep the actual positions.
 else result=source.map(pick).filter(Boolean).slice(0,teamCapacity); // Old packed saves keep their order and IDs.
 if(!seen.size)result=[...fallback,...Object.keys(owned)].map(pick).filter(Boolean).slice(0,3);
 return Array.from({length:teamCapacity},(_,i)=>result[i]??null);
}
export const fresh=()=>({version:1,economy:2,labScale:2,next:1,gold:100,dna:42,lab:1,active:'cat',vip:false,owned:{cat:0,dragon:0,robik:0},team:['cat','dragon','robik',null,null],teamPresets:[null,null,null],moduleChoices:{},equippedModules:{},trial:null,gems:0,legendFragmentsSpent:0,stars:{},lineage:{},specimenNext:{},soldSpecies:{},mutationStreaks:{},mutationRun:null,styles:{},unlockedStyles:{},appearance:{},favorites:[],supportReserves:{},paidScope:null,preparedExpeditions:[],adGrants:[],battleEnergy:cleanBattleEnergy(),sound:true,music:true});
const int=(n,lo,hi,d)=>Number.isInteger(n)?Math.min(hi,Math.max(lo,n)):d;
export function clean(x){
 const s=fresh();
 if(x?.version!==1) return s;
 s.battleEnergy=cleanBattleEnergy(x.battleEnergy);
 s.next=int(x.next,1,maxExpedition,1);s.gold=int(x.gold,0,resourceCap,100);s.dna=int(x.dna,0,resourceCap,30);s.lab=x.labScale===2?int(x.lab,1,s.next>levels.length?maxExpedition:labMax,1):[0,1,4,7,10][int(x.lab,1,4,1)];s.vip=x.vip===true;s.sound=x.sound!==false;s.music=typeof x.music==='boolean'?x.music:s.sound;
 const ownable=id=>baseIDs.has(id)||byResult.has(id);
 const rawOwned=x.owned&&typeof x.owned==='object'?x.owned:{};
 // A consumed canonical specimen must never be recreated by loading the save.
 if(x.specimenNext&&typeof x.specimenNext==='object')s.owned={};
 const rankCap=labInfo(Math.max(labMax,s.lab)).cap;
 if(x.lineage&&typeof x.lineage==='object')for(const [species,rank] of Object.entries(x.lineage)){
  if(ownable(species)&&Number.isSafeInteger(rank)&&rank>0)s.lineage[species]=Math.min(rank,rankCap);
 }
 for(const [id,rank] of Object.entries(rawOwned)){
  const species=speciesOf(id);
  if(!ownable(species)||(id!==species&&!validCopy(id))||!Number.isInteger(rank))continue;
  s.owned[id]=int(rank,0,rankCap,0);rememberLineage(s,id);
  const number=specimenNumber(id);
  if(number>1)s.specimenNext[species]=Math.max(s.specimenNext[species]??2,number+1);
  const stars=starCount(x.stars?.[id]);if(stars>1)s.stars[id]=stars;
 }
 if(!Object.keys(s.owned).length)s.owned=fresh().owned;
 if(x.specimenNext&&typeof x.specimenNext==='object')for(const [species,next] of Object.entries(x.specimenNext)){
  if(ownable(species)&&Number.isSafeInteger(next)&&next>=2&&next<=1_000_000_000)s.specimenNext[species]=Math.max(s.specimenNext[species]??2,next);
 }
 if(x.soldSpecies&&typeof x.soldSpecies==='object')for(const [id,value] of Object.entries(x.soldSpecies))
  if(value===true&&ownable(id))s.soldSpecies[id]=true;
 const savedMutationPool=key=>{
  if(typeof key!=='string')return [];
  const [a,b,...rest]=key.split('|');
  return !rest.length&&ownable(a)&&ownable(b)&&a<=b?mutationPool(a,a===b?b+'~2':b):[];
 };
 if(x.mutationStreaks&&typeof x.mutationStreaks==='object')for(const [key,entry] of Object.entries(x.mutationStreaks)){
  if(!Number.isInteger(entry?.count)||entry.count<1)continue;
  const pool=savedMutationPool(key);
  if(pool.length>1&&pool.some(x=>x.recipe.out===entry.result))
   s.mutationStreaks[key]={result:entry.result,count:Math.min(entry.count,mutationStreakLimit)};
 }
 const run=x.mutationRun;
 if(Number.isInteger(run?.count)&&run.count>=0&&savedMutationPool(run.pair).some(x=>x.recipe.out===run.result))
  s.mutationRun={pair:run.pair,result:run.result,count:Math.min(run.count,mutationSurchargeCap/20)};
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
 if(Array.isArray(x.preparedExpeditions))s.preparedExpeditions=[...new Set(x.preparedExpeditions.filter(id=>Number.isInteger(id)&&id<=s.next&&(id===7||Object.hasOwn(expeditionKits,id))))];
 if(Array.isArray(x.adGrants))s.adGrants=[...new Set(x.adGrants.filter(t=>Number.isSafeInteger(t)&&t>0&&t<=Date.now()))].sort((a,b)=>a-b).slice(-adDailyLimit);

 if(Object.hasOwn(s.owned,x.active))s.active=x.active;
 s.team=normalizeFormation(s.owned,x.team,[s.active,'cat','dragon','robik']);
 s.teamPresets=normalizePresets(s.owned,x.teamPresets);
 Object.assign(s,normalizeTacticalModules({...s,moduleChoices:x.moduleChoices,equippedModules:x.equippedModules}));
 s.trial=cleanWeeklyTrial(x.trial);
 s.gems=int(x.gems,0,999,0);
 s.legendFragmentsSpent=int(x.legendFragmentsSpent,0,Math.floor((s.next-1)/25),0);
 for(const id of Object.keys(s.owned)){
   const ownedLook=x.appearance?.[id];
   if(ownedLook&&typeof ownedLook==='object')s.appearance[id]=Object.fromEntries(lookKeys.map(k=>[k,int(ownedLook[k],0,lookLevels[k].length-1,0)]));
   const unlocked=x.unlockedStyles?.[id];
   const list=Array.isArray(unlocked)?[...new Set(unlocked)].filter(x=>styleIDs.includes(x)):[];
   if(list.length)s.unlockedStyles[id]=list;
   if(styleIDs.includes(x.styles?.[id]))s.styles[id]=x.styles[id];
 }
 if([1,2,3].includes(x.previewResetVersion))s.previewResetVersion=x.previewResetVersion;
 if(x.unlockedStyles&&typeof x.unlockedStyles==='object')for(const [id,unlocked] of Object.entries(x.unlockedStyles))if(Object.hasOwn(M,id)&&!Object.hasOwn(s.owned,id)&&Array.isArray(unlocked)){
   const list=[...new Set(unlocked)].filter(effect=>styleIDs.includes(effect));if(list.length)s.unlockedStyles[id]=list;
 }
 if(Array.isArray(x.favorites))s.favorites=[...new Set(x.favorites)].filter(id=>Object.hasOwn(s.owned,id));
 return s;
}
// Keep each species' strengths, without letting a lucky base roll erase
// the rarity gap. Bonuses apply to cards, team selection and combat alike.
const rarityBoosts=Object.freeze({
 base:[0,1],odd:[1,1.015],rare:[3,1.035],epic:[7,1.06],legend:[15,1.33]
});
export function genes(id,rank=0,owned=null,stars=1,lineage=null){
 const species=speciesOf(id),base=M[species][2],recipe=byResult.get(species);
 const tier=rarity[species];
 const [start,growth]=Object.hasOwn(rarityBoosts,tier)?rarityBoosts[tier]:rarityBoosts.base;
 const progress=key=>Math.max(owned?.[key]??0,lineage?.[key]??0);
 const inherited=recipe&&!recipe.extra&&owned?Math.floor((progress(recipe.a)+progress(recipe.b))/4):0;
 return boostForStars(base.map((v,i)=>v+start+Math.round(rank*(i===0||i===4?1.85:1.55)*growth)+inherited),stars,tier);
}
export const elementBeats=Object.freeze({fire:'leaf',leaf:'water',water:'fire',tech:'leaf'});
export function matchup(a,b){return elementBeats[a]===b?1.28:elementBeats[b]===a?.82:1}
export const levelSort=stats.length, raritySort=levelSort+1;
const rarityOrder={base:0,odd:1,rare:2,epic:3,legend:4};
export function sortMonsters(ids,owned,statIndex,stars={},lineage=null){
 if(!Number.isInteger(statIndex)||statIndex<0||statIndex>raritySort)return [...ids];
 return ids.map((id,i)=>{
  const mine=Object.hasOwn(owned,id);
  const value=statIndex===raritySort?(rarityOrder[creatureRarity(id)]??-1):statIndex===levelSort?(mine?owned[id]+1:0):genes(id,owned[id]??0,mine?owned:null,stars[id],lineage)[statIndex];
  return {id,i,value};
 }).sort((a,b)=>b.value-a.value||a.i-b.i).map(v=>v.id);
}
export function parentOptions(ids,owned,slots,slot){
 if(slot!==0&&slot!==1)return [];
 return ids.filter(id=>Object.hasOwn(owned,id)&&id!==slots[1-slot]);
}
// Once a partner is selected, count all eligible outcomes, including repeats.
export function mutationParentCounts(ids,owned,other=null){
 const eligible=ids.filter(id=>Object.hasOwn(owned,id)&&genesOf(speciesOf(id)).length);
 const counts=new Map();
 if(eligible.length<2||other!==null&&!eligible.includes(other))return counts;
 for(const id of eligible)if(id!==other){
  const count=other===null?0:mutationPool(id,other).length;
  if(other===null||count)counts.set(id,count);
 }
 return counts;
}
export function train(s,id,mode=1){
 const plan=trainingPlan(s,id,mode);
 if(!plan.ready)return false;
 pay(s,'gold',plan.gold);pay(s,'dna',plan.dna);s.owned[id]+=plan.count;rememberLineage(s,id);
 return true;
}
export function upgrade(s){const c=labInfo(s.lab,s.next>levels.length).price;if(c===null||s.gold+supply(s,'gold')<c)return false;pay(s,'gold',c);s.lab++;return true}
export function fuse(s,a,b,random=Math.random){
 const e=experiment(s,a,b);
 if(e.state!=='ready'||typeof random!=='function')return null;
 const roll=random();
 if(!Number.isFinite(roll)||roll<0||roll>=1)return null;
 const eligible=e.pool.filter(x=>x.chance>0);
 let ticket=roll,result=eligible.at(-1);
 for(const option of eligible){ticket-=option.chance;if(ticket<0){result=option;break}}
 const id=createSpecimen(s.owned,result.recipe.out,s.specimenNext??={});
 s.dna-=e.cost;s.gold-=e.gold;s.active=id;
 const key=mutationPairKey(a,b),prior=s.mutationRun;
 // Changing the resulting species clears the repeat surcharge.
 s.mutationRun={pair:key,result:result.recipe.out,
  count:prior?.pair!==key?1:prior.result===result.recipe.out?Math.min(prior.count+1,mutationSurchargeCap/20):0};
 if(e.pool.length>1){
  const history=s.mutationStreaks??={},last=history[key];
  history[key]={result:result.recipe.out,count:last?.result===result.recipe.out?Math.min(last.count+1,mutationStreakLimit):1};
 }
 return id;
}
const plan={sprout:['hit','hit','charge'],moss:['hit','focus','charge','guard'],boss:['focus','charge','hit','guard'],slime:['hit','guard','charge'],spark:['hit','focus','charge'],bot:['guard','hit','charge'],king:['focus','charge','guard','hit'],titan:['hit','guard','focus','charge']};
export const intents={hit:['Удар','Обычная атака.'],guard:['Щит','Снижает обычный урон. Мутация пробивает щит.'],focus:['Подготовка','Соперник не атакует. Следом обычно идёт рывок.'],charge:['Рывок','Сильная атака. Блок снижает урон и даёт энергию.']};
export const intent=b=>plan[b.level.foe][b.turn%plan[b.level.foe].length];
export function newBattle(s,id){
 if(!Number.isInteger(id)||id<1||id>levels.length||id>s.next) return null;
 const pGate=expeditionPrep(s,id);if(pGate&&!pGate.opened)return null;
 const level=levels[id-1], p=genes(s.active,s.owned[s.active],s.owned,starsOf(s,s.active),s.lineage), e=genes(level.foe,level.rank);
 const pm=37+4*p[4]+expeditionGuard(s,id), em=32+4*e[4];
 return {level,hero:s.active,p,e,pm,em,hp:pm,ehp:em,energy:1,turn:0,result:null,note:'Выбери действие. Соперник заранее показывает свой ход.'}
}
export function action(b,a){
 if(!b||b.result||!['hit','guard','special'].includes(a)||a==='special'&&b.energy<2)return false;
 const [pow,speed,mind,luck]=b.p,[ep,es]=b.e, ai=intent(b);const adv=matchup(creatureInfo(b.hero)[1],M[b.level.foe][1]);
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
export function firstExpeditionDNA(level){
 const share=level.id<=3?1:level.id<=12?.85:.55;
 return Math.max(1,Math.round(level.dna*share));
}
export function replayReward(level){
 return {gold:Math.ceil(level.gold*.43),dna:Math.max(1,Math.ceil(level.dna*.20))};
}
export function expeditionLoot(s,level,kind){
 const offer=kind==='loss'?{gold:10,dna:1}:kind==='first'?
  {gold:level.gold+(level.labGrant??0),dna:firstExpeditionDNA(level)}:replayReward(level);
 const gold=Math.min(Math.max(0,resourceCap-s.gold),offer.gold);
 const dna=Math.min(Math.max(0,resourceCap-s.dna),offer.dna);
 return {gold,dna,capped:gold<offer.gold||dna<offer.dna};
}
export function settle(s,b){
 if(!b?.result||b.paid)return null;b.paid=true;
 const {id}=b.level, first=b.result==='win'&&s.next===id;
 const pay=expeditionLoot(s,b.level,b.result==='loss'?'loss':first?'first':'replay');
 s.gold+=pay.gold;s.dna+=pay.dna;const unlock=[];
 if(first){s.next++;for(const creature of catalogueUnlocks[id]??[])if(!speciesRepresentative(s.owned,creature))unlock.push(creature)}
 return {...pay,first,unlock};
}
export function puzzleDeck(r=Math.random){const a=[0,0,1,1,2,2,3,3,4,4,5,5];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
