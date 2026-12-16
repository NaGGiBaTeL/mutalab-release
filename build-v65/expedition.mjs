import {normalizeTacticalModules,tacticalModuleOf,tacticalModules} from './tactical-modules.mjs';
import {megaPhaseInfo,phaseThreshold} from './mega-phases.mjs?v=65';
import {starsOf} from './star-upgrade.mjs?v=65';
import {speciesOf} from './specimens.mjs';
import {creatureInfo, levelAt, genes, matchup, settle, expeditionPrep, expeditionGuard, normalizeFormation, teamCapacity, frontlineCapacity} from './core.mjs?v=63';
export {elementBeats} from './core.mjs?v=63';

const roleInfo=(name,beats,description,kind,ability,details)=>Object.freeze({name,beats,description,ability:Object.freeze({name:ability,description:details,kind})});
export const combatClasses=Object.freeze({
 warrior:roleInfo('Воин','archer','Бьёт сильнее с передней линии.','special','Сокрушение','Мощный удар по одной цели. Урон растёт от силы.'),
 archer:roleInfo('Лучник','mage','Целится в тыл, оттуда стреляет сильнее.','special','Пробивающий выстрел','Выстрел в тыл, игнорирующий щит.'),
 mage:roleInfo('Маг','guardian','Из тыла усиливает заклинание.','special','Волна мутации','Наносит основной урон цели и урон по области всем остальным соперникам.'),
 guardian:roleInfo('Страж','warrior','На передней линии принимает меньше урона.','guard','Энергетический щит','Защищает раненого союзника от части следующего удара.'),
 healer:roleInfo('Лекарь','defender','Лечит, но не воскрешает выбывших.','heal','Живой импульс','Восстанавливает ОЗ всем живым раненым союзникам. На большую группу лечение делится.'),
 defender:roleInfo('Защитник','archer','Прикрывает раненых союзников.','defend','Под прикрытием','Перехватывает следующий удар по самому раненому союзнику.')
});
const roles=Object.freeze({
 cat:'archer',dragon:'warrior',robik:'guardian',shark:'warrior',cactus:'defender',toad:'healer',tv:'mage',
 catdragon:'warrior',cactula:'guardian',toadtv:'mage',rabbit:'archer',penguin:'guardian',icefox:'archer',
 donut:'warrior',hamster:'guardian',cloud:'healer',banana:'guardian',cyclops:'archer',melon:'mage',
 crab:'defender',phoenix:'archer',unicorn:'mage',volcano:'guardian',plainham:'archer',spider:'archer',
 pastry:'guardian',ghost:'mage',watermelon:'guardian',plaincrab:'defender',rocket:'archer',duck:'archer',
 bolt:'archer',bear:'defender',vapor:'healer',croc:'warrior',plantain:'warrior',pingvolcano:'guardian',
 thunderduck:'archer',unicornbase:'healer',puffeye:'mage',wingcat:'archer',sharkpenguin:'warrior',leafflare:'warrior',
 sprout:'archer',moss:'warrior',slime:'mage',spark:'archer',bot:'guardian',boss:'guardian',king:'mage',titan:'warrior'
});
export function combatClass(id){
 const species=speciesOf(id);
 if(Object.hasOwn(roles,species))return roles[species];
 const [power,speed,mind,,endurance]=creatureInfo(id)?creatureInfo(id)[2]:[0,0,0,0,0];
 return [[power,'warrior'],[speed,'archer'],[mind,'mage'],[endurance,'guardian']].sort((a,b)=>b[0]-a[0])[0][1];
}
export const isFrontline=index=>index<frontlineCapacity;
export const classMatchup=(a,b)=>combatClasses[a]?.beats===b?1.16:1;

// Each encounter defines an opposing formation. Position matters: the front
// monster gets targeted most often, while specials can exploit a weakness.
const ENCOUNTERS=[
 [['sprout',0],['sprout',0]],
 [['moss',0],['sprout',1]],
 [['boss',0],['moss',0]],
 [['slime',1],['moss',1],['sprout',2]],
 [['spark',3],['slime',2],['sprout',3]],
 [['moss',4],['slime',3],['spark',4]],
 [['bot',3],['slime',3],['spark',3],['sprout',3]],
 [['bot',4],['slime',3],['spark',4],['moss',3]],
 [['king',5],['bot',4],['slime',4],['spark',4]],
 [['bot',5],['moss',6],['spark',6],['slime',5]],
 [['bot',6],['slime',6],['spark',6],['moss',5]],
 [['titan',7],['bot',6],['king',5],['spark',5]]
];
const squads=l=>{const level=typeof l==='number'?levelAt(l):l;return level?.encounters??ENCOUNTERS[level?.id-1]??[]};
export const enemyRoster=l=>squads(l).map(([id])=>id);
export function formationSlots(s){
 const owned=s?.owned??{};
 return normalizeFormation(owned,s?.team,[s?.active,'cat','dragon','robik']);
}
export function teamRoster(s){return formationSlots(s).filter(Boolean)}

// Score trained, owned fighters using the same inputs as the battle engine:
// strength/intellect for expected damage, health and speed for longevity and
// initiative, and the same capped chance of a critical strike.
function rankedTeam(s){
 const owned=s?.owned??{};
 const base=Object.entries(owned).filter(([id,r])=>creatureInfo(id)&&Number.isSafeInteger(r)&&r>=0);
 return base.map(([id,rank])=>{
  const [pow,speed,mind,luck,endurance]=genes(id,rank,owned,starsOf(s,id),s.lineage);
  const hp=33+4*endurance;
  const hit=(6+pow*1.28)*(1+.46*Math.min(33,luck)/100);
  const role=combatClass(id),special=abilityPower(role,pow,mind);
  const damage=(3*hit+special)/4;
  return {id,rank,hp,speed,role,power:damage+hp*.125+speed*.66};
 }).sort((a,b)=>b.power-a.power||b.rank-a.rank||a.id.localeCompare(b.id));
}
export function bestTeam(s){
 const team=rankedTeam(s).slice(0,teamCapacity);
 const frontValue=x=>x.hp*(x.role==='guardian'||x.role==='defender'?1.17:1)+(x.role==='warrior'?7:0)-(x.role==='archer'||x.role==='mage'?4:0);
 const front=team.slice().sort((a,b)=>frontValue(b)-frontValue(a)).slice(0,frontlineCapacity);
 return [...front,...team.filter(x=>!front.includes(x))].map(x=>x.id);
}

const alive=f=>f.hp>0;
const supportRole=f=>f.role==='healer'||f.role==='defender'||f.role==='guardian';
const openingPower=units=>units.reduce((sum,f)=>sum+f.maxHp+4*f.g[0]+2*f.g[2]+2*f.g[1],0);
export function balancedOpening(party,foes){
 const a=openingPower(party),b=openingPower(foes);
 return a>0&&b>0&&Math.min(a,b)>=.68*Math.max(a,b);
}
export function defeatDiagnosis(b,state){
 if(b?.result!=='loss'||b.weekly)return null;
 const roster=teamRoster(state),used=new Set(roster);
 const strongest=rankedTeam(state);
 const atRisk=b.firstKnockout;
 const down=b.party.find(f=>f.index===atRisk?.index);
 const enemy=b.foes.find(f=>f.id===atRisk?.enemy);
 if(down&&isFrontline(down.index)&&!supportRole(down)&&atRisk.round<=4){
  const tank=strongest.find(f=>(f.role==='defender'||f.role==='guardian')&&(!used.has(f.id)||b.party.some(x=>x.id===f.id&&!isFrontline(x.index))));
  if(tank)return {kind:'front',id:down.id,swap:tank.id,index:down.index,round:atRisk.round};
 }
 const healer=b.party.find(f=>f.role==='healer');
 if(!healer||healer.hp===0&&healer.energy<3){
  const reserve=strongest.find(f=>f.role==='healer'&&!used.has(f.id));
  if(!healer&&reserve)return {kind:'heal',swap:reserve.id};
  if(healer&&isFrontline(healer.index))return {kind:'rear',id:healer.id};
 }
 if(enemy){
  const element=creatureInfo(enemy.id)[1];
  const counter=strongest.find(f=>!used.has(f.id)&&matchup(creatureInfo(f.id)[1],element)>1);
  if(counter)return {kind:'counter',enemy:enemy.id,swap:counter.id};
 }
 return null;
}
export const megaAbility=Object.freeze({name:'Удар мегабосса',description:'Бьёт по основной цели и задевает остальных живых монстров.',kind:'special'});
export const fighterAbility=f=>f.mega?megaAbility:combatClasses[f.role].ability;
const megaScales=Object.freeze([1.46,1.12,1.50,1.18,1.26]);
const MAX_ROUNDS=30;
const emptyReport=()=>({damage:0,healing:0,prevented:0,received:0,elementDamage:0,classDamage:0});
function addReport(f,key,n){if(f&&n>0)(f.report??=emptyReport())[key]+=n}
export function expeditionReport(b){
 if(!b?.result)return null;
 const defeat=b.result==='loss'&&(b.readyKnockout??b.firstKnockout);
 const fighters=b.party.map(f=>({id:f.id,index:f.index,role:f.role,...emptyReport(),...f.report}));
 const best=key=>fighters.reduce((a,f)=>!a||f[key]>a[key]?f:a,null);
 const priority=b.result==='loss'?['received','prevented','healing','elementDamage','classDamage','damage']:['prevented','healing','elementDamage','classDamage','damage'];
 const kind=priority.find(k=>best(k)?.[k]>0);
 const leader=kind?best(kind):null;
 return {fighters,insight:defeat?{kind:'knockout',...defeat}:leader?{kind,id:leader.id,index:leader.index,value:leader[kind]}:null};
}
function fighter(id, rank, owned, side, index, stars=1,lineage=null){
 const g=genes(id,rank,owned,stars,lineage), maxHp=side==='party'?33+4*g[4]:25+Math.round(3.2*g[4]);
 return {id,key:side+'-'+index,side,index,role:combatClass(id),rank,stars,g,maxHp,hp:maxHp,energy:0,shield:false,shieldBy:null,coverBy:null,report:emptyReport()};
}
export function enemyPreview(id){
 const level=typeof id==='number'?levelAt(id):id;
 if(!level)return [];
 const foes=squads(level).map(([e,r,stars],i)=>fighter(e,r,null,'foes',i,stars??1));
 if(level.mega&&foes[0]){
  const giant=foes[0];
  giant.mega=true;giant.phase=1;giant.phaseInfo=megaPhaseInfo(level.trait);
  const speed=genes(giant.id,giant.rank)[1];
  giant.g=giant.g.map((v,i)=>Math.round((i===1?speed+.38*(v-speed):v)*megaScales[i]));
  giant.maxHp=Math.round((25+Math.round(3.2*giant.g[4]))*3.55);
  giant.hp=giant.maxHp;
 }
 if(level.trait&&foes.length){
  const leader=foes[0];leader.trait=level.trait;leader.traitSpent=false;
  if(leader.trait==='armor'){leader.maxHp=Math.round(leader.maxHp*1.14);leader.hp=leader.maxHp;leader.shield=true}
  if(leader.trait==='haste'){leader.g[1]+=Math.max(4,Math.floor(leader.g[1]*.16))}
 }
 return foes;
}
export function nextVictoryRoute(s,b){
 if(b?.result!=='win'||!Number.isSafeInteger(b.level?.id))return null;
 const id=b.level.id+1;
 if(id>s.next||!levelAt(id))return null;
 const prep=expeditionPrep(s,id);
 return {id,module:prep&&!prep.opened?prep.name:null};
}
export function newExpedition(s,id,{modules=true}={}){
 const level=levelAt(id);
 if(!Number.isInteger(id)||!level||id>s?.next) return null;
 const prep=expeditionPrep(s,id);if(prep&&!prep.opened)return null;
 const party=formationSlots(s).flatMap((p,i)=>p?[fighter(p,s.owned[p],s.owned,'party',i,starsOf(s,p),s.lineage)]:[]);
 if(!party.length)return null;
 if(modules&&s.equippedModules&&Object.keys(s.equippedModules).length){
  const {equippedModules}=normalizeTacticalModules(s,combatClass);
  for(const f of party){const module=tacticalModuleOf(equippedModules,f.id,f.role);if(module)f.module=module}
 }
 const guard=expeditionGuard(s,id);party[0].hp+=guard;party[0].maxHp+=guard;
 const foes=enemyPreview(level);
 return {level,party,foes,round:0,tick:0,order:[],balancedOpening:balancedOpening(party,foes),result:null,note:'Команды вступают в бой…',last:null,paid:false};
}
const affinity=(a,b)=>matchup(creatureInfo(a.id)[1],creatureInfo(b.id)[1]);
function targetFor(actor,targets,special,module) {
 let best=-Infinity,target=null;
 const living=targets.filter(alive),rear=module==='rearStrike'?living.filter(t=>!isFrontline(t.index)):[];
 (rear.length?rear:living).forEach(t=>{

   const front=isFrontline(t.index), arch=actor.role==='archer';
   const position=actor.mega&&actor.phase===2&&actor.trait==='haste'&&!special?(!front?3:0):arch?(front?(special?-1.35:-.14):.65):(front?(special?.52:1.04):0);
   const score=1.6*affinity(actor,t)+1.4*classMatchup(actor.role,t.role)+position
     + (1-t.hp/t.maxHp)*.55-(t.shield&&!special?.74:0)
     + (!arch&&front&&(t.role==='guardian'||t.role==='defender')?.27:0);
   if(score>best){best=score;target=t}
 });
 return target;
}
function roll(b,a){
 // Integer hash: repeated expeditions with the same lineup and order are
 // replayable; luck changes crit threshold, not the initiative ordering.
 let x=Math.imul(b.tick+1, 0x9e3779b1)^Math.imul(b.level.id+1,0x85ebca6b)^Math.imul(a.index+1,0xc2b2ae35)^(a.side==='party'?0x1f123bb5:0x5ca7a15b);
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)%100;
}
function finish(b){
 if(!b.foes.some(alive))b.result='win';
 if(!b.party.some(alive))b.result='loss';
}
function abilityPower(role,pow,mind){
 switch(role){
  case 'warrior':return 8+pow*1.55+mind*.44;
  case 'archer':return 8+pow*1.15+mind*.76;
  case 'mage':return 8+pow*.78+mind*1.38;
  case 'healer':return 8+mind*.95;
  default:return 9+mind*.65;
 }
}
const wounded=(units,fallback,exclude=null)=>units.filter(f=>alive(f)&&f!==exclude).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp || a.hp-b.hp || a.index-b.index)[0]??fallback;
function supportAbility(a,allies,module){
 const {ability}=combatClasses[a.role];
 let target, amount=0, impacts;
 if(a.role==='healer'){
  const injured=allies.filter(f=>alive(f)&&f.hp<f.maxHp).sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp || a.hp-b.hp || a.index-b.index);
  const spread=1+.68*Math.max(0,injured.length-1);
  impacts=injured.map(f=>{
   const healed=Math.min(f.maxHp-f.hp,Math.max(1,Math.round((abilityPower(a.role,a.g[0],a.g[2])+f.maxHp*.09)/spread)));
   f.hp+=healed; return {target:f.key,amount:healed};
  });
  target=injured[0]??a;
  amount=impacts[0]?.amount??0;
 }else if(a.role==='defender'){
  const front=module==='frontCover'?allies.filter(f=>f!==a&&alive(f)&&f.hp<f.maxHp&&isFrontline(f.index)):[];
  target=wounded(front.length?front:allies,a,a);
  if(target===a){a.shield=true;a.shieldBy=a.key}else target.coverBy=a.key;
 }else{
  const candidates=allies.filter(f=>alive(f)&&!f.shield);
  target=(module==='triageShield'?candidates.sort((x,y)=>x.hp-y.hp||x.index-y.index)[0]:wounded(candidates,a))??a;
  target.shield=true;target.shieldBy=a.key;
 }
 return {target,amount,ability,impacts};
}
function recordKnockout(b,a,t){
 if(t.side!=='party'||t.hp>0)return;
 const fact={id:t.id,index:t.index,enemy:a.id,round:Math.max(1,b.round),ready:t.energy===3};
 b.firstKnockout??=fact;
 if(fact.ready)b.readyKnockout??=fact;
}
function harm(t,amount){
 const diff=Math.min(amount,t.hp);t.hp=Math.max(0,t.hp-amount);t.shield=false;t.shieldBy=null;addReport(t,'received',diff);
 if(t.mega&&t.phase===1&&t.phaseInfo&&t.hp>0&&t.hp/t.maxHp<=phaseThreshold){
  t.phase=2;
  if(t.trait==='regen'){
   const healed=Math.min(t.maxHp-t.hp,Math.ceil(t.maxHp*.10));t.hp+=healed;addReport(t,'healing',healed);
  }
  if(t.trait==='armor'){t.shield=true;t.shieldBy=t.key}
  return {diff,phaseTurn:t.phaseInfo.name};
 }
 if(!t.mega&&t.trait==='regen'&&!t.traitSpent&&t.hp>0&&t.hp/t.maxHp<.45){
  t.traitSpent=true;const healed=Math.min(t.maxHp-t.hp,Math.ceil(t.maxHp*.18));t.hp+=healed;addReport(t,'healing',healed);
  return {diff,healed:true};
 }
 return {diff,healed:false};
}
const phaseCounter=(actor,target)=>target.mega&&target.phase===2&&target.phaseInfo?.weak===creatureInfo(actor.id)[1];

export function stepExpedition(b){
 if(!b||b.result)return false;
 finish(b); if(b.result)return false;
 while(!b.order.length||!alive(b.order[0])){
  if(b.order.length){b.order.shift();continue}
  if(b.round>=MAX_ROUNDS){
    b.result='loss';b.last=null;b.note='Не удалось закончить бой: отряд возвращается в лабораторию.';return true;
  }
  b.round++;
  const first=b.round%2?'party':'foes';
  b.order=[...b.party,...b.foes].filter(alive).sort((a,c)=>c.g[1]-a.g[1]||(a.side!==c.side?(a.side===first?-1:1):a.index-c.index));
 }
 const a=b.order.shift();
 const allies=a.side==='party'?b.party:b.foes, enemies=a.side==='party'?b.foes:b.party;
 const [pow,,mind,luck]=a.g; const name=creatureInfo(a.id)[0];b.tick++;
 const special=a.energy===3,ability=special?fighterAbility(a):null;
 const module=special&&a.module&&!a.moduleUsed?a.module:null;
 if(module)a.moduleUsed=true;
 const moduleNote=module?' · Модуль «'+tacticalModules[module].name+'»':'';
 a.energy=special?0:a.energy+1;
 if(special&&ability.kind!=='special'){
  const {target,amount,impacts}=supportAbility(a,allies,module);
  b.last={actor:a.key,target:target.key,kind:ability.kind,amount,ability:ability.name,role:a.role};
  if(module)b.last.module=module;
  if(impacts){b.last.impacts=impacts;addReport(a,'healing',impacts.reduce((sum,h)=>sum+h.amount,0))}
  b.note=name+': '+ability.name+(impacts
   ?(impacts.length?' · +'+impacts.reduce((sum,h)=>sum+h.amount,0)+' ОЗ по команде':' · команда не ранена')
   :' → '+creatureInfo(target.id)[0])+moduleNote;
  return true;
 }
 const chargingFront=special&&a.mega&&a.trait==='tide'&&a.phase===2?enemies.filter(f=>alive(f)&&isFrontline(f.index)):[];
 const nominated=targetFor(a,chargingFront.length?chargingFront:enemies,special,module);if(!nominated){finish(b);return false}
 const cover=enemies.find(f=>f.key===nominated.coverBy&&alive(f)&&f!==nominated);
 if(nominated.coverBy)nominated.coverBy=null;
 const t=cover??nominated;
 const crit=!special&&roll(b,a)<Math.min(33,luck);
 const adv=affinity(a,t),nominal=special?abilityPower(a.mega?'warrior':a.role,pow,mind):6+pow*1.28;
 const tide=special&&a.trait==='tide'&&!a.traitSpent;
 if(tide)a.traitSpent=true;
 const counter=classMatchup(a.role,t.role),front=isFrontline(a.index);
 const defense=(t.role==='guardian'||t.role==='defender')&&isFrontline(t.index)?.89:1;
 const position=a.role==='warrior'&&front?1.08:a.role==='archer'&&!front?1.08:a.role==='mage'&&!front&&special?1.10:1;
 const weak=phaseCounter(a,t);
 const piercing=special&&a.role==='archer'||weak&&t.trait==='armor';
 // The armored variant already has two shield windows and bonus HP. Its
 // second phase should test breaking the shield, not also lead in raw DPS.
 const armorPressure=a.mega&&a.trait==='armor'?(a.phase===2?.79:.88):1;
 // Five-star tidal bosses already hit twice (focused blow and team splash).
 // Tone down their attack, not their health, so front-line choices still matter.
 const tidePressure=a.mega&&a.trait==='tide'&&a.stars>=5?.83:1;
 // Ease the opening exchange for both teams so a balanced fight reaches charged abilities.
 // Keep rank mismatches, turn order, counters and the fourth-turn cast rule intact.
 // Megabosses already have phase defenses and high HP; give them a lighter adjustment.
 const openingPace=!b.weekly&&!special&&b.round<=3?(b.level.mega?(b.balancedOpening?.66:.85):.58):1;
 const supportOpening=b.level.id>12&&b.balancedOpening&&!b.weekly&&b.round<=3&&!special&&supportRole(t)&&(!b.level.mega||t.side==='party')?.74:1;
 const base=nominal*openingPace*supportOpening*(tide?1.38:1)*(a.side==='foes'?.90:1)*adv*counter*position*(weak?1.25:1)*armorPressure*tidePressure;
 const critScale=crit?1.46:1, shieldScale=t.shield&&!piercing?.48:1, coverScale=cover?.76:1;
 const round=x=>Math.max(1,Math.round(x));
 // Cumulative damage capped at remaining HP: no double-counted prevention.
 const afterPassive=round(base*defense*critScale);
 const afterShield=round(base*defense*critScale*shieldScale);
 const amount=round(base*defense*critScale*shieldScale*coverScale);
 const saved=(before,after)=>Math.min(t.hp,before)-Math.min(t.hp,after);
 if(defense<1)addReport(t,'prevented',saved(round(base*critScale),afterPassive));
 if(shieldScale<1)addReport(enemies.find(f=>f.key===t.shieldBy)??t,'prevented',saved(afterPassive,afterShield));
 if(cover)addReport(cover,'prevented',saved(afterShield,amount));
 const {diff,healed,phaseTurn}=harm(t,amount);recordKnockout(b,a,t);
 const nearby=special&&(a.mega||a.role==='mage')?enemies.filter(x=>x!==t&&alive(x)):null;
 const splashAmount=Math.max(1,Math.floor(a.mega?base*(a.phase===2&&a.trait==='tide'?.30:.23):amount*.32/Math.max(1,nearby?.length??0)));
 const splash=nearby?.map(x=>{
  const shield=x.shield&&a.mega;
  const impact=shield?Math.max(1,Math.round(splashAmount*.48)):splashAmount;
  if(shield)addReport(enemies.find(f=>f.key===x.shieldBy)??x,'prevented',Math.min(x.hp,splashAmount)-Math.min(x.hp,impact));
  const amount=harm(x,impact).diff;recordKnockout(b,a,x);return {target:x.key,amount};
 })??[];
 addReport(a,'damage',diff+splash.reduce((sum,h)=>sum+h.amount,0));
 if(adv>1)addReport(a,'elementDamage',diff);if(counter>1)addReport(a,'classDamage',diff);
 b.last={actor:a.key,target:t.key,kind:special?'special':crit?'crit':'hit',amount:diff,elementAdvantage:adv>1,classAdvantage:counter>1,phaseCounter:weak,phaseTurn};
 if(ability)Object.assign(b.last,{ability:ability.name,role:a.role});
 if(module)b.last.module=module;
 if(cover)b.last.covered=nominated.key;
 if(nearby)b.last.impacts=[{target:t.key,amount:diff},...splash];
 if(splash.length)b.last.secondary=splash[0];
 b.note=name+(special?': '+ability.name:crit?' наносит критический удар':' атакует')+' → '+creatureInfo(t.id)[0]+' · −'+diff+' ОЗ'+(cover?' · прикрытие':'')+(splash.length?' · волна −'+splash.reduce((sum,h)=>sum+h.amount,0)+' ОЗ по остальным':'')+(adv>1?' · преимущество стихии':'')+(counter>1?' · преимущество класса':'')+(weak?' · попадание в уязвимость':'')+(phaseTurn?' · Фаза II: '+phaseTurn:healed?' · восстановил часть ОЗ':t.hp===0?' · выбыл':'')+moduleNote;
 finish(b);
 return true;
}
export function settleExpedition(s,b){return settle(s,b)}

// The auto-fill button still picks raw strength. After a loss, check actual
// rematches using the same deterministic engine, without spending energy or
// touching rewards. Search a bounded shortlist even with a full collection.
export function rematchTeam(s,id){
 const currentSlots=formationSlots(s),current=currentSlots.filter(Boolean),ranked=rankedTeam(s);
 const favored=enemyPreview(id).slice(0,2);
 const fit=x=>x.power+favored.reduce((sum,t)=>sum+12*(matchup(creatureInfo(x.id)[1],creatureInfo(t.id)[1])-1)+9*(classMatchup(x.role,t.role)-1),0);
 const top=ranked.sort((a,b)=>fit(b)-fit(a));
 const shortlist=[...new Set([...current,...top.map(x=>x.id)])].slice(0,7);
 const size=Math.min(teamCapacity,shortlist.length);
 if(!size||!newExpedition(s,id))return null;
 const play=team=>{
  const battle=newExpedition({...s,team},id);
  while(!battle.result)stepExpedition(battle);
  return battle;
 };
 if(play(currentSlots).result==='win')return null;
 let best=null, bestKept=-1, bestHp=-1;
 function search(team){
  if(team.length<size){
   for(const member of shortlist)if(!team.includes(member))search([...team,member]);
   return;
  }
  const kept=team.filter(member=>current.includes(member)).length;
  if(kept<bestKept)return;
  const battle=play(team);
  if(battle.result!=='win')return;
  const hp=battle.party.reduce((sum,f)=>sum+f.hp,0);
  if(kept>bestKept||hp>bestHp){best=normalizeFormation(s.owned,team);bestKept=kept;bestHp=hp}
 }
 search([]);
 return best;
}
