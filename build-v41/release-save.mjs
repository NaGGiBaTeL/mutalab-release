import {cloudSave} from './cloud-save.mjs';
export const offlineKey='mutalab-rc-offline-v1';
export function releaseSave(sdk,getStore,notice){
 const cloud=cloudSave(sdk,{notice});
 if(cloud)return cloud;
 return {
  read(){try{return JSON.parse(getStore().getItem(offlineKey))}catch{return null}},
  write(state){try{getStore().setItem(offlineKey,JSON.stringify(state));return true}catch{return false}}
 };
}
