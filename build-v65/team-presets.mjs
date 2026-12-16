export const presetSlots=3;
const formationSize=5;
const validSlot=i=>Number.isInteger(i)&&i>=0&&i<presetSlots;
const fields=raw=>Array.isArray(raw)?raw:[];
function cleanPositions(owned,raw){
 const seen=new Set(), source=fields(raw);
 return Array.from({length:formationSize},(_,i)=>{
  const id=source[i];
  if(typeof id!=='string'||!Object.hasOwn(owned,id)||seen.has(id))return null;
  seen.add(id);return id;
 });
}
export function normalizePresets(owned,raw){
 const source=fields(raw);
 return Array.from({length:presetSlots},(_,i)=>{
  const positions=cleanPositions(owned,source[i]);
  return positions.some(Boolean)?positions:null;
 });
}
export function savePreset(s,i){
 if(!validSlot(i))return false;
 const positions=cleanPositions(s.owned,s.team);
 if(!positions.some(Boolean))return false;
 const presets=normalizePresets(s.owned,s.teamPresets);
 presets[i]=positions;s.teamPresets=presets;
 return true;
}
export function presetIsActive(positions,current){
 return Boolean(positions?.some(Boolean)&&positions.every((id,i)=>id===(current?.[i]??null)));
}
export function equipPreset(s,i){
 if(!validSlot(i))return false;
 const presets=normalizePresets(s.owned,s.teamPresets),positions=presets[i];
 if(!positions||presetIsActive(positions,s.team))return false;
 s.team=positions.slice();s.active=positions.find(Boolean);s.teamPresets=presets;
 return true;
}
export function updatePresetSpecimen(s,removed,replacement){
 if(!Array.isArray(s.teamPresets))return;
 const replace=raw=>Array.isArray(raw)?raw.map(id=>id===removed?(raw.includes(replacement)?null:replacement??null):id):null;
 s.teamPresets=normalizePresets(s.owned,s.teamPresets.map(replace));
}
