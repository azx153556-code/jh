'use client'
import {useState,useEffect,useRef} from 'react'
import {Heart,Volume2,VolumeX,LogOut,X,Mail,KeyRound,Copy,NotebookText,MessageCircle,Users,Send,Check,Snowflake,ArrowRight,BookOpen,ChevronRight,ArrowLeft} from 'lucide-react'
import {cast,story,days,scenes} from '@/lib/snow'
import type {Session,Room} from './page'
type Props={room:Room|null,busy:boolean,error:string,offline:boolean,code:string,setCode:(v:string)=>void,view:string,show:(v:string)=>void,create:()=>void,onSwitch:(h:boolean)=>void,saved:Session|null,resume:(s:Session)=>void,enter:()=>void,act:(op:string,v?:string)=>Promise<void>,home:()=>void}
const portrait=(i:number)=><img className="lsface" alt={cast[i][0]} src={'/love/p'+i+'.webp'}/>
const who=(i?:number)=>cast[i??-1]?.[0]||'미선택'
const desc=(i:number)=> (i<4?'남':'여')+(i%4+1)+'번 · '+cast[i][7]
function Diary({log}:{log:string[]}){return <>{log.map((v,i)=><div className="lsrecord" key={i}><small>12.{story[i].day+20}　{story[i].title}</small>{v}</div>).reverse()}</>}
export default function Romance({room,busy,error,offline,code,setCode,view,show,create,onSwitch,saved,resume,enter,act,home}:Props){
 const muted=useRef(false)
 const [music,setMusic]=useState(false),[vol,volume]=useState(.36),[guess,predict]=useState(-1),[pick,setPick]=useState(-1),[msg,setMsg]=useState(''),[note,setNote]=useState(''),[copy,copied]=useState(''),[seen,read]=useState(''),[failed,fail]=useState(false)
 const audio=useRef<HTMLAudioElement>(null),chatBox=useRef<HTMLDivElement>(null)
 const l=room?.love,k=room?.stage??-3,m=l?.scene?{...story[k],...l.scene}:story[k],day=m?.day??5,me=room?.me||'J',done=room?.done.includes(me),peerDone=room?.done.includes(me==='J'?'Y':'J'),chat=room?.chat||[],last=chat[chat.length-1]
 const selected=l?.mine?.pick??pick
 const invited=typeof window==='undefined'?'':location.origin+'/?room='+room?.code+'&game=love'
 function start(){if(muted.current)return;const a=audio.current;if(!a)return;a.volume=vol;fail(false);void a.play().catch(()=>fail(true))}
 function begin(){if(!music)start();create()}
 useEffect(()=>{setPick(-1);predict(-1);setNote('');copied('')},[k])
 useEffect(()=>{if(view==='chat'){read(last);const z=chatBox.current;if(z)z.scrollTop=z.scrollHeight}},[view,last])
 useEffect(()=>{const a=audio.current;return()=>a?.pause()},[])
 useEffect(()=>{if(!view)return;const old=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=old}},[view])
 const link=async()=>{try{await navigator.clipboard.writeText(invited);copied('복사 완료')}catch{copied('직접 복사')}}
 const leave=()=>{audio.current?.pause();setMsg('');read('');home()}
 const status=offline?'연결 확인 중':room?.online?'접속 중':room?.ready?'재접속 대기':'초대 대기'
 const top=<div className="lsbar">
 <div className="lsbrand"><Heart fill="currentColor"/>{room?'LOVE SIGNAL':'DHC'}</div>
 {room&&<span className="lsstatus">{status}</span>}
 <button aria-label="음악 설정" onClick={()=>show('sound')}>{music?<Volume2/>:<VolumeX/>}</button>
 <button aria-label={room?'나가기':'게임 안내'} onClick={()=>show(room?'leave':'help')}>{room?<LogOut/>:<BookOpen/>}</button>
 </div>
 const profiles=cast.map((v,i)=><div className="lsprofile" key={i}>{portrait(i)}<div><b>{v[0]} {i===l?.id?'· 나':i===l?.peer?'· 파트너':''}</b><small>{desc(i)} {k>=story.indexOf(scenes[17])?'　'+v[1]+'세 · '+v[2]:''}</small>{v[3]}<small>이상형　{v[6]}</small>{l&&i!==l.id&&k>=0&&<div className="lsmood">{'♥'.repeat(l.feel[i].heart)} {l.feel[i].mood} {l.feel[i].trust}</div>}</div></div>)
 const castButtons=(indices:number[],lobby=false)=><div className={'lsgrid'+(!lobby&&indices.length<5?' lsshort':'')}>{indices.map(i=>i===8?<button key={i} className="lsalone" aria-pressed={selected===8} disabled={busy||done} onClick={()=>setPick(i)}><Snowflake/>혼자 귀가</button>:<button key={i} aria-pressed={lobby?l?.id===i:selected===i} disabled={busy||(lobby?l?.peer===i:done)} onClick={()=>lobby?void act('cast',String(i)):setPick(i)}>{portrait(i)}<b>{who(i)}</b><span>{i===l?.id?'나':i===l?.peer?'파트너':desc(i)}</span></button>)}</div>
 const warning=error||offline?<div role="alert" className="lserr">{error||'연결을 복구하고 있어요. 선택 상태를 다시 확인해 주세요.'}</div>:null
 return <div className={'ls '+(!room?'lsland':'lsroom')}>
 <audio ref={audio} src="/love/noel.mp3" loop preload="none" onPlay={()=>setMusic(true)} onPause={()=>setMusic(false)}/>
 {top}
 {!room?<><div className="lsflakes"/><div className="lslanding">
 <div className="lstabs"><button onClick={()=>onSwitch(true)}>방송본부</button><button onClick={()=>onSwitch(false)}>대학본부</button><button aria-pressed="true">LOVE SIGNAL</button></div>
 <div className="lshero"><div className="lslabel">WINTER SPECIAL　 /　 12.20 — 12.25</div>
 <h1>LOVE <em>SIGNAL</em></h1><div className="lssub">크리스마스의 인연</div>
 <p>첫눈이 내린 산장, 여덟 명의 싱글.<br/>나를 선택한 그 사람은 무엇을 바랐을까?</p>
 <div className="lsactions"><button className="lsred" disabled={busy} onClick={begin}><Heart/>둘이 시작하기 <ArrowRight/></button>
 <button onClick={()=>{setCode('');show('join')}}><KeyRound/>코드로 입장</button>
 {saved?.love&&<button disabled={busy} onClick={()=>{start();resume(saved)}}>이어하기 · {saved.code}</button>}
 <button className="lsplain" onClick={()=>show('cast')}>출연자 만나기 <ChevronRight/></button>{warning}</div></div>
 <div className="lsfoot">2인 전용　·　약 60분　·　선택형 로맨스</div></div></>:l&&<>
 <div className="lscontent">{!view&&warning}
 {k<0?<><div className="lsbanner" style={{backgroundImage:'url(/love/d0.webp)'}}><small>WELCOME TO THE CHALET</small><h2>크리스마스 초대장</h2></div>
 <div className="lspaper"><div className="lscode"><div><small>입장 코드</small><strong>{room.code}</strong></div><button onClick={link}><Copy/>{copy||'초대 링크'}</button></div>
 {copy==='직접 복사'&&<input readOnly value={invited} onFocus={e=>e.target.select()}/>}
 <p>초대 링크를 보내고 각자 출연자를 골라 주세요. 나머지 여섯 명은 게임 속 인물이에요. 최종 커플에게 걸린 가상 상금은 1억 원입니다.</p>
 {castButtons(cast.map((_,i)=>i),true)}
 {l.id>=0&&<div className="lsquote">{who(l.id)}　“{cast[l.id][3]}”</div>}
 <small>파트너 · {who(l.peer)} {peerDone?'✓ 준비 완료':''}</small>
 <button className="lsred" disabled={busy||!room.ready||l.id<0||done} onClick={()=>{if(!music)start();void act('ready')}}>{done?'파트너가 준비 중이에요':!room.ready?'두 번째 참가자를 기다리는 중':l.id<0?'내 출연자를 선택해 주세요':who(l.id)+' 선택 확정'}</button>
 <small>방 생성 후 24시간 동안 같은 브라우저에서 이어할 수 있어요.</small></div></>:m?<>
 <div className="lsbanner" style={{backgroundImage:'url(/love/d'+day+'.webp)'}}><small>12.{20+day}　/　{days[day]}　 ·　 {k+1} / {story.length}</small><h2>{m.title}</h2><div style={{width:(k+1)*100/story.length+'%'}}/></div>
 <div className="lspaper">
 <div className="lsme">{portrait(l.id)}<b>{who(l.id)}</b>{m.kind==='talk'&&<><Heart fill="currentColor"/>{portrait(l.target)}<b>{who(l.target)}</b><span>{l.feel[l.target].mood}</span></>}</div>
 {k>0&&<div className="lsrecord"><small>지난 장면　·　{story[k-1].title}</small>{l.log[k-1]}</div>}
 <div className="lsbody">{m.body.replaceAll('@',who(l.target))}</div>
 {l.clue&&<div className="lsquote">내 단서　{l.clue}</div>}
 {m.kind==='reveal'&&profiles}
 {m.ask&&<button className="lsask" onClick={()=>show('chat')}><MessageCircle/>{m.ask}<ChevronRight/></button>}
 {m.kind==='duet'&&<div className="lsquote">둘만의 인터뷰　·　내 답과 파트너의 예상 답을 각각 골라요. 두 사람의 선택은 동시에 공개돼요.</div>}
 {m.kind==='duet'&&<b>내가 고를 답</b>}
 {m.opts.length?<div className="lsoptions">{m.opts.map((opt,i)=><button key={i} disabled={done||busy} aria-pressed={selected===i} onClick={()=>setPick(i)}>{selected===i?<Check/>:<span>{i+1}</span>}{opt}</button>)}</div>:castButtons(l.choices)}
 {m.kind==='duet'&&<><b>{who(l.peer)}의 답은 뭘까?</b><div className="lsoptions">{m.opts.map((o,i)=><button key={i} disabled={done||busy} aria-pressed={(l.mine?.guess??guess)===i} onClick={()=>predict(i)}>{(l.mine?.guess??guess)===i?<Check/>:<span>{i+1}</span>}{o}</button>)}</div></>}
 {m.kind==='letter'&&!done&&<textarea placeholder="익명 편지를 직접 써 보세요. 비워 두면 기본 문구가 전해져요." value={note} onChange={e=>setNote(e.target.value)} maxLength={140}/>}
 <button className="lsred" disabled={done||busy||(m.kind==='duet'&&guess<0)||(selected<0&&m.opts.length!==1)} onClick={()=>{if(!music)start();void act('choose',JSON.stringify({guess,pick:m.opts.length===1?0:selected,note}))}}>{done?<><Check/>제출 완료 · 파트너를 기다려요</>:<>{m.kind==='letter'?<Mail/>:<Heart/>}{m.opts.length===1?'다음으로':m.kind==='final'?'최종 선택 확정':'선택 확정'}</>}</button>
 <small>{peerDone?'파트너가 선택을 마쳤어요.':'두 사람이 모두 제출하면 다음 장면이 열려요.'}</small></div>
 </>:<><div className="lsbanner" style={{backgroundImage:'url(/love/cover.webp)'}}><small>CHRISTMAS　/　FINALE</small><h2>{l.end.split('\n\n')[0]}</h2></div><div className="lspaper"><div className="lsbody">{l.end.split('\n\n').slice(1).join('\n\n')}</div><div className="lsquote">파트너의 결말 · {l.after.join(' / ')}<br/>협동 미션 성공　{l.wins} / 5<br/>파트너의 답 예측 성공　{l.guesses} / 18</div><button className="lsred" onClick={leave}>게임 선택으로</button></div></>}
 </div>
 <div className="lsdock"><button onClick={()=>show('cast')}><Users/>출연자</button><button onClick={()=>show('book')}><NotebookText/>수첩</button><button onClick={()=>show('chat')}><MessageCircle/>둘의 대화{last&&seen!==last&&<i/>}</button></div></>}
 {view&&<div className="lsback" onClick={()=>show('')}><div className="lsdialog" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
 <div className="lshead"><b>{{join:'초대 코드',help:'플레이 안내',sound:'음악 설정',cast:'여덟 명의 출연자',book:'나의 겨울 수첩',chat:'둘만의 대화',leave:'게임에서 나갈까요?'}[view]}</b><button aria-label="닫기" onClick={()=>show('')}><X/></button></div>
 {warning}
 {view==='join'&&<form onSubmit={e=>{e.preventDefault();if(new URLSearchParams(location.search).get('game')==='love')start();enter()}}><p>초대받은 DHC 방 코드 8자리를 확인해 주세요.</p><input placeholder="ABCD2345" autoCapitalize="characters" maxLength={8} value={code} onChange={e=>setCode(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,''))}/><button className="lsred" disabled={busy||code.length!==8}>입장하기</button></form>}
 {view==='help'&&<><p>한 명이 방을 만들고 초대 링크를 보내세요. 각자 다른 기기에서 한 명씩 선택하면 12월 20일의 첫 만남이 시작됩니다.</p><p>5박 6일 동안 편지를 쓰고, 몰래 데이트를 신청해 보세요. 서로를 선택해도, 각자 다른 출연자에게 빠져도 좋아요. 진짜 마음을 가려내려면 둘이 받은 단서를 대화로 맞춰 보세요.</p><p>최종 커플에게는 게임 속 상금 1억 원이 주어집니다. 실제 지급되는 돈은 없어요. 매 장면의 질문을 함께 이야기하면 약 60분 분량입니다.</p><button className="lsred" onClick={()=>show('cast')}>출연자 만나기</button></>}
 {view==='sound'&&<><p>고요한 밤, 거룩한 밤 · F. X. 그루버<br/><small>Christian Hymns (1898) 제305장 기악 편곡</small></p><input aria-label="배경음 볼륨" type="range" min="0" max="1" step=".01" value={vol} onChange={e=>{volume(+e.target.value);if(audio.current)audio.current.volume=+e.target.value}}/><button className="lsred" onClick={()=>{muted.current=music;if(music)audio.current?.pause();else start()}}>{music?'음악 끄기':'음악 켜기'}</button>{failed&&<p>음악을 재생할 수 없어요. 다시 눌러 주세요.</p>}</>}
 {view==='cast'&&profiles}
 {view==='book'&&l&&<><div className="lsquote">방 코드　{room?.code}　·　협동 성공 {l.wins} / 5　·　예측 성공 {l.guesses} / 18<br/>둘 다 제출해야 다음 장면이 열려요. 선택은 되돌릴 수 없어요.</div>{l.clue&&<p>{l.clue}</p>}<Diary log={l.log}/></>}
 {view==='chat'&&<>{m?.ask&&<div className="lsquote">{m.ask}</div>}{l?.clue&&<small>내 단서　{l.clue}</small>}<div className="lschat" ref={chatBox}>{chat.map((t,i)=><div key={i}>{t}</div>)}</div><form className="lsform" onSubmit={e=>{e.preventDefault();if(!busy&&msg.trim()){void act('chat',msg);setMsg('')}}}><input maxLength={180} value={msg} onChange={e=>setMsg(e.target.value)} placeholder="파트너에게 이야기하기"/><button aria-label="보내기" disabled={busy||!msg.trim()}><Send/></button></form></>}
 {view==='leave'&&<><p>방 생성 후 24시간 동안 이 브라우저에서 이어할 수 있어요. 파트너의 화면은 그대로 유지돼요.</p><button className="lsred" onClick={leave}><ArrowLeft/>게임 선택으로</button></>}
 </div></div>}
 </div>
}
