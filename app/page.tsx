'use client'
import Signal from './Signal'
import {useEffect,useRef,useState} from 'react'
import {Volume2,VolumeX,Users,User,BookOpen,Notebook,Radio,Check,Copy,X,Lightbulb,Send,LogOut,KeyRound,Delete,RefreshCcw} from 'lucide-react'
import {brief,pov,cuts,finish,credits,extra} from '@/lib/pds'
import {wake,level,play,scene,investigate,preview,stopSound,mistake,cancelPreview} from '@/lib/sfx'
type Role='J'|'Y'
export type Session={love?:boolean,edition?:number,hospital?:boolean,token:string,code:string,role:Role,solo:boolean}
type Doc={doc:string,rows:string[]}
export type Room={renew?:import("@/lib/signal6").SignalView,love?:import("@/lib/romance").LoveView,hospital:boolean,found:Role[],code:string,me:Role,stage:number,rev:number,solo:boolean,ready:boolean,online:boolean,swap:string,done:string[],shared:string[],notes:string[],chat:string[],bad:number,title:string,text:string,sound:string,msg:string,ending:number,task:Doc&{q:string,options:string[],len:number,hint:string,why:string},clue:Doc}
const nameOf=(r:string)=>r==='J'?'제이':'와이'
const peer=(r:Role):Role=>r==='J'?'Y':'J'
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const endings=[
['기억의 증인','두 대의 단말기에서 원본이 전송됐다. 다음 날 경찰은 사라진 두 학생과 감사관 두 명을 마을 정류장에서 발견했다. 이번에는 넷 다 어젯밤을 기억했다.\n서림대 철거 날, 인부들은 3층 천장에서 우리 이름이 적힌 의자 서른네 개를 꺼냈다.'],
['불완전한 증거','제이가 보낸 파일은 절반뿐이었다. 와이가 열어 둔 문으로 네 사람이 빠져나왔다. 본부는 증거 불충분으로 조사를 종결했다. 그날 밤 와이의 집 창문에 네 번째 층이 비쳤다.'],
['제이의 마지막 보고','제이의 첨부 파일을 열자 빈 강의실이 보였다. 와이가 지운 테이프에 제이의 기억도 들어 있었다. 다음 날 와이는 처음 보는 동료와 서림리로 출발했다.'],
['남겨진 필체','와이는 보고서를 보냈고 제이는 문을 붙들었다. 학생들은 구조됐다. 회신에는 한 줄이 적혀 있었다. “감사관 와이는 2009년에 이미 사망했습니다.”'],
['생환','두 사람이 동시에 비상문을 밀었다. 네 사람은 무사히 산길을 내려왔다. 버스 기사가 표를 다섯 장 내밀었다. 마지막 좌석에 창문을 두드리던 노인이 앉아 있었다.'],
['와이의 빈자리','제이가 두 학생을 데리고 비상구를 나섰다. 와이가 안에서 원본을 지우자 문이 벽으로 바뀌었다. 제이의 휴대폰에는 매년 같은 날 빈 음성 메시지가 도착한다.'],
['남은 한 사람','와이의 보고서가 도착했다. 제이가 지운 원본의 마지막 장은 와이의 인사 기록이었다. 본부는 발신인을 찾을 수 없었다.'],
['문지기','와이는 두 학생을 내보낸 뒤 돌아섰다. 제이가 앉았던 자리엔 낡은 캠코더가 놓여 있었다. 녹화는 계속되고 있었다. 화면 아래 날짜는 내일이었다.'],
['열여덟 번째 밤','두 사람이 지운 것은 실험 기록이 아니라 자신의 기억이었다. 내비게이션이 목적지 도착을 알렸다. 노인이 창문을 세 번 두드렸다. “이번에도 두 명을 보냈구먼.”']]
const first='2026년 10월 31일. 귀신이 목격된 서림리에서 주민 다섯이 잇따라 숨졌다. 폐가를 촬영하러 간 DHC 대학생 네 명은 근처 폐대학교에서 의식을 잃었다.\n운동장에서 발견된 한서연과 박도현은 그날의 기억을 잃었다. 강태윤과 이수아는 아직 돌아오지 않았다. 마지막 영상에는 도망치는 학생 네 명과 유리창에 비친 다섯 번째 얼굴이 남았다.'
const second='11월 5일 18:48. 실종된 태윤의 학생증과 폐교에 송금된 연구비 결의서가 본부에 도착했다. 서림리로 파견된 감사관은 제이와 와이.\n차창을 세 번 두드린 노인이 뒷좌석을 가리켰다. “이번에도 두 명을 보냈구먼. 그런데 뒤에 있는 저 사람은 누구요?”\n빈 뒷좌석을 확인하고 고개를 돌리자 노인은 사라졌다. 블랙박스에는 노인 대신 뒷좌석에 앉은 수아가 찍혀 있었다.'
function Evidence({d,r}:{d:Doc,r:Role}){return <div className={'doc '+r}><strong>{d.doc}</strong><table><tbody>{d.rows.map((line,i)=><tr key={i}>{line.split('|').map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}
function read(key:string,tab=false):Session|null{try{return JSON.parse((tab?sessionStorage:localStorage).getItem(key)||'null')}catch{return null}}
const uuid=()=>crypto.randomUUID()
const ids=[['J','현우','09-041','강태윤'],['J','유진','09-016','박도현'],['Y','정민','09-073','이수아'],['Y','지은','09-029','한서연']]
function Cards({found}:{found:Role[]}){return <div className="ids">{ids.filter(a=>found.includes(a[0] as Role)).map(a=><details key={a[2]}><summary>서림대학교 · 학생증<br/><span>{a[1]}</span>　{a[2]}<br/><small>뒷면 보기</small></summary><p>사진 속 인물은 {a[3]}이다.<br/>2009. 10. 31. 제4강의실<br/>“미이수자는 재참석할 것.”</p></details>)}</div>}
export default function Home(){
const [loving,setLoving]=useState(true)
const [hospital,choose]=useState(true)

const [room,setRoom]=useState<Room|null>(null),[view,V]=useState(''),[code,C]=useState(''),[role,R]=useState<Role>('J'),[busy,B]=useState(false),[error,E]=useState(''),[toast,T]=useState(''),[input,I]=useState(''),[msg,M]=useState(''),[saved,S]=useState<Session|null>(null),[offline,O]=useState(false),[audio,A]=useState(true),[gain,G]=useState(.55),[activated,U]=useState(false),[page,P]=useState(0),[seen,H]=useState(0)
const session=useRef<Session|null>(null),latest=useRef<Room|null>(null),lock=useRef(false),polling=useRef(false),timer=useRef<ReturnType<typeof setTimeout>|null>(null)
const me=room?.me||role,other=peer(me),stage=room?.stage??-3,solo=!!room?.solo,done=room?.done.includes(me),task=room?.task,chat=room?.chat||[],playing=stage>=-1
const pd=room?room.hospital:hospital
function storySwitch(next:boolean){setLoving(false);V("");C("");choose(next);S(next?read('pd.last'):read('audit.last')||read('last'));R('J');E('')}
const link=typeof window!=='undefined'&&room?location.origin+'/?room='+room.code:''
function notifyUser(t:string){T(t);if(timer.current)clearTimeout(timer.current);timer.current=setTimeout(()=>T(''),3000)}
function activate(){if(!loving&&audio){wake();level(gain);U(true)}}
function save(s:Session){S(s);try{sessionStorage.setItem('active',JSON.stringify(s));localStorage.setItem(s.love?(s.edition===6?'love6.last':'love.last'):s.hospital?'pd.last':'audit.last',JSON.stringify(s));localStorage.setItem(s.code,JSON.stringify(s));history.replaceState(null,'','/?room='+s.code+(s.love?'&game=love':''))}catch{}}
function accept(r:Room,s:Session){
 if(session.current!==s||r.rev<(latest.current?.rev??-1))return
 const prev=latest.current
 if(!prev||prev.stage!==r.stage||prev.me!==r.me){I('');V('');P(0);window.scrollTo(0,0);T('');E('')}
 if(prev&&prev.bad<r.bad)mistake(r.hospital)
 if(s.role!==r.me){s.role=r.me;save(s)}
 latest.current=r;setRoom(r);O(false)
}
async function send(op:string,s:Session,extra:object={}){
 const body=JSON.stringify({...s,op,stage:latest.current?.stage,id:uuid(),...extra})
 for(let i=0;;i++){
 const ctrl=new AbortController(),t=setTimeout(()=>ctrl.abort(),8000)
 try{const res=await fetch('/api/room',{method:'POST',body,headers:{'Content-Type':'application/json'},signal:ctrl.signal,cache:'no-store'})
 const j=await res.json() as Room&{error?:string};if(res.status>=500)throw Error();return j}
 catch{if(i||op==='poll')throw Error('연결이 느려. 잠시 후 다시 시도해 줘.')}finally{clearTimeout(t)}
 }}
async function join(op:string,s:Session){
 if(lock.current)return;activate();lock.current=true;B(true);E('')
 try{const r=await send(op,s);if(r.error){E(r.error);return}
 s.love=!!r.love||!!r.renew;if(r.renew)s.edition=6;setLoving(s.love);s.hospital=r.hospital;choose(r.hospital);session.current=s;save(s);accept(r,s);H(0)
 }catch{E('연결 실패. 네트워크를 확인하고 다시 눌러 줘.')}finally{B(false);lock.current=false}
}
function create(one:boolean){const c=Array.from(crypto.getRandomValues(new Uint8Array(8)),x=>alphabet[x%32]).join('');void join('create',{code:c,role:loving?'J':role,love:loving,edition:loving?6:undefined,hospital:!loving&&hospital,solo:one,token:uuid()})}
async function act(op:string,val='',switchTo?:Role){
 const s=session.current;if(!s||lock.current)return;activate();lock.current=true;B(true);E('')
 try{const r=await send(op,s,{val,role:switchTo||s.role});if(session.current!==s)return;if(r.error){E(r.error);return}
 accept(r,s);if(op==='answer'){I('');if(r.msg)notifyUser(r.msg)}
 if(op==='search')play('door',-.5);if(op==='chat')M('');if(op==='share')notifyUser('상대에게 단서를 보냈어.')
 }catch{if(session.current===s)E('응답이 늦어. 진행 상태를 확인한 뒤 다시 눌러 줘.')}finally{lock.current=false;B(false)}
}
function home(){session.current=null;latest.current=null;setRoom(null);V('');E('');O(false);C('');T('');I('');M('');P(0);stopSound();try{sessionStorage.removeItem('active');history.replaceState(null,'','/')}catch{}window.scrollTo(0,0)}
useEffect(()=>{
 const q=new URLSearchParams(location.search).get('room')?.toUpperCase(),a=read('active',true);S(read('love6.last'))
 if(q){if(!new URLSearchParams(location.search).has('game')&&!a?.love&&!readable(q)?.love)storySwitch(true);C(q);if(a?.code===q){void join('poll',a)}else V('join')}
 async function poll(){
 const s=session.current;if(!s||s.solo||document.hidden||lock.current||polling.current||(!latest.current?.love&&!latest.current?.renew&&latest.current?.stage===9))return;polling.current=true
 try{const r=await send('poll',s);if(session.current===s){if(r.error){O(true);E(r.error)}else accept(r,s)}}catch{if(session.current===s)O(true)}finally{polling.current=false}}
 const interval=setInterval(poll,2000)
 function visible(){if(document.hidden){level(0)}else{void poll();level(Number(document.body.dataset.volume??.55))}}
 document.addEventListener('visibilitychange',visible)
 return()=>{clearInterval(interval);document.removeEventListener('visibilitychange',visible);stopSound()}
},[])
useEffect(()=>{document.body.dataset.volume=String(audio?gain:0);level(audio?gain:0)},[audio,gain])
useEffect(()=>{
 if(!audio){stopSound();return}
 if(!activated||!room||room.love||room.renew)return
 scene(pd,stage,page,me,room.ending,room.sound)
},[stage,page,me,activated,audio,pd,room?.ending,room?.sound])
useEffect(()=>{if(view!=='sound')cancelPreview()},[view])
useEffect(()=>{if(view==='chat')H(chat.length)},[view,chat.length])
useEffect(()=>{if(!view)return;const esc=(e:KeyboardEvent)=>{if(e.key==='Escape')V('')};window.addEventListener('keydown',esc);return()=>window.removeEventListener('keydown',esc)},[view])
useEffect(()=>{
 if(loving)return
 const box=document.getElementById('weather'),moduleUrl='/weather.js'
 let dispose:(()=>void)|undefined,disposed=false
 if(box)void import(/* @vite-ignore */moduleUrl).then(m=>{if(!disposed)dispose=m.rain(box)}).catch(()=>box.classList.add('fallback'))
 return()=>{disposed=true;dispose?.()}
},[loving])
if(room?.renew||(!room&&loving))return <Signal room={room} busy={busy} error={error} offline={offline} code={code} setCode={C} view={view} show={v=>{V(v);E('')}} create={()=>create(false)} onSwitch={storySwitch} saved={saved} resume={s=>join('poll',s)} enter={()=>{const old=readable(code);void join(old?'poll':'join',old||{code,token:uuid(),role:'Y',solo:false})}} act={act} home={home}/>

const angle=me==='J'?0:1
const art=pd?(stage<0?'car'+angle:['car2','car3','hosp0','hosp1','hosp2','hosp3','hosp3','car'+angle,'hosp3','car'+angle][stage]):stage<=-1?'cover':stage===0?me:stage>=7?'c5':'c'+(stage-1)
const sceneLabels=['14:36 · 유목상회','14:42 · 마을 정류장','3월 18일 · 폐쇄 전 자료 사진','사건 당일 · 로비 녹화 영상','사건 당일 · 보안실 영상','현장 · 손전등 시야','현장 · 캠코더 화면','14:30 · 블랙박스 재생','최종 결정','촬영 종료']
const title=stage===-1?(pd?(page?(me==='J'?'운전석의 제이':'조수석의 와이'):'연말 특집 취재일지'):'마을 입구'):stage===8?'마지막 지시':stage===9?(pd?credits:endings)[room!.ending][0]:room?.title
const prose=pd&&stage===-1?(page?pov[me]:brief):pd&&stage===8?finish:pd&&stage===9?credits[room!.ending][1]:stage===-1?(page?second:first):stage===8?'벽에 새 글씨가 떠올랐다. “두 단말기가 같은 명령을 보내야 전체 기록이 전송된다. 전원을 끄면 기억까지 지워진다.”\n비상문이 천천히 닫힌다. 상대와 상의한 뒤 각자의 결정을 확정하라. 한 번 선택하면 바꿀 수 없다.':stage===9?endings[room!.ending][1]:room?.text
const roleList=<div className="roles">{(['J','Y']as Role[]).map(r=><button key={r} className={role===r?'selected':''} onClick={()=>R(r)}> {pd&&<img className="portrait" alt={r==='J'?'남성 PD 제이':'여성 PD 와이'} src={r==='J'?'/pd0.webp':'/pd1.webp'}/>}<b>{r} · {nameOf(r)}</b><small>{pd?(r==='J'?'남성 PD · 운전석':'여성 PD · 조수석'):r==='J'?'디지털 기록 분석':'문서 · 증언 분석'}</small></button>)}</div>
const invite=room?null:readable(code)
return <main className={(playing?'play':'front')+(pd?' hospital':'')}>

<div id="weather" hidden={playing}/>
<header><div className="brand">DHC <i/> <span>{room?nameOf(me)+' / '+me:pd?'방송본부 미디어국':'대학본부 감사팀'}</span></div>
{room&&!solo&&<small className="online"><i className={room.online&&!offline?'on':''}/>{offline?'재연결 중':room.online?nameOf(other)+' 접속 중':'상대 대기'}</small>}
<button aria-label="사운드 설정" onClick={()=>{activate();V('sound')}}>{audio&&gain?<Volume2/>:<VolumeX/>}</button>
<button aria-label={room?'나가기':'게임 안내'} onClick={()=>V(room?'leave':'help')}>{room?<LogOut/>:<BookOpen/>}</button></header>
{!room?<section className="landing">
<div className="stories"><button aria-pressed={pd} onClick={()=>storySwitch(true)}>방송본부</button><button aria-pressed={!pd} onClick={()=>storySwitch(false)}>대학본부</button><button onClick={()=>{stopSound();U(false);setLoving(true);S(read('love6.last'));E('');V('');C('')}}>LOVE SIGNAL</button></div>
<div className="stories mystery-links"><button onClick={()=>{stopSound();location.href="/mystery?game=muyeon"}}>DHC · 무연리</button><button onClick={()=>{stopSound();location.href="/mystery?game=binyeo"}}>월하의 붉은 비녀</button><button onClick={()=>{stopSound();location.href="/apartment"}}>2시 17분</button><button onClick={()=>{stopSound();location.href="/myeongseong"}}>명성고등학교 · 13번째 출석</button><button onClick={()=>{stopSound();location.href="/handover"}}>무연종합병원 · 인수인계</button><button onClick={()=>{stopSound();location.href="/echo"}}>잔향 · 빈 무대의 앙코르</button><button onClick={()=>{stopSound();location.href="/snowfall"}}>폭설 · 명단에 없는 손님</button></div>{pd?<><div className="eyebrow"><i/> 방송본부 · 연말 특집</div><h1>해은<em>종합병원</em></h1><p>정상 진료 중 사라진 열두 사람.<br/>폐쇄된 병원에선 비가 올 때마다 귀신이 보인다.</p></>:<>
<h1>사라진<br/><em>네 번째</em> 밤</h1>
<p>네 명이 들어가고, 둘이 돌아왔다.<br/>마지막 영상에 찍힌 사람은 다섯이었다.</p></>}
<div className="actions">
<button className="red" onClick={()=>V('create')}><Users/>2인 협동 · 방 만들기</button>
<div className="pair"><button onClick={()=>{C('');V('join')}}><KeyRound/>코드로 입장</button><button onClick={()=>V('solo')}><User/>1인 플레이</button></div>
{saved&&<button className="plain" disabled={busy} onClick={()=>join('poll',saved)}>이어하기 · {(saved.hospital?'해은종합병원':'서림리')+' · '+(saved.solo?'1인':saved.code)}</button>}
</div></section>:stage===-2?<section className="lobby sheet">
<div className="eyebrow"><i/> 합동 조사 대기실</div><h2>{pd?'방송본부 - 해은종합병원':'서림리 실종 사건'}</h2>
<small>방 코드</small><div className="code">{room.code}</div>
<button className="red" onClick={async()=>{try{await navigator.clipboard.writeText(link);notifyUser('초대 링크를 복사했어.')}catch{V('copy')}}}><Copy/>초대 링크 복사</button>
<div className="players"><div>나 · {nameOf(me)} <small>{done?'준비 완료':'준비 중'}</small></div><div>{nameOf(other)} <small>{!room.ready?'입장 대기':room.done.includes(other)?'준비 완료':'준비 중'}</small></div></div>
{room.swap===other?<div className="pair"><button onClick={()=>act('swap')}>교환 수락</button><button onClick={()=>act('cancel')}>유지</button></div>:<button className="plain" disabled={!room.ready||busy} onClick={()=>act('swap')}><RefreshCcw/>{room.swap?'교환 요청 취소':'역할 교환 요청'}</button>}
<button className="red" disabled={!room.ready||!room.online||!!room.swap||done||busy} onClick={()=>act('ready')}>{!room.ready?'상대방 입장 대기 중':done?'상대방 준비 대기 중':'조사 준비 완료'}</button>
</section>:<section className="game">
<div className="photo" style={{backgroundImage:'url(/'+art+'.webp)'}}><span>{pd?(stage<0?'14:30 · '+(me==='J'?'운전석':'조수석'):sceneLabels[stage]):stage===-1?'서림리 · 18:48':stage<8?'현장 조사  /  0'+(stage+1):'서림대학교 · 04:04'}</span></div>
<article key={stage+'-'+page+'-'+me}>
{stage>0&&stage<=8&&<div className="last">{room.notes.at(-1)}</div>}
<h2><i/>{stage===-1?'서막':stage===9?'END '+String(room.ending+1).padStart(2,'0'):stage===8?'최종':String(stage+1).padStart(2,'0')}　{title}</h2>
{prose?.split('\n').map((p,i)=><p key={i}>{p}</p>)}
{!activated&&audio&&<button onClick={activate}><Volume2/>효과음 켜기</button>}
{stage===-1&&(page===0?<button className="red" onClick={()=>{activate();P(1);window.scrollTo(0,0)}}>{pd?(me==='J'?'블랙박스를 되감는다':'정류장을 촬영한다'):'사건 현장으로'}</button>:<button className="red" disabled={busy||done} onClick={()=>act('ready')}>{done?'동료가 읽고 있어…':pd?(me==='J'?'시동을 끄고 슈퍼로 간다':'카메라를 챙겨 슈퍼로 간다'):'마을회관으로 들어간다'}</button>)}
 {pd&&stage===-1&&solo&&<button className="plain" disabled={busy} onClick={()=>act('switch','',other)}>다른 PD 시점 보기</button>}
{!pd&&stage===1&&<>
{!room.found.includes(me)&&<button className="share" disabled={busy} onClick={()=>act('search')}>{me==='J'?'거울 뒤의 봉투를 꺼낸다':'수첩 표지 안쪽을 살핀다'}</button>}
{room.found.length>0&&<><aside>학생증 {room.found.length*2} / 4장 발견 · 수첩에 보관됨<br/>2009년 학생증에 지금 학생들의 얼굴이 찍혀 있다. 이름만 다르다.</aside><Cards found={room.found}/></>}
</>}
{pd&&task&&<details className="interview" onToggle={e=>{if(e.currentTarget.open&&audio){activate();investigate(stage,me)}}}><summary>{extra[stage][me==='J'?0:2]}</summary><p>{extra[stage][me==='J'?1:3]}</p></details>}
{task&&<>
<Evidence d={task} r={me}/>
{!solo&&<button className="share" disabled={busy||room.shared.includes(me)} onClick={()=>act('share')}><Radio/>{room.shared.includes(me)?'내 단서 공유 완료':'내 단서 공유'}</button>}
{room.clue?<details className="peer" open={!solo}><summary>{nameOf(other)}의 단서 · {room.clue.doc}</summary><Evidence d={room.clue} r={other}/></details>:<small>상대가 단서를 공유하면 여기에 표시돼.</small>}
<div className="question"><b>{nameOf(me)}의 추리</b><button className="plain" disabled={busy||!!task.why} onClick={()=>act('hint')}><Lightbulb/>{task.hint?'추가 힌트':'힌트'}</button></div>
<p>{task.q}</p>
{task.hint&&<aside>{task.hint} {task.why}</aside>}
{!done&&<>{task.options.length?<div className="options">{task.options.map((o,i)=>{const n=String(i+1),at=input.indexOf(n);return <button key={o} className={at>=0?'selected':''} onClick={()=>I(at>=0?input.replace(n,''):task.len===1?n:input.length<task.len?input+n:input)}>{at>=0&&task.len>1?<b>{at+1}.</b>:null}{o}</button>})}</div>:<div className="digits"><input aria-label="암호" type="text" inputMode="numeric" autoComplete="off" value={input} placeholder={'— '.repeat(task.len)} maxLength={task.len} onChange={e=>I(e.target.value.replace(/\D/g,''))}/><button aria-label="한 자리 지우기" onClick={()=>I(input.slice(0,-1))}><Delete/></button></div>}
<button className="red" disabled={busy||input.length!==task.len||(!pd&&stage===1&&!room.found.includes(me))} onClick={()=>act('answer',input)}>{!pd&&stage===1&&!room.found.includes(me)?'먼저 빈집을 조사해 줘':'정답 제출'} {input.length} / {task.len}</button></>}
</>}
{stage===8&&!done&&(pd?cuts:['원본을 외부로 전송한다','비상문을 붙든다','기록을 지운다']).map((v,i)=><button key={v} className="vote" disabled={busy} onClick={()=>act('vote',String(i))}>{v}</button>)}
{stage>=0&&stage<9&&<><div className="status">{[me,other].map(r=><span key={r}>{room.done.includes(r)&&<Check/>}{nameOf(r)} {room.done.includes(r)?'완료':'조사 중'}</span>)}</div>
{done&&!solo&&<aside>제출 완료. 동료가 답을 내면 함께 이동해.</aside>}
{solo&&<button disabled={busy} className={done?'red':''} onClick={()=>act('switch','',other)}><RefreshCcw/>{nameOf(other)} 시점으로 전환</button>}</>}
{stage===9&&<><aside>조사 완료 · 단서 8개 · 오답 {room.bad}회</aside><button className="red" onClick={home}>처음으로</button></>}
</article>
<nav><button onClick={()=>V('notes')}><Notebook/>수첩 {room.notes.length}</button>{!solo&&<button onClick={()=>V('chat')}><Radio/>무전 {chat.length>seen?'●':''}</button>}<button onClick={()=>V('help')}><BookOpen/>안내</button></nav></section>}
{view&&<div className="veil" onClick={()=>{if(!busy){V('');E('')}}}><div className="sheet" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
<button className="close" disabled={busy} aria-label="닫기" onClick={()=>{V('');E('')}}><X/></button>
{(view==='create'||view==='solo')&&<><h2>{view==='solo'?'1인 플레이':'2인 협동 조사'}</h2><p>{view==='solo'?'첫 역할을 선택해 줘. 두 시점을 바꿔가며 양쪽 문제를 모두 풀어야 해.':'맡고 싶은 역할을 선택해 줘. 동료는 반대 역할로 합류하고 대기실에서 교환할 수 있어.'}</p>{roleList}<button disabled={busy} className="red" onClick={()=>create(view==='solo')}>{busy?'연결 중…':view==='solo'?'조사 시작':'방 만들기'}</button></>}
{view==='join'&&<><h2>초대받은 방 입장</h2><p>상대방이 알려준 8자리 코드를 확인해 줘.</p><input aria-label="방 코드" placeholder="방 코드" maxLength={8} className="join" value={code} onChange={e=>C(e.target.value.toUpperCase().replace(/[^A-Z2-9]/g,''))}/>
{invite&&<button onClick={()=>join('poll',invite)} disabled={busy}>저장된 역할로 이어하기</button>}<button disabled={busy||code.length!==8} className="red" onClick={()=>join('join',{code,token:uuid(),role:'Y',solo:false})}>{invite?'다른 자리로 입장':'입장하기'}</button></>}
{view==='copy'&&<><h2>초대 링크</h2><p>주소를 길게 눌러 복사해 줘.</p><input value={link} readOnly onFocus={e=>e.target.select()}/></>}
{view==='leave'&&<><h2>조사를 나갈까?</h2><p>같은 브라우저에서 방을 만든 시점부터 24시간 동안 이어갈 수 있어.</p><button onClick={home}>나가기</button></>}
{view==='notes'&&<><h2>조사 수첩</h2>{!!room?.found.length&&<Cards found={room.found}/>}{room?.notes.length?room.notes.map((n,i)=><p className="entry" key={i}>0{i+1}　{n}</p>):<p>두 사람이 문제를 풀면 발견한 증거가 여기에 기록돼.</p>}<small>누적 오답 {room?.bad}회</small></>}
{view==='chat'&&<><h2>무전 기록</h2><div className="messages">{chat.length?chat.slice().reverse().map((m,i)=><div key={i}>{m}</div>):'동료에게 메시지를 보내 봐.'}</div><form onSubmit={e=>{e.preventDefault();if(msg.trim())act('chat',msg)}}><input aria-label="메시지" placeholder="동료에게 보낼 내용" maxLength={120} value={msg} onChange={e=>M(e.target.value)}/><button disabled={!msg.trim()||busy} aria-label="보내기"><Send/></button></form></>}
{view==='help'&&<><h2>조사 방법</h2><p>두 명이 각자 휴대폰으로 접속해. 한 명이 방을 만들고 초대 링크나 코드를 보내면 돼. 방은 생성 후 24시간 동안 유지돼.</p><p>매 장소에서 ‘내 단서 공유’를 누르고 두 자료를 대조해 봐. 각자 답을 제출해야 다음 장소가 열려. 1인이라면 시점을 바꿔 두 문제를 모두 풀어 줘.</p><p>순서를 고를 때는 원하는 차례로 눌러. 다시 누르면 취소돼. 막히면 힌트를 두 번까지 확인할 수 있어.</p><p>마지막 선택은 되돌릴 수 없어. 두 사람의 결정에 따라 아홉 가지 결말이 기다려.</p><small>등장하는 지명·기관·인물·사건은 허구입니다.</small></>}
{view==='sound'&&<><h2>효과음</h2><p>{pd?'해은종합병원 · 장면별 효과음':'대학본부 · 빗소리와 발소리'}<br/>이어폰 음량은 낮게 시작해 줘.</p><input type="range" aria-label="효과음 크기" min="0" max="1" step=".05" value={gain} onChange={e=>{G(+e.target.value);A(true);wake();U(true)}}/><button onClick={()=>{wake();U(true);A(!audio);if(!gain)G(.55)}}>{audio&&gain?'음소거':'소리 켜기'}</button><div className="previews">{(pd?[['car','차량 와이퍼'],['ward','병동 운반차'],['glass','유리 너머']]:[['campus','노크 소리 테스트']]).map(([k,t])=><button key={k} onClick={()=>{wake();U(true);A(true);if(!gain)G(.55);preview(k)}}>{t}</button>)}</div><a href="/credits.html" target="_blank" rel="noreferrer">음향 및 글꼴 출처</a></>}
</div></div>}
{(error||toast)&&<button className="notice" role="status" onClick={()=>{E('');T('')}}>{error||toast}</button>}
</main>
}
function readable(code:string){return typeof window!=='undefined'&&code.length===8?read(code):null}
