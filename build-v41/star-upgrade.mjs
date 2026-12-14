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
export function starPrice(stars){
 if(!Number.isInteger(stars)||stars<1||stars>=maxStars)return null;
 const multiplier=3**(stars-1);
 return {gold:120*multiplier,dna:35*multiplier};
}
export function starQuote(s,id){
 const price=starPrice(starsOf(s,id));
 if(!price||!Object.hasOwn(s.owned,id))return null;
 const missingGold=Math.max(0,price.gold-(s.gold??0)),missingDna=Math.max(0,price.dna-(s.dna??0));
 return {...price,missingGold,missingDna,affordable:!missingGold&&!missingDna};
}
export function mergeStars(s,id,material){
 const price=starQuote(s,id);
 if(!price?.affordable||!starMaterials(s,id).includes(material))return false;
 s.gold-=price.gold;s.dna-=price.dna;
 (s.stars??={})[id]=starsOf(s,id)+1;
 rememberLineage(s,id);rememberLineage(s,material);
 s.owned[id]=0;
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
 if(Array.isArray(s.favorites))s.favorites=s.favorites.filter(x=>x!==material);
 return true;
}
