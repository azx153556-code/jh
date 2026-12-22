const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'signal7-qa-'))
cp.execFileSync(process.execPath,['node_modules/typescript/bin/tsc','--target','es2020','--module','commonjs','--moduleResolution','node','--esModuleInterop','--skipLibCheck','--outDir',dir,'lib/signal6.ts','lib/signal6-content.ts'],{stdio:'inherit'})
const {newSignal,moveSignal,signalView}=require(path.join(dir,'signal6.js'))
const {PHASES,STORY7,opposite}=require(path.join(dir,'signal6-content.js'))
let runs=0,mutual=0,solo=0,npcPairs=0,cross=0,prize=0,renounce=0,betrayal=0,dates=0,skip=0,incoming=0,correct=0
for(const version of [6,7])for(let m=0;m<4;m++)for(let f=4;f<8;f++)for(let reverse=0;reverse<2;reverse++)for(let seed=1;seed<=8;seed++){
 const phases=version===7?STORY7:PHASES,j=reverse?f:m,y=reverse?m:f,ctx={stage:-2,done:[],renew:newSignal(seed*91731+m*147+f,version)},s=ctx.renew
 assert.equal(new Set(s.badges).size,8)
 const mv=(me,op,val)=>moveSignal(ctx,me,op,typeof val==='object'?JSON.stringify(val):val,true)
 assert(mv('Y','cast',String(y)));assert.equal(mv('J','cast',String(j)),undefined);assert(mv('Y','cast',String(j)));assert.equal(mv('Y','cast',String(y)),undefined)
 assert.equal(mv('J','ready',''),undefined);assert.equal(mv('Y','ready',''),undefined);assert.equal(ctx.stage,0);assert.equal(s.hunters.length,2);assert(!s.hunters.includes(j)&&!s.hunters.includes(y))
 function safe(me,k){
  const v=signalView(s,me,k),own=s.seat[me],p=phases[k],jobs=k>=phases.length||p.day>1||p.day===1&&p.time>='16:00'
  assert.equal(v.id,own);for(const key of ['seat','hunters','players','relation','promises','moments','invites'])assert(!(key in v))
  assert.equal('final' in v,k===phases.length);assert.equal(v.cast.length,8)
  for(const item of v.cast){assert(!('controller' in item));assert(!('hunter' in item));assert.equal('age' in item,jobs);assert.equal('job' in item,jobs)}
  if(k<phases.length){assert(!JSON.stringify(v).includes('"players"'));assert(!JSON.stringify(v).includes('"renounced"'))}
  assert(v.targets.every(t=>opposite(own,t)))
  if(p?.kind==='reply'){assert(v.offers.every(x=>v.targets.includes(x.person)));assert(v.targets.every(b=>s.invites.some(x=>x.from===own&&x.to===b||x.from===b&&x.to===own)))}
  if(!s.findings[own].includes(0))assert(!v.evidence.some(x=>x.title.includes('기록 A')))
  return v
 }
 for(let k=0;k<phases.length;k++){
  const p=phases[k],v1=safe('J',k),v2=safe('Y',k)
  const choose=(v,peer,offset)=>{
   let target=p.kind==='inspect'?-1:seed===2&&p.optional?-1:seed%3===0?v.targets[(seed+k+offset)%v.targets.length]??-1:v.targets.includes(peer)?peer:v.targets[0]??-1
   if(p.kind==='final'&&seed===1)target=peer
   const option=p.kind==='final'?'seal':p.kind==='inspect'?p.opts[(seed+k+offset)%p.opts.length].id:target===-1?'skip':p.opts[(seed+k+offset)%p.opts.length].id
   const evidence=p.kind==='final'&&s.findings[v.id].includes(0)&&s.findings[v.id].includes(1)
   return {target,option,susM:evidence?s.hunters[0]:-1,susF:evidence?s.hunters[1]:-1}
  }
  const c1=choose(v1,y,0),c2=choose(v2,j,1),oldDates=s.dates.length
  assert(mv('J','signal',{...c1,target:j}))
  assert(mv('J','signal',{...c1,target:j<4?(j+1)%4:4+(j-4+1)%4}))
  if(p.kind==='reply'){const notOffered=Array.from({length:8},(_,i)=>i).find(b=>opposite(j,b)&&!v1.targets.includes(b));if(notOffered!==undefined)assert(mv('J','signal',{...c1,target:notOffered,option:'accept'}));incoming+=v1.offers.length+v2.offers.length}
  const historyBefore=s.gifts.length,momentsBefore=(s.moments||[]).length
  assert.equal(mv('J','signal',c1),undefined);assert.equal(ctx.stage,k);assert.equal(signalView(s,'Y',k).mine,null);assert.deepEqual(signalView(s,'J',k).mine,c1)
  assert(mv('J','signal',c2));assert.equal(mv('Y','signal',c2),undefined);assert.equal(ctx.stage,k+1)
  for(const [c,a] of [[c1,j],[c2,y]])if(c.target===-1&&p.kind!=='inspect'&&p.kind!=='final'){
   skip++;assert(!(s.moments||[]).slice(momentsBefore).some(e=>e.from===a&&['approach','invite','letter','boundary','promise','date'].includes(e.kind)));assert(!s.gifts.slice(historyBefore).some(g=>g.from===a))
  }
  if(p.kind==='reply'){for(const d of s.dates.slice(oldDates)){assert(opposite(d.a,d.b));assert(v1.id!==d.a&&v1.id!==d.b||c1.target===(v1.id===d.a?d.b:d.a));assert(v2.id!==d.a&&v2.id!==d.b||c2.target===(v2.id===d.a?d.b:d.a))}}
  if((p.legacy??k)===12&&(p.kind==='reply'||version===6)){for(const d of s.diary)assert(d.some(x=>x.phase===k+1&&(/선물을 받았다|내 이름으로 온 선물은 없었다/.test(x.text))))}
  if(k<phases.length-1)assert(!('final' in signalView(s,'Y',k+1)))
 }
 for(const me of ['J','Y']){const v=safe(me,phases.length),f=v.final;assert.deepEqual(f.players,[j,y]);assert.equal(f.hunters.length,2);assert.equal(f.chosen,f.choices[v.id]);assert.equal(f.people.length,8);assert(f.after.length>0&&f.money.length>0);assert.deepEqual(f.received,Array.from({length:8},(_,i)=>i).filter(a=>f.choices[a]===v.id));correct+=f.contractResults.filter(c=>c.correct).length;for(const c of f.contractResults)assert(c.motive&&c.change)}
 const used=new Set();for(const pair of s.final.pairs){assert(opposite(pair.a,pair.b));assert(!used.has(pair.a)&&!used.has(pair.b));used.add(pair.a);used.add(pair.b);assert.equal(s.final.choices[pair.a],pair.b);assert.equal(s.final.choices[pair.b],pair.a);assert.equal(pair.prizeA+pair.prizeB,100);if(pair.a===m&&pair.b===f)mutual++;else if([j,y].includes(pair.a)||[j,y].includes(pair.b))cross++;else npcPairs++;if(pair.prizeA===100||pair.prizeB===100)prize++}
 if(!used.has(j)||!used.has(y))solo++
 for(const promise of s.promises){assert(s.gifts.some(g=>g.from===promise.from&&g.to!==promise.to));assert(s.moments.some(e=>e.kind==='broken'&&e.from===promise.from&&e.to===promise.to))}
 renounce+=s.renounced.length;betrayal+=s.promises.length;dates+=s.dates.length;runs++
}
assert(mutual>0&&solo>0&&npcPairs>0&&cross>0&&prize>0&&renounce>0&&betrayal>0&&dates>0&&skip>0&&incoming>0&&correct>0)
console.log({runs,legacyStages:PHASES.length,newStages:STORY7.length,mutual,solo,npcPairs,cross,prize,renounce,betrayal,dates,skip,incoming,correct})
fs.rmSync(dir,{recursive:true,force:true})
