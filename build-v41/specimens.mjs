// Canonical species IDs continue to identify the first specimen, including legacy saves.
const copyId=/^([a-z][a-z0-9_]*)~([2-9]|[1-9][0-9]{1,8})$/;
export const speciesOf=id=>typeof id==='string'?id.split('~',1)[0]:id;
export const specimenNumber=id=>Number(copyId.exec(id)?.[2]??1);
export const validCopy=id=>copyId.test(id);
export function speciesRepresentative(owned,species){
 if(Object.hasOwn(owned,species))return species;
 return Object.keys(owned).find(id=>speciesOf(id)===species)??null;
}
export function createSpecimen(owned,species,nextBySpecies){
 if(!speciesRepresentative(owned,species)&&!Object.hasOwn(nextBySpecies,species)){owned[species]=0;return species}
 let number=nextBySpecies[species]??2;
 while(Object.hasOwn(owned,species+'~'+number))number++;
 const id=species+'~'+number;
 nextBySpecies[species]=number+1;
 owned[id]=0;
 return id;
}

// A bloodline keeps the highest earned rank of its specimens. Removing or
// resetting a specimen cannot retroactively reduce other monsters' stats.
export function rememberLineage(s,id){
 const rank=s.owned?.[id],species=speciesOf(id);
 if(Number.isSafeInteger(rank)&&rank>0){
  const progress=s.lineage??={};
  progress[species]=Math.max(progress[species]??0,rank);
 }
}
