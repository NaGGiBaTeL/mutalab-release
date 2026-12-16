export const stepsPerSector=5;
export const maxExpedition=1_000_000_000;
// New sectors follow chapter 4 without storing a generated campaign array.
const territories=[
 ['Дикий разлом',['Тропа светляков','Колючий овраг','Сад спор','Туманный перевал'],'Страж спор',['moss','sprout','slime','bot'],'boss','regen','Восстанавливает часть здоровья один раз, когда тяжело ранен.'],
 ['Карамельная буря',['Сахарная отмель','Стеклянный лабиринт','Дымная пекарня','Леденцовый бастион'],'Феникс бури',['spark','moss','slime','bot'],'spark','haste','Повышенная скорость: ходит раньше большинства монстров.'],
 ['Глубинный ареал',['Песчаный туннель','Риф странников','Светящийся желоб','Порог водоворота'],'Король разлома',['slime','king','moss','sprout'],'king','tide','Первый спецприём бьёт сильнее.'],
 ['Внешний реактор',['Камера турбин','Станция дозора','Шлаковый мост','Холодное ядро'],'Титан дозора',['bot','spark','moss','slime'],'titan','armor','Начинает со щитом и лучше держит удар.']
];
export function generatedExpedition(id){
 if(!Number.isSafeInteger(id)||id<13||id>maxExpedition)return null;
 const offset=id-13, sector=Math.floor(offset/stepsPerSector)+1, step=offset%stepsPerSector+1;
 const chapter=(sector-1)%territories.length,cycle=Math.floor((sector-1)/territories.length);
 const [world,names,guardian,pool,foe,trait,bossNote]=territories[chapter];
 const mega=id%25===0,boss=mega||step===stepsPerSector;
 // Dense enough to challenge a trained team, without requiring one
 // rank on every fighter after every single stage. Bosses keep their spike.
 const rank=7+Math.floor(offset*0.65);const turn=(cycle+step-1)%pool.length;
 const crowd=[pool[turn],pool[(turn+1)%pool.length],pool[(turn+2)%pool.length],pool[(turn+3)%pool.length],pool[turn]];
 if(boss){crowd[0]=foe;if(crowd[1]===foe)crowd[1]=pool[(turn+3)%pool.length]}
 // The ordinary elite cap is three stars, with only one upgraded fighter.
 // Introduce one 3★ section boss at 150+, then all section bosses at 325+.
 const ordinaryStars=(i)=>i===0&&id>=20&&(boss||step===4||step===2)?
   (boss&&id>=150&&(id>=325||sector%2===0)?3:2):1;
 const megaStars=2+Number(id>=100)+Number(id>=500)+Number(id>=900);
 const encounters=mega?[[foe,rank,megaStars]]:
   crowd.map((species,i)=>[species,rank+(boss&&i===0?(trait==='armor'?1:2):-Math.ceil(i*.75)),ordinaryStars(i)]);
 const boost=mega?1.62:boss?1.38:1;
 return {id,sector,step,chapter,world,name:mega?'Мегабосс: '+guardian:boss?guardian:names[(cycle+step-1)%names.length],foe:crowd[0],rank,boss,mega,
   trait:boss?trait:null,bossNote:mega?bossNote+' На четвёртом ходу бьёт по всему отряду.':boss?bossNote:null,encounters,
   gold:Math.min(800000,Math.floor((200+rank*66)*boost)),dna:Math.min(600000,Math.floor((48+rank*14)*boost)),labGrant:0};
}
