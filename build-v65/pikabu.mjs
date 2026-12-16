// Direct Pikabu integration. Outside the platform the game never loads the SDK.
export function isPikabu(ref, search){
  const q=new URLSearchParams(search);
  if(q.get('platform')==='pikabu'||q.get('_platform-key')==='pikabu'||q.get('pikabu')==='true')return true;
  try{return new URL(ref).hostname==='games.pikabu.ru'}catch{return false}
}
export async function connectPikabu({win=window, doc=document, timeout=6000, onReady}={}){
 if(!isPikabu(doc.referrer,win.location.search))return false;
 let timer;
 const run=async()=>{
  if(!win.PkbSDK)await new Promise((ok,fail)=>{
   const script=doc.createElement('script');script.async=true;script.src='https://games.pikabu.ru/sdk/sdk.js';script.onload=ok;script.onerror=fail;doc.head.append(script);
  });
  const sdk=await win.PkbSDK?.init();
  if(!sdk?.gameStarted)return null;
  await sdk.gameStarted();
  return sdk;
 };
 try{
 const sdk=await Promise.race([run(),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),timeout)})]);
 if(!sdk)return false;
 onReady?.(sdk);return true;
 }catch{return false}finally{clearTimeout(timer)}
}

// No ads are sent until the player explicitly requests a rewarded video.
export const supportsRewarded=sdk=>{
 const r=sdk?.ads?.rewarded;
 return r?.isSupported===true&&typeof r.canShow==='function'&&typeof r.show==='function';
};
export async function playRewarded(sdk,{checkTimeout=6000,showTimeout=120000}={}){
 if(!supportsRewarded(sdk))return 'unavailable';
 const ad=sdk.ads.rewarded;
 const limit=async (call,ms)=>{
  let timer;
  try{return await Promise.race([call(),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),ms)})])}
  finally{clearTimeout(timer)}
 };
 try{
  if(await limit(()=>ad.canShow(),checkTimeout)!==true)return 'unavailable';
  const result=await limit(()=>ad.show(),showTimeout);
  if(result?.rendered!==true)return 'unavailable';
  return result.reward===true?'rewarded':'closed';
 }catch{return 'unavailable'}
}
