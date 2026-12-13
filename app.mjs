import {tintClass} from './dress.mjs';
import {cloudSave} from './cloud-save.mjs';
import {connectPikabu,supportsRewarded,playRewarded} from './pikabu.mjs';
import {stats,statNotes,lookLevels,customize,canTrain,syncReserve,supply,crystalDNA,expeditionPrep,prepareExpedition,labInfo,labMax,fusionCost,sortMonsters,levelSort,parentOptions,elements,M,recipes,byResult,experiment,levels,catalogueUnlocks,researchIDs,researchCost,research,dnaPacks,buyDNA,adDNA,adAllowance,grantAdDNA,fresh,clean,genes,train,upgrade,fuse,puzzleDeck} from './core.mjs';
import {enemyRoster,teamRoster,newExpedition,stepExpedition,settleExpedition} from './expedition.mjs';
import {art} from './monsters.mjs';
import {glyph} from './icons.mjs';
import {catalogueRows,rarity,rareName,parts,tint,dexGlyph} from './catalogue.mjs';
const $=q=>document.querySelector(q), stage=$('#stage'), dialog=$('#game-dialog'), KEY='mutalab-rc-offline-v1';
let s=fresh(), cloud=null;
const save=()=>{if(cloud){cloud.write(s);return}try{localStorage.setItem(KEY,JSON.stringify(s))}catch{}};
let page='lab',selected=Math.min(s.next,levels.length), b=null,reward=null,timer,pace=1, inspected=s.active,filter='all',detail='appearance',peek=null,dexSort=-1,overlay=null,returnFocus='',capsulePulse=false,capsulePulseID=null,slots=[],mutate=null,pending=false,journalFilter='all',journalParent='',journalRarity='',journalQuery='',journalPage=0,dexQuery='',dexStatus='all',dexPage=0,parentQuery='',parentPage=0,parentSlot=0,parentSort=levelSort,puzzle=null,toastID,ctx,sdk=null,adBusy=false,adBlockedUntil=0,adTimer,shopTab='dna';
const worldColors=['forest','candy','deep','reactor'], worldIcons=['✦','❖','◈','ϟ'];
const ids=catalogueRows;
const speciesStage=researchIDs;
const parentIDs=ids.filter(id=>!byResult.has(id));
const statusOrder={ready:0,known:1,missing:2};
const roleNames=['Штурмовик','Разведчик','Тактик','Критовик','Защитник'];
const role=id=>roleNames[M[id][2].reduce((best,value,i,list)=>value>list[best]?i:best,0)];
const nice=q=>q.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
const matches=(q,...names)=>!q||names.some(n=>nice(n).includes(nice(q)));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const search=(kind,value,placeholder)=>`<form class="game-search" data-search="${kind}" role="search"><input type="search" name="q" value="${esc(value)}" placeholder="${placeholder}" aria-label="${placeholder}" maxlength="48" autocomplete="off"><button type="submit" class="secondary">Найти</button>${value?cmd('Сбросить','clear-search:'+kind,'secondary',false,'type="button"'):''}</form>`;
const option=(id,label,value)=>`<option value="${id}" ${value===id?'selected':''}>${label}</option>`;
const sortOptions=value=>[
 option('-1','По коллекции',String(value)),
 option(String(levelSort),'По уровню',String(value)),
 ...stats.map((label,i)=>option(String(i),label,String(value)))
].join('');
const statCaption=(id,sort)=>{
 const mine=Object.hasOwn(s.owned,id);
 if(sort===levelSort)return mine?'Ур. '+(s.owned[id]+1):'Не открыт';
 if(sort<0)return null;
 return stats[sort]+': '+genes(id,s.owned[id]??0,mine?s.owned:null)[sort];
};
const paginate=(key,index,length,size)=>length<=size?'':`<div class="game-pages" aria-label="Страницы">${cmd('Назад','page-list:'+key+':'+(index-1),'secondary',index<=0)}
 <span>${index+1} / ${Math.ceil(length/size)}</span>${cmd('Дальше','page-list:'+key+':'+(index+1),'secondary',(index+1)*size>=length)}</div>`;
const eOf=id=>elements[M[id][1]];
const kind=id=>`<span class="element" style="--elt:${eOf(id)[2]}">${eOf(id)[1]} ${eOf(id)[0]}</span>`;
const shownStyle=()=>null;
const pet=(id,_style=null,look=s.appearance[id])=>`<div class="pet${tintClass(look)}" data-species="${id}">${art(id)}</div>`;
const cmd=(text,action,css='',disabled=false,extra='')=>`<button class="${css}" data-cmd="${action}" ${disabled?'disabled':''} ${extra}>${text}</button>`;
const nav=(text,target,css='secondary')=>`<button class="${css}" data-nav="${target}">${text}</button>`;
const trainingCost=(gold,dna)=>`<span>Тренировка</span><span class="training-cost" aria-hidden="true"><span>${glyph('gold')}${gold}</span><span>${glyph('dna')}${dna}</span></span>`;
const coins=(gold,dna,gems=0)=>`<span class="loot"><span>${glyph('gold')}${gold}</span><span>${glyph('dna')}${dna}</span>${gems?`<span>${glyph('gem')}${gems}</span>`:''}</span>`;
document.querySelector('.mast').insertBefore(document.querySelector('.dock'),document.querySelector('.wallet'));
document.querySelectorAll('[data-glyph]').forEach(x=>x.innerHTML=glyph(x.dataset.glyph));
function chirp(note=440){
 if(!s.sound||adBusy||document.hidden)return;
 try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume().catch(()=>{});const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.setValueAtTime(note,ctx.currentTime);o.frequency.exponentialRampToValueAtTime(note*1.35,ctx.currentTime+.09);g.gain.setValueAtTime(.043,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.16);o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.17)}catch{}
}
function toast(text){const el=dialog.open?(dialog.querySelector('.dialog-toast')??$('#toast')):$('#toast');el.textContent=text;el.classList.add('on');clearTimeout(toastID);toastID=setTimeout(()=>el.classList.remove('on'),2200)}
const balanceAnim=new Map();
function showBalance(id,n){
 const el=$('#'+id),prev=Number(el.textContent);
 if(prev===n)return;
 el.textContent=n;
 if(!el.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 balanceAnim.get(id)?.cancel();
 balanceAnim.set(id,el.parentElement.animate([
  {transform:'scale(1)',filter:'brightness(1)'},
  {transform:'scale(1.075)',filter:n>prev?'brightness(1.45)':'brightness(1.16)',offset:.33},
  {transform:'scale(1)',filter:'brightness(1)'}
 ],{duration:480,easing:'ease-out'}));
}
function render(focus=false){
 const active=page==='battle'?'map':page;
 showBalance('gold',s.gold+supply(s,'gold'));showBalance('dna',s.dna+supply(s,'dna'));showBalance('gems',s.gems);$('#sound').textContent=s.sound?'♪':'♩';$('#sound').setAttribute('aria-pressed',String(s.sound));
 document.querySelectorAll('.dock button').forEach(x=>{x.classList.toggle('on',x.dataset.nav===active);if(x.dataset.nav===active)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
 stage.dataset.page=active;document.body.dataset.page=active;
 stage.innerHTML=({map,lab,dex:()=>roster(false),team:()=>roster(true),puzzle:puzzleView,battle,shop})[page]();
 renderDialog();preparePixels(stage);if(dialog.open)preparePixels(dialog);
 if(focus&&!dialog.open)stage.focus({preventScroll:true});
}
function screen(icon,title,sub){return `<header class="section"><h1>${glyph(icon)}${title}</h1><p>${sub}</p></header>`}
const badge=id=>rareName[rarity[id]]??'';
function rarityCard(id,action,selected=false,text=null,locked=false){
 return cmd(`${pet(id)}<strong>${M[id][0]}</strong><small>${text??(rarity[id]==='legend'?'♛ ':'')+badge(id)}</small>${locked?'<span class="card-lock" title="Ещё не открыт">⌑</span>':''}`,action,`monster-card rarity-${rarity[id]} ${selected?'picked':''} ${locked?'sealed':''}`,false,`aria-pressed="${selected}" aria-label="${M[id][0]}, ${badge(id)}${locked?', ещё не открыт':''}"`)
}
function chamber(id,position,caption){
 const result=position==='result', slot=position==='left'?0:1;
 const body=`<span class="glass ${position}"><i></i><i></i><i></i>${id?pet(id):`<span class="mystery ${result?'':'parent-plus'}"><b>${result?'?':'+'}</b></span>`}</span><span class="pedestal"><i></i></span><strong>${id?M[id][0]:caption}</strong>`;
 const ordinal=slot===0?'первого':'второго';
 return result?`<div class="chamber">${body}</div>`:cmd(body,'open-parent:'+slot,'chamber parent-trigger '+(id?'filled-parent':'empty-parent'),pending,`aria-label="${id?'Заменить '+ordinal+' родителя: '+M[id][0]:'Выбрать '+ordinal+' родителя'}" aria-haspopup="dialog"`);
}
function parentPicker(){
 const allowed=parentOptions(ids,s.owned,slots,parentSlot);
 const filtered=sortMonsters(allowed.filter(id=>matches(parentQuery,M[id][0])),s.owned,parentSort);
 const current=slots[parentSlot], ordinal=parentSlot===0?'первого':'второго';
 const count=filtered.length, size=18;
 parentPage=Math.min(parentPage,Math.max(0,Math.ceil(count/size)-1));
 return `<section class="pane parent-picker">
  <div class="pane-heading"><div><h2 id="dialog-title">Выбери ${ordinal} родителя</h2><p>Только твои монстры</p></div>${closeButton()}</div>
  ${search('parents',parentQuery,'Поиск своих монстров')}
  <div class="parent-tools"><label class="dex-status">Сортировка <select data-parent-sort aria-label="Сортировка родителей">${sortOptions(parentSort)}</select></label>
  ${current?cmd('Освободить капсулу','clear-parent','secondary'):''}</div>
  <div class="parent-grid card-grid">${filtered.slice(parentPage*size,(parentPage+1)*size).map(id=>rarityCard(id,'choose-parent:'+id,current===id,statCaption(id,parentSort)??'Ур. '+(s.owned[id]+1))).join('')||'<p class="parent-empty">Монстр не найден.</p>'}</div>
  ${paginate('parents',parentPage,count,size)}
 </section>`;
}
function journal(){
 const known=recipes.filter(r=>Object.hasOwn(s.owned,r.out)).length;
 const rows=recipes.map(r=>({r,state:Object.hasOwn(s.owned,r.out)?'known':[r.a,r.b].every(id=>Object.hasOwn(s.owned,id))?'ready':'missing'})).filter(({r,state})=>
  (journalFilter==='all'||state===journalFilter)&&(!journalParent||[r.a,r.b].includes(journalParent))&&
  (!journalRarity||rarity[r.out]===journalRarity)&&matches(journalQuery,M[r.a][0],M[r.b][0],state==='known'?M[r.out][0]:''))
  .sort((a,b)=>statusOrder[a.state]-statusOrder[b.state]);
 journalPage=Math.min(journalPage,Math.max(0,Math.ceil(rows.length/12)-1));
 const labels={known:'В коллекции',missing:'Нужны родители',ready:'Готово к скрещиванию'};
 return `<section class="pane recipe-journal" id="recipe-journal" tabindex="-1">
 <div class="pane-heading"><h2>${glyph('dna')} Журнал скрещиваний</h2><span class="pill">${known}/${recipes.length}</span></div>
 <p>Скрещивания стоят ДНК. Результат узнаешь после опыта, а оба родителя останутся у тебя.</p>
 ${search('journal',journalQuery,'Поиск по монстру или гибриду')}
 <div class="journal-filters">${[['all','Все'],['ready','Доступны'],['known','Открыты']].map(([id,label])=>cmd(label,'journal-filter:'+id,'filter '+(id===journalFilter?'on':''),false,`aria-pressed="${id===journalFilter}"`)).join('')}</div>
 <div class="journal-selects"><label>Родитель <select data-journal="parent" aria-label="Фильтр по родителю">${option('','Любой',journalParent)}${parentIDs.map(id=>option(id,M[id][0],journalParent)).join('')}</select></label>
 <label>Редкость <select data-journal="rarity" aria-label="Фильтр рецептов по редкости">${option('','Любая',journalRarity)}${Object.entries(rareName).slice(1).map(([id,label])=>option(id,label,journalRarity)).join('')}</select></label></div>
 <div class="recipe-list">${rows.slice(journalPage*12,(journalPage+1)*12).map(({r,state})=>{
   const names=M[r.a][0]+' + '+M[r.b][0];
   const missing=[r.a,r.b].filter(id=>!Object.hasOwn(s.owned,id));
   const hint=state==='missing'?missing.map(id=>M[id][0]+': бой '+speciesStage.get(id)).join(' · '):'';
   return `<article class="recipe-row ${state}"><div class="recipe-portrait">${state==='known'?pet(r.out):'<span class="hidden-discovery">?</span>'}</div>
   <div><h3>${state==='known'?M[r.out][0]:'Неоткрытый гибрид'}</h3><div class="recipe-parents">${names}</div>${hint?`<small>${hint}</small>`:''}</div>
   <div class="recipe-control"><small>${labels[state]} · ${state==='known'?badge(r.out):fusionCost(s.lab,r.cost)+' ДНК'}</small>
   ${state==='known'?cmd('Карточка','show-hybrid:'+r.out,'secondary'):''}</div></article>`;
 }).join('')||'<p class="journal-empty">Нет рецептов по этим фильтрам.</p>'}</div>
 ${paginate('journal',journalPage,rows.length,12)}</section>`;
}
const resetMix=()=>{mutate=null};
function lab(){
 const e=experiment(s,...slots), tier=labInfo(s.lab);
 const ready=tier.price!==null&&s.gold+supply(s,'gold')>=tier.price&&!pending;
 const status=pending?'Смешиваем гены…':mutate?'Открыта мутация!':e.state==='known'?'Все результаты этой пары уже открыты':e.state==='dna'?(supply(s,'dna')?'Для скрещивания нужна игровая ДНК':'Не хватает ДНК'):e.state==='ready'?'Новая мутация без повторов':'Выбери двух разных родителей';
 return `<div class="laboratory"><section class="neon-lab lab-tier-${tier.tier} ${capsulePulse?'lab-upgraded':''} ${pending?'mixing':''} ${mutate?'revealed':''}">
 <div class="brand"><div class="brand-word">МутаЛаб</div><img src="assets/logo.webp" alt="МутаЛаб" onload="this.previousElementSibling.hidden=true" onerror="this.hidden=true"><span>лаборатория монстриков</span></div>
 <h1 class="system-banner">${glyph('lab')} Экспериментальная капсула</h1>
 <div class="capsule-console"><div><strong>Капсула · ур. ${tier.level}/${labMax}</strong><small>Тренировка до ур. ${tier.cap+1}${tier.discount?' · −'+tier.discount+'% ДНК':''}</small></div>
 ${cmd(glyph('lab')+(tier.price===null?' Капсула':' Улучшить'),'open-lab',ready?'gel gold-btn upgrade-ready':'secondary',pending,'aria-haspopup="dialog"')}</div>
 <div class="capsules">${mutate?'<div class="reveal-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>':''}${chamber(slots[0],'left','Родитель 1')}${chamber(mutate,'result','Новый гибрид')}${chamber(slots[1],'right','Родитель 2')}</div>
 <p class="lab-status" role="status">${mutate?glyph('star'):glyph('dna')}${status}</p>
 ${!mutate&&!pending&&e.count>1?`<p class="experiment-hint">У пары ещё ${e.count} неизвестных результата. Капсула выберет один.</p>`:''}
 </section><div class="bench">
 <div class="lab-actions">${mutate?cmd('Карточка гибрида','show-hybrid:'+mutate,'gel purple'):cmd(glyph('dna')+(e.cost?' Скрестить · '+e.cost+' ДНК':' Скрестить'),'fuse','gel gold-btn',pending||e.state!=='ready')}
 ${mutate?cmd('Новый эксперимент','labreset','secondary'):e.state==='dna'?nav('Пополнить ДНК','shop'):cmd('Рецепты','jump-journal','secondary')}</div>
 </div></div>
 <div class="workshop lab-workshop">${journal()}</div>`;
}
function labUpgrade(){
 const now=labInfo(s.lab), next=now.price===null?null:labInfo(s.lab+1);
 return `<section class="pane capsule-upgrade"><div class="pane-heading"><h2 id="dialog-title">${glyph('lab')} Улучшение капсулы</h2>${closeButton()}</div>
 <div class="reactor-preview lab-tier-${now.tier}" aria-hidden="true">${glyph('dna')}<i></i><i></i><i></i></div>
 <p class="capsule-caption">Уровень ${now.level} из ${labMax}</p>
 <div class="capsule-progress" aria-hidden="true">${Array.from({length:labMax},(_,i)=>`<i class="${i<now.level?'charged':''}"></i>`).join('')}</div>
 <dl class="upgrade-specs"><div><dt>Предел тренировки</dt><dd>Ур. ${now.cap+1}${next?' → '+(next.cap+1):''}</dd></div>
 <div><dt>Скидка ДНК на скрещивания</dt><dd>${now.discount}%${next?' → '+next.discount+'%':''}</dd></div></dl>
 <p>Предел тренировки позволяет увеличить боевые атрибуты. Улучшенная капсула тратит меньше ДНК на скрещивание, но не меняет шанс выпадения.</p>
 ${next?`<div class="upgrade-action">${cmd(glyph('gold')+' Улучшить · '+now.price+' монет','upgrade',s.gold+supply(s,'gold')>=now.price?'gel gold-btn upgrade-ready':'secondary',s.gold+supply(s,'gold')<now.price)}
 ${s.gold+supply(s,'gold')<now.price?`<small>Не хватает ${now.price-s.gold-supply(s,'gold')} монет.</small>`:''}</div>`:'<div class="pill">Максимальный уровень</div>'}</section>`;
}

function expeditionPreparation(p){
 if(!p)return '';
 if(p.opened)return `<p class="route-discovery">${p.name} установлен · первый боец получает +${p.guard} ОЗ</p>`;
 const prior=levels[p.id-2];
 const missing=[p.missingGold?p.missingGold+' монет':'',p.missingDna?p.missingDna+' ДНК':''].filter(Boolean).join(' и ');
 return `<section class="prep-panel">
   <div class="pane-heading"><h3>${p.name}</h3>${coins(p.gold,p.dna)}</div>
   <p>Собирается один раз. Открывает маршрут и даёт первому бойцу +${p.guard} ОЗ.</p>
   ${p.eligible?`<p role="status">${missing?'Не хватает: '+missing+'.':'Материалы собраны.'}</p>
   <div class="prep-actions">${cmd('Собрать модуль','prepare-route:'+p.id,p.ready?'gel gold-btn':'secondary',!p.ready)}
   ${missing?`<div class="prep-replay">${cmd('Повторить бой '+prior.id,'replay-route:'+prior.id,'gel lime')}<small>За победу: +${Math.ceil(prior.gold*.43)} монет · +${Math.ceil(prior.dna*.43)} ДНК</small></div>
   `:''}</div>`:'<small>Сначала пройди предыдущие экспедиции.</small>'}
 </section>`;
}
function map(){
 const l=levels[selected-1],complete=s.next>levels.length,team=teamRoster(s),en=enemyRoster(l),prep=expeditionPrep(s,l.id);
 return `<div class="lead ${worldColors[l.chapter]}">
 <div class="scene-copy"><span class="eyebrow"><i></i> ЭКСПЕДИЦИИ · ГЛАВА ${l.chapter+1}/4</span><h1>${l.world}</h1><p>${complete?'Кампания пройдена. Возвращайся в любую экспедицию.':'Монстры сражаются сами'}</p><div class="meter"><div style="width:${(s.next-1)/12*100}%"></div></div><small>${s.next-1} из 12 экспедиций пройдено</small></div>
 <div class="scene-pet map-team">${team.map(id=>pet(id)).join('')}</div></div>
 <div class="map-grid"><section class="pane route" aria-label="Маршрут кампании">
  <div class="pane-heading"><h2>${glyph('map')} Маршрут</h2><span class="pill">Глава ${l.chapter+1}</span></div>
  ${[0,1,2,3].map(c=>`<div class="chapter ${worldColors[c]}"><span>${worldIcons[c]} ${levels[c*3].world}</span><div class="track">${levels.slice(c*3,c*3+3).map(x=>cmd(`<small>${x.id<s.next?'✓':x.id>s.next?'·':x.boss?'♛':'✦'}</small><strong>${String(x.id).padStart(2,'0')}</strong>`,'pick:'+x.id,`node ${selected===x.id?'sel':''} ${x.id<s.next?'done':x.id>s.next?'locked':'next'}`,false,`aria-label="Экспедиция ${x.id}: ${x.name}${x.id>s.next?', закрыта':''}" aria-pressed="${selected===x.id}"`)).join('')}</div></div>`).join('')}
 </section><section class="pane rival"><div class="pane-heading"><h2>${l.name}</h2>${l.boss?'<span class="pill gold">БОСС</span>':''}</div>
 <div class="map-match"><div><small>ТВОЯ КОМАНДА</small><div>${team.map(id=>pet(id)).join('')}</div></div><b>VS</b><div><small>СОПЕРНИКИ</small><div>${en.map(id=>pet(id,null)).join('')}</div></div></div>
 <div class="split"><span>Первая награда</span>${coins(l.gold+l.labGrant,l.dna,l.boss?3:0)}</div>
 ${l.id>=s.next&&catalogueUnlocks[l.id]?.length?`<p class="route-discovery">Образцы для исследования: ${new Intl.ListFormat('ru').format(catalogueUnlocks[l.id].map(id=>M[id][0]))}</p>`:''}
 ${expeditionPreparation(prep)}
 <div class="rival-actions">${!prep||prep.opened?cmd(glyph('map')+(l.id>s.next?' Сначала предыдущий бой':l.id<s.next?' Повторить':' Отправиться'),'fight','gel lime',l.id>s.next):''}${nav('Команда','team')}</div>
 </section></div>`;
}
function battle(){
 if(!b)return map();
 const {last,result}=b;
 const fighter=(f)=>`<article class="fighter ${f.hp<=0?'fainted':''} ${last?.actor===f.key?'actor':''} ${last?.target===f.key?'target':''}" data-key="${f.key}">
 <strong>${M[f.id][0]}</strong><div class="health" aria-label="Здоровье: ${f.hp} из ${f.maxHp}"><div style="width:${100*f.hp/f.maxHp}%"></div></div><span class="hp">${f.hp} ОЗ ${f.shield?'· ⬡':''}</span>
 <div class="avatar">${pet(f.id,f.side==='party'?shownStyle(f.id):null)}${last?.target===f.key&&last.amount?`<span class="damage ${last.kind}">−${last.amount}</span>`:''}</div>
 <div class="energy-dots" aria-label="Энергия: ${f.energy}">${[1,2,3].map(i=>`<i class="${f.energy>=i?'lit':''}"></i>`).join('')}</div></article>`;
 const prize=reward??{gold:0,dna:0,gems:0,unlock:[]};
 if(result)return `<div class="fight-title">${nav('‹ Мир','map')}<div><span class="eyebrow">ЭКСПЕДИЦИЯ ${b.level.id}</span><h1>${b.level.name}</h1></div></div>
 <section class="prize ${worldColors[b.level.chapter]} ${result==='loss'?'lost':''}"><h2>${result==='win'?'Экспедиция завершена!':'Команда отступила'}</h2>
 <div class="prize-cast">${b.party.map(f=>pet(f.id)).join('')}${result==='win'?glyph('chest','big-chest'):''}</div>
 <div class="prize-body"><strong>${result==='win'?'Награда за экспедицию':'Подготовься к новой попытке'}</strong>${result==='win'?coins(prize.gold,prize.dna,prize.gems):'<p>Смени состав или потренируй монстров. Прогресс не потерян.</p>'}
 ${prize.unlock.length?`<p>Доступны образцы: ${new Intl.ListFormat('ru').format(prize.unlock.map(id=>M[id][0]))}.</p>`:''}
 <div class="actions-row">${cmd(result==='win'?'Забрать и продолжить':'Повторить экспедицию',result==='win'?'back':'fight','gel lime')}${prize.unlock.length?cmd('Исследовать образцы','shop-tab:samples','secondary'):nav('К монстрам','team')}</div></div></section>`;
 return `<div class="fight-title">${nav('‹ Мир','map')}<div><span class="eyebrow">ЭКСПЕДИЦИЯ ${b.level.id} · РАУНД ${Math.max(1,b.round)}</span><h1>${b.level.name}</h1></div><span class="auto-tag"><i></i> Автобой</span></div>
 <section class="autofield ${worldColors[b.level.chapter]}" aria-label="Поле автоматического боя"><div class="squad party"><span>ТВОЯ КОМАНДА</span><div>${b.party.map(fighter).join('')}</div></div><b class="vs">VS</b><div class="squad foes"><span>СОПЕРНИКИ</span><div>${b.foes.map(fighter).join('')}</div></div></section>
 <section class="pane spectator"><div><b>Монстры действуют сами</b><p class="battle-log" role="status">${b.note}</p></div>${cmd(pace===1?'1×':'2×','pace','secondary speed',false,'aria-label="Скорость показа боя"')}</section>`;
}
function preparePixels(root){
 root.querySelectorAll('.skin-pixel img').forEach(img=>{
  const draw=()=>{
   if(!img.naturalWidth||!img.isConnected||img.nextElementSibling?.classList.contains('pixel-layer'))return;
   const canvas=document.createElement('canvas');canvas.height=27;canvas.width=Math.max(14,Math.round(canvas.height*img.naturalWidth/img.naturalHeight));canvas.className='pixel-layer';canvas.setAttribute('aria-hidden','true');
   const scale=Math.min(canvas.width/img.naturalWidth,canvas.height/img.naturalHeight),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
   canvas.getContext('2d').drawImage(img,(canvas.width-w)/2,(canvas.height-h)/2,w,h);img.after(canvas);img.classList.add('pixel-source');
  };
  if(img.complete)draw();else img.addEventListener('load',draw,{once:true});
 });
}
function unlockText(id){
 const level=speciesStage.get(id);
 if(level)return s.next>level?'Образец готов к исследованию за ДНК.':'Образец появится после экспедиции '+level+'.';
 return byResult.has(id)?'Открой в экспериментах лаборатории.':'Доступен в лаборатории.';
}
function roster(teamMode){
 const team=teamRoster(s);
 const filters=Object.entries(rareName).map(([id,label])=>cmd(`${id==='legend'?'♛ ':id==='all'?'':'<i></i>'}${label}`,'filter:'+id,'filter rarity-'+id+' '+(filter===id?'on':''),false,`aria-pressed="${filter===id}"`)).join('');
 const show=sortMonsters(ids.filter(id=>{const mine=Object.hasOwn(s.owned,id);return (!teamMode||mine)&&
  (teamMode||dexStatus==='all'||(dexStatus==='owned')===mine)&&(filter==='all'||rarity[id]===filter)&&matches(dexQuery,M[id][0])}),s.owned,dexSort);
 dexPage=Math.min(dexPage,Math.max(0,Math.ceil(show.length/24)-1));
 const description='Поставь выносливого монстра первым. Команда из трёх бойцов отправится в экспедицию.';
 return `${teamMode?screen('team','Команда',description):''}
 ${teamMode?`<section class="team-strip"><span>В ЭКСПЕДИЦИИ</span>${team.map((id,i)=>rarityCard(id,'inspect:'+id,overlay==='monster'&&inspected===id,(i+1)+' · Ур. '+(s.owned[id]+1))).join('')}${Array.from({length:3-team.length},()=>'<div class="open-slot">+<small>Свободно</small></div>').join('')}</section>`:''}
 <div class="collection-layout ${teamMode?'team-mode':'reference-dex'}">
 <section class="dex-panel pane"><div class="collection-crest"><h1>${glyph('team')}${teamMode?'Твои монстры':'Коллекция'}</h1><span class="pill">${Object.keys(s.owned).length}/${ids.length}</span></div>
 ${search('dex',dexQuery,'Поиск по имени монстра')}
 <div class="filters">${filters}</div>
 <div class="dex-controls"><label class="dex-status">Сортировка <select aria-label="Сортировка монстров" data-dex-sort>${sortOptions(dexSort)}</select></label>
 ${teamMode?'':`<label class="dex-status">Статус <select aria-label="Статус в коллекции" data-dex-status>${[['all','Все'],['owned','Открыты'],['missing','Не открыты']].map(([key,label])=>option(key,label,dexStatus)).join('')}</select></label>`}</div>
 <div class="card-grid">${show.length?show.slice(dexPage*24,(dexPage+1)*24).map(id=>rarityCard(id,'inspect:'+id,overlay==='monster'&&inspected===id,statCaption(id,dexSort),!Object.hasOwn(s.owned,id))).join(''):'<p>По этим фильтрам монстров нет.</p>'}</div>${paginate('dex',dexPage,show.length,24)}</section></div>`;
}
const labelFor=(key,name,locked,level)=>parts[key][0]+': '+name+(locked?', с уровня '+level:'');
function monsterDossier(){
 const mine=Object.hasOwn(s.owned,inspected),r=s.owned[inspected]??0,g=genes(inspected,r,mine?s.owned:null),gold=38+r*13,dna=6+r*3,team=teamRoster(s);
 const statIcons=['strength','wing','brain','clover','heart'],statColors=['#ffd037','#42cfff','#c978fc','#72e150','#ff89ae'];
 const trainReady=canTrain(s,inspected);
 const hybridRecipe=byResult.get(inspected);
 const look=s.appearance[inspected]??{};
 const favor=s.favorites.includes(inspected);
 const appearance=Object.entries(parts).filter(([k])=>k==='tint').map(([k,[label,icon,options]])=>{
  const current=look[k]??0;
  const buttons=['Оригинал',...options].map((name,i)=>{
    const level=lookLevels[k][i], locked=!mine||r+1<level;
    const label=name+(locked?' · ур. '+level:'');
    const iconArt=k==='tint'?`<span style="background:${i?tint[i]:'#e4e6f5'}"></span>`:dexGlyph(i===2&&k==='eyes'?'star':icon);
    return cmd(iconArt+(locked?`<small class="option-gate">${level}</small>`:''),`look:${k}:${i}`,`look-option ${current===i?'on':''} ${k==='tint'?'swatch':''} look-${i}`,locked,`title="${label}" aria-label="${labelFor(k,name,locked,level)}" aria-pressed="${current===i}"`);
  }).join('');
  return `<div class="dress-row"><b>${dexGlyph(icon)} ${label}</b><div>${buttons}</div></div>`;
 }).join('');
 const favourite=cmd(glyph('star'),'favorite','favorite '+(favor?'on':''),!mine,`title="${favor?'Убрать из избранного':'В избранное'}" aria-label="Избранное" aria-pressed="${favor}"`);
 return `<section class="pane dossier" id="specimen-sheet"><div class="pane-heading"><div><h2 id="dialog-title">${dexGlyph('shine')}${M[inspected][0]}</h2><span class="pill rarity-${rarity[inspected]}">${badge(inspected)}${mine?' · Ур. '+(r+1):''}</span></div><div class="dossier-tools">${favourite}${closeButton()}</div></div>
 <p class="species-role">${kind(inspected)} <span class="pill">${role(inspected)}</span></p>
 <div class="specimen"><div class="dossier-art">${pet(inspected,peek??shownStyle(inspected))}</div><div class="genes">${stats.map((x,i)=>`<div style="--stat:${statColors[i]}"><span>${dexGlyph(statIcons[i])}<b>${x}</b></span><div class="statbar"><b style="width:${Math.min(100,g[i]/42*100)}%"></b></div><strong>${g[i]}</strong></div>`).join('')}</div></div>
 <details class="stat-help"><summary>Как атрибуты работают в бою</summary><dl>${statNotes.map((note,i)=>`<div><dt>${stats[i]}</dt><dd>${note}</dd></div>`).join('')}</dl></details>
 <h3>Окрас</h3>
 <p class="dress-note">Бесплатные цвета открываются с уровнем монстра.</p>
 <div class="appearance-panel">${appearance}</div>
 <footer class="dex-foot"><p>${mine?M[inspected][3]:unlockText(inspected)}</p>${!mine&&!hybridRecipe&&speciesStage.has(inspected)&&s.next>speciesStage.get(inspected)?cmd('Исследовать · '+researchCost(inspected)+' ДНК','research:'+inspected,'gel gold-btn',s.dna<researchCost(inspected)):''}${mine?`<div class="actions-row">${cmd(team.includes(inspected)?'Убрать из команды':'В команду','choose','gel lime',team.includes(inspected)&&team.length===1)}${team.includes(inspected)&&team[0]!==inspected?cmd('Поставить первым','lead','secondary'):''}${cmd(r>=labInfo(s.lab).cap?'Предел тренировки':trainingCost(gold,dna),'train',(trainReady?'gel lime upgrade-ready':'secondary')+' train-action',!trainReady,r>=labInfo(s.lab).cap?'':`aria-label="Тренировка: ${gold} монет и ${dna} ДНК"`)}</div>`:''}</footer></section>`;
}
const closeButton=()=>cmd('×','close-overlay','dialog-close',false,'aria-label="Закрыть окно"');
function renderDialog(){
 if(!overlay)return;
 const opened=dialog.open;
 const pos=opened?dialog.scrollTop:0;
 const kept=opened?dialog.querySelector('.stat-help[open]'):null;
 const focused=opened&&dialog.contains(document.activeElement)?document.activeElement?.dataset.cmd:null;
 dialog.dataset.kind=overlay;
 dialog.innerHTML=(overlay==='lab'?labUpgrade():overlay==='parent'?parentPicker():monsterDossier())+'<div class="dialog-toast" role="status" aria-live="polite"></div>';
 if(!opened){
   dialog.showModal();
   document.documentElement.classList.add('overlay-open');
 }
 if(kept){const help=dialog.querySelector('.stat-help');if(help)help.open=true}
 dialog.scrollTop=pos;
 const active=focused?dialog.querySelector('[data-cmd="'+CSS.escape(focused)+'"]:not(:disabled)'):null;
 if(!opened||focused)(active??dialog.querySelector('.dialog-close'))?.focus({preventScroll:true});
}
function openOverlay(kind,trigger){
 returnFocus=trigger?.dataset.cmd??'';
 overlay=kind;render();
}
function dismissOverlay(){
 if(!overlay)return;
 const selector=returnFocus;
 overlay=null;returnFocus='';
 dialog.close();
 document.documentElement.classList.remove('overlay-open');
 dialog.innerHTML='';
 render();
 (selector?stage.querySelector('[data-cmd="'+CSS.escape(selector)+'"]:not(:disabled)')??stage:stage)?.focus({preventScroll:true});
}
dialog.addEventListener('cancel',e=>{e.preventDefault();dismissOverlay()});
dialog.addEventListener('click',e=>{if(e.target===dialog)dismissOverlay()});
function shop(){
 const access=adAllowance(s), now=Date.now(), wait=Math.max(access.wait,adBlockedUntil-now);
 clearTimeout(adTimer);
 if(supportsRewarded(sdk)&&wait>0&&access.remaining&&!adBusy)adTimer=setTimeout(()=>{if(page==='shop')render()},Math.min(wait+50,15000));
 const canAd=supportsRewarded(sdk)&&access.remaining>0&&!adBusy&&wait===0&&s.dna+adDNA<=999999;
 const samples=[...speciesStage].filter(([id])=>!Object.hasOwn(s.owned,id));
 const available=samples.filter(([,n])=>s.next>n);
 const tabs=`<div class="shop-tabs" role="group" aria-label="Разделы магазина">${[['dna','Запасы ДНК'],['samples','Образцы · '+available.length]].map(([k,name])=>cmd(name,'shop-tab:'+k,'filter '+(shopTab===k?'on':''),false,`aria-pressed="${shopTab===k}"`)).join('')}</div>`;
 const cards=Object.entries(dnaPacks).map(([id,p],i)=>`<article class="shop-pack pack-${i}">
  <div class="pack-vessel" aria-hidden="true">${glyph('dna')}</div>
  <div><h3>${p.name}</h3><strong>+${p.dna} ДНК</strong><small>${p.stage>=s.next?'После экспедиции '+p.stage:'За игровые монеты'}</small></div>
  ${cmd(glyph('gold')+' '+p.gold+' монет','buy-dna:'+id,'gel gold-btn',s.gold<p.gold||s.next<=p.stage||s.dna+p.dna>999999,`aria-label="Купить ${p.dna} ДНК за ${p.gold} монет"`)}</article>`).join('');
 const adNote=!supportsRewarded(sdk)?'Видео доступно только внутри Пикабу Игр, когда площадка может его показать.':!access.remaining?'Лимит за 24 часа исчерпан. ДНК можно заработать в бою.':wait>0?'Следующий просмотр будет доступен чуть позже.':`Осталось просмотров за 24 часа: ${access.remaining}.`;
 return `<div class="shop-head">${screen('chest','Магазин лаборатории','Обменивай игровые монеты на ДНК.')}</div>${tabs}
 ${shopTab==='dna'?`<section class="shop-packs" aria-label="Комплекты ДНК">${cards}</section>
  <section class="pane shop-video"><div class="video-art" aria-hidden="true">▶</div><div><h2>+${adDNA} ДНК за видео</h2><p>${adNote}</p></div>
  ${cmd(adBusy?'Открываем видео…':'Смотреть рекламу','reward-ad','gel lime',!canAd)}</section>
  <section class="pane crystal-exchange"><div><h2>Обмен кристаллов</h2><p>Кристаллы дают за первую победу над боссом. За один можно получить 12 игровой ДНК.</p></div>${cmd(glyph('gem')+' 1 за 12 ДНК','crystal-dna','secondary',s.gems<1||s.dna>999987)}</section>
  <div class="shop-links">${nav('Заработать в экспедиции','map')}${nav('Сыграть в пазл','puzzle')}</div>`:
 `<section class="pane research-cards"><div class="pane-heading"><h2>Исследование образцов</h2><span class="pill">${available.length} доступно</span></div>
 <p>Победы открывают образцы. Потрать ДНК, чтобы добавить монстра в коллекцию.</p>
 ${samples.length?`<div class="sample-list">${samples.map(([id,n])=>`<article class="sample-row">
 <div class="recipe-portrait">${pet(id)}</div><div><h3>${M[id][0]}</h3><small>${s.next>n?badge(id):'После экспедиции '+n}</small></div>
 ${cmd('Исследовать · '+researchCost(id)+' ДНК','research:'+id,'secondary',s.next<=n||s.dna<researchCost(id),`aria-label="Исследовать ${M[id][0]} за ${researchCost(id)} ДНК"`)}</article>`).join('')}</div>`:'<p>Все базовые монстры уже в коллекции.</p>'}
 </section>`}`;
}
async function watchAd(){
 const allow=adAllowance(s);
 if(adBusy||!supportsRewarded(sdk)||!allow.remaining||allow.wait||Date.now()<adBlockedUntil||s.dna+adDNA>999999)return;
 adBusy=true;clearTimeout(timer);
 const wasRunning=ctx?.state==='running';
 if(wasRunning)ctx.suspend().catch(()=>{});
 render();
 try{
  const result=await playRewarded(sdk);
  if(result==='rewarded'&&grantAdDNA(s)){save();toast('Начислено '+adDNA+' ДНК')}
  else if(result==='closed')toast('Видео закрыто без награды');
  else{adBlockedUntil=Date.now()+30000;toast('Сейчас видео недоступно')}
 }finally{
  adBusy=false;if(wasRunning&&s.sound&&!document.hidden)ctx.resume().catch(()=>{});
  render();runBattle();
 }
}
const marks=['◆','✿','ϟ','☾','✣','♜'], colors=['#75dfef','#fa8ec7','#ffd27e','#bba4ff','#a6f07d','#ffae93'];
function puzzleView(){
 puzzle??={deck:puzzleDeck(),open:[],done:new Set(),moves:0,lock:false,paid:false};
 const p=puzzle,won=p.done.size===12;
 return screen('puzzle','Генетический пазл','Найди шесть пар. Это дополнительный способ добыть ДНК, не условие для боёв.')+
 `<section class="pane puzzle"><div class="pane-heading"><div><h2>${won?'Образцы собраны!':'Сопоставь образцы'}</h2><p>${won?'Награда уже зачислена.':'Нажми на две ячейки с одинаковым символом.'}</p></div><span class="pill">${p.done.size/2}/6 пар</span></div>
 <div class="memory">${p.deck.map((v,i)=>{const shown=p.open.includes(i)||p.done.has(i);return `<button data-cmd="tile:${i}" aria-label="Ячейка ${i+1}${shown?', '+marks[v]:''}" class="${shown?'open':''} ${p.done.has(i)?'matched':''}" style="--chip:${colors[v]}" ${p.done.has(i)?'disabled':''}>${shown?marks[v]:'✳'}</button>`}).join('')}</div>
 <div class="split"><span>Попыток: ${p.moves}</span>${coins(24,12)}</div>${won?cmd('Новая партия','puzzle-new','gel gold-btn'):''}</section>`;
}
function tile(i){
 const p=puzzle;if(!p||p.paid||p.lock||p.open.includes(i)||p.done.has(i))return;
 p.open.push(i);if(p.open.length===2){p.moves++;const [a,b]=p.open;
 if(p.deck[a]===p.deck[b]){p.done.add(a);p.done.add(b);p.open=[];chirp(610);if(p.done.size===12&&!p.paid){p.paid=true;s.gold+=24;s.dna+=12;save()}}
 else{p.lock=true;setTimeout(()=>{if(puzzle!==p)return;p.open=[];p.lock=false;if(page==='puzzle')render()},590)}}
 render();
}
function runBattle(delay=620){
 clearTimeout(timer);
 if(page!=='battle'||!b||b.result||document.hidden||adBusy)return;
 timer=setTimeout(()=>{
   if(page!=='battle'||!b||document.hidden||adBusy)return;
   stepExpedition(b);
   if(b.result){reward=settleExpedition(s,b)??{gold:0,dna:0,unlock:[]};if(reward.first&&b.level.boss){reward.gems=3;s.gems+=3}save();chirp(b.result==='win'?680:230)}
   render();runBattle(490);
 },delay/pace);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(timer);if(ctx?.state==='running')ctx.suspend().catch(()=>{});}else{if(s.sound&&!adBusy&&ctx?.state==='suspended')ctx.resume().catch(()=>{});runBattle()}});
function go(next){
 if(page==='battle'&&next!=='battle'){
   clearTimeout(timer);
   if(b?.result==='win')selected=Math.min(s.next,levels.length);
   b=null;reward=null;
 }
 if(next==='team'||next==='dex'){filter='all';dexSort=-1;detail='appearance';peek=null;dexPage=0;dexStatus='all';dexQuery='';if(next==='dex'&&page!=='dex')inspected='cactula';if(next==='team'&&!Object.hasOwn(s.owned,inspected))inspected=s.active}
 page=next;render(true);window.scrollTo(0,0);
}
function pickTeam(id){
 const team=teamRoster(s);
 if(team.includes(id)){if(team.length<=1)return;s.team=team.filter(x=>x!==id)}
 else if(team.length<3)s.team=[...team,id];
 else{s.team=[...team.slice(0,2),id];toast('Последний боец в команде заменён')}
 s.active=s.team[0];save();render();
}

document.addEventListener('click',ev=>{
 const el=ev.target.closest('button:not(:disabled)');if(!el||adBusy)return;
 if(dialog.open&&!dialog.contains(el))return;
 if(el.dataset.nav){chirp(320);if(el.dataset.nav==='shop')shopTab='dna';go(el.dataset.nav);return}
 const [c,v,n]=(el.dataset.cmd||'').split(':');if(c!=='sound')chirp(400);
 switch(c){
 case 'sound':s.sound=!s.sound;save();if(s.sound)chirp();render();break;
 case 'pick':selected=Number(v);render();if(innerWidth<=680)stage.querySelector('.rival').scrollIntoView({block:'nearest'});break;
 case 'prepare-route':if(page==='map'&&selected===Number(v)&&prepareExpedition(s,selected)){save();render();toast('Модуль установлен');chirp(710)}break;
 case 'replay-route':if(page==='map'&&Number(v)<s.next){
  const n=Number(v),x=newExpedition(s,n);if(x){selected=n;b=x;reward=null;go('battle');runBattle(850)}
 }break;
 case 'fight':{const x=newExpedition(s,selected);if(x){b=x;reward=null;go('battle');runBattle(850)}break}
 case 'back':go('map');break;
 case 'pace':pace=pace===1?2:1;render();runBattle(490);break;
 case 'open-parent':if(!pending&&page==='lab'&&(v==='0'||v==='1')){
   parentSlot=Number(v);parentQuery='';parentPage=0;openOverlay('parent',el)
 }break;
 case 'choose-parent':if(!pending&&overlay==='parent'&&Object.hasOwn(s.owned,v)&&v!==slots[1-parentSlot]){
   if(slots[parentSlot]!==v){slots[parentSlot]=v;resetMix()}
   dismissOverlay();
 }break;
 case 'clear-parent':if(!pending&&overlay==='parent'){
   slots[parentSlot]=null;resetMix();dismissOverlay()
 }break;
 case 'journal-filter':if(['all','ready','known'].includes(v)){journalFilter=v;journalPage=0;render();stage.querySelector('[data-cmd="journal-filter:'+v+'"]')?.focus({preventScroll:true})}break;
 case 'jump-journal':{const journal=stage.querySelector('#recipe-journal');journal.focus({preventScroll:true});journal.scrollIntoView({block:'start'});break}
 case 'show-hybrid':case 'inspect':if(Object.hasOwn(M,v)){inspected=v;detail='appearance';peek=null;openOverlay('monster',el)}break;
 case 'labreset':resetMix();slots=[];render();break;
 case 'fuse':if(!pending){
    const id=fuse(s,slots[0],slots[1]);
    if(id){const team=teamRoster(s);if(id==='catdragon')s.team=[id,...team.filter(x=>x!==id)].slice(0,3);s.active=s.team[0]??id;pending=true;save();render();
    setTimeout(()=>{mutate=id;pending=false;if(page==='lab')render();if(!document.hidden)chirp(760)},720)}
 }break;
 case 'shop-tab':if(['dna','samples'].includes(v)){shopTab=v;if(page==='shop'){render();stage.querySelector('[data-cmd="shop-tab:'+v+'"]')?.focus({preventScroll:true})}else go('shop')}break;
 case 'buy-dna':if(buyDNA(s,v)){save();render();toast('Начислено '+dnaPacks[v].dna+' ДНК')}break;
 case 'research':if(research(s,v)){save();render();toast('Открыт монстр: '+M[v][0]);chirp(680)}break;
 case 'reward-ad':void watchAd();break;
 case 'crystal-dna':if(crystalDNA(s)){save();render();toast('Кристалл обменян на 12 ДНК')}break;
 case 'page-list':{
  const i=Math.max(0,Number(n)||0);
  if(v==='journal')journalPage=i;else if(v==='dex')dexPage=i;else if(v==='parents')parentPage=i;
  render();
  const target=stage.querySelector(v==='journal'?'.recipe-list':'.dex-panel .card-grid');
  if(v==='parents'){
   dialog.scrollTop=0;dialog.querySelector('.dialog-close')?.focus({preventScroll:true});
  }else target?.scrollIntoView({block:'nearest'});
  break}
 case 'clear-search':setSearch(v,'');render();break;
 case 'open-lab':openOverlay('lab',el);break;
 case 'close-overlay':dismissOverlay();break;
 case 'filter':filter=v;dexPage=0;render();break;
 case 'detail':detail=v;if(v==='appearance')peek=null;render();break;
 case 'preview':peek=peek===v?null:v;detail='effects';render();break;
 case 'look':if(v!=='tint')break;if(customize(s,inspected,v,Number(n))){peek=null;save();render();toast('Внешность сохранена')}break;
 case 'favorite':if(Object.hasOwn(s.owned,inspected)){s.favorites=s.favorites.includes(inspected)?s.favorites.filter(id=>id!==inspected):[...s.favorites,inspected];save();render()}break;
 case 'choose':pickTeam(inspected);break;
 case 'lead':s.team=[inspected,...teamRoster(s).filter(id=>id!==inspected)];s.active=inspected;save();render();break;
 case 'train':if(train(s,inspected)){save();render();toast('Гены улучшены')}break;
 case 'upgrade':if(overlay==='lab'&&upgrade(s)){
   save();capsulePulse=true;clearTimeout(capsulePulseID);dismissOverlay();toast('Капсула улучшена · ур. '+s.lab);chirp(730);
   capsulePulseID=setTimeout(()=>{capsulePulse=false;stage.querySelector('.lab-upgraded')?.classList.remove('lab-upgraded')},1450)
 }break;
 case 'tile':tile(Number(v));break;
 case 'puzzle-new':puzzle=null;render();break;
 }
});
function setSearch(where,v){
 const q=v.slice(0,48).trim();
 if(where==='journal'){journalQuery=q;journalPage=0}
 else if(where==='dex'){dexQuery=q;dexPage=0}
 else if(where==='parents'){parentQuery=q;parentPage=0}
}
document.addEventListener('submit',ev=>{
 const f=ev.target.closest('form[data-search]');if(!f)return;
 ev.preventDefault();setSearch(f.dataset.search,new FormData(f).get('q')??'');render();
 if(f.dataset.search==='parents')dialog.scrollTop=0;
});
document.addEventListener('change',ev=>{
 const x=ev.target;
 if(x.dataset.journal==='parent'){journalParent=x.value;journalPage=0}
 else if(x.dataset.journal==='rarity'){journalRarity=x.value;journalPage=0}
 else if(x.hasAttribute('data-dex-sort')){dexSort=Number(x.value);dexPage=0}
 else if(x.hasAttribute('data-parent-sort')){parentSort=Number(x.value);parentPage=0}
 else if(x.hasAttribute('data-dex-status')){dexStatus=x.value;dexPage=0}
 else return;
 render();
 const y=x.hasAttribute('data-parent-sort')?dialog.querySelector('[data-parent-sort]'):x.dataset.journal?stage.querySelector('[data-journal="'+x.dataset.journal+'"]'):stage.querySelector(x.hasAttribute('data-dex-sort')?'[data-dex-sort]':'[data-dex-status]');
 y?.focus({preventScroll:true});
});
new ResizeObserver(([entry])=>document.documentElement.style.setProperty('--mast-size',entry.target.getBoundingClientRect().height+'px')).observe($('.mast'));
const loading = $('#stage');
loading.textContent='Загружаем лабораторию…';
await connectPikabu({onReady(platform){sdk=platform}});
cloud=cloudSave(sdk,{notice(text){
 const banner=$('#save-notice');
 banner.hidden=false;
 banner.querySelector('span').textContent=text;
}});
try{s=cloud?clean(cloud.read()):clean(JSON.parse(localStorage.getItem(KEY)))}catch{}
selected=Math.min(s.next,levels.length);
inspected=s.active;
$('#save-notice button').addEventListener('click',()=>location.reload());
render();
