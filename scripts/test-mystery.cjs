const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),ts=require('typescript'),{DatabaseSync}=require('node:sqlite'),{randomUUID,randomBytes}=require('node:crypto')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'mystery-api-'))
const sql=new DatabaseSync(':memory:')
sql.exec(fs.readFileSync('drizzle/0000_tearful_hairball.sql','utf8'))
sql.prepare('INSERT INTO rooms VALUES(?,?,?,?,?,?,?,?)').run('ORIGINAL','keep',null,Date.now(),7,'{"saved":true}',0,0)
sql.exec(fs.readFileSync('drizzle/0001_warm_arclight.sql','utf8'))
global.__qaDB={prepare(q){const s=sql.prepare(q);return{bind(...args){return{async run(){const r=s.run(...args);return{meta:{changes:Number(r.changes)}}},async first(){return s.get(...args)||null}}}}}}
for(const [src,out] of [['lib/mystery-content.ts','mystery-content'],['lib/mystery-scans.ts','mystery-scans'],['lib/mystery.ts','mystery'],['app/api/mystery/route.ts','route']]){
 const source=fs.readFileSync(src,'utf8').replaceAll('@/lib/','./').replace("import {env} from 'cloudflare:workers'","const env={DB:global.__qaDB}")
 fs.writeFileSync(path.join(dir,out+'.js'),ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText)
}
const {POST}=require(path.join(dir,'route.js'))
const {STORIES}=require(path.join(dir,'mystery-content.js'))
const answers={muyeon:{J:['231','12','2','312','312','213'],Y:['2','06','3412','247','368','24']},binyeo:{J:['2','231','2','231','40','2413'],Y:['12','3','12','427','24','3']}}
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',make=(game,solo,role)=>({code:Array.from(randomBytes(8),a=>alphabet[a%32]).join(''),token:randomUUID(),role,game,solo})
async function send(s,op,stage,val,id=randomUUID()){const response=await POST(new Request('http://localhost/api/mystery',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...s,op,id,stage,val})}));return{status:response.status,...await response.json()}}
const other=r=>r==='J'?'Y':'J'
let total=0
async function run(game,solo,hostRole){
 const host=make(game,solo,hostRole),second={...host,token:solo?host.token:randomUUID(),role:other(hostRole)}
 const roles={[hostRole]:host,[second.role]:second}
 let r=await send(host,'create');assert.equal(r.status,200);assert.equal(r.stage,-1);assert.equal(r.me,hostRole)
 const third={...host,token:randomUUID(),role:other(hostRole)}
 assert.equal((await send(third,'poll')).status,403)
 if(solo){assert.equal((await send(third,'join')).status,403)}
 else{
  assert.equal((await send(host,'ready',-1)).status,400)
  r=await send(second,'join');assert.equal(r.status,200);assert.equal(r.me,second.role)
  assert.equal((await send(third,'join')).status,403)
  assert.equal((await send({...host,role:second.role},'ready',-1)).status,403)
  r=await send(host,'ready',-1);assert.equal(r.stage,-1);assert.equal(r.done.length,1)
  r=await send(second,'ready',-1)
 }
 if(solo)r=await send(host,'ready',-1)
 assert.equal(r.stage,0)
 for(let i=0;i<6;i++){
  for(const role of ['J','Y']){
   const seat=roles[role];r=await send(seat,'poll')
   assert.equal(r.stage,i);assert.equal(r.me,role);assert(!r.ending);assert(!('answer' in r.chapter.puzzle));assert(!r.chapter.canAnswer)
   assert.equal(r.chapter.clues.length,3);assert(r.chapter.clues.every(c=>!c.text&&!('scan' in c)));assert.equal((await send(seat,'answer',i,answers[game][role][i])).status,400)
   assert.equal((await send(seat,'hint',i)).status,400)
   for(let j=0;j<3;j++){
    r=await send(seat,'inspect',i,String(j));assert.equal(r.status,200);assert.equal(r.chapter.clues[j].text,STORIES[game].chapters[i][role].clues[j].text)
   }
  }
  for(const role of ['J','Y']){
   const seat=roles[role];r=await send(seat,'poll')
   assert(r.chapter.canAnswer);assert(r.chapter.peerClues.every(c=>c.text&&Array.isArray(c.scan)));assert.equal(r.chapter.puzzle.length,answers[game][role][i].length)
   r=await send(seat,'hint',i);assert.equal(r.hints,1);r=await send(seat,'hint',i);assert.equal(r.hints,2);r=await send(seat,'hint',i);assert.equal(r.hints,2)
  }
  const wrongId=randomUUID(),before=r.bad
  r=await send(host,'answer',i,'99999999',wrongId);assert.equal(r.bad,before+1);assert.equal(r.stage,i)
  r=await send(host,'answer',i,'99999999',wrongId);assert.equal(r.bad,before+1)
  if(i%2===0){r=await send(host,'answer',i,answers[game][hostRole][i]);assert.equal(r.stage,i);assert.deepEqual(r.done,[hostRole]);assert(r.chapter.puzzle.explanation)
   r=await send(second,'poll');assert.deepEqual(r.done,[hostRole]);assert(!r.chapter.puzzle.explanation)
   r=await send(second,'answer',i,answers[game][second.role][i]);assert.equal(r.stage,i+1)
  }else{
   const results=await Promise.all([send(host,'answer',i,answers[game][hostRole][i]),send(second,'answer',i,answers[game][second.role][i])]);assert(results.every(x=>x.status===200));r=await send(host,'poll');assert.equal(r.stage,i+1)
  }
  r=await send(second,'answer',i,answers[game][second.role][i]);assert.equal(r.stage,i+1);assert.equal(r.notes.length,i+1)
 }
 for(const seat of [host,second]){r=await send(seat,'poll');assert.equal(r.stage,6);assert.equal(r.notes.length,6);assert.equal(r.ending.reveal.length,5);assert.equal(r.bad,6);assert(!r.chapter)}
 total++;console.log(game,solo?'solo':'duo','host',hostRole,'PASS')
}
;(async()=>{
 for(const [game,story] of Object.entries(STORIES))for(const [i,ch] of story.chapters.entries())for(const role of ['J','Y']){const p=ch[role].puzzle;assert.equal(p.answer,answers[game][role][i],game+' '+i+' '+role);if(p.type!=='code')assert([...p.answer].every(n=>Number(n)>0&&Number(n)<=p.options.length))}
 for(const game of ['muyeon','binyeo'])for(const solo of [true,false])for(const role of ['J','Y'])await run(game,solo,role)
 assert.deepEqual(sql.prepare('SELECT rev,data FROM rooms WHERE code=?').get('ORIGINAL'),Object.assign(Object.create(null),{rev:7,data:'{"saved":true}'}))
 console.log(total+' complete story runs, 96 successful puzzle submissions, privacy, roles, simultaneous writes, retry idempotency, old save preservation PASS')
 sql.close();fs.rmSync(dir,{recursive:true,force:true})
})().catch(e=>{console.error(e);process.exitCode=1})
