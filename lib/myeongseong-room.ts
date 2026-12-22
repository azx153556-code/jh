import {SCENES,INTRO,ENDING,STORY_BEATS,END_BEATS,investigationPhoto,roles,peer,type Role,type Evidence,type Puzzle,type Beat} from './myeongseong-content'
export type Position={x:number,y:number,at:number,stage:number,frame?:string}
export type Message={id:string,role:Role,text:string,at:number}
export type State={game:'myeongseong',solo:boolean,hostRole:Role,stage:number,started:boolean,ready:Record<Role,boolean>,found:Record<Role,string[]>,solved:Record<Role,boolean>,hints:Record<Role,number[]>,ids:string[],chat:Message[],positions:Partial<Record<Role,Position>>,began:number,ended:number,wrong:number}
export const init=(solo:boolean,hostRole:Role,now=Date.now()):State=>({game:'myeongseong',solo,hostRole,stage:0,started:false,ready:{A:false,B:false},found:{A:[],B:[]},solved:{A:false,B:false},hints:{A:[],B:[]},ids:[],chat:[],positions:{},began:0,ended:0,wrong:0})
export const keyOf=(stage:number,id:string)=>stage+':'+id
export type PuzzleView=Omit<Puzzle,'answer'|'hint'>
type EvidencePin=Pick<Evidence,'id'|'title'|'x'|'y'>
export type View={game:'myeongseong',room:string,rev:number,me:Role,solo:boolean,joined:boolean,online:boolean,started:boolean,ready:Record<Role,boolean>,stage:number,ended:boolean,elapsed:number,wrong:number,progress:number,total:number,foundCount:number,peerCount:number,solved:Record<Role,boolean>,scene:null|{title:string,location:string,time:string,photo:string,story:string[],beats:Beat[],investigation:Beat,goal:string,amb:string|null,bgm:string|null,entry?:string,exit?:string,pins:EvidencePin[],puzzle:PuzzleView,documents:Evidence[],hint?:string},notebook:{stage:number,location:string,doc:Evidence}[],chat:Message[],peerPosition:Position|null,history:{title:string,photo:string,location:string}[],intro:string[],ending:string[],endingBeats:Beat[],message?:string}
export function view(state:State,me:Role,room:string,rev:number,joined:boolean,online:boolean,message?:string,now=Date.now()):View{
 const ch=SCENES[state.stage],mine=ch?.roles[me],other=peer(me)
 const scene=ch&&mine?{title:ch.title,location:ch.location,time:ch.time,photo:ch.photo,story:ch.story,beats:STORY_BEATS[state.stage],investigation:{photo:investigationPhoto(state.stage,me),amb:ch.amb,bgm:null},goal:ch.goal,amb:ch.amb,bgm:ch.bgm,entry:ch.entry,exit:ch.exit,
  pins:mine.evidence.map(({id,title,x,y})=>({id,title,x,y})),puzzle:{title:mine.puzzle.title,description:mine.puzzle.description,kind:mine.puzzle.kind,options:mine.puzzle.options,labels:mine.puzzle.labels},
  documents:mine.evidence.filter(d=>state.found[me].includes(keyOf(state.stage,d.id))),hint:state.hints[me].includes(state.stage)?mine.puzzle.hint:undefined}:null
 const notebook=SCENES.flatMap((s,i)=>s.roles[me].evidence.filter(d=>state.found[me].includes(keyOf(i,d.id))).map(doc=>({stage:i,location:s.location,doc})))
 const pos=state.positions[other]
 return {game:'myeongseong',room,rev,me,solo:state.solo,joined,online,started:state.started,ready:state.ready,stage:state.stage,ended:state.stage>=SCENES.length,elapsed:state.began?Math.max(0,(state.ended||now)-state.began):0,wrong:state.wrong,progress:state.found.A.length+state.found.B.length,total:SCENES.reduce((n,s)=>n+s.roles.A.evidence.length+s.roles.B.evidence.length,0),foundCount:scene?.documents.length||0,peerCount:ch?.roles[other].evidence.filter(d=>state.found[other].includes(keyOf(state.stage,d.id))).length||0,solved:state.solved,scene,notebook,chat:state.chat,peerPosition:pos&&pos.stage===state.stage&&now-pos.at<18000?pos:null,history:SCENES.map(({title,photo,location})=>({title,photo,location})),intro:INTRO,ending:state.stage>=SCENES.length?ENDING:[],endingBeats:state.stage>=SCENES.length?END_BEATS:[],message}
}
export function mutate(s:State,role:Role,op:string,val:unknown,joined:boolean,now:number):{changed:boolean,message?:string,error?:string}{
 const fail=(error:string)=>({changed:false,error})
 if(op==='ready'){
  if(!joined&&!s.solo)return fail('상대방이 입장한 뒤 시작할 수 있습니다.')
  if(s.started)return {changed:false}
  s.ready[role]=true
  if(s.solo){s.ready.A=true;s.ready.B=true}
  if(s.ready.A&&s.ready.B){s.started=true;s.began=now}
  return {changed:true,message:s.started?'조사가 시작되었습니다.':'동료의 준비를 기다립니다.'}
 }
 if(op==='chat'){
  if(s.solo)return fail('1인 모드에서는 무전을 보낼 필요가 없습니다.')
  if(!joined)return fail('상대방이 입장하지 않았습니다.')
  if(typeof val!=='string'||!val.trim()||val.length>300)return fail('무전 내용은 300자 이내로 입력하세요.')
  s.chat=[...s.chat.slice(-79),{id:crypto.randomUUID(),role,text:val.trim(),at:now}]
  return {changed:true}
 }
 if(!s.started||s.stage>=SCENES.length)return fail('진행 중인 장면이 아닙니다.')
 const ch=SCENES[s.stage],mine=ch.roles[role]
 if(op==='inspect'){
  if(typeof val!=='string'||!mine.evidence.some(d=>d.id===val))return fail('이 위치에서 조사할 수 없는 물건입니다.')
  const k=keyOf(s.stage,val)
  if(s.found[role].includes(k))return {changed:false,message:'이미 확보한 단서입니다.'}
  s.found[role].push(k)
  return {changed:true,message:'단서를 수첩에 기록했습니다.'}
 }
 if(op==='hint'){
  if(!s.hints[role].includes(s.stage)){s.hints[role].push(s.stage);return {changed:true,message:'힌트를 확인하세요.'}}
  return {changed:false,message:'힌트를 확인하세요.'}
 }
 if(op==='solve'){
  if(s.solved[role])return {changed:false,message:'이미 해결했습니다.'}
  if(!mine.evidence.every(d=>s.found[role].includes(keyOf(s.stage,d.id))))return fail('현재 장면의 단서를 모두 조사해야 합니다.')
  if(!Array.isArray(val)||val.length>8||!val.every(x=>typeof x==='string'&&x.length<=80))return fail('입력 형식이 올바르지 않습니다.')
  const correct=val.length===mine.puzzle.answer.length&&mine.puzzle.answer.every((a,i)=>val[i]===a)
  if(!correct){s.wrong++;return {changed:true,message:'아직 맞지 않습니다. 확보한 단서를 다시 대조해 보세요.'}}
  s.solved[role]=true
  if(s.solved.A&&s.solved.B){s.stage++;s.solved={A:false,B:false};s.positions={};if(s.stage===SCENES.length)s.ended=now;return {changed:true,message:s.ended?'탈출에 성공했습니다.':'두 사람의 확인이 완료되었습니다.'}}
  return {changed:true,message:s.solo?'동료 시점으로 전환해 나머지 장치를 해결하세요.':'해결 완료. 동료의 확인을 기다립니다.'}
 }
 return fail('잘못된 요청입니다.')
}
