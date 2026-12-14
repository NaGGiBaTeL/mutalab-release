import {spriteAnchors} from './sprite-anchors.mjs';

const choices=['eyes','mouth','paws','wings','tail'];
const cache=new Map(), drawing=new Map();
export function variantCode(look={},style=''){
 return choices.map(k=>[1,2].includes(look?.[k])?look[k]:0).join('')+(style==='holo'?'h':style==='rainbow'?'r':'');
}
export function spriteRegions(asset,code){
 const profile=spriteAnchors[asset];
 if(!profile||typeof code!=='string'||!/^([012]{5})[hr]?$/.test(code))return [];
 const [w,h,eye,other,mouth,feet,shoulders,[tx,ty,right]]=profile;
 const [e,m,p,g,t,fx]=code, spec=[];
 const add=(x,y,r,s,dx,dy,palette,strength=0)=>spec.push({x:x*w/100,y:y*h/100,r:r*w/100,s:s*h/100,dx,dy,palette,strength});
 if(e!=='0')for(const [x,y,r] of [eye,other].filter(Boolean))
  add(x,y,r*1.65,r*1.85,e==='1'?.82:1.04,e==='1'?1.21:.73,e==='1'?[87,206,254]:[228,142,255],.47);
 if(m!=='0'&&mouth){
  const [x,y,r,s]=mouth;
  add(x,y,r*.66,s*.83,m==='1'?.83:1.13,m==='1'?1.19:.72,m==='1'?[247,106,144]:[250,175,206],.18);
 }
 if(p!=='0')for(const [x,y] of feet)
  add(x,y,7.2,9.2,p==='1'?.86:1.12,p==='1'?1.12:.9,p==='1'?[106,217,248]:[249,167,210],.45);
 if(g!=='0'||fx==='h')for(const [i,[x,y]] of shoulders.entries())
  add(x+(i?11:-11),y-6,13,16,g==='2'?.87:1.1,g==='2'?1.13:.92,fx==='h'?[113,241,247]:g==='2'?[247,154,209]:[184,139,249],fx==='h'?.62:.41);
 if(t!=='0'||fx==='r')
  add(tx+(right?4:-4),ty-1,15,14,t==='2'?.91:1.08,t==='2'?1.1:.88,fx==='r'?'rainbow':t==='2'?[132,228,251]:[228,152,251],fx==='r'?.70:.47);
 return spec;
}
const rgbRing=[[121,220,255],[142,243,156],[255,217,111],[254,144,177],[194,147,250]];
// Warp and recolor the painted pixels themselves. An opaque original pixel
// always stays opaque; an empty pixel stays empty. No face or sticker layer.
export function restylePixels(image,w,h,regions){
 for(const f of regions){
  const left=Math.max(0,Math.floor(f.x-f.r)),right=Math.min(w-1,Math.ceil(f.x+f.r));
  const top=Math.max(0,Math.floor(f.y-f.s)),bottom=Math.min(h-1,Math.ceil(f.y+f.s));
  const src=new Uint8ClampedArray(image);
  for(let y=top;y<=bottom;y++)for(let x=left;x<=right;x++){
   const ux=(x-f.x)/f.r,uy=(y-f.y)/f.s,k=1-ux*ux-uy*uy;
   if(k<=0)continue;
   const i=(y*w+x)*4;if(src[i+3]<12)continue;
   const a=k*k*(3-2*k);
   const sx=Math.max(0,Math.min(w-1,x+(x-f.x)*(f.dx-1)*a));
   const sy=Math.max(0,Math.min(h-1,y+(y-f.y)*(f.dy-1)*a));
   const sx0=Math.floor(sx),sy0=Math.floor(sy),mx=sx-sx0,my=sy-sy0;
   const pts=[(sy0*w+sx0)*4,(sy0*w+Math.min(w-1,sx0+1))*4,(Math.min(h-1,sy0+1)*w+sx0)*4,(Math.min(h-1,sy0+1)*w+Math.min(w-1,sx0+1))*4];
   const q=[(1-mx)*(1-my),mx*(1-my),(1-mx)*my,mx*my];
   const sample=c=>pts.reduce((n,j,jj)=>n+(src[j+3]<55?src[i+c]:src[j+c])*q[jj],0);
   const rgb=[sample(0),sample(1),sample(2)],lum=(rgb[0]*2+rgb[1]*5+rgb[2])/8;
   const mix=a*f.strength*Math.min(1,lum/64)*Math.min(1,(255-lum)/45);
   const palette=f.palette==='rainbow'?rgbRing[Math.min(4,Math.max(0,Math.floor((uy+1)*2.5)))]:f.palette;
   for(let c=0;c<3;c++)image[i+c]=rgb[c]*(1-mix)+Math.min(255,palette[c]*(lum/143))*mix;
  }
 }
 return image;
}
function makeVariant(img,asset,code){
 const dims=spriteAnchors[asset];if(!dims||img.naturalWidth!==dims[0]||img.naturalHeight!==dims[1])return null;
 const canvas=document.createElement('canvas'),[w,h]=dims;canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return null;
 ctx.drawImage(img,0,0);const data=ctx.getImageData(0,0,w,h);
 restylePixels(data.data,w,h,spriteRegions(asset,code));ctx.putImageData(data,0,0);
 return canvas.toDataURL('image/webp',.94);
}
export function installSpriteVariants(root,onImage=()=>{}){
 root.querySelectorAll('.pet[data-variant] .sprite[data-art-source] > img').forEach(img=>{
  const code=img.closest('.pet').dataset.variant,asset=img.parentElement.dataset.artSource,k=asset+':'+code;
  const apply=url=>{
   if(!img.isConnected)return;
   if(!url){onImage(img);return}
   img.dataset.variantApplied=code;
   img.addEventListener('load',()=>onImage(img),{once:true});img.src=url;
   if(img.complete)onImage(img);
  };
  if(cache.has(k)){apply(cache.get(k));return}
  if(!drawing.has(k)){
   const pending=Promise.resolve().then(()=>img.decode()).then(()=>makeVariant(img,asset,code)).catch(()=>null).then(out=>{
    drawing.delete(k);
    if(out){if(cache.size>=80)cache.delete(cache.keys().next().value);cache.set(k,out)}
    return out;
   });
   drawing.set(k,pending);
  }
  drawing.get(k).then(apply);
 });
}
