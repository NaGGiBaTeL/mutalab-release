import {updatePresetSpecimen} from './team-presets.mjs';
import {rarity} from './catalogue.mjs';
import {speciesOf,specimenNumber,rememberLineage} from './specimens.mjs';

export const maxStars=5;
export const starCount=n=>Number.isSafeInteger(n)&&n>=1&&n<=maxStars?n:1;
export const starsOf=(state,id)=>starCount(state?.stars?.[id]);
export const starBonusRates=Object.freeze({base:20,odd:25,rare:30,epic:40,legend:55});
export const starBonusPercent=tier=>Object.hasOwn(starBonusRates,tier)?starBonusRates[tier]:starBonusRates.base;
export function boostForStars(attributes,stars=1,tier){
 const extra=starCount(stars)-1;
 return extra?attributes.map(v=>v+Math.max(extra,Math.round(v*starBonusPercent(tier)*extra/100))):attributes;
}
export function starMaterials(s,id){
 const stars=starsOf(s,id);
 if(!Object.hasOwn(s.owned,id)||stars>=maxStars)return [];
 const inTeam=x=>Number(s.team?.includes(x));
 return Object.keys(s.owned).filter(x=>x!==id&&speciesOf(x)===speciesOf(id)&&starsOf(s,x)===stars)
  .sort((a,b)=>inTeam(a)-inTeam(b)||Number(s.favorites?.includes(a))-Number(s.favorites?.includes(b))||s.owned[a]-s.owned[b]||specimenNumber(a)-specimenNumber(b));
}
export function starPrice(stars,legendary=false){
 if(!Number.isInteger(stars)||stars<1||stars>=maxStars)return null;
 const multiplier=3**(stars-1);
 return {gold:(legendary===true?600:120)*multiplier,dna:(legendary===true?175:35)*multiplier};
}
const legendLabLevel=100;
const fragmentPrices=Object.freeze([2,4,6,8]);
export const totalBossFragments=next=>Number.isSafeInteger(next)&&next>0?Math.floor((next-1)/25):0;
export const fragmentsAvailable=s=>Math.max(0,totalBossFragments(s?.next)-(Number.isSafeInteger(s?.legendFragmentsSpent)&&s.legendFragmentsSpent>0?s.legendFragmentsSpent:0));
export const legendarySpecimen=id=>rarity[speciesOf(id)]==='legend';
export function fragmentsQuote(s,id){
 const stars=starsOf(s,id),need=fragmentPrices[stars-1];
 if(!need||!legendarySpecimen(id)||!Object.hasOwn(s.owned,id))return null;
 const buy=starQuote(s,id),available=fragmentsAvailable(s);
 return {...buy,need,available,ready:buy.unlocked&&buy.affordable&&available>=need};
}
export function mergeLegendFragments(s,id){
 const p=fragmentsQuote(s,id);
 if(!p?.ready)return false;
 s.gold-=p.gold;s.dna-=p.dna;
 s.legendFragmentsSpent=(totalBossFragments(s.next)-p.available)+p.need;
 raiseStar(s,id);
 return true;
}
function raiseStar(s,id){
 (s.stars??={})[id]=starsOf(s,id)+1;
 rememberLineage(s,id);
 s.owned[id]=0;
}
export function starQuote(s,id){
 const price=starPrice(starsOf(s,id),legendarySpecimen(id));
 if(!price||!Object.hasOwn(s.owned,id))return null;
 const missingGold=Math.max(0,price.gold-(s.gold??0)),missingDna=Math.max(0,price.dna-(s.dna??0));
 return {...price,missingGold,missingDna,requiredLab:legendarySpecimen(id)?legendLabLevel:1,unlocked:!legendarySpecimen(id)||s.lab>=legendLabLevel,affordable:!missingGold&&!missingDna};
}
export function mergeStars(s,id,material){
 const price=starQuote(s,id);
 if(!price?.unlocked||!price.affordable||!starMaterials(s,id).includes(material))return false;
 s.gold-=price.gold;s.dna-=price.dna;
 raiseStar(s,id);rememberLineage(s,material);
 const species=speciesOf(material);
 (s.specimenNext??={})[species]=Math.max(s.specimenNext?.[species]??2,specimenNumber(id)+1,specimenNumber(material)+1);
 if(Array.isArray(s.team)){
  const already=s.team.includes(id);
  s.team=s.team.map(x=>x===material?(already?null:id):x);
 }
 if(s.active===material)s.active=id;
 if(s.unlockedStyles?.[material]?.length){
  s.unlockedStyles[id]=[...new Set([...(s.unlockedStyles[id]??[]),...s.unlockedStyles[material]])];
 }
 for(const store of [s.owned,s.stars,s.styles,s.appearance,s.unlockedStyles])if(store)delete store[material];
 updatePresetSpecimen(s,material,id);
 if(s.equippedModules)delete s.equippedModules[material];
 if(Array.isArray(s.favorites))s.favorites=s.favorites.filter(x=>x!==material);
 return true;
}
