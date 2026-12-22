import {CHAPTERS,OPENING,ENDING,REVEAL,type Role} from './apartment-content'
const roles:Role[]=['J','Y']
export const other=(r:Role):Role=>r==='J'?'Y':'J'
export type ApartmentState={version:1,game:'apartment',solo:boolean,host:Role,stage:number,done:Role[],found:Role[],hints:Record<Role,number>,bad:number,notes:number[],chat:{role:Role,text:string,time:number}[],ids:string[]}
export function newMystery(_game:'apartment',solo:boolean,host:Role):ApartmentState{return {version:1,game:'apartment',solo,host,stage:-1,done:[],found:[],hints:{J:0,Y:0},bad:0,notes:[],chat:[],ids:[]}}
export function moveMystery(s:ApartmentState,me:Role,op:string,val:unknown,ready:boolean):{error?:string,msg?:string,changed:boolean}{
 const ok=(msg?:string)=>({changed:true,msg}),no=(error:string)=>({changed:false,error})
 if(op==='chat'){
  if(s.solo||!ready||typeof val!=='string'||!val.trim()||val.length>180)return no('동료에게 보낼 내용을 확인해 주세요.')
  s.chat=[...s.chat.slice(-39),{role:me,text:val.trim(),time:Date.now()}];return ok()
 }
 if(s.stage===-1){
  if(op!=='ready'||!ready)return no('두 사람의 접속을 확인해 주세요.')
  if(s.done.includes(me))return {changed:false}
  s.done.push(me);if(s.solo||s.done.length===2){s.stage=0;s.done=[]}
  return ok()
 }
 const ch=CHAPTERS[s.stage]
 if(!ch)return no('조사를 마쳤습니다.')
 if(op==='inspect'){
  if(val!=='0')return no('발견한 기록을 확인해 주세요.')
  if(s.found.includes(me))return {changed:false}
  s.found.push(me);return ok('기록을 확보하고 동료와 공유했습니다.')
 }
 if(!roles.every(r=>s.found.includes(r)))return no('두 사람의 단서를 먼저 공유해 주세요.')
 if(s.done.includes(me))return {changed:false,msg:'이미 해결한 문제입니다.'}
 if(op==='hint'){if(s.hints[me]===2)return {changed:false};s.hints[me]++;return ok()}
 if(op==='answer'){
  if(typeof val!=='string'||!/^\d{1,8}$/.test(val))return no('답안을 확인해 주세요.')
  const p=ch[me].puzzle,answer=p.type==='multi'?[...val].sort().join(''):val
  if(answer!==p.answer){s.bad++;return ok('증거와 맞지 않습니다. 다시 확인해 주세요.')}
  s.done.push(me)
  if(s.done.length===2){s.notes.push(s.stage);s.stage++;s.done=[];s.found=[];s.hints={J:0,Y:0};return ok('두 사람의 추리가 끝났습니다.')}
  return ok('정답. 동료의 추리를 기다립니다.')
 }
 return no('이 장면에서는 할 수 없는 행동입니다.')
}
type Doc={title:string,rows:string[],note?:string}
export type ApartmentView={game:'apartment',solo:boolean,me:Role,host:Role,stage:number,total:number,done:Role[],found:Role[],bad:number,ready:boolean,online:boolean,code:string,rev:number,chat:ApartmentState['chat'],opening:string[],notes:{title:string,text:string}[],chapter?:{title:string,when:string,story:string,photo:string,ambient:string,score:string|null,intro:string,action:string,own?:Doc,peer?:Doc,canAnswer:boolean,puzzle:{type:string,question:string,options:string[],length:number,hints:string[],explanation?:string}},ending?:{paragraphs:string[],reveal:string[][]},msg?:string,error?:string}
export function viewMystery(s:ApartmentState,me:Role,code:string,rev:number,ready:boolean,online:boolean,msg?:string):ApartmentView{
 const ch=CHAPTERS[s.stage]
 const chapter=ch?{title:ch.title,when:ch.when,story:ch.story,photo:ch.photo,ambient:ch.ambient,score:ch.score,intro:ch[me].intro,action:ch[me].action,own:s.found.includes(me)?ch[me].doc:undefined,peer:s.found.includes(other(me))?ch[other(me)].doc:undefined,canAnswer:roles.every(r=>s.found.includes(r)),puzzle:{type:ch[me].puzzle.type,question:ch[me].puzzle.question,options:ch[me].puzzle.options,length:ch[me].puzzle.answer.length,hints:ch[me].puzzle.hints.slice(0,s.hints[me]),explanation:s.done.includes(me)?ch[me].puzzle.explain:undefined}}:undefined
 return {game:'apartment',solo:s.solo,me,host:s.host,stage:s.stage,total:CHAPTERS.length,done:s.done,found:s.found,bad:s.bad,ready,online,code,rev,opening:OPENING,chat:s.chat,notes:s.notes.map(i=>({title:CHAPTERS[i].title,text:CHAPTERS[i].recap})),chapter,ending:s.stage===CHAPTERS.length?{paragraphs:ENDING,reveal:REVEAL}:undefined,msg}
}
