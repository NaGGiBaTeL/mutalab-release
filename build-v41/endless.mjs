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
 const boss=step===stepsPerSector;
 // Dense enough to challenge a trained team, without requiring one
 // rank on every fighter after every single stage. Bosses keep their spike.
 const rank=7+Math.floor(offset*0.65);const turn=(cycle+step-1)%pool.length;
 const crowd=[pool[turn],pool[(turn+1)%pool.length],pool[(turn+2)%pool.length],pool[(turn+3)%pool.length],pool[turn]];
 if(boss){crowd[0]=foe;if(crowd[1]===foe)crowd[1]=pool[(turn+3)%pool.length]}
 const encounters=crowd.map((id,i)=>[id,rank+(boss&&i===0?(trait==='armor'?1:2):-Math.ceil(i*.75))]);
 const boost= boss?1.38:1;
 return {id,sector,step,chapter,world,name:boss?guardian:names[(cycle+step-1)%names.length],foe:crowd[0],rank,boss,
   trait:boss?trait:null,bossNote:boss?bossNote:null,encounters,
   gold:Math.min(800000,Math.floor((200+rank*66)*boost)),dna:Math.min(600000,Math.floor((48+rank*14)*boost)),labGrant:0};
}
