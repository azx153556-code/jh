// Loop beds and transient effects have different lifetimes. A change of scene
// cancels old effects/async requests; identical beds continue without restarting.
type Layer={node:AudioBufferSourceNode,gain:GainNode,loop:boolean,channel?:'amb'|'bgm'}
export class SchoolAudio{
 ctx:AudioContext|null=null
 bus:GainNode|null=null
 active=new Set<Layer>()
 cache=new Map<string,Promise<AudioBuffer>>()
 epoch=0
 beds:{amb:string|null,bgm:string|null}={amb:null,bgm:null}
 bedEpoch={amb:0,bgm:0}
 volume=.55
 enabled=false
 async enable(){
  try{
   if(!this.ctx){const AC=window.AudioContext||(window as unknown as {webkitAudioContext:typeof AudioContext}).webkitAudioContext;this.ctx=new AC();this.bus=this.ctx.createGain();this.bus.connect(this.ctx.destination)}
   await this.ctx.resume();this.enabled=true;this.setVolume(this.volume);return this.ctx.state==='running'
  }catch{return false}
 }
 setVolume(v:number){this.volume=v;if(this.bus&&this.ctx)this.bus.gain.setTargetAtTime(v,this.ctx.currentTime,.045)}
 stopLayer(l:Layer){try{l.node.stop()}catch{}try{l.node.disconnect();l.gain.disconnect()}catch{}this.active.delete(l)}
 clear(){this.epoch++;this.bedEpoch.amb++;this.bedEpoch.bgm++;this.beds={amb:null,bgm:null};for(const l of this.active)this.stopLayer(l)}
 mute(){this.enabled=false;this.clear()}
 async buffer(name:string){if(!this.ctx)throw Error('Audio unavailable');const ctx=this.ctx
  if(!this.cache.has(name))this.cache.set(name,fetch('/myeongseong/audio/'+name+'.mp3').then(r=>{if(!r.ok)throw Error('음원 없음');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).catch(e=>{this.cache.delete(name);throw e}))
  return this.cache.get(name)!
 }
 async play(name:string|null,loop=false,gain=.42,epoch=this.epoch,channel?:'amb'|'bgm'){
  if(!name||!this.enabled||!this.ctx||!this.bus)return
  try{const buffer=await this.buffer(name);if(!this.enabled||(channel?this.bedEpoch[channel]:this.epoch)!==epoch||!this.ctx||!this.bus)return
   const node=this.ctx.createBufferSource(),level=this.ctx.createGain();node.buffer=buffer;node.loop=loop;level.gain.value=gain;node.connect(level);level.connect(this.bus)
   const layer={node,gain:level,loop,channel};this.active.add(layer);node.onended=()=>{this.active.delete(layer);try{node.disconnect();level.disconnect()}catch{}};node.start()
  }catch{/* a failed sound cannot block game progress */}
 }
 stopEffects(){this.epoch++;for(const l of this.active)if(!l.loop)this.stopLayer(l)}
 scene(amb:string|null,bgm:string|null,entry?:string,transition?:string){
  this.stopEffects();const epoch=this.epoch
  if(!this.enabled)return
  for(const [channel,name,level] of [['amb',amb,.55],['bgm',bgm,.27]] as const){
   if(this.beds[channel]===name)continue
   this.beds[channel]=name;this.bedEpoch[channel]++
   for(const l of this.active)if(l.channel===channel)this.stopLayer(l)
   void this.play(name,true,level,this.bedEpoch[channel],channel)
  }
  if(transition)void this.play(transition,false,.48,epoch)
  if(entry&&entry!==transition)void this.play(entry,false,.57,epoch)
 }
 dispose(){this.mute();this.cache.clear();void this.ctx?.close().catch(()=>{});this.ctx=null;this.bus=null}
}
