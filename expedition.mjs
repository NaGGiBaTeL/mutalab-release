import {M, levels, genes, matchup, settle, expeditionPrep, expeditionGuard} from './core.mjs';

// Each encounter defines an opposing formation. Position matters: the front
// monster gets targeted most often, while specials can exploit a weakness.
const ENCOUNTERS=[
 [['sprout',0],['sprout',0]],
 [['moss',0],['sprout',1]],
 [['boss',0],['moss',0]],
 [['slime',1],['sprout',2],['moss',0]],
 [['spark',1],['slime',1],['sprout',2]],
 [['spark',2],['moss',2],['slime',2]],
 [['bot',2],['slime',2],['spark',2]],
 [['slime',3],['bot',3],['spark',2]],
 [['king',3],['slime',3],['bot',3]],
 [['bot',4],['spark',4],['moss',5]],
 [['spark',5],['bot',4],['slime',4]],
 [['titan',6],['bot',5],['king',4]]
];
const squads=l=>ENCOUNTERS[typeof l==='number'?l-1:l?.id-1]??[];
export const enemyRoster=l=>squads(l).map(([id])=>id);
export function teamRoster(s) {
 const owned=s?.owned??{};
 const valid=id=>typeof id==='string'&&Object.hasOwn(owned,id)&&Object.hasOwn(M,id);
 const fallback=[s?.active,'cat','dragon','robik',...Object.keys(owned)];
 const saved=Array.isArray(s?.team)?[...new Set(s.team.filter(valid))]:[];
 return (saved.length?saved:[...new Set(fallback.filter(valid))]).slice(0,3);
}

const alive=f=>f.hp>0;
const MAX_ROUNDS=30;
function fighter(id, rank, owned, side, index){
 const g=genes(id,rank,owned), maxHp=side==='party'?33+4*g[4]:25+Math.round(3.2*g[4]);
 return {id,key:side+'-'+index,side,index,rank,g,maxHp,hp:maxHp,energy:side==='party'?1:0,shield:false,shieldUsed:false};
}
export function newExpedition(s,id){
 const level=levels[id-1];
 if(!Number.isInteger(id)||!level||id>s?.next) return null;
 const prep=expeditionPrep(s,id);if(prep&&!prep.opened)return null;
 const roster=teamRoster(s);
 if(!roster.length)return null;
 const party=roster.map((p,i)=>fighter(p,s.owned[p],s.owned,'party',i));
 const guard=expeditionGuard(s,id);party[0].hp+=guard;party[0].maxHp+=guard;
 const foes=squads(level).map(([e,r],i)=>fighter(e,r,null,'foes',i));
 return {level,party,foes,round:0,tick:0,order:[],result:null,note:'Команды вступают в бой…',last:null,paid:false};
}
const affinity=(a,b)=>matchup(M[a.id][1],M[b.id][1]);
function targetFor(actor,targets,special) {
 let best=-Infinity, target=null;
 targets.filter(alive).forEach((t,i)=>{
   const score=1.6*affinity(actor,t)+(special?0:.91)*(i===0?1:0)
     + (1-t.hp/t.maxHp)*.55-(t.shield&&!special?.85:0);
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
 const enemies=a.side==='party'?b.foes:b.party;
 const [pow,,mind,luck]=a.g; const name=M[a.id][0]; b.tick++;
 const cost=mind>=15?2:3, special=a.energy>=cost;
 // Tech frontliners get one situational shield turn per encounter. A
 // special breaks the shield; a normal hit is reduced and consumes it.
 const defend=!special&&!a.shieldUsed&&a.hp/a.maxHp<.50&&
    (a.id==='robik'||a.id==='bot'||a.id==='titan')&&enemies.some(e=>alive(e)&&e.energy>=1);
 if(defend){
  a.shield=a.shieldUsed=true;a.energy++;
  b.last={actor:a.key,target:a.key,kind:'guard',amount:0};
  b.note=name+' ставит щит.';
  return true;
 }
 const t=targetFor(a,enemies,special);if(!t){finish(b);return false}
 const crit=!special&&roll(b,a)<Math.min(33,luck);
 const adv=affinity(a,t);const nominal=special?(8+pow*.76+mind*1.14):(6+pow*1.28);
 const amount=Math.max(1,Math.round(nominal*(a.side==='foes'?.90:1)*adv*(crit?1.46:1)*(t.shield&&!special?.48:1)));
 const diff=Math.min(amount,t.hp);t.hp=Math.max(0,t.hp-amount);t.shield=false;
 a.energy=special?a.energy-cost:Math.min(3,a.energy+1);
 b.last={actor:a.key,target:t.key,kind:special?'special':crit?'crit':'hit',amount:diff};
 b.note=name+(special?' применяет мутацию':crit?' наносит критический удар':' атакует')+' → '+M[t.id][0]+' · −'+diff+' ОЗ'+(adv>1?' · преимущество стихии':'')+(t.hp===0?' · выбыл':'');
 finish(b);
 return true;
}
export function settleExpedition(s,b){return settle(s,b)}
