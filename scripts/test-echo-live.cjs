const assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),ts=require('typescript'),{DatabaseSync}=require('node:sqlite'),{randomUUID,randomBytes,createHash}=require('node:crypto'),cp=require('node:child_process')
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sf-qa-'))
const sql=new DatabaseSync(':memory:');for(const n of ['0000_tearful_hairball','0001_warm_arclight'])sql.exec(fs.readFileSync('drizzle/'+n+'.sql','utf8'))
sql.prepare('INSERT INTO mystery_rooms (code,host,born,rev,data,a,b) VALUES(?,?,?,0,?,?,0)').run('PRVGSAVE','old',Date.now(),'{"game":"handover","saved":true}',Date.now())
global.__qaDB={prepare(q){const s=sql.prepare(q);return{bind(...args){return{async run(){const r=s.run(...args);return {meta:{changes:Number(r.changes)}}},async first(){return s.get(...args)||null}}}}}}
for(const [src,out] of [['lib/echo-live-public.ts','echo-live-public'],['lib/echo-live-regions.ts','echo-live-regions'],['lib/echo-live-content.ts','echo-live-content'],['lib/echo-live-room.ts','echo-live-room'],['app/api/echo-live/route.ts','route']]){
 let source=fs.readFileSync(src,'utf8').replaceAll('@/lib/','./').replace("import {env} from 'cloudflare:workers'","const env={DB:global.__qaDB}")
 fs.writeFileSync(path.join(tmp,out+'.js'),ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}}).outputText)
}
const {POST}=require(path.join(tmp,'route.js')),{SCENES,STORY_BEATS,END_BEATS,solution}=require(path.join(tmp,'echo-live-content.js')),{suspects,motives,proofs}=require(path.join(tmp,'echo-live-public.js'))
const abc='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',make=(solo,role)=>({solo,role,code:Array.from(randomBytes(8),a=>abc[a%abc.length]).join(''),token:randomUUID()}),other=r=>r==='A'?'B':'A'

const expected={A:[['1500'],['안내판','안전콘','녹음 부스'],['1503'],['파일 교체','촬영 요청 전화','빗장 잠금','자동 재생']],B:[['후원 영상 채널로 나온 리허설 녹음'],['발자국은 실종 전에 들어온 사람이 남겼다'],['F02'],['자선 공연','합창단 원음','광고 공개']]}
async function send(s,op,stage=0,val,id=randomUUID(),pos){const response=await POST(new Request('http://localhost/api/echo-live',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({...s,op,id,stage,val,pos})}));return{status:response.status,...await response.json()}}
let corrects=0,inspections=0
function guard(test,name){if(!test)throw new Error(name)}
async function run(solo,role,mode){
 const a=make(solo,role),b={...a,role:other(role),token:solo?a.token:randomUUID()},intruder={...a,token:randomUUID(),role:b.role}
 let x=await send(a,'create');guard(x.status===200&&x.me===role&&!x.started&&!x.scene,'create')
 guard((await send(intruder,'poll')).status===403,'auth')
 if(!solo){guard((await send(a,'ready')).status===400,'premature ready');x=await send(b,'join');guard(x.me===b.role,'join');guard((await send(intruder,'join')).status===403,'third join');x=await send(a,'ready');guard(!x.started,'barrier');x=await send(b,'ready');guard((await send({...a,role:b.role},'inspect',0,'invalid')).status===403,'role')}
 else{x=await send(a,'ready');guard((await send(intruder,'join')).status===403,'solo auth')}
 guard(x.started,'start')
 for(let i=0;i<SCENES.length;i++){
  for(const who of [a,b]){
   const v=await send(who,'poll',i);guard(v.stage===i&&v.me===who.role&&v.scene.documents.length===0,'fresh stage '+i);guard(!('answer' in v.scene.puzzle)&&!('hint' in v.scene.puzzle)&&v.ending.length===0&&!v.result,'no secrets');guard(v.history.slice(i+1).every(h=>!h.title&&!h.photo),'future scenes hidden');guard(v.scene.pins.length===3&&v.scene.story.length===v.scene.beats.length,'scene pins/beats');guard((await send(who,'solve',i,expected[who.role][i])).status===400,'solve before inspect')
  }
  if(i===2){
   guard((await send(a,'rank',i,{id:'g2',rating:'높음',note:'검수용 메모'})).status===200,'rank');const privateView=await send(b,'poll',i);guard(!privateView.board.g2,'board privacy');guard((await send(a,'interview',i,{id:'g2'})).board.g2.reply,'interview')
  }
  if(!solo){const v=await send(a,'poll',i,undefined,randomUUID(),{x:23,y:72,stage:i,frame:STORY_BEATS[i][0].photo});const z=await send(b,'poll',i);guard(z.peerPosition?.x===23,'cursor sync');await send(a,'chat',i,'기록 대조');guard((await send(b,'poll',i)).chat.at(-1).role===role,'chat')}
  for(const who of [a,b]){
   guard((await send(who,'inspect',i,SCENES[i].roles[other(who.role)].evidence[0].id)).status===400,'opposite role inspect')
   for(const d of SCENES[i].roles[who.role].evidence){x=await send(who,'inspect',i,d.id);guard(x.status===200&&x.scene.documents.some(c=>c.id===d.id),'inspect');inspections++}
   const v=await send(who,'poll',i);guard(v.notebook.length===(i+1)*3,'notebook')
   const key=i+':'+SCENES[i].roles[who.role].evidence[0].id;guard((await send(who,'share',i,key)).status===200,'share')
  }
  guard((await send(b,'poll',i)).sharedDocs.length===(i+1)*(solo?3:1),'shared persisted')
  const hint=await send(a,'hint',i);guard(!!hint.scene.hint,'hint');const wrongid=randomUUID(),before=hint.wrong
  x=await send(a,'solve',i,['incorrect'],wrongid);guard(x.wrong===before+1&&x.stage===i,'wrong retry');x=await send(a,'solve',i,['incorrect'],wrongid);guard(x.wrong===before+1,'dedupe')
  for(const who of [a,b])guard(JSON.stringify(SCENES[i].roles[who.role].puzzle.answer)===JSON.stringify(expected[who.role][i]),'independent expected '+i)
  if(i%2&&!solo){const both=await Promise.all([send(a,'solve',i,expected[a.role][i]),send(b,'solve',i,expected[b.role][i])]);guard(both.every(r=>r.status===200),'concurrent solve');x=await send(a,'poll')}
  else{x=await send(a,'solve',i,expected[a.role][i]);guard(x.stage===i&&x.solved[a.role]&&!x.solved[b.role],'solve barrier');x=await send(b,'solve',i,expected[b.role][i])}
  corrects+=2;guard(x.stage===i+1,'advance')
 }
 guard(x.finalizing&&!x.ended&&!x.ending.length&&x.progress===24,'final gate')
 guard(x.notebook.length===12&&x.sharedDocs.length===12,'final all clues');const bad={suspect:'unknown',motive:'판단 유보',proof:'판단 유보'},good={...solution}
 guard((await send(a,'conclude',4,{suspect:'bad'})).status===400,'invalid conclusion')
 x=await send(a,'conclude',4,mode===0||mode===1?good:bad);guard(x.finalizing&&x.submitted[a.role]&&!x.ending.length&&!x.result,'only first sealed')
 const v=await send(b,'poll',4);guard(v.submitted[a.role]&&!v.result&&!v.ending.length,'other view sealed')
 guard((await send(a,'conclude',4,bad)).status===400,'no overwrite')
 x=await send(b,'conclude',4,mode===0?good:bad);guard(x.ended&&x.stage===5&&x.ending.length===6&&x.endingBeats.length===6,'ending reveal')
 guard(x.result.score[a.role]===(mode===0||mode===1?3:0)&&x.result.score[b.role]===(mode===0?3:0),'ending score')
 console.log(solo?'SOLO':'DUO',role,'6 chapters / 8 puzzles / sealed final PASS')
}
(async()=>{
 let mode=0;for(const solo of [true,false])for(const role of ['A','B'])await run(solo,role,mode++%3)
 guard(sql.prepare('SELECT data FROM mystery_rooms WHERE code=?').get('PRVGSAVE').data==='{"game":"handover","saved":true}','old save preserved')
 guard((await send({...make(false,'B'),code:'PRVGSAVE'},'join')).status===404,'game isolation')
 const old={...make(true,'A')};sql.prepare('INSERT INTO mystery_rooms (code,host,born,rev,data,a,b) VALUES(?,?,?,0,?,?,0)').run(old.code,old.token,Date.now(),'{"game":"echo","stage":3}',Date.now())
 guard((await send(old,'join')).status===409,'archive isolation');guard(JSON.parse(sql.prepare('select data from mystery_rooms where code=?').get(old.code).data).stage===3,'archive save preserved')
 const photos=new Set(['isol','hangyeol','hero','stage','foyer',...suspects.map(x=>x.photo),...SCENES.map(c=>c.photo),...STORY_BEATS.flat().map(b=>b.photo),...END_BEATS.map(b=>b.photo),...SCENES.flatMap(c=>Object.values(c.roles).flatMap(r=>[r.photo,...r.evidence.map(d=>d.image)])),...suspects.map(p=>p.photo+'-alert')])
 const oldImages=new Set(fs.readdirSync('public/snowfall/photos/').map(n=>createHash('sha256').update(fs.readFileSync('public/snowfall/photos/'+n)).digest('hex')))
 for(const n of photos){const data=fs.readFileSync('public/echo/photos/'+n+'.webp');guard(!oldImages.has(createHash('sha256').update(data).digest('hex')),'hotel image reuse');guard(data.subarray(8,12).toString()==='WEBP','photo format')}
 const sounds=new Set(['overture','pulse','dressing-room','backline','booth','monitor','return',...SCENES.flatMap(c=>[c.amb,c.bgm,...Object.values(c.roles).flatMap(r=>r.evidence.map(d=>d.sfx))].filter(Boolean))])
 for(const b of [...STORY_BEATS.flat(),...END_BEATS])for(const n of [b.amb,b.bgm,b.sfx])if(n)sounds.add(n)
 const hashes=new Set();for(const n of sounds){const f='public/echo/audio/'+n+'.mp3',h=createHash('sha256').update(fs.readFileSync(f)).digest('hex');guard(!hashes.has(h),'distinct audio');hashes.add(h);const m=JSON.parse(cp.execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',f]));guard(m.streams[0].codec_name==='mp3'&&m.streams[0].channels===2&&Number(m.format.duration)>.08,'audio format')}
 for(const ch of SCENES)for(const r of Object.values(ch.roles)){for(const e of r.evidence)guard(e.x>0&&e.x<100&&e.y>0&&e.y<100,'pin bounds');guard(r.evidence.length===3,'evidence count')}
 for(const beats of STORY_BEATS)for(let i=1;i<beats.length;i++)guard(beats[i].photo!==beats[i-1].photo,'image transition')

 guard(!/야외|호텔|반입구으로|눈보라|바닷|뱃고동|설원|산책로|크리스마스|지배인|수변공원|강태준|한서윤|차양|야간/.test(JSON.stringify([...SCENES,...STORY_BEATS.flat(),...suspects])),'indoor setting')
 guard(STORY_BEATS[0].every((b,i,a)=>i===0||b.time>=a[i-1].time),'monotone matinee clock')
 guard(SCENES.reduce((n,s)=>n+s.minutes,0)>=20,'target duration plan')
 console.log('PASS: '+corrects+' correct puzzle submissions; '+inspections+' evidence inspections; '+photos.size+' photo references; '+sounds.size+' unique audio cues; authentication, replay, simultaneous solves, shared documents, private ratings, end sealing, save isolation.')
})().catch(e=>{console.error('QA FAIL:',e.message);process.exitCode=1}).finally(()=>{sql.close();fs.rmSync(tmp,{recursive:true,force:true})})
