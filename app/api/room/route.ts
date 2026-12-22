import {newSignal,moveSignal,signalView,type Signal} from '@/lib/signal6'
import type {Love} from '@/lib/romance'
import {env} from 'cloudflare:workers'
import {cases as village,ward} from '@/lib/cases'
export const dynamic='force-dynamic'
type R='J'|'Y'
type State={renew?:Signal,love?:Love,hospital?:boolean,found?:R[],solo:boolean,host:R,stage:number,done:R[],shared:R[],hints:Record<R,number>,bad:number,history:string[],chat:string[],vote:Partial<Record<R,string>>,swap:string}
type Row={code:string,host:string,guest:string|null,born:number,rev:number,data:string,a:number,b:number}
const other=(r:R):R=>r==='J'?'Y':'J'
const reply=(x:object,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error:string,status=400)=>reply({error},status)
const ttl=86400000
export async function POST(req:Request){
 try{
 const db=env.DB!;const {op,code,token,role,stage,id,val,solo,hospital,love,edition}=await req.json() as Record<string,string>
 if(!/^[A-Z2-9]{8}$/.test(code)||!/^[a-f0-9-]{36}$/.test(token))return fail('8자리 방 코드를 확인해 줘.')
 const now=Date.now()
 if(op==='create'){
 const s:State={renew:love?newSignal():undefined,love:undefined,hospital:!love&&!!hospital,solo:!love&&!!solo,host:!love&&role==='Y'?'Y':'J',stage:!love&&solo?-1:-2,done:[],shared:[],hints:{J:0,Y:0},bad:0,history:[],chat:[],vote:{},swap:''}
 await db.prepare('INSERT OR IGNORE INTO rooms (code,host,born,rev,data,a,b) VALUES(?,?,?,0,?,?,0)').bind(code,token,now,JSON.stringify(s),now).run()
 if(Math.random()<.08)await db.prepare('DELETE FROM rooms WHERE code IN (SELECT code FROM rooms WHERE born<? LIMIT 100)').bind(now-ttl).run()
 }
 for(let i=0;i<9;i++){
 const row=await db.prepare('SELECT * FROM rooms WHERE code=?').bind(code).first<Row>()
 if(!row||row.born<now-ttl)return fail('방이 없거나 24시간이 지나 만료됐어.',404)
 const s:State=JSON.parse(row.data)
 if(s.love)return fail('이전 LOVE SIGNAL 방은 보관되었습니다. 게임 선택 화면에서 새 방을 만들어 주세요.',410)
 const cases=s.hospital?ward:village
 const host=token===row.host
 if(op==='create'&&!host)return fail('코드가 겹쳤어. 다시 만들어 줘.',409)
 if(op==='join'&&!host&&!row.guest&&!s.solo){
 await db.prepare('UPDATE rooms SET guest=?, b=?, rev=rev+1 WHERE code=? AND guest IS NULL').bind(token,now,code).run();continue
 }
 if(!host&&row.guest!==token)return fail(op==='join'?'이미 두 자리가 찼어. 기존 기기에서는 이어하기를 눌러 줘.':'저장된 방 권한이 유효하지 않아.',403)
 const me:R=s.solo?(role==='Y'?'Y':'J'):host?s.host:other(s.host)
 const peer=other(me),ready=!!row.guest||s.solo
 let msg='',write=false
 const fresh=op!=='poll'&&op!=='join'&&op!=='create'&&typeof id==='string'&&!s.history.includes(id)
 if(fresh&&Number(stage)===s.stage&&role===me){
 write=true;s.history=[...s.history.slice(-35),id]
 if(s.renew){const error=moveSignal(s as State&{renew:Signal},me,op,val,ready);if(error)return fail(error)}else{
 const k=s.stage,task=cases[k]?.[me]
 const push=(t:string)=>{s.chat=[...s.chat.slice(-29),t]}
 const complete=()=>{if(!s.done.includes(me))s.done.push(me)
 if(s.done.length===2){s.stage++;s.done=[];s.shared=[];s.hints={J:0,Y:0};s.swap='';if(s.stage>0&&s.stage<=8)push('· '+cases[s.stage-1].title+' 조사 완료')}}
 if(op==='swap'&&k===-2&&ready){
 if(s.swap===peer){s.host=other(s.host);s.swap='';s.done=[]}else{s.swap=s.swap===me?'':me;s.done=[]}}
 if(op==='cancel'&&k===-2)s.swap=''
 if(op==='ready'&&(k===-2||k===-1)&&ready&&!s.swap){if(s.solo)s.done=[peer];complete()}
 if(op==='search'&&k===1&&!s.hospital){
 s.found??=[];if(!s.found.includes(me)){s.found.push(me);push(me+' · 서림대학교 학생증 두 장 발견')}}
 if(op==='share'&&task&&!s.shared.includes(me)){s.shared.push(me);push(me+' · '+task.doc+' 공유')}
 if(op==='hint'&&task)s.hints[me]=Math.min(2,s.hints[me]+1)
 if(op==='chat'&&typeof val==='string'&&val.trim())push(me+'  '+val.trim().slice(0,120))
 if(op==='answer'&&task&&!s.done.includes(me)){
 if(val===task.answer){complete();msg='정답 확인'}else{s.bad++;msg='기록과 맞지 않아. 단서를 다시 확인해 봐.'}}
 if(op==='vote'&&k===8&&['0','1','2'].includes(val)&&!s.done.includes(me)){s.vote[me]=val;complete()}
 }
 }
 if(write||now-(host?row.a:row.b)>6000){
 const update=await db.prepare('UPDATE rooms SET data=?, a=?, b=?, rev=rev+1 WHERE code=? AND rev=?').bind(JSON.stringify(s),host?now:row.a,host?row.b:now,code,row.rev).run()
 if(!update.meta.changes)continue
 row.rev++
 }
 const who=s.solo?me:host?s.host:other(s.host),p=other(who),c=cases[s.stage],q=c?.[who]
 if(s.renew)return reply({code,me:who,hospital:false,solo:false,ready,online:now-(host?row.b:row.a)<22000,rev:row.rev,stage:s.stage,done:s.done.includes(who)?[who]:[],renew:signalView(s.renew,who,s.stage)})
 const task=q?{doc:q.doc,rows:q.rows,q:q.q,options:q.options,len:q.answer.length,hint:s.hints[who]?q.hint:'',why:s.hints[who]>1?q.why:''}:null
 return reply({code,hospital:!!s.hospital,found:s.found||[],me:who,ready,online:s.solo||now-(host?row.b:row.a)<22000,rev:row.rev,stage:s.stage,solo:s.solo,swap:s.swap,chat:s.chat,done:s.done,shared:s.shared,bad:s.bad,msg,task,title:c?.title,text:c?.text,sound:c?.sound,clue:c&&(s.solo||s.shared.includes(p))?{doc:c[p].doc,rows:c[p].rows}:null,notes:cases.slice(0,Math.max(0,s.stage)).map(a=>a.find),ending:s.stage===9?Number(s.vote.J)*3+Number(s.vote.Y):null})
 }
 return fail('동시 요청이 많아. 한 번 더 눌러 줘.',503)
 }catch{return fail('연결이 불안정해. 잠시 후 다시 시도해 줘.',503)}
}
