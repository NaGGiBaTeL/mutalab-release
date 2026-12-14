import {supportProducts,supportLooks} from './support-catalog.mjs';

export const blankSupport=()=>({mode:'disabled',products:{},wallet:null,needsAuth:false,pending:false});
export function createSupportClient(sdk,send=fetch){
 const api=async (path,body)=>{
  const opts={cache:'no-store',signal:AbortSignal.timeout(8000)};
  if(body)Object.assign(opts,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
  const r=await send('/api/support/'+path,opts);
  return r.ok?await r.json():null;
 };
 const signed=async()=>sdk?.player?.isAuthorized===true&&typeof sdk.player.getSignedData==='function'
  ?await sdk.player.getSignedData():null;
 function unpack(wallet){
  if(!wallet||!Number.isSafeInteger(wallet.balance)||wallet.balance<0||!Array.isArray(wallet.looks))return null;
  const v=wallet.reserve;
  const reserve=v&&/^[a-f0-9]{32}$/.test(v.scope)&&Number.isSafeInteger(v.gold)&&v.gold>=0&&Number.isSafeInteger(v.dna)&&v.dna>=0?v:null;
  return {balance:wallet.balance,looks:wallet.looks.filter(x=>Object.hasOwn(supportLooks,x)),reserve};
 }
 async function receive(p,player){
  if(!p||p.isConsumable!==true||!supportProducts.includes(p.productId)||typeof p.getSignedData!=='function')return null;
  const reply=await api('receipt',{player,receipt:await p.getSignedData()});
  const wallet=unpack(reply?.wallet);
  if(!wallet||reply.accepted!==true)return null;
  // A retry is safe: the server commits the receipt only once.
  try{await sdk.store.consumePurchase(p.purchaseId)}catch{}
  return wallet;
 }
 const current=blankSupport();
 async function refresh(){
  Object.assign(current,blankSupport());
  if(!sdk?.store)return current;
  try{
   const status=await api('status');
   if(!['live','sandbox'].includes(status?.mode)||!Array.isArray(status.productIds))return current;
   current.mode=status.mode;
   if(sdk.player?.isAuthorized!==true){current.needsAuth=true;return current}
   const player=await signed();
   if(!player)return current;
   current.wallet=unpack(await api('wallet',{player}));
   if(!current.wallet)return current;
   const pending=await sdk.store.getPurchases();
   for(const p of pending??[]){
    if(p?.isConsumable!==true||!supportProducts.includes(p.productId))continue;
    try{const wallet=await receive(p,player);if(wallet)current.wallet=wallet;else current.pending=true}
    catch{current.pending=true}
   }
   const products=await sdk.store.getProducts();
   for(const p of products??[])if(status.productIds.includes(p?.id)&&supportProducts.includes(p.id)&&
       p.currencyCode==='RUB'&&Number.isSafeInteger(p.price)&&p.price>0)current.products[p.id]=p.price;
  }catch{current.products={}}
  return current;
 }
 return {
  current,refresh,
  async buy(id){
   if(current.mode!=='live'||!current.wallet||!Object.hasOwn(current.products,id))return 'unavailable';
   let confirmed=false;
   try{
    const player=await signed();
    if(!player||!unpack(await api('wallet',{player})))return 'unavailable';
    const result=await sdk.store.purchase({productId:id});
    if(result?.success!==true)return result?.reason==='USER_CANCELLED'?'closed':'unavailable';
    confirmed=true;
    const updated=await receive(result.purchase,await signed());
    if(!updated){current.pending=true;return 'pending'}
    current.wallet=updated;return 'credited';
   }catch{if(confirmed)current.pending=true;return confirmed?'pending':'unavailable'}
  },
  async spend(look){
   if(!current.wallet||!Object.hasOwn(supportLooks,look))return false;
   try{
    const player=await signed();if(!player)return false;
    const reply=await api('look',{player,look});
    const updated=unpack(reply?.wallet);
    if(!updated)return false;
    current.wallet=updated;return reply.accepted===true;
   }catch{return false}
  }
 };
}
