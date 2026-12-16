import {maxExpedition} from './endless.mjs';
const catalog=(name,description,roles)=>Object.freeze({name,description,roles:Object.freeze(roles)});
export const tacticalModules=Object.freeze({
 triageShield:catalog('Экстренный щит','Первый щит Стража защищает союзника с наименьшим остатком ОЗ, а не с наименьшим процентом здоровья. Уже защищённых пропускает.',['guardian']),
 rearStrike:catalog('Прицел в тыл','Первая атакующая способность выбирает живую цель в тылу. Если тыл пуст, цель выбирается как обычно.',['warrior','archer','mage']),
 frontCover:catalog('Дозор передовой','Первое прикрытие Защитника отдаёт приоритет раненому союзнику на передней линии. Если там нет раненых союзников, цель выбирается как обычно.',['defender'])
});
const known=id=>typeof id==='string'&&Object.hasOwn(tacticalModules,id);
const eligible=(s,id)=>Number.isSafeInteger(id)&&id>=25&&id<=maxExpedition&&id%25===0&&id<s.next;
const match=(id,role)=>known(id)&&tacticalModules[id].roles.includes(role);
const owns=(s,id)=>typeof id==='string'&&Object.hasOwn(s.owned??{},id);
function choices(s){
 const result=Object.create(null);
 for(const [key,module] of Object.entries(s.moduleChoices??{})){
  const id=Number(key);
  if(String(id)===key&&eligible(s,id)&&typeof module==='string'&&known(module))result[id]=module;
 }
 return result;
}
export function normalizeTacticalModules(s,roleOf=null){
 const moduleChoices=choices(s), equippedModules=Object.create(null), count=Object.create(null);
 for(const module of Object.values(moduleChoices)) count[module]=(count[module]??0)+1;
 for(const [mon,module] of Object.entries(s.equippedModules??{})){
  if(!owns(s,mon)||typeof module!=='string'||!known(module)||!(count[module]>0)||(roleOf&&!match(module,roleOf(mon))))continue;
  equippedModules[mon]=module;
  count[module]--;
 }
 return {moduleChoices:{...moduleChoices},equippedModules:{...equippedModules}};
}
export function pendingModuleCount(s){
 if(!Number.isSafeInteger(s?.next))return 0;
 const milestoneCount=Math.floor(Math.max(0,Math.min(maxExpedition,s.next-1))/25);
 return Math.max(0,milestoneCount-Object.keys(choices(s)).length);
}
export function pendingModuleMilestones(s,limit=24){
 const claimed=choices(s), todo=[];
 if(!Number.isSafeInteger(s?.next)||!Number.isSafeInteger(limit)||limit<1)return todo;
 const cap=Math.min(limit,100);
 for(let id=25;id<s.next&&id<=maxExpedition&&todo.length<cap;id+=25){
  if(!Object.hasOwn(claimed,id))todo.push(id);
 }
 return todo;
}
export function moduleCount(s,id){
 if(!known(id))return 0;
 return Object.values(choices(s)).filter(x=>x===id).length;
}
export function moduleAvailable(s,id,roleOf=null){
 if(!known(id))return 0;
 const {moduleChoices,equippedModules}=normalizeTacticalModules(s,roleOf);
 return Object.values(moduleChoices).filter(x=>x===id).length-Object.values(equippedModules).filter(x=>x===id).length;
}
export function chooseTacticalModule(s,stage,module){
 if(!eligible(s,stage)||!known(module)||Object.hasOwn(choices(s),stage))return false;
 s.moduleChoices={...choices(s),[stage]:module};
 return true;
}
export function equipTacticalModule(s,monster,key,role){
 if(!owns(s,monster))return false;
 const {equippedModules}=normalizeTacticalModules(s);
 if(key===null){
  if(!Object.hasOwn(equippedModules,monster))return false;
  delete equippedModules[monster];
 } else{
  if(!match(key,role)||equippedModules[monster]===key)return false;
  const count=Object.entries(equippedModules).filter(([mon,module])=>mon!==monster&&module===key).length;
  if(count>=moduleCount(s,key))return false;
  Object.defineProperty(equippedModules,monster,{value:key,writable:true,enumerable:true,configurable:true});
 }
 s.equippedModules=equippedModules;
 return true;
}
export function tacticalModuleOf(normalizedEquipment,monster,role){
 const module=Object.hasOwn(normalizedEquipment??{},monster)?normalizedEquipment[monster]:null;
 return match(module,role)?module:null;
}
