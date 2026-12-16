import {experiment,recipes} from './core.mjs?v=63';
import {speciesOf} from './specimens.mjs';

// The book contains one entry per species, not one per specimen.
// Closed records intentionally carry no species identifiers or parent metadata.
export function recipeBook(owned,soldSpecies={}){
 const discovered=new Set([...Object.keys(owned??{}).map(speciesOf),...Object.keys(soldSpecies)]);
 const opened=[],hidden=[];
 for(const {a,b,out} of recipes){
  if(discovered.has(out))opened.push({opened:true,a,b,out});
  else hidden.push({opened:false});
 }
 return {opened,hidden};
}

// The picker receives only a count, never an identity or portrait of a hidden result.
export function discoveryPartnerCounts(s,other,eligible){
 const known=new Set([...Object.keys(s.owned).map(speciesOf),...Object.keys(s.soldSpecies??{})]);
 const memo=new Map(),counts=new Map();
 for(const id of eligible){
  if(id===other)continue;
  const species=speciesOf(id);
  if(!memo.has(species)){
   const {pool=[]}=experiment(s,other,id);
   memo.set(species,new Set(pool.filter(x=>x.chance>0&&!known.has(x.recipe.out)).map(x=>x.recipe.out)).size);
  }
  counts.set(id,memo.get(species));
 }
 return counts;
}
