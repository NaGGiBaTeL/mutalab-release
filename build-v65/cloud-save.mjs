export const cloudKey='mutalab-progress-v1';

// An SDK profile owns its save. A stand-alone browser save must not overwrite
// another Pikabu profile on a shared device or seed a new cloud profile.
export function cloudSave(sdk,{notice=()=>{}}={}){
 const store=sdk?.storage;
 if(typeof store?.get!=='function'||typeof store.set!=='function')return null;
 let blocked=false;
 const read=()=>store.get(cloudKey);
 try{read()}catch{return null}
 const fail=reason=>{
  if(reason==='REVISION_CONFLICT'){
   blocked=true;
   notice('Прогресс изменился в другой вкладке или на другом устройстве. Обнови страницу, чтобы продолжить с актуального сохранения.');
  }else if(!blocked)notice('Облачное сохранение пока не подтверждено. Не закрывай игру и проверь подключение.');
 };
 sdk.on?.('storageSaveError',fail);
 return {read,write(state){
  if(blocked)return false;
  try{store.set(cloudKey,state);return true}catch{fail('UNKNOWN');return false}
 }};
}
