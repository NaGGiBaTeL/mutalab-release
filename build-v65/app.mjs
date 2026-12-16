import {releaseSave} from './release-save.mjs';
import {resourceCap,exactResource,compactResource} from './wallet.mjs';
import {tacticalModules,pendingModuleCount,pendingModuleMilestones,chooseTacticalModule,moduleCount,moduleAvailable,equipTacticalModule} from './tactical-modules.mjs';
import {weeklyTrial,setWeeklyTeam,newWeeklyFight,settleWeeklyFight} from './weekly-trial.mjs?v=63';
import {normalizePresets,savePreset,equipPreset,presetIsActive} from './team-presets.mjs';
import {labProject,runLabProject,labPartnerCounts,availableProjects} from './discovery-lab.mjs?v=65';
import {phaseThreshold} from './mega-phases.mjs?v=65';
import {maxStars,starsOf,starMaterials,starQuote,starBonusPercent,mergeStars,fragmentsQuote,fragmentsAvailable,mergeLegendFragments} from './star-upgrade.mjs?v=65';
import {recipeBook} from './recipe-book.mjs?v=63';
import {speciesOf,speciesRepresentative} from './specimens.mjs';
import {vipPrice,battlePaces,hasVIP,canUsePace,buyVIP,paceEnergyRate} from './vip.mjs';
import {createGameAudio} from './game-audio.mjs';
import {maxBattleEnergy,minBattleEnergy,energyRechargeRatio,meteredBattleEnergyCost,readBattleEnergy,admitBattleEnergy,drainBattleEnergy,nextBattleEnergyWait,nextBattleEnergyUnitWait,formatEnergyTime} from './battle-energy.mjs?v=62';
import {raidModes,raidCost,planRaid,completeRaid} from './raid.mjs?v=64';
import {stepsPerSector} from './endless.mjs';
import {installSpriteVariants,variantCode} from './sprite-variants.mjs';
import {attachedEffectArt,effectArt,spriteEffectArt,tintClass} from './dress.mjs';
import {blankSupport} from './support.mjs';
import {supportPacks,supportLooks,supporterSupplies} from './support-catalog.mjs';
import {isPikabu,connectPikabu,supportsRewarded,playRewarded} from './pikabu.mjs';
import {stats,statNotes,trainingPlan,levelAt,lookLevels,customize,canTrain,syncReserve,supply,crystalDNA,expeditionPrep,prepareExpedition,labInfo,labMax,sortMonsters,levelSort,raritySort,mutationParentCounts,monsterSale,sellMonster,speciesDiscovered,elements,creatureInfo,creatureRarity,byResult,levels,catalogueUnlocks,researchIDs,researchCost,expeditionLoot,research,dnaPacks,dnaPackModes,dnaPackQuote,buyDNA,adDNA,adAllowance,grantAdDNA,fresh,clean,genes,train,upgrade,puzzleDeck} from './core.mjs?v=63';
import {enemyPreview,formationSlots,teamRoster,bestTeam,combatClass,combatClasses,fighterAbility,elementBeats,nextVictoryRoute,expeditionReport,defeatDiagnosis,newExpedition,stepExpedition,settleExpedition} from './expedition.mjs?v=65';
import {art} from './monsters.mjs';
import {hasIndividualArt} from './individual-art.mjs';
import {glyph} from './icons.mjs';
import {catalogueRows,rareName,parts,tint,dexGlyph} from './catalogue.mjs';
const $=q=>document.querySelector(q), stage=$('#stage'), dialog=$('#game-dialog');
let s=fresh(),persistence=null,playable=false;
const save=()=>persistence?.write(s);
let page='lab',selected=s.next, b=null,reward=null,timer,pace=1, inspected=s.active,filter='all',detail='appearance',peek=null,dexSort=-1,overlay=null,returnFocus='',capsulePulse=false,capsulePulseID=null,slots=[],mutate=null,pending=false,trainingMode=1,dexQuery='',dexStatus='all',dexPage=0,parentQuery='',parentPage=0,parentSlot=0,parentNewOnly=false,parentFromBook=false,parentSort=levelSort,puzzle=null,toastID,sdk=null,adBusy=false,adBlockedUntil=0,adTimer,shopTab='dna';
let labMode='discover',labCopyTier=null,lastLabMode=null,dexView='species',bookFilter='all',bookPage=0,starMaterial=null,starPage=0;
const trainingModes=[1,5,10,'max'];
let raidLevel=0,raidMode=1,raidReceipt=null,dnaMode=1;
let weeklyPick=-1;
let lineupSlot=0,lineupPage=0,lineupQuery='',enemyIndex=0;
let funding=blankSupport(), supportClient=null, supportLoading=false, supportAttempted=false;
const worldColors=['forest','candy','deep','reactor'], worldIcons=['✦','❖','◈','ϟ'];
const ids=catalogueRows;
const speciesStage=researchIDs;
const ownedIDs=()=>Object.keys(s.owned);
const monsterName=id=>creatureInfo(speciesOf(id))[0];
const nice=q=>q.toLocaleLowerCase('ru').replaceAll('ё','е').trim();
const matches=(q,...names)=>!q||names.some(n=>nice(n).includes(nice(q)));
const esc=s=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const search=(kind,value,placeholder)=>`<form class="game-search" data-search="${kind}" role="search"><input type="search" name="q" value="${esc(value)}" placeholder="${placeholder}" aria-label="${placeholder}" maxlength="48" autocomplete="off"><button type="submit" class="secondary">Найти</button>${value?cmd('Сбросить','clear-search:'+kind,'secondary',false,'type="button"'):''}</form>`;
const option=(id,label,value)=>`<option value="${id}" ${value===id?'selected':''}>${label}</option>`;
const sortOptions=value=>[
 option('-1','По коллекции',String(value)),
 option(String(levelSort),'По уровню',String(value)),
 option(String(raritySort),'По редкости',String(value)),
 ...stats.map((label,i)=>option(String(i),label,String(value)))
].join('');
const statCaption=(id,sort)=>{
 const mine=Object.hasOwn(s.owned,id);
 if(sort===levelSort)return mine?'Ур. '+(s.owned[id]+1):'Не открыт';
 if(sort<0||sort===raritySort)return null;
 return stats[sort]+': '+genes(id,s.owned[id]??0,mine?s.owned:null,starsOf(s,id),s.lineage)[sort];
};
const paginate=(key,index,length,size)=>length<=size?'':`<div class="game-pages" aria-label="Страницы">${cmd('Назад','page-list:'+key+':'+(index-1),'secondary',index<=0)}
 <span>${index+1} / ${Math.ceil(length/size)}</span>${cmd('Дальше','page-list:'+key+':'+(index+1),'secondary',(index+1)*size>=length)}</div>`;
const eOf=id=>elements[creatureInfo(id)[1]];
const kind=id=>`<span class="element" style="--elt:${eOf(id)[2]}">${eOf(id)[1]} ${eOf(id)[0]}</span>`;
const classMarks={warrior:'⚔',archer:'➶',mage:'✦',guardian:'⬡',healer:'✚',defender:'⛨'};
const className=key=>combatClasses[key].name;
const classOf=id=>combatClass(id);
const classPill=key=>`<span class="pill unit-class class-${key}">${classMarks[key]} ${className(key)}</span>`;
const front=i=>i<2;
const placeName=i=>(front(i)?'Передняя':'Задняя')+' линия · позиция '+(i+1);
const advantageKeys=(key,rules)=>[].concat(rules[key]??[]).filter(Boolean);
const elementalNames=(key,rules)=>advantageKeys(key,rules).map(k=>elements[k]?.[0]).filter(Boolean);
const abilityCard=key=>{
 const ability=combatClasses[key].ability;
 return ability?`<p class="ability-card"><strong>${classMarks[key]} ${ability.name}</strong><span>${ability.description}</span><small>На каждом 4-м личном ходу</small></p>`:'';
};
function counterDetails(id,key=classOf(id)){
 const element=creatureInfo(id)[1], classWeak=Object.keys(combatClasses).filter(k=>advantageKeys(k,{[k]:combatClasses[k].beats}).includes(key));
 const wins=advantageKeys(key,{[key]:combatClasses[key].beats}).map(className);
 const winElements=elementalNames(element,elementBeats);
 const loseElements=Object.keys(elementBeats).filter(k=>advantageKeys(k,elementBeats).includes(element)).map(k=>elements[k]?.[0]).filter(Boolean);
 return `<dl class="counter-stat">
 <div><dt>Класс</dt><dd>${combatClasses[key].description} Силен против: ${wins.join(', ')||'—'}. Слаб против: ${classWeak.map(className).join(', ')||'—'}.</dd></div>
 <div><dt>Стихия</dt><dd>Сильна против: ${winElements.join(', ')||'—'}. Слаба против: ${loseElements.join(', ')||'—'}.</dd></div></dl>`;
}
const usingTestSparks=()=>false;
const sparkBalance=()=>funding.mode==='live'?funding.wallet?.balance??0:0;
const ownsLook=id=>Boolean(funding.wallet?.looks.includes(id));
const canOpenLook=cost=>funding.mode==='live'&&Boolean(funding.wallet)&&funding.wallet.balance>=cost&&!funding.pending;
function effectOwned(monster,style){
 return Object.hasOwn(supportLooks,style)&&Boolean(s.unlockedStyles[monster]?.includes(style)||s.unlockedStyles[speciesOf(monster)]?.includes(style)||ownsLook(style));
}
const shownStyle=id=>effectOwned(id,s.styles[id])?s.styles[id]:null;
let fxFrame=0;
const pet=(id,style=shownStyle(id),look=s.appearance[id])=>{
 const species=speciesOf(id),code=hasIndividualArt(species)?'00000':variantCode({},style);
 return `<div class="pet ${style?'skin-'+style:''}${tintClass(look)}" data-species="${species}" data-specimen="${id}" ${code!=='00000'?'data-variant="'+code+'"':''}>${art(species,asset=>spriteEffectArt(asset,style,fxFrame)+attachedEffectArt(asset,style,fxFrame))}${effectArt(style,fxFrame)}</div>`;
};
const syncedWallet=()=>{
 if(syncReserve(s,funding.mode==='live'?funding.wallet?.reserve:null))save();
};
const cmd=(text,action,css='',disabled=false,extra='')=>`<button class="${css}" data-cmd="${action}" ${disabled?'disabled':''} ${extra}>${text}</button>`;
const cycleCount=(modes,mode)=>modes[(modes.indexOf(mode)+1)%modes.length];
const countToggle=(label,mode,action)=>`<div class="count-picker"><span>${label}</span>
 ${cmd(mode==='max'?'Макс':mode+'×',action,'secondary speed count-toggle',false,`aria-label="${label}: ${mode==='max'?'максимум':mode}. Переключить" title="Переключить количество"`)}</div>`;
const nav=(text,target,css='secondary')=>`<button class="${css}" data-nav="${target}">${text}</button>`;
const trainingCost=(count,gold,dna)=>`<span>Тренировать +${count}</span><span class="training-cost" aria-hidden="true"><span>${glyph('gold')}${exactResource(gold)}</span><span>${glyph('dna')}${exactResource(dna)}</span></span>`;
const coins=(gold,dna,gems=0)=>`<span class="loot"><span>${glyph('gold')}${exactResource(gold)}</span><span>${glyph('dna')}${exactResource(dna)}</span>${gems?`<span>${glyph('gem')}${gems}</span>`:''}</span>`;
const mastBrand=document.querySelector('.mast-brand-art');
mastBrand.onerror=()=>{mastBrand.hidden=true;mastBrand.nextElementSibling.hidden=false};
document.querySelector('.mast').insertBefore(document.querySelector('.dock'),document.querySelector('.wallet'));
document.querySelectorAll('[data-glyph]').forEach(x=>x.innerHTML=glyph(x.dataset.glyph));
const audio=createGameAudio();
let audioPageHidden=false;
function syncGameAudio(){
 audio.setState({scene:page==='battle'?(b?.result?'result':'battle'):'menu',music:s.music,sound:s.sound,paused:adBusy||document.hidden||audioPageHidden});
}
const cue=id=>audio.play(id);
const audioGestures=()=>{syncGameAudio();void audio.unlock()};
document.addEventListener('pointerdown',audioGestures,{passive:true,capture:true});
document.addEventListener('keydown',e=>{if(!e.repeat&&!['Tab','Escape'].includes(e.key))audioGestures()},true);
const commandCues={
 sound:'open', 'close-overlay':'close', 'open-lab':'open',inspect:'open','inspect-enemy':'open','show-hybrid':'open',
 'lineup-slot':'open','open-place':'open','open-parent':'open','raid-open':'open','recovery-lab':'open','recovery-train':'open',
 'route-jump':'nav','shop-tab':'nav','dex-view':'select','book-filter':'select','page-list':'nav',back:'nav',
 'choose-parent':'select','parent-new-only':'select','book-find-partner':'open','clear-parent':'select','lineup-assign':'select','lineup-place':'select','lineup-remove':'select',
 'auto-team':'select',pick:'select',detail:'select','raid-mode':'select','train-mode':'select',preview:'select',pace:null,filter:'select',
 favorite:'select',choose:'select',look:'equip','support-equip':'equip',
 fight:null,'continue-win':null,'replay-win':null,'replay-route':null,train:null,upgrade:null,fuse:null,research:null,'prepare-route':null,'raid-run':null,
 'buy-dna':null,'buy-vip':null,'crystal-dna':null,'audio-sfx':null,'audio-music':null
};
function toast(text){const el=dialog.open?(dialog.querySelector('.dialog-toast')??$('#toast')):$('#toast');el.textContent=text;el.classList.add('on');clearTimeout(toastID);toastID=setTimeout(()=>el.classList.remove('on'),2200)}
const balanceAnim=new Map();
function showBalance(id,n){
 const el=$('#'+id),prev=Number(el.dataset.amount??el.textContent);
 const isResource=id==='gold'||id==='dna';
 if(isResource){
  const label=id==='gold'?'Монеты':'ДНК';
  el.parentElement.setAttribute('aria-label',label+': '+exactResource(n)+'. Открыть ресурсы');
 }
 el.dataset.amount=String(n);
 const label=isResource?compactResource(n):String(n);
 if(prev===n&&el.textContent===label)return;
 el.textContent=label;
 if(!el.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 balanceAnim.get(id)?.cancel();
 balanceAnim.set(id,el.parentElement.animate([
  {transform:'scale(1)',filter:'brightness(1)'},
  {transform:'scale(1.075)',filter:n>prev?'brightness(1.45)':'brightness(1.16)',offset:.33},
  {transform:'scale(1)',filter:'brightness(1)'}
 ],{duration:480,easing:'ease-out'}));
}
function render(focus=false){
 fxFrame=performance.now();syncFxPause();syncGameAudio();
 const active=page==='battle'||page==='weekly'?'map':page;
 showBalance('gold',s.gold+supply(s,'gold'));showBalance('dna',s.dna+supply(s,'dna'));showBalance('gems',s.gems);showBalance('sparks',sparkBalance());$('#sound').dataset.muted=String(!s.music&&!s.sound);
 document.querySelectorAll('.dock button').forEach(x=>{x.classList.toggle('on',x.dataset.nav===active);if(x.dataset.nav===active)x.setAttribute('aria-current','page');else x.removeAttribute('aria-current')});
 stage.dataset.page=active;document.body.dataset.page=active;
 const previousShopTabs=page==='shop'?stage.querySelector('.shop-tabs'):null;
 const tabsOffset=previousShopTabs?.scrollLeft??0;
 const previousShopTab=previousShopTabs?.querySelector('[aria-pressed=true]')?.dataset.cmd;
 stage.innerHTML=({map,lab,dex:()=>roster(false),team:()=>roster(true),puzzle:puzzleView,battle,weekly:weeklyView,shop})[page]();
 if(page==='shop'){
  const tabs=stage.querySelector('.shop-tabs'),current=tabs?.querySelector('[aria-pressed=true]');
  if(tabs&&current){
   tabs.scrollLeft=tabsOffset;
   if(previousShopTab!==current.dataset.cmd){
    const bounds=tabs.getBoundingClientRect(), selected=current.getBoundingClientRect();
    if(selected.left<bounds.left+8)tabs.scrollLeft+=selected.left-bounds.left-8;
    else if(selected.right>bounds.right-8)tabs.scrollLeft+=selected.right-bounds.right+8;
   }
  }
 }
 renderBattleEnergy();renderDialog();prepareVisuals(stage);if(dialog.open)prepareVisuals(dialog);
 if(focus&&!dialog.open)stage.focus({preventScroll:true});
}
function screen(icon,title,sub){return `<header class="section"><h1>${glyph(icon)}${title}</h1><p>${sub}</p></header>`}
const badge=id=>rareName[creatureRarity(id)]??'';
function rarityCard(id,action,selected=false,text=null,locked=false,mutationCount=0,number=true,discovery=null){
 const discoveryLabel=discovery===null?'':discovery===0?'Только повторы':discovery+' '+newMutationLabel(discovery);
 const label=monsterName(id,number),stars=Object.hasOwn(s.owned,id)&&number?starsOf(s,id):0;
 return cmd(`${pet(id)}<strong>${label}</strong><small>${text??(creatureRarity(id)==='legend'?'♛ ':'')+badge(id)}</small>${stars?`<span class="card-stars" aria-label="Звёзды: ${stars}">${stars}★</span>`:''}${discoveryLabel?`<span class="mutation-count ${discovery?'mutation-new':'mutation-repeat'}">${discoveryLabel}</span>`:mutationCount?`<span class="mutation-count">${mutationCount} ${mutationPlural(mutationCount)}</span>`:''}${locked?'<span class="card-lock" title="Ещё не открыт">⌑</span>':''}`,action,`monster-card rarity-${creatureRarity(id)} ${selected?'picked':''} ${locked?'sealed':''}`,false,`aria-pressed="${selected}" aria-label="${label}, ${badge(id)}${discoveryLabel?', '+discoveryLabel:mutationCount?', '+mutationCount+' '+mutationPlural(mutationCount):''}${locked?', ещё не открыт':''}"`)
}
function chamber(id,position,caption){
 const result=position==='result', slot=position==='left'?0:1;
 const body=`<span class="capsule-rim" aria-hidden="true"><i></i></span><span class="glass ${position}"><i></i><i></i><i></i>${id?pet(id):`<span class="mystery ${result?'':'parent-plus'}"><b>${result?'?':'+'}</b></span>`}</span><span class="pedestal" aria-hidden="true"><i></i></span><strong>${id?monsterName(id):caption}</strong>`;
 const ordinal=slot===0?'первого':'второго';
 return result?`<div class="chamber chamber-result">${body}</div>`:cmd(body,'open-parent:'+slot,'chamber parent-trigger '+(id?'filled-parent':'empty-parent'),pending,`aria-label="${id?'Заменить '+ordinal+' родителя: '+monsterName(id):'Выбрать '+ordinal+' родителя'}" aria-haspopup="dialog"`);
}
const mutationForms={one:'мутация',few:'мутации',many:'мутаций',other:'мутаций'};
const plurals=new Intl.PluralRules('ru');
const mutationPlural=n=>mutationForms[plurals.select(n)];
const newMutationLabel=n=>({'one':'новая мутация','few':'новые мутации','many':'новых мутаций','other':'новых мутаций'})[plurals.select(n)];
let parentAvailability={key:null,counts:new Map()};
function currentParentCounts(){
 const other=slots[1-parentSlot]??null;
 const key=(other??'')+'|'+Object.keys(s.owned).join(',');
 if(parentAvailability.key!==key)parentAvailability={key,counts:mutationParentCounts(ownedIDs(),s.owned,other)};
 return parentAvailability.counts;
}
function parentPicker(){
 const counts=currentParentCounts(),allowed=ownedIDs().filter(id=>counts.has(id));
 const other=slots[1-parentSlot], discoveries=other?labPartnerCounts(s,other,allowed):null;
 const filtered=sortMonsters(allowed.filter(id=>matches(parentQuery,monsterName(id))&&(!discoveries||!parentNewOnly||discoveries.get(id)>0)),s.owned,parentSort,s.stars,s.lineage);
 if(discoveries)filtered.sort((a,b)=>Number(discoveries.get(b)>0)-Number(discoveries.get(a)>0));
 const current=slots[parentSlot], ordinal=parentSlot===0?'первого':'второго';
 const count=filtered.length, size=18;
 parentPage=Math.min(parentPage,Math.max(0,Math.ceil(count/size)-1));
 return `<section class="pane parent-picker">
  <div class="pane-heading"><h2 id="dialog-title">Выбери ${ordinal} родителя</h2>${closeButton()}</div>
  <p class="parent-explain">${slots[1-parentSlot]?'Метка «новая мутация» показывает, с кем можно открыть новый вид.':'После скрещивания родители остаются у тебя.'}</p>
  ${search('parents',parentQuery,'Поиск своих монстров')}
  <div class="parent-tools"><label class="dex-status">Сортировка <select data-parent-sort aria-label="Сортировка родителей">${sortOptions(parentSort)}</select></label>
  ${discoveries?cmd('Только новые','parent-new-only','secondary parent-new-only',false,`aria-pressed="${parentNewOnly}"`):''}
  ${current?cmd('Освободить капсулу','clear-parent','secondary'):''}</div>
  <div class="parent-grid card-grid">${filtered.slice(parentPage*size,(parentPage+1)*size).map(id=>rarityCard(id,'choose-parent:'+id,current===id,statCaption(id,parentSort)??'Ур. '+(s.owned[id]+1),false,counts.get(id),true,discoveries?.get(id)??null)).join('')||`<p class="parent-empty">${parentQuery?'По этому имени никого нет.':discoveries&&parentNewOnly?'С этим родителем сейчас нет новых мутаций. Сними фильтр, чтобы получить повторный экземпляр.':slots[1-parentSlot]?'Для этого родителя нет второго экземпляра в ростере.':'Для скрещивания нужны два экземпляра.'}</p>`}</div>
  ${paginate('parents',parentPage,count,size)}
 </section>`;
}
const resetMix=()=>{mutate=null;lastLabMode=null;labMode='discover';labCopyTier=null};
function lab(){
 const e=labProject(s,...slots,labMode,labCopyTier), tier=labInfo(s.lab,s.next>levels.length);
 const complete=labProject(s,...slots).state==='complete';
 const ready=tier.price!==null&&s.gold+supply(s,'gold')>=tier.price&&!pending;
 const low=['dna','gold','funds'].includes(e.state);
 const needed=low?[e.missingDna?e.missingDna+' ДНК':'',e.missingGold?e.missingGold+' монет':''].filter(Boolean).join(' и '):'';
 const status=pending?'Смешиваем гены…':mutate?(lastLabMode==='copy'?'Новый экземпляр!':'Открыт новый вид!'):
 low?'Не хватает: '+needed:e.state==='ready'?(labMode==='copy'?'Копия открытого вида':'Новый вид без повторов'):
 e.state==='complete'?'У этой пары все виды открыты':e.state==='undiscovered'?'Сначала открой вид':'Выбери двух родителей';
 return `<div class="laboratory"><section class="neon-lab lab-tier-${tier.tier} ${capsulePulse?'lab-upgraded':''} ${pending?'mixing':''} ${mutate?'revealed':''}">
 <div class="lab-rail">
 <div class="lab-identity"><img src="assets/logo.webp" alt="" class="lab-insignia" onerror="this.hidden=true">
 <div><h1>Капсула мутаций</h1><p>Ур. ${tier.level}<span> · Тренировка до ${tier.cap+1}</span></p></div></div>
 ${cmd(tier.price===null?'О капсуле':'Улучшить','open-lab','lab-rail-action '+(ready?'upgrade-ready':''),pending,'aria-haspopup="dialog"')}</div>
 <div class="capsules">${mutate?'<div class="reveal-sparks" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>':''}${chamber(slots[0],'left','Родитель 1')}${chamber(mutate,'result','Новый гибрид')}${chamber(slots[1],'right','Родитель 2')}</div>
 <div class="lab-chances"><p class="lab-status" role="status">${mutate?glyph('star'):glyph('dna')}${status}</p>${!pending&&e.pool?.length?cmd('Условия','mutation-odds','secondary mutation-odds',false,'aria-haspopup="dialog"'):''}</div>

 </section><div class="bench">
 ${slots[0]&&slots[1]?`<div class="lab-mode" aria-label="Режим эксперимента">${cmd('Новый вид','lab-mode:discover','secondary',pending,`aria-pressed="${labMode==='discover'}"`)}${cmd('Копия','lab-mode:copy','secondary',pending,`aria-pressed="${labMode==='copy'}"`)}${labMode==='copy'&&(e.tiers?.length??0)>1?`<select data-copy-tier aria-label="Редкость копии" ${pending?'disabled':''}>${e.tiers.map(tier=>option(tier,chanceLabels[tier],e.tier)).join('')}</select>`:''}</div>`:''}
 <div class="lab-actions">${complete&&labMode==='discover'?cmd('Перейти к копиям','lab-mode:copy','gel gold-btn',pending):
 cmd(`<span>${labMode==='copy'?'Получить копию':'Открыть новый вид'}</span>${e.cost?`<span class="fusion-prices">${glyph('gold')}<b>${exactResource(e.gold)} <span class="fusion-unit">мон.</span></b>${glyph('dna')}<b>${exactResource(e.cost)} <span class="fusion-unit">ДНК</span></b></span>`:''}`,
 'fuse','gel gold-btn',pending||e.state!=='ready',e.cost?`aria-label="${labMode==='copy'?'Получить копию':'Открыть новый вид'} за ${e.gold} монет и ${e.cost} ДНК"`:'')}
 ${mutate?cmd('Карточка гибрида','show-hybrid:'+mutate,'secondary'):''}</div>
 </div></div>`;
}
const chanceLabels={base:'Обычный',odd:'Необычный',rare:'Редкий',epic:'Эпический',legend:'Легендарный'};
function mutationOdds(){
 const e=labProject(s,...slots,labMode,labCopyTier);
 return `<section class="pane mutation-dossier"><div class="pane-heading"><h2 id="dialog-title">Условия эксперимента</h2>${closeButton()}</div>
 <p>${labMode==='copy'?'Выпадет копия уже открытого вида.':'Гарантированно откроется новый вид. Если у пары несколько результатов этой редкости, конкретный монстр останется сюрпризом.'}</p>
 <dl><div><dt>Редкость</dt><dd>${chanceLabels[e.tier]??'—'}</dd></div><div><dt>Возможных исходов сейчас</dt><dd>${e.pool.length}</dd></div><div><dt>Цена</dt><dd>${coins(e.gold,e.cost)}</dd></div></dl>
 <p>Оба родителя остаются у тебя. Обычно сначала открываются виды меньшей редкости.</p></section>`;
}
function labUpgrade(){
 const ongoing=s.next>levels.length,now=labInfo(s.lab,ongoing), next=now.price===null?null:labInfo(s.lab+1,ongoing);
 return `<section class="pane capsule-upgrade"><div class="pane-heading"><h2 id="dialog-title">${glyph('lab')} Улучшение репликатора</h2>${closeButton()}</div>
 <div class="reactor-preview lab-tier-${now.tier}" aria-hidden="true">${glyph('dna')}<i></i><i></i><i></i></div>
 <p class="capsule-caption" role="status">Уровень ${now.level}${ongoing?' · Предел тренировки ур. '+(now.cap+1):' из '+labMax}</p>
 <div class="capsule-progress" aria-hidden="true">${Array.from({length:labMax},(_,i)=>`<i class="${i<now.level?'charged':''}"></i>`).join('')}</div>
 <dl class="upgrade-specs"><div><dt>Предел тренировки</dt><dd>Ур. ${now.cap+1}${next?' → '+(next.cap+1):''}</dd></div>
 <div><dt>Скидка ДНК на скрещивания</dt><dd>${now.discount}%${next?' → '+next.discount+'%':''}</dd></div><div><dt>Легендарные звёзды</dt><dd>${now.level>=100?'Доступны':'С уровня 100'}</dd></div></dl>
 <p>Капсула снижает расход ДНК и повышает предел тренировки.</p>
 ${next?`<div class="upgrade-action">${cmd(glyph('gold')+' Улучшить · '+now.price+' монет','upgrade',s.gold+supply(s,'gold')>=now.price?'gel gold-btn upgrade-ready':'secondary',s.gold+supply(s,'gold')<now.price)}
 ${s.gold+supply(s,'gold')<now.price?`<small>Не хватает ${now.price-s.gold-supply(s,'gold')} монет.</small>`:''}</div>`:'<div class="pill">Максимальный уровень</div>'}</section>`;
}

const raidButton=id=>cmd(glyph('spark')+' Рейд','raid-open:'+id,'gel gold-btn raid-open',false,'aria-haspopup="dialog"');
const rewardCoins=level=>{const r=expeditionLoot(s,level,'replay');return coins(r.gold,r.dna)};
const raidBattleLabel=count=>count+' '+({one:'бой',few:'боя',many:'боёв',other:'боёв'})[plurals.select(count)];
const raidEnergyLabel=ms=>exactResource(Math.floor(ms/1000))+' / '+exactResource(maxBattleEnergy/1000);
function raidDialog(){
 const level=levelAt(raidLevel),r=planRaid(s,raidLevel,raidMode);
 if(!r)return '';
 const can=r.count>0&&r.count<=r.available;
 return `<section class="pane raid-dossier" data-raid-available="${r.available}" data-raid-quoted-count="${r.count}"><div class="pane-heading"><div><h2 id="dialog-title">Рейд · экспедиция ${raidLevel}</h2><p>${level.name}</p></div>${closeButton()}</div>
 <p>Один быстрый повтор стоит ${raidCost/1000} энергии.</p>
 ${countToggle('Количество повторов',raidMode,'raid-mode')}
 <div class="raid-quote"><span>Расход <strong>${glyph('energy')} ${exactResource(r.cost/1000)}</strong></span><span>Останется <strong data-raid-remaining>${can?raidEnergyLabel(r.remaining):'—'}</strong></span><span>Начислим ${coins(r.gold,r.dna)}</span></div>
 ${!can?`<p class="raid-feedback" role="status">${!r.available?'Пока не хватает энергии на рейд.':'Сейчас доступно повторов: '+r.available+'.'}</p>`:r.reason==='wallet'?'<p class="raid-feedback" role="status">Кошелёк заполнен. Энергия не спишется.</p>':r.capped?'<p class="raid-feedback">Часть награды не помещается. Показано, сколько реально начислится.</p>':''}
 ${cmd(r.count?'Провести рейд · '+raidBattleLabel(r.count):'Провести рейд','raid-run',r.ready?'gel lime':'secondary',!r.ready)}</section>`;
}
function raidResultDialog(){
 const r=raidReceipt;
 return `<section class="pane raid-dossier"><div class="pane-heading"><div><h2 id="dialog-title">Рейд завершён</h2><p>Экспедиция ${r.id} · ${raidBattleLabel(r.count)}</p></div>${closeButton()}</div>
 <div class="raid-quote" role="status"><span>Начислено ${coins(r.gold,r.dna)}</span><span>Списано <strong>${glyph('energy')} ${exactResource(r.cost/1000)}</strong></span><span>Осталось <strong>${raidEnergyLabel(r.remaining)}</strong></span></div>
 <p>Баланс после рейда: ${coins(r.balanceGold,r.balanceDna)}</p>
 ${cmd('Готово','close-overlay','gel lime raid-done')}</section>`;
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
   ${missing?`<div class="prep-replay">${cmd('Повторить бой '+prior.id,'replay-route:'+prior.id,'gel lime',!energyReady(),'data-energy-entry')}${raidButton(prior.id)}<small>Награда за повтор: ${rewardCoins(prior)}</small></div>
   ${cmd('Наборы ресурсов','shop-tab:support','secondary')}`:''}</div>`:'<small>Сначала пройди предыдущие экспедиции.</small>'}
 </section>`;
}
const ownCardLabel=(id,i,source)=>`data-card-source="${source}" aria-label="Карточка: ${monsterName(id)}, позиция ${i+1}" aria-haspopup="dialog"`;
function bannerFormation(positions){
 const row=(indices,name)=>`<div class="map-banner-row" aria-label="${name}">${indices.map(i=>{
  const id=positions[i];
  return id?cmd(pet(id),'inspect:'+id,'map-banner-slot ally-banner',false,ownCardLabel(id,i,'banner')):'<div class="map-banner-slot"></div>';
 }).join('')}</div>`;
 return row([0,1],'Передняя линия')+row([2,3,4],'Задняя линия');
}
function megaBrief(f){
 const p=f?.phaseInfo;
 return p?`<aside class="mega-brief" aria-label="Вторая фаза мегабосса"><strong>Фаза II · ${p.name}</strong>
 <p>При ${Math.round(phaseThreshold*100)}% ОЗ. ${p.detail}</p><small>Уязвимость: ${p.counter} · +25% урона во второй фазе</small><p class="mega-tactic">${p.tactic}</p></aside>`:'';
}
function previewFormation(fighters,enemy){
 if(enemy&&fighters[0]?.mega){
  const f=fighters[0];
  return cmd(`${pet(f.id,null)}<strong>${monsterName(f.id)}</strong><small>${f.stars}★ · ${f.maxHp} ОЗ</small>`,
   'inspect-enemy:'+f.index,'enemy-tile mega-preview',false,`aria-label="Мегабосс: ${monsterName(f.id)}, ${f.stars} зв., ${f.maxHp} ОЗ" aria-haspopup="dialog"`);
 }
 const unit=f=>enemy?cmd(`<span class="preview-slot-dot">${f.index+1}</span>${pet(f.id,null)}<small aria-hidden="true">${classMarks[f.role??classOf(f.id)]} ${eOf(f.id)[1]}</small>${f.stars>1?`<span class="enemy-stars">${f.stars}★</span>`:''}`,
  'inspect-enemy:'+f.index,'enemy-tile',false,`aria-label="Соперник: ${monsterName(f.id,false)}, ур. ${f.rank+1}${f.stars>1?', звёзд: '+f.stars:''}, позиция ${f.index+1}" aria-haspopup="dialog"`):
  cmd(pet(f.id)+`<small aria-hidden="true">${classMarks[classOf(f.id)]} ${eOf(f.id)[1]}</small>`,'inspect:'+f.id,'ally-tile',false,ownCardLabel(f.id,f.index,'preview'));
 return [true,false].map(flag=>`<div class="preview-line ${flag?'front':'rear'}" aria-label="${flag?'Передняя линия':'Задняя линия'}">${fighters.filter(f=>front(f.index)===flag).map(unit).join('')||'<span class="line-empty">—</span>'}</div>`).join('');
}
function map(){
 const l=levelAt(selected)??levelAt(s.next), endless=Boolean(l.sector), team=teamRoster(s),en=enemyPreview(l.id),prep=expeditionPrep(s,l.id);
 const replay=l.id<s.next, loot=expeditionLoot(s,l,replay?'replay':'first');
 const gems=!replay&&l.boss?Math.min(3,Math.max(0,999-s.gems)):0;
 const first=endless?l.id-l.step+1:1, cleared=endless?Math.max(0,Math.min(stepsPerSector,s.next-first)):Math.min(levels.length,s.next-1);
 const node=x=>cmd(`<small>${x.id<s.next?'✓':x.mega?'✴':x.boss?'♛':x.id>s.next?'·':'✦'}</small><strong>${String(x.id).padStart(2,'0')}</strong>`,'pick:'+x.id,`node ${selected===x.id?'sel':''} ${x.id<s.next?'done':x.id>s.next?'locked':'next'}`,false,`aria-label="Экспедиция ${x.id}: ${x.name}${x.id>s.next?', закрыта':''}" aria-pressed="${selected===x.id}"`);
 const track=(c,world,battles)=>`<div class="chapter ${worldColors[c]}"><span>${worldIcons[c]} ${world}</span><div class="track ${endless?'track-endless':''}">${battles.map(node).join('')}</div></div>`;
 const realm=endless?'Сектор '+l.sector:'Глава '+(l.chapter+1);
 const nextSector=first+stepsPerSector;
 const route=endless?track(l.chapter,l.world,Array.from({length:stepsPerSector},(_,i)=>levelAt(first+i)).filter(Boolean)):
 [0,1,2,3].map(c=>track(c,levels[c*3].world,levels.slice(c*3,c*3+3))).join('');
 const browse=endless?`<div class="route-nav">${cmd('‹ Предыдущий сектор','route-jump:'+Math.max(1,first-stepsPerSector),'secondary',l.sector===1)}
 ${cmd('Следующий сектор ›','route-jump:'+nextSector,'secondary',s.next<nextSector)}</div>`:'';
 const current=selected===s.next?'':cmd('К текущей экспедиции','route-jump:'+s.next,'secondary');
 const book=endless?cmd('К первым 12 боям','route-jump:1','secondary'):cmd('Бесконечный маршрут','route-jump:13','secondary',s.next<=levels.length);
 return `<div class="lead map-lead ${worldColors[l.chapter]}">
 <div class="scene-copy"><span class="eyebrow"><i></i> ЭКСПЕДИЦИИ · ${endless?'БЕСКОНЕЧНЫЙ МАРШРУТ':'ГЛАВА '+(l.chapter+1)+'/4'}</span><h1>${l.world}</h1><p> ${endless?'Сектор '+l.sector+' · фрагменты: '+fragmentsAvailable(s):'Монстры сражаются сами'}</p><div class="meter"><div style="width: ${cleared/(endless?stepsPerSector:levels.length)*100}%"></div></div><small> ${cleared} из ${endless?stepsPerSector:levels.length} экспедиций пройдено</small></div>
 <div class="scene-pet map-team map-banner-squad" aria-label="Твоя расстановка">${bannerFormation(formationSlots(s))}</div></div>
 <div class="map-grid"><section class="pane route" aria-label="Маршрут кампании">
  <div class="pane-heading"><h2>${glyph('map')} Маршрут</h2><span class="pill">${realm}</span></div>
 ${route}${browse}<div class="route-nav">${book}${current}</div>
 </section><section class="pane rival"><div class="pane-heading"><h2>${l.name}</h2>${l.boss?'<span class="pill gold">'+(l.mega?'МЕГА-БОСС':'БОСС')+'</span>':''}</div>
 <div class="map-match formation-preview"><div><small>ТВОЯ КОМАНДА · ${team.length}/5</small>${previewFormation(formationSlots(s).map((id,index)=>id?{id,index}:null).filter(Boolean),false)}</div><b>VS</b><div><small>${l.mega?'ОДИН ПРОТИВ ПЯТИ':'СОПЕРНИКИ · '+en.length+'/5'}</small>${previewFormation(en,true)}</div></div>
 ${presetSwitch()}
 ${l.mega?megaBrief(en[0]):l.bossNote?`<p class="route-discovery"><strong>Способность босса:</strong> ${l.bossNote}</p>`:''}
 <div class="split expedition-reward"><span>${replay?'Награда за повтор':'Первая награда'}</span>${coins(loot.gold,loot.dna,gems)}</div>
 ${loot.capped||(!replay&&l.boss&&gems<3)?'<small>Часть награды не поместится: кошелёк заполнен.</small>':''}
 ${l.id>=s.next&&catalogueUnlocks[l.id]?.length?`<p class="route-discovery">Образцы для исследования: ${new Intl.ListFormat('ru').format(catalogueUnlocks[l.id].map(id=>monsterName(id)))}</p>`:''}
 ${expeditionPreparation(prep)}
 <div class="rival-actions">${!prep||prep.opened?cmd(glyph('map')+(l.id>s.next?' Сначала предыдущий бой':l.id<s.next?' Повторить':' Отправиться'),'fight','gel lime',l.id>s.next||!energyReady(),l.id>s.next?'':'data-energy-entry'):''}${replay?raidButton(l.id):''}${nav('Расстановка','team')}</div>
 </section></div>
 <section class="pane weekly-entry"><div><h2>${glyph('lab')} Пробирка недели</h2><p>Три боя с выданными монстрами. Энергия не тратится.</p></div>${cmd('К испытаниям','weekly-open','secondary')}</section>
 ${s.next>25?moduleEntry():''}`;
}
function moduleEntry(){
 const count=pendingModuleCount(s);
 return `<section class="pane weekly-entry module-entry"><div><h2>${glyph('spark')} Тактические модули</h2><p>${count?'Доступно наград: '+count:'Снаряжение меняет первый спецприём. Установка в карточке монстра.'}</p></div>${cmd(count?'Выбрать награду':'Открыть','modules-open','secondary',false,'aria-haspopup="dialog"')}</section>`;
}
const moduleRoles=m=>m.roles.map(className).join(', ');
function modulesDialog(){
 const [first]=pendingModuleMilestones(s,1),count=pendingModuleCount(s);
 return `<section class="pane lineup-picker modules-dialog"><div class="pane-heading"><div><h2 id="dialog-title">Тактические модули</h2><p>${first?`Мегабосс ${first}: выбери один модуль. Наград осталось: ${count}.`:'Первое прохождение нового мегабосса даёт выбор модуля.'}</p></div>${closeButton()}</div>
 <div class="module-list">${Object.entries(tacticalModules).map(([id,m])=>`<article><div><h3>${m.name}</h3><span class="pill">Всего: ${moduleCount(s,id)}</span></div><p>${m.description}</p><small>Классы: ${moduleRoles(m)}</small>${first?cmd('Выбрать','module-claim:'+first+':'+id,'gel gold-btn',false,`aria-label="Выбрать модуль: ${m.name}"`):''}</article>`).join('')}</div>
 <p>Один слот на монстра. Снятый модуль можно переставить на другого бойца подходящего класса.</p></section>`;
}
function monsterModulePanel(specimen){
 const role=classOf(specimen),active=s.equippedModules?.[specimen]??null;
 const options=Object.entries(tacticalModules).filter(([,m])=>m.roles.includes(role));
 return `<details class="tactics-more monster-module"><summary>Тактический модуль · ${active?tacticalModules[active]?.name??'Пусто':'Пусто'}</summary>
 <p>Один слот. Модуль не увеличивает характеристики и срабатывает на первом подходящем спецприёме.</p>
 ${options.length?`<div class="module-list">${options.map(([id,m])=>{
  const equipped=active===id,available=moduleAvailable(s,id,classOf);
  return `<article><div><h3>${m.name}</h3><span class="pill">Свободно: ${available}</span></div><p>${m.description}</p>${cmd(equipped?'Снять':available?'Установить':'Нет свободного модуля','module-equip:'+(equipped?'none':id),'secondary',!equipped&&!available,`aria-label="${equipped?'Снять':'Установить'}: ${m.name}"`)}</article>`;
 }).join('')}</div>`:'<p>Для этого класса модулей пока нет.</p>'}
 ${pendingModuleCount(s)?'<p>Награды можно выбрать в «Мире».</p>':''}</details>`;
}
function weeklyView(){
 const trial=weeklyTrial(s);
 if(!trial)return screen('lab','Пробирка','Не удалось прочитать дату на устройстве.')+nav('В мир','map');
 const bench=trial.loaners.filter(x=>!trial.team.includes(x.id));
 const resetDate=new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short'}).format(Date.parse(trial.key+'T00:00:00Z')+7*86400000);
 const tile=i=>{
  const id=trial.team[i];
  return cmd(`<span class="position-index">${i+1}</span>${id?pet(id,null,{}):'<span class="lineup-plus">+</span>'}<strong>${id?monsterName(id):'Свободно'}</strong>${id?`<small>${className(classOf(id))} · ${eOf(id)[1]}</small>`:''}`,'weekly-position:'+i,'lineup-tile '+(id?'filled rarity-'+creatureRarity(id):'empty'),trial.locked,`aria-label="Позиция ${i+1}: ${id?monsterName(id):'свободно'}" aria-pressed="${weeklyPick===i}"`);
 };
 return `<div class="fight-title">${nav('‹ Мир','map')}<div><span class="eyebrow">ЕЖЕНЕДЕЛЬНОЕ ИСПЫТАНИЕ</span><h1>Пробирка</h1></div></div>
 <section class="pane lineup-editor weekly-lineup"><div class="pane-heading"><div><h2>Выданный отряд</h2><p>Нажми на две позиции, чтобы поменять монстров местами. Уровни, звёзды и модули из основного отряда здесь не действуют.</p></div></div>
 <div class="lineup-row front-row"><div class="lineup-caption"><b>Передняя линия</b></div><div class="lineup-grid two">${[0,1].map(tile).join('')}</div></div>
 <div class="lineup-row rear-row"><div class="lineup-caption"><b>Задняя линия</b></div><div class="lineup-grid">${[2,3,4].map(tile).join('')}</div></div>
 <div class="weekly-bench"><strong>Запас</strong>${bench.map(x=>cmd(`${pet(x.id,null,{})}<span><b>${monsterName(x.id)}</b><small>${className(x.role)} · ${eOf(x.id)[1]}</small></span>`,'weekly-bench:'+x.id,'secondary weekly-loaner',trial.locked||weeklyPick<0,`aria-label="Поставить из запаса: ${monsterName(x.id)}"`)).join('')}</div>
 <p class="weekly-hint" role="status">${trial.locked?'Проверь дату и время устройства.':weeklyPick<0?'Выбери позицию, чтобы переставить бойца или взять монстра из запаса.':`Позиция ${weeklyPick+1} выбрана. Нажми на вторую или выбери бойца из запаса.`}</p></section>
 <p class="weekly-hint">${trial.completed?'Все бои недели пройдены. ':''}Обновление: ${resetDate} по местному времени.</p>
 <section class="weekly-list" aria-label="Бои недели">${trial.fights.map(f=>`<article class="pane weekly-fight"><div class="pane-heading"><h2>${f.index+1}. ${f.title}</h2><span class="pill">${f.status==='complete'?'Пройден':f.status==='open'?'Доступен':'Закрыт'}</span></div>
 <p>${f.tip}</p><div class="weekly-enemies" aria-label="Состав соперников">${f.foes.map(x=>`<span>${pet(x.id,null,{})}<small>${monsterName(x.id)}</small></span>`).join('')}</div>
 <div class="split"><span>${f.status==='complete'?'Награда получена':'За первую победу'}</span>${f.status==='complete'?'':coins(f.reward.gold,f.reward.dna,f.reward.gems??0)}</div>
 ${cmd(f.status==='complete'?'Повторить':f.status==='open'?'Начать автобой':'Недоступен','weekly-fight:'+f.index,'gel lime',f.status==='locked')}</article>`).join('')}</section>`;
}
function defeatTips(){
 const team=teamRoster(s);
 const active=team.find(id=>canTrain(s,id))??team[0];
 const atCap=active&&s.owned[active]>=labInfo(s.lab).cap;
 const labHasUpgrade=labInfo(s.lab,s.next>levels.length).price!==null;
 const training=atCap&&labHasUpgrade?'Команда достигла предела. Улучши капсулу, чтобы продолжить тренировки.':
 active&&canTrain(s,active)?'Можно повысить уровень: '+monsterName(active)+'.':'Проверь стоимость тренировки. Ресурсы можно заработать в предыдущих боях.';
 const hint=defeatDiagnosis(b,s);
 const tactics=hint?.kind==='front'?`${monsterName(hint.id)} выбыл на ${hint.round}-м раунде. Попробуй поставить ${monsterName(hint.swap)} на позицию ${hint.index+1}.`:
 hint?.kind==='heal'?`В отряде не было лекаря. Попробуй взять ${monsterName(hint.swap)} в заднюю линию.`:
 hint?.kind==='rear'?`Лекарь ${monsterName(hint.id)} выбыл на передней линии. Переставь его назад.`:
 hint?.kind==='counter'?`У ${monsterName(hint.swap)} есть преимущество стихии против бойца «${monsterName(hint.enemy,false)}».`:
 'Поменяй переднюю линию или подбери классы и стихии против соперников.';
 const bossTactic=b?.level?.mega?b.foes[0]?.phaseInfo?.tactic:null;
 return `<div class="defeat-tips" aria-label="Что улучшить">
 <article><span>${glyph('team')}</span><div><h3>Увеличь уровень монстров</h3><p>${training}</p></div>${cmd(atCap&&labHasUpgrade?'Улучшить капсулу':'К тренировке',atCap&&labHasUpgrade?'recovery-lab':'recovery-train:'+active,'secondary',!active)}</article>
 <article><span>${glyph('map')}</span><div><h3>Пересобери команду</h3><p>${tactics}</p>${bossTactic?`<p><strong>Против мегабосса:</strong> ${bossTactic}</p>`:""}</div>${nav('Открыть команду','team')}</article>
 <article><span>${glyph('lab')}</span><div><h3>Открой новые мутации</h3><p>Выбери двух родителей в лаборатории. Новый гибрид может дать команде другие атрибуты.</p></div>${cmd('К мутациям','recovery-mutate','secondary')}</article></div>`;
}
const classInk={warrior:'#ffb388',archer:'#89e6b3',mage:'#d5b9ff',guardian:'#8bdbff',healer:'#8affd5',defender:'#ffe78b'};
function battleChart(id,title,keys,rules,label,icon,color){
 const n=keys.length,wide=n>4, width=wide?240:200,height=wide?198:162,nw=wide?67:70,nh=30;
 const positions=keys.map((_,i)=>{
  const t=-Math.PI/2+2*Math.PI*i/n;
  return [width/2+(wide?79:59)*Math.cos(t),height/2+(wide?75:60)*Math.sin(t)];
 });
 const edges=keys.flatMap((from,i)=>advantageKeys(from,rules).flatMap(to=>{
  const j=keys.indexOf(to);
  if(j<0||j===i)return [];
  const [x,y]=positions[i],[u,v]=positions[j], dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
  const gap=Math.min((nw/2+3)/Math.abs(dx),(nh/2+3)/Math.abs(dy));
  const pad=Math.min(.48,gap),sign=((j-i+n)%n)<n/2?1:-1,bend=(len>130?8:15)*sign;
  const path=`M ${x+dx*pad} ${y+dy*pad} Q ${(x+u)/2+dy/len*bend} ${(y+v)/2-dx/len*bend} ${u-dx*pad} ${v-dy*pad}`;
  return [{from,to,path,i}];
 }));
 const markers=keys.map((key,i)=>`<marker id="arrow-${id}-${i}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto" fill="${color(key)}"><path d="M0 0 L8 4 L0 8 Z"/></marker>`).join('');
 const links=edges.map(({path,from,i})=>`<path class="counter-trace-shadow" d="${path}"/><path class="counter-trace" d="${path}" stroke="${color(from)}" marker-end="url(#arrow-${id}-${i})"/>`).join('');
 const nodes=keys.map((key,i)=>{
  const [x,y]=positions[i];
  return `<g transform="translate(${x} ${y})"><rect class="counter-node" x="${-nw/2}" y="${-nh/2}" width="${nw}" height="${nh}" rx="10" stroke="${color(key)}"/><text class="counter-icon" text-anchor="middle" y="-1" fill="${color(key)}">${icon(key)}</text><text class="counter-label" text-anchor="middle" y="11">${label(key)}</text></g>`;
 }).join('');
 const description=edges.map(({from,to})=>label(from)+' → '+label(to)).join('; ');
 return `<figure class="counter-chart"><figcaption>${title}</figcaption><svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${title}: ${description}"><defs>${markers}</defs>${links}${nodes}</svg></figure>`;
}
const classBeats=Object.fromEntries(Object.entries(combatClasses).map(([k,v])=>[k,v.beats]));
const classKeys=['warrior','archer','healer','defender','mage','guardian'].filter(k=>Object.hasOwn(combatClasses,k));
const battleGuides=()=>`<section class="pane battle-counters" aria-label="Преимущества в бою"><div class="counter-chart-grid">
 ${battleChart('element','Стихии',['fire','leaf','water','tech'],elementBeats,key=>elements[key][0],key=>elements[key][1],key=>elements[key][2])}
 ${battleChart('class','Классы',classKeys,classBeats,className,key=>classMarks[key],key=>classInk[key])}
 </div><small>Стрелка показывает, кто сильнее.</small></section>`;
function battleReport(b){
 const r=expeditionReport(b);if(!r?.fighters.length)return '';
 const t=r.insight, name=t?monsterName(t.id):'';
 const note=t?({
  knockout:()=>t.ready?`${monsterName(t.enemy,false)} вывел из строя бойца «${name}» в раунде ${t.round}: способность уже была готова. Перед реваншем попробуй прикрыть этого бойца.`:`${monsterName(t.enemy,false)} первым вывел из строя бойца «${name}» в раунде ${t.round}. Перед реваншем попробуй прикрыть этого бойца.`,
  received:()=>`${name} получил больше всех урона: ${t.value} ОЗ. Перед реваншем попробуй лучше прикрыть этого бойца.`,
  prevented:()=>`${name} сберёг больше всех здоровья благодаря защите: ${t.value} ОЗ.`,
  healing:()=>`${name} восстановил больше всех здоровья: ${t.value} ОЗ.`,
  elementDamage:()=>`${name} нанёс больше всех урона ударами с преимуществом стихии: ${t.value} ОЗ.`,
  classDamage:()=>`${name} нанёс больше всех урона ударами с преимуществом класса: ${t.value} ОЗ.`,
  damage:()=>`${name} нанёс больше всех урона: ${t.value} ОЗ.`
 })[t.kind]?.():'';
 const metrics=[['damage','Урон'],['healing','Лечение'],['prevented','Защита']];
 const tops=Object.fromEntries(metrics.map(([key])=>[key,Math.max(1,...r.fighters.map(f=>f[key]))]));
 const cards=r.fighters.map(f=>`<li class="battle-report-card">
 <strong class="battle-report-name">${monsterName(f.id)}</strong>
 <dl>${metrics.map(([key,label])=>`<div class="battle-report-metric" data-metric="${key}">
 <dt>${label}</dt><dd><span class="battle-report-track" aria-hidden="true"><i style="--filled:${100*f[key]/tops[key]}%"></i></span><b>${f[key]}</b></dd></div>`).join('')}</dl></li>`).join('');
 return `<section class="pane battle-report" aria-labelledby="battle-report-title">
 <h3 id="battle-report-title">Разбор боя</h3>${note?`<p class="battle-report-note">${note}</p>`:''}
 <ul class="battle-report-list" role="list">${cards}</ul>
 <small>Полная шкала соответствует лучшему результату в команде по этому показателю. Защита показывает, сколько ОЗ сберегли щиты, прикрытие и стойкость передней линии.</small></section>`;
}
function battle(){
 if(!b)return map();
 const {last,result}=b,lost=result==='loss',isWeekly=Boolean(b.weekly);
 const label=isWeekly?'ПРОБИРКА · БОЙ '+(b.weekly.index+1):'ЭКСПЕДИЦИЯ '+b.level.id;
 const exitBattle=isWeekly?cmd('‹ Пробирка','weekly-open','secondary'):nav('‹ Мир','map');
 const hit=f=>{
  if(last?.impacts){
   const impact=last.impacts.find(x=>x.target===f.key);
   return impact?{kind:last.kind,amount:impact.amount}:null;
  }
  return last?.target===f.key?last:null;
 };
 const fighter=(f)=>{
 const impact=hit(f);
 return `<article class="fighter ${f.mega?'mega-fighter':''} ${f.hp<=0?'fainted':''} ${last?.actor===f.key?(['heal','guard','defend'].includes(last.kind)?'actor-support':'actor'):''} ${impact?(impact.kind==='heal'?'target-healed':impact.kind==='guard'||impact.kind==='defend'?'target-protected':'target'):''}" data-key="${f.key}">
 <strong>${monsterName(f.id,f.side==='party')}${f.stars>1?` <span class="fighter-stars">${f.stars}★</span>`:''}</strong><small class="battle-class" aria-label="${className(f.role??classOf(f.id))}">${classMarks[f.role??classOf(f.id)]} ${eOf(f.id)[1]}</small><div class="health" aria-label="Здоровье: ${f.hp} из ${f.maxHp}"><div style="width:${100*f.hp/f.maxHp}%"></div></div><span class="hp">${f.hp} ОЗ ${f.shield?'· ⬡':''}${f.coverBy?' · ⛨':''}</span>
 <div class="avatar">${pet(f.id,f.side==='party'&&!isWeekly?shownStyle(f.id):null,isWeekly?{}:undefined)}${impact?.amount?`<span class="damage ${impact.kind}">${impact.kind==='heal'?'+':'−'}${impact.amount}</span>`:''}</div>
 <div class="energy-dots ${f.energy>=3?'ready':''}" aria-label="Способность: ${f.energy} из 3${f.energy>=3?', готова':''}" title="${fighterAbility(f)?.name??'Способность'} · ${f.energy}/3">${[1,2,3].map(i=>`<i class="${f.energy>=i?'lit':''}"></i>`).join('')}</div></article>`;};
 const line=(party,isFront)=>`<div class="battle-line ${isFront?'front':'rear'}" aria-label="${isFront?'Передняя линия':'Задняя линия'}">${party.filter(f=>front(f.index)===isFront).map(fighter).join('')||'<span class="line-empty">—</span>'}</div>`;
 const speed=cmd(pace+'×','pace','secondary speed',false,`aria-label="Скорость показа боя: ${pace}×" title="${hasVIP(s)?'Скорости 1×–5×':'Скорости 1× и 2× · 3×–5× с VIP'}"`);
 const grid=party=>party[0]?.mega?`<div class="mega-stage" data-phase="${party[0].phase}"><span class="mega-phase-tag">${party[0].phase===2?'Фаза II · '+party[0].phaseInfo.name:'Фаза I'}</span>${fighter(party[0])}${party[0].energy===3&&!result?`<span class="mega-warning">${party[0].phase===2?party[0].phaseInfo.warning:'Готовит удар по всему отряду.'}</span>`:''}</div>`:`<div class="battle-formation">${line(party,true)}${line(party,false)}</div>`;
 const prize=reward??{gold:0,dna:0,gems:0,unlock:[]};
 const next=isWeekly?null:nextVictoryRoute(s,b);
 if(result&&isWeekly)return `<div class="fight-title">${exitBattle}<div><span class="eyebrow">${label}</span><h1>${b.level.name}</h1></div></div>
 <section class="prize ${worldColors[b.level.chapter]} ${lost?'lost':''}"><h2>${lost?'Отряд отступил':'Испытание пройдено!'}</h2>
 <div class="prize-body"><p>${prize.stale?'Неделя закончилась, награда не начислена.':lost?'Попробуй другую расстановку. Энергия не потрачена.':prize.first?'Награда за первую победу зачислена.':'Это повтор боя. Награда уже была получена.'}</p>
 ${prize.first?coins(prize.gold,prize.dna,prize.gems??0):''}
 <div class="actions-row">${cmd(lost?'Изменить расстановку':'К испытаниям','weekly-open','gel lime')}</div></div></section>${battleReport(b)}`;
 if(result)return `<div class="fight-title">${nav('‹ Мир','map')}<div><span class="eyebrow">ЭКСПЕДИЦИЯ ${b.level.id}</span><h1>${b.level.name}</h1></div></div>
 <section class="prize ${worldColors[b.level.chapter]} ${result==='loss'?'lost':''}"><h2>${result==='win'?'Экспедиция завершена!':'Команда отступила'}</h2>
 <div class="prize-cast">${b.party.map(f=>pet(f.id)).join('')}${result==='win'?glyph('chest','big-chest'):''}</div>
 <div class="prize-body"><strong>${result==='win'?'Награда за экспедицию':'Подготовься к новой попытке'}</strong> ${result==='win'?coins(prize.gold,prize.dna,prize.gems):lost?defeatTips():''}
 ${result==='win'&&prize.capped?`<p>${prize.gold||prize.dna||prize.gems?'Часть награды не начислена':'Награда не начислена'}: кошелёк заполнен.</p>`:''}
 ${result==='win'&&prize.first&&b.level.mega?`<p class="boss-fragment-reward"><strong>+1 фрагмент мегабосса</strong> · запас: ${fragmentsAvailable(s)}</p>`:''}
 ${result==='win'&&prize.first&&b.level.mega&&pendingModuleCount(s)?cmd('Выбрать тактический модуль','modules-open','secondary',false,'aria-haspopup="dialog"'):''}
 ${prize.unlock.length?`<p>Доступны образцы: ${new Intl.ListFormat('ru').format(prize.unlock.map(id=>monsterName(id)))}.</p>`:''}
 ${next?.module?`<p>Для следующего боя нужно собрать модуль «${next.module}».</p>`:''}
 <div class="actions-row">${lost?cmd('Повторить экспедицию','fight','gel lime',!energyReady(),'data-energy-entry')+nav('К монстрам','team'):
  (next?cmd('Забрать и продолжить','continue-win','gel lime',!next.module&&!energyReady(),next.module?'':'data-energy-entry'):'')+
  cmd('Повторить','replay-win','secondary',!energyReady(),'data-energy-entry')+nav('Выйти','map')}</div></div></section>${battleReport(b)}`;
 return `<div class="fight-title">${exitBattle}<div><span class="eyebrow">${label} · РАУНД ${Math.max(1,b.round)}</span><h1>${b.level.name}</h1></div><span class="auto-tag"><i></i> Автобой</span></div>
 <section class="autofield open-battle ${b.level.mega?'mega-battle':''} ${worldColors[b.level.chapter]}" aria-label="Поле автоматического боя"><div class="squad party"><span>ТВОЯ КОМАНДА</span>${grid(b.party)}</div><b class="vs">VS</b><div class="squad foes"><span>${b.level.mega?'МЕГА-БОСС':'СОПЕРНИКИ'}</span>${grid(b.foes)}</div></section>
 <section class="pane spectator"><div><b>Монстры действуют сами</b><small class="ability-guide">${b.weekly?'':'В первых трёх раундах обычные атаки слабее у обеих сторон. '}Три обычных хода заряжают способность. На четвёртом она заменяет атаку.</small><p class="battle-log" role="status">${b.note}${last?.module&&tacticalModules[last.module]?' · Модуль: '+tacticalModules[last.module].name:''}</p></div>${speed}</section>${battleGuides()}`;
}
function prepareVisuals(root){
 installSpriteVariants(root,img=>{if(img.closest('.skin-pixel'))pixelize(img)});
 root.querySelectorAll('.skin-pixel:not([data-variant]) img').forEach(img=>{
  if(img.complete)pixelize(img);else img.addEventListener('load',()=>pixelize(img),{once:true});
 });
}
function pixelize(img){
 if(!img.naturalWidth||!img.isConnected||img.nextElementSibling?.classList.contains('pixel-layer'))return;
 const canvas=document.createElement('canvas');canvas.height=27;canvas.width=Math.max(14,Math.round(canvas.height*img.naturalWidth/img.naturalHeight));canvas.className='pixel-layer';canvas.setAttribute('aria-hidden','true');
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);img.after(canvas);img.classList.add('pixel-source');
}
function unlockText(id){
 const level=speciesStage.get(id);
 if(level)return s.next>level?'Образец готов к исследованию за ДНК.':'Образец появится после экспедиции '+level+'.';
 return byResult.has(speciesOf(id))?'Открой в экспериментах лаборатории.':'Доступен в лаборатории.';
}
const presetLabel=i=>'Отряд '+(i+1);
function presetSwitch(isEditor=false){
 const current=formationSlots(s),presets=normalizePresets(s.owned,s.teamPresets);
 if(!isEditor&&!presets.some(Boolean))return '';
 return `<div class="team-presets ${isEditor?'team-presets-editor':'team-presets-quick'}" role="group" aria-label="Сохранённые отряды">${isEditor?'<div class="team-presets-top"><strong>Сохранённые отряды</strong>'+cmd('Сохранить текущий','preset-open','secondary preset-save',false,'aria-haspopup="dialog"')+'</div>':''}
 <div class="team-presets-grid">${presets.map((slots,i)=>{
  if(!slots&&!isEditor)return '';
  const count=slots?.filter(Boolean).length??0,active=presetIsActive(slots,current);
  return cmd(`<b>${presetLabel(i)}</b><small>${active?'Выбран':count?count+'/5':'Пусто'}</small>`,'preset-equip:'+i,'secondary preset-choice',!slots,`aria-label="Выбрать: ${presetLabel(i)}${count?' · '+count+'/5':' · пусто'}" aria-pressed="${active}"`);
 }).join('')}</div></div>`;
}
function presetSaveDialog(){
 const current=formationSlots(s),presets=normalizePresets(s.owned,s.teamPresets);
 return `<section class="pane lineup-picker"><div class="pane-heading"><div><h2 id="dialog-title">Сохранить отряд</h2><p>Запомнятся монстры и их позиции. Пустые позиции тоже сохранятся.</p></div>${closeButton()}</div>
 <div class="lineup-pick-list">${presets.map((slots,i)=>{
  const names=slots?.filter(Boolean).map(monsterName).join(', '),same=presetIsActive(slots,current);
  return cmd(`<span><strong>${presetLabel(i)}</strong><small>${names??'Пустой слот'}</small></span><b>${same?'Уже сохранён':slots?'Заменить':'Сохранить'}</b>`,'preset-save:'+i,'secondary lineup-choice preset-slot',same);
 }).join('')}</div></section>`;
}
function formationEditor(){
 const positions=formationSlots(s);
 const tile=i=>{
  const id=positions[i];
  const position=`<span class="position-index">${i+1}</span>`;
  if(!id)return cmd(position+'<span class="lineup-plus">+</span><strong>Свободно</strong><small>Выбрать</small>','lineup-slot:'+i,'lineup-tile empty',false,`aria-label="${placeName(i)}: выбрать монстра" aria-haspopup="dialog"`);
  return `<div class="lineup-unit">${cmd(position+pet(id)+`<strong>${monsterName(id)}</strong><small>${classMarks[classOf(id)]} ${className(classOf(id))} · ур. ${s.owned[id]+1} · ${starsOf(s,id)}★</small>`,'inspect:'+id,'lineup-tile filled rarity-'+creatureRarity(id),false,ownCardLabel(id,i,'lineup'))}${cmd('Заменить','lineup-slot:'+i,'lineup-replace',false,`aria-label="Заменить на позиции ${i+1}" aria-haspopup="dialog"`)}</div>`;
 };
 return `<section class="pane lineup-editor" aria-label="Расстановка команды">
 <div class="lineup-heading"><div><h1>Расстановка</h1><span class="pill">${teamRoster(s).length}/5</span></div>${cmd(glyph('spark')+' Автоподбор','auto-team','gel gold-btn')}</div>
 ${presetSwitch(true)}
 <div class="lineup-row front-row"><div class="lineup-caption"><b>Передняя линия</b><small>Чаще под ударом</small></div><div class="lineup-grid two">${[0,1].map(tile).join('')}</div></div>
 <div class="lineup-row rear-row"><div class="lineup-caption"><b>Задняя линия</b><small>Дальние атаки</small></div><div class="lineup-grid">${[2,3,4].map(tile).join('')}</div></div>
 <details class="tactics-more"><summary>Классы и стихии</summary><p>${Object.keys(combatClasses).map(k=>classPill(k)+' → '+advantageKeys(k,{[k]:combatClasses[k].beats}).map(className).join(', ')).join(' · ')}</p>
 <p>${Object.keys(elementBeats).map(k=>elements[k][0]+' → '+elementalNames(k,elementBeats).join(', ')).join(' · ')}</p><p>Первые две позиции принимают больше атак. Лучники могут доставать заднюю линию. Бой идёт автоматически.</p></details>
 </section>`;
}
function lineupPicker(){
 const positions=formationSlots(s),current=positions[lineupSlot];
 const available=sortMonsters(ownedIDs().filter(id=>Object.hasOwn(s.owned,id)&&matches(lineupQuery,monsterName(id))),s.owned,levelSort,s.stars,s.lineage);
 lineupPage=Math.min(lineupPage,Math.max(0,Math.ceil(available.length/12)-1));
 return `<section class="pane lineup-picker"><div class="pane-heading"><div><h2 id="dialog-title">Позиция ${lineupSlot+1}</h2><p>${front(lineupSlot)?'Передняя линия':'Задняя линия'} · ${current?monsterName(current):'Свободно'}</p></div>${closeButton()}</div>
 ${search('lineup',lineupQuery,'Поиск своих монстров')}
 ${current&&teamRoster(s).length>1?cmd('Освободить позицию','lineup-remove','secondary'):''}
 <div class="lineup-pick-list">${available.slice(lineupPage*12,(lineupPage+1)*12).map(id=>{
  const i=positions.indexOf(id);
  const action=i<0?(current?'Заменить':'Выставить'):i===lineupSlot?'Уже здесь':(current?'Поменять с ':'Переместить с ')+(i+1);
  return cmd(pet(id)+`<span><strong>${monsterName(id)}</strong><small>${eOf(id)[0]} · ${className(classOf(id))} · ур. ${s.owned[id]+1} · ${starsOf(s,id)}★</small></span><b>${action}</b>`,'lineup-assign:'+id,'secondary lineup-choice',i===lineupSlot);
 }).join('')||'<p>Монстры по этому запросу не найдены.</p>'}</div>${paginate('lineup',lineupPage,available.length,12)}</section>`;
}
function placePicker(){
 const positions=formationSlots(s);
 return `<section class="pane lineup-picker"><div class="pane-heading"><div><h2 id="dialog-title">Куда поставить ${monsterName(inspected)}?</h2><p>При выборе занятой позиции бойцы поменяются местами или новый боец заменит текущего.</p></div>${closeButton()}</div>
 <div class="lineup-pick-list">${positions.map((id,i)=>cmd(`<span><strong>${placeName(i)}</strong><small>${id?monsterName(id):'Свободно'}</small></span><b>${id===inspected?'Здесь':id?'Заменить':'Выставить'}</b>`,'lineup-place:'+i,'secondary lineup-choice',id===inspected)).join('')}</div></section>`;
}
function enemyDossier(){
 const level=levelAt(selected);
 const f=enemyPreview(level?.id).find(x=>x.index===enemyIndex);
 if(!f)return `<section class="pane"><div class="pane-heading"><h2 id="dialog-title">Соперник</h2>${closeButton()}</div></section>`;
 const key=f.role??classOf(f.id);
 const statIcons=['strength','wing','brain','clover','heart'],statColors=['#ffd037','#42cfff','#c978fc','#72e150','#ff89ae'];
 return `<section class="pane dossier rival-dossier"><div class="pane-heading"><div><h2 id="dialog-title">${monsterName(f.id,false)}</h2><span class="pill">${f.mega?'Мегабосс':'Соперник'} · ур. ${f.rank+1} · ${f.stars}★ · ${f.maxHp} ОЗ</span></div>${closeButton()}</div>
 <p class="species-role">${kind(f.id)} ${classPill(key)} <span class="pill">${f.mega?'Один против отряда':placeName(f.index)}</span></p>
 <div class="specimen"><div class="dossier-art">${pet(f.id,null,{})}</div><div class="genes">${stats.map((name,i)=>`<div style="--stat:${statColors[i]}"><span>${dexGlyph(statIcons[i])}<b>${name}</b></span><div class="statbar"><b style="width:${Math.min(100,f.g[i]/42*100)}%"></b></div><strong>${f.g[i]}</strong></div>`).join('')}</div></div>
 ${f.mega?megaBrief(f):f.trait&&level.bossNote?`<p class="route-discovery"><strong>Способность босса:</strong> ${level.bossNote}</p>`:''}
 ${f.mega?`<div class="ability-card"><strong>${fighterAbility(f).name}</strong><span>${fighterAbility(f).description}</span></div>`:abilityCard(key)}${counterDetails(f.id,key)}</section>`;
}
const dexTabs=()=>`<div class="dex-tabs" role="group" aria-label="Разделы коллекции">
 ${[['species','Виды','team'],['book','Книга рецептов','dex']].map(([key,title,icon])=>cmd(glyph(icon)+title,'dex-view:'+key,'secondary',false,`aria-pressed="${dexView===key}"`)).join('')}</div>`;
const hiddenMutationArt=`<svg viewBox="0 0 96 76" class="recipe-silhouette" aria-hidden="true"><path d="M25 29 18 11q-1-3 3-2l22 10q5-2 10 0L75 9q4-1 3 2l-7 18q11 11 8 24-2 13-22 14h-5q-5 5-10 0-19 2-23-8-10 4-15-2-2-3 3-3 8 0 11-7 0-12 7-18Z"/><text x="49" y="52" text-anchor="middle">?</text></svg>`;
function renderRecipeBook(){
 const {opened,hidden}=recipeBook(s.owned,s.soldSpecies),size=10;
 const ownedCount=catalogueRows.filter(id=>speciesDiscovered(s,id)).length;
 const projects=availableProjects(s);
 const items=bookFilter==='ready'?projects:bookFilter==='opened'?opened:bookFilter==='hidden'?hidden:[...opened,...hidden];
 bookPage=Math.min(bookPage,Math.max(0,Math.ceil(items.length/size)-1));
 const portrait=(id,result=false)=>{
  const label=monsterName(id,false),body=pet(id,null,{})+`<strong>${label}</strong>`;
  return result?cmd(body,'inspect:'+(speciesRepresentative(s.owned,id)??id),'recipe-species recipe-result rarity-'+creatureRarity(id),false,`aria-label="Карточка гибрида: ${label}" aria-haspopup="dialog"`):`<div class="recipe-species">${body}</div>`;
 };
 return `<section class="pane recipe-book"><div class="collection-crest"><h1>${glyph('dex')} Книга рецептов</h1><span class="pill" aria-label="Открыто ${ownedCount} из ${catalogueRows.length}">${ownedCount} / ${catalogueRows.length}</span></div>
 ${dexTabs()}
 <div class="recipe-discovery-guide"><p class="recipe-book-intro">Открытые рецепты показывают родителей. Для скрытых можно подобрать пару в лаборатории, не раскрывая результат.</p>
 ${cmd(glyph('lab')+' Найти пару','book-find-partner','secondary recipe-find-partner',pending,'aria-haspopup="dialog"')}</div>
 <div class="recipe-filters" role="group" aria-label="Статус рецепта">${[['all','Все'],['opened','Открытые'],['hidden','Скрытые'],['ready','Есть родители']].map(([key,label])=>cmd(label,'book-filter:'+key,'secondary',false,`aria-pressed="${key===bookFilter}"`)).join('')}</div>
 <div class="recipe-book-grid">${items.slice(bookPage*size,(bookPage+1)*size).map(entry=>entry.guide?
   `<article class="recipe-book-card recipe-project">${portrait(entry.a)}<span aria-hidden="true">+</span>${portrait(entry.b)}${hiddenMutationArt}
    <div><strong>${chanceLabels[entry.tier]}</strong><p>${coins(entry.gold,entry.cost)}</p><small>${entry.missingGold||entry.missingDna?'Не хватает: '+[entry.missingGold?entry.missingGold+' монет':'',entry.missingDna?entry.missingDna+' ДНК':''].filter(Boolean).join(' и '):'Ресурсов хватает'}</small></div>
    ${cmd('Поставить родителей','book-load:'+entry.a+':'+entry.b,'secondary',pending)}</article>`:entry.opened?
   `<article class="recipe-book-card recipe-book-open">${portrait(entry.a)}<span class="recipe-sign" aria-hidden="true">+</span>${portrait(entry.b)}<span class="recipe-sign recipe-arrow" aria-hidden="true">→</span>${portrait(entry.out,true)}</article>`:
   `<article class="recipe-book-card recipe-book-hidden" aria-label="Неизвестная мутация">${hiddenMutationArt}<span>Неизвестная мутация</span></article>`).join('')||'<p class="recipe-empty">Здесь пока нет рецептов.</p>'}</div>
 ${paginate('book',bookPage,items.length,size)}</section>`;
}
function roster(teamMode){
 if(!teamMode&&dexView==='book')return renderRecipeBook();
 const filters=Object.entries(rareName).map(([id,label])=>cmd(`${id==='legend'?'♛ ':id==='all'?'':'<i></i>'}${label}`,'filter:'+id,'filter rarity-'+id+' '+(filter===id?'on':''),false,`aria-pressed="${filter===id}"`)).join('');
 const collected=new Map();for(const id of ownedIDs()){const species=speciesOf(id);if(!collected.has(species)||id===species)collected.set(species,id)}
 const show=sortMonsters((teamMode?ownedIDs():ids.map(id=>collected.get(id)??id)).filter(id=>{const mine=Object.hasOwn(s.owned,id);return (!teamMode||mine)&&
  (teamMode||dexStatus==='all'||(dexStatus==='owned')===speciesDiscovered(s,id))&&(filter==='all'||creatureRarity(id)===filter)&&matches(dexQuery,monsterName(id))}),s.owned,dexSort,s.stars,s.lineage);
 dexPage=Math.min(dexPage,Math.max(0,Math.ceil(show.length/24)-1));
 return `${teamMode?formationEditor():''}
 <div class="collection-layout ${teamMode?'team-mode':'reference-dex'}">
 <section class="dex-panel pane"><div class="collection-crest"><h1>${glyph('team')}${teamMode?'Твои монстры':'Коллекция'}</h1><span class="pill">${teamMode?ownedIDs().length:new Set([...collected.keys(),...Object.keys(s.soldSpecies)]).size+'/'+ids.length}</span></div>
 ${teamMode?'':dexTabs()}
 ${search('dex',dexQuery,'Поиск по имени монстра')}
 <div class="filters">${filters}</div>
 <div class="dex-controls"><label class="dex-status">Сортировка <select aria-label="Сортировка монстров" data-dex-sort>${sortOptions(dexSort)}</select></label>
 ${teamMode?'':`<label class="dex-status">Статус <select aria-label="Статус в коллекции" data-dex-status>${[['all','Все'],['owned','Открыты'],['missing','Не открыты']].map(([key,label])=>option(key,label,dexStatus)).join('')}</select></label>`}</div>
 <div class="card-grid">${show.length?show.slice(dexPage*24,(dexPage+1)*24).map(id=>rarityCard(id,'inspect:'+id,overlay==='monster'&&inspected===id,statCaption(id,dexSort)??(teamMode?'Ур. '+(s.owned[id]+1):!Object.hasOwn(s.owned,id)&&speciesDiscovered(s,id)?'Нет экземпляров':null),!speciesDiscovered(s,id),0,teamMode)).join(''):'<p>По этим фильтрам монстров нет.</p>'}</div>${paginate('dex',dexPage,show.length,24)}</section></div>`;
}
function trainingPanel(id,team){
 const t=trainingPlan(s,id,trainingMode);
 const text=t.reason==='cap'?'Предел капсулы. Улучши её в лаборатории.':
  t.reason==='limit'?'Капсула позволяет поднять ещё уровней: '+t.room+'.':
  t.reason==='funds'?'Не хватает: '+[t.missing[0]?t.missing[0]+' монет':'',t.missing[1]?t.missing[1]+' ДНК':''].filter(Boolean).join(' и ')+'.':
  'После тренировки: ур. '+(s.owned[id]+1+t.count)+'.';
 const price=t.count&&t.reason!=='cap'&&t.reason!=='limit';
 return `<section class="training-panel" aria-label="Тренировка и команда">
 <div class="training-main">${countToggle('Уровней за раз',trainingMode,'train-mode')}
 ${cmd(price?trainingCost(t.count,t.gold,t.dna):'Тренировка','train',(t.ready?'gel lime upgrade-ready':'secondary')+' train-action',!t.ready,price?`aria-label="Тренировать +${t.count}: ${t.gold} монет и ${t.dna} ДНК"`:'')}</div>
 <small class="training-hint" aria-live="polite">${text}</small>
 <div class="training-team">${team.includes(id)?cmd('Убрать из команды','choose','secondary',team.length===1):''}${cmd(team.includes(id)?'Сменить позицию':'В команду','open-place','secondary',false,'aria-haspopup="dialog"')}</div></section>`;
}
const starRating=n=>`<span class="star-rating" aria-label="Звёзды: ${n} из ${maxStars}"><b aria-hidden="true">${'★'.repeat(n)}</b><span aria-hidden="true">${'☆'.repeat(maxStars-n)}</span></span>`;
function starBar(id){
 const n=starsOf(s,id),available=starMaterials(s,id).length,price=starQuote(s,id),frag=fragmentsQuote(s,id);
 const hint=n===maxStars?'Максимум':!price?.unlocked?'Нужен репликатор ур. '+price.requiredLab:frag?`Фрагменты: ${frag.available} / ${frag.need}`:available?'Повышение до '+(n+1)+'★':'Нужен такой же экземпляр с '+n+'★';
 return `<div class="star-bar"><div>${starRating(n)}<small>${hint}</small></div>
 ${n<maxStars?cmd('Повысить звезду','open-stars',frag?.ready||available&&price?.affordable&&price.unlocked?'gel gold-btn':'secondary',false,'aria-haspopup="dialog"'):''}</div>`;
}
function starDossier(){
 const n=starsOf(s,inspected),candidates=starMaterials(s,inspected),team=teamRoster(s),selected=candidates.includes(starMaterial)?starMaterial:null;
 const price=starQuote(s,inspected),fragment=fragmentsQuote(s,inspected),bonus=starBonusPercent(creatureRarity(inspected));
 const maxPage=Math.max(0,Math.ceil(candidates.length/12)-1);starPage=Math.min(starPage,maxPage);
 const level=s.owned[inspected]+1,current=genes(inspected,level-1,s.owned,n,s.lineage),next=genes(inspected,0,s.owned,n+1,s.lineage);
 return `<section class="pane star-dossier"><div class="pane-heading"><div><h2 id="dialog-title">Повышение звезды</h2><p>${monsterName(inspected)} · ${n}★ → ${n+1}★</p></div>${closeButton()}</div>
 <p><strong>Уровень: ${level} → 1.</strong> Внешность сохранится, но монстра нужно заново тренировать. При объединении второй экземпляр с ${n}★ исчезнет.</p>
 <p>Каждая новая звезда добавляет <strong>+${bonus}%</strong> к характеристикам монстра с 1★ на том же уровне.</p>
 ${price?`<p>Стоимость: ${coins(price.gold,price.dna)} <small>Только заработанные монеты и ДНК.</small></p>${!price.affordable?`<p class="star-warning" role="status">Не хватает: ${[price.missingGold?price.missingGold+' монет':'',price.missingDna?price.missingDna+' ДНК':''].filter(Boolean).join(' и ')}.</p>`:''}`:''}
 <dl class="star-stat-preview">${stats.map((name,i)=>`<div><dt>${name}</dt><dd>${current[i]} → <b class="${next[i]<current[i]?'stat-drop':''}">${next[i]}</b></dd></div>`).join('')}</dl>
 ${fragment?`<aside class="star-fragments"><h3>Фрагменты мегабоссов · ${fragment.available} / ${fragment.need}</h3>
 <p>${fragment.unlocked?'Фрагменты заменяют копию. Монеты и ДНК всё равно нужны.':'Нужен репликатор 100-го уровня. Фрагменты можно копить заранее.'}</p>
 <small>Один за первую победу на каждой 25-й экспедиции. Повторы не считаются.</small>
 ${cmd('Повысить за фрагменты · '+(n+1)+'★','star-fragment','gel gold-btn',!fragment.ready)}</aside>`:''}
 <h3>Какой экземпляр объединить?</h3>
 ${candidates.length?'':'<p>Пока нет второго монстра с такой же звездой.</p>'}
 <div class="lineup-pick-list">${candidates.slice(starPage*12,(starPage+1)*12).map(id=>cmd(pet(id)+`<span><strong>${monsterName(id)}</strong><small>Ур. ${s.owned[id]+1}${team.includes(id)?' · В команде':''}${s.favorites.includes(id)?' · Избранное':''}</small></span><b>${n}★</b>`,'star-material:'+id,'secondary lineup-choice',false,`aria-pressed="${selected===id}"`)).join('')}</div>
 ${paginate('stars',starPage,candidates.length,12)}
 ${selected?`<p class="star-warning" role="status">Будет потрачен ${monsterName(selected)}, ур. ${s.owned[selected]+1}.${team.includes(selected)?' Его позиция в команде изменится.':''}</p>`:''}
 <div class="star-actions">${cmd('Назад к карточке','star-back','secondary')}${cmd('Объединить · '+(n+1)+'★','star-merge','gel gold-btn',!selected||!price?.affordable||!price.unlocked)}</div></section>`;
}
const saleNotes={team:'Сначала убери монстра из команды.',favorite:'Сначала убери монстра из избранного.',starter:'Последний экземпляр стартового вида продавать нельзя.',wallet:'Кошелёк заполнен.'};
function saleAction(id){
 const sale=monsterSale(s,id);
 if(!sale)return '';
 return `<div class="sale-action">${cmd('Продать · '+glyph('gold')+' '+sale.price,'sale-open','secondary',!sale.ready,'aria-label="Продать за '+sale.price+' монет" aria-haspopup="dialog"')}${sale.reason?`<small>${saleNotes[sale.reason]}</small>`:''}</div>`;
}
function saleDossier(){
 const sale=monsterSale(s,inspected);
 if(!sale)return monsterDossier();
 return `<section class="pane sale-dossier"><div class="pane-heading"><h2 id="dialog-title">Продать монстра?</h2>${closeButton()}</div>
 <div class="sale-cast">${pet(inspected)}<div><strong>${monsterName(inspected)}</strong><small>Ур. ${s.owned[inspected]+1} · ${starsOf(s,inspected)}★</small></div></div>
 <p>Получишь ${glyph('gold')} <strong>${sale.price} монет</strong>. Экземпляр и его прокачка исчезнут, но вид останется в коллекции.</p>
 ${sale.reason?`<p class="star-warning">${saleNotes[sale.reason]}</p>`:''}
 <div class="star-actions">${cmd('Отмена','sale-back','secondary')}${cmd('Продать за '+sale.price+' монет','sale-confirm','gel gold-btn',!sale.ready)}</div>
 </section>`;
}
function monsterDossier(){
 const mine=Object.hasOwn(s.owned,inspected),r=s.owned[inspected]??0,g=genes(inspected,r,mine?s.owned:null,starsOf(s,inspected),s.lineage),team=teamRoster(s);
 const statIcons=['strength','wing','brain','clover','heart'],statColors=['#ffd037','#42cfff','#c978fc','#72e150','#ff89ae'];
 const hybridRecipe=byResult.get(speciesOf(inspected));
 const look=s.appearance[inspected]??{};
 const favor=s.favorites.includes(inspected);
 const [tintLabel,tintIcon,tintOptions]=parts.tint;
 const lineupPosition=page==='team'&&returnFocus.includes('data-card-source="lineup"')?formationSlots(s).indexOf(inspected):-1;
 const currentTint=look.tint??0;
 const tintButtons=['Оригинал',...tintOptions].map((name,i)=>{
  const level=lookLevels.tint[i],locked=!mine||r+1<level;
  const swatch=`<span style="background:${i?tint[i]:'#e4e6f5'}"></span>`;
  return cmd(swatch+(locked?`<small class="option-gate">${level}</small>`:''),`look:tint:${i}`,`look-option ${currentTint===i?'on':''} swatch look-${i}`,locked,`title="${name+(locked?' · ур. '+level:'')}" aria-label="${tintLabel}: ${name+(locked?', с уровня '+level:'')}" aria-pressed="${currentTint===i}"`);
 }).join('');
 const appearance=`<div class="dress-row"><b>${dexGlyph(tintIcon)} ${tintLabel}</b><div>${tintButtons}</div></div>`;
 const effects=Object.entries(supportLooks).map(([id,{name,cost,description}])=>{
   const access=effectOwned(inspected,id),active=shownStyle(inspected)===id,preview=peek===id;
   const available=canOpenLook(cost);
   return `<div class="effect-item effect-${id} ${active||preview?'on':''}">${cmd(pet(inspected,id)+`<strong>${name}</strong>`,'preview:'+id,'effect-preview',false,`aria-label="Посмотреть: ${name}" title="${description}" aria-pressed="${preview}"`)}
   ${cmd(active?'Убрать':access?'Применить':glyph('spark')+' '+cost,'effect:'+id,'effect-buy',!mine||(!access&&!available),`aria-label="${active?'Убрать':access?'Применить':'Открыть за '+cost+' искр'}: ${name}"`)}</div>`;
 }).join('');
 const favourite=cmd(glyph('star'),'favorite','favorite '+(favor?'on':''),!mine,`title="${favor?'Убрать из избранного':'В избранное'}" aria-label="Избранное" aria-pressed="${favor}"`);
 return `<section class="pane dossier" id="specimen-sheet"><div class="pane-heading"><div><h2 id="dialog-title">${dexGlyph('shine')}${monsterName(inspected)}</h2><span class="pill rarity-${creatureRarity(inspected)}">${badge(inspected)}${mine?' · Ур. '+(r+1):''}</span></div><div class="dossier-tools">${favourite}${closeButton()}</div></div>
 ${lineupPosition>=0?`<div class="dossier-lineup-return"><span>${placeName(lineupPosition)}</span>${cmd('К позиции '+(lineupPosition+1),'close-overlay','secondary')}</div>`:''}
 ${mine?starBar(inspected)+trainingPanel(inspected,team)+saleAction(inspected):!hybridRecipe&&speciesStage.has(inspected)&&s.next>speciesStage.get(inspected)?`<div class="training-team">${cmd('Исследовать · '+researchCost(inspected)+' ДНК','research:'+inspected,'gel gold-btn',s.dna<researchCost(inspected))}</div>`:''}
 <p class="species-role">${kind(inspected)} ${classPill(classOf(inspected))}</p>
 <div class="specimen"><div class="dossier-art">${pet(inspected,peek??shownStyle(inspected))}</div><div class="genes">${stats.map((x,i)=>`<div style="--stat:${statColors[i]}"><span>${dexGlyph(statIcons[i])}<b>${x}</b></span><div class="statbar"><b style="width:${Math.min(100,g[i]/42*100)}%"></b></div><strong>${g[i]}</strong></div>`).join('')}</div></div>
 ${abilityCard(classOf(inspected))}
 ${mine&&s.next>25?monsterModulePanel(inspected):''}
 <details class="stat-help"><summary>Как атрибуты работают в бою</summary>${counterDetails(inspected)}<p>Гибриды получают бонус от самого высокого уровня родительских видов. Продажа и повышение звёзд этот бонус не уменьшают.</p><dl>${statNotes.map((note,i)=>`<div><dt>${stats[i]}</dt><dd>${note}</dd></div>`).join('')}</dl></details>
 <div class="detail-tabs">${cmd(dexGlyph('brush')+' Внешность','detail:appearance','filter appearance-tab '+(detail==='appearance'?'on':''),false,`aria-pressed="${detail==='appearance'}"`)}
 ${cmd(dexGlyph('shine')+' Эффекты','detail:effects','filter effects-tab '+(detail==='effects'?'on':''),false,`aria-pressed="${detail==='effects'}"`)}</div>
 <p class="dress-note">${detail==='effects'?'Нажми на эффект, чтобы увидеть анимацию на монстре. Примерка бесплатна.':'Окрас бесплатный. Новые цвета открываются с уровнем монстра.'}</p>
 <div class="designer ${detail==='effects'?'show-effects':''}"><div class="appearance-panel">${appearance}</div><div class="effects-panel"><div class="effects">${effects}</div></div></div>
 <footer class="dex-foot"><p>${mine?creatureInfo(inspected)[3]:unlockText(inspected)}</p></footer></section>`;
}
function walletDialog(){
 const row=(id,label,amount)=>{
  const reserve=supply(s,id);
  return `<div class="wallet-detail-row"><span>${glyph(id)} ${label}</span><strong>${exactResource(amount+reserve)}</strong>${reserve?`<small>Из них запас на улучшения: ${exactResource(reserve)}</small>`:''}</div>`;
 };
 return `<section class="pane wallet-dossier"><div class="pane-heading"><h2 id="dialog-title">Ресурсы</h2>${closeButton()}</div>${row('gold','Монеты',s.gold)}${row('dna','ДНК',s.dna)}</section>`;
}
function audioDialog(){
 const switcher=(label,kind,enabled)=>cmd(`<span>${label}</span><b>${enabled?'Вкл':'Выкл'}</b>`,kind,'secondary audio-switch',false,`role="switch" aria-label="${label}" aria-checked="${enabled}"`);
 return `<section class="pane audio-dossier"><div class="pane-heading"><h2 id="dialog-title">Музыка и звуки</h2>${closeButton()}</div>
 <div class="audio-switches">${switcher('Музыка','audio-music',s.music)}${switcher('Звуки игры','audio-sfx',s.sound)}</div></section>`;
}
const closeButton=()=>cmd('×','close-overlay','dialog-close',false,'aria-label="Закрыть окно"');
function renderDialog(){
 if(!overlay)return;
 const opened=dialog.open;
 const pos=opened?dialog.scrollTop:0;
 const kept=opened?[...dialog.querySelectorAll('.stat-help[open],.monster-module[open]')].map(x=>x.classList.contains('stat-help')?'.stat-help':'.monster-module'):[];
 const focused=opened&&dialog.contains(document.activeElement)?document.activeElement?.dataset.cmd:null;
 dialog.dataset.kind=overlay;
 dialog.innerHTML=(overlay==='lab'?labUpgrade():overlay==='parent'?parentPicker():overlay==='lineup'?lineupPicker():overlay==='preset'?presetSaveDialog():overlay==='modules'?modulesDialog():overlay==='place'?placePicker():overlay==='enemy'?enemyDossier():overlay==='raid'?raidDialog():overlay==='raid-result'?raidResultDialog():overlay==='audio'?audioDialog():overlay==='wallet'?walletDialog():overlay==='odds'?mutationOdds():overlay==='stars'?starDossier():overlay==='sale'?saleDossier():monsterDossier())+'<div class="dialog-toast" role="status" aria-live="polite"></div>';
 if(!opened){
   dialog.showModal();
   document.documentElement.classList.add('overlay-open');
 }
 for(const selector of kept){const details=dialog.querySelector(selector);if(details)details.open=true}
 dialog.scrollTop=pos;
 const active=focused?dialog.querySelector('[data-cmd="'+CSS.escape(focused)+'"]:not(:disabled)'):null;
 if(!opened||focused)(active??dialog.querySelector('.dialog-close'))?.focus({preventScroll:true});
}
function openOverlay(kind,trigger){
 returnFocus=trigger?.dataset.cmd?'[data-cmd="'+CSS.escape(trigger.dataset.cmd)+'"]'+(trigger.dataset.cardSource?'[data-card-source="'+CSS.escape(trigger.dataset.cardSource)+'"]':''):'';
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
 (selector?document.querySelector(selector+':not(:disabled)')??stage:stage)?.focus({preventScroll:true});
}
dialog.addEventListener('cancel',e=>{e.preventDefault();cue('close');dismissOverlay()});
dialog.addEventListener('click',e=>{if(e.target===dialog){cue('close');dismissOverlay()}});
function supporterShop(){
 const external=funding.mode==='live', playable=external&&funding.wallet&&!funding.pending&&!adBusy&&!supportLoading;
 const disabledNote=usingTestSparks()?'Тестовый баланс. Искры можно тратить на эффекты; реальные деньги не списываются.':supportLoading?'Проверяем доступность покупок…':funding.pending?'Есть платёж, который ещё не отображается на балансе. Обнови кошелёк.':external&&funding.needsAuth?'Войди через Пикабу, чтобы открыть кошелёк.':external&&funding.wallet?'Цена указана в рублях. Оплата открывается в Пикабу.':'Реальные покупки пока не подключены. Доступен просмотр эффектов.';
 const offer=(id,label,picture,i)=>{
   const price=funding.products[id], available=playable&&Number.isSafeInteger(price);
   const formatted=external&&price?new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:2,minimumFractionDigits:0}).format(price/100):'Недоступно';
   return `<article class="shop-pack pack-${i}"><div class="support-gem" aria-hidden="true">${glyph(picture)}</div><div><h3>${label}</h3></div>
    ${cmd(available?'Купить · '+formatted:formatted,'support-buy:'+id,'gel gold-btn',!available,`aria-label="${available?'Купить '+label+' за '+formatted:label+': покупка недоступна'}"`)}</article>`;
 };
 const packList=Object.entries(supportPacks).map(([id,n],i)=>offer(id,n+' искр','spark',i)).join('');
 const supplies=Object.entries(supporterSupplies).map(([id,v],i)=>offer(id,v.name,v.gold?'gold':'dna',i)).join('');
 const styles=Object.entries(supportLooks).map(([id,x])=>{
  const has=ownsLook(id), active=has&&shownStyle(s.active)===id;
  return `<article class="support-effect"><div class="support-preview">${pet('catdragon',id,{})}</div><div><h3>${x.name}</h3><small>${x.description}</small></div>
  ${has?cmd(active?'Снять эффект':'Применить','support-equip:'+id,'secondary',adBusy):cmd(glyph('spark')+' '+x.cost+' искр','support-look:'+id,'secondary',usingTestSparks()?!canOpenLook(x.cost):!playable||!canOpenLook(x.cost),`aria-label="Открыть ${x.name} за ${x.cost} искр"`)}</article>`;
 }).join('');
 return `<section class="pane support-head"><div class="pane-heading"><h2>${usingTestSparks()?'Тестовые искры':'Искры поддержки'}</h2><span class="pill support-balance" aria-label="Баланс искр">${glyph('spark')}${sparkBalance()}</span></div>
 <p>За искры открывается внешность. Монеты и ДНК продаются отдельными наборами для улучшений и тренировок.</p><p class="support-state">${disabledNote}</p>
 
 ${external&&funding.needsAuth?cmd('Войти через Пикабу','support-auth','secondary',adBusy||supportLoading):external?cmd('Обновить кошелёк','support-sync','secondary',adBusy||supportLoading):''}</section>
 <div class="shop-packs support-packs" aria-label="Пакеты искр">${packList}</div>
 <section class="pane support-resource"><h2>Монеты и ДНК</h2><p>Купленные ресурсы идут на тренировки, лабораторию и снаряжение для экспедиций, не на случайные скрещивания. Запас этого сохранения: ${supply(s,'gold')} монет · ${supply(s,'dna')} ДНК.</p><div class="shop-packs" aria-label="Наборы ресурсов">${supplies}</div></section>
 <section class="pane support-cosmetics"><h2>Эффекты за искры</h2><div class="support-list">${styles}</div></section>`;
}
async function refreshSupport(){
 if(!supportClient||supportLoading||adBusy)return;
 supportAttempted=true;supportLoading=true;if(page==='shop'&&shopTab==='support')render();
 try{funding=await supportClient.refresh();syncedWallet()}
 finally{supportLoading=false;if(page==='shop'&&shopTab==='support'||dialog.open)render();else{showBalance('sparks',sparkBalance());showBalance('gold',s.gold+supply(s,'gold'));showBalance('dna',s.dna+supply(s,'dna'))}}
}
async function supportAction(action,id,monster=null){
 if(adBusy||supportLoading||!supportClient||funding.mode!=='live')return;
 let message="";adBusy=true;syncFxPause();clearTimeout(timer);
 render();
 try{
  if(action==='auth'){if(typeof sdk.auth?.openAuthDialog==='function')await sdk.auth.openAuthDialog();funding=await supportClient.refresh();syncedWallet()}
  else if(action==='buy'){
   const result=await supportClient.buy(id);
   if(result==='credited'){syncedWallet();message='Набор начислен'}
   else if(result==='pending')message='Платёж принят. Начисление можно проверить в кошельке.';
   else if(result!=='closed')message='Покупка сейчас недоступна';
  }else if(await supportClient.spend(id)){
   if(monster)applyEffect(monster,id,false);
   message='Эффект открыт';
  }else message='Эффект пока не открыт';
 }catch{message='Сейчас Пикабу недоступен'}
 finally{adBusy=false;render();if(message){toast(message);cue(message==='Набор начислен'||message==='Эффект открыт'?'collect':'tap')}runBattle()}
}
function applyEffect(id,style,toggle=true){
 if(!Object.hasOwn(s.owned,id)||!effectOwned(id,style))return false;
 if(toggle&&shownStyle(id)===style)delete s.styles[id];else s.styles[id]=style;
 peek=null;save();return true;
}
function vipShop(){
 const owned=hasVIP(s);
 return `<section class="pane vip-shop"><div class="vip-card-mark" aria-hidden="true">VIP</div>
 <div><h2>VIP-ускорение</h2><p>Открывает скорости 3×, 4× и 5× навсегда. Не меняет силу команды, награды и расход энергии относительно 2×.</p>
 ${owned?'<span class="pill">VIP активен</span>':`<small>Твой запас: ${s.gems} из ${vipPrice} кристаллов. Кристаллы дают за первую победу над боссом.</small>`}</div>
 ${owned?'':cmd(glyph('gem')+' Купить за '+vipPrice+' кристаллов','buy-vip','gel gold-btn',s.gems<vipPrice)}</section>`;
}
function shop(){
 const access=adAllowance(s), now=Date.now(), wait=Math.max(access.wait,adBlockedUntil-now);
 clearTimeout(adTimer);
 if(supportsRewarded(sdk)&&wait>0&&access.remaining&&!adBusy)adTimer=setTimeout(()=>{if(page==='shop')render()},Math.min(wait+50,15000));
 const canAd=supportsRewarded(sdk)&&access.remaining>0&&!adBusy&&wait===0&&s.dna+adDNA<=resourceCap;
 const samples=[...speciesStage].filter(([id])=>!speciesRepresentative(s.owned,id));
 const available=samples.filter(([,n])=>s.next>n);
 const tabs=`<div class="shop-tabs" role="group" aria-label="Разделы магазина">${[['dna','Запасы ДНК','dna'],['samples','Образцы · '+available.length,'paw'],['vip','VIP','gem'],['support','Поддержать','spark']].map(([k,name,icon])=>cmd(glyph(icon)+name,'shop-tab:'+k,'filter '+(shopTab===k?'on':''),false,`aria-pressed="${shopTab===k}"`)).join('')}</div>`;
 const dnaOptions=`<div class="dna-bulk" role="group" aria-label="Количество комплектов ДНК">${dnaPackModes.map(mode=>cmd(mode==='max'?'Макс':mode+'×','dna-mode:'+mode,'secondary',false,`aria-pressed="${dnaMode===mode}"`)).join('')}</div>`;
 const cards=Object.entries(dnaPacks).map(([id,p],i)=>{
  const q=dnaPackQuote(s,id,dnaMode);
  return `<article class="shop-pack pack-${i}">
  <div class="pack-vessel" aria-hidden="true">${glyph('dna')}</div>
  <div class="shop-card-copy"><h3>${p.name}</h3><strong>+${q.ready?q.dna:p.dna} ДНК</strong><small>${q.locked?'После экспедиции '+p.stage:q.ready?q.count+' компл. · за игровые монеты':'Не хватает монет или места'}</small></div>
  ${cmd(glyph('gold')+' '+(q.ready?q.gold:p.gold)+' монет','buy-dna:'+id,'gel gold-btn',!q.ready,`aria-label="Купить ${q.ready?q.dna:p.dna} ДНК за ${q.ready?q.gold:p.gold} монет"`)}</article>`;
 }).join('');
 const adNote=!supportsRewarded(sdk)?'Видео доступно только внутри Пикабу Игр, когда площадка может его показать.':!access.remaining?'Лимит за 24 часа исчерпан. ДНК можно заработать в бою.':wait>0?'Следующий просмотр будет доступен чуть позже.':`Осталось просмотров за 24 часа: ${access.remaining}.`;
 if(shopTab==='vip')return `<div class="shop-head">${screen('chest','Магазин лаборатории','Ускорение боёв за игровые кристаллы.')}</div>${tabs}${vipShop()}`;
 if(shopTab==='support')return `<div class="shop-head">${screen('chest','Магазин лаборатории','ДНК, образцы и оформление от лаборатории.')}</div>${tabs}${supporterShop()}`;
 return `<div class="shop-head">${screen('chest','Магазин лаборатории','Обменивай игровые монеты на ДНК.')}</div>${tabs}
 ${shopTab==='dna'?`<div class="shop-shelf-heading"><h2>Комплекты ДНК</h2>${dnaOptions}</div><section class="shop-packs" aria-label="Комплекты ДНК">${cards}</section>
  <section class="shop-packs shop-services" aria-label="Другие способы получить ресурсы">
  <article class="shop-pack shop-service"><div class="shop-service-mark video-art" aria-hidden="true">▶</div><div class="shop-card-copy"><h3>+${adDNA} ДНК за видео</h3><small>${adNote}</small></div>
  ${cmd(adBusy?'Открываем видео…':'Смотреть рекламу','reward-ad','gel lime',!canAd)}</article>
  <article class="shop-pack shop-service shop-exchange"><div class="shop-service-mark" aria-hidden="true">${glyph('gem')}</div><div class="shop-card-copy"><h3>Обмен кристаллов</h3><small>За 1 кристалл можно получить 12 ДНК.</small></div>${cmd(glyph('gem')+' 1 за 12 ДНК','crystal-dna','secondary',s.gems<1||s.dna>(resourceCap-12))}</article>
  </section>`:""}`;
}
async function watchAd(){
 const allow=adAllowance(s);
 if(adBusy||!supportsRewarded(sdk)||!allow.remaining||allow.wait||Date.now()<adBlockedUntil||s.dna+adDNA>resourceCap)return;
 adBusy=true;clearTimeout(timer);let rewarded=false;
 render();
 try{
  const result=await playRewarded(sdk);
  if(result==='rewarded'&&grantAdDNA(s)){rewarded=true;save();toast('Начислено '+adDNA+' ДНК')}
  else if(result==='closed')toast('Видео закрыто без награды');
  else{adBlockedUntil=Date.now()+30000;toast('Сейчас видео недоступно')}
 }finally{
  adBusy=false;
  render();if(rewarded)cue('collect');runBattle();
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
 if(p.deck[a]===p.deck[b]){p.done.add(a);p.done.add(b);p.open=[];cue('match');if(p.done.size===12&&!p.paid){p.paid=true;s.gold=Math.min(resourceCap,s.gold+24);s.dna=Math.min(resourceCap,s.dna+12);save();cue('collect')}}
 else{p.lock=true;setTimeout(()=>{if(puzzle!==p)return;p.open=[];p.lock=false;if(page==='puzzle')render()},590)}}
 render();
}
// Use a monotonic clock only while this tab is showing a running battle.
let energySegment=null,battleEnergySpent=0;
const activeBattle=()=>page==='battle'&&b&&!b.result;
const trackBattle=()=>{if(activeBattle()&&!b.weekly&&energySegment===null&&!document.hidden&&!adBusy)energySegment=performance.now()};
function accountBattleEnergy(stop=false){
 if(energySegment===null)return;
 const now=performance.now(),rate=paceEnergyRate(pace),used=Math.max(0,Math.floor((now-energySegment)*rate));
 if(stop||used){
   const charged=meteredBattleEnergyCost(used,battleEnergySpent);
   energySegment=stop?null:energySegment+used/rate;
   if(charged||stop){
    battleEnergySpent+=charged;
    drainBattleEnergy(s,charged);
    save();
   }
 }
}
const energyReady=()=>readBattleEnergy(s).ms>=minBattleEnergy;
function renderBattleEnergy(){
 const now=Date.now(),fighting=Boolean(activeBattle()&&!b.weekly),current=readBattleEnergy(s,now,fighting);
 const ms=Math.max(0,current.ms-(energySegment===null?0:meteredBattleEnergyCost(Math.floor(Math.max(0,performance.now()-energySegment)*paceEnergyRate(pace)),battleEnergySpent)));
 const hud=$('#wallet-energy'),value=$('#wallet-energy-count'),refill=$('#wallet-energy-next');
 const units=Math.floor(ms/1000),cap=maxBattleEnergy/1000,ttl=nextBattleEnergyUnitWait(s,now);
 const text=units+'/'+cap;
 const next=fighting?'В бою':units===cap?'Полная':'+1 · '+formatEnergyTime(ttl);
 if(value.textContent!==text||refill.textContent!==next){
  value.textContent=text;refill.textContent=next;
  hud.setAttribute('aria-label','Энергия экспедиций: '+units+' из '+cap+'. '+(fighting?'Пополнение после боя.':units===cap?'Полный запас.':'Следующая единица через '+Math.ceil(ttl/1000)+' сек.')+' Вне боя одна единица за '+energyRechargeRatio.toLocaleString('ru')+' сек., полный запас за час.');
 }
 hud.dataset.battle=String(fighting);
 hud.dataset.low=String(ms<minBattleEnergy);
 const fill=Math.floor(ms/maxBattleEnergy*1000)/10+'%';
 if(hud.style.getPropertyValue('--energy-fill')!==fill)hud.style.setProperty('--energy-fill',fill);
 const allowed=ms>=minBattleEnergy;
 const wait=!fighting&&!allowed?formatEnergyTime(nextBattleEnergyWait(s,now)):'';
 stage.querySelectorAll('[data-energy-entry]').forEach(x=>{x.disabled=!allowed;if(wait)x.title='До следующей экспедиции '+wait;else if(x.title)x.removeAttribute('title');});
 if(overlay==='raid'&&dialog.open){
  const plan=planRaid(s,raidLevel,raidMode,now);
  if(plan&&Number(dialog.querySelector('[data-raid-available]')?.dataset.raidAvailable)!==plan.available)renderDialog();
  else if(plan&&plan.count>0&&plan.count<=plan.available){
   const remaining=dialog.querySelector('[data-raid-remaining]'),label=raidEnergyLabel(plan.remaining);
   if(remaining&&remaining.textContent!==label)remaining.textContent=label;
  }
 }
}
function beginBattle(id){
 if(activeBattle())return;
 const encounter=newExpedition(s,id);if(!encounter)return;
 const advance=admitBattleEnergy(s);if(!advance){renderBattleEnergy();return}
 selected=id; b=encounter;reward=null;battleEnergySpent=advance;energySegment=document.hidden?null:performance.now()+advance/paceEnergyRate(pace);save();
 go('battle');cue('start');runBattle(850);
}
function beginWeekly(index){
 if(activeBattle())return;
 const encounter=newWeeklyFight(s,index);if(!encounter){render();return}
 b=encounter;reward=null;energySegment=null;weeklyPick=-1;
 go('battle');cue('start');runBattle(850);
}
function runBattle(delay=620){
 clearTimeout(timer);
 if(!activeBattle()||document.hidden||adBusy)return;
 trackBattle();
 timer=setTimeout(()=>{
   if(page!=='battle'||!b||document.hidden||adBusy)return;
   stepExpedition(b);accountBattleEnergy(Boolean(b.result));
   if(b.last&&!b.result)cue(b.last.kind);
   if(b.result){reward=(b.weekly?settleWeeklyFight(s,b):settleExpedition(s,b))??{gold:0,dna:0,unlock:[]};if(!b.weekly&&reward.first&&b.level.boss){reward.gems=Math.min(3,Math.max(0,999-s.gems));reward.capped||=reward.gems<3;s.gems+=reward.gems}save();syncGameAudio();cue(b.result)}
   render();runBattle(490);
 },delay/pace);
}
function syncFxPause(){document.body.toggleAttribute('data-fx-paused',document.hidden||adBusy)}
document.addEventListener('visibilitychange',()=>{syncFxPause();syncGameAudio();if(document.hidden){clearTimeout(timer);accountBattleEnergy(true)}else runBattle()});
window.addEventListener('pagehide',()=>{audioPageHidden=true;syncGameAudio();clearTimeout(timer);accountBattleEnergy(true)});
window.addEventListener('pageshow',ev=>{audioPageHidden=false;syncGameAudio();if(ev.persisted){runBattle();renderBattleEnergy()}});
setInterval(()=>{if(!document.hidden){renderBattleEnergy()}},500);
function go(next,route){
 if(page==='battle'&&next!=='battle'){
   clearTimeout(timer);accountBattleEnergy(true);
   if(!b?.weekly&&b?.result==='win')selected=route??s.next;
   b=null;reward=null;
 }
 if(next==='team'||next==='dex'){filter='all';dexSort=-1;detail='appearance';peek=null;dexPage=0;dexStatus='all';dexQuery='';if(next==='dex'&&page!=='dex')inspected='cactula';if(next==='team'&&!Object.hasOwn(s.owned,inspected))inspected=s.active}
 page=next;render(true);window.scrollTo(0,0);
}
function setFormation(positions){
 const first=positions.find(Boolean);if(!first)return false;
 s.team=positions;s.active=first;save();return true;
}
function assignPosition(i,id){
 if(!Number.isInteger(i)||i<0||i>=5||!Object.hasOwn(s.owned,id))return false;
 const a=formationSlots(s),old=a.indexOf(id);
 if(old===i)return false;
 if(old>=0)a[old]=a[i]??null;
 a[i]=id;
 return setFormation(a);
}
function removePosition(i){
 const a=formationSlots(s);
 if(!a[i]||a.filter(Boolean).length<=1)return false;
 a[i]=null;
 return setFormation(a);
}
function effect(id){
 if(!Object.hasOwn(supportLooks,id)||!Object.hasOwn(s.owned,inspected))return;
 if(applyEffect(inspected,id)){render();return}
 if(funding.wallet?.balance>=supportLooks[id].cost)void supportAction('look',id,inspected);
}
document.addEventListener('click',ev=>{
 if(!playable)return;
 const el=ev.target.closest('button:not(:disabled)');if(!el||adBusy)return;
 if(dialog.open&&!dialog.contains(el))return;
 audioGestures();
 if(el.dataset.nav){cue('nav');if(el.dataset.nav==='shop')shopTab='dna';go(el.dataset.nav);return}
 const [c,v,n]=(el.dataset.cmd||'').split(':');const interaction=Object.hasOwn(commandCues,c)?commandCues[c]:'tap';if(interaction)cue(interaction);
 switch(c){
 case 'preset-open':if(page==='team')openOverlay('preset',el);break;
 case 'preset-save':if(overlay==='preset'&&/^[0-2]$/.test(v)&&savePreset(s,Number(v))){
  save();dismissOverlay();toast(presetLabel(Number(v))+' сохранён');
 }break;
 case 'preset-equip':if((page==='team'||page==='map')&&!overlay&&/^[0-2]$/.test(v)&&equipPreset(s,Number(v))){
  save();render();stage.querySelector('[data-cmd="preset-equip:'+v+'"]')?.focus({preventScroll:true});toast(presetLabel(Number(v))+' выбран');
 }break;
 case 'modules-open':if((page==='map'||page==='battle'&&b?.result)&&s.next>25)openOverlay('modules',el);break;
 case 'module-claim':if(overlay==='modules'&&chooseTacticalModule(s,Number(v),n)){
  save();render();toast('Получен модуль: '+tacticalModules[n].name);cue('collect');
 }break;
 case 'module-equip':if(overlay==='monster'&&equipTacticalModule(s,inspected,v==='none'?null:v,classOf(inspected))){
  save();render();toast(v==='none'?'Модуль снят':'Модуль установлен');cue('upgrade');
 }break;
 case 'weekly-open':if(page==='map'||page==='battle'){weeklyPick=-1;go('weekly')}break;
 case 'weekly-position':if(page==='weekly'&&/^[0-4]$/.test(v)){
  const i=Number(v);
  if(weeklyPick<0)weeklyPick=i;
  else if(weeklyPick===i)weeklyPick=-1;
  else {
   const slots=weeklyTrial(s).team.slice();[slots[weeklyPick],slots[i]]=[slots[i],slots[weeklyPick]];
   if(setWeeklyTeam(s,slots))save();weeklyPick=-1;
  }
  render();stage.querySelector('[data-cmd="weekly-position:'+i+'"]')?.focus({preventScroll:true});
 }break;
 case 'weekly-bench':if(page==='weekly'&&weeklyPick>=0){
  const trial=weeklyTrial(s);
  if(!trial.locked&&trial.loaners.some(x=>x.id===v)&&!trial.team.includes(v)){
   const slots=trial.team.slice();slots[weeklyPick]=v;
   if(setWeeklyTeam(s,slots)){const i=weeklyPick;weeklyPick=-1;save();render();stage.querySelector('[data-cmd="weekly-position:'+i+'"]')?.focus({preventScroll:true});}
  }
 }break;
 case 'weekly-fight':if(page==='weekly'&&/^[0-2]$/.test(v))beginWeekly(Number(v));break;
 case 'auto-team':if(page==='team'){
  const picked=bestTeam(s);if(!picked.length)break;
  if(Array.from({length:5},(_,i)=>picked[i]??null).join(',')===formationSlots(s).join(',')){toast('Сильнейшие уже в команде');break}
  setFormation(Array.from({length:5},(_,i)=>picked[i]??null));render();
  stage.querySelector('[data-cmd="auto-team"]')?.focus({preventScroll:true});toast('Команда подобрана');
 }break;
 case 'lineup-slot':if(page==='team'&&/^[0-4]$/.test(v)){
  lineupSlot=Number(v);lineupPage=0;lineupQuery='';openOverlay('lineup',el);
 }break;
 case 'lineup-assign':if(overlay==='lineup'&&assignPosition(lineupSlot,v)){dismissOverlay();toast('Расстановка сохранена')}break;
 case 'lineup-remove':if(overlay==='lineup'&&removePosition(lineupSlot)){dismissOverlay();toast('Позиция свободна')}break;
 case 'open-place':if(overlay==='monster'&&Object.hasOwn(s.owned,inspected)){
  overlay='place';dialog.scrollTop=0;render();dialog.querySelector('.dialog-close')?.focus({preventScroll:true});
 }break;
 case 'lineup-place':if(overlay==='place'&&assignPosition(Number(v),inspected)){
  overlay='monster';dialog.scrollTop=0;render();dialog.querySelector('[data-cmd="open-place"]')?.focus({preventScroll:true});toast('Расстановка сохранена');
 }break;
 case 'inspect-enemy':if(page==='map'&&enemyPreview(selected).some(f=>f.index===Number(v))){
  enemyIndex=Number(v);openOverlay('enemy',el);
 }break;
 case 'wallet':openOverlay('wallet',el);break;
 case 'sound':openOverlay('audio',el);break;
 case 'audio-sfx':if(overlay==='audio'){s.sound=!s.sound;save();render();if(s.sound)cue('select')}break;
 case 'audio-music':if(overlay==='audio'){s.music=!s.music;save();render();cue('select')}break;
 case 'route-jump':if(levelAt(Number(v))&&Number(v)<=s.next){selected=Number(v);render();window.scrollTo(0,0)}break;
 case 'recovery-train':if(Object.hasOwn(s.owned,v)){go('team');inspected=v;detail='appearance';peek=null;openOverlay('monster',stage.querySelector('[data-cmd="inspect:'+v+'"]'))}break;
 case 'recovery-lab':go('lab');openOverlay('lab',stage.querySelector('[data-cmd="open-lab"]'));break;
 case 'recovery-mutate':go('lab');resetMix();render();break;
 case 'pick':if(!levelAt(Number(v)))break;selected=Number(v);render();if(innerWidth<=680)stage.querySelector('.rival').scrollIntoView({block:'nearest'});break;
 case 'prepare-route':if(page==='map'&&selected===Number(v)&&prepareExpedition(s,selected)){save();render();toast('Модуль установлен');cue('upgrade')}break;
 case 'raid-open':if(page==='map'&&planRaid(s,Number(v))){
  raidLevel=Number(v);raidMode=1;openOverlay('raid',el);
 }break;
 case 'raid-mode':if(page==='map'&&overlay==='raid'){
  raidMode=cycleCount(raidModes,raidMode);renderDialog();
 }break;
 case 'raid-run':if(page==='map'&&overlay==='raid'){
  const now=Date.now(),quote=planRaid(s,raidLevel,raidMode,now);
  if(quote?.count!==Number(dialog.querySelector('[data-raid-quoted-count]')?.dataset.raidQuotedCount)){renderDialog();break}
  const result=completeRaid(s,raidLevel,raidMode,now);
  if(result){
   raidReceipt={...result,id:raidLevel,remaining:s.battleEnergy.ms,balanceGold:s.gold,balanceDna:s.dna};
   save();overlay='raid-result';dialog.scrollTop=0;render();dialog.querySelector('.raid-done')?.focus({preventScroll:true});cue('raid');
  }
  else renderDialog();
 }break;
 case 'replay-route':if(page==='map'&&Number(v)<s.next){
  beginBattle(Number(v));
 }break;
 case 'continue-win':if(page==='battle'){
  const next=nextVictoryRoute(s,b);
  if(next?.module)go('map',next.id);
  else if(next)beginBattle(next.id);
 }break;
 case 'replay-win':if(page==='battle'&&b?.result==='win')beginBattle(b.level.id);break;
 case 'fight':beginBattle(selected);break;
 case 'back':go('map');break;
 case 'pace':if(activeBattle()){
   const speeds=battlePaces.filter(n=>canUsePace(s,n));
   const value=speeds[(speeds.indexOf(pace)+1)%speeds.length];
   const t=performance.now(),credit=energySegment===null?0:Math.max(0,energySegment-t)*paceEnergyRate(pace);
   accountBattleEnergy(true);pace=value;energySegment=b.weekly?null:t+credit/paceEnergyRate(pace);cue('select');
   render();runBattle(490);
 }break;
 case 'open-parent':if(!pending&&page==='lab'&&(v==='0'||v==='1')){
   parentFromBook=false;parentSlot=Number(v);parentQuery='';parentPage=0;openOverlay('parent',el)
 }break;
 case 'parent-new-only':if(overlay==='parent'&&slots[1-parentSlot]){
   parentNewOnly=!parentNewOnly;parentPage=0;dialog.scrollTop=0;renderDialog();prepareVisuals(dialog);
 }break;
 case 'book-load':if(!pending&&page==='dex'&&availableProjects(s).some(p=>p.a===v&&p.b===n)){
   slots=[v,n];resetMix();go('lab');
 }break;
 case 'book-find-partner':if(!pending&&page==='dex'&&dexView==='book'){
   go('lab');parentFromBook=true;parentNewOnly=true;parentQuery='';parentPage=0;
   parentSlot=slots[0]?1:0;openOverlay('parent',stage.querySelector('[data-cmd="open-parent:'+parentSlot+'"]'));
 }break;
 case 'choose-parent':if(!pending&&overlay==='parent'&&currentParentCounts().has(v)){
   const guideSecond=parentFromBook&&!slots[1-parentSlot];
   if(slots[parentSlot]!==v){slots[parentSlot]=v;resetMix()}
   parentFromBook=false;
   if(guideSecond){
     parentSlot=1-parentSlot;parentQuery='';parentPage=0;
     dismissOverlay();openOverlay('parent',stage.querySelector('[data-cmd="open-parent:'+parentSlot+'"]'));
   }else dismissOverlay();
 }break;
 case 'clear-parent':if(!pending&&overlay==='parent'){
   slots[parentSlot]=null;resetMix();dismissOverlay()
 }break;
 case 'show-hybrid':case 'inspect':if((Object.hasOwn(s.owned,v)||v===speciesOf(v)&&creatureInfo(v))){inspected=v;detail='appearance';peek=null;openOverlay('monster',el)}break;
 case 'lab-mode':if(page==='lab'&&!pending&&['copy','discover'].includes(v)){labMode=v;render()}break;
 case 'mutation-odds':if(page==='lab'&&!pending&&labProject(s,...slots,labMode,labCopyTier).pool?.length)openOverlay('odds',el);break;
 case 'fuse':if(!pending){
    const made=runLabProject(s,slots[0],slots[1],labMode,Math.random,labCopyTier),id=made?.id;
    if(id){
    mutate=null;lastLabMode=made.mode;
    if(id==='catdragon'){
     const positions=formationSlots(s),i=positions.indexOf(null);
     if(i>=0){positions[i]=id;setFormation(positions)}
    }
    s.active=teamRoster(s)[0]??id;pending=true;save();render();cue('mix');
    setTimeout(()=>{mutate=id;pending=false;if(page==='lab'){render();cue('reveal')}},720)}
 }break;
 case 'shop-tab':if(['dna','samples','vip','support'].includes(v)){shopTab=v;if(page==='shop'){render();stage.querySelector('[data-cmd="shop-tab:'+v+'"]')?.focus({preventScroll:true})}else go('shop');if(v==='support'&&!supportAttempted)void refreshSupport()}break;
 case 'support-sync':void refreshSupport();break;
 case 'support-auth':void supportAction('auth');break;
 case 'support-buy':void supportAction('buy',v);break;
 case 'support-look':
  void supportAction('look',v);
  break;
 case 'support-equip':if(applyEffect(s.active,v))render();break;
 case 'buy-vip':if(page==='shop'&&shopTab==='vip'&&buyVIP(s)){save();render();toast('VIP активен · скорости 3×, 4× и 5×');cue('upgrade')}break;
 case 'dna-mode':if(page==='shop'&&shopTab==='dna'){
  const mode=v==='max'?'max':Number(v);
  if(dnaPackModes.includes(mode)){dnaMode=mode;render();stage.querySelector('[data-cmd="dna-mode:'+mode+'"]')?.focus({preventScroll:true})}
 }break;
 case 'buy-dna':if(page==='shop'&&shopTab==='dna'){
  const q=dnaPackQuote(s,v,dnaMode);
  if(q?.ready&&buyDNA(s,v,dnaMode)){save();render();toast('Начислено '+q.dna+' ДНК');cue('collect');stage.querySelector('[data-cmd="buy-dna:'+v+'"]:not(:disabled)')?.focus({preventScroll:true})}
 }break;
 case 'research':if(research(s,v)){const id=speciesRepresentative(s.owned,v);if(overlay==='monster'&&inspected===v)inspected=id;save();render();toast('Открыт монстр: '+monsterName(id));cue('collect')}break;
 case 'reward-ad':void watchAd();break;
 case 'crystal-dna':if(crystalDNA(s)){save();render();toast('Кристалл обменян на 12 ДНК');cue('collect')}break;
 case 'dex-view':if(page==='dex'&&['species','book'].includes(v)){
  dexView=v;render();stage.querySelector('[data-cmd="dex-view:'+v+'"]')?.focus({preventScroll:true});
 }break;
 case 'book-filter':if(page==='dex'&&dexView==='book'&&['all','opened','hidden','ready'].includes(v)){
  bookFilter=v;bookPage=0;render();stage.querySelector('[data-cmd="book-filter:'+v+'"]')?.focus({preventScroll:true});
 }break;
 case 'page-list':{
  const i=Math.max(0,Number(n)||0);
  if(v==='stars')starPage=i;else if(v==='book')bookPage=i;else if(v==='dex')dexPage=i;else if(v==='parents')parentPage=i;else if(v==='lineup')lineupPage=i;
  render();
  const target=stage.querySelector('.dex-panel .card-grid');
  if(v==='parents'||v==='lineup'){
   dialog.scrollTop=0;dialog.querySelector('.dialog-close')?.focus({preventScroll:true});
  }else target?.scrollIntoView({block:'nearest'});
  break}
 case 'clear-search':setSearch(v,'');render();break;
 case 'open-lab':openOverlay('lab',el);break;
 case 'close-overlay':dismissOverlay();break;
 case 'filter':filter=v;dexPage=0;render();break;
 case 'detail':detail=v;if(v==='appearance')peek=null;render();break;
 case 'preview':peek=peek===v?null:v;detail='effects';render();break;
 case 'look':if(v==='tint'&&customize(s,inspected,'tint',Number(n))){peek=null;save();render();toast('Окрас сохранён')}break;
 case 'favorite':if(Object.hasOwn(s.owned,inspected)){s.favorites=s.favorites.includes(inspected)?s.favorites.filter(id=>id!==inspected):[...s.favorites,inspected];save();render()}break;
 case 'choose':if(overlay==='monster'&&removePosition(formationSlots(s).indexOf(inspected)))render();break;
 case 'effect':effect(v);break;
 case 'sale-open':if(overlay==='monster'&&monsterSale(s,inspected)?.ready){
  overlay='sale';dialog.scrollTop=0;render();dialog.querySelector('[data-cmd="sale-back"]')?.focus({preventScroll:true});
 }break;
 case 'sale-back':if(overlay==='sale'){
  overlay='monster';dialog.scrollTop=0;render();dialog.querySelector('[data-cmd="sale-open"]')?.focus({preventScroll:true});
 }break;
 case 'sale-confirm':if(overlay==='sale'){
  const id=inspected,price=sellMonster(s,id);
  if(price){
   slots=slots.map(x=>x===id?null:x);if(mutate===id)mutate=null;
   inspected=speciesRepresentative(s.owned,speciesOf(id))??s.active;
   save();dismissOverlay();toast('Продано · +'+price+' монет');cue('collect');
  }
 }break;
 case 'open-stars':if(overlay==='monster'&&starQuote(s,inspected)){
  starMaterial=null;starPage=0;overlay='stars';dialog.scrollTop=0;render();dialog.querySelector('.dialog-close')?.focus({preventScroll:true});
 }break;
 case 'star-material':if(overlay==='stars'&&starMaterials(s,inspected).includes(v)){
  starMaterial=v;render();
 }break;
 case 'star-back':if(overlay==='stars'){
  overlay='monster';dialog.scrollTop=0;render();dialog.querySelector('[data-cmd="open-stars"]:not(:disabled)')?.focus({preventScroll:true});
 }break;
 case 'star-fragment':if(overlay==='stars'&&mergeLegendFragments(s,inspected)){
  starMaterial=null;overlay='monster';dialog.scrollTop=0;save();render();toast(starsOf(s,inspected)+'★ · уровень 1');cue('upgrade');
 }break;
 case 'star-merge':if(overlay==='stars'&&mergeStars(s,inspected,starMaterial)){
  slots=slots.map(id=>id===starMaterial?null:id);if(mutate===starMaterial)mutate=null;
  starMaterial=null;overlay='monster';dialog.scrollTop=0;save();render();toast(starsOf(s,inspected)+'★ · уровень 1');cue('upgrade');
 }break;
 case 'train-mode':if(overlay==='monster'&&Object.hasOwn(s.owned,inspected)){
  trainingMode=cycleCount(trainingModes,trainingMode);render();
 }break;
 case 'train':if(overlay==='monster'){
  const t=trainingPlan(s,inspected,trainingMode);
  if(t.ready&&train(s,inspected,trainingMode)){
   save();render();toast('Уровень '+(s.owned[inspected]+1)+' · +'+t.count);cue('train');
   (dialog.querySelector('[data-cmd="train"]:not(:disabled)')??dialog.querySelector('[data-cmd="train-mode"]'))?.focus({preventScroll:true});
  }
 }break;
 case 'upgrade':if(overlay==='lab'&&upgrade(s)){
   save();capsulePulse=true;clearTimeout(capsulePulseID);render();toast('Капсула улучшена · ур. '+s.lab);cue('upgrade');
   capsulePulseID=setTimeout(()=>{capsulePulse=false;stage.querySelector('.lab-upgraded')?.classList.remove('lab-upgraded')},1450)
 }break;
 case 'tile':tile(Number(v));break;
 case 'puzzle-new':puzzle=null;render();break;
 }
});
function setSearch(where,v){
 const q=v.slice(0,48).trim();
 if(where==='dex'){dexQuery=q;dexPage=0}
 else if(where==='parents'){parentQuery=q;parentPage=0}
 else if(where==='lineup'){lineupQuery=q;lineupPage=0}
}
document.addEventListener('submit',ev=>{
 const f=ev.target.closest('form[data-search]');if(!f)return;
 ev.preventDefault();cue('select');setSearch(f.dataset.search,new FormData(f).get('q')??'');render();
 if(f.dataset.search==='parents'||f.dataset.search==='lineup')dialog.scrollTop=0;
});
document.addEventListener('change',ev=>{
 const x=ev.target;
 if(x.hasAttribute('data-copy-tier')){labCopyTier=x.value;render();stage.querySelector('[data-copy-tier]')?.focus({preventScroll:true});return}
 if(x.hasAttribute('data-dex-sort')){dexSort=Number(x.value);dexPage=0}
 else if(x.hasAttribute('data-parent-sort')){parentSort=Number(x.value);parentPage=0}
 else if(x.hasAttribute('data-dex-status')){dexStatus=x.value;dexPage=0}
 else return;
 cue('select');render();
 const y=x.hasAttribute('data-parent-sort')?dialog.querySelector('[data-parent-sort]'):stage.querySelector(x.hasAttribute('data-dex-sort')?'[data-dex-sort]':'[data-dex-status]');
 y?.focus({preventScroll:true});
});
new ResizeObserver(([entry])=>document.documentElement.style.setProperty('--mast-size',entry.target.getBoundingClientRect().height+'px')).observe($('.mast'));
const notice=text=>{
 const banner=$('#save-notice');
 banner.hidden=false;banner.querySelector('span').textContent=text;
};
$('#save-notice button').addEventListener('click',()=>location.reload());
const inPikabu=isPikabu(document.referrer,location.search);
stage.textContent='Загружаем лабораторию…';
if(inPikabu)await connectPikabu({onReady(platform){sdk=platform}});
persistence=releaseSave(sdk,()=>window.localStorage,notice,{requireCloud:inPikabu});
if(persistence){
 try{
  s=clean(persistence.read());
  selected=s.next;inspected=s.active;playable=true;
  render();
 }catch{
  persistence=null;
 }
}
if(!playable){
 notice('Не удалось загрузить сохранение Пикабу. Обнови страницу. Прогресс не перезаписан.');
 stage.textContent='Лаборатория ждёт подключения к сохранению.';
}
