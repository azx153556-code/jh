let ctx:AudioContext, master:GainNode, epoch=0,actionId=0
type Voice={s:AudioBufferSourceNode;g:GainNode;filter?:BiquadFilterNode}
type Cue=[string,number,number,number,number?] // asset, delay (seconds), level, initial pan, final pan
const cache=new Map<string,Promise<AudioBuffer|null>>()
const live=new Set<Voice>(),beds=new Map<string,Voice>()
const later=new Set<ReturnType<typeof setTimeout>>()
let previewing=false
let sceneKey='',background:Record<string,number>={}
const wardFile=(key:string)=>['shutter','monitor','engine'].includes(key)?key:'ward/'+key
export function wake(){
 try{
 if(!ctx){ctx=new AudioContext();master=ctx.createGain();master.gain.value=.55
 const limiter=ctx.createDynamicsCompressor();limiter.threshold.value=-9;limiter.ratio.value=8;limiter.knee.value=5;limiter.attack.value=.004;limiter.release.value=.18
 master.connect(limiter).connect(ctx.destination)}
 if(ctx.state!=='running')void ctx.resume().catch(()=>{})
 }catch{}
}
export function level(v:number){if(master)master.gain.setTargetAtTime(Math.max(0,Math.min(v,1)),ctx.currentTime,.04)}
function get(k:string){
 let item=cache.get(k)
 if(!item){item=fetch('/audio/'+k+'.mp3').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(()=>{cache.delete(k);return null})
 cache.set(k,item)}
 return item
}
function fade(v:Voice,t=.08){
 const n=ctx.currentTime;v.g.gain.cancelScheduledValues(n);v.g.gain.setTargetAtTime(0,n,t/4)
 try{v.s.stop(n+t)}catch{}
}
function clearEvents(){
 previewing=false
 epoch++;actionId++
 for(const t of later)clearTimeout(t)
 later.clear()
 for(const item of live)fade(item)
 live.clear()
}
export function stopSound(){
 clearEvents();sceneKey='';background={}
 for(const v of beds.values())fade(v,.3)
 beds.clear()
}
async function bed(key:string,value:number,hz:number){
 const buf=await get(key)
 if(!buf||background[key]!==value||beds.has(key))return
 const s=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter()
 filter.type='lowpass';filter.frequency.value=hz;filter.Q.value=.3
 s.buffer=buf;s.loop=true;s.connect(filter).connect(g).connect(master)
 g.gain.value=0;g.gain.setTargetAtTime(value,ctx.currentTime,.42)
 beds.set(key,{s,g,filter});s.start()
}
function ambience(levels:Record<string,number>,hz=15000){
 background=levels
 for(const [k,v] of beds){
 if(!levels[k]){fade(v,.68);beds.delete(k)}
 else {v.g.gain.setTargetAtTime(levels[k],ctx.currentTime,.52);v.filter?.frequency.setTargetAtTime(hz,ctx.currentTime,.34)}
 }
 for(const [k,v] of Object.entries(levels))if(v&&!beds.has(k))void bed(k,v,hz)
}
function schedule(cues:Cue[],ward=true,action=false){
 const ticket=epoch,actionTicket=action?++actionId:0
 for(const [k,delay,vol,pan,end] of cues){
 const decoded=get(ward?wardFile(k):k)
 const timer=setTimeout(async()=>{
 later.delete(timer);const buf=await decoded
 if(!buf||ticket!==epoch||(action&&actionTicket!==actionId)||document.hidden)return
 const s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner(),v={s,g}
 s.buffer=buf
 if(!ward)s.playbackRate.value=k==='knock'?.84:k==='steps'?.9:1
 g.gain.value=vol;p.pan.setValueAtTime(pan,ctx.currentTime)
 if(end!==undefined)p.pan.linearRampToValueAtTime(end,ctx.currentTime+buf.duration*.91)
 s.connect(p).connect(g).connect(master);s.onended=()=>live.delete(v)
 if(action){for(const voice of live)fade(voice,.16);live.clear()}
 live.add(v);s.start()
 },delay*1000);later.add(timer)
 }
}
export function play(k:string,side:number){
 if(!k){stopSound();return}
 if(ctx)schedule([[k,k==='steps'?1.3:.15,k==='steps'?.72:k==='knock'?.43:.48,side*.42]],false,true)
}
export function scene(pd:boolean,stage:number,page:number,who:string,ending:number,oldSound:string){
 if(!ctx)return
 const side=who==='J'?-1:1
 const key=[pd,stage,page,who,ending].join('/')
 if(sceneKey===key)return
 sceneKey=key;clearEvents()
 if(!pd){
 const amount=stage===-1?.76:[.32,.12,.45,.1,.07,0,.055,.04,.035,.08][stage]||0
 ambience(amount?{rain:amount}:{},stage===1?1150:stage>=3&&stage<9?1800:stage===0?3200:16000)
 const k=stage===-1?(page?'knock':'steps'):stage===9?'door':oldSound
 if(k)play(k,side)
 return
 }
 if(stage===-1){
 ambience({'ward/storm':.37,engine:.19,'ward/wipers':.39},5200)
 if(page)schedule([[who==='J'?'tape':'shutter',.12,.45,.45*side]])
 return
 }
 if(stage===9){
 if(ending===0)ambience({})
 else if([3,7,8].includes(ending))ambience({'ward/storm':.31,engine:.17,'ward/wipers':.27})
 else ambience({'ward/wind':.11})
 const ends:Cue[][]=[[['bolt',.5,.49,0],['pages',5,.31,0]],[['glass',1,.52,.63]],[['lever',.6,.48,-.62]],[['single',3,.58,-.73]],[['lock',.7,.5,.2],['lock',1.5,.45,-.2],['single',3.7,.5,0]],[['shutter',1,.44,.4]],[['slide',.3,.48,0],['wheel',4.9,.38,.6,-.5]],[['mist',1.4,.27,.4]],[['tape',.2,.45,0]]]
 schedule(ends[ending]||[]);return
 }
 const rooms:Record<string,number>[]=[{'ward/storm':.22},{'ward/storm':.51},{'ward/storm':.39},{'ward/drips':.26,'ward/wind':.14},{'ward/wind':.11},{'ward/drips':.13},{},{'ward/storm':.24,engine:.13},{'ward/wind':.095}]
 ambience(rooms[stage]||{},stage===0?2000:stage===7?3700:16000)
 const scenes:Cue[][]=[
 [['slide',.16,.51,-.57,.12],['pages',7,.36,.28]],
 [['mist',.35,.39,.5,-.5],['single',8,.44,-side*.68]],
 [['keys',.35,.46,-.38],['pages',5.4,.37,.25]],
 [['bolt',.3,.41,-.41],['print',5.8,.39,.53]],
 [['buzz',.2,.36,-.28],['monitor',3.35,.14,.3],['tape',7.45,.39,.24]],
 [['trolley',.5,.53,side*.88,-side*.88]],
 [['glass',.88,.63,-side*.34],['shutter',6.2,.37,.51]],
 [['lock',.22,.6,.34],['backwards',3,.32,-.5,.45]],
 [['lever',.35,.48,-.43,.21]]
 ]
 schedule(scenes[stage]||[])
}
export function investigate(stage:number,who:string){
 if(!ctx)return
 const j=who==='J'
 const k=(j?['pages','single','pages','print','wheel','drips','pages','glass']:['shutter','shutter','tape','buzz','tape','shutter','shutter','slide'])[stage]
 if(k){clearEvents();schedule([[k,.05,k==='drips'?.27:.43,j?-.46:.46]],true,true)}
}
export function cancelPreview(){if(previewing)clearEvents()}
export function preview(k:string){
 if(!ctx)return
 clearEvents()
 previewing=true
 if(k==='campus')play('knock',-1)
 else if(k==='car')schedule([['wipers',0,.49,-.25,.36]])
 else if(k==='ward')schedule([['trolley',0,.54,-.86,.86]])
 else schedule([['glass',0,.56,.38]])
}
export function mistake(pd:boolean){
 if(!ctx)return
 if(pd)schedule([['tape',0,.28,.32]],true,true)
 else play('knock',1)
}
