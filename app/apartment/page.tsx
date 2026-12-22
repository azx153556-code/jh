'use client'
import {useEffect,useRef,useState} from 'react'
import {Volume2,VolumeX,Users,User,BookOpen,Notebook,Radio,Check,Copy,X,Lightbulb,Send,LogOut,KeyRound,Delete,RefreshCcw} from 'lucide-react'
import type {ApartmentView} from '@/lib/apartment-room'
import type {Role} from '@/lib/apartment-content'
import './apartment.css'
type Session={game:'apartment',token:string,code:string,role:Role,solo:boolean}
type Doc={title:string,rows:string[],note?:string}
const nameOf=(r:Role)=>r==='J'?'제이':'와이'
const other=(r:Role):Role=>r==='J'?'Y':'J'
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const key=(solo:boolean)=>'dhc.apartment.last.'+(solo?'solo':'duo')
const roomKey=(c:string)=>'dhc.apartment.room.'+c
const photo=(s:string)=>'/apartment/photos/'+s+'.webp'
const track=(s:string)=>'/apartment/audio/'+s+'.mp3'
function read(k:string,tab=false):Session|null{try{const a=JSON.parse((tab?sessionStorage:localStorage).getItem(k)||'null');return a?.game==='apartment'&&typeof a.code==='string'&&typeof a.token==='string'&&['J','Y'].includes(a.role)?a:null}catch{return null}}
function Evidence({d,r}:{d:Doc,r:Role}){return <div className={'doc '+r}><strong>{d.title}</strong><table><tbody>{d.rows.map((line,i)=><tr key={i}>{line.split('|').map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table>{d.note&&<p className="apt-doc-note">{d.note}</p>}</div>}
export default function Apartment(){
 const [room,R]=useState<ApartmentView|null>(null),[view,V]=useState(''),[code,C]=useState(''),[role,RolePick]=useState<Role>('J'),[busy,B]=useState(false),[error,E]=useState(''),[status,Status]=useState(''),[input,I]=useState(''),[chat,Chat]=useState(''),[saved,Saved]=useState<Session[]>([]),[audio,Audio]=useState(false),[gain,Gain]=useState(.55),[soundFail,SFail]=useState(false),[offline,Offline]=useState(false)
 const session=useRef<Session|null>(null),latest=useRef<ApartmentView|null>(null),lock=useRef(false),polling=useRef(false),soundOn=useRef(false),amb=useRef<HTMLAudioElement>(null),music=useRef<HTMLAudioElement>(null),effect=useRef<HTMLAudioElement>(null)
 const stage=room?.stage??-2,me=room?.me||role,peer=other(me),ch=room?.chapter,done=!!room?.done.includes(me),p=ch?.puzzle,solo=!!room?.solo,ending=!!room?.ending
 function refresh(){Saved([read(key(true)),read(key(false))].filter(Boolean) as Session[])}
 function save(s:Session){try{localStorage.setItem(key(s.solo),JSON.stringify(s));localStorage.setItem(roomKey(s.code),JSON.stringify(s));sessionStorage.setItem(roomKey(s.code),JSON.stringify(s));history.replaceState(null,'','/apartment?room='+s.code)}catch{}refresh()}
 function notify(r:ApartmentView){Status(r.msg||'')}
 function accept(r:ApartmentView,s:Session){
  if(session.current!==s||r.rev<(latest.current?.rev??-1)||(!s.solo&&latest.current&&r.me!==s.role))return
  const prev=latest.current
  if(!prev||prev.stage!==r.stage||prev.me!==r.me){I('');E('');Status('');V('');window.scrollTo(0,0)}
  if(s.role!==r.me){s.role=r.me;save(s)}
  latest.current=r;R(r);Offline(false)
 }
 async function request(s:Session,op:string,val?:string,switchTo?:Role,requestedStage?:number){
  const body=JSON.stringify({...s,role:switchTo||s.role,op,val,stage:requestedStage??latest.current?.stage,id:crypto.randomUUID()})
  for(let i=0;i<2;i++){
   const ac=new AbortController(),t=setTimeout(()=>ac.abort(),8000)
   try{const res=await fetch('/api/apartment',{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:ac.signal,body});const r=await res.json() as ApartmentView;if(res.status>=500&&i===0)continue;return r}
   catch{if(i||op==='poll')throw Error('연결이 지연됩니다. 다시 시도해 주세요.')}finally{clearTimeout(t)}
  }
  throw Error('네트워크 상태를 확인해 주세요.')
 }
 function soundToggle(on:boolean){soundOn.current=on;Audio(on);SFail(false);if(!on){amb.current?.pause();music.current?.pause();effect.current?.pause()}else for(const el of [amb.current,music.current])if(el&&el.getAttribute('src'))void el.play().catch(()=>SFail(true))}
 function fx(s:string){if(!soundOn.current||!effect.current)return;const el=effect.current;el.src=track(s);el.volume=Math.min(.65,gain*.75);void el.play().catch(()=>SFail(true))}
 async function enter(s:Session,op:'create'|'join'|'poll'){
  if(lock.current)return
  lock.current=true;B(true);E('');Status('')
  try{const r=await request(s,op);if(r.error){E(r.error);return}if(r.game!=='apartment'){E('이 게임의 방 코드가 아닙니다.');return}
   s.solo=r.solo;s.role=r.me;session.current=s;latest.current=null;save(s);V('');accept(r,s)
  }catch(e){E(e instanceof Error?e.message:'접속 오류')}finally{lock.current=false;B(false)}
 }
 function create(one:boolean){const c=Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>alphabet[b%32]).join('');void enter({game:'apartment',code:c,token:crypto.randomUUID(),role,solo:one},'create')}
 function join(fresh=false){const old=fresh?null:read(roomKey(code),true)||read(roomKey(code));void enter(old||{game:'apartment',code,role:'Y',solo:false,token:crypto.randomUUID()},old?'poll':'join')}
 async function act(op:string,val?:string,to?:Role){
  const s=session.current,old=latest.current;if(!s||!old||lock.current)return
  lock.current=true;B(true);E('');Status('')
  try{const r=await request(s,op,val,to,old.stage);if(session.current!==s)return;if(r.error){E(r.error);return}
   accept(r,s);if(op==='inspect'&&!old.found.includes(old.me)&&r.found.includes(r.me))fx(old.stage===4?'knock':'paper')
   if(op==='answer'){I('');if(r.bad>old.bad)fx('wrong');else if(r.stage!==old.stage||r.done.includes(r.me))fx('solve')}
   if(op==='chat')Chat('');if(r.msg)notify(r)
  }catch(e){E(e instanceof Error?e.message:'응답 지연');Offline(true)}finally{lock.current=false;B(false)}
 }
 function leave(){session.current=null;latest.current=null;R(null);V('');I('');E('');Status('');Offline(false);soundToggle(false);try{history.replaceState(null,'','/apartment')}catch{}refresh();window.scrollTo(0,0)}
 function changeRole(){if(solo)void act('poll',undefined,peer)}
 function choose(i:number){if(!p||done||busy)return;const n=String(i+1);if(p.type==='choice')I(n);else if(input.includes(n))I(input.replace(n,''));else if(input.length<p.length)I(input+n)}
 async function copy(){if(!room)return;try{await navigator.clipboard.writeText(location.origin+'/apartment?room='+room.code);Status('초대 링크를 복사했습니다.')}catch{Status('상대방에게 방 코드를 전달해 주세요.')}}
 useEffect(()=>{
  refresh();const q=new URLSearchParams(location.search).get('room')?.toUpperCase()
  try{const n=Number(localStorage.getItem('dhc.apartment.volume')||.55);if(Number.isFinite(n))Gain(Math.max(0,Math.min(1,n)))}catch{}
  if(q&&/^[A-Z2-9]{8}$/.test(q)){C(q);const old=read(roomKey(q),true)||read(roomKey(q));if(old)void enter(old,'poll');else V('join')}
  const t=setInterval(async()=>{const s=session.current;if(!s||s.solo||latest.current?.ending||document.hidden||lock.current||polling.current)return;polling.current=true
   try{const r=await request(s,'poll');if(session.current===s&&!lock.current){if(r.error){Offline(true);E(r.error)}else accept(r,s)}}catch{if(session.current===s)Offline(true)}finally{polling.current=false}},1800)
  return()=>{clearInterval(t);amb.current?.pause();music.current?.pause();effect.current?.pause()}
 },[])
 const ambience=room?(ending?'dawn':ch?.ambient||'arrival'):null,score=room?(ending?'ending':stage===-1?'intro':ch?.score||null):null
 useEffect(()=>{const el=amb.current;if(!el)return;el.pause();if(!ambience){el.removeAttribute('src');el.load();return}el.src=track(ambience);el.volume=gain*.70;el.load();if(soundOn.current)void el.play().catch(()=>SFail(true))},[ambience])
 useEffect(()=>{const el=music.current;if(!el)return;el.pause();if(!score){el.removeAttribute('src');el.load();return}el.src=track(score);el.volume=gain*.47;el.load();if(soundOn.current)void el.play().catch(()=>SFail(true))},[score])
 useEffect(()=>{if(amb.current)amb.current.volume=gain*.70;if(music.current)music.current.volume=gain*.47;if(effect.current)effect.current.volume=Math.min(.65,gain*.75);try{localStorage.setItem('dhc.apartment.volume',String(gain))}catch{}},[gain])
 useEffect(()=>{if(!status)return;const t=setTimeout(()=>Status(''),4000);return()=>clearTimeout(t)},[status])
 useEffect(()=>{const fn=(e:KeyboardEvent)=>{if(e.key==='Escape'&&!lock.current)V('')};document.addEventListener('keydown',fn);return()=>document.removeEventListener('keydown',fn)},[])
 const picture=ending?'dawn':ch?.photo||'cover'
 const currentRoom=code.length===8?(read(roomKey(code),true)||read(roomKey(code))):null
 return <main className={'apt '+(room?'play':'front apt-front')}>
 <audio ref={amb} loop preload="none"/><audio ref={music} loop preload="none"/><audio ref={effect} preload="none"/>
 <header><div className="brand">DHC <i/><span>{room?nameOf(me)+' / '+me:'시설안전 특별조사팀'}</span></div>
 {room&&!solo&&<small className="online"><i className={room.online&&!offline?'on':''}/>{offline?'재연결 중':room.online?nameOf(peer)+' 접속 중':'상대 대기'}</small>}
 <button aria-label="사운드 설정" onClick={()=>V('sound')}>{audio?<Volume2/>:<VolumeX/>}</button><button aria-label={room?'나가기':'게임 안내'} onClick={()=>V(room?'leave':'help')}>{room?<LogOut/>:<BookOpen/>}</button></header>
 {!room?<section className="landing">
 <div className="stories"><button onClick={()=>{location.href='/'}}>게임 선택으로</button><button aria-pressed="true">2시 17분</button></div>
 <div className="eyebrow"><i/> 특별조사팀 · 세명아파트</div><h1>2시 <em>17분</em></h1><p>모든 입주민이 떠난 아파트.<br/>매일 같은 시각, 존재하지 않는 집에서 호출이 온다.</p>
 <div className="actions"><button className="red" onClick={()=>{V('create');E('')}}><Users/>2인 협동 · 방 만들기</button>
 <div className="pair"><button onClick={()=>{V('join');C('');E('')}}><KeyRound/>코드로 입장</button><button onClick={()=>{V('solo');E('')}}><User/>1인 플레이</button></div>{saved.map(s=><button className="plain" key={s.code} disabled={busy} onClick={()=>enter(s,'poll')}>이어하기 · {s.solo?'1인':s.code}</button>)}</div>
 </section>:<section className="game">
 <div className="photo" style={{backgroundImage:'url('+photo(picture)+')'}}><span>{ending?'07:25 · 단지 밖':ch?.when||'01:48 · 세명아파트'}</span></div>
 <article key={stage+'-'+me}>
 {stage>0&&!ending&&room.notes.length>0&&<div className="last">{room.notes.at(-1)?.text}</div>}
 <h2><i/>{ending?'END':stage===-1?'서막':String(stage+1).padStart(2,'0')}　{ending?'기록에 남은 이름':ch?.title||'사라진 입주민'}</h2>
 {stage===-1?<>{room.opening.map((s,i)=><p key={i}>{s}</p>)}
 {!solo&&<div className="apt-lobby"><small>방 코드</small><div className="code">{room.code}</div><button className="share" onClick={copy}><Copy/>초대 링크 복사</button><div className="players"><div>나 · {nameOf(me)}<small>{done?'준비 완료':'준비 중'}</small></div><div>{nameOf(peer)}<small>{!room.ready?'입장 대기':room.done.includes(peer)?'준비 완료':'준비 중'}</small></div></div></div>}
 <button className="plain" onClick={()=>soundToggle(!audio)}>{audio?<Volume2/>:<VolumeX/>}{audio?'효과음 켜짐 · 끄기':'효과음 및 BGM 켜기'}</button>
 <button className="red" disabled={busy||!room.ready||(!solo&&done)} onClick={()=>{if(!audio)soundToggle(true);void act('ready')}}>{solo?'아파트로 들어간다':!room.ready?'상대방 입장 대기 중':done?'동료 준비 대기 중':'조사 준비 완료'}</button>
 </>:ending?<>{room.ending!.paragraphs.map((s,i)=><p key={i}>{s}</p>)}<details className="peer apt-reveal"><summary>사건의 진실 · 복선 정리</summary>{room.ending!.reveal.map(([t,d])=><div className="entry" key={t}><b>{t}</b><p>{d}</p></div>)}</details><aside>조사 완료 · 단서 {room.total*2}개 · 오답 {room.bad}회</aside><button className="red" onClick={leave}>처음으로</button></>:ch&&p?<>
 <p>{ch.story}</p><p className="apt-intro">{ch.intro}</p>
 {!audio&&<button className="plain" onClick={()=>soundToggle(true)}><Volume2/>효과음 켜기</button>}
 {!ch.own?<button className="share" disabled={busy} onClick={()=>act('inspect','0')}><SearchIcon/>{ch.action} · 동료와 공유</button>:<Evidence d={ch.own} r={me}/>}
 {ch.own&&<small className="apt-shared"><Check size={16}/> 내 단서 공유 완료</small>}
 {ch.peer?<details key={stage+'-'+me+'-peer'} className="peer" open={!solo}><summary>{nameOf(peer)}의 단서 · {ch.peer.title}</summary><Evidence d={ch.peer} r={peer}/></details>:<small className="apt-peer-wait">동료가 단서를 확인하면 여기에 표시돼.</small>}
 {ch.canAnswer?<><div className="question"><b>{nameOf(me)}의 추리</b><button className="plain" disabled={busy||done||p.hints.length>=2} onClick={()=>act('hint')}><Lightbulb/>{p.hints.length?'추가 힌트':'힌트'}</button></div><p>{p.question}</p>
 {p.hints.map((h,i)=><aside key={i}>{h}</aside>)}
 {done?<aside>{p.explanation} {solo?'다른 시점에서 문제를 풀어 줘.':'동료가 문제를 해결하면 함께 이동해.'}</aside>:<>
 {p.options.length?<><small>{p.type==='order'?'정답 순서대로 선택. 다시 누르면 취소.':p.type==='multi'?p.length+'개 선택':'하나를 선택'}</small><div className="options apt-options">{p.options.map((o,i)=><button key={o} aria-pressed={input.includes(String(i+1))} className={input.includes(String(i+1))?'selected':''} disabled={busy} onClick={()=>choose(i)}>{input.includes(String(i+1))&&p.type==='order'&&<b>{input.indexOf(String(i+1))+1}.</b>}{o}</button>)}</div></>:<div className="digits"><input aria-label="암호" type="text" inputMode="numeric" autoComplete="off" value={input} placeholder={'— '.repeat(p.length)} maxLength={p.length} onChange={e=>I(e.target.value.replace(/\D/g,''))}/><button aria-label="한 자리 지우기" disabled={busy} onClick={()=>I(input.slice(0,-1))}><Delete/></button></div>}
 <button className="red" disabled={busy||input.length!==p.length} onClick={()=>act('answer',input)}>정답 제출 {input.length} / {p.length}</button></>}</>:<aside>두 사람의 기록이 공유되면 각자의 추리가 열립니다.</aside>}
 <div className="status">{[me,peer].map(r=><span key={r}>{room.done.includes(r)&&<Check/>}{nameOf(r)} {room.done.includes(r)?'완료':room.found.includes(r)?'단서 확보':'조사 중'}</span>)}</div>
 {solo&&<button disabled={busy} className={done||!ch.canAnswer&&!!ch.own?'red':''} onClick={changeRole}><RefreshCcw/>{nameOf(peer)} 시점으로 전환</button>}
 </>:null}
 </article><nav><button onClick={()=>V('notes')}><Notebook/>수첩 {room.notes.length}</button>{!solo&&<button onClick={()=>V('chat')}><Radio/>무전</button>}{solo&&stage>=0&&!ending&&<button disabled={busy} onClick={changeRole}><RefreshCcw/>시점 전환</button>}<button onClick={()=>V('help')}><BookOpen/>안내</button></nav></section>}
 {view&&<div className="veil" onClick={()=>{if(!busy)V('')}}><div className="sheet" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}><button className="close" aria-label="닫기" disabled={busy} onClick={()=>{V('');E('')}}><X/></button>
 {view==='create'||view==='solo'?<><h2>{view==='solo'?'1인 플레이':'2인 협동'}</h2><p>{view==='solo'?'한 화면에서 두 사람의 시점을 바꿔 가며 조사합니다. TV로 연결해도 플레이할 수 있어요.':'원하는 역할을 선택하면 상대방은 반대 역할로 접속해요.'}</p><div className="roles">{(['J','Y'] as Role[]).map(r=><button key={r} aria-pressed={role===r} className={role===r?'selected':''} onClick={()=>RolePick(r)}><b>{r} · {nameOf(r)}</b><small>{r==='J'?'현장 조사':'기록 분석'}</small></button>)}</div><button className="red" disabled={busy} onClick={()=>create(view==='solo')}>{busy?'접속 중…':view==='solo'?'1인 플레이 시작':'새 방 만들기'}</button></>:null}
 {view==='join'&&<><h2>코드로 입장</h2><p>상대방에게 받은 8자리 코드를 입력하세요.</p><input className="join" aria-label="방 코드" value={code} placeholder="ABCD2345" autoComplete="off" maxLength={8} onChange={e=>C(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,''))}/><button className="red" disabled={busy||code.length!==8} onClick={()=>join()}>입장 / 이어하기</button>{currentRoom&&<button disabled={busy} onClick={()=>join(true)}>다른 기기 역할로 새 입장</button>}</>}
 {view==='notes'&&<><h2>수사 수첩</h2>{room?.notes.length?room.notes.map((n,i)=><div key={i} className="entry"><b>{i+1}장 · {n.title}</b><p>{n.text}</p></div>):<p>두 사람이 문제를 풀면 기록이 보관됩니다.</p>}{ch?.own&&<Evidence d={ch.own} r={me}/>} {ch?.peer&&<Evidence d={ch.peer} r={peer}/>}</>}
 {view==='chat'&&<><h2>무전 기록</h2><div className="messages">{room?.chat.length?room.chat.map((m,i)=><div key={i}><b>{nameOf(m.role)}</b>　{m.text}</div>):'동료에게 메시지를 보내 봐.'}</div><form onSubmit={e=>{e.preventDefault();if(chat.trim())void act('chat',chat)}}><input aria-label="메시지" value={chat} maxLength={180} placeholder="동료에게 보낼 내용" onChange={e=>Chat(e.target.value)}/><button disabled={busy||!chat.trim()} aria-label="보내기"><Send/></button></form></>}
 {view==='sound'&&<><h2>효과음</h2><p>아파트 전용 환경음과 음악. 장면에 따라 음악이 멈추고 주변 소리만 남습니다. 대사 음성은 없습니다.</p><input aria-label="효과음 크기" type="range" min="0" max="1" step=".05" value={gain} onChange={e=>Gain(+e.target.value)}/><button className="red" onClick={()=>soundToggle(!audio)}>{audio?'음소거':'소리 켜기'}</button>{soundFail&&<p>브라우저에서 재생을 막았습니다. 소리 켜기를 다시 눌러 주세요.</p>}</>}
 {view==='help'&&<><h2>조사 방법</h2><p>두 명이 같은 방 코드로 접속하거나, 1인 모드에서는 시점을 전환해 두 역할을 플레이합니다. 자신의 단서를 확인하면 상대방에게 공유됩니다.</p><p>두 사람 모두 문제를 풀어야 다음 장소가 열려요. 순서 문제는 원하는 순서대로 눌러 주세요. 힌트는 두 번까지 가능합니다.</p><p>이야기와 퍼즐 장치는 모두 허구입니다. 섬뜩한 효과음이 있으니 처음에는 음량을 낮춰 주세요.</p></>}
 {view==='leave'&&<><h2>조사를 나갈까요?</h2><p>서버에 진행 기록이 저장됩니다. 방 생성 후 7일 이내에 이어할 수 있어요.</p><button className="red" onClick={leave}>게임 선택으로</button></>}
 </div></div>}
 {(error||status)&&<button className="notice" role="status" onClick={()=>{E('');Status('')}}>{error||status}</button>}
 </main>
}
function SearchIcon(){return <BookOpen/>}
