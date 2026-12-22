import type {Game} from './mystery-content'

const root='/mystery/'
const joseon=root+'joseon/'
const oldScenes=['hanok','paper','wind','knock','escape','resolve']
const historicalScenes=['wedding','papers','shrine','locked','pursuit','dawn']
const historicalScores=['score-wedding',null,null,'score-haunting','score-pursuit','score-dawn']
const url=(base:string,name:string)=>base+name+'.mp3'
export function mysteryAudio(game:Game,stage:number,chapterSound:string|undefined,music:boolean,ending:boolean) {
 if(game==='binyeo'){
  const i=oldScenes.indexOf(chapterSound||'')
  const k=i>=0?i:stage
  const ambience=ending?'epilogue':stage<0?'arrival':historicalScenes[k]||'arrival'
  const score=ending?'score-epilogue':stage<0?'score-arrival':historicalScores[k]||null
  return {ambience:url(joseon,ambience),score:score?url(joseon,score):null}
 }
 return {ambience:url(root,ending?'resolve':chapterSound||'rain'),score:ending?url(root,'muyeon-end'):music||stage===-1?url(root,'muyeon-score'):null}
}
export function mysteryEffect(game:Game,type:'find'|'solve'|'shock',kind?:string){
 if(game==='muyeon')return url(root,type)
 if(type!=='find')return url(joseon,type)
 return url(joseon,kind==='문서'?'find-paper':kind==='물건'?'find-object':kind==='증언'?'find-testimony':'find-field')
}
