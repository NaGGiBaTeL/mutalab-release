import {hybridRows} from './hybrid-data.mjs';

export const illustratedHybrids=new Set([
 'hyb_cat_rabbit','hyb_cat_robik','hyb_dragon_rabbit','hyb_cat_penguin','hyb_robik_spider','hyb_rabbit_spider',
 'hyb_phoenix_unicornbase','hyb_phoenix_rocket','hyb_icefox_phoenix','hyb_ghost_unicornbase','hyb_bolt_phoenix','hyb_unicornbase_vapor',
]);
const hybrids=new Map(hybridRows.filter(r=>!r[10]).map(r=>[r[0],r.slice(8,10)]));
const paints={
 cat:['#f5c7c3','#a76791',340],dragon:['#ffc985','#ed6652',17],robik:['#8eeeff','#637fe8',192],
 rabbit:['#c9ff8c','#54cb61',71],spider:['#e4b3ff','#9563f0',259],penguin:['#d4e4ff','#507bc8',218],
 pastry:['#ffd4f0','#e97fc4',322],shark:['#a4efff','#42a5dc',182],cactus:['#e4ff83','#79b935',86],
 icefox:['#d7fafd','#67bee8',173],volcano:['#ffce94','#f27758',6],duck:['#fff0a1','#f6a234',36],
 plainham:['#ffe0ab','#db935d',25],toad:['#ddffa9','#66bd76',112],tv:['#aac7ff','#826cf5',235],
 bear:['#ffdbb0','#c88558',20],vapor:['#eefaff','#a3ccfa',193],croc:['#c0f27c','#40b67b',99],
 plantain:['#fff2a1','#f9c651',43],cyclops:['#fbb5ff','#b561ef',270],ghost:['#ebddff','#b08fef',255],
 watermelon:['#ecffad','#4ec88a',116],plaincrab:['#ffd083','#f48657',12],rocket:['#adfaff','#7f92ff',213],
 phoenix:['#ffdb8d','#fc9a46',19],bolt:['#fef5a5','#f3c64d',45],unicornbase:['#fbd5ff','#ba83f3',295]
};
// Original reusable costume pieces, with the same heavy outlines and small
// highlights as the illustrated bodies. Each gene adds a silhouette accent.
const shapes={
 cat:'<path d="M1 30 Q1 11 8 3 Q19 8 25 25 Q32 10 43 2 Q50 16 48 30 Q26 20 1 30Z"/><path class="ink" d="M10 13l-2 10 10-3m18-1 6 3-1-10"/>',
 dragon:'<path d="M0 30 Q5 7 28 1 Q25 13 40 14 Q33 20 43 33 Q30 27 24 37 Q17 25 0 30Z"/><path class="ink" d="M27 8 12 28m19-8-10 9"/>',
 robik:'<path d="M17 33V17M9 33h19M37 33V10" fill="none"/><circle cx="17" cy="12" r="6"/><circle cx="37" cy="7" r="5"/><path class="ink" d="M15 10h3m17-4h3"/>',
 rabbit:'<path d="M13 38Q0 21 5 7Q18-3 23 19l2 15Q29 7 39 5Q53 6 43 28l-8 12Z"/><path class="ink" d="M13 12q-1 8 6 18m19-18q1 7-6 16"/>',
 spider:'<path d="M34 30 18 10 4 22m27 11L16 23 2 38m33-10-4-22L20 2m17 26L44 9l8 3" fill="none" stroke-width="5"/><path class="ink" d="m31 27-9-11m10 17-11-8"/>',
 penguin:'<path d="M9 33Q4 19 2 9Q13 1 24 14L29 22Q39 9 51 9Q49 29 38 36Z"/><path class="ink" d="M9 14q12 4 14 17m19-14-6 11"/>',
 pastry:'<path d="M4 23C4 0 46-2 49 23C53 44 3 48 4 23ZM20 22Q27 14 33 23Q29 31 21 27Z" fill-rule="evenodd"/><path class="ink" d="m11 17 4-2m24 12 5 2m-5-15 3 3m-28 15 4 2"/>',
 shark:'<path d="M5 38Q11 19 28 2Q33 1 37 29L50 37Q37 42 5 38Z"/><path class="ink" d="m26 13-9 17m18-6 2 5"/>',
 cactus:'<path d="M22 40 19 26 6 22 17 16 13 6 25 11 32 1 37 12 49 11 43 22 49 30 37 32 33 43Z"/><circle cx="30" cy="20" r="8" fill="#ff79b5"/><circle cx="30" cy="20" r="3" fill="#ffe371"/><path class="ink" d="m19 28 4 6m14-3-4 5"/>',
 icefox:'<path d="m4 36 4-21 7 8 8-20 8 14 9-5 8 15-19 13Z"/><path class="ink" d="m23 12 1 18m-9-7 9 7 9-9m4 2-3 8"/>',
 volcano:'<path d="m0 37 13-15 4-14 8 4 8-4 7 13 12 15q-20 7-52 1Z"/><path class="ink" d="m19 10 4 11-2 10m12-21-5 12 5 8"/>',
 duck:'<path d="M1 28 Q10 12 24 13 Q40 12 51 25 Q41 39 6 35Z"/><path class="ink" d="M8 28Q29 25 44 25m-21-7 3 1"/>',
 plainham:'<path d="M6 38Q3 29 7 17Q1 8 10 3Q19 2 22 13Q30 9 36 13Q42 1 49 9Q51 17 45 21L50 37Z"/><path class="ink" d="M9 10l5 4m29-4-3 5"/>',
 toad:'<path d="M1 34Q8 25 13 16L13 7 23 13 30 3 36 15 46 12 45 25 52 35Z"/><path class="ink" d="m11 29 24-7m1 4 10 4"/>',
 tv:'<path d="m24 14-7-10m11 11L41 3M5 20Q5 15 11 15H42q7 0 7 6v14q0 5-7 5H12q-7 0-7-6Z"/><path class="ink" d="M11 23h21m-21 5h14m13 5 4 0"/>',
 bear:'<path d="M3 35Q3 26 12 22Q3 15 8 9Q18 0 26 16Q35 9 42 13Q51 19 46 27Q53 37 40 40Z"/><path class="ink" d="m12 13 4 6m22 0 3 3"/>',
 vapor:'<path d="M3 35q-5-10 7-15q0-12 12-10q6-10 16-2q3 3 4 10q11 2 9 13q-4 11-24 9q-20 4-24-5Z"/><path class="ink" d="M9 29q4-7 9-5m13-10q5-1 6 5"/>',
 croc:'<path d="M2 32 7 14 18 24 25 8 34 21 44 10 48 29 51 38Z"/><path class="ink" d="m10 22 3 7m13-13 1 10m17-8 1 8"/>',
 plantain:'<path d="M5 27Q32 37 43 4l5 4q6 22-13 30Q15 48 5 34Z"/><path class="ink" d="M14 34q22 9 32-19"/>',
 cyclops:'<path d="M1 23Q25-3 52 23Q24 46 1 23Z"/><circle cx="26" cy="23" r="10" fill="#412453"/><circle cx="29" cy="19" r="3" fill="white"/>',
 ghost:'<path d="M2 36Q5 12 23 4Q38-1 43 16Q48 27 52 38l-12-5-9 7-10-5-8 5-8-4Z"/><path class="ink" d="M14 24q3-6 5-8m18 3 2 5"/>',
 watermelon:'<path d="M2 28Q27 41 50 19Q42 46 17 41Q7 39 2 28Z" fill="#43bc77"/><path d="M3 27 45 9 49 20Q30 40 3 27Z" fill="#f983a5"/><path class="ink" d="m24 24 2 2m8-7 2 2m4-6 2 2"/>',
 plaincrab:'<path d="M20 38 18 28Q0 27 2 14L7 9l9 9 3-12q12 3 10 17l-2 15m3-14Q31 10 45 6l-2 10 8 3q-2 12-19 11Z"/><path class="ink" d="m7 18 7 5m23-1 6-2"/>',
 rocket:'<path d="M2 36 12 19 20 20Q26 7 42 1Q49 12 41 28L48 35 35 33 26 40 26 31 18 36 18 30Z"/><circle cx="35" cy="16" r="6" fill="#6eddf9"/><path class="ink" d="m15 29 2-2m6 11 4-6"/>',
 phoenix:'<path d="M2 39Q8 25 11 10l8 10L32 2l1 15 17-8q-8 22-25 30Z"/><path class="ink" d="m18 34 11-18m2 12 12-11"/>',
 bolt:'<path d="M6 23 28 1 24 17 46 13 20 43 23 25Z"/><path class="ink" d="m14 21 7-7m9 8 7-5"/>',
 unicornbase:'<path d="m18 40 4-24 9-14 7 19 2 17Z"/><path class="ink" d="m22 22 14 4m-15 3 17 4"/><path d="m3 22 8 4-5 7m42-20 4 7-6 3" fill="none"/>'
};
export function hybridArt(id,decorate=()=> ''){
 const pair=hybrids.get(id);
 if(!pair)return '';
 const [body,gene]=pair,[lit,shade,hue]=paints[gene];
 const left=['dragon','spider','rocket','phoenix','penguin','plaincrab','plantain','bolt'].includes(gene);
 const bodyHue=paints[body][2];
 let shift=(hue-bodyHue+540)%360-180;
 const mult=gene==='cactus'||gene==='rabbit'?1:.72;
 const angle=Math.round(shift*mult);
 // The body illustration is reused; a new jointed piece and an edge-glow
 // are layered into the silhouette, rather than showing the two parents.
 const where=left?'translate(6 60) rotate(-17 25 22) scale(1.13)':'translate(120 21) rotate(12 25 22) scale(.93)';
 return `<span class="sprite hero-sprite gene-sprite" data-hybrid="${id}" data-art-source="${body}" style="--gene-shift:${angle}deg;--gene-light:${lit};--gene-color:${shade}">
  <img src="assets/${body}.webp" alt="">
  <svg class="gene-piece" viewBox="0 0 200 185" aria-hidden="true"><g transform="${where}" stroke="#282044" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" fill="${shade}">${shapes[gene]}</g></svg>
 ${decorate(body)}</span>`;
}
