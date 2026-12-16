import {mutationPool,recipes,speciesDiscovered,labInfo} from './core.mjs?v=63';
import {createSpecimen} from './specimens.mjs';

// A fixed project price, independent of previous draws or time played.
export const projectCosts=Object.freeze({
 base:Object.freeze([220,54]),odd:Object.freeze([500,125]),rare:Object.freeze([1250,320]),
 epic:Object.freeze([4200,1000]),legend:Object.freeze([24500,6150])
});
const range=Object.keys(projectCosts);
export const labModes=Object.freeze(['discover','copy']);
const empty=(mode,state='missing')=>({mode,state,pool:[],count:0,cost:0,gold:0,missingDna:0,missingGold:0});
export function labProject(s,a,b,mode='discover',preferredTier=null){
 if(!labModes.includes(mode)||!a||!b||a===b||![a,b].every(id=>Object.hasOwn(s.owned,id)))return empty(mode);
 const authored=mutationPool(a,b);
 if(!authored.length)return empty(mode,'unavailable');
 const eligible=authored.filter(o=>speciesDiscovered(s,o.recipe.out)===(mode==='copy'));
 if(!eligible.length)return empty(mode,mode==='copy'?'undiscovered':'complete');
 const tiers=range.filter(key=>eligible.some(o=>o.tier===key));
 const tier=mode==='copy'&&tiers.includes(preferredTier)?preferredTier:tiers[0];
 const batch=eligible.filter(o=>o.tier===tier);
 const weights=batch.reduce((sum,o)=>sum+o.recipe.weight,0);
 const pool=batch.map(o=>({...o,chance:o.recipe.weight/weights}));
 const [price,dna]=projectCosts[tier];
 // Preserve the first experiment already taught by the campaign.
 const tutorial=mode==='discover'&&pool.length===1&&pool[0].recipe.out==='catdragon';
 const discount=labInfo(s.lab).discount;
 const baseGold=tutorial?40:price,baseDna=tutorial?18:dna;
 const scale=mode==='copy'?.55:!tutorial&&tier!=='legend'?.75:1;
 const gold=Math.max(1,Math.ceil(baseGold*scale)),cost=Math.max(1,Math.ceil(baseDna*scale*(100-discount)/100));
 const missingGold=Math.max(0,gold-s.gold),missingDna=Math.max(0,cost-s.dna);
 return {mode,state:missingGold||missingDna?'funds':'ready',pool,tier,tiers,count:eligible.length,cost,gold,missingGold,missingDna};
}
export function runLabProject(s,a,b,mode='discover',random=Math.random,preferredTier=null){
 const e=labProject(s,a,b,mode,preferredTier);
 if(e.state!=='ready'||typeof random!=='function')return null;
 let ticket=random();if(!Number.isFinite(ticket)||ticket<0||ticket>=1)return null;
 let entry=e.pool.at(-1);
 for(const q of e.pool){ticket-=q.chance;if(ticket<0){entry=q;break}}
 const id=createSpecimen(s.owned,entry.recipe.out,s.specimenNext??={});
 s.gold-=e.gold;s.dna-=e.cost;s.active=id;
 return {id,mode};
}
export function labPartnerCounts(s,other,eligible){
 const known=new Map(),counts=new Map();
 for(const id of eligible){
  if(id===other)continue;
  const type=id.split('~',1)[0];
  if(!known.has(type))known.set(type,labProject(s,other,id).count);
  counts.set(id,known.get(type));
 }
 return counts;
}
// Only parent identifiers and the next research rarity/price may be exposed
// to the book. Never return the unopened result, even if a pair is canonical.
export function availableProjects(s){
 const out=[],seen=new Set();
 const representatives=new Map();for(const id of Object.keys(s.owned)){
  const species=id.split('~',1)[0];if(!representatives.has(species)||id===species)representatives.set(species,id);
 }
 for(const r of recipes){
  if(speciesDiscovered(s,r.out))continue;
  const a=representatives.get(r.a),b=representatives.get(r.b);
  if(!a||!b)continue;
  const key=[a,b].sort().join('|');if(seen.has(key))continue;
  const q=labProject(s,a,b);
  if(!q.pool.length)continue;
  seen.add(key);
  out.push({guide:true,a,b,tier:q.tier,gold:q.gold,cost:q.cost,missingGold:q.missingGold,missingDna:q.missingDna});
 }
 return out.sort((a,b)=>Number(Boolean(a.missingGold||a.missingDna))-Number(Boolean(b.missingGold||b.missingDna))||a.gold-b.gold||a.cost-b.cost);
}
