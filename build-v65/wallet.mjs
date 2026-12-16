export const resourceCap=999_999_999_999;
const exact=new Intl.NumberFormat('ru-RU');
const decimal=new Intl.NumberFormat('ru-RU',{maximumFractionDigits:1,useGrouping:false});
export const exactResource=n=>exact.format(n);
export function compactResource(n){
 if(n<1000)return String(n);
 const scale=n>=1e9?1e9:n>=1e6?1e6:1000;
 const suffix=scale===1e9?'млрд':scale===1e6?'млн':'к';
 const reduced=n/scale;
 return decimal.format(reduced<10?Math.floor(reduced*10)/10:Math.floor(reduced))+suffix;
}
