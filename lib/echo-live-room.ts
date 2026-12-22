import {SCENES,STORY_BEATS,END_BEATS,investigationBeat,interview,policeStory,resolution} from './echo-live-content'
import {INTRO,roles,peer,suspects,motives,proofs,type Role,type SuspectId,type Rating,type Evidence,type Puzzle,type Beat} from './echo-live-public'
export type Position={x:number,y:number,at:number,stage:number,frame?:string}
export type Message={id:string,role:Role,text:string,at:number}
type Assessment={rating:Rating,note:string,reply?:string}
type Conclusion={suspect:string,motive:string,proof:string}
export type State={game:'echo-live',solo:boolean,hostRole:Role,stage:number,started:boolean,ready:Record<Role,boolean>,found:Record<Role,string[]>,solved:Record<Role,boolean>,hints:Record<Role,number[]>,ids:string[],chat:Message[],positions:Partial<Record<Role,Position>>,began:number,ended:number,wrong:number,board:Record<Role,Partial<Record<SuspectId,Assessment>>>,shared:string[],conclusions:Record<Role,Conclusion|null>}
export const init=(solo:boolean,hostRole:Role,now=Date.now()):State=>({game:'echo-live',solo,hostRole,stage:0,started:false,ready:{A:false,B:false},found:{A:[],B:[]},solved:{A:false,B:false},hints:{A:[],B:[]},ids:[],chat:[],positions:{},began:0,ended:0,wrong:0,board:{A:{},B:{}},shared:[],conclusions:{A:null,B:null}})
export const keyOf=(stage:number,id:string)=>stage+':'+id
export type PuzzleView=Omit<Puzzle,'answer'|'hint'>
type EvidencePin=Pick<Evidence,'id'|'title'|'x'|'y'>
export type View={game:'echo-live',room:string,rev:number,me:Role,solo:boolean,joined:boolean,online:boolean,started:boolean,ready:Record<Role,boolean>,stage:number,ended:boolean,finalizing:boolean,elapsed:number,wrong:number,progress:number,total:number,foundCount:number,peerCount:number,solved:Record<Role,boolean>,scene:null|{title:string,location:string,time:string,photo:string,story:string[],beats:Beat[],investigation:Beat,goal:string,amb:string|null,bgm:string|null,pins:EvidencePin[],puzzle:PuzzleView,documents:Evidence[],hint?:string},notebook:{stage:number,location:string,doc:Evidence}[],sharedDocs:{stage:number,location:string,doc:Evidence}[],chat:Message[],peerPosition:Position|null,history:{title:string,photo:string,location:string}[],intro:string[],ending:string[],endingBeats:Beat[],board:Partial<Record<SuspectId,Assessment>>,sharedIds:string[],submitted:Record<Role,boolean>,result?:{title:string,score:Record<Role,number>},message?:string}
export function view(state:State,me:Role,room:string,rev:number,joined:boolean,online:boolean,message?:string,now=Date.now()):View{
 const ch=state.started?SCENES[state.stage]:undefined,mine=ch?.roles[me],other=peer(me),ended=state.stage>SCENES.length,finalizing=state.stage===SCENES.length
 const scene=ch&&mine?{title:ch.title,location:mine.location,time:ch.time,photo:ch.photo,story:ch.story,beats:STORY_BEATS[state.stage],investigation:investigationBeat(state.stage,me),goal:ch.goal,amb:ch.amb,bgm:ch.bgm,pins:mine.evidence.map(({id,title,x,y})=>({id,title,x,y})),puzzle:{title:mine.puzzle.title,description:mine.puzzle.description,kind:mine.puzzle.kind,options:mine.puzzle.options,labels:mine.puzzle.labels,purpose:mine.puzzle.purpose,result:state.solved[me]?mine.puzzle.result:undefined},documents:mine.evidence.filter(d=>state.found[me].includes(keyOf(state.stage,d.id))),hint:state.hints[me].includes(state.stage)?mine.puzzle.hint:undefined}:null
 const notebook=SCENES.flatMap((s,i)=>s.roles[me].evidence.filter(d=>state.found[me].includes(keyOf(i,d.id))).map(doc=>({stage:i,location:s.roles[me].location,doc})))
 const sharedDocs=SCENES.flatMap((s,i)=>s.roles[other].evidence.filter(d=>state.found[other].includes(keyOf(i,d.id))&&(state.solo||finalizing||ended||state.shared.includes(keyOf(i,d.id)))).map(doc=>({stage:i,location:s.roles[other].location,doc})))
 const pos=state.positions[other]
 return {game:'echo-live',room,rev,me,solo:state.solo,joined,online,started:state.started,ready:state.ready,stage:state.stage,ended,finalizing,elapsed:state.began?Math.max(0,(state.ended||now)-state.began):0,wrong:state.wrong,progress:state.found.A.length+state.found.B.length,total:SCENES.length*6,foundCount:scene?.documents.length||0,peerCount:ch?.roles[other].evidence.filter(d=>state.found[other].includes(keyOf(state.stage,d.id))).length||0,solved:state.solved,scene,notebook,sharedDocs,chat:state.chat,peerPosition:pos&&pos.stage===state.stage&&now-pos.at<18000?pos:null,history:SCENES.map(({title,photo,location},i)=>i<=state.stage?{title,photo,location}:{title:'',photo:'',location:''}),intro:INTRO,ending:ended?policeStory(state.conclusions):[],endingBeats:ended?END_BEATS:[],board:state.board[me],sharedIds:state.shared,submitted:{A:!!state.conclusions.A,B:!!state.conclusions.B},result:ended?resolution(state.conclusions):undefined,message}
}
export function mutate(s:State,role:Role,op:string,val:unknown,joined:boolean,now:number):{changed:boolean,message?:string,error?:string}{
 const fail=(error:string)=>({changed:false,error})
 if(op==='ready'){
  if(!joined&&!s.solo)return fail('상대방이 입장한 뒤 시작할 수 있습니다.')
  if(s.started)return {changed:false}
  s.ready[role]=true;if(s.solo)s.ready={A:true,B:true}
  if(s.ready.A&&s.ready.B){s.started=true;s.began=now}
  return {changed:true,message:s.started?'공연 현장에 합류했습니다.':'동료의 준비를 기다립니다.'}
 }
 if(op==='chat'){
  if(s.solo||!joined)return fail('두 사람이 입장한 방에서만 문자를 보낼 수 있습니다.')
  if(typeof val!=='string'||!val.trim()||val.length>300)return fail('300자 이내로 입력하세요.')
  s.chat=[...s.chat.slice(-79),{id:crypto.randomUUID(),role,text:val.trim(),at:now}];return {changed:true}
 }
 if(!s.started||s.stage>SCENES.length)return fail('진행 중인 장면이 아닙니다.')
 if(op==='share'){
  if(typeof val!=='string'||!s.found[role].includes(val))return fail('확보한 단서만 공유할 수 있습니다.')
  if(!s.shared.includes(val))s.shared.push(val);return {changed:true,message:'동료의 공동 수첩에 단서를 전달했습니다.'}
 }
 if(op==='rank'||op==='interview'){
  if(s.stage<2)return fail('사건 대응을 마친 뒤 면담할 수 있습니다.')
  if(!val||typeof val!=='object')return fail('용의자 정보를 확인하세요.')
  const x=val as {id:SuspectId,rating:Rating,note:string},p=suspects.find(z=>z.id===x.id)
  if(!p||p.id==='g1')return fail('등록된 인물이 아닙니다.')
  const old=s.board[role][p.id]||{rating:'미분류',note:''}
  if(op==='rank'){
   if(!['미분류','낮음','보류','높음'].includes(x.rating)||typeof x.note!=='string'||x.note.length>250)return fail('분류와 메모를 확인하세요.')
   s.board[role][p.id]={...old,rating:x.rating,note:x.note.trim()}
  }else{s.board[role][p.id]={...old,reply:interview(p.id,s.stage,old.rating)}}
  return {changed:true,message:op==='interview'?'면담 기록을 갱신했습니다.':'개인 판단을 저장했습니다.'}
 }
 if(op==='conclude'){
  if(s.stage!==SCENES.length||s.conclusions[role])return fail('최종 판단을 이미 제출했거나 아직 제출할 수 없습니다.')
  if(!val||typeof val!=='object')return fail('판단을 선택하세요.')
  const c=val as Conclusion
  if(![...suspects.filter(z=>z.id!=='g1').map(z=>z.id),'unknown'].includes(c.suspect)||!motives.includes(c.motive)||!proofs.includes(c.proof))return fail('판단을 세 항목 모두 선택하세요.')
  s.conclusions[role]={suspect:c.suspect,motive:c.motive,proof:c.proof}
  if(s.conclusions.A&&s.conclusions.B){s.stage++;s.ended=now}
  return {changed:true,message:s.ended?'두 사람의 보고서를 제출했습니다.':'판단을 봉인했습니다. 동료를 기다립니다.'}
 }
 if(s.stage>=SCENES.length)return fail('최종 판단을 제출하세요.')
 const ch=SCENES[s.stage],mine=ch.roles[role]
 if(op==='inspect'){
  if(typeof val!=='string'||!mine.evidence.some(d=>d.id===val))return fail('이 위치에서 조사할 수 없는 물건입니다.')
  const k=keyOf(s.stage,val);if(s.found[role].includes(k))return {changed:false,message:'이미 확보한 단서입니다.'}
  s.found[role].push(k);return {changed:true,message:'단서를 수첩에 기록했습니다.'}
 }
 if(op==='hint'){if(!s.hints[role].includes(s.stage))s.hints[role].push(s.stage);return {changed:true,message:'힌트를 확인하세요.'}}
 if(op==='solve'){
  if(s.solved[role])return {changed:false,message:'이미 해결했습니다.'}
  if(!mine.evidence.every(d=>s.found[role].includes(keyOf(s.stage,d.id))))return fail('현재 장면의 단서를 모두 조사해야 합니다.')
  if(!Array.isArray(val)||val.length>8||!val.every(x=>typeof x==='string'&&x.length<=80))return fail('입력 형식이 올바르지 않습니다.')
  if(val.length!==mine.puzzle.answer.length||!mine.puzzle.answer.every((a,i)=>val[i]===a)){s.wrong++;return {changed:true,message:'아직 맞지 않습니다. 단서를 다시 대조하세요.'}}
  s.solved[role]=true
  if(s.solved.A&&s.solved.B){s.stage++;s.solved={A:false,B:false};s.positions={};return {changed:true,message:s.stage===SCENES.length?'최종 판단을 각자 봉인하세요.':'두 사람의 확인이 완료되었습니다.'}}
  return {changed:true,message:s.solo?'동료 시점에서 나머지 기록을 확인하세요.':'동료의 확인을 기다립니다.'}
 }
 return fail('잘못된 요청입니다.')
}
