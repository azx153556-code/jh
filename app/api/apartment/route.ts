import {env} from 'cloudflare:workers'
import {newMystery,moveMystery,viewMystery,other,type ApartmentState} from '@/lib/apartment-room'
import type {Role} from '@/lib/apartment-content'
export const dynamic='force-dynamic'
type Row={code:string,host:string,guest:string|null,born:number,rev:number,data:string,a:number,b:number}
type RequestData={op?:unknown,code?:unknown,token?:unknown,role?:unknown,solo?:unknown,game?:unknown,stage?:unknown,id?:unknown,val?:unknown}
const res=(x:object,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error:string,status=400)=>res({error},status)
const ttl=7*86400000
const isGame=(x:unknown):x is 'apartment'=>x==='apartment'
const isRole=(x:unknown):x is Role=>x==='J'||x==='Y'
export async function POST(req:Request){
 try{
 const db=env.DB!,data=await req.json() as RequestData
 const {op,code,token,role,solo,game,stage,id,val}=data
 if(typeof code!=='string'||!/^[A-Z2-9]{8}$/.test(code)||typeof token!=='string'||!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(token))return fail('8자리 방 코드 또는 접속 정보를 확인해 주세요.')
 if(typeof op!=='string'||!['create','join','poll','ready','inspect','answer','hint','chat'].includes(op))return fail('유효하지 않은 요청입니다.')
 const now=Date.now()
 if(op==='create'){
  if(!isGame(game)||!isRole(role)||typeof solo!=='boolean')return fail('게임과 모드를 선택해 주세요.')
  const state=newMystery(game,solo,role)
  await db.prepare('INSERT OR IGNORE INTO mystery_rooms (code,host,born,rev,data,a,b) VALUES(?,?,?,0,?,?,0)').bind(code,token,now,JSON.stringify(state),now).run()
 }
 for(let attempt=0;attempt<12;attempt++){
  const row=await db.prepare('SELECT * FROM mystery_rooms WHERE code=?').bind(code).first<Row>()
  if(!row||now-row.born>ttl)return fail('방이 없거나 7일이 지나 만료되었습니다.',404)
  const s:ApartmentState=JSON.parse(row.data)
  if(s.game!=='apartment')return fail('2시 17분의 방 코드가 아닙니다.',404)
  const host=token===row.host
  if(op==='create'&&!host)return fail('방 코드가 겹쳤습니다. 다시 만들어 주세요.',409)
  if(op==='join'&&!host&&!row.guest&&!s.solo){
   await db.prepare('UPDATE mystery_rooms SET guest=?, b=?, rev=rev+1 WHERE code=? AND guest IS NULL AND rev=?').bind(token,now,code,row.rev).run()
   continue
  }
  if(!host&&row.guest!==token)return fail(s.solo?'이 방은 1인 모드입니다.':'이미 두 자리가 찼거나 접속 정보가 유효하지 않습니다.',403)
  const me:Role=s.solo&&host&&isRole(role)?role:host?s.host:other(s.host)
  const ready=s.solo||!!row.guest
  let msg:string|undefined,write=false
  if(!['create','join','poll'].includes(op)){
   if(!isRole(role)||role!==me)return fail('다른 사람의 역할로 제출할 수 없습니다.',403)
   if(typeof id!=='string'||id.length>80)return fail('요청 번호가 유효하지 않습니다.')
   if(s.ids.includes(id)){msg='이미 처리된 요청입니다.'}
   else if(stage!==s.stage&&op!=='chat'){msg='동료와 진행 상태를 동기화했습니다.'}
   else {
    const result=moveMystery(s,me,op,val,ready)
    if(result.error)return fail(result.error)
    msg=result.msg;write=result.changed
    if(write)s.ids=[...s.ids.slice(-79),id]
   }
  }
  if(write||now-(host?row.a:row.b)>5000){
   const updated=await db.prepare('UPDATE mystery_rooms SET data=?, a=?, b=?, rev=rev+1 WHERE code=? AND rev=?').bind(JSON.stringify(s),host?now:row.a,host?row.b:now,code,row.rev).run()
   if(!updated.meta.changes)continue
   row.rev++
  }
  return res(viewMystery(s,me,code,row.rev,ready,s.solo||now-(host?row.b:row.a)<22000,msg))
 }
 return fail('다른 요청과 겹쳤습니다. 다시 시도해 주세요.',503)
 }catch{return fail('연결이 불안정합니다. 잠시 후 다시 시도해 주세요.',503)}
}
