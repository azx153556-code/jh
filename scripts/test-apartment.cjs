const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),ts=require('typescript'),{DatabaseSync}=require('node:sqlite'),{randomUUID,randomBytes,createHash}=require('node:crypto'),cp=require('node:child_process')
const d=fs.mkdtempSync(path.join(os.tmpdir(),'apartment-qa-'))
const sql=new DatabaseSync(':memory:');sql.exec(fs.readFileSync('drizzle/0000_tearful_hairball.sql','utf8'));sql.exec(fs.readFileSync('drizzle/0001_warm_arclight.sql','utf8'))
sql.prepare('INSERT INTO mystery_rooms (code,host,born,rev,data,a,b) VALUES(?,?,?,0,?,?,0)').run('ORIGSAVE','old',Date.now(),'{"game":"muyeon","saved":true}',Date.now())
global.__qaDB={prepare(q){const s=sql.prepare(q);return{bind(...args){return{async run(){const r=s.run(...args);return {meta:{changes:Number(r.changes)}}},async first(){return s.get(...args)||null}}}}}}
for(const [src,out] of [['lib/apartment-content.ts','apartment-content'],['lib/apartment-room.ts','apartment-room'],['app/api/apartment/route.ts','route']]){
 let source=fs.readFileSync(src,'utf8').replaceAll('@/lib/','./').replace("import {env} from 'cloudflare:workers'","const env={DB:global.__qaDB}")
 fs.writeFileSync(path.join(d,out+'.js'),ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText)
}
const {POST}=require(path.join(d,'route.js')),{CHAPTERS,REVEAL}=require(path.join(d,'apartment-content.js'))
const answers={J:['2','3','3','629','3','724','12','3'],Y:['3412','2','0217','341','4231','2','3','2413']}
const abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',make=(solo,role)=>({game:'apartment',solo,role,code:Array.from(randomBytes(8),a=>abc[a%32]).join(''),token:randomUUID()})
const opposite=r=>r==='J'?'Y':'J'
async function send(s,op,stage,val,id=randomUUID()){const response=await POST(new Request('http://localhost/api/apartment',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...s,op,id,stage,val})}));return{status:response.status,...await response.json()}}
async function run(solo,role){
 const a=make(solo,role),b={...a,role:opposite(role),token:solo?a.token:randomUUID()},bad={...a,token:randomUUID(),role:b.role}
 let x=await send(a,'create');assert.equal(x.stage,-1);assert.equal(x.me,role);assert(!x.chapter)
 assert.equal((await send(bad,'poll')).status,403)
 if(!solo){assert.equal((await send(a,'ready',-1)).status,400);x=await send(b,'join');assert.equal(x.me,b.role);assert.equal((await send(bad,'join')).status,403);x=await send(a,'ready',-1);assert.equal(x.stage,-1);x=await send(b,'ready',-1)}
 else x=await send(a,'ready',-1)
 assert.equal(x.stage,0)
 for(let i=0;i<CHAPTERS.length;i++){
  const one=await send(a,'poll');assert.equal(one.stage,i);assert.equal(one.me,role);assert(!one.chapter.own&&!one.chapter.peer&&!one.chapter.canAnswer);assert(!('answer' in one.chapter.puzzle));
  assert.equal((await send(a,'answer',i,answers[a.role][i])).status,400)
  x=await send(a,'inspect',i,'0');assert(x.chapter.own&&!x.chapter.peer&&!x.chapter.canAnswer)
  x=await send(b,'poll');assert(x.chapter.peer&&!x.chapter.own)
  x=await send(b,'inspect',i,'0');assert(x.chapter.canAnswer&&x.chapter.peer&&x.chapter.own)
  x=await send(a,'poll');assert(x.chapter.own&&x.chapter.peer);assert.equal(x.chapter.own.title,CHAPTERS[i][a.role].doc.title)
  x=await send(a,'hint',i);assert.equal(x.chapter.puzzle.hints.length,1);x=await send(a,'hint',i);assert.equal(x.chapter.puzzle.hints.length,2);x=await send(a,'hint',i);assert.equal(x.chapter.puzzle.hints.length,2)
  const uuid=randomUUID(),before=x.bad;x=await send(a,'answer',i,'99999999',uuid);assert.equal(x.bad,before+1);x=await send(a,'answer',i,'99999999',uuid);assert.equal(x.bad,before+1)
  if(i%2){const results=await Promise.all([send(a,'answer',i,answers[a.role][i]),send(b,'answer',i,answers[b.role][i])]);assert(results.every(r=>r.status===200));x=await send(a,'poll')}
  else {x=await send(a,'answer',i,answers[a.role][i]);assert.equal(x.stage,i);assert(x.done.includes(a.role));assert(x.chapter.puzzle.explanation);x=await send(b,'poll');assert(!x.chapter.puzzle.explanation);x=await send(b,'answer',i,answers[b.role][i])}
  assert.equal(x.stage,i+1);assert.equal(x.notes.length,i+1)
  x=await send(a,'answer',i,answers[a.role][i]);assert.equal(x.stage,i+1)
  assert.equal((await send(b,'poll')).stage,i+1)
 }
 assert(x.ending&&x.ending.reveal.length===REVEAL.length);assert(!x.chapter);console.log(solo?'SOLO':'DUO',role,'8 chapters / 16 puzzles PASS')
}
(async()=>{
 for(const solo of [true,false])for(const role of ['J','Y'])await run(solo,role);
 assert.equal(sql.prepare('SELECT data FROM mystery_rooms WHERE code=?').get('ORIGSAVE').data,'{"game":"muyeon","saved":true}')
 assert.equal((await send({...make(false,'Y'),code:'ORIGSAVE'},'join')).status,404)
 const photos=new Set(['cover','dawn',...CHAPTERS.map(c=>c.photo)])
 for(const n of photos){const b=fs.readFileSync('public/apartment/photos/'+n+'.webp');assert.equal(b.subarray(8,12).toString(),'WEBP')}
 const audio=new Set(['arrival','dawn','intro','ending','paper','knock','wrong','solve',...CHAPTERS.flatMap(c=>[c.ambient,c.score].filter(Boolean))])
 const hashes=new Set()
 for(const n of audio){const f='public/apartment/audio/'+n+'.mp3';const hash=createHash('sha256').update(fs.readFileSync(f)).digest('hex');assert(!hashes.has(hash));hashes.add(hash)
 const meta=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',f]));assert.equal(meta.streams[0].codec_name,'mp3');assert.equal(meta.streams[0].channels,2);assert(Number(meta.format.duration)>1.9)
 }
 console.log('PASS: all 64 correct submissions, wrong retry, duplicate requests, simultaneous submissions, isolation, prior saved row unchanged, '+photos.size+' distinct scene assets, '+audio.size+' audio assets')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{sql.close();fs.rmSync(d,{recursive:true,force:true})})
