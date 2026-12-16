// Original scores and effects for MutaLab. No remote assets or playback before
// a player gesture. Music and effects have separate, independently muted buses.
const MENU = {
  bpm:102, steps:64,
  lead:[
    [74,null,77,79,81,null,79,null],[76,null,79,null,81,79,77,null],
    [72,76,null,79,null,76,74,null],[69,null,73,76,null,74,null,71],
    [74,77,null,79,84,null,81,79],[82,null,81,77,79,null,76,null],
    [76,null,79,81,74,null,77,76],[73,null,76,null,69,null,72,73]
  ].flat(),
  chords:[[50,53,57,60],[46,50,53,57],[48,52,55,59],[45,49,52,55],
          [50,53,57,60],[46,50,53,57],[48,52,55,58],[45,49,52,55]]
};
const BATTLE={
  bpm:146, steps:128,
  lead:[
    [76,null,79,null,83,null,null,81,79,null,76,null,74,76,null,null],
    [76,null,79,81,null,79,null,76,74,null,71,null,74,null,76,null],
    [79,null,83,null,86,83,null,81,79,81,null,83,86,null,88,null],
    [84,null,83,null,79,null,76,74,76,null,76,null,79,74,null,null],
    [76,79,null,81,null,83,null,86,83,null,81,79,null,74,76,null],
    [74,null,78,null,81,78,null,76,74,null,78,null,79,null,74,null],
    [79,null,83,null,86,null,88,86,83,null,81,79,null,81,83,null],
    [81,null,79,null,78,null,74,null,71,null,74,78,null,75,76,null]
  ].flat(),
  roots:[40,40,43,36,40,38,43,35]
};
const osc = (n,l,v=.12,w='triangle',a=.004) => ({n,l,v,w,a});
const at = (t,...voices)=>voices.map(v=>({...v,t}));
const dust = (l,v=.08,f=5400,filter='highpass')=>({noise:true,l,v,f,filter,a:.002});
const glide=(n,to,l,v=.12,w='sine')=>({...osc(n,l,v,w),to});
// Each effect is its own short gesture. Earcons intentionally share scales with
// the music, but UI sounds are short so navigation is never fatiguing.
const effects={
 tap:at(0,osc(81,.052,.11,'sine')),
 nav:[...at(0,osc(77,.055,.10)),...at(.037,osc(81,.084,.085,'sine'))],
 open:[...at(0,glide(60,64,.10,.10)),...at(.065,osc(72,.14,.12,'sine'))],
 close:[...at(0,osc(69,.065,.09,'sine')),...at(.052,glide(64,58,.12,.10))],
 select:[...at(0,osc(73,.054,.11)),...at(.026,osc(80,.12,.095,'sine'))],
 equip:[...at(0,osc(62,.09,.13)),...at(.054,osc(69,.09,.12)),...at(.106,osc(76,.15,.13,'sine'))],
 mix:[...at(0,glide(55,64,.21,.15,'triangle')),...at(.12,glide(63,73,.24,.14)),...at(.25,glide(72,81,.24,.12,'triangle'),dust(.16,.047,950,'bandpass'))],
 reveal:[...at(0,osc(62,.34,.12),osc(69,.34,.09,'sine')),...at(.07,osc(74,.25,.16)),...at(.15,osc(77,.28,.14)),...at(.22,osc(81,.42,.18,'sine'),osc(88,.28,.045,'triangle'))],
 train:[...at(0,osc(60,.12,.16,'triangle')),...at(.058,osc(67,.12,.15)),...at(.118,osc(72,.22,.17,'sine'))],
 upgrade:[...at(0,osc(55,.27,.15),osc(67,.19,.12)),...at(.081,osc(71,.17,.15)),...at(.151,osc(74,.18,.16)),...at(.245,osc(79,.38,.16,'sine'),osc(86,.28,.07))],
 collect:[...at(0,osc(79,.085,.12)),...at(.049,osc(83,.12,.11)),...at(.09,osc(88,.20,.10,'sine'))],
 error:[...at(0,glide(57,52,.092,.13,'triangle')),...at(.073,osc(49,.17,.105,'sine'))],
 start:[...at(0,glide(43,32,.16,.17),osc(60,.16,.11,'triangle')),...at(.065,osc(67,.17,.12,'triangle')),...at(.132,osc(74,.26,.16,'sine'))],
 hit:at(0,glide(44,32,.08,.23),dust(.048,.12,1150,'bandpass')),
 crit:[...at(0,glide(48,31,.14,.25),dust(.095,.16,2200,'bandpass')),...at(.047,osc(80,.15,.14,'triangle'))],
 special:[...at(0,glide(51,64,.15,.13,'triangle'),dust(.16,.075,900,'bandpass')),...at(.105,glide(74,49,.24,.23),osc(81,.28,.09,'triangle'))],
 guard:at(0,osc(57,.13,.16,'triangle'),osc(64,.18,.11,'sine'),dust(.06,.09,1600,'bandpass')),
 heal:[...at(0,osc(72,.16,.12,'sine')),...at(.065,osc(76,.21,.13,'sine')),...at(.128,osc(83,.24,.14,'sine'))],
 defend:[...at(0,osc(51,.14,.15,'triangle'),dust(.068,.10,1000,'bandpass')),...at(.10,osc(63,.20,.14,'triangle'),osc(70,.23,.09,'sine'))],
 win:[...at(0,osc(62,.48,.12),osc(66,.42,.06,'sine')),...at(.095,osc(69,.20,.15)),
      ...at(.195,osc(74,.22,.16)),...at(.298,osc(78,.42,.18,'sine'),osc(81,.40,.13),osc(62,.53,.13,'sine'))],
 loss:[...at(0,osc(64,.19,.12,'triangle')),...at(.15,osc(60,.22,.13,'triangle')),...at(.31,osc(57,.40,.13,'sine'),osc(45,.40,.08,'sine'))],
 raid:[...at(0,glide(43,47,.16,.16)),...at(.108,osc(59,.17,.13,'triangle')),...at(.21,osc(66,.23,.15,'sine'))],
 match:[...at(0,osc(76,.105,.12,'sine')),...at(.058,osc(84,.23,.13,'triangle'))]
};
const freq=n=>440*2**((n-69)/12);
const UI_TAPS=new Set(['tap','nav','select','open','close']);
const PERC_VOICES={kick:glide(39,23,.115,.25),snare:dust(.102,.12,1820,'bandpass'),hat:dust(.049,.064,6500)};
export function createGameAudio({
 AudioContext:AudioCtor=globalThis.AudioContext??globalThis.webkitAudioContext,
 document:doc=globalThis.document,
 setInterval:startTimer=globalThis.setInterval?.bind(globalThis),
 clearInterval:cancelTimer=globalThis.clearInterval?.bind(globalThis)
}={}){
 let state={scene:'menu',music:true,sound:true,paused:false};
 let context, musicBus, soundBus, noise, timer=null, step=0, next=0, loop=null, fail=false;
 let lastUI=-Infinity, lastEffect=null, lastEffectTime=-Infinity;
 const musicNotes=new Set(), soundNotes=new Set();
 const paused=()=>state.paused||doc?.hidden===true;
 function discard(v){
  v.set.delete(v);
  try{v.source.disconnect();v.gain.disconnect();v.filter?.disconnect()}catch{}
 }
 function hush(notes){
  for(const v of [...notes]){
   try{v.gain.gain.cancelScheduledValues(context.currentTime);v.gain.gain.value=0;v.source.stop()}catch{}
   discard(v);
  }
 }
 function tone(bus,set,voice,t){
  if(set.size>=48||!context)return;
  const {v,l,a}=voice;
  let source,gain,filter;
  try{
   gain=context.createGain();
   if(voice.noise){
    if(!noise){
     const n=Math.max(1,Math.floor(context.sampleRate*.32));
     noise=context.createBuffer(1,n,context.sampleRate);
     const data=noise.getChannelData(0);let q=0x78931;
     for(let i=0;i<n;i++){q=(Math.imul(q,1664525)+1013904223)|0;data[i]=(q>>>8)/8388608-1}
    }
    source=context.createBufferSource(); source.buffer=noise;
    filter=context.createBiquadFilter();filter.type=voice.filter;filter.frequency.value=voice.f;
    if(voice.filter==='bandpass')filter.Q.value=.85;
    source.connect(filter);filter.connect(gain);
   }else{
    source=context.createOscillator();source.type=voice.w;
    source.frequency.setValueAtTime(freq(voice.n),t);
    if(voice.to!==undefined)source.frequency.exponentialRampToValueAtTime(freq(voice.to),t+Math.min(l*.84,.24));
    source.connect(gain);
   }
   gain.gain.setValueAtTime(.0001,t);
   gain.gain.linearRampToValueAtTime(v,t+Math.min(a,l*.3));
   gain.gain.exponentialRampToValueAtTime(.0001,t+l);
   gain.connect(bus);
   const item={set,source,gain,filter};set.add(item);
   source.onended=()=>discard(item);
   try{source.start(t);source.stop(t+l+.01);}catch{discard(item)}
  }catch{try{source?.disconnect();filter?.disconnect();gain?.disconnect()}catch{}}
 }
 function menuNote(i,t){
  const n=MENU.lead[i], k=i%8, chord=MENU.chords[Math.floor(i/8)];
  const put=(v,delta=0)=>tone(musicBus,musicNotes,v,t+delta);
  if(n!==null){put(osc(n,k===0?.34:.24,.125,'sine',.009));put(osc(n+12,.13,.039,'triangle',.012),.008)}
  if(k===0||k===4)put(osc(chord[0]-12,.44,k===0?.16:.11,'sine',.023));
  if(k===2||k===5||k===7)put(osc(chord[k===2?1:k===5?2:3],.22,.087,'triangle',.026));
  if(k===0)chord.slice(1).forEach(n=>put(osc(n,.86,.024,'sine',.20)));
  if(k===4)put(dust(.052,.031,4250));
 }
 function battleNote(i,t){
  const n=BATTLE.lead[i],k=i%16,root=BATTLE.roots[Math.floor(i/16)];
  const put=v=>tone(musicBus,musicNotes,v,t);
  if(n!==null){put(osc(n,k%4===0?.155:.103,.090,'triangle'));if(k%4===0)put(osc(n-12,.12,.045,'square'))}
  if([0,2,3,6,8,10,11,14,15].includes(k)){
   const r=root+([6,14].includes(k)?7:k===15?12:0);
   put(osc(r,k===3||k===11?.06:.12,.17,'triangle'));
   if(k===0||k===8)put(osc(r-12,.16,.097,'sine'));
  }
  if([0,6,8,14].includes(k))put(PERC_VOICES.kick);
  if(k===4||k===12)put(PERC_VOICES.snare);
  if(k%2===0||k===11||k===15)put(PERC_VOICES.hat);
  if(k===0||k===8)put(osc(root+19,.31,.04,'triangle',.021));
 }
 function schedule(){
  if(!loop||paused()||!context)return;
  // After a throttled tab, restart timing instead of enqueueing hundreds of
  // notes in the past at once. The phrase counter continues while the tab lives.
  if(next<context.currentTime-.055)next=context.currentTime+.015;
  const score=loop==='battle'?BATTLE:MENU;
  const beat=60/score.bpm/(loop==='battle'?4:2);
  while(next<context.currentTime+.125){
   (loop==='battle'?battleNote:menuNote)(step%score.steps,next);
   step++;next+=beat;
  }
 }
 function stopLoop(){
  loop=null;step=0;next=0;if(timer!==null){cancelTimer?.(timer);timer=null}hush(musicNotes);
 }
 function sync(){
  if(!context)return;
  if(paused()||!state.sound)hush(soundNotes);
  const target=state.music&&!paused()&&state.scene!=='result'?state.scene:null;
  if(loop===target)return;
  stopLoop();
  if(target&&typeof startTimer==='function'){
   loop=target;next=context.currentTime+.025;schedule();
   timer=startTimer(schedule,45);timer?.unref?.();
  }
 }
 function unlock(){
  if(fail)return;
  if(!context&&typeof AudioCtor==='function'){
   try{
    context=new AudioCtor();
    musicBus=context.createGain();musicBus.gain.value=.29;musicBus.connect(context.destination);
    soundBus=context.createGain();soundBus.gain.value=.33;soundBus.connect(context.destination);
   }catch{fail=true;context=null;return}
  }
  if(!context)return;
  let resumed;
  if(context.state!=='running')try{resumed=context.resume()?.catch?.(()=>{});}catch{}
  sync();return resumed;
 }
 function setState(partial={}){
  const {scene=state.scene,music=state.music,sound=state.sound,paused:isPaused=state.paused}=partial;
  const normalized=scene==='battle'||scene==='result'?scene:'menu';
  if(normalized===state.scene&&!!music===state.music&&!!sound===state.sound&&!!isPaused===state.paused)return;
  state={scene:normalized,music:!!music,sound:!!sound,paused:!!isPaused};sync();
 }
 function play(id){
  if(!context||context.state==='closed'||paused()||!state.sound||!Object.hasOwn(effects,id))return false;
  const now=context.currentTime;const ui=UI_TAPS.has(id);
  if(ui&&now-lastUI<.030 || id===lastEffect&&now-lastEffectTime<.042)return false;
  if(ui)lastUI=now;
  lastEffect=id;lastEffectTime=now;
  for(const v of effects[id])tone(soundBus,soundNotes,v,now+.004+v.t);
  return true;
 }
 function visibility(){
  if(doc?.hidden!==true&&context&&context.state!=='running'&&!paused())try{context.resume()?.catch?.(()=>{});}catch{}
  sync();
 }
 doc?.addEventListener?.('visibilitychange',visibility);
 return {unlock,setState,play};
}
