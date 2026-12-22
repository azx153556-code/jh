import {STORIES,roles,type Game,type Role,type Clue,type Story} from './mystery-content'
import {scanRows,type ScanRow} from './mystery-scans'
export const other=(r:Role):Role=>r==='J'?'Y':'J'
export type MysteryState={version:1,game:Game,solo:boolean,host:Role,stage:number,done:Role[],found:Record<Role,number[]>,hints:Record<Role,number>,bad:number,notes:number[],chat:{role:Role,text:string,time:number}[],ids:string[]}
export function newMystery(game:Game,solo:boolean,host:Role):MysteryState{return {version:1,game,solo,host,stage:-1,done:[],found:{J:[],Y:[]},hints:{J:0,Y:0},bad:0,notes:[],chat:[],ids:[]}}
export function moveMystery(s:MysteryState,me:Role,op:string,val:unknown,ready:boolean):{error?:string,msg?:string,changed:boolean}{
 const ok=(msg?:string)=>({changed:true,msg}),no=(error:string)=>({changed:false,error})
 const chapter=STORIES[s.game].chapters[s.stage]
 if(op==='chat'){
  if(s.solo||!ready||typeof val!=='string'||!val.trim()||val.length>180)return no('동료에게 보낼 내용을 확인해 주세요.')
  s.chat=[...s.chat.slice(-39),{role:me,text:val.trim(),time:Date.now()}];return ok()
 }
 if(s.stage===-1){
  if(op!=='ready'||!ready)return no('두 기기의 접속을 확인해 주세요.')
  if(!s.done.includes(me))s.done.push(me)
  if(s.solo||s.done.length===2){s.stage=0;s.done=[]}
  return ok()
 }
 if(!chapter)return no('이 사건의 조사는 종결되었습니다.')
 if(op==='inspect'){
  if(typeof val!=='string'||!/^([0-2])$/.test(val))return no('조사할 물건을 선택해 주세요.')
  const n=Number(val)
  if(!chapter[me].clues[n])return no('없는 증거입니다.')
  if(!s.found[me].includes(n))s.found[me].push(n)
  return ok()
 }
 const all=roles.every(r=>s.found[r].length===chapter[r].clues.length)
 if(op==='hint'){
  if(!all)return no('두 시점의 조사를 먼저 끝내 주세요.')
  if(s.done.includes(me))return no('이미 해결했습니다.')
  s.hints[me]=Math.min(2,s.hints[me]+1)
  return ok()
 }
 if(op==='answer'){
  if(s.done.includes(me))return {changed:false,msg:'이미 해결한 문제입니다.'}
  if(!all)return no('두 시점의 필수 증거를 모두 확인해야 합니다.')
  if(typeof val!=='string'||!/^\d{1,8}$/.test(val))return no('답안을 확인해 주세요.')
  const puzzle=chapter[me].puzzle,answer=puzzle.type==='multi'?[...val].sort().join(''):val
  if(answer!==puzzle.answer){s.bad++;return ok('증거와 맞지 않습니다. 수첩과 단서를 비교해 보세요.')}
  s.done.push(me)
  if(s.done.length===2){s.notes.push(s.stage);s.stage++;s.done=[];s.found={J:[],Y:[]};s.hints={J:0,Y:0};return ok('두 사람의 추리 완료. 다음 장이 열렸습니다.')}
  return ok('정답입니다. 다른 시점에서도 문제를 해결해 주세요.')
 }
 return no('이 장면에서 할 수 없는 행동입니다.')
}
export type VisibleClue=Pick<Clue,'title'|'kind'>&{index:number,text?:string,scan?:ScanRow[]}
export type MysteryView={game:Game,title:string,subtitle:string,tag:string,roles:Story['roles'],log:string,opening:string,solo:boolean,me:Role,stage:number,total:number,done:Role[],bad:number,hints:number,ready:boolean,online:boolean,code:string,rev:number,chat:MysteryState['chat'],notes:{title:string,text:string}[],chapter?:{title:string,when:string,story:string,image:number,sound:string,music:boolean,location:string,intro:string,clues:VisibleClue[],peerClues:VisibleClue[],canAnswer:boolean,puzzle:{type:string,question:string,options:string[],length:number,hints:string[],explanation?:string}},ending?:{paragraphs:string[],reveal:Story['reveal']},msg?:string,error?:string}
export function viewMystery(s:MysteryState,me:Role,code:string,rev:number,ready:boolean,online:boolean,msg?:string):MysteryView{
 const story=STORIES[s.game],ch=story.chapters[s.stage],clues=(r:Role)=>ch[r].clues.map(({title,kind,text},index)=>({index,title,kind,...(s.found[r].includes(index)?{text,scan:scanRows(s.game,s.stage,r,index)}:{})}))
 let chapter:MysteryView['chapter']
 if(ch){const q=ch[me].puzzle;chapter={title:ch.title,when:ch.when,story:ch.story,image:ch.image,sound:ch.sound,music:ch.music,location:ch[me].location,intro:ch[me].intro,clues:clues(me),peerClues:clues(other(me)),canAnswer:roles.every(r=>s.found[r].length===ch[r].clues.length),puzzle:{type:q.type,question:q.question,options:q.options,length:q.answer.length,hints:q.hints.slice(0,s.hints[me]),explanation:s.done.includes(me)?q.explain:undefined}}}
 return {game:s.game,title:story.title,subtitle:story.subtitle,tag:story.tag,roles:story.roles,log:story.log,opening:story.opening,solo:s.solo,me,stage:s.stage,total:story.chapters.length,done:s.done,bad:s.bad,hints:s.hints[me],ready,online,code,rev,chat:s.chat,notes:s.notes.map(i=>({title:story.chapters[i].title,text:story.chapters[i].recap})),chapter,...(s.stage===story.chapters.length?{ending:{paragraphs:story.ending,reveal:story.reveal}}:{}),msg}
}
