import {resourceCap} from './wallet.mjs';
import {enemyPreview,newExpedition,combatClass} from './expedition.mjs?v=63';
import {weeklyKey,cleanWeeklyTrial,validWeeklySlots,weeklyStarter as starter,weeklyLoanerRanks as ranks} from './weekly-save.mjs';
export {weeklyKey,cleanWeeklyTrial} from './weekly-save.mjs';

const weekMs=7*86_400_000;
const loaners=Object.freeze(Object.entries(ranks).map(([id,rank])=>Object.freeze({id,rank,stars:1,role:combatClass(id)})));
const rounds=[
 {title:'Токсичный залп',tip:'Лучники целятся в уязвимый тыл. Прикрытие Защитника помогает Магу дожить до мутации.',
  encounters:[['spark',7],['moss',6],['sprout',7],['icefox',7],['slime',6]],reward:{gold:45,dna:7,gems:0}},
 {title:'Панцирная стена',tip:'Стражи терпят обычные удары. Маг контрит Стража, а огонь полезен против Природы.',
  encounters:[['boss',7],['bot',7],['moss',7],['spark',7],['vapor',6]],reward:{gold:55,dna:9,gems:0}},
 {title:'Арена прилива',tip:'Вода сильнее Огня, Природа сильнее Воды. Лекарь помогает отряду пережить волну.',
  encounters:[['king',7],['croc',6],['slime',6],['shark',7],['tv',6]],reward:{gold:65,dna:11,gems:1}}
];
const size=rounds.length;
function read(s,now){
 const key=weeklyKey(now);if(!key)return null;
 const prior=cleanWeeklyTrial(s?.trial);
 if(prior?.key>key)return {...prior,key,locked:true};
 return prior?.key===key?prior:{key,cleared:0,team:starter.slice()};
}
function stage(key,index){
 const round=rounds[index];if(!round)return null;
 const offset=Math.floor(Date.parse(key+'T00:00:00Z')/weekMs);
 const variant=(offset%2+2)%2, encounters=round.encounters.slice();
 if(variant){[encounters[0],encounters[1]]=[encounters[1],encounters[0]];[encounters[3],encounters[4]]=[encounters[4],encounters[3]];}
 // A distinct deterministic seed per fight and variant; no main expedition
 // can receive these objects, they are constructed only here.
 return {id:710+index*2+variant,name:round.title,world:'Пробирка',foe:encounters[0][0],rank:encounters[0][1],
  encounters,boss:false,gold:round.reward.gold,dna:round.reward.dna};
}
export function weeklyTrial(s,now=Date.now()){
 const current=read(s,now);if(!current)return null;
 const {key,cleared,team,locked=false}=current;
 return {key,locked,team,loaners,next:!locked&&cleared<size?cleared:null,completed:cleared===size,
  fights:rounds.map((r,index)=>({index,title:r.title,tip:r.tip,foes:enemyPreview(stage(key,index)),reward:{...r.reward},
   status:locked?'locked':index<cleared?'complete':index===cleared?'open':'locked'}))};
}
export function setWeeklyTeam(s,team,now=Date.now()){
 const current=read(s,now);
 if(!current||current.locked||!validWeeklySlots(team))return false;
 s.trial={...current,team:team.slice()};
 return true;
}
const issued=new WeakMap();
export function newWeeklyFight(s,index,now=Date.now()){
 const current=read(s,now);
 if(!current||current.locked||!Number.isInteger(index)||index<0||index>=size||index>current.cleared)return null;
 // Only loaners, no owned creature rank/stars/inheritance, guild perks,
 // gear, battle-energy state or progression are carried in from main play.
 const b=newExpedition({next:1,owned:ranks,team:current.team},1);
 const level=stage(current.key,index);
 b.level=level;b.foes=enemyPreview(level);
 b.weekly=Object.freeze({key:current.key,index});
 issued.set(b,{owner:s,key:current.key,index});
 return b;
}
export function settleWeeklyFight(s,b,now=Date.now()){
 const token=issued.get(b);
 if(!token||token.owner!==s||b.paid||!['win','loss'].includes(b.result))return null;
 b.paid=true;
 const {key,index}=token,current=read(s,now);
 const reward={result:b.result,first:false,gold:0,dna:0,gems:0,unlock:[],stale:!current||current.locked||key!==current.key};
 if(reward.stale)return reward;
 if(b.result!=='win'||index!==current.cleared){
  if(s.trial?.key!==current.key)s.trial=current;
  return reward;
 }
 const grant=rounds[index].reward;
 for(const [name,cap] of [['gold',resourceCap],['dna',resourceCap],['gems',999]]){
  const before=Number.isSafeInteger(s[name])&&s[name]>=0?s[name]:0;
  reward[name]=Math.min(grant[name],Math.max(0,cap-before));s[name]=before+reward[name];
 }
 reward.first=true;s.trial={...current,cleared:current.cleared+1};
 return reward;
}
