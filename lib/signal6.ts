import {CAST,PHASES,STORY7,name,opposite,type Phase} from './signal6-content'
type Seat='J'|'Y'
type Choice={target:number,option:string,susM?:number,susF?:number}
type Feeling={heart:number,trust:number,doubt:number}
type Entry={phase:number,text:string}
type Moment={phase:number,from:number,to:number,kind:'approach'|'date'|'invite'|'decline'|'letter'|'gift'|'promise'|'broken'|'boundary',label:string}
type Pair={a:number,b:number,prizeA:number,prizeB:number}
type Final={players:number[],choices:number[],pairs:Pair[],hunters:number[],renounced:number[],ending:string,accusations:number[]}
type Invite={from:number,to:number,place:string}
export type Signal={version?:7,seed:number,seat:Record<Seat,number>,hunters:number[],renounced:number[],badges:string[],relation:Feeling[][],submitted:Partial<Record<Seat,Choice>>,diary:Entry[][],public:Entry[],gifts:{from:number,to:number,item:string,phase:number}[],last:Choice[],final?:Omit<Final,'ending'|'accusations'>,findings:number[][],dates:{a:number,b:number,phase:number}[],promises:{from:number,to:number}[],moments?:Moment[],invites?:Invite[]}
type Context={stage:number,done:Seat[],renew:Signal}
const ids=Array.from({length:8},(_,i)=>i)
const schedule=(s:Signal)=>s.version===7?STORY7:PHASES
const clamp=(n:number,min=0,max=100)=>Math.max(min,Math.min(max,n))
function rand(seed:number,n:number){let x=(seed^Math.imul(n+1,0x9e3779b9))>>>0;x=Math.imul(x^(x>>>16),0x21f0aaad);x=Math.imul(x^(x>>>15),0x735a2d97);return ((x^(x>>>15))>>>0)/4294967296}
export function newSignal(seed=Math.floor(Math.random()*0xffffffff),version:6|7=7):Signal{
 const badges=ids.map(i=>({i,v:rand(seed,90+i)})).sort((a,b)=>a.v-b.v).map(x=>'W-'+String(41+x.i*7).padStart(2,'0'))
 return {version:version===7?7:undefined,seed,seat:{J:-1,Y:-1},hunters:[],renounced:[],badges,relation:ids.map(a=>ids.map(b=>({heart:opposite(a,b)?18+Math.floor(rand(seed,100+a*8+b)*18):0,trust:opposite(a,b)?31+Math.floor(rand(seed,200+a*8+b)*10):0,doubt:0}))),submitted:{},diary:ids.map(()=>[]),public:[],gifts:[],last:[],findings:ids.map(()=>[]),dates:[],promises:[],moments:[],invites:[]}
}
function withName(i:number){const n=name(i),last=n.charCodeAt(n.length-1);return n+((last-0xac00)%28===0?'와':'과')}
function subjectName(i:number){const n=name(i),last=n.charCodeAt(n.length-1);return n+((last-0xac00)%28===0?'가':'이')}
function privateLog(s:Signal,a:number,k:number,text:string){s.diary[a].push({phase:k,text})}
function publicLog(s:Signal,k:number,text:string){s.public.push({phase:k,text})}
function moment(s:Signal,k:number,from:number,to:number,kind:Moment['kind'],label:string){(s.moments??=[]).push({phase:k,from,to,kind,label})}
function start(s:Signal){s.hunters=[0,4].map((base,i)=>{const available=ids.filter(a=>a>=base&&a<base+4&&!Object.values(s.seat).includes(a));return available[Math.floor(rand(s.seed,420+i)*available.length)]})}
const activeHunter=(s:Signal,i:number)=>s.hunters.includes(i)&&!s.renounced.includes(i)
function modify(s:Signal,a:number,b:number,h:number,t:number,d=0){if(!opposite(a,b))return;const f=s.relation[a][b];f.heart=clamp(f.heart+h);f.trust=clamp(f.trust+t);f.doubt=clamp(f.doubt+d)}
function contact(s:Signal,a:number,b:number){return (s.moments||[]).filter(e=>e.from===b&&e.to===a&&['approach','date','invite','gift'].includes(e.kind)).length}
function score(s:Signal,a:number,b:number,k:number){
 const f=s.relation[a][b],seen=contact(s,a,b),p=schedule(s)[k]
 // Hunters seek visible interest, not another participant's private score or selection.
 return f.heart*.9+f.trust*.65-f.doubt*1.1+(activeHunter(s,a)?seen*8:seen*2.4)+rand(s.seed,800+k*100+a*9+b)*(p.kind==='final'?2:12)
}
function replyTargets(s:Signal,a:number){return ids.filter(b=>opposite(a,b)&&(s.invites||[]).some(x=>x.from===a&&x.to===b||x.from===b&&x.to===a))}
function npcChoice(s:Signal,a:number,k:number):Choice{
 const p=schedule(s)[k],available=p.kind==='reply'?replyTargets(s,a):ids.filter(b=>opposite(a,b))
 const options=available.sort((b,c)=>score(s,a,c,k)-score(s,a,b,k)),target=options[0]??-1
 if(p.kind==='inspect'){
  const unknown=p.opts.filter(x=>!s.findings[a].includes(x.id==='contract'?0:x.id==='arrival'?1:2))
  const pool=unknown.length&&rand(s.seed,2150+k*8+a)<.68?unknown:p.opts;return {target:-1,option:pool[Math.floor(rand(s.seed,2100+k*8+a)*pool.length)].id}
 }
 if(p.kind==='reply'){const f=target<0?null:s.relation[a][target];return {target:!f||f.doubt>52||(!activeHunter(s,a)&&f.heart+f.trust<55)?-1:target,option:target<0||!f||f.doubt>52||(!activeHunter(s,a)&&f.heart+f.trust<55)?'skip':'accept'}}
 if(p.kind==='final'){
  const f=s.relation[a][target],seen=contact(s,a,target)
  const pick=activeHunter(s,a)?(seen>=1?target:-1):f.heart+f.trust-f.doubt>=78&&seen>=1?target:-1
  const sus=(base:number)=>{const candidates=ids.filter(x=>x>=base&&x<base+4&&x!==a);if(s.findings[a].includes(1)&&s.findings[a].includes(0)){const known=s.hunters.find(x=>candidates.includes(x));if(known!==undefined)return known}const suspect=candidates.sort((x,y)=>s.relation[a][y].doubt-s.relation[a][x].doubt)[0];return s.relation[a][suspect].doubt>20?suspect:-1}
  return {target:pick,option:'seal',susM:sus(0),susF:sus(4)}
 }
 const preferred=p.opts.filter(x=>x.style===CAST[a].like)
 const opt=activeHunter(s,a)?p.opts.find(x=>x.style===CAST[target].like)||p.opts[0]:rand(s.seed,3000+k*8+a)<.75&&preferred.length?preferred[0]:p.opts[Math.floor(rand(s.seed,3100+k*8+a)*p.opts.length)]
 const skip=p.optional&&p.kind!=='date'&&rand(s.seed,3200+k*8+a)<.08
 return {target:skip?-1:target,option:skip?'skip':opt.id}
}
function inspect(s:Signal,a:number,k:number,option:string){
 const category=option==='contract'?0:option==='arrival'?1:2,hadProof=s.findings[a].includes(0)&&s.findings[a].includes(1)
 if(!s.findings[a].includes(category))s.findings[a].push(category)
 if(category===0)privateLog(s,a,k,'기록 A · 12월 19일 특별 계약 사본: '+s.hunters.map(b=>s.badges[b]).join(' / ')+'. 두 번호의 서명자는 최종 커플이 되고 상대의 지목을 피하면 독점 상금을 받을 수 있다는 조건에 동의했다. 이름은 가려져 있다.')
 if(category===1)privateLog(s,a,k,'기록 B · 12월 19일 사전 접수 장부: '+ids.map(b=>name(b)+' '+s.badges[b]).join(' · ')+'. 접수 번호는 참가자마다 하나씩이며 계약서에도 같은 번호를 사용한다.')
 if(category===2)privateLog(s,a,k,'기록 C · 지급 및 철회 규정: 특별 계약은 12월 24일 밤 마지막 편지 이후 철회할 수 있다. 상금은 서로 선택한 커플당 1억 원. 일반 커플은 각 5천만 원, 미철회 특별 참가자가 상대에게 지목되지 않은 경우 독점. 양쪽 모두 독점 자격이면 균등 분배한다. 지목은 초기 서명자를 기준으로 하며 철회 여부는 최종 공개된다.')
 if(s.findings[a].includes(0)&&s.findings[a].includes(1)&&!hadProof){
  s.hunters.filter(b=>opposite(a,b)).forEach(b=>modify(s,a,b,0,-4,12))
  privateLog(s,a,k,'기록 A와 B를 모두 확보했다. 기록 수첩의 번호를 직접 대조해 초기 서명자를 좁힐 수 있다. 계약을 맺었다는 사실과 현재의 감정은 동일하지 않다.')
 }
}
const jobLines=[
 ['오래 사용하는 집을 설계할 때 가장 보람을 느껴요.','쉬는 날엔 동네의 오래된 골목을 걸어요.','언젠가 사람들이 오래 머물고 싶은 집을 만들고 싶어요.'],
 ['손상된 흔적을 없애지 않고 제자리에 돌려놓았을 때요.','작은 전시를 보거나 오래된 책을 살펴요.','잊힌 옛 건물을 다시 만날 수 있게 복원하고 싶어요.'],
 ['손님이 편안한 표정으로 떠날 때 일이 즐거워요.','쉬는 날에는 사람 없는 곳에서 커피를 마셔요.','언젠가 작은 산장 같은 호텔을 운영하고 싶어요.'],
 ['시험 결과가 실제 누군가를 지켜줄 때 보람이 있어요.','차를 타고 조용한 길을 달리거나 운동해요.','더 안전한 차를 만드는 연구를 이어가고 싶어요.'],
 ['의뢰인이 복잡한 문제를 이해하고 안심할 때요.','좋아하는 책을 읽거나 혼자 늦은 점심을 먹어요.','일을 잘하면서도 나만의 생활을 지키고 싶어요.'],
 ['꽃을 받은 사람의 웃음을 볼 때 가장 좋아요.','새로운 꽃시장에 가서 계절 색을 찾아요.','언젠가 작은 작업실에서 계절 전시를 열고 싶어요.'],
 ['정확한 예보로 누군가의 하루를 도울 때요.','날씨가 좋으면 하늘을 보러 밖에 나가요.','더 많은 사람이 날씨 정보를 쉽게 이해했으면 해요.'],
 ['사진 속 사람의 이야기가 왜곡되지 않고 전달될 때요.','카메라 없이 걷는 날도 좋아해요.','평범한 사람의 특별한 하루를 기록하고 싶어요.']
]
function lineFor(p:Phase,a:number,option:string){
 const labels:Record<string,string>={tea:'차 한 잔 같이 드실래요?',life:'저는 눈이 오면 산책하는 게 좋아요. 당신은 어떤 겨울을 좋아해요?',walk:'창가에서 눈 구경 같이 할래요?',cook:'제가 재료 손질을 도울게요.',table:'식탁을 같이 꾸며 볼까요?',toast:'오늘 처음 만난 우리를 위해 건배할까요?',work:'그 일에서 가장 보람 있는 순간이 언제예요?',rest:'쉬는 날엔 보통 뭘 하세요?',dream:'앞으로 꼭 해보고 싶은 일이 있어요?',space:'오늘은 서로 편하게 지내도 괜찮아요.',clarify:'오늘 하루를 보내며 제 마음도 조금 달라졌어요. 솔직하게 이야기하고 싶어요.',again:'괜찮다면 다음에 다시 이야기를 나누고 싶어요.',evidence:'계약 이야기 때문에 혼란스러워요. 저는 확인할 수 있는 사실부터 보고 싶어요.',comfort:'계약과 별개로 지금 이곳에서 보여 준 행동을 보려고 해요.',boundary:'저는 상금보다 서로를 존중하는 게 더 중요해요.',thanks:'작은 배려가 마음에 남았어요. 고마워요.',truth:'기대했던 만큼 서운한 순간도 있었어요. 우리 경험을 솔직하게 보고 싶어요.',chance:'마지막 선택 전에 한 번 더 이야기를 나누고 싶어요.',verify:'저는 마지막까지 말보다 실제 행동을 볼게요.',forgive:'처음의 목적과 지금의 마음이 같다고 단정하지 않으려고 해요.',distance:'지금은 감정을 정리할 시간과 거리가 필요해요.',respect:'결과가 어떻든 당신의 결정을 존중할게요.',confess:'이곳에서 당신을 알아간 시간이 제게 의미 있었어요.',future:'산장 밖에서도 서로 알아갈 기회가 있으면 좋겠어요.'}
 return labels[option]||CAST[a].line
}
function deliverGifts(s:Signal,k:number){
 const next=k+1
 for(const g of s.gifts){privateLog(s,g.to,next,name(g.from)+'에게서 '+g.item+' 선물을 받았다. 12월 22일 마켓에서 고른 물건이다.');privateLog(s,g.from,next,name(g.to)+'에게 '+g.item+' 선물이 전달됐다.');moment(s,next,g.from,g.to,'gift',g.item);modify(s,g.to,g.from,10,6)}
 for(const a of ids)if(!s.gifts.some(g=>g.to===a))privateLog(s,a,next,'제작진의 선물 전달이 모두 끝났다. 내 이름으로 온 선물은 없었다.')
 for(const promise of s.promises)if(!s.gifts.some(g=>g.from===promise.from&&g.to===promise.to)){
  privateLog(s,promise.to,next,'12월 23일 '+name(promise.from)+'의 선물 약속이 떠오른다. 모든 선물 전달이 끝났지만 그 사람의 선물은 오지 않았다. 약속과 행동이 일치하지 않는다는 사실을 확인했다.');moment(s,next,promise.from,promise.to,'broken','마켓 선물 약속 불이행');modify(s,promise.to,promise.from,-12,-14,22)
 }
}
function resolveDates(s:Signal,k:number,choices:Choice[],p:Phase){
 const paired=new Set<number>(),pairNames:string[]=[],invites=s.invites||[]
 for(let a=0;a<4;a++){const b=choices[a].target;if(opposite(a,b)&&choices[b].target===a){
  const offers=invites.filter(x=>x.from===a&&x.to===b||x.from===b&&x.to===a)
  if(p.kind==='reply'&&!offers.length)continue
  const place=p.kind==='reply'?offers[Math.floor(rand(s.seed,9000+k*8+a)*offers.length)].place:(p.opts.find(x=>x.id===choices[a].option)?.label||'산장 주변')
  paired.add(a);paired.add(b);s.dates.push({a,b,phase:k});pairNames.push(name(a)+' · '+name(b));moment(s,k,a,b,'date',place);moment(s,k,b,a,'date',place)
  const preA=s.relation[a][b].heart,preB=s.relation[b][a].heart
  for(const [x,y,heart] of [[a,b,preA],[b,a,preB]]){
   const repeated=s.dates.filter(d=>d.a===a&&d.b===b).length>1
   const detail=place.includes('카페')||place.includes('티타임')||place.includes('핫초코')?'따뜻한 잔을 사이에 두고 일상 이야기를 나눴다.':place.includes('사진')?'트리 앞에 나란히 서고 사진 한 장을 남겼다.':place.includes('눈사람')?'눈을 모아 같이 눈사람을 만들었다.':'눈 쌓인 길을 걸으며 조용한 풍경을 함께 보았다.'
   privateLog(s,x,k,withName(y)+' 서로 만남을 확정했다. '+place+'에서 '+detail+(repeated?' 이전에도 함께한 사람이어서 처음보다 대화가 자연스러웠다.':heart>=45?' 앞서 나눈 대화가 있어 낯설지 않은 시간이었다.':' 처음 둘만의 시간을 보냈다.'))
   modify(s,x,y,repeated?15:18,10,-5)
  }
 }}
 publicLog(s,k,pairNames.length?'제작진이 실제 성사된 데이트를 공개했다: '+pairNames.join(' / ')+(paired.size===8?'. 여덟 명 모두 데이트를 즐겼다.':'. 나머지 출연자는 자유시간을 보냈다.'):'서로의 의사가 맞은 데이트가 없어 모두 자유시간을 보냈다.')
 for(const a of ids){if(paired.has(a))continue;const b=choices[a].target
  if(b<0)privateLog(s,a,k,'무리하게 데이트를 하지 않고 산장에서 자유시간을 보냈다.')
  else{privateLog(s,a,k,withName(b)+' 만남을 확정하지 못했다. 상대가 어떤 다른 선택을 했는지는 알 수 없다.');moment(s,k,a,b,'decline','데이트 엇갈림');modify(s,a,b,-4,-1,5)}
 }
 for(const a of ids)for(const b of ids)if(opposite(a,b)&&paired.has(b)&&!s.dates.some(d=>d.phase===k&&(d.a===a&&d.b===b||d.b===a&&d.a===b))&&s.relation[a][b].heart>=43){
  modify(s,a,b,-3,-1,5);privateLog(s,a,k,subjectName(b)+' 다른 사람과 데이트를 마쳤다는 공개 결과가 마음에 걸렸다. 함께한 사람의 이름은 공개되었지만 그 이유까지 알 수는 없다.')
 }
 s.invites=[]
}
function resolve(s:Signal,k:number){
 const p=schedule(s)[k],old=p.legacy??k,choices=ids.map(a=>a===s.seat.J?s.submitted.J!:a===s.seat.Y?s.submitted.Y!:npcChoice(s,a,k))
 if(p.kind==='final'){
  const pairs:Pair[]=[];for(let a=0;a<4;a++){const b=choices[a].target;if(opposite(a,b)&&choices[b].target===a){
   const accused=(from:number,to:number)=>choices[from][to<4?'susM':'susF']===to
   const ah=activeHunter(s,a)&&!accused(b,a),bh=activeHunter(s,b)&&!accused(a,b)
   pairs.push({a,b,prizeA:ah&&!bh?100:bh&&!ah?0:50,prizeB:bh&&!ah?100:ah&&!bh?0:50})
  }}
  s.final={players:[s.seat.J,s.seat.Y],choices:choices.map(c=>c.target),pairs,hunters:[...s.hunters],renounced:[...s.renounced]};s.last=choices;return
 }
 if(p.kind==='inspect'){ids.forEach(a=>inspect(s,a,k,choices[a].option));s.last=choices;return}
 const option=(a:number)=>p.opts.find(x=>x.id===choices[a].option)!
 if(p.kind==='date'&&s.version===7){
  s.invites=[]
  for(const a of ids){const b=choices[a].target;if(b<0){privateLog(s,a,k,'이번에는 데이트 신청을 보내지 않았다. 받는 신청에는 답할 수 있다.');continue}
   const place=option(a).label;s.invites.push({from:a,to:b,place});moment(s,k,a,b,'invite',place);privateLog(s,a,k,name(b)+'에게 '+place+' 데이트를 제안했다. 다음 장면에서 확정할 수 있다.');modify(s,b,a,3,1)
  }
 }else if(p.kind==='date'||p.kind==='reply'){resolveDates(s,k,choices,p);if(old===12)deliverGifts(s,k)}
 else if(p.kind==='letter'){
  for(const a of ids){const b=choices[a].target;if(b<0){privateLog(s,a,k,'오늘은 익명 편지를 보내지 않았다.');continue}
   privateLog(s,a,k,name(b)+'에게 익명 편지를 보냈다. “'+option(a).label+'”');privateLog(s,b,k,'익명 편지가 도착했다. “'+option(a).label+'” 발신자는 공개되지 않는다.');moment(s,k,a,b,'letter',option(a).label);modify(s,a,b,3,1)
  }
 }else if(p.kind==='gift'){
  for(const a of ids){const b=choices[a].target;if(b<0){privateLog(s,a,k,'마켓에서 선물을 고르지 않았다.');continue} s.gifts.push({from:a,to:b,item:option(a).label,phase:k});privateLog(s,a,k,name(b)+'에게 줄 '+option(a).label+'을 골랐다. 제작진이 크리스마스이브까지 보관한다.');modify(s,a,b,4,2)}
 }else{
  for(const a of ids){
   const b=choices[a].target;if(b<0){privateLog(s,a,k,'오늘은 먼저 다가가지 않고 자신의 시간을 가졌다.');continue}
   const opt=option(a),reciprocal=choices[b].target===a,liked=opt.style===CAST[b].like,spoken=lineFor(p,a,opt.id),dist=opt.id==='distance'
   if(p.kind==='group'&&reciprocal&&a<b)publicLog(s,k,name(a)+' · '+name(b)+' — 저녁 식탁에서 서로 말을 건네며 함께 준비했다.')
   privateLog(s,a,k,name(b)+'에게 “'+spoken+'”라고 말을 건넸다.'+(reciprocal?' 상대도 먼저 내게 말을 건네 왔다.':' 상대의 다음 행동이나 마음은 아직 알 수 없다.'))
   privateLog(s,b,k,name(a)+': “'+spoken+'”')
   moment(s,k,a,b,dist?'boundary':'approach',spoken)
   if(dist){modify(s,a,b,-7,-2,6);modify(s,b,a,-4,0,2)}
   else{
    modify(s,a,b,reciprocal?8:2,reciprocal?5:1,reciprocal?-3:0);modify(s,b,a,liked?7:3,liked?5:2,liked?-2:0)
    if(opt.id==='verify')modify(s,a,b,0,0,3)
    if(opt.id==='forgive'&&s.moments?.some(e=>e.from===b&&e.to===a&&e.kind==='broken'))modify(s,a,b,2,3,-2)
   }
   // Only deliver a factual job answer from a publicly disclosed self-introduction, not an invented private decision.
   if(old===4){privateLog(s,a,k,name(b)+'의 공개 자기소개: '+CAST[b].age+'세, '+CAST[b].job+'. “'+jobLines[b][opt.id==='work'?0:opt.id==='rest'?1:2]+'”')}
   // A concrete deception: a hunter makes a claim that a later, real gift delivery can contradict.
   if(old===10&&activeHunter(s,a)&&s.gifts.some(g=>g.from===a&&g.to!==b)&&!dist){
    s.promises.push({from:a,to:b});moment(s,k,a,b,'promise','마켓에서 상대를 위한 선물을 골랐다고 약속');privateLog(s,b,k,name(a)+': “마켓에서 당신을 생각하며 선물을 골랐어요. 이브에 확인해 봐요.”');privateLog(s,a,k,name(b)+'에게 마켓 선물을 약속했다. 하지만 실제로 맡긴 선물은 다른 사람에게 갈 예정이다.')
   }
   if(old===10&&opt.id==='evidence')privateLog(s,a,k,'계약을 확인하는 질문을 건넸다. 상대의 답만으로 계약의 진위를 확정할 수 없다. 기록실에서 실제 사본을 대조할 수 있다.')
  }
 }
 if(old===14){
  for(const a of s.hunters){
   const b=ids.filter(b=>opposite(a,b)).sort((x,y)=>score(s,a,y,k)-score(s,a,x,k))[0],f=s.relation[a][b]
   if(f.heart>=72&&f.trust>=65&&f.doubt<=22&&s.dates.some(d=>d.a===a&&d.b===b||d.b===a&&d.a===b)&&contact(s,a,b)>=3&&rand(s.seed,4500+a)<.52)s.renounced.push(a)
  }
 }
 s.last=choices
}
export function moveSignal(ctx:Context,me:Seat,op:string,val:unknown,ready:boolean):string|undefined{
 const s=ctx.renew,k=ctx.stage,phases=schedule(s)
 if(k===-2){
  if(op==='cast'){const i=typeof val==='string'&&/^[0-7]$/.test(val)?Number(val):-1
   if(i<0||ctx.done.includes(me))return '선택 가능한 출연자를 골라 주세요.'
   if(me==='Y'&&(s.seat.J<0||!opposite(i,s.seat.J)))return '서로 다른 성별의 출연자를 선택해야 해요.'
   if(me==='J'&&((s.seat.Y>=0&&!opposite(i,s.seat.Y))||(s.seat.J>=0&&CAST[s.seat.J].gender!==CAST[i].gender)))return '처음 선택한 성별을 유지해 주세요.'
   s.seat[me]=i;return
  }
  if(op==='ready'&&s.seat[me]>=0&&ready){if(!ctx.done.includes(me))ctx.done.push(me);if(ctx.done.length===2&&opposite(s.seat.J,s.seat.Y)){start(s);ctx.stage=0;ctx.done=[]}return}
  return '두 참가자가 서로 다른 성별의 출연자를 고른 뒤 시작할 수 있어요.'
 }
 if(k<0||k>=phases.length||op!=='signal'||!ready||ctx.done.includes(me))return '이미 제출했거나 선택할 수 없는 장면이에요.'
 let c:Choice;try{c=JSON.parse(String(val))}catch{return '선택 내용을 확인해 주세요.'}
 if(!c||typeof c!=='object')return '선택 내용을 확인해 주세요.'
 const p=phases[k],a=s.seat[me]
 if(!Number.isInteger(c.target)||!(opposite(a,c.target)||(c.target===-1&&(p.optional||p.kind==='inspect'))))return '이 장면에서 선택 가능한 이성 출연자를 골라 주세요.'
 if(p.kind==='inspect'&&c.target!==-1)return '기록을 먼저 선택해 주세요.'
 if(p.kind==='reply'&&c.target!==-1&&!replyTargets(s,a).includes(c.target))return '실제로 받은 제안 또는 내가 보낸 신청만 선택할 수 있어요.'
 if(p.kind==='final'){
  const valid=(v:unknown,base:number)=>v===-1||(typeof v==='number'&&Number.isInteger(v)&&v>=base&&v<base+4&&v!==a)
  if(c.option!=='seal'||!valid(c.susM,0)||!valid(c.susF,4))return '최종 선택과 지목을 확인해 주세요.'
 }else if(c.target===-1&&p.optional&&p.kind!=='inspect'){
  // Old clients may still send a displayed action with an abstention; normalize it, never perform that action.
  c.option='skip'
 }else if(!p.opts.some(o=>o.id===c.option))return '표시된 행동 중 하나를 고르세요.'
 s.submitted[me]={target:c.target,option:c.option,susM:c.susM,susF:c.susF};ctx.done.push(me)
 if(ctx.done.length===2){resolve(s,k);ctx.stage++;ctx.done=[];s.submitted={}}
}
function evidence(s:Signal,a:number){
 const f=s.findings[a]||[]
 return f.map(c=>c===0?{title:'기록 A · 특별 계약서',text:'서명 번호: '+s.hunters.map(b=>s.badges[b]).join(' / ')+'. 12월 19일 서명. 이름 비공개.'}:c===1?{title:'기록 B · 사전 접수 장부',text:ids.map(b=>name(b)+' — '+s.badges[b]).join('\n')}:{title:'기록 C · 제작진 규정',text:'커플당 1억 원. 특별 계약자는 미철회 상태에서 상대에게 지목되지 않으면 독점한다. 12월 24일 계약 철회 가능. 초기 서명과 현재 감정은 구분해야 한다.'})
}
function finale(s:Signal,i:number,k:number){
 const f=s.final!,pair=f.pairs.find(p=>p.a===i||p.b===i),partner=pair?(pair.a===i?pair.b:pair.a):-1,prize=pair?(pair.a===i?pair.prizeA:pair.prizeB):0
 const chosen=f.choices[i],received=ids.filter(a=>f.choices[a]===i)
 const ending=pair?(prize===0?'신뢰가 흔들린 크리스마스':'서로 선택한 크리스마스'):(chosen<0?'혼자서도 빛나는 겨울':received.length?'엇갈린 마음':'눈이 녹는 자리')
 const after=pair?(prize===0?withName(partner)+' 서로를 선택했지만, 상대가 특별 계약의 독점 상금 조건을 충족했다. 커플 성사와 상금의 결과는 다른 문제다.':withName(partner)+' 서로에게 최종 봉투를 건넸다. 함께 산장 밖에서 관계를 이어갈지는 두 사람의 몫이다.'):(chosen<0?'아무에게도 최종 봉투를 건네지 않았다. 누군가를 선택하지 않아도 이 겨울은 하나의 경험으로 남는다.':name(chosen)+'에게 마지막 봉투를 건넸지만, '+(f.choices[chosen]<0?'그 사람은 아무도 선택하지 않고 떠나기로 했다.':name(f.choices[chosen])+'에게 자신의 봉투를 건넸다.')+' 서로의 선택이 맞지 않아 커플은 성사되지 않았다.')
 const describe=(a:number,b:number)=>{
  if(b<0){const num=s.dates.filter(d=>d.a===a||d.b===a).length,received=s.gifts.filter(g=>g.to===a).length;return (num?'이전 데이트 '+num+'회. ':'')+(received?'받은 선물 '+received+'개. ':'')+'최종 봉투를 건네지 않았다.'}
  const ds=s.dates.filter(d=>d.a===a&&d.b===b||d.b===a&&d.a===b),gs=s.gifts.filter(g=>g.from===a&&g.to===b||g.from===b&&g.to===a)
  const moments=(s.moments||[]).filter(e=>e.from===a&&e.to===b||e.from===b&&e.to===a)
  const out:string[]=[]
  if(ds.length)out.push('함께 데이트 '+ds.length+'회'+(moments.find(e=>e.kind==='date')?' · '+moments.find(e=>e.kind==='date')!.label:''))
  if(gs.length)out.push(gs.map(g=>name(g.from)+' → '+name(g.to)+' '+g.item).join(' / '))
  const approaches=moments.filter(e=>e.kind==='approach'&&e.from===b)
  if(approaches.length)out.push(subjectName(b)+' 직접 전한 말: “'+approaches[approaches.length-1].label+'”')
  else if(moments.some(e=>e.kind==='approach'&&e.from===a))out.push(subjectName(a)+' 먼저 말을 건넨 기록이 있다.')
  if(moments.some(e=>e.kind==='broken'))out.push('마켓 선물 약속과 실제 전달이 일치하지 않은 기록이 있다.')
  if(moments.some(e=>e.kind==='decline'))out.push('데이트 의사가 엇갈린 날도 있었다.')
  const letters=moments.filter(e=>e.kind==='letter');if(letters.length)out.push('익명 편지 공개: '+letters.map(e=>name(e.from)+' → '+name(e.to)+' “'+e.label+'”').join(' / '))
  return out.length?out.join(' · '):'둘만의 데이트나 선물 기록은 없었다. 마지막 선택에서 처음 마음을 분명히 했다.'
 }
 const initial=f.hunters.map(h=>{
  const accusation=s.last[i]?.[h<4?'susM':'susF']??-1
  const motives=['설계 사무소를 독립할 자금이 필요하다고 사전 인터뷰에서 말했다.','오랫동안 준비한 개인 복원 프로젝트의 시작 자금을 원했다고 사전 인터뷰에서 말했다.','자신이 꾸릴 작은 숙소를 위한 종잣돈이 목표라고 사전에 말했다.','장기간 준비해온 개인 연구와 새로운 생활에 쓸 자금을 원했다고 사전에 밝혔다.','자신의 독립적인 커리어를 시작할 비용을 확보하려 했다고 사전에 말했다.','오랫동안 꿈꾼 자기 작업실 마련이 먼저였다고 사전에 이야기했다.','새로운 도전을 위한 생활 자금을 확보하고 싶었다고 사전에 말했다.','독립 다큐멘터리 프로젝트 제작비가 필요하다고 사전 인터뷰에서 말했다.']
  const dated=s.dates.filter(d=>d.a===h||d.b===h).map(d=>name(d.a===h?d.b:d.a))
  const change=f.renounced.includes(h)&&dated.length?'실제 만남: '+Array.from(new Set(dated)).join(', ')+'. 이브에 독점 계약을 철회했다.':f.renounced.includes(h)?'이브에 독점 계약을 철회했다.':'이브 이후에도 독점 계약을 유지했다.'
  return {id:h,renounced:f.renounced.includes(h),correct:accusation===h,selected:accusation,motive:motives[h],change}
 })
 const winner=pair?(pair.prizeA===100?pair.a:pair.prizeB===100?pair.b:-1):-1
 const eligible=(x:number,y:number)=>activeHunter(s,x)&&s.last[y]?.[x<4?'susM':'susF']!==x
 const money=!pair?'서로 선택한 커플이 아니므로 상금은 없다.':winner>=0?subjectName(winner)+' 특별 계약을 유지했고 상대가 그 사람을 지목하지 않아 독점 조건을 충족했다.':eligible(pair.a,pair.b)&&eligible(pair.b,pair.a)?'두 사람 모두 독점 자격을 충족했으므로 규칙에 따라 5천만 원씩 나눈다.':activeHunter(s,pair.a)||activeHunter(s,pair.b)?'유지된 특별 계약은 상대의 정확한 지목으로 독점 조건을 충족하지 못했다. 두 사람은 5천만 원씩 나눈다.':'두 사람 모두 일반 지급 조건에 해당하므로 5천만 원씩 나눈다.'
 const all=f.choices.map((b,a)=>({id:a,target:b,history:describe(a,b),reason:f.players.includes(a)?'플레이어가 직접 최종 결정을 내렸다.':b<0?(activeHunter(s,a)?'상금을 노린 계약은 유지했지만 최종적으로 확인할 수 있는 호감 신호가 충분하지 않아 선택을 포기했다.':'최종 관계를 선택할 충분한 신뢰와 확인 가능한 관심이 형성되지 않았다.'):f.hunters.includes(a)&&!f.renounced.includes(a)?'초기 계약을 유지한 채 실제로 확인한 호감 신호와 자신의 관심을 고려해 선택했다.':'지금까지 오간 행동, 함께한 시간과 쌓인 신뢰를 기준으로 선택했다.'}))
 return {...f,ending,after,partner,prize,chosen,received,money,connection:describe(i,chosen),people:all,contractResults:initial,accusations:[s.last[i]?.susM??-1,s.last[i]?.susF??-1]}
}
export function signalView(s:Signal,me:Seat,k:number){
 const phases=schedule(s),p=k>=0&&k<phases.length?phases[k]:null,i=s.seat[me],gender=i>=0?CAST[i].gender:me==='Y'&&s.seat.J>=0?(CAST[s.seat.J].gender==='M'?'F':'M'):null
 const jobOpen=k>=0&&(k>=phases.length||!!p&&(p.day>1||p.day===1&&p.time>='16:00'))
 const cast=CAST.map((p,id)=>({id,name:p.name,gender:p.gender,intro:p.intro,voice:p.voice,...(jobOpen?{age:p.age,job:p.job}:{})}))
 const offers=i>=0&&p?.kind==='reply'?(s.invites||[]).filter(x=>x.from===i||x.to===i).map(x=>({person:x.from===i?x.to:x.from,direction:x.from===i?'sent':'received',place:x.place})):[]
 const observations=i>=0?ids.filter(b=>opposite(i,b)).map(b=>{
  const m=(s.moments||[]).filter(e=>e.from===i&&e.to===b||e.from===b&&e.to===i)
  const dates=s.dates.filter(d=>d.a===i&&d.b===b||d.b===i&&d.a===b).length
  return {id:b,dates,invitations:m.filter(e=>e.from===b&&e.kind==='invite').length,approaches:m.filter(e=>e.from===b&&e.kind==='approach').length,gifts:m.filter(e=>e.from===b&&e.kind==='gift').length,broken:m.filter(e=>e.from===b&&e.kind==='broken').length}
 }):[]
 const base={observations,edition:6,storyVersion:s.version??6,id:i,gender,cast,diary:i>=0?s.diary[i]:[],public:s.public,targets:i>=0?(p?.kind==='reply'?replyTargets(s,i):ids.filter(b=>opposite(i,b))):[],mine:s.submitted[me]||null,phase:p,phaseCount:phases.length,offers,evidence:i>=0?evidence(s,i):[]}
 if(k<phases.length||!s.final)return base
 return {...base,final:finale(s,i,k)}
}
export type SignalView=ReturnType<typeof signalView>
