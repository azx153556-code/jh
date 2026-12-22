const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),ts=require('typescript'),{DatabaseSync}=require('node:sqlite'),{randomUUID,randomBytes,createHash}=require('node:crypto'),cp=require('node:child_process')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'ms-qa-'))
const sql=new DatabaseSync(':memory:');for(const n of ['0000_tearful_hairball','0001_warm_arclight'])sql.exec(fs.readFileSync('drizzle/'+n+'.sql','utf8'))
sql.prepare('INSERT INTO mystery_rooms (code,host,born,rev,data,a,b) VALUES(?,?,?,0,?,?,0)').run('PRVGSAVE','old',Date.now(),'{"game":"muyeon","saved":true}',Date.now())
global.__qaDB={prepare(q){const s=sql.prepare(q);return{bind(...args){return{async run(){const r=s.run(...args);return {meta:{changes:Number(r.changes)}}},async first(){return s.get(...args)||null}}}}}}
for(const [src,out] of [['lib/myeongseong-content.ts','myeongseong-content'],['lib/myeongseong-room.ts','myeongseong-room'],['app/api/myeongseong/route.ts','route']]){
 let source=fs.readFileSync(src,'utf8').replaceAll('@/lib/','./').replace("import {env} from 'cloudflare:workers'","const env={DB:global.__qaDB}")
 fs.writeFileSync(path.join(tmp,out+'.js'),ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText)
}
const {POST}=require(path.join(tmp,'route.js')),{SCENES,ENDING,STORY_BEATS,END_BEATS,OBJECTS,investigationPhoto}=require(path.join(tmp,'myeongseong-content.js'))
const expected={A:[['2610'],['게시판','급수대','명패'],['13번'],['화재 점검 기록','수정 지시서','최종 보고서'],['3','1','5','2'],['N03'],['13명','12명','1명'],['13번','서은별','출석']],B:[['B 보관함'],['203'],['서은별'],['MS0623'],['REC'],['기록 확인','이름 호명','퇴실 확인'],['미술 준비실','동쪽 비상계단','운동장'],['미대피','야간 자율학습 참가','기록 누락']]}
const abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',make=(solo,role)=>({solo,role,code:Array.from(randomBytes(8),a=>abc[a%abc.length]).join(''),token:randomUUID()})
const other=r=>r==='A'?'B':'A'
async function send(s,op,stage=0,val,id=randomUUID(),pos){const response=await POST(new Request('http://localhost/api/myeongseong',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...s,op,id,stage,val,pos})}));return{status:response.status,...await response.json()}}
async function run(solo,role){
 const a=make(solo,role),b={...a,role:other(role),token:solo?a.token:randomUUID()},intruder={...a,token:randomUUID(),role:b.role}
 let x=await send(a,'create');assert.equal(x.status,200);assert.equal(x.me,role);assert(!x.started)
 assert.equal((await send(intruder,'poll')).status,403)
 if(!solo){assert.equal((await send(a,'ready')).status,400);x=await send(b,'join');assert.equal(x.me,b.role);assert.equal((await send(intruder,'join')).status,403);x=await send(a,'ready');assert(!x.started);x=await send(b,'ready');assert.equal((await send({...a,role:b.role},'inspect',0,'permit')).status,403)}
 else {x=await send(a,'ready');assert.equal((await send(intruder,'join')).status,403)}
 assert(x.started)
 for(let i=0;i<SCENES.length;i++){
  const one=await send(a,'poll',i);assert.equal(one.stage,i);assert.equal(one.me,role);assert.equal(one.scene.documents.length,0);assert(!('answer' in one.scene.puzzle));assert(!('hint' in one.scene.puzzle));assert.equal(one.scene.pins.length,3);assert.equal(one.scene.beats.length,one.scene.story.length);assert.equal(one.scene.investigation.photo,investigationPhoto(i,role));for(const pin of one.scene.pins){const o=OBJECTS[pin.id];assert.equal(o.frame,one.scene.investigation.photo);assert.equal(pin.x,o.x);assert.equal(pin.y,o.y);assert(pin.x>o.bounds[0]&&pin.x<o.bounds[2]&&pin.y>o.bounds[1]&&pin.y<o.bounds[3])}
  assert.equal((await send(a,'solve',i,expected[a.role][i])).status,400)
  assert.equal((await send(a,'inspect',i,SCENES[i].roles[b.role].evidence[0].id)).status,400)
  if(!solo){await send(a,'poll',i,undefined,randomUUID(),{x:23,y:72,stage:i,frame:one.scene.beats[0].photo});const pos=await send(b,'poll',i);assert.equal(pos.peerPosition.x,23);assert.equal(pos.peerPosition.y,72);assert.equal(pos.peerPosition.frame,one.scene.beats[0].photo);const ch=await send(a,'chat',i,'단서를 대조해 봐');assert.equal(ch.chat.at(-1).text,'단서를 대조해 봐');assert.equal((await send(b,'poll',i)).chat.at(-1).role,role)}
  for(const person of [a,b]){
   for(const d of SCENES[i].roles[person.role].evidence){x=await send(person,'inspect',i,d.id);assert.equal(x.status,200);assert(x.scene.documents.some(c=>c.id===d.id&&c.image==='v13-prop-'+d.id))}
   x=await send(person,'poll',i);assert.equal(x.scene.documents.length,3);assert.equal(x.notebook.length,(i+1)*3)
  }
  const hint=await send(a,'hint',i);assert(hint.scene.hint)
  const wrongid=randomUUID();const before=hint.wrong;x=await send(a,'solve',i,['incorrect'],wrongid);assert.equal(x.wrong,before+1);assert.equal(x.stage,i);x=await send(a,'solve',i,['incorrect'],wrongid);assert.equal(x.wrong,before+1)
  assert.deepEqual(SCENES[i].roles[a.role].puzzle.answer,expected[a.role][i]);assert.deepEqual(SCENES[i].roles[b.role].puzzle.answer,expected[b.role][i])
  if(i%2&&!solo){const both=await Promise.all([send(a,'solve',i,expected[a.role][i]),send(b,'solve',i,expected[b.role][i])]);assert(both.every(r=>r.status===200));x=await send(a,'poll')}
  else{x=await send(a,'solve',i,expected[a.role][i]);assert.equal(x.stage,i);assert(x.solved[a.role]);assert(!x.solved[b.role]);x=await send(b,'solve',i,expected[b.role][i]);assert.equal(x.stage,i+1)}
  assert.equal(x.stage,i+1);assert.equal((await send(a,'solve',i,expected[a.role][i])).stage,i+1);assert.equal((await send(b,'poll')).stage,i+1)
 }
 assert(x.ended);assert.equal(x.progress,48);assert.equal(x.ending.length,ENDING.length);assert.equal(x.endingBeats.length,ENDING.length);assert(!x.scene)
 console.log(solo?'SOLO':'DUO',role,'8 chapters / 16 puzzles PASS')
}
(async()=>{
 for(const solo of [true,false])for(const role of ['A','B'])await run(solo,role)
 assert.equal(sql.prepare('SELECT data FROM mystery_rooms WHERE code=?').get('PRVGSAVE').data,'{"game":"muyeon","saved":true}')
 assert.equal((await send({...make(false,'B'),code:'PRVGSAVE'},'join')).status,404)
 const photos=new Set(['a','b','ghost','drawer',...SCENES.map(c=>c.photo),...STORY_BEATS.flat().map(b=>b.photo),...END_BEATS.map(b=>b.photo),...Object.values(OBJECTS).map(o=>o.frame),...Object.keys(OBJECTS).map(id=>'v13-prop-'+id)])
 for(const n of photos){const data=fs.readFileSync('public/myeongseong/photos/'+n+'.webp');assert.equal(data.subarray(8,12).toString(),'WEBP')}
 const audio=new Set(['end','opening','rain',...SCENES.flatMap(c=>[c.amb,c.bgm,c.entry,c.exit,...Object.values(c.roles).flatMap(r=>r.evidence.map(d=>d.sfx))].filter(Boolean))])
 for(const b of [...STORY_BEATS.flat(),...END_BEATS])for(const n of [b.amb,b.bgm,b.sfx])if(n)audio.add(n);assert.equal(Object.keys(OBJECTS).length,48);for(const beats of STORY_BEATS)for(let i=1;i<beats.length;i++)assert.notEqual(beats[i].photo,beats[i-1].photo);const hashes=new Set();for(const n of audio){const f='public/myeongseong/audio/'+n+'.mp3';const h=createHash('sha256').update(fs.readFileSync(f)).digest('hex');assert(!hashes.has(h));hashes.add(h);const m=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',f]));assert(m.streams[0].codec_name==='mp3'&&m.streams[0].channels===2);assert(Number(m.format.duration)>.08)}
 assert.equal(SCENES.reduce((t,s)=>t+s.minutes,0),60)
 console.log('PASS: 64 correct puzzle submissions, 192 evidence inspections, role permissions, replay, wrong retries, both-ready barrier, concurrent solves, cursor and chat sync, save isolation, '+photos.size+' photos / '+audio.size+' distinct audio assets.')
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{sql.close();fs.rmSync(tmp,{recursive:true,force:true})})
