import {env} from 'cloudflare:workers'
import {init,mutate,view,type State} from '@/lib/echo-live-room'
import {peer,type Role} from '@/lib/echo-live-public'
export const dynamic='force-dynamic'
type Row={code:string,host:string,guest:string|null,born:number,rev:number,data:string,a:number,b:number}
const reply=(value:object,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error:string,status=400)=>reply({error},status)
const isRole=(s:unknown):s is Role=>s==='A'||s==='B'
const isPos=(v:unknown):v is {x:number,y:number,stage:number,frame?:string}=>!!v&&typeof v==='object'&&['x','y'].every(k=>typeof (v as Record<string,unknown>)[k]==='number'&&Number.isFinite((v as Record<string,number>)[k])&&(v as Record<string,number>)[k]>=0&&(v as Record<string,number>)[k]<=100)&&Number.isInteger((v as {stage:number}).stage)
export async function POST(req:Request){
 try{
 const db=env.DB!,input=await req.json() as Record<string,unknown>,{op,code,token,role,solo,id,stage,val,pos}=input
 if(typeof code!=='string'||!/^[A-HJ-NP-Z2-9]{8}$/.test(code)||typeof token!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(token))return fail('8자리 방 코드 또는 접속 정보를 확인하세요.')
 if(typeof op!=='string'||!['create','join','poll','ready','inspect','solve','hint','chat','rank','interview','share','conclude'].includes(op)||!isRole(role))return fail('잘못된 요청입니다.')
 const now=Date.now()
 if(op==='create'){
  if(typeof solo!=='boolean')return fail('플레이 모드를 선택하세요.')
  await db.prepare('INSERT OR IGNORE INTO mystery_rooms (code,host,born,rev,data,a,b) VALUES(?,?,?,0,?,?,0)').bind(code,token,now,JSON.stringify(init(solo,role,now)),now).run()
 }
 for(let attempt=0;attempt<15;attempt++){
  const row=await db.prepare('SELECT * FROM mystery_rooms WHERE code=?').bind(code).first<Row>()
  if(!row||now-row.born>7*86400000)return fail('방이 없거나 7일이 지나 만료되었습니다.',404)
  const s=JSON.parse(row.data) as State
  if(String(s.game)==='echo'&&op!=='create')return fail('이전 버전에서 만든 방입니다.',409);if(s.game!=='echo-live')return fail(op==='create'?'방 코드가 겹쳤습니다. 새 방을 만들어 주세요.':'잔향의 방 코드가 아닙니다.',op==='create'?409:404)
  const host=row.host===token
  if(op==='create'&&!host)return fail('방 코드가 겹쳤습니다. 다시 만들어 주세요.',409)
  if(op==='join'&&!host&&!row.guest&&!s.solo){
   await db.prepare('UPDATE mystery_rooms SET guest=?, b=?, rev=rev+1 WHERE code=? AND guest IS NULL AND rev=?').bind(token,now,code,row.rev).run()
   continue
  }
  if(!host&&row.guest!==token)return fail(s.solo?'1인 전용 방입니다.':'방이 가득 찼거나 접속 정보가 유효하지 않습니다.',403)
  const me:Role=s.solo&&host?role:host?s.hostRole:peer(s.hostRole)
  const joined=s.solo||!!row.guest
  let changed=false,message:string|undefined
  if(!['create','join','poll'].includes(op)){
   if(role!==me)return fail('다른 사람의 역할로 진행할 수 없습니다.',403)
   if(typeof id!=='string'||id.length>80)return fail('요청 번호가 유효하지 않습니다.')
   if(s.ids.includes(id))message='이미 처리된 요청입니다.'
   else if(stage!==s.stage&&!['ready','chat'].includes(op))message='동료와 진행 상황을 동기화했습니다.'
   else{
    const result=mutate(s,me,op,val,joined,now)
    if(result.error)return fail(result.error)
    changed=result.changed;message=result.message
    if(changed)s.ids=[...s.ids.slice(-149),id]
   }
  }
  if(op==='poll'&&!s.solo&&s.started&&isPos(pos)&&pos.stage===s.stage){
   const old=s.positions[me]
   if(!old||Math.abs(pos.x-old.x)+Math.abs(pos.y-old.y)>1.5||now-old.at>10000||old.frame!==pos.frame){s.positions[me]={x:pos.x,y:pos.y,stage:s.stage,at:now,frame:typeof pos.frame==='string'&&/^[a-z0-9-]{1,40}$/.test(pos.frame)?pos.frame:undefined};changed=true}
  }
  if(changed||now-(host?row.a:row.b)>4500){
   const result=await db.prepare('UPDATE mystery_rooms SET data=?, a=?, b=?, rev=rev+1 WHERE code=? AND rev=?').bind(JSON.stringify(s),host?now:row.a,host?row.b:now,code,row.rev).run()
   if(!result.meta.changes)continue
   row.rev++
  }
  return reply(view(s,me,code,row.rev,joined,s.solo||!!row.guest&&now-(host?row.b:row.a)<20000,message,now))
 }
 return fail('동시 요청을 처리 중입니다. 다시 시도하세요.',503)
 }catch{return fail('서버 연결이 불안정합니다. 잠시 후 다시 시도하세요.',503)}
}
