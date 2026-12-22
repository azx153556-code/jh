'use client'
import {useEffect,useRef,useState} from 'react'
import {Users,User,Volume2,VolumeX,BookOpen,Radio,KeyRound,LogOut,Check,Copy,X,Search,Lightbulb,RefreshCcw,Lock,MapPin,ChevronDown,FileText,Hand,Eye,MessageCircle,Info,Maximize2} from 'lucide-react'
import type {Game,Role} from '@/lib/mystery-content'
import type {MysteryView,VisibleClue} from '@/lib/mystery'
import {photoPoint} from '@/lib/mystery-visuals'
import {mysteryAudio,mysteryEffect} from '@/lib/mystery-audio'
import './mystery.css'
type Session={game:Game,code:string,token:string,role:Role,solo:boolean}
const games=[{id:'muyeon' as const,title:'무연리',subtitle:'존재하지 않는 마을',image:0,tag:'DHC 특별수사본부',description:'공식 기록상 주민은 0명. 그러나 폐쇄된 마을에서 구조 요청이 도착했다.',roles:['제이 · 현장 수사관','와이 · 기록 수사관']},{id:'binyeo' as const,title:'월하의 붉은 비녀',subtitle:'달 아래 지워진 혼례',image:3,tag:'조선 야담',description:'혼례를 앞둔 여인이 사라지고, 별채에서 낯선 이름이 새겨진 붉은 비녀가 발견된다.',roles:['제윤 · 관아 군관','윤희 · 동행 의녀']}]
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const key=(g:Game,s:boolean)=>'dhc.mystery.v1.'+g+'.'+(s?'solo':'duo')
const read=(k:string):Session|null=>{try{const x=JSON.parse((k.startsWith('dhc.mystery.room.')?sessionStorage.getItem(k):null)||localStorage.getItem(k)||'null');return x&&typeof x.code==='string'&&typeof x.token==='string'&&['J','Y'].includes(x.role)&&['muyeon','binyeo'].includes(x.game)?x:null}catch{return null}}
const uuid=()=>crypto.randomUUID()
const art=(i:number)=>'/mystery/scene-'+i+'.webp'
const clueArt=(g:Game,s:number,r:Role,i:number)=>'/mystery/clues/'+g+'-'+(s+1)+'-'+r+'-'+(i+1)+'.webp'
const sceneArt=(g:Game,s:number,r:Role)=>'/mystery/locations/'+g+'-'+(s+1)+'-'+r+'.webp'
const validGame=(x:unknown):x is Game=>x==='muyeon'||x==='binyeo'
const other=(r:Role):Role=>r==='J'?'Y':'J'
const iconFor=(kind:string)=>kind==='문서'?<FileText/>:kind==='물건'?<Hand/>:kind==='증언'?<MessageCircle/>:<Eye/>
const delay=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms))
export default function Mystery(){
 const [game,G]=useState<Game>('muyeon'),[room,R]=useState<MysteryView|null>(null),[mode,Mode]=useState<'solo'|'duo'|'join'|''>(''),[role,RolePick]=useState<Role>('J'),[code,C]=useState(''),[busy,B]=useState(false),[error,E]=useState(''),[status,Status]=useState(''),[input,I]=useState(''),[zoom,Zoom]=useState<{role:Role,index:number}|null>(null),[panel,Panel]=useState<'notes'|'chat'|'sound'|'leave'|'evidence'|'help'|''>(''),[chat,Chat]=useState(''),[saved,Saved]=useState<Session[]>([]),[muted,Mute]=useState(true),[volume,Vol]=useState(.45),[soundFail,SFail]=useState(false),[online,Online]=useState(true)
 const session=useRef<Session|null>(null),latest=useRef<MysteryView|null>(null),lock=useRef(false),polling=useRef(false),mounted=useRef(true),amb=useRef<HTMLAudioElement>(null),music=useRef<HTMLAudioElement>(null),effect=useRef<HTMLAudioElement>(null),soundOn=useRef(false)
 const meta=games.find(x=>x.id===game)!,ch=room?.chapter,stage=room?.stage??-1,done=room?.done.includes(room.me),peer=room?other(room.me):'Y',solved=room?.ending
 function refreshSaves(){Saved(games.flatMap(g=>[read(key(g.id,true)),read(key(g.id,false))].filter(Boolean) as Session[]))}
 function save(s:Session){try{localStorage.setItem(key(s.game,s.solo),JSON.stringify(s));localStorage.setItem('dhc.mystery.room.'+s.code,JSON.stringify(s));sessionStorage.setItem('dhc.mystery.active',JSON.stringify(s));sessionStorage.setItem('dhc.mystery.room.'+s.code,JSON.stringify(s));history.replaceState(null,'','/mystery?game='+s.game+'&room='+s.code)}catch{}refreshSaves()}
 function selectGame(g:Game){G(g);Mode('');E('');C('');try{history.replaceState(null,'','/mystery?game='+g)}catch{}}
 function accept(r:MysteryView,s:Session){
  if(session.current!==s||r.rev<(latest.current?.rev??-1)||(!s.solo&&s.role!==r.me&&latest.current!==null))return
  const old=latest.current
  if(!old||old.stage!==r.stage||old.me!==r.me){I('');Zoom(null);Panel('');Status('');window.scrollTo({top:0,behavior:'instant'})}
  if(s.role!==r.me){s.role=r.me;save(s)}
  latest.current=r;R(r);Online(true)
 }
 async function request(s:Session,op:string,val?:string,explicitRole?:Role,requestedStage?:number){
  const body=JSON.stringify({...s,role:explicitRole||s.role,op,val,stage:requestedStage??latest.current?.stage,id:uuid()})
  for(let attempt=0;attempt<2;attempt++){
   const ac=new AbortController(),t=setTimeout(()=>ac.abort(),8500)
   try{const response=await fetch('/api/mystery',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:ac.signal,body});const result=await response.json() as MysteryView;if(response.status>=500&&attempt===0){await delay(400);continue}return result}
   catch{if(attempt===1||op==='poll')throw Error('서버 연결이 지연됩니다. 잠시 후 다시 시도해 주세요.')}
   finally{clearTimeout(t)}
  }
  throw Error('연결 상태를 확인해 주세요.')
 }
 function soundToggle(on:boolean){soundOn.current=on;Mute(!on);SFail(false);if(!on){amb.current?.pause();music.current?.pause();effect.current?.pause()}else{for(const el of [amb.current,music.current])if(el&&el.getAttribute('src'))void el.play().catch(()=>SFail(true))}}
 function playFX(type:'find'|'solve'|'shock',g:Game,kind?:string){if(!soundOn.current||!effect.current)return;const el=effect.current;el.src=mysteryEffect(g,type,kind);el.volume=Math.min(.7,volume*.8);void el.play().catch(()=>SFail(true))}
 async function enter(s:Session,op:'create'|'join'|'poll'){
  if(lock.current)return;lock.current=true;B(true);E('');Status('')
  try{const r=await request(s,op)
   if(r.error){E(r.error);return}
   s.game=r.game;s.role=r.me;s.solo=r.solo;session.current=s;latest.current=null;G(r.game);Mode('');save(s);accept(r,s)
  }catch(e){E(e instanceof Error?e.message:'접속할 수 없습니다.')}finally{lock.current=false;B(false)}
 }
 function newRoom(solo:boolean){const code=Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>alphabet[x%32]).join('');void enter({game,code,solo,role,token:uuid()},'create')}
 function joinRoom(fresh=false){const existing=fresh?null:read('dhc.mystery.room.'+code);void enter(existing||{game,code,solo:false,role:'Y',token:uuid()},existing?'poll':'join')}
 async function act(op:string,val?:string,opts?:{role?:Role,index?:number}){
  const s=session.current,old=latest.current
  if(!s||!old||lock.current)return
  lock.current=true;B(true);E('');Status('')
  try{const r=await request(s,op,val,opts?.role,old.stage)
   if(session.current!==s)return
   if(r.error){E(r.error);return}
   accept(r,s)
   if(opts?.role&&s.solo){s.role=r.me;save(s)}
   if(op==='inspect'&&r.stage===old.stage&&r.me===old.me&&opts?.index!==undefined&&r.chapter?.clues[opts.index]?.text){Zoom({role:r.me,index:opts.index});Panel('evidence');if(!old.chapter?.clues[opts.index]?.text){const scare=old.game==='binyeo'?old.chapter?.sound==='knock'&&!old.chapter.clues.some(c=>c.text):old.chapter?.sound==='flood';playFX(scare?'shock':'find',old.game,r.chapter.clues[opts.index].kind)}}
   if(op==='answer'){I('');if(r.stage!==old.stage||r.done.includes(r.me))playFX('solve',old.game)}
   if(op==='chat')Chat('')
   if(r.msg)Status(r.msg)
  }catch(e){if(session.current===s){E(e instanceof Error?e.message:'응답이 늦습니다. 다시 확인해 주세요.');Online(false)}}finally{lock.current=false;B(false)}
 }
 function switchRole(r:Role){if(room?.solo&&r!==room.me)void act('poll',undefined,{role:r})}
 function leave(){session.current=null;latest.current=null;R(null);I('');Mode('');Panel('');E('');Status('');soundToggle(false);try{sessionStorage.removeItem('dhc.mystery.active');history.replaceState(null,'','/mystery?game='+game)}catch{}refreshSaves();window.scrollTo(0,0)}
 useEffect(()=>{
  mounted.current=true;refreshSaves()
  const q=new URLSearchParams(location.search),g=q.get('game'),c=q.get('room')?.toUpperCase()
  if(validGame(g))G(g)
  try{const v=Number(localStorage.getItem('dhc.mystery.volume')||.45);if(Number.isFinite(v))Vol(Math.max(0,Math.min(1,v)))}catch{}
  if(c&&/^[A-Z2-9]{8}$/.test(c)){C(c);const old=read('dhc.mystery.room.'+c);if(old)void enter(old,'poll');else Mode('join')}
  const interval=setInterval(async()=>{
   const s=session.current;if(!s||s.solo||latest.current?.ending||document.hidden||lock.current||polling.current)return
   polling.current=true
   try{const r=await request(s,'poll');if(session.current===s&&!lock.current){if(r.error){E(r.error);Online(false)}else{accept(r,s)}}}catch{if(session.current===s)Online(false)}finally{polling.current=false}
  },1600)
  return()=>{mounted.current=false;clearInterval(interval);amb.current?.pause();music.current?.pause();effect.current?.pause()}
 },[])
 const tracks=room?mysteryAudio(room.game,stage,ch?.sound,!!ch?.music,!!room.ending):null
 const ambience=tracks?.ambience??null,score=tracks?.score??null
 useEffect(()=>{
  const a=amb.current,m=music.current
  if(!a||!m)return
  if(!ambience){a.pause();a.removeAttribute('src')}else{a.src=ambience;a.load();a.volume=volume*.66;if(soundOn.current)void a.play().catch(()=>SFail(true))}
  if(!score){m.pause();m.removeAttribute('src')}else{m.src=score;m.load();m.volume=volume*.48;if(soundOn.current)void m.play().catch(()=>SFail(true))}
 },[ambience,score])
 useEffect(()=>{if(amb.current)amb.current.volume=volume*.66;if(music.current)music.current.volume=volume*.48;try{localStorage.setItem('dhc.mystery.volume',String(volume))}catch{}},[volume])
 useEffect(()=>{if(!status)return;const t=setTimeout(()=>Status(''),4500);return()=>clearTimeout(t)},[status])
 useEffect(()=>{const esc=(e:KeyboardEvent)=>{if(e.key==='Escape'){Panel('');Mode('')}};document.addEventListener('keydown',esc);return()=>document.removeEventListener('keydown',esc)},[])
 const chooseOption=(i:number)=>{if(!ch||done||busy||!ch.canAnswer)return;const n=String(i+1),type=ch.puzzle.type;if(type==='choice')I(n);else if(input.includes(n))I(input.replace(n,''));else if(input.length<ch.puzzle.length)I(input+n)}
 const copyInvite=async()=>{if(!room)return;const link=location.origin+'/mystery?game='+room.game+'&room='+room.code;try{await navigator.clipboard.writeText(link);Status('초대 링크를 복사했습니다.')}catch{Status('주소창의 방 주소를 복사해 주세요.')}}
 function viewEvidence(c:VisibleClue,r:Role){
  if(!room||busy)return
  if(c.text){Zoom({role:r,index:c.index});Panel('evidence');return}
  if(r===room.me)void act('inspect',String(c.index),{index:c.index})
 }
 function evidence(list:VisibleClue[],own:boolean){
  const r=own?room!.me:peer
  return <div className={'mx-clues mx-photos '+(own?'mx-own-photos':'mx-peer-photos')}>{list.map(c=><button type="button" className={'mx-clue-card '+(c.text?'mx-found':'')} key={c.index} disabled={busy||(!own&&!c.text)} aria-label={(c.text?'확보한 증거: ':own?'조사: ':'미확보 증거: ')+c.title} onClick={()=>viewEvidence(c,r)}>
   <div className="mx-clue-img">{own||c.text?<img src={clueArt(game,stage,r,c.index)} alt={c.title} loading="eager" decoding="async"/>:<div className="mx-locked-photo"><Lock size={25}/></div>}<span className="mx-card-badge">{c.text?<Check size={15}/>:own?<Search size={15}/>:<Lock size={15}/>}</span></div>
   <span className="mx-photo-label"><b>{c.title}</b><small>{c.text?'확보 · 확대':own?'눌러서 조사':'조사 대기'}</small></span>
  </button>)}</div>
 }
 const visual=ch&&zoom&&(zoom.role===room?.me?ch.clues:ch.peerClues).find(c=>c.index===zoom.index&&c.text)
 const scan=visual?.scan??[]

 return <main className={'mx-root '+(game==='binyeo'?'mx-joseon':'')}>
 <audio ref={amb} loop preload="none"/><audio ref={music} loop preload="none"/><audio ref={effect} preload="none"/>
 <header className="mx-header"><a className="mx-brand" href="/">DHC <span>HORROR ARCHIVE</span></a>{room&&<small className="mx-connection">{room.solo?'1인 · TV 모드':online&&room.online?'동료 연결':'동료 접속 대기'}</small>}<button className="mx-icon" aria-label="소리 설정" onClick={()=>Panel('sound')}>{muted?<VolumeX/>:<Volume2/>}</button>{room?<button className="mx-icon" aria-label="나가기" onClick={()=>Panel('leave')}><LogOut/></button>:<a className="mx-home" href="/">기존 게임</a>}</header>
 {!room?<div className="mx-landing"><div className="mx-heading"><span>특별수사본부 / 조선 야담</span><h1>공포 기록실</h1><p>두 개의 사건, 하나의 진실. 함께 조사하고 살아 돌아오세요.</p></div>
 <div className="mx-games">{games.map(g=><button key={g.id} className={'mx-game '+(game===g.id?'mx-active':'')} aria-pressed={game===g.id} onClick={()=>selectGame(g.id)} style={{backgroundImage:'linear-gradient(0deg,#080a0bef 8%,#0a0c0d55 60%,transparent),url('+art(g.image)+')'}}><span className="mx-game-label">{g.tag}</span><span className="mx-game-body"><strong>{g.title}</strong><em>{g.subtitle}</em><span>{g.description}</span></span></button>)}</div>
 <div className="mx-choices"><div><small>{meta.tag}</small><h2>{meta.title}</h2><p>6장 · 2인 협동 또는 한 화면 1인 · 추리와 방탈출</p></div><div className="mx-actions"><button className="mx-primary" onClick={()=>{RolePick('J');Mode('duo');E('')}}><Users/>2인 협동 · 방 만들기</button><button onClick={()=>{RolePick('J');Mode('solo');E('')}}><User/>1인 · TV에서 함께하기</button><button onClick={()=>{C('');Mode('join');E('')}}><KeyRound/>방 코드로 입장</button></div>{saved.filter(s=>s.game===game).map(s=><button key={s.code} className="mx-resume" disabled={busy} onClick={()=>enter(s,'poll')}><RefreshCcw/>{s.solo?'1인':'2인'} 이어하기 · {s.code}</button>)}</div>
 <p className="mx-note">가상의 인물과 사건입니다. 강한 공포 효과음과 섬뜩한 장면이 포함됩니다. 처음에는 음량을 낮게 설정하세요.</p>
 </div>:stage===-1?<section className="mx-lobby"><div className="mx-scene mx-cover" style={{backgroundImage:'linear-gradient(0deg,#0c1012d0,transparent),url('+art(meta.image)+')'}}><div><small>{room.tag}</small><h1>{room.title}</h1><p>{room.subtitle}</p></div></div><div className="mx-box"><h2>사건 접수</h2>{room.opening.split('\n').map((s,i)=><p className="mx-prose" key={i}>{s}</p>)}<div className="mx-room-details"><div><small>방 코드</small><strong className="mx-code">{room.code}</strong></div>{!room.solo&&<button onClick={copyInvite}><Copy/>초대 링크 복사</button>}</div><div className="mx-role-list">{(['J','Y'] as Role[]).map(r=><div key={r}><b>{room.roles[r]}</b><small>{room.solo?'한 화면에서 전환':room.done.includes(r)?'준비 완료':r===room.me?'내 역할':room.ready?'접속 · 준비 중':'입장 대기'}</small></div>)}</div><button onClick={()=>soundToggle(muted)}>{muted?<VolumeX/>:<Volume2/>}{muted?'장면 효과음 및 BGM 켜기':'소리 끄기'}</button><button className="mx-primary" disabled={busy||!room.ready||(!room.solo&&done)} onClick={()=>{if(muted)soundToggle(true);void act('ready')}}>{room.solo?'두 시점으로 조사 시작':!room.ready?'두 번째 기기 입장 대기':done?'동료 준비 대기 중':'조사 준비 완료'}</button></div></section>:
 solved?<section className="mx-ending"><div className="mx-scene mx-cover" style={{backgroundImage:'linear-gradient(0deg,#0b1012e8,transparent),url('+art(game==='muyeon'?8:11)+')'}}><div><small>사건 종결</small><h1>{room.title}</h1><p>진실을 밝히다</p></div></div><div className="mx-box"><h2>사건의 전말</h2>{solved.paragraphs.map((x,i)=><p className="mx-prose" key={i}>{x}</p>)}<h2>복선 회수</h2>{solved.reveal.map((x,i)=><div className="mx-reveal" key={i}><b>{x.clue}</b><p>{x.truth}</p></div>)}<div className="mx-endstats"><span>조사 완료 {room.total}/{room.total}장</span><span>오답 {room.bad}회</span></div><button className="mx-primary" onClick={leave}>게임 선택으로 돌아가기</button></div></section>:ch?<section className="mx-play">
 <div className="mx-chapterbar"><div><h1>{room.title}</h1><p>{room.roles[room.me]}</p></div><div className="mx-chapter-name"><small>{String(stage+1).padStart(2,'0')} / {room.total}</small><b>{ch.title}</b><p>{ch.when}</p></div></div>
 <div className="mx-progress mx-chapter-progress"><i style={{width:((stage+1)/room.total*100)+'%'}}/></div>
 <div className="mx-visual-layout">
 <div className="mx-visual-side">
 <figure className="mx-location-photo" key={game+'-'+stage+'-'+room.me}>
  <img src={sceneArt(game,stage,room.me)} alt={ch.location+'의 현장 사진'} fetchPriority="high"/>
  <div className="mx-photo-location"><MapPin size={15}/>{ch.location}</div>
  {ch.clues.map((c,i)=><button type="button" key={c.index} className={'mx-hotspot '+(c.text?'mx-hotspot-found':'')} style={photoPoint(game,stage,room.me,i)} title={c.title} aria-label={'현장 사진에서 조사: '+c.title} disabled={busy} onClick={()=>viewEvidence(c,room.me)}><span className="mx-hotspot-ring">{c.text?<Check size={15}/>:<Search size={16}/>}</span><span className="mx-hotspot-label">{c.title}</span></button>)}
 </figure>
 <div className="mx-story mx-box"><p className="mx-prose">{ch.story}</p><p className="mx-intro">{ch.intro}</p></div>
 {room.solo?<div className="mx-switch mx-role-switch">{(['J','Y'] as Role[]).map(r=><button key={r} disabled={busy} aria-pressed={room.me===r} onClick={()=>switchRole(r)}>{room.done.includes(r)?<Check/>:<User/>}{room.roles[r]}{room.me===r?' · 현재':''}</button>)}</div>:null}
 </div>
 <div className="mx-work mx-visual-work"><div className="mx-box mx-investigate"><div className="mx-section-title"><h2>현장 조사</h2><span>{ch.clues.filter(c=>c.text).length}/{ch.clues.length}</span></div>{evidence(ch.clues,true)}
 <div className="mx-peer"><div className="mx-section-title mx-peer-title"><h3>{room.roles[peer].split(' · ')[0]}의 단서</h3><span>{ch.peerClues.filter(c=>c.text).length}/{ch.peerClues.length}</span></div>{evidence(ch.peerClues,false)}</div>
 </div>
 <div className="mx-box mx-puzzle"><div className="mx-section-title"><h2>{game==='binyeo'?'추리 · 수수께끼':'추리 · 방탈출'}</h2>{done?<Check color="#9fceaa"/>:<Lock color={ch.canAnswer?'#d1b084':'#777'}/>}</div>
 <p className="mx-prose">{ch.puzzle.question}</p>{ch.canAnswer&&!done&&<button className="mx-review" onClick={()=>Panel('notes')}><BookOpen size={16}/>확보한 증거 다시 보기</button>}
 {!ch.canAnswer?<div className="mx-notice"><Lock size={19}/> 양쪽 시점의 필수 증거를 모두 조사하면 문제가 열립니다.</div>:done?<div className="mx-notice mx-success"><Check/> {ch.puzzle.explanation}<br/>{room.solo?'다른 시점의 문제를 해결하세요.':'동료의 추리가 끝날 때까지 기록을 살펴보세요.'}</div>:<>
 {ch.puzzle.type==='code'?<><label className="mx-label" htmlFor="answer">숫자 {ch.puzzle.length}자리</label><input id="answer" className="mx-answer" type="text" inputMode="numeric" autoComplete="off" value={input} maxLength={ch.puzzle.length} onChange={e=>I(e.target.value.replace(/\D/g,''))} placeholder={'— '.repeat(ch.puzzle.length)}/><div className="mx-keypad">{['1','2','3','4','5','6','7','8','9','지우기','0','초기화'].map(n=><button key={n} onClick={()=>I(n==='지우기'?input.slice(0,-1):n==='초기화'?'':input.length<ch.puzzle.length?input+n:input)}>{n}</button>)}</div></>:<><p className="mx-note">{ch.puzzle.type==='order'?'정답이라고 판단한 순서대로 누르세요. 다시 누르면 취소됩니다.':ch.puzzle.type==='multi'?ch.puzzle.length+'개를 선택하세요.':'한 가지 답을 선택하세요.'}</p><div className="mx-options">{ch.puzzle.options.map((o,i)=>{const j=input.indexOf(String(i+1));return <button key={i} aria-pressed={j>=0} className={j>=0?'mx-chosen':''} onClick={()=>chooseOption(i)}><span className="mx-option-number">{j>=0&&ch.puzzle.type==='order'?j+1:j>=0?<Check size={18}/>:i+1}</span><span>{o}</span></button>})}</div></>}
 <div className="mx-puzzle-controls"><button className="mx-primary" disabled={busy||input.length!==ch.puzzle.length} onClick={()=>act('answer',input)}>정답 제출</button><button disabled={busy||room.hints>=2} onClick={()=>act('hint')}><Lightbulb/>{room.hints===0?'힌트':room.hints===1?'추가 힌트':'힌트 완료'}</button></div>{ch.puzzle.hints.map((h,i)=><p className="mx-hint" key={i}>{h}</p>)}</>}
 <div className="mx-status">{(['J','Y']as Role[]).map(r=><span key={r} className={room.done.includes(r)?'mx-solved':''}>{room.done.includes(r)?<Check size={16}/>:<Lock size={15}/>} {room.roles[r].split(' · ')[0]} {room.done.includes(r)?'해결 완료':'조사 중'}</span>)}</div>
 {room.solo&&done&&<button className="mx-primary" disabled={busy} onClick={()=>switchRole(peer)}><RefreshCcw/>{room.roles[peer]} 시점 전환</button>}</div></div></div>
 </section>:null}
 {room&&<div className="mx-dock"><button onClick={()=>Panel('notes')}><BookOpen/>수첩 {room.notes.length}</button>{!room.solo?<button onClick={()=>Panel('chat')}><Radio/>무전</button>:ch?<button disabled={busy} onClick={()=>switchRole(peer)}><RefreshCcw/>시점 전환</button>:null}<button onClick={()=>Panel('help')}><Info/>안내</button></div>}
 {(mode||panel)&&<div className="mx-overlay" onClick={()=>{if(!busy){Mode('');Panel('');E('')}}}><div className={'mx-dialog '+(panel==='evidence'?'mx-evidence-dialog':'')} role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><div className="mx-dialog-head"><h2>{mode==='solo'?'1인 · TV 모드':mode==='duo'?'2인 협동':mode==='join'?'방 코드로 입장':panel==='sound'?'장면 사운드':panel==='chat'?'무전 기록':panel==='notes'?(room?.log||'기록'):panel==='evidence'?(visual?.title||'증거 기록'):panel==='help'?'조사 방법':'조사를 나갈까요?'}</h2><button aria-label="닫기" className="mx-icon" disabled={busy} onClick={()=>{Mode('');Panel('');E('')}}><X/></button></div>
 {mode==='join'?<><p>상대방에게 받은 8자리 방 코드를 입력하세요.</p><input aria-label="방 코드" className="mx-answer" placeholder="ABCD2345" maxLength={8} value={code} onChange={e=>C(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,''))}/><button className="mx-primary" disabled={busy||code.length!==8} onClick={()=>joinRoom()}>입장 / 이어하기</button>{code.length===8&&read('dhc.mystery.room.'+code)&&<button disabled={busy} onClick={()=>joinRoom(true)}>다른 기기 역할로 새 입장</button>}</>:mode?<><p>{mode==='solo'?'한 화면에서 두 역할을 번갈아 조사합니다. 함께 TV로 플레이할 때도 두 역할의 문제를 모두 풀어야 합니다.':'각자 다른 기기에서 같은 방에 들어옵니다. 방을 만든 사람의 반대 역할이 동료에게 배정됩니다.'}</p><h3>첫 역할</h3><div className="mx-switch">{(['J','Y']as Role[]).map((r,i)=><button key={r} aria-pressed={role===r} onClick={()=>RolePick(r)}>{meta.roles[i]}</button>)}</div><button className="mx-primary" disabled={busy} onClick={()=>newRoom(mode==='solo')}>{busy?'접속 중…':mode==='solo'?'1인 방 시작':'새 방 만들기'}</button></>:null}
 {panel==='evidence'&&visual&&zoom&&<><figure className="mx-evidence-large"><img alt={visual.title+' 확대 사진'} src={clueArt(game,stage,zoom.role,zoom.index)}/></figure><div className="mx-evidence-caption"><small>{visual.kind} · {room?.roles[zoom.role].split(' · ')[0]} 확보</small><p>{visual.text}</p>{scan.length>0&&<div className="mx-scan"><h3>확대 판독</h3>{scan.map((r,i)=><div className="mx-scan-row" key={i}>{r.mark&&<i className={'mx-mark mx-'+r.mark}/>}<span>{r.label}</span><b>{r.value}</b></div>)}</div>}</div><button className="mx-primary" onClick={()=>{Panel('');Zoom(null)}}>확인 · 현장으로 돌아가기</button></>}
 {panel==='help'&&<><p>현장 사진의 조사 지점 또는 증거 사진을 누르면 확대 사진과 판독 기록을 확인할 수 있습니다.</p><p>증거를 확보하면 상대 시점에도 공유됩니다. 양쪽의 조사와 추리가 모두 완료되어야 다음 장으로 이동합니다.</p><p>{room?.solo?'한 화면에서 시점 전환을 이용하세요.':'동료가 다른 기기에서 조사하며 수첩과 무전으로 협력할 수 있습니다.'}</p><button onClick={()=>Panel('sound')}><Volume2/>소리 설정</button></>}
 {panel==='sound'&&<><p>{game==='binyeo'?'한옥의 목재·창호·한지 소리와 대금·현악·전통 타악기를 연상시키는 전용 음악입니다. 긴 침묵이 필요한 장면에서는 음악이 멈춥니다.':'장면별 환경음과 오리지널 분위기 음악을 분리했습니다.'} 대사 음성은 없습니다.</p><label htmlFor="mx-volume">전체 음량 {Math.round(volume*100)}%</label><input id="mx-volume" type="range" min="0" max="1" step=".05" value={volume} onChange={e=>Vol(+e.target.value)}/><button className="mx-primary" onClick={()=>soundToggle(muted)}>{muted?'소리 켜기':'음소거'}</button>{soundFail&&<p className="mx-note">브라우저가 자동 재생을 차단했습니다. 소리 켜기를 다시 눌러 주세요.</p>}<a href="/mystery/audio-credits.html" target="_blank" rel="noreferrer">음향 제작 및 출처</a></>}
 {panel==='notes'&&room&&<>{room.notes.length?room.notes.map((x,i)=><div className="mx-reveal" key={i}><b>{i+1}장 · {x.title}</b><p>{x.text}</p></div>):<p>종결된 장의 기록이 여기에 남습니다.</p>}{ch&&<><h3>현재 확보한 증거</h3>{([room.me,peer] as Role[]).map(r=><div key={r}><h3>{room.roles[r].split(' · ')[0]}의 증거</h3>{(r===room.me?ch.clues:ch.peerClues).filter(x=>x.text).map(x=><button className="mx-note-evidence" type="button" key={x.index} onClick={()=>viewEvidence(x,r)}><img src={clueArt(game,stage,r,x.index)} alt=""/><span><b>{x.title}</b><small>{x.text}</small></span><Maximize2 size={17}/></button>)}</div>)}</>}</>}
 {panel==='chat'&&room&&<><div className="mx-chat">{room.chat.length?room.chat.map((x,i)=><div key={i}><b>{room.roles[x.role].split(' · ')[0]}</b><p>{x.text}</p></div>):<p>동료에게 메시지를 보낼 수 있습니다.</p>}</div><form onSubmit={e=>{e.preventDefault();if(chat.trim())void act('chat',chat)}}><input aria-label="동료에게 보낼 내용" value={chat} maxLength={180} placeholder="메시지 입력" onChange={e=>Chat(e.target.value)}/><button disabled={busy||!chat.trim()} type="submit">전송</button></form></>}
 {panel==='leave'&&<><p>조사 기록은 서버에 자동 저장됩니다. 이 기기에서 7일 안에 이어하기를 할 수 있습니다.</p><button className="mx-primary" onClick={leave}>게임 선택으로</button></>}
 {error&&<p role="alert" className="mx-error">{error}</p>}</div></div>}
 {!mode&&!panel&&(error||status)&&<div className={'mx-toast '+(error?'mx-error':'')} role="status"><span>{error||status}</span><button aria-label="알림 닫기" onClick={()=>{E('');Status('')}}><X size={17}/></button></div>}
 </main>
}
