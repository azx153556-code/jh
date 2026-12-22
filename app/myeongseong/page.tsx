'use client'
import {useEffect,useRef,useState,type CSSProperties,type PointerEvent as ReactPointerEvent,type ReactNode} from 'react'
import {ArrowLeft,Volume2,VolumeX,Users,User,Map,Notebook,Radio,Briefcase,Flashlight,ScanEye,Check,Copy,X,Lightbulb,Send,LogOut,Settings,Keyboard,ChevronLeft,ChevronRight,Move,Lock,Eye,RotateCcw,Play} from 'lucide-react'
import {SchoolAudio} from '@/lib/myeongseong-audio'
import {roles,peer,INTRO,type Role,type Evidence} from '@/lib/myeongseong-content'
import type {View,PuzzleView} from '@/lib/myeongseong-room'
import './school.css'
type Session={code:string,token:string,role:Role,solo:boolean}
type Panel='settings'|'info'|'join'|'create'|'notebook'|'map'|'bag'|'radio'|'puzzle'|'evidence'|'targets'|'leave'|null
const img=(n:string)=>'/myeongseong/photos/'+n+'.webp'
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const saveKey='myeongseong.session.v1'
const saved=()=>{try{return JSON.parse(localStorage.getItem(saveKey)||'null') as Session|null}catch{return null}}
const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),v=>alphabet[v%alphabet.length]).join('')
function IconButton({children,label,onClick,disabled=false}: {children:ReactNode,label:string,onClick:()=>void,disabled?:boolean}){return <button type="button" className="ms-icon" title={label} aria-label={label} onClick={onClick} disabled={disabled}>{children}<span>{label}</span></button>}
function Modal({title,children,close,wide=false}:{title:string,children:ReactNode,close:()=>void,wide?:boolean}){return <div className="ms-back" role="presentation" onClick={close}><section className={'ms-modal'+(wide?' ms-wide':'')} role="dialog" aria-modal="true" aria-label={title} onClick={e=>e.stopPropagation()}><div className="ms-modalhead"><h2>{title}</h2><button className="ms-close" onClick={close} aria-label="닫기"><X/></button></div>{children}</section></div>}
function Document({doc}:{doc:Evidence}){return <div className="ms-document">{doc.image&&<div className={'ms-propview ms-prop-'+doc.id}><img src={img(doc.image)} alt={doc.title}/>{doc.id==='plate'&&<span className="ms-prop-plate-label">2-3</span>}{doc.id==='chalk'&&<span className="ms-prop-chalk-label">2006.10.16</span>}{doc.id==='student'&&<span className="ms-prop-id-wear" aria-hidden="true"/>}</div>}<h3>{doc.title}</h3><p>{doc.body}</p>{!!doc.lines?.length&&<div className="ms-paper">{doc.lines.map((l,i)=><div key={i}>{l.split('|').map((v,j)=><span key={j}>{v.trim()}</span>)}</div>)}</div>}</div>}
function PuzzleUI({puzzle,submit,busy,ready,done,help,helpText,station}:{puzzle:PuzzleView,submit:(v:string[])=>void,busy:boolean,ready:boolean,done:boolean,help:()=>void,helpText?:string,station:number}){
 const [v,V]=useState<string[]>([]),[digits,D]=useState(''),[focus,F]=useState(0)
 const ordered=puzzle.kind==='order'||puzzle.kind==='map'||puzzle.kind==='switch'
 const isCipher=puzzle.kind==='cipher',isKey=puzzle.kind==='keypad',isMatch=puzzle.kind==='match',isSwitch=puzzle.kind==='switch'
 const value=isKey||isCipher?[digits]:v
 const canSubmit=ready&&!done&&!busy&&(isKey||isCipher?digits.length>0:isMatch?puzzle.labels?.every((_,i)=>!!v[i]):v.length>0)
 function pick(s:string){if(isMatch){const n=[...v];n[focus]=s;V(n);F(Math.min(focus+1,(puzzle.labels?.length||1)-1))}else if(ordered){V(old=>old.includes(s)?old.filter(x=>x!==s):[...old,s])}else V([s])}
 return <div className="ms-puzzle">
 <p>{puzzle.description}</p>
 {!ready?<p className="ms-alert"><Lock size={17}/> 현재 장면의 단서 3개를 모두 조사하면 장치를 사용할 수 있습니다.</p>:done?<p className="ms-success"><Check/> 해결 완료. 다른 시점의 확인을 기다립니다.</p>:<>
 {isCipher?<><label className="ms-cipher-label" htmlFor="ms-cipher">영문 / 숫자 암호</label><input id="ms-cipher" aria-label="영문 숫자 암호" className="ms-cipher" value={digits} maxLength={12} autoCapitalize="characters" autoComplete="off" spellCheck={false} onChange={e=>D(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,''))} placeholder="CODE" /><div className="ms-cipher-keys">{'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'.split('').map(k=><button key={k} onClick={()=>D(a=>(a+k).slice(0,12))}>{k}</button>)}<button className="ms-cipher-del" onClick={()=>D(a=>a.slice(0,-1))}>삭제</button></div></>:isKey?<><div className="ms-keydisplay">{digits||'— — — —'}</div><div className="ms-keypad">{'123456789'.split('').map(n=><button key={n} onClick={()=>D(a=>(a+n).slice(0,8))}>{n}</button>)}<button onClick={()=>D('')}>초기화</button><button onClick={()=>D(a=>(a+'0').slice(0,8))}>0</button><button onClick={()=>D(a=>a.slice(0,-1))}>삭제</button></div></>:
 <>
 {isMatch&&<div className="ms-match">{puzzle.labels?.map((label,i)=><button key={label} className={focus===i?'ms-selected':''} onClick={()=>F(i)}><span>{label}</span><strong>{v[i]||'선택'}</strong></button>)}</div>}
 {ordered&&<div className="ms-sequence" aria-label="입력 순서">{v.length?v.map((x,i)=><span key={x}><small>{i+1}</small>{x}</span>):<span className="ms-dim">순서대로 선택하세요.</span>}</div>}
 <div className={(isSwitch?'ms-switches':puzzle.kind==='map'?'ms-mapchoices':'ms-choices')}>{puzzle.options.map((x,i)=><button key={x} className={(isMatch?v[focus]===x:v.includes(x))?'ms-selected':''} onClick={()=>pick(x)}>{isSwitch?<><small>CH {i+1}</small><span className="ms-lever"><i/></span><strong>{x}</strong></>:puzzle.kind==='map'?<><Map size={19}/>{x}</>:x}</button>)}</div>
 </>}
 <div className="ms-actionrow"><button onClick={()=>{V([]);D('');F(0)}}><RotateCcw size={17}/> 초기화</button><button className="ms-primary" disabled={!canSubmit} onClick={()=>submit(value)}>{isSwitch?'가동':'확정'}</button></div>
 </>}
 <button className="ms-hint" onClick={help} disabled={busy||done||!ready}><Lightbulb size={18}/> 힌트 확인</button>{helpText&&<p className="ms-hinttext">{helpText}</p>}
 </div>
}
export default function Myeongseong(){
 const [room,R]=useState<View|null>(null),[panel,P]=useState<Panel>(null),[role,RolePick]=useState<Role>('A'),[mode,Mode]=useState(false),[code,C]=useState(''),[busy,B]=useState(false),[status,S]=useState(''),[error,E]=useState(''),[offline,Offline]=useState(false),[existing,Existing]=useState<Session|null>(null),[sound,Sound]=useState(false),[volume,Volume]=useState(.55),[light,Light]=useState(true),[storyIndex,StoryIndex]=useState(0),[doc,Doc]=useState<Evidence|null>(null),[ghost,Ghost]=useState(false),[chat,Chat]=useState(''),[pos,Pos]=useState({x:50,y:57}),[introSeen,IntroSeen]=useState(false)
 const session=useRef<Session|null>(null),latest=useRef<View|null>(null),pending=useRef(false),polling=useRef(false),position=useRef({x:50,y:57}),frameRef=useRef(''),beatRef=useRef(0),audio=useRef<SchoolAudio|null>(null),soundRef=useRef(false),audioPreference=useRef<boolean|null>(null),lastScene=useRef<string|null>(null),lastStage=useRef<number>(-1),ghostTimer=useRef<ReturnType<typeof setTimeout>|null>(null),mounted=useRef(true),actionEpoch=useRef(0)
 const me=room?.me??role,other=peer(me),scene=room?.scene,solo=room?.solo??false,started=!!room?.started,ended=!!room?.ended
 function store(s:Session){try{localStorage.setItem(saveKey,JSON.stringify(s));sessionStorage.setItem('ms.room.'+s.code,JSON.stringify(s));history.replaceState(null,'','/myeongseong?room='+s.code);Existing({...s})}catch{}}
 function accept(r:View,s:Session){
  if(session.current!==s||r.rev<(latest.current?.rev??-1))return
  const old=latest.current
  if(old&&!old.started&&r.started){S('');E('')}
  if(old&&old.stage!==r.stage){P(null);Doc(null);beatRef.current=0;StoryIndex(0);if(ghostTimer.current)clearTimeout(ghostTimer.current);Ghost(false);S('');E('');Pos({x:50,y:57});position.current={x:50,y:57}}
  if(old&&old.me!==r.me){P(null);Doc(null);E('');S('')}
  if(s.role!==r.me){s.role=r.me;store(s)}
  latest.current=r;R(r);Offline(false)
 }
 async function req(s:Session,op:string,val?:unknown,roleOverride?:Role){
  const old=latest.current
  const body={...s,role:roleOverride??s.role,op,id:crypto.randomUUID(),stage:old?.stage??0,val,pos:op==='poll'&&old?.started?{...position.current,stage:old.stage,frame:frameRef.current}:undefined}
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),8000)
  try{const res=await fetch('/api/myeongseong',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:ctrl.signal});const r=await res.json() as View & {error?:string};if(!res.ok)throw Error(r.error||'접속할 수 없습니다.');return r as View}finally{clearTimeout(timer)}
 }
 function soundEngine(){return audio.current??(audio.current=new SchoolAudio())}
 async function enableSound(){const engine=soundEngine();engine.setVolume(volume);const on=await engine.enable();if(!mounted.current)return;soundRef.current=on;Sound(on);if(!on){S('브라우저에서 소리를 허용한 후 다시 소리 버튼을 누르세요.');return}lastScene.current=null;applyAudio(latest.current)}
 function toggleSound(){if(soundRef.current){audioPreference.current=false;soundRef.current=false;Sound(false);audio.current?.mute()}else {audioPreference.current=true;void enableSound()}}
 function applyAudio(r:View|null,index=beatRef.current){
  if(!soundRef.current)return
  const beat=r?.ended?r.endingBeats[Math.min(index,r.endingBeats.length-1)]:r?.started&&r.scene?(r.scene.beats[index]??r.scene.investigation):null
  const key=r?.ended?'end:'+index:r?.started?'stage:'+r.stage+':'+index:r?'lobby':'title'
  if(key===lastScene.current)return
  lastScene.current=key;lastStage.current=r?.started?r.stage:-1
  if(beat)soundEngine().scene(beat.amb,beat.bgm,beat.sfx)
  else if(r)soundEngine().scene('rain',null)
  else soundEngine().scene('rain','opening')
 }
 function changeBeat(index:number){beatRef.current=index;StoryIndex(index);applyAudio(latest.current,index)}
 useEffect(()=>{mounted.current=true;const s=saved();Existing(s);const q=new URLSearchParams(location.search).get('room');if(q){C(q.toUpperCase());let local:Session|null=null;try{local=JSON.parse(sessionStorage.getItem('ms.room.'+q)||'null')}catch{}if(local?.code===q){Existing(local);P('join')}else P('join')};return()=>{mounted.current=false;audio.current?.dispose();if(ghostTimer.current)clearTimeout(ghostTimer.current)}},[])
 useEffect(()=>{applyAudio(room)},[room?.started,room?.stage,room?.ended,!!room,sound,storyIndex])
 useEffect(()=>{const timer=setInterval(async()=>{
  const s=session.current;if(!s||pending.current||polling.current||document.hidden)return
  polling.current=true;const roleAtSend=s.role
  try{const r=await req(s,'poll');if(mounted.current&&s.role===roleAtSend)accept(r,s)}catch{if(mounted.current&&session.current===s)Offline(true)}finally{polling.current=false}
 },1050);return()=>clearInterval(timer)},[])
 useEffect(()=>{if(!room?.started||!scene)return;const next=room.history[room.stage+1];for(const n of [...scene.beats.map(b=>b.photo),scene.investigation.photo,...(next?[next.photo]:[])]){const preload=new Image();preload.src=img(n)}},[room?.stage,room?.started,room?.me])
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
  let old:Session|null=null;try{old=JSON.parse(sessionStorage.getItem('ms.room.'+c)||'null')}catch{}
  void enter(old&&old.code===c?old:{code:c,token:crypto.randomUUID(),role:'A',solo:false},'join')
 }
 async function act(op:string,val?:unknown,roleOverride?:Role){
  const s=session.current;if(!s||pending.current)return null;pending.current=true;B(true);E('');S('')
  try{const r=await req(s,op,val,roleOverride);if(!mounted.current||session.current!==s)return null;accept(r,s);S(r.message||'');return r}
  catch(e){const m=e instanceof Error?e.message:'연결이 지연됩니다.';E(m);return null}finally{pending.current=false;B(false)}
 }
 async function inspect(id:string){
  if(!scene||storyIndex<scene.story.length||busy)return
  const old=scene.documents.find(d=>d.id===id)
  if(old){Doc(old);P('evidence');return}
  const r=await act('inspect',id);if(r?.stage!==room?.stage||!r?.scene)return
  const found=r.scene.documents.find(d=>d.id===id);if(!found)return
  Doc(found);P('evidence');if(soundRef.current){soundEngine().stopEffects();void soundEngine().play(found.sfx,false,.58)}
  if(found.scare){if(ghostTimer.current)clearTimeout(ghostTimer.current);Ghost(true);ghostTimer.current=setTimeout(()=>Ghost(false),2100)}
 }
 async function solve(v:string[]){const r=await act('solve',v);if(r&&r.stage===room?.stage&&r.solved[me])P(null)}
 async function switchRole(){if(!solo||busy)return;await act('poll',undefined,other)}
 function leave(){++actionEpoch.current;beatRef.current=0;StoryIndex(0);session.current=null;latest.current=null;R(null);P(null);S('');E('');Offline(false);lastScene.current=null;history.replaceState(null,'','/myeongseong');applyAudio(null)}
 function updatePos(e:ReactPointerEvent<HTMLDivElement>){const rect=e.currentTarget.getBoundingClientRect();const x=Math.min(100,Math.max(0,(e.clientX-rect.left)*100/rect.width)),y=Math.min(100,Math.max(0,(e.clientY-rect.top)*100/rect.height));position.current={x,y};Pos({x,y})}
 function tool(p:Panel){P(p);E('');S('')}
 function copy(value:string){void navigator.clipboard.writeText(value).then(()=>S('복사했습니다.')).catch(()=>S('복사가 되지 않으면 표시된 코드를 직접 공유하세요.'))}
 function chatSend(){const content=chat.trim();if(content)void act('chat',content).then(r=>{if(r)Chat('')})}
 useEffect(()=>{const f=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.matches('input,textarea,select,button'))return;if(e.key==='Escape'){P(null);return}if(!started||ended)return;const k=e.key.toLowerCase();if(k==='m')P('map');if(k==='n')P('notebook');if(k==='i')P('bag');if(k==='t')P('radio');if(k==='f')Light(x=>!x);if(k==='e')P('targets')};window.addEventListener('keydown',f);return()=>window.removeEventListener('keydown',f)},[started,ended])
 const showStory=!!scene&&storyIndex<scene.story.length,currentBeat=scene?(scene.beats[storyIndex]??scene.investigation):null,frame=currentBeat?.photo??'',peerPos=room?.peerPosition?.frame===frame?room?.peerPosition:null;frameRef.current=frame;const beams=light?{'--lx':pos.x+'%','--ly':pos.y+'%','--px':(peerPos?.x??-100)+'%','--py':(peerPos?.y??-100)+'%'} as CSSProperties:{}
 const titleScreen=!room
 const toolbar=<><IconButton label="지도" onClick={()=>tool('map')}><Map/></IconButton><IconButton label="수첩" onClick={()=>tool('notebook')}><Notebook/></IconButton><IconButton label="소지품" onClick={()=>tool('bag')}><Briefcase/></IconButton>{!solo&&<IconButton label="무전" onClick={()=>tool('radio')}><Radio/></IconButton>}<IconButton label={light?'밝게 보기':'손전등'} onClick={()=>Light(v=>!v)}><Flashlight/></IconButton></>
 return <main className={'ms '+(titleScreen?'ms-title':!started?'ms-lobby':ended?'ms-ending':'ms-game')}>
 {titleScreen?<><div className="ms-titleart" style={{backgroundImage:'url('+img('gate')+')'}}/><div className="ms-titlebar"><a href="/" className="ms-backlink"><ArrowLeft size={19}/> 게임 목록</a><button className="ms-small" onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>} 소리</button></div><div className="ms-titlecontent"><div className="ms-kicker">SCHOOL HORROR CO-OP</div><h1>명성고등학교<span><em>13</em>번째 출석</span></h1><p>2006년, 2학년 3반. 지워진 이름 하나.<br/>20년이 지난 지금, 마지막 종이 다시 울린다.</p><div className="ms-titleactions"><button className="ms-primary" onClick={()=>begin(true)}><User/> 1인 플레이</button><button className="ms-primary" onClick={()=>begin(false)}><Users/> 2인 방 만들기</button><button onClick={()=>{P('join');E('')}}><Keyboard/> 방 코드로 입장</button>{existing&&<button onClick={()=>void enter(existing,'poll')} disabled={busy}><Play/> 이어하기</button>}<div className="ms-more"><button onClick={()=>tool('settings')}><Settings size={17}/> 환경 설정</button><button onClick={()=>tool('info')}><Notebook size={17}/> 게임 정보</button></div></div>{error&&!panel&&<p className="ms-error">{error}</p>}</div></>:
 !started?<><div className="ms-titleart" style={{backgroundImage:'url('+img('gate')+')'}}/><div className="ms-titlebar"><button className="ms-small" onClick={()=>tool('leave')}><ArrowLeft/> 나가기</button><button className="ms-small" onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>} 소리</button></div><section className="ms-lobbycard"><h2>{solo?'1인 플레이':'2인 협동 플레이'}</h2><p>각자 다른 단서를 조사하고, 두 시점의 장치를 모두 해결해야 다음 장소로 이동합니다.</p><div className="ms-players">{(['A','B'] as Role[]).map(r=><div className={'ms-player '+(r===me?'ms-mine':'')} key={r}><img src={img(roles[r].photo)} alt={roles[r].name}/><div><small>PLAYER {r} {r===me?'· 나':''}</small><strong>{roles[r].name}</strong><span>{roles[r].task}</span><b>{solo?'전환 가능':r===me?'접속 완료':room.joined?'접속 완료':'접속 대기'}</b></div></div>)}</div>{!solo&&<div className="ms-roomcode"><small>방 코드</small><strong>{room.room}</strong><button onClick={()=>copy(location.origin+'/myeongseong?room='+room.room)}><Copy size={18}/> 초대 링크 복사</button></div>}<button className="ms-primary" disabled={busy||!room.joined||room.ready[me]} onClick={()=>void act('ready')}>{room.ready[me]?'동료 준비 대기':room.joined?'게임 시작':'상대방 접속 대기'}</button>{status&&<p role="status" className="ms-statusnote">{status}</p>}{error&&<p className="ms-error">{error}</p>}<p className="ms-dim">{solo?'혼자 두 역할을 전환하며 진행합니다.':'두 사람이 각각 게임 시작을 눌러야 진행됩니다.'}</p></section></>:
 ended?<><div className="ms-titleart" style={{backgroundImage:'url('+img('gate')+')'}}/><div className="ms-titlebar"><a href="/" className="ms-backlink"><ArrowLeft/> 게임 목록</a><button className="ms-small" onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>} 소리</button></div><section className="ms-endingcard"><div className="ms-kicker">사건 종결</div><h1>13번째 출석</h1><p className="ms-endingline">지워졌던 이름, 서은별.</p><img className="ms-end-photo" src={img(room.endingBeats[Math.min(storyIndex,room.ending.length-1)].photo)} alt="사건 종결 장면"/><p>{room.ending[Math.min(storyIndex,room.ending.length-1)]}</p><div className="ms-dialogcontrols"><button disabled={storyIndex===0} onClick={()=>changeBeat(storyIndex-1)} aria-label="이전 결말"><ChevronLeft/></button><span>{Math.min(storyIndex+1,room.ending.length)}/{room.ending.length}</span>{storyIndex<room.ending.length-1&&<button className="ms-primary" onClick={()=>changeBeat(storyIndex+1)}>계속 <ChevronRight size={18}/></button>}</div><div className="ms-result"><span>확보한 단서 <b>{room.progress}/{room.total}</b></span><span>플레이 시간 <b>{Math.floor(room.elapsed/60000)}분 {Math.floor(room.elapsed/1000)%60}초</b></span></div><button className="ms-primary" onClick={leave} disabled={storyIndex<room.ending.length-1}>타이틀로 돌아가기</button></section></>:
 scene&&<><div className="ms-gamebar"><div className="ms-rechead"><span className="ms-rec"><i/> REC</span><span className="ms-connected">{offline?'재연결 중':solo?'SOLO':room.online?'LTE · 동료 연결':'동료 대기'}</span><strong>{scene.location}</strong></div><div className="ms-headright"><span>CH. {String(room.stage+1).padStart(2,'0')}</span><button className="ms-small" onClick={toggleSound} aria-label={sound?'소리 끄기':'소리 켜기'}>{sound?<Volume2/>:<VolumeX/>}</button><button className="ms-small" onClick={()=>tool('settings')} aria-label="환경 설정"><Settings/></button><button className="ms-small" onClick={()=>tool('leave')} aria-label="나가기"><LogOut/></button></div></div>
 <div className="ms-mainframe">
 <div className="ms-scene" onPointerMove={updatePos} onPointerDown={updatePos} style={beams}>
  <img className="ms-environment" src={img(frame)} alt={scene.location} key={frame} draggable={false}/>
  <div className={'ms-dark '+(light&&!showStory?'':'ms-nolight')} />{frame==='v13-3a'&&<><div className="ms-chalk-date">2006.10.16</div><span className="ms-id-wear" aria-hidden="true"/></>}{frame==='v13-2a'&&<span className="ms-plate-label">2-3</span>}
  <div className="ms-camcorners"/>
  {peerPos&&light&&<span className="ms-peerbeam" style={{left:peerPos.x+'%',top:peerPos.y+'%'}}>동료</span>}
  {!showStory&&scene.pins.map(pin=>{
   const found=scene.documents.some(d=>d.id===pin.id),near=Math.hypot((pos.x-pin.x)*1.65,pos.y-pin.y)<26
   return <button key={pin.id} className={'ms-hotspot '+(found?'ms-found':'')+(near?' ms-near':'')} style={{left:pin.x+'%',top:pin.y+'%'}} onClick={e=>{e.stopPropagation();void inspect(pin.id)}} disabled={busy} aria-label={pin.title}><span>{found?<Check size={18}/>:<ScanEye size={18}/>}</span><b>{pin.title}</b></button>
  })}

  <div className="ms-scenedata"><span>{roles[me].name} · PLAYER {me}</span><span>OCT. 16 2026 · {scene.time}</span></div>
  
 </div>
 <div className="ms-mobiletools ms-tools-all">{toolbar}</div>
 {showStory?<div className="ms-dialogue"><div><small>CH. {String(room.stage+1).padStart(2,'0')} · {scene.title}</small><p>{scene.story[storyIndex]}</p></div><div className="ms-dialogcontrols"><button disabled={storyIndex===0} onClick={()=>changeBeat(Math.max(0,storyIndex-1))} aria-label="이전 문장"><ChevronLeft/></button><span>{storyIndex+1}/{scene.story.length}</span><button className="ms-primary" onClick={()=>changeBeat(storyIndex+1)}>{storyIndex===scene.story.length-1?'조사 시작':'계속'} <ChevronRight size={18}/></button></div></div>:
 <div className="ms-investigate"><div className="ms-objective"><small>{scene.title} · 단서 {room.foundCount}/3</small><p>{scene.goal}</p></div><div className="ms-investbuttons"><button onClick={()=>tool('targets')} disabled={busy}><Eye size={19}/> 조사 대상</button><button className="ms-primary" onClick={()=>tool('puzzle')} disabled={busy||room.foundCount<3||room.solved[me]}>{room.solved[me]?<Check/>:<Lock/>}{room.solved[me]?'해결 완료':'장치 조작'}</button>{solo&&<button onClick={()=>void switchRole()} disabled={busy}><Users size={19}/> {roles[other].name} 시점</button>}</div></div>}
 <div className="ms-progressline"><span><i className="ms-dot"/> 나 {room.foundCount}/3 {room.solved[me]?'· 해결':''}</span><span><i className={'ms-dot '+(!room.online?'ms-off':'')}/> {solo?'다른 시점':'동료'} {room.peerCount}/3 {room.solved[other]?'· 해결':''}</span><span>전체 단서 {room.progress}/{room.total}</span>{room.solved[me]&&!room.solved[other]&&<b>{solo?'동료 시점으로 전환하세요.':'동료의 해결을 기다리는 중'}</b>}</div>
 {(status||error||offline)&&<div className={error?'ms-error ms-toast':'ms-toast'} role="status">{error|| (offline?'연결이 일시적으로 끊겼습니다. 자동으로 재연결합니다.':status)}</div>}
 </div></>}
 {panel==='create'&&<Modal title={mode?'1인 플레이 설정':'2인 방 만들기'} close={()=>P(null)}><p>{mode?'플레이할 첫 시점을 선택하세요. 1인 모드에서는 두 시점을 자유롭게 전환할 수 있습니다.':'원하는 등장인물을 선택하세요. 상대는 나머지 시점으로 입장합니다.'}</p><div className="ms-players">{(['A','B'] as Role[]).map(r=><button key={r} className={'ms-player '+(role===r?'ms-selected':'')} onClick={()=>RolePick(r)}><img src={img(roles[r].photo)} alt={roles[r].name}/><div><small>PLAYER {r}</small><strong>{roles[r].name}</strong><span>{roles[r].task}</span></div></button>)}</div>{error&&<p className="ms-error">{error}</p>}<button className="ms-primary" onClick={create} disabled={busy}>{busy?'연결 중…':mode?'1인 방 생성':'2인 방 생성'}</button></Modal>}
 {panel==='join'&&<Modal title="방 코드로 입장" close={()=>P(null)}><p>상대가 보낸 8자리 방 코드를 입력하세요.</p><input className="ms-codeinput" value={code} onChange={e=>C(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,'').slice(0,8))} placeholder="XXXXXXXX" maxLength={8} autoComplete="off" autoCapitalize="characters"/>{error&&<p className="ms-error">{error}</p>}<button className="ms-primary" onClick={join} disabled={busy}>{busy?'접속 중…':'입장하기'}</button>{existing&&existing.code===code&&<button onClick={()=>void enter(existing,'poll')} disabled={busy}>저장된 방 이어하기</button>}</Modal>}
 {panel==='settings'&&<Modal title="환경 설정" close={()=>P(null)}><button onClick={toggleSound}>{sound?<Volume2/>:<VolumeX/>}{sound?'소리 켜짐':'소리 꺼짐'}</button><label className="ms-volume">사운드 음량 <b>{Math.round(volume*100)}%</b><input type="range" aria-label="음량" min="0" max="1" step=".01" value={volume} onChange={e=>{const v=Number(e.target.value);Volume(v);audio.current?.setVolume(v)}}/></label><p>음성 대신 장소에 맞는 환경음, 행동 효과음, 긴장감을 위한 배경음과 정적을 사용합니다. 헤드폰 이용을 권장합니다.</p></Modal>}
 {panel==='info'&&<Modal title="게임 정보" close={()=>P(null)}><p>가상의 명성고등학교를 배경으로 제작한 공포 방탈출입니다. 8개 챕터, 약 60분을 목표로 구성했습니다. 실제 플레이 시간은 탐색 및 추리에 따라 다릅니다.</p><p>마우스 또는 터치로 손전등을 움직여 물건을 조사합니다. 두 시점의 단서를 대조해 숫자 암호, 영문 코드, 문서 정렬과 경로 퍼즐을 해결합니다. 두 사람 모두 장치를 해결하면 다음 장소로 이동합니다.</p>{INTRO.map((x,i)=><p key={i}>{x}</p>)}<p>키보드: M 지도 · N 수첩 · I 소지품 · T 무전 · F 손전등 · E 조사 대상.</p></Modal>}
 {panel==='leave'&&<Modal title="게임에서 나가기" close={()=>P(null)}><p>이 방은 서버에 저장되어 있습니다. 같은 기기에서 이어하기를 누르면 진행 기록을 불러올 수 있습니다. 방은 생성 후 7일간 유지됩니다.</p><button className="ms-primary" onClick={leave}>타이틀로 돌아가기</button><button onClick={()=>{audio.current?.dispose();location.href='/'}}>DHC 게임 목록</button></Modal>}
 {panel==='evidence'&&doc&&<Modal title="현장 조사" close={()=>{P(null);Ghost(false);audio.current?.stopEffects()}}><Document doc={doc}/><button className="ms-primary" onClick={()=>{P(null);Ghost(false);audio.current?.stopEffects()}}>수첩에 보관 · 닫기</button></Modal>}
 {panel==='targets'&&scene&&<Modal title="현재 장면 · 조사 대상" close={()=>P(null)}><p>사진 속 표시를 직접 선택하거나 아래 목록에서 조사할 수 있습니다.</p>{scene.pins.map(pin=><button key={pin.id} disabled={busy} onClick={()=>void inspect(pin.id)}>{scene.documents.some(d=>d.id===pin.id)?<Check/>:<ScanEye/>}{pin.title}</button>)}</Modal>}
 {panel==='notebook'&&room&&<Modal title="수첩 · 확보한 단서" close={()=>P(null)} wide>{room.notebook.length===0?<p>아직 조사한 단서가 없습니다.</p>:<div className="ms-notebook">{room.notebook.map(({stage,location,doc})=><details key={stage+':'+doc.id}><summary><small>CH.{stage+1} · {location}</small><strong>{doc.title}</strong></summary><Document doc={doc}/></details>)}</div>}</Modal>}
 {panel==='map'&&room&&<Modal title="도면 · 이동 기록" close={()=>P(null)} wide><div className="ms-mapgrid">{room.history.map((h,i)=><div key={i} className={i===room.stage?'ms-mapcurrent':''}><span>{String(i+1).padStart(2,'0')}</span>{i<=room.stage?<><img src={img(h.photo)} alt=""/><strong>{h.location}</strong>{i===room.stage?<small>현재 위치</small>:<small>조사 완료</small>}</>:<><Lock/><strong>미확인 구역</strong></>}</div>)}</div></Modal>}
 {panel==='bag'&&room&&<Modal title="소지품" close={()=>P(null)}><div className="ms-bag"><span><Flashlight/> 휴대용 손전등</span><span><Radio/> 구내 무전기</span><span><Notebook/> 수첩 · {room.notebook.length}개 기록</span>{room.stage>0&&<span><Check/> 옛 본관 출입 열쇠</span>}{room.stage>2&&<span><Check/> 학생증 · 출석부 사본</span>}{room.stage>3&&<span><Check/> 원본 출석부</span>}{room.stage>5&&<span><Check/> 녹음테이프 03</span>}{room.stage>6&&<span><Check/> 대피 확인표</span>}</div></Modal>}
 {panel==='radio'&&room&&<Modal title="무전 통신 (PLAYER A ↔ B)" close={()=>P(null)}><div className="ms-radio"><Radio/><span>{room.online?'동료 접속 중':'연결 대기 중'}</span></div><div className="ms-messages">{room.chat.length===0?<p className="ms-dim">찾은 단서를 상대에게 전달하세요.</p>:room.chat.map(m=><div key={m.id} className={m.role===me?'ms-message-me':''}><small>[{m.role}] {roles[m.role].name}</small><p>{m.text}</p></div>)}</div><div className="ms-chatform"><input value={chat} onChange={e=>Chat(e.target.value)} maxLength={300} placeholder="단서나 위치를 공유하세요" onKeyDown={e=>{if(e.key==='Enter')chatSend()}}/><button onClick={chatSend} disabled={busy||!chat.trim()} aria-label="무전 보내기"><Send/></button></div><p className="ms-dim">문자 무전 · 사람 음성 TTS는 사용하지 않습니다.</p></Modal>}
 {panel==='puzzle'&&scene&&room&&<Modal title={scene.puzzle.title} close={()=>P(null)} wide={scene.puzzle.kind==='switch'}><img className="ms-device-photo" src={img(scene.investigation.photo)} alt="현재 조사 장소의 장치와 기록"/><PuzzleUI key={room.stage+':'+me} puzzle={scene.puzzle} submit={v=>void solve(v)} busy={busy} ready={room.foundCount===3} done={room.solved[me]} help={()=>void act('hint')} helpText={scene.hint} station={room.stage}/>{(status||error)&&<p className={error?'ms-error':'ms-statusnote'} role="status">{error||status}</p>}</Modal>}
 {status&&panel==='leave'&&<div className="ms-toast">{status}</div>}
 {ghost&&<div className="ms-ghost" onClick={()=>Ghost(false)}><img src={img('ghost')} alt="창문에 비친 학생의 형체"/></div>}
 </main>
}
