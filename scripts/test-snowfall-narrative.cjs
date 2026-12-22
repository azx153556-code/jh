const assert=require('node:assert/strict'), fs=require('node:fs'),ts=require('typescript'),vm=require('node:vm')
const cache=new Map()
function load(n){
 if(cache.has(n))return cache.get(n)
 const e={};cache.set(n,e)
 vm.runInNewContext(ts.transpileModule(fs.readFileSync('lib/'+n+'.ts','utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText,{exports:e,require:n=>load(n.replace(/^\.\//,'')),Set,Map,Date,Math,JSON,Error})
 return e
}
const {SCENES,STORY_BEATS}=load('snowfall-content'),{suspects,roles}=load('snowfall-public'),{init,view}=load('snowfall-room')
const photos=n=>fs.existsSync('public/snowfall/photos/'+n+'.webp')
assert.equal(SCENES.length,12)
for(const person of [...suspects,...Object.values(roles)]){
 assert(SCENES[0].story.some(t=>t.includes(person.name)),'intro name missing')
 assert(STORY_BEATS[0].some(b=>b.photo===person.photo),'intro portrait missing')
}
assert.equal(SCENES[0].roles.B.puzzle.kind,'order','no artificial intro cipher')
assert.equal(SCENES[0].roles.A.puzzle.kind,'keypad')
assert(STORY_BEATS[0].slice(1).every(b=>b.bgm==='carol'&&!b.amb&&!b.sfx),'intro music only')
for(const person of suspects){assert(photos(person.photo+'-worried'),'missing reaction portrait')}
let tasks=0,beats=0
for(const [i,ch] of SCENES.entries()){
 assert.equal(ch.story.length,STORY_BEATS[i].length,'story frame count')
 assert(ch.story.every(t=>t.trim().length>0))
 for(const b of STORY_BEATS[i]){assert(photos(b.photo),'story photo exists');beats++}
 for(const [k,line] of ch.story.entries()){
  const speaker=suspects.find(p=>line.startsWith(p.name+':')||line.includes(p.name+': “'))
  if(speaker)assert(STORY_BEATS[i][k].photo===speaker.photo||STORY_BEATS[i][k].photo===speaker.photo+'-worried','speaker and frame mismatch')
 }
 for(const r of ['A','B']){
  const p=ch.roles[r].puzzle
  assert(p.purpose&&p.purpose.length>15,'task purpose')
  assert(p.result&&p.result.length>10,'task consequence')
  assert.equal(ch.roles[r].evidence.length,3)
  const s=init(true,r);s.stage=i;s.started=true
  const before=view(s,r,'QA',0,true,true).scene.puzzle
  assert(before.purpose&&!before.result&&!before.answer,'no unsolved result/answer')
  s.solved[r]=true
  const after=view(s,r,'QA',0,true,true).scene.puzzle
  assert.equal(after.result,p.result,'resolved consequence')
  tasks++
 }
}
assert(STORY_BEATS[1].some(b=>b.photo==='p12-worried'),'discoverer reaction')
assert(STORY_BEATS[1].some(b=>b.photo==='p4-worried'),'doctor reaction')
console.log('PASS: 14 cast introductions, 12 reaction images, '+tasks+' task causes/results, '+beats+' story frames; solved-only results')
