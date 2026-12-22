'use client'
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent,type ReactNode} from 'react'
import {ArrowLeft,Volume2,VolumeX,Users,User,Map,Notebook,Radio,Briefcase,Flashlight,ScanEye,Check,Copy,X,Lightbulb,Send,LogOut,Settings,Keyboard,ChevronLeft,ChevronRight,Move,Lock,Eye,RotateCcw,Play} from 'lucide-react'
import {EchoAudio} from '@/lib/echo-live-audio'
import {roles,peer,INTRO,suspects,motives,proofs,type SuspectId,type Rating,type Role,type Evidence} from '@/lib/echo-live-public'
import type {View,PuzzleView} from '@/lib/echo-live-room'
import '../snowfall/hotel.css'
import './echo.css'
type Session={code:string,token:string,role:Role,solo:boolean}
type Panel='settings'|'info'|'join'|'create'|'notebook'|'map'|'bag'|'radio'|'puzzle'|'evidence'|'targets'|'leave'|'suspects'|'cast'|null
const img=(n:string)=>'/echo/photos/'+n+'.webp'
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const saveKey='echo.live.session.v2'
const saved=()=>{try{return JSON.parse(localStorage.getItem(saveKey)||'null') as Session|null}catch{return null}}
const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>alphabet[v%alphabet.length]).join('')
function IconButton({children,label,onClick,disabled=false}: {children:ReactNode,label:string,onClick:()=>void,disabled?:boolean}){return <button type="button" className="sf-icon" title={label} aria-label={label} onClick={onClick} disabled={disabled}>{children}<span>{label}</span></button>}
function Modal({title,children,close,wide=false}:{title:string,children:ReactNode,close:()=>void,wide?:boolean}){return <div className="sf-back" role="presentation" onClick={close}><section className={'sf-modal'+(wide?' sf-wide':'')} role="dialog" aria-modal="true" aria-label={title} onClick={e=>e.stopPropagation()}><div className="sf-modalhead"><h2>{title}</h2><button className="sf-close" onClick={close} aria-label="닫기"><X/></button></div>{children}</section></div>}
function Document({doc}:{doc:Evidence}){return <div className="sf-document">{doc.image&&<div className={'sf-propview sf-prop-'+doc.id}><img src={img(doc.image)} alt={doc.title+" 관련 현장 사진"}/><small className="sf-photo-note">현장 사진　/　조사 기록</small></div>}<h3>{doc.title}</h3><p>{doc.body}</p>{!!doc.lines?.length&&<div className="sf-paper">{doc.lines.map((l,i)=><div key={i}>{l.split('|').map((v,j)=><span key={j}>{v.trim()}</span>)}</div>)}</div>}</div>}
function ConclusionForm({room,busy,submit}:{room:View,busy:boolean,submit:(v:unknown)=>void}){
 const [suspect,S]=useState(''),[motive,M]=useState(''),[proof,P]=useState('')
 return <div className="sf-conclusion">{room.submitted[room.me]?<p className="sf-success"><Check/> {room.solo?'제출 완료. 다른 시점으로 전환해 주세요.':'제출 완료. 동료를 기다립니다.'}</p>:<><label>유력한 용의자<select value={suspect} onChange={e=>S(e.target.value)}><option value="">선택하세요</option>{suspects.filter(x=>x.id!=='g1').map(x=><option key={x.id} value={x.id}>{x.name} · {x.detail}</option>)}<option value="unknown">판단 유보</option></select></label><label>범행 동기로 추정되는 내용<select value={motive} onChange={e=>M(e.target.value)}><option value="">선택하세요</option>{motives.map(x=><option key={x}>{x}</option>)}</select></label><label>판단 근거<select value={proof} onChange={e=>P(e.target.value)}><option value="">선택하세요</option>{proofs.map(x=><option key={x}>{x}</option>)}</select></label><button className="sf-primary" disabled={busy||!suspect||!motive||!proof} onClick={()=>submit({suspect,motive,proof})}>최종 판단 봉인</button></>}</div>
}
function SuspectBoard({room,busy,act}:{room:View,busy:boolean,act:(op:string,val?:unknown)=>Promise<View|null>}){
 const [id,I]=useState<SuspectId>('g2'),[rating,R]=useState<Rating>('미분류'),[note,N]=useState('')
 const p=suspects.find(x=>x.id===id)!
 const reply=room.board[id]?.reply
 useEffect(()=>{R(room.board[id]?.rating??'미분류');N(room.board[id]?.note??'')},[id,room.me])
 return <><p>상대방에게 공개되지 않는 개인 판단입니다. 높은 의심 등급은 4장부터 추가 질문을 열 수 있으나 핵심 단서는 놓치지 않습니다.</p><div className="sf-suspectgrid">{suspects.filter(x=>x.id!=='g1').map(x=><button className={x.id===id?'sf-selected':''} key={x.id} onClick={()=>I(x.id)}><img src={img(x.photo)} alt={x.name}/><strong>{x.name}</strong><small>{room.board[x.id]?.rating||'미분류'}</small></button>)}</div><div className="sf-conclusion"><h3>{p.name} · {p.detail}</h3><label>의심 정도<select value={rating} onChange={e=>R(e.target.value as Rating)}>{(['미분류','낮음','보류','높음'] as Rating[]).map(x=><option key={x}>{x}</option>)}</select></label><textarea value={note} maxLength={250} onChange={e=>N(e.target.value)} placeholder="확보한 증거 또는 의문점"/><button disabled={busy} onClick={()=>void act('rank',{id,rating,note})}>개인 판단 저장</button><button disabled={busy} onClick={()=>void act('interview',{id})}>{reply?'다시 질문하기':'면담하기'}</button>{reply&&<div className="sf-interview-reply"><img src={img(p.photo+'-alert')} alt={p.name+'의 사건 이후 표정'}/><div><strong>{p.name}</strong><blockquote>“{reply}”</blockquote></div></div>}</div></>
}
function PuzzleUI({puzzle,submit,busy,ready,done,help,helpText,station}:{puzzle:PuzzleView,submit:(v:string[])=>void,busy:boolean,ready:boolean,done:boolean,help:()=>void,helpText?:string,station:number}){
 const [v,V]=useState<string[]>([]),[digits,D]=useState(''),[focus,F]=useState(0)
 const ordered=puzzle.kind==='order'||puzzle.kind==='map'||puzzle.kind==='switch'||puzzle.kind==='tiles'
 const isCipher=puzzle.kind==='cipher',isKey=puzzle.kind==='keypad',isMatch=puzzle.kind==='match',isSwitch=puzzle.kind==='switch'
 const value=isKey||isCipher?[digits]:v
 const canSubmit=ready&&!done&&!busy&&(isKey||isCipher?digits.length>0:isMatch?puzzle.labels?.every((_,i)=>!!v[i]):v.length>0)
 function pick(s:string){if(isMatch){const n=[...v];n[focus]=s;V(n);F(Math.min(focus+1,(puzzle.labels?.length||1)-1))}else if(ordered){V(old=>old.includes(s)?old.filter(x=>x!==s):[...old,s])}else V([s])}
 return <div className="sf-puzzle">
 {puzzle.purpose&&<div className="sf-task-purpose"><strong>조사 목적</strong><p>{puzzle.purpose}</p></div>}<p>{puzzle.description}</p>
 {!ready?<p className="sf-alert"><Lock size={17}/> 현재 장면의 단서 3개를 모두 조사하면 기록을 확인할 수 있습니다.</p>:done?<p className="sf-success"><Check/> {puzzle.result||'기록 확인 완료.'} 다른 시점의 확인을 기다립니다.</p>:<>
 {isCipher?<><label className="sf-cipher-label" htmlFor="sf-cipher">내선 번호 · 영문과 숫자</label><input id="sf-cipher" aria-label="영문 숫자 암호" className="sf-cipher" value={digits} maxLength={12} autoCapitalize="characters" autoComplete="off" spellCheck={false} onChange={e=>D(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,''))} placeholder="CODE" /><div className="sf-cipher-keys">{'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').map(k=><button key={k} onClick={()=>D(a=>(a+k).slice(0,12))}>{k}</button>)}<button className="sf-cipher-del" onClick={()=>D(a=>a.slice(0,-1))}>삭제</button></div></>:isKey?<><div className="sf-keydisplay">{digits||'— — — —'}</div><div className="sf-keypad">{'123456789'.split('').map(n=><button key={n} onClick={()=>D(a=>(a+n).slice(0,8))}>{n}</button>)}<button onClick={()=>D('')}>초기화</button><button onClick={()=>D(a=>(a+'0').slice(0,8))}>0</button><button onClick={()=>D(a=>a.slice(0,-1))}>삭제</button></div></>:
 <>
 {isMatch&&<div className="sf-match">{puzzle.labels?.map((label,i)=><button key={label} className={focus===i?'sf-selected':''} onClick={()=>F(i)}><span>{label}</span><strong>{v[i]||'선택'}</strong></button>)}</div>}
 {ordered&&<div className="sf-sequence" aria-label="입력 순서">{v.length?v.map((x,i)=><span key={x}><small>{i+1}</small>{x}</span>):<span className="sf-dim">순서대로 선택하세요.</span>}</div>}
 <div className={(isSwitch?'sf-switches':puzzle.kind==='map'?'sf-mapchoices':puzzle.kind==='tiles'?'sf-tiles':'sf-choices')}>{puzzle.options.map((x,i)=><button key={x} className={(isMatch?v[focus]===x:v.includes(x))?'sf-selected':''} onClick={()=>pick(x)}>{isSwitch?<><small>CH {i+1}</small><span className="sf-lever"><i/></span><strong>{x}</strong></>:puzzle.kind==='map'?<><Map size={19}/>{x}</>:puzzle.kind==='tiles'?<><img src={img('tile-'+x)} alt={x}/><span>{x}</span></>:x}</button>)}</div>
 </>}
 <div className="sf-actionrow"><button onClick={()=>{V([]);D('');F(0)}}><RotateCcw size={17}/> 초기화</button><button className="sf-primary" disabled={!canSubmit} onClick={()=>submit(value)}>{isSwitch?'가동':'확정'}</button></div>
 </>}
 <button className="sf-hint" onClick={help} disabled={busy||done||!ready}><Lightbulb size={18}/> 힌트 확인</button>{helpText&&<p className="sf-hinttext">{helpText}</p>}
 </div>
}
export default function EchoTheatre(){
 const [room,R]=useState<View|null>(null),[panel,P]=useState<Panel>(null),[role,RolePick]=useState<Role>('A'),[mode,Mode]=useState(false),[code,C]=useState(''),[busy,B]=useState(false),[status,S]=useState(''),[error,E]=useState(''),[offline,Offline]=useState(false),[existing,Existing]=useState<Session|null>(null),[sound,Sound]=useState(false),[volume,Volume]=useState(.55),[light,Light]=useState(false),[storyIndex,StoryIndex]=useState(0),[doc,Doc]=useState<Evidence|null>(null),[ghost,Ghost]=useState(false),[chat,Chat]=useState(''),[pos,Pos]=useState({x:50,y:57}),[introSeen,IntroSeen]=useState(false)
 const [legacy,Legacy]=useState(false)
 const session=useRef<Session|null>(null),latest=useRef<View|null>(null),pending=useRef(false),polling=useRef(false),position=useRef({x:50,y:57}),frameRef=useRef(''),beatRef=useRef(0),audio=useRef<EchoAudio|null>(null),soundRef=useRef(false),audioPreference=useRef<boolean|null>(null),lastScene=useRef<string|null>(null),lastStage=useRef<number>(-1),ghostTimer=useRef<ReturnType<typeof setTimeout>|null>(null),mounted=useRef(true),actionEpoch=useRef(0)
 const me=room?.me??role,other=peer(me),scene=room?.scene,solo=room?.solo??false,started=!!room?.started,ended=!!room?.ended
 function store(s:Session){try{localStorage.setItem(saveKey,JSON.stringify(s));sessionStorage.setItem('echo.live.room.'+s.code,JSON.stringify(s));history.replaceState(null,'','/echo?room='+s.code);Existing({...s})}catch{}}
 function accept(r:View,s:Session){
  if(session.current!==s||r.rev<(latest.current?.rev??-1))return
  const old=latest.current
  if(old&&!old.started&&r.started){S('');E('')}
  if(old&&old.stage!==r.stage){P(null);Doc(null);beatRef.current=0;StoryIndex(0);if(ghostTimer.current)clearTimeout(ghostTimer.current);Ghost(false);S('');E('');Pos({x:50,y:57});position.current={x:50,y:57}}
  if(old&&old.me!==r.me){P(null);Doc(null);E('');S('');lastScene.current=null;audio.current?.stopEffects()}
  if(s.role!==r.me){s.role=r.me;store(s)}
  latest.current=r;R(r);Offline(false)
 }
 async function req(s:Session,op:string,val?:unknown,roleOverride?:Role){
  const old=latest.current
  const body={...s,role:roleOverride??s.role,op,id:crypto.randomUUID(),stage:old?.stage??0,val,pos:op==='poll'&&old?.started?{...position.current,stage:old.stage,frame:frameRef.current}:undefined}
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000)
  try{const res=await fetch('/api/echo-live',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:ctrl.signal});const r=await res.json() as View & {error?:string};if(!res.ok){if(r.error==='이전 버전에서 만든 방입니다.'&&op==='join')location.assign('/echo/v21?room='+s.code);throw Error(r.error||'접속할 수 없습니다.')}return r as View}finally{clearTimeout(timer)}
 }
 function soundEngine(){return audio.current??(audio.current=new EchoAudio())}
 async function enableSound(){const engine=soundEngine();engine.setVolume(volume);const on=await engine.enable();if(!mounted.current)return;soundRef.current=on;Sound(on);if(!on){S('브라우저에서 소리를 허용한 후 다시 소리 버튼을 누르세요.');return}lastScene.current=null;applyAudio(latest.current)}
 function toggleSound(){if(soundRef.current){audioPreference.current=false;soundRef.current=false;Sound(false);audio.current?.mute()}else {audioPreference.current=true;void enableSound()}}
 function applyAudio(r:View|null,index=beatRef.current){
  if(!soundRef.current)return
  const beat=r?.ended?r.endingBeats[Math.min(index,r.endingBeats.length-1)]:r?.started&&r.scene?(r.scene.beats[index]??r.scene.investigation):null
  const key=r?.ended?'end:'+index:r?.started?'stage:'+r.stage+':'+r.me+':'+index:r?'lobby':'title'
  if(key===lastScene.current)return
  lastScene.current=key;lastStage.current=r?.started?r.stage:-1
  if(beat)soundEngine().scene(beat.amb,beat.bgm,beat.sfx)
  else if(r?.finalizing)soundEngine().scene('booth','pulse')
  else if(r)soundEngine().scene(null,'foyer')
  else soundEngine().scene(null,'overture')
 }
 function changeBeat(index:number){beatRef.current=index;StoryIndex(index);applyAudio(latest.current,index)}
 useEffect(()=>{mounted.current=true;try{Legacy(!!localStorage.getItem('echo.session.v1'))}catch{}const s=saved();Existing(s);const q=new URLSearchParams(location.search).get('room');if(q&&/^[A-HJ-NP-Z2-9]{8}$/i.test(q)){C(q.toUpperCase());let local:Session|null=null;try{local=JSON.parse(sessionStorage.getItem('echo.live.room.'+q)||'null')}catch{}if(local?.code===q){Existing(local);P('join')}else P('join')};return()=>{mounted.current=false;audio.current?.dispose();if(ghostTimer.current)clearTimeout(ghostTimer.current)}},[])
 useEffect(()=>{const onHide=()=>{const a=audio.current;if(!a?.ctx||!soundRef.current)return;if(document.hidden){a.stopEffects();void a.ctx.suspend().catch(()=>{})}else void a.ctx.resume().catch(()=>{soundRef.current=false;Sound(false)})};document.addEventListener('visibilitychange',onHide);return()=>document.removeEventListener('visibilitychange',onHide)},[])
 useEffect(()=>{if(!status)return;const timer=setTimeout(()=>S(''),3500);return()=>clearTimeout(timer)},[status])
 useEffect(()=>{applyAudio(room)},[room?.started,room?.stage,room?.ended,room?.me,!!room,sound,storyIndex])
 useEffect(()=>{const timer=setInterval(async()=>{
  const s=session.current;if(!s||pending.current||polling.current||document.hidden)return
  polling.current=true;const roleAtSend=s.role
  try{const r=await req(s,'poll');if(mounted.current&&s.role===roleAtSend)accept(r,s)}catch{if(mounted.current&&session.current===s)Offline(true)}finally{polling.current=false}
 },1050);return()=>clearInterval(timer)},[])
 useEffect(()=>{if(!room?.started||!scene)return;for(const n of [...new Set([...scene.beats.map(b=>b.photo),scene.investigation.photo])]){const preload=new Image();preload.src=img(n)}},[room?.stage,room?.started,room?.me])
 async function enter(s:Session,op:'create'|'join'|'poll'){
  if(pending.current)return;pending.current=true;B(true);E('');S('');const epoch=++actionEpoch.current
  // Resume audio in the trusted click event before networking.
  if(audioPreference.current!==false)void enableSound()
  try{const r=await req(s,op);if(!mounted.current||epoch!==actionEpoch.current)return;session.current=s;latest.current=null;accept(r,s);store(s);P(null);IntroSeen(false);beatRef.current=0;StoryIndex(0)}
  catch(e){if(mounted.current)E(e instanceof Error?e.message:'연결이 지연됩니다.')}
  finally{pending.current=false;B(false)}
 }
 function begin(soloMode:boolean){Mode(soloMode);E('');P('create')}
 function create(){void enter({code:makeCode(),token:crypto.randomUUID(),role,solo:mode},'create')}
 function join(){const c=code.trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{8}$/.test(c)){E('8자리 방 코드를 입력하세요.');return}
  let old:Session|null=null;try{old=JSON.parse(sessionStorage.getItem('echo.live.room.'+c)||'null')}catch{}
  void enter(old&&old.code===c?old:{code:c,token:crypto.randomUUID(),role:'A',solo:false},'join')
 }
 async function act(op:string,val?:unknown,roleOverride?:Role){
  const s=session.current;if(!s||pending.current)return null;pending.current=true;B(true);E('');S('')
  try{const r=await req(s,op,val,roleOverride);if(!mounted.current||session.current!==s)return null;accept(r,s);S(r.message||'');return r}
  catch(e){const m=e instanceof Error?e.message:'연결이 지연됩니다.';E(m);return null}finally{pending.current=false;B(false)}
 }
 async function replay(name:string|null){
  if(!name)return
  const current=lastScene.current
  if(!soundRef.current){audioPreference.current=true;await enableSound()}
  if(!soundRef.current||(current!==lastScene.current&&current!==null))return
  soundEngine().stopEffects();void soundEngine().play(name,false,.58)
 }
 async function inspect(id:string){
  if(!scene||storyIndex<scene.story.length||busy)return
  const old=scene.documents.find(d=>d.id===id)
  if(old){Doc(old);P('evidence');if(soundRef.current)void replay(old.sfx);return}
  const r=await act('inspect',id);if(r?.stage!==room?.stage||!r?.scene)return
  const found=r.scene.documents.find(d=>d.id===id);if(!found||latest.current?.stage!==r.stage||latest.current?.me!==r.me)return
  Doc(found);P('evidence');if(soundRef.current){soundEngine().stopEffects();void soundEngine().play(found.sfx,false,.58)}
  if(found.scare){if(ghostTimer.current)clearTimeout(ghostTimer.current);Ghost(true);ghostTimer.current=setTimeout(()=>Ghost(false),2100)}
 }
 async function solve(v:string[]){const r=await act('solve',v);if(r&&r.stage===room?.stage&&r.solved[me])P(null)}
 async function switchRole(){if(!solo||busy)return;await act('poll',undefined,other)}
 function leave(){++actionEpoch.current;beatRef.current=0;StoryIndex(0);session.current=null;latest.current=null;R(null);P(null);S('');E('');Offline(false);lastScene.current=null;history.replaceState(null,'','/echo');applyAudio(null)}
 function updatePos(e:ReactPointerEvent<HTMLDivElement>){const rect=e.currentTarget.getBoundingClientRect();const x=Math.min(100,Math.max(0,(e.clientX-rect.left)*100/rect.width)),y=Math.min(100,Math.max(0,(e.clientY-rect.top)*100/rect.height));position.current={x,y};Pos({x,y})}
 function tool(p:Panel){P(p);E('');S('')}
 function copy(value:string){void navigator.clipboard.writeText(value).then(()=>S('복사했습니다.')).catch(()=>S('복사가 되지 않으면 표시된 코드를 직접 공유하세요.'))}
 function chatSend(){const content=chat.trim();if(content)void act('chat',content).then(r=>{if(r)Chat('')})}
 useEffect(()=>{const f=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.matches('input,textarea,select,button'))return;if(e.key==='Escape'){P(null);audio.current?.stopEffects();return}if(panel||!started||ended)return;const k=e.key.toLowerCase();if(k==='m')P('map');if(k==='n')P('notebook');if(k==='i')P('bag');if(k==='t')P('radio');if(k==='f')Light(x=>!x);if(k==='e')P('targets')};window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f)},[started,ended,panel])
 const showStory=!!scene&&storyIndex<scene.story.length,currentBeat=scene?(scene.beats[storyIndex]??scene.investigation):null,frame=currentBeat?.photo??'',peerPos=room?.peerPosition?.frame===frame?room?.peerPosition:null;frameRef.current=frame;const activePerson=showStory?suspects.find(p=>frame===p.photo||frame===p.photo+'-alert')??Object.values(roles).find(p=>frame===p.photo||frame===p.photo+'-alert'):undefined;const beams=light?{'--lx':pos.x+'%','--ly':pos.y+'%','--px':(peerPos?.x??-100)+'%','--py':(peerPos?.y??-100)+'%'} as CSSProperties:{}
 const titleScreen=!room
 const toolbar=<>{room&&room.stage<2&&<IconButton label="인물" onClick={()=>tool('cast')}><Users/></IconButton>}{room&&room.stage>=2&&<IconButton label="용의자" onClick={()=>tool('suspects')}><ScanEye/></IconButton>}<IconButton label="지도" onClick={()=>tool('map')}><Map/></IconButton><IconButton label="수첩" onClick={()=>tool('notebook')}><Notebook/></IconButton><IconButton label="소지품" onClick={()=>tool('bag')}><Briefcase/></IconButton>{!solo&&<IconButton label="무전" onClick={()=>tool('radio')}><Radio/></IconButton>}<IconButton label={light?'전체':'초점'} onClick={()=>Light(v=>!v)}><Flashlight/></IconButton></>
 return <main className={'sf echo '+(titleScreen?'sf-title':!started?'sf-lobby':ended?'sf-ending':'sf-game')}>
 {titleScreen?<><div className="sf-titleart" style={{backgroundImage:'url('+img('hero')+')'}}/><div className="sf-titlebar"><a href="/" className="sf-backlink"><ArrowLeft size={19}/> 게임 목록</a><button className="sf-small" onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>} 소리</button></div><div className="sf-titlecontent"><div className="echo-brand"><span/> 뮤지컬 콘서트 미스터리 <span/></div><div className="sf-kicker">부산 해솔아트홀 대극장 · 7월 18일 14:00</div><h1>잔향<span>빈 무대의 앙코르</span></h1><p>주연 배우가 사라진 지 7분.<br/>빈 무대에서 시계가 두 번 울렸다.</p><div className="sf-titleactions"><button className="sf-primary" onClick={()=>begin(true)}><User/> 1인 플레이</button><button className="sf-primary" onClick={()=>begin(false)}><Users/> 2인 방 만들기</button><button onClick={()=>{P('join');E('')}}><Keyboard/> 방 코드로 입장</button>{existing&&<button onClick={()=>void enter(existing,'poll')} disabled={busy}><Play/> 이어하기</button>}<div className="sf-more"><button onClick={()=>tool('settings')}><Settings size={17}/> 환경 설정</button><button onClick={()=>tool('info')}><Notebook size={17}/> 게임 정보</button></div></div>{error&&!panel&&<p className="sf-error">{error}</p>}</div></>:
 !started?<><div className="sf-titleart" style={{backgroundImage:'url('+img('foyer')+')'}}/><div className="sf-titlebar"><button className="sf-small" onClick={()=>tool('leave')}><ArrowLeft/> 나가기</button><button className="sf-small" onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>} 소리</button></div><section className="sf-lobbycard"><h2>{solo?'1인 플레이':'2인 협동 플레이'}</h2><p>뮤지컬 콘서트 〈유리시계〉 낮 공연. 두 감독이 각자 단서 3개를 찾고 추리를 마치면 다음 장이 열립니다.</p><div className="sf-players">{(['A','B'] as Role[]).map(r=><div className={'sf-player '+(r===me?'sf-mine':'')} key={r}><img src={img(roles[r].photo)} alt={roles[r].name}/><div><small>{roles[r].task} {r===me?'· 나':''}</small><strong>{roles[r].name}</strong><span>{roles[r].area}</span><b>{solo?'전환 가능':r===me?'접속 완료':room.joined?'접속 완료':'접속 대기'}</b></div></div>)}</div>{!solo&&<div className="sf-roomcode"><small>방 코드</small><strong>{room.room}</strong><button onClick={()=>copy(location.origin+'/echo?room='+room.room)}><Copy size={18}/> 초대 링크 복사</button></div>}<button className="sf-primary" disabled={busy||!room.joined||room.ready[me]} onClick={()=>void act('ready')}>{room.ready[me]?'동료 준비 대기':room.joined?'게임 시작':'상대방 접속 대기'}</button>{status&&<p role="status" className="sf-statusnote">{status}</p>}{error&&<p className="sf-error">{error}</p>}<p className="sf-dim">{solo?'혼자 두 역할을 전환하며 진행합니다.':'두 사람이 각각 게임 시작을 눌러야 진행됩니다.'}</p></section></>:
 room.finalizing?<><div className="sf-titleart" style={{backgroundImage:'url('+img('command')+')'}}/><div className="sf-titlebar"><button className="sf-small" onClick={()=>tool('leave')}><ArrowLeft/> 나가기</button><button className="sf-small" onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>} 소리</button></div><section className="sf-endingcard"><div className="sf-kicker">CH. 05 · 최종 보고</div><h1>{roles[me].name}의 최종 보고</h1><p>두 사람의 결론은 경찰에게 독립적으로 전달됩니다. 모르는 항목은 판단을 유보할 수 있습니다.</p><img className="sf-end-photo" src={img('command')} alt="극장 편집석"/><div className="sf-mobiletools sf-tools-all">{toolbar}</div><ConclusionForm key={me} room={room} busy={busy} submit={v=>void act('conclude',v)} />{solo&&<button onClick={()=>void switchRole()} disabled={busy}>{roles[other].name} 시점 전환</button>}{(status||error)&&<p role="status">{error||status}</p>}</section></>:
 ended?<><div className="sf-titleart" style={{backgroundImage:'url('+img('hero')+')'}}/><div className="sf-titlebar"><a href="/" className="sf-backlink"><ArrowLeft/> 게임 목록</a><button className="sf-small" onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>} 소리</button></div><section className="sf-endingcard"><div className="sf-kicker">CH. 06 · 사건 종결</div><h1>{room.result?.title||"사건의 진실"}</h1><p className="sf-endingline">경찰이 확인한 사건의 전말</p><img className="sf-end-photo echo-finale" src={img(room.endingBeats[Math.min(storyIndex,room.ending.length-1)].photo)} alt="사건 종결 장면"/><p>{room.ending[Math.min(storyIndex,room.ending.length-1)]}</p><div className="sf-dialogcontrols"><button disabled={storyIndex===0} onClick={()=>changeBeat(storyIndex-1)} aria-label="이전 결말"><ChevronLeft/></button><span>{Math.min(storyIndex+1,room.ending.length)}/{room.ending.length}</span>{storyIndex<room.ending.length-1&&<button className="sf-primary" onClick={()=>changeBeat(storyIndex+1)}>계속 <ChevronRight size={18}/></button>}</div><div className="sf-result"><span>내 추리 <b>{room.result?.score[me]??0}/3</b></span><span>확보한 단서 <b>{room.progress}/{room.total}</b></span><span>플레이 시간 <b>{Math.floor(room.elapsed/60000)}분 {Math.floor(room.elapsed/1000)%60}초</b></span></div><button className="sf-primary" onClick={leave} disabled={storyIndex<room.ending.length-1}>타이틀로 돌아가기</button></section></>:
 scene&&<><div className="sf-gamebar"><div className="sf-rechead"><span className="sf-rec"><i/> REC</span><span className="sf-connected">{offline?'재연결 중':solo?'SOLO':room.online?'공연 무전 · 연결':'동료 대기'}</span><strong>{showStory?'해솔아트홀':scene.location}</strong></div><div className="sf-headright"><span>CH. {String(room.stage+1).padStart(2,'0')}</span><button className="sf-small" onClick={toggleSound} aria-label={sound?'소리 끄기':'소리 켜기'}>{sound?<Volume2/>:<VolumeX/>}</button><button className="sf-small" onClick={()=>tool('settings')} aria-label="환경 설정"><Settings/></button><button className="sf-small" onClick={()=>tool('leave')} aria-label="나가기"><LogOut/></button></div></div>
 <div className="sf-mainframe">
 <div className="sf-scene" onPointerMove={updatePos} onPointerDown={updatePos} style={beams}>
  {activePerson&&<img className="echo-backdrop" src={img(frame)} alt=""/>}<img className={"sf-environment"+(frame==="stage"?" echo-empty":"")} src={img(frame)} alt={activePerson?activePerson.name+'의 현재 모습':({hero:'뮤지컬 콘서트 공연',foyer:'해솔아트홀 로비',stage:'시계만 남은 빈 무대',performance:'유라온의 마지막 곡',trailer:'녹음 부스',police:'경찰이 도착한 로비'} as Record<string,string>)[frame]||scene.location} key={frame} draggable={false} style={activePerson?{objectFit:"contain"}:undefined}/>
  <div className={'sf-dark '+(light&&!showStory?'':'sf-nolight')} />

  {peerPos&&light&&<span className="sf-peerbeam" style={{left:peerPos.x+'%',top:peerPos.y+'%'}}>동료</span>}
  {!showStory&&scene.pins.map(pin=>{
   const found=scene.documents.some(d=>d.id===pin.id),near=Math.hypot((pos.x-pin.x)*1.65,pos.y-pin.y)<26
   return <button key={pin.id} className={'sf-hotspot '+(found?'sf-found':'')+(near?' sf-near':'')} style={{left:pin.x+'%',top:pin.y+'%'}} onClick={e=>{e.stopPropagation();void inspect(pin.id)}} disabled={busy} aria-label={pin.title}><span>{found?<Check size={18}/>:<ScanEye size={18}/>}</span><b style={{...(pin.y>68?{bottom:'100%',top:'auto'}:{}),...(pin.x<24?{left:0}:pin.x>76?{right:0}:{})}}>{pin.title}</b></button>
  })}

  {showStory&&<div className="sf-scenedata"><span>{roles[me].task} · {roles[me].name}</span><span>7월 18일　{currentBeat?.time||scene.time}</span></div>}
  
 </div>
 <div className="sf-mobiletools sf-tools-all">{toolbar}</div>
 {showStory?<div className="sf-dialogue"><div><small>CH. {String(room.stage+1).padStart(2,'0')} · {scene.title}</small>{activePerson&&<div className="sf-speaker"><strong>{activePerson.name}</strong><span>{'detail' in activePerson?activePerson.detail:activePerson.task}</span></div>}<p>{scene.story[storyIndex]}</p></div><div className="sf-dialogcontrols"><button disabled={storyIndex===0} onClick={()=>changeBeat(Math.max(0,storyIndex-1))} aria-label="이전 문장"><ChevronLeft/></button><span>{storyIndex+1}/{scene.story.length}</span><button className="sf-primary" onClick={()=>changeBeat(storyIndex+1)}>{storyIndex===scene.story.length-1?'조사 시작':'계속'} <ChevronRight size={18}/></button></div></div>:
 <div className="sf-investigate"><div className="sf-objective"><small>{roles[me].name} · {scene.location} · 단서 {room.foundCount}/3</small><p>{room.solved[me]?scene.puzzle.result||'현재 기록 확인 완료.':scene.puzzle.purpose||scene.goal}</p></div><div className="sf-investbuttons"><button onClick={()=>tool('targets')} disabled={busy}><Eye size={19}/> 조사 대상</button><button className="sf-primary" onClick={()=>tool('puzzle')} disabled={busy||room.foundCount<3||room.solved[me]}>{room.solved[me]?<Check/>:room.foundCount===3?<Notebook/>:<Lock/>}{room.solved[me]?'해결 완료':'추리·기록 확인'}</button>{solo&&<button onClick={()=>void switchRole()} disabled={busy}><Users size={19}/> {roles[other].name} 시점</button>}</div></div>}
 <div className="sf-progressline"><span><i className="sf-dot"/> 나 {room.foundCount}/3 {room.solved[me]?'· 해결':''}</span><span><i className={'sf-dot '+(!room.online?'sf-off':'')}/> {solo?'다른 시점':'동료'} {room.peerCount}/3 {room.solved[other]?'· 해결':''}</span><span>전체 단서 {room.progress}/{room.total}</span>{room.solved[me]&&!room.solved[other]&&<b>{solo?'동료 시점으로 전환하세요.':'동료의 해결을 기다리는 중'}</b>}</div>
 {(error||offline||(!showStory&&status))&&<div className={error?'sf-error sf-toast':'sf-toast'} role="status">{error|| (offline?'연결이 일시적으로 끊겼습니다. 자동으로 재연결합니다.':status)}</div>}
 </div></>}
 {panel==='create'&&<Modal title={mode?'1인 플레이 설정':'2인 방 만들기'} close={()=>P(null)}><p>{mode?'먼저 맡을 역할을 고르세요. 조사 중에는 두 사람의 시점을 오갈 수 있어요.':'원하는 등장인물을 선택하세요. 상대는 다른 역할로 입장합니다.'}</p><div className="sf-players">{(['A','B'] as Role[]).map(r=><button key={r} aria-pressed={role===r} className={'sf-player '+(role===r?'sf-selected':'')} onClick={()=>RolePick(r)}><img src={img(roles[r].photo)} alt={roles[r].name}/><div><small>{roles[r].task}</small><strong>{roles[r].name}</strong><span>{roles[r].area}</span>{role===r&&<i className="echo-check"><Check size={20}/></i>}</div></button>)}</div>{error&&<p className="sf-error">{error}</p>}<button className="sf-primary" onClick={create} disabled={busy}>{busy?'연결 중…':mode?'1인 방 생성':'2인 방 생성'}</button></Modal>}
 {panel==='join'&&<Modal title="방 코드로 입장" close={()=>P(null)}><p>상대가 보낸 8자리 방 코드를 입력하세요.</p><input className="sf-codeinput" value={code} onChange={e=>C(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,8))} placeholder="XXXXXXXX" maxLength={8} autoComplete="off" autoCapitalize="characters"/>{error&&<p className="sf-error">{error}</p>}<button className="sf-primary" onClick={join} disabled={busy}>{busy?'접속 중…':'입장하기'}</button>{existing&&existing.code===code&&<button onClick={()=>void enter(existing,'poll')} disabled={busy}>저장된 방 이어하기</button>}</Modal>}
 {panel==='settings'&&<Modal title="환경 설정" close={()=>P(null)}><button onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>}{sound?'소리 켜짐':'소리 꺼짐'}</button><label className="sf-volume">사운드 음량 <b>{Math.round(volume*100)}%</b><input type="range" aria-label="음량" min="0" max="1" step=".01" value={volume} onChange={e=>{const v=Number(e.target.value);Volume(v);audio.current?.setVolume(v)}}/></label><p>음성 대신 장소에 맞는 환경음, 행동 효과음, 긴장감을 위한 배경음과 정적을 사용합니다. 헤드폰 이용을 권장합니다.</p></Modal>}
 {panel==='info'&&<Modal title="게임 정보" close={()=>P(null)}>{INTRO.map((x,i)=><p key={i}>{x}</p>)}<p>사진 속 표시를 눌러 조사하세요. 각 장의 단서 3개를 모으면 기록을 대조할 수 있습니다. 조사 4장 뒤에 최종 보고와 에필로그가 이어집니다.</p><p>소리로 얻는 단서는 글로도 확인할 수 있습니다.</p><p>M 지도 · N 수첩 · I 소지품 · T 무전 · F 초점 · E 조사 대상</p>{legacy&&<a className="sf-backlink" href="/echo/v21">이전 버전 저장 기록 열기</a>}</Modal>}
 {panel==='leave'&&<Modal title="게임에서 나가기" close={()=>P(null)}><p>이 방은 서버에 저장되어 있습니다. 같은 기기에서 이어하기를 누르면 진행 기록을 불러올 수 있습니다. 방은 생성 후 7일간 유지됩니다.</p><button className="sf-primary" onClick={leave}>타이틀로 돌아가기</button><button onClick={()=>{audio.current?.dispose();location.href='/'}}>DHC 게임 목록</button></Modal>}
 {panel==='evidence'&&doc&&<Modal title="현장 조사" close={()=>{P(null);Ghost(false);audio.current?.stopEffects()}}><Document doc={doc}/>{doc.sfx&&<button onClick={()=>void replay(doc.sfx)}><Volume2/> 소리 다시 듣기</button>}{room&&!solo&&<button disabled={busy} onClick={()=>void act("share",room.stage+":"+doc.id)}>{room.sharedIds.includes(room.stage+":"+doc.id)?"공유 완료":"공동 수첩에 공유"}</button>}<button className="sf-primary" onClick={()=>{P(null);Ghost(false);audio.current?.stopEffects()}}>수첩에 보관 · 닫기</button></Modal>}
 {panel==='targets'&&scene&&<Modal title="현재 장면 · 조사 대상" close={()=>P(null)}><p>사진 속 표시를 직접 선택하거나 아래 목록에서 조사할 수 있습니다.</p>{scene.pins.map(pin=><button key={pin.id} disabled={busy} onClick={()=>void inspect(pin.id)}>{scene.documents.some(d=>d.id===pin.id)?<Check/>:<ScanEye/>}{pin.title}</button>)}</Modal>}
 {panel==='notebook'&&room&&<Modal title="수첩 · 확보한 단서" close={()=>P(null)} wide>{room.notebook.length===0&&room.sharedDocs.length===0?<p>아직 조사한 단서가 없습니다.</p>:<div className="sf-notebook">{[...room.notebook,...room.sharedDocs].map(({stage,location,doc})=><details key={stage+':'+doc.id}><summary><small>CH.{stage+1} · {location}</small><strong>{doc.title}</strong></summary><Document doc={doc}/>{!solo&&room.notebook.some(x=>x.doc.id===doc.id)&&<button disabled={busy||room.sharedIds.includes(stage+":"+doc.id)} onClick={()=>void act("share",stage+":"+doc.id)}>{room.sharedIds.includes(stage+":"+doc.id)?"공유 완료":"동료에게 공유"}</button>}</details>)}</div>}</Modal>}
 {panel==='cast'&&room&&<Modal title="공연 관계자" close={()=>P(null)} wide><div className="sf-cast">{[...Object.values(roles).map(p=>({...p,detail:p.task})),...suspects].map(p=><div key={p.name} className="sf-cast-person"><img src={img(p.photo)} alt={p.name}/><div><strong>{p.name}</strong><span>{p.detail}</span></div></div>)}</div></Modal>}
 {panel==='suspects'&&room&&<Modal title="용의자 관리 · 개인 수첩" close={()=>P(null)} wide><SuspectBoard room={room} busy={busy} act={act}/>{(status||error)&&<p role="status">{error||status}</p>}</Modal>}
 {panel==='map'&&room&&<Modal title="도면 · 이동 기록" close={()=>P(null)} wide><div className="sf-mapgrid">{room.history.map((h,i)=><div key={i} className={i===room.stage?'sf-mapcurrent':''}><span>{String(i+1).padStart(2,'0')}</span>{i<=room.stage?<><img src={img(h.photo)} alt=""/><strong>{h.location}</strong>{i===room.stage?<small>현재 위치</small>:<small>조사 완료</small>}</>:<><Lock/><strong>미확인 구역</strong></>}</div>)}</div></Modal>}
 {panel==='bag'&&room&&<Modal title="소지품" close={()=>P(null)}><div className="sf-bag"><span><ScanEye/> 진행표 확대경</span><span><Radio/> 공연 무전기</span><span><Notebook/> 수첩 · {room.notebook.length}개 기록</span>{room.stage>0&&<span><Check/> 공연 스태프 출입증</span>}{room.stage>2&&<span><Check/> 출입 기록 사본</span>}{room.stage>3&&<span><Check/> 현장 보존 수첩</span>}</div></Modal>}
 {panel==='radio'&&room&&<Modal title="무전 통신 (PLAYER A ↔ B)" close={()=>P(null)}><div className="sf-radio"><Radio/><span>{room.online?'동료 접속 중':'연결 대기 중'}</span></div><div className="sf-messages">{room.chat.length===0?<p className="sf-dim">찾은 단서를 상대에게 전달하세요.</p>:room.chat.map(m=><div key={m.id} className={m.role===me?'sf-message-me':''}><small>[{m.role}] {roles[m.role].name}</small><p>{m.text}</p></div>)}</div><div className="sf-chatform"><input value={chat} onChange={e=>Chat(e.target.value)} maxLength={300} placeholder="단서나 위치를 공유하세요" onKeyDown={e=>{if(e.key==='Enter')chatSend()}}/><button onClick={chatSend} disabled={busy||!chat.trim()} aria-label="무전 보내기"><Send/></button></div><p className="sf-dim">문자 무전 · 사람 음성 TTS는 사용하지 않습니다.</p></Modal>}
 {panel==='puzzle'&&scene&&room&&<Modal title={scene.puzzle.title} close={()=>P(null)} wide={scene.puzzle.kind==='switch'}><details className="echo-recall"><summary>이번 조사 기록 다시 보기</summary>{scene.documents.map(d=><section key={d.id}><strong>{d.title}</strong><p>{d.body}</p>{d.lines.map(l=><p key={l}>{l.replace("|","·")}</p>)}</section>)}</details><PuzzleUI key={room.stage+':'+me} puzzle={scene.puzzle} submit={v=>void solve(v)} busy={busy} ready={room.foundCount===3} done={room.solved[me]} help={()=>void act('hint')} helpText={scene.hint} station={room.stage}/>{(status||error)&&<p className={error?'sf-error':'sf-statusnote'} role="status">{error||status}</p>}</Modal>}
 {status&&panel==='leave'&&<div className="sf-toast">{status}</div>}
 
 </main>
}
