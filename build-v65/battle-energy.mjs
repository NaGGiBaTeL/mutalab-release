// Energy is expressed in milliseconds of visible autobattle. The persisted
// wall clock is used only for recovery, never to measure how long a fight ran.
export const maxBattleEnergy=1_000_000;
export const minBattleEnergy=12_000;
export const maxNormalBattleCost=12_000;
export const energyRechargeRatio=3.6;
const recoveryDelay=amount=>Math.ceil(amount*18/5);
export const meteredBattleEnergyCost=(elapsed,spent)=>Math.max(0,Math.min(elapsed,maxNormalBattleCost-spent));
const openingCharge=1000;
const clock=(now)=>Number.isSafeInteger(now)&&now>=0?now:0;
const bound=(n)=>Number.isSafeInteger(n)?Math.min(maxBattleEnergy,Math.max(0,n)):maxBattleEnergy;

export function cleanBattleEnergy(raw,now=Date.now()){
 const stamp=clock(now);
 return {ms:bound(raw?.ms),at:typeof raw?.at==='number'&&Number.isSafeInteger(raw.at)&&raw.at>0?raw.at:stamp};
}
export function readBattleEnergy(state,now=Date.now(),active=false){
 const e=cleanBattleEnergy(state?.battleEnergy,now);
 const gained=active?0:Math.floor(Math.max(0,clock(now)-e.at)*5/18);
 return {...e,ms:Math.min(maxBattleEnergy,e.ms+gained)};
}
export function admitBattleEnergy(state,now=Date.now()){
 if(!state)return false;
 const e=readBattleEnergy(state,now);
 if(e.ms<minBattleEnergy)return false;
 state.battleEnergy={ms:e.ms-openingCharge,at:Math.max(e.at,clock(now))};
 return openingCharge;
}
export function drainBattleEnergy(state,elapsed,now=Date.now()){
 const e=readBattleEnergy(state,now,true);
 const use=Number.isFinite(elapsed)?Math.floor(Math.max(0,elapsed)):0;
 state.battleEnergy={ms:Math.max(0,e.ms-use),at:Math.max(e.at,clock(now))};
 return state.battleEnergy.ms;
}
export function nextBattleEnergyWait(state,now=Date.now()){
 const e=cleanBattleEnergy(state?.battleEnergy,now);
 if(e.ms>=minBattleEnergy)return 0;
 return Math.max(0,e.at+recoveryDelay(minBattleEnergy-e.ms)-clock(now));
}
export function formatEnergyTime(ms){
 const seconds=Math.ceil(Math.max(0,ms)/1000);
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
}

// One unit is one whole second of battle reserve. Return the wall time to the
// next integer boundary, including the fractional reserve left after combat.
export function nextBattleEnergyUnitWait(state,now=Date.now()){
 const e=cleanBattleEnergy(state?.battleEnergy,now), current=readBattleEnergy(state,now);
 if(current.ms>=maxBattleEnergy)return 0;
 const goal=(Math.floor(current.ms/1000)+1)*1000;
 return Math.max(0,e.at+recoveryDelay(goal-e.ms)-clock(now));
}
