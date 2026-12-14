import {levelAt,replayReward} from './core.mjs';
import {readBattleEnergy} from './battle-energy.mjs';

export const raidCost=20_000;
export const raidModes=Object.freeze([1,5,10,'max']);

// A raid only streams the normal replay rewards, never first-clear loot or
// progression. Quote the actual credit after applying the wallet limits.
export function planRaid(state,id,mode=1,now=Date.now()){
 const level=levelAt(id);
 if(!level||!Number.isSafeInteger(state?.next)||id>=state.next||!raidModes.includes(mode))return null;
 const energy=readBattleEnergy(state,now);
 const available=Math.floor(energy.ms/raidCost);
 const count=mode==='max'?available:mode;
 const single=replayReward(level);
 const gold=Math.min(Math.max(0,999999-state.gold),single.gold*count);
 const dna=Math.min(Math.max(0,999999-state.dna),single.dna*count);
 const reason=!count||count>available?'energy':!gold&&!dna?'wallet':null;
 return {available,count,gold,dna,cost:count*raidCost,ready:reason===null,reason,energy};
}

export function completeRaid(state,id,mode=1,now=Date.now()){
 const p=planRaid(state,id,mode,now);
 if(!p?.ready)return null;
 state.battleEnergy={ms:p.energy.ms-p.cost,at:Math.max(p.energy.at,now)};
 state.gold+=p.gold;state.dna+=p.dna;
 return {count:p.count,gold:p.gold,dna:p.dna,cost:p.cost};
}
