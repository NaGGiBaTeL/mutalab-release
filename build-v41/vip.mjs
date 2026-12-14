export const vipPrice=12;
export const battlePaces=Object.freeze([1,2,3,4,5]);
export const hasVIP=s=>s?.vip===true;
export const canUsePace=(s,pace)=>battlePaces.includes(pace)&&(pace<=2||hasVIP(s));
export function buyVIP(s){
 if(!s||hasVIP(s)||!Number.isSafeInteger(s.gems)||s.gems<vipPrice)return false;
 s.gems-=vipPrice;s.vip=true;return true;
}
// VIP changes playback only. Charge 3–5× the same as 2× for the same
// number of turns, without altering the existing 1×/2× costs.
export const paceEnergyRate=pace=>Math.max(1,pace/2);
