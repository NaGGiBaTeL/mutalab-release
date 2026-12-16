// Shared by save normalization and the weekly engine; deliberately independent
// of the main game modules and any browser APIs.
export const weeklyLoanerRanks=Object.freeze({cactus:5,robik:5,dragon:5,icefox:5,tv:5,toad:5});
export const weeklyStarter=Object.freeze(['robik','dragon','icefox','tv','toad']);
export const weeklyFightCount=3;
const dayMs=86_400_000;
export function weeklyKey(now=Date.now()){
 const date=new Date(now),stamp=date.valueOf();
 if(!Number.isFinite(stamp))return null;
 const monday=new Date(Math.floor(stamp/dayMs)*dayMs-((date.getUTCDay()+6)%7)*dayMs);
 const year=monday.getUTCFullYear();
 return year>=1000&&year<=9999?monday.toISOString().slice(0,10):null;
}
const isKey=key=>typeof key==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(key)&&key===weeklyKey(Date.parse(key+'T00:00:00Z'));
const viable=id=>typeof id==='string'&&Object.hasOwn(weeklyLoanerRanks,id);
export function validWeeklySlots(team){
 if(!Array.isArray(team)||team.length!==5)return false;
 const seen=new Set();
 for(const id of team){
  if(id===null)continue;if(!viable(id)||seen.has(id))return false;
  seen.add(id);
 }
 return seen.size>0;
}
function recoverTeam(team){
 if(!Array.isArray(team))return weeklyStarter.slice();
 const seen=new Set();
 const result=Array.from({length:5},(_,i)=>{
  const id=team[i];if(!viable(id)||seen.has(id))return null;
  seen.add(id);return id;
 });
 return seen.size?result:weeklyStarter.slice();
}
export function cleanWeeklyTrial(raw){
 if(!isKey(raw?.key))return null;
 const cleared=Number.isInteger(raw.cleared)?Math.min(weeklyFightCount,Math.max(0,raw.cleared)):0;
 return {key:raw.key,cleared,team:recoverTeam(raw.team)};
}
