import {journal,versionScene,endingDetail,response,greeting,returnLine,reason} from './winter'
import {cast,story,scenes} from './snow'
type R='J'|'Y'
const roles:R[]=['J','Y']
const other=(r:R)=>r==='J'?'Y':'J'
const name=(n:number)=>cast[n]?.[0]||'혼자 돌아가기'
const all=cast.map((_,i)=>i)
function init(v5:boolean){return {journal:v5?journal():undefined,id:-1,guesses:0,target:-1,mail:-1,gift:-1,to:-1,dates:all.map(()=>({heart:0,trust:0,doubt:0,first:''})),log:[] as string[],male:-1,female:-1,pledge:0,end:''}}
type Answer={pick:number,note:string,guess?:number}
export function newLove(v5=true){return {J:init(v5),Y:init(v5),answers:{} as Partial<Record<R,Answer>>,hunters:[] as number[],quit:[] as number[],wins:0}}
export type Love=ReturnType<typeof newLove>
type Game={stage:number,done:R[],chat:string[],love:Love}
const npcs=(l:Love)=>all.filter(i=>i!==l.J.id&&i!==l.Y.id)
function choices(l:Love,r:R,k:number){
 const m=story[k]
 if(!m)return []
 if(m.opts.length)return m.opts.map((_,i)=>i)
 if(['male','female'].includes(m.kind))return npcs(l).filter(i=>(i<4)===(m.kind==='male'))
 if(['look','listen'].includes(m.kind))return npcs(l)
 return all.filter(i=>i!==l[r].id).concat(m.kind==='final'?[8]:[])
}
const hints=[['',''],['',''],['먹을 걸 파는 곳은 아니야.','몸에 착용하는 물건은 안 팔아.'],['레몬은 쓰지 않았어.','코코아 가루가 남아 있어. 전혀 쓰지 않았어.'],['아이보리색 봉투에는 영수증만 들었어.','진홍색은 이미 주인이 찾아갔어.']]
function clue(l:Love,r:R,k:number){
 const m=story[k]
 if(!m)return ''
 if(m.kind==='sync')return hints[m.day][r==='J'?0:1]||'둘이 같은 답을 고르면 성공! 서로의 취향을 맞혀 보자.'
 if(['proof','male','female'].includes(m.kind))return l.hunters.map((n,i)=>(i?'여자':'남자')+' 계약자 · '+(r==='J'?(n%4<2?'앞줄 (1·2번)':'뒷줄 (3·4번)'):(n%2?'짝수':'홀수')+' 좌석')).join('  /  ')
 return ''
}
const reactions:Record<number,string>={
1:'그럼 나도 신겨 드릴게요. 잠깐, 왜 이건 또 왼쪽이지?|내일 아침 왼발부터 내밀면 같이 나가는 거예요.|거실에서 일곱 켤레를 다 꺼냈다. 범인은 카메라 감독님이었다.',
4:'그래서 내가 내일 일정을 두 번 물어봤구나.|첫날에 좋아한다던 그 색, 아직 기억해요.|그거 참 어렵죠. 아무도 내 편 아닐 때 알아보는 거.',
5:'사진 모서리에 조그맣게 둘의 날짜를 눌러 쓴다.|내가 찍혔는데 왜 이 뒷면만 자꾸 보지?|이번엔 다들 일부러 눈을 감았다. 나만 눈을 뜬 채로 웃고 있다.',
7:'나 지금 좀 설레는데, 같이 그래 주면 안 돼요?|말해 줘서 고마워요. 계단 앞에서 조금 더 걸을래요?|사실 출발 직전까지 가방을 세 번이나 풀었어요.',
8:'약속이에요. 먼저 일어난 사람이 코코아 타 놓기.|상처 안 받았다고 하면 그게 오늘 첫 거짓말이겠죠?|모래가 내려오는 동안 우리는 처음으로 말을 놓았다.',
12:'내 얼굴에 묻은 건데 왜 그쪽 귀가 빨개져요?|맛이 똑같은데, 이상하게 저 컵이 더 달다.|몰라요. 어젯밤에 물어본 사람은 딱 한 명인데.',
14:'맞잡은 두 손이 계단이 끝나도 풀리지 않는다.|팔짱을 끼자 두 사람 걸음이 동시에 엉킨다.|그럼 내가 천천히 걸을게요. 아주 천천히.',
15:'그날 눈이 안 와도 만나 주기예요.|여기 잉크 번진 것도 적어 줘요. 내가 긴장해서 물 엎질렀잖아요.|그럼 나는 왼발 할게요. 그쪽은 오른발 어때요?',
19:'여보세요? 연습 한 번 해 보려고요. 보고 싶다며.|다음이 언제인지 알면 나는 잘 기다릴 수 있어요.|잘 자라는 말을 읽고도 잘 못 잘 것 같은데.',
20:'타이머를 켜려다 서로 웃고는 의자를 붙였다.|이 질문은 맡아 둘게요. 나중에 꼭 찾으러 와요.|문을 닫기 전 뒤에서 의자 끄는 소리가 들렸다.',
23:'다음 건 같이 마셔요. 빨대 두 개만 달라고 하고.|새벽부터 눈 쓸던 기사님이요. 나한테 왜 표정이 굳었나 했네.|묻지 않는데도 영수증을 뒤집었다. 기사님이 쓴 감사 인사가 있다.',
27:'주머니가 이렇게 따뜻한 건 오늘 처음 알았어요.|셋이 만든 눈사람은 팔이 세 개다. 웃다가 눈물이 났다.|장갑만 받으려고 했는데, 시간까지 주고 가네요.',
30:'해 뜨기 전부터 기다려도 되는 거예요?|렌즈 안 보면서 정면에 있는 사람만 보고 있잖아요, 지금.|그럼 내일 아침까지는 액자를 비워 둘게요.',
31:'기쁜 거 들키면 너무 못된 사람처럼 보이겠죠?|나한테 말해 준 거, 그게 더 좋아요.|야식 식겠어요. 여기까지만 같이 걸어요.',
36:'잠깐, 그대로 있어요. 둘이 찍으면 눈 온 것 같겠다.|고마워요. 먼저 물어봐 주는 사람이 필요했어요.|칼을 내려놓고 한참 동안 수도꼭지만 바라본다.',
38:'그러면 내가 접시 사 갈게요. 두 장만.|거품 묻은 접시 하나를 슬쩍 다시 올려놓는다.|스물한 장 다 닦아 본 사람한테만요.',
41:'눈이 그칠 무렵 조용히 빈 의자를 당겨 준다.|그럼 한 가지만. 여기서 나가는 게 벌써 아쉬워요.|알겠어요. 내 말보다 내일 내가 뭘 하는지 봐 줘요.',
42:'내일이 이렇게 기다려진 적은 없었어요.|바뀌지 않았을 때도 꼭 알려 줘요.|입으로는 알겠다고 했다. 손끝은 여전히 테이블에 물음표를 쓴다.',
45:'그래. 근데 그렇게 가까이서 말하면 또 존댓말 나와요.|유리창에 성까지 꼭꼭 채워 쓰고 그 옆에 작은 더하기를 그린다.|그게 궁금해서라도 한 번 더 보고 싶어요.',
47:'이 말을 듣고 싶어서 아까부터 포장지만 만졌어요.|변한 건 변한 거죠. 늦게라도 알려 줘서 고마워요.|나는 받을 때보다 고를 때 더 많이 떨었어요.',
51:'그럼 알람 맞추는 것 좀 봐줘요. 내가 못 끄게.|응원이라는 말이 오늘은 좀 멀게 들리네요.|종이 한 장이 없어지면 의심도 없어질까요?',
53:'역에서 기다릴게요. 도착하기 한 시간 전부터.|처음 만날 곳을 지도 위에서 손끝으로 정했다.|오늘은 아직 세 시간이나 남았어요. 산책 한 번 더 할까요?',
54:'비행기 타고 가는 데 말고, 우리 둘 다 걸어 본 적 없는 동네요.|그 일상에 내가 들어갈 자리도 있었으면 좋겠어요.|내일은 대답 대신 내가 어디 서 있는지 봐 줘요.',
58:'그때 슬리퍼 바꿔 놓은 사람한테 감사해야겠다.|제일 감추고 싶은 순간이었는데 다행이다.|기다릴게요. 저기 아치까지는 꽤 멀거든요.'
}
const invitations=[
['처음 문 열고 들어오는 순간부터 마음 정했어요.','오늘 찍은 사진 전부 버려도 당신 나온 한 장은 챙길래요.'],
['난 당신 일정에 다 맞출 수 있어요. 주말 전부 비워 둘게요.','어디를 골라도 찾아갔을 거예요. 그 정도로 확신이 들어요.'],
['우리 벌써 밖에서도 잘 어울리는 커플 같지 않아요?','난 다른 초대는 다 거절했어요. 지금부터 끝까지 한 명만 볼게요.'],
['누가 뭐래도 난 당신 편이에요. 같이 있으면 걱정할 게 없어요.','내가 직접 증명할게요. 내일 내 랜턴 들어 줄래요?'],
['우리가 서로를 고르면 다 끝나요. 내 손만 잡으면 돼요.','촬영 끝나면 우리 바로 떠나요. 신경 쓸 사람 없이 둘만.']]
const secrets=[
['이름 칸만 비운 편지 두 장. 두 봉투의 우표가 똑같이 삐뚤어져 있다.','첫 문장을 고치느라 종이가 너덜너덜하다. 한 사람의 이름만 여러 번 썼다.'],
['공방에서 고른 컵보다 커플 인증 촬영 시간을 먼저 물었다.','도예 선생님한테 컵에 금이 가면 고치는 법을 물어봤다.'],
['“어느 쪽이 날 골라 줄 확률이 높아요?” 대답을 듣기 전에 녹음이 잘렸다.','“내가 잘할 수 있어” 뒤에는 “울 때 옆에 있어 주는 거”가 이어졌다.'],
['포크를 받은 날은 일반 면접이 끝난 다음 날. 서류 맨 끝에 금액을 직접 적었다.','포크를 받은 날, 사전 인터뷰를 마치고 곧바로 집으로 돌아갔다.'],
['“그 돈을 포기해도 방송에는 나갈 수 있어요?” 대답은 들리지 않았다.','캐리어에 든 건 집에서 가져온 트리 장식. 내년에도 여기 와도 되냐고 물었다.'],
['“처음에 계산한 건 맞아요. 지금도 같은 마음이냐고요?” 카메라 불이 꺼진다.','촬영 원본에 남은 서명은 출연 동의서 한 장뿐이다.']]
const total=(a:ReturnType<typeof init>['dates'][number])=>a.heart+a.trust-a.doubt
function finish(l:Love,r:R){
 const p=l[r],q=l[other(r)],a=l.answers[r]!.pick,b=l.answers[other(r)]!.pick
 const mutual=a===q.id&&b===p.id
 const score=(role:R)=>{
 const d=l[role].dates[a],j=l[role].journal
 if(!j)return total(d)
 if(l.quit.includes(a)&&!(l[role].mail===a&&j.visits[a]>=2&&d.trust>=5))return 0
 return !j.visits[a]||d.doubt>=5?0:total(d)-d.doubt
 }
 const agent=l.hunters.includes(a)&&!l.quit.includes(a)
 const match=mutual||(a<8&&a!==q.id&&(agent||score(r)>=8)&&(a!==b||score(r)>score(other(r))))
 const correct=p.male===l.hunters[0]&&p.female===l.hunters[1]
 const double=correct&&q.male===p.male&&q.female===p.female
 const stolen=match&&agent&&a!==(a<4?p.male:p.female)
 const headline=a===8?'나에게 준 겨울':!match?'엇갈린 발자국':stolen?'계약서에 남은 온기':l.quit.includes(a)?'찢어진 계약서':mutual&&double?'둘만의 크리스마스':mutual?'첫눈이 그친 뒤':agent?'들켜 버린 고백':'두 번째 첫 만남'
 const memories=[
'첫 비행이 끝난 새벽 다섯 시, 사진 한 장이 도착했다. 구름 위로 막 해가 뜨고 있었다. “착륙하면 제일 먼저 전화하겠다는 말 기억해요?”',
'문을 닫은 레스토랑에 테이블 하나만 불이 켜져 있다. 유리 너머 주방에서 누군가 별을 그린 냅킨을 흔든다. 내 접시엔 제일 맛있는 한입이 남아 있었다.',
'오랜만에 둘의 쉬는 날이 겹쳤다. 버스를 한 정거장 먼저 내려 아무 계획 없이 걷는다. 오늘은 응급실 호출음 대신 신호등의 작은 새소리가 들린다.',
'방송 한 달 뒤 녹음실에서 뜻밖의 소리를 들었다. 눈 밟는 소리, 어깨가 부딪치고 둘이 웃는 소리. 파일 이름은 ‘다시 듣고 싶은 날’이었다.',
'방송을 끝낸 채원이 마이크를 내려놓고 내게 달려왔다. 오늘도 평소보다 말이 조금 빨랐다. 서둘러 하는 말 중에 내일도 보고 싶다는 말이 두 번이나 들어 있었다.',
'동물병원 앞 골목에 들어서니 아린이 매일 이름을 불러 주던 강아지가 먼저 달려온다. 새로 단 인식표에 적힌 이름은 첫눈이었다.',
'한 달 뒤, 빈틈없는 달력 한가운데 비워 둔 토요일을 발견했다. 아무 일정도 정하지 않은 하루. 세은이 처음으로 휴대폰을 집에 두고 산책을 나왔다.',
'첫 공연이 끝난 뒤 나경은 꽃다발을 받아 들고 객석 맨 뒤에 앉았다. “내가 잘 웃었는지는 오늘 안 물어볼래요.” 창가에 비친 얼굴은 이미 웃고 있었다.'
]
 let text=a===8?'하얀 길을 혼자 걸었다. 처음으로 카메라를 의식하지 않고 마음껏 웃었다. 집에 가면 나에게 편지를 쓰기로 했다.':!match?name(a)+'의 시선은 내 어깨 너머에 머물렀다. 마지막 인사를 마치고 나니, 혼자 서 있는 내 쪽으로 여섯 날을 함께 보낸 친구들이 뛰어온다.':stolen?'마주 잡은 손이 제작진의 사인과 함께 풀렸다. 상대는 이미 서류에 서명을 마쳤다. 그 따뜻했던 주머니 안에는 처음부터 다른 약속이 있었다.':mutual?'두 사람이 동시에 걸음을 멈췄다. “이제 채팅창 닫아도 되지?” 손을 맞잡자 카메라 뒤에서 박수가 쏟아진다. '+(double?'둘이 맞춰 낸 이름 두 개. 제작진이 건넨 미공개 사진 속 우리는 첫날부터 서로를 보고 있었다.':'스태프가 떠난 자리에서 우리는 오늘부터의 날짜를 세어 본다.'):l.quit.includes(a)?'내 손에 올려놓은 건 잘게 찢긴 계약서였다. “편지를 받고 나서 잠이 안 왔어요. 이걸 찢어야 내일 당신 눈을 볼 수 있겠더라고요.”':agent?'계약자의 이름이 맞았다. “들키지 않았으면 어땠을지, 나도 모르겠어요.” 우리는 카메라 앞에서만 커플로 남기로 했다.':'“이번엔 촬영 날짜 말고, 우리 날짜를 잡죠.” '+cast[a][5]+'\n\n'+memories[a]
 if(p.journal){
 if(mutual)text='두 사람이 동시에 걸음을 멈췄다. “이제 채팅창 닫아도 되지?” 손을 잡자 촬영 종료를 알리는 불이 꺼진다.'+(double?' 두 사람이 함께 밝혀낸 계약자의 이름도 모두 맞았다.':'')
 if(stolen)text='기념 촬영이 끝나자 맞잡은 손이 풀렸다. “최종 선택까지가 내 약속이었어요.” 제작진이 내민 두 번째 계약서에 내 이름은 없었다.'
 if(match&&l.quit.includes(a))text='내 손에 놓인 건 반으로 찢은 독점 계약서였다. “어젯밤 편지를 읽고 나서야 내가 뭘 놓치려던 건지 알았어요.”\n\n'+memories[a]
 if(match&&!mutual&&!agent&&!l.quit.includes(a))text='“이번에는 촬영 날짜 말고, 우리 날짜를 잡죠.”\n\n'+memories[a]
 if(!match&&a!==8)text='내가 부른 이름은 '+name(a)+'. 잠시 기다렸지만 내 이름은 들리지 않았다. 녹화가 끝나고 나서야 하고 싶었던 말이 떠올랐다.'
 text+=[endingDetail(l,r,a,match,stolen)].filter(Boolean).map(v=>'\n\n'+v).join('')
 }
 return [headline,match?name(p.id)+' × '+name(a)+' · 커플 성사':'최종 선택 · '+name(a),text,match?'가상 상금 · '+(stolen?'계약자 1억 원 독점, 내 몫 0원':(p.pledge?'내 몫 포기':'내 몫 5천만 원')+' / '+(mutual&&q.pledge?'상대 몫 포기':'상대 5천만 원')):'가상 상금 · 0원','비밀 계약자 · '+l.hunters.map(n=>name(n)+(l.quit.includes(n)?' (포기)':' (유지)')).join(', ')+'\n내 지목 · '+name(p.male)+', '+name(p.female)+'  '+(correct?'✓ 정답':'')].join('\n\n')
}
function resolve(l:Love,k:number){
 const m=story[k],kind=m.kind,day=m.day,index=scenes.indexOf(m)
 const a=l.answers as Record<R,Answer>
 const won=kind==='sync'&&a.J.pick===a.Y.pick&&(day<2||a.J.pick===[0,0,1,1,2][day])
 if(won)l.wins++
 if(kind==='eve')l.quit=l.hunters.filter(n=>roles.some(r=>{
 const p=l[r],j=p.journal
 return p.mail===n&&p.dates[n].trust>=5&&total(p.dates[n])>=20&&(!j||(j.visits[n]>=2&&p.dates[n].doubt<3&&(j.letters[n]>=2||p.to===n)))
 }))
 for(const r of roles){
 const p=l[r],s=other(r),q=l[s],x=a[r].pick,y=a[s].pick
 const log:string[]=[]
 const u=p.dates[x],d=p.dates[p.target]
 const add=(v:string)=>log.push(v)
 const together=p.target===q.id&&q.target===p.id
 const npc=npcs(l),j=p.journal
 const options=j?versionScene(l,r,k)?.opts||m.opts:m.opts
 if(kind==='pick'||kind==='place'){
 const present=story[k-1]?.kind==='gift'
 if(present){p.to=x;add('이브에 '+name(x)+'에게 선물이 전달된다.')}
 const n=kind==='place'?(x===y?q.id:npc[x+(r==='J'?0:3)]):x
 if(j&&present){
 add('리본을 봉하고 '+name(p.target)+' 쪽으로 돌아왔다. 받는 이름은 이브까지 나만 안다.')
 }else{
 if(!present&&p.target!==n&&d&&d.heart>4){
 d.doubt+=2
 if(j&&p.target!==q.id&&j.visits[p.target])add(name(p.target)+' · 다른 사람 옆에 선 나를 보고 들려던 손을 내린다.')
 }
 p.target=n
 const t=p.dates[n];t.heart+=present?3:1;t.doubt=Math.max(0,t.doubt-1)
 const pair=n===q.id&&(kind==='place'||y===p.id)
 if(j){
 const appointment=index===11?j.promise:index===44?j.eve:index===57?j.last:-1
 if(appointment>=0){
 if(appointment===n&&(n!==q.id||pair)){j.kept=n;t.trust+=2;add('약속한 시간에 다시 만났다.')}
 else if(appointment!==q.id||n!==q.id){
 j.broken=appointment;j.repaired=-1
 if(appointment!==q.id){
 const old=p.dates[appointment];old.doubt+=2;old.trust=Math.max(0,old.trust-2)
 add(name(appointment)+' · “'+returnLine(appointment)+'”')
 }else add('약속과 다른 이름을 적었다. 그 이유는 직접 이야기하기로 했다.')
 }
 }
 if(index===0)j.first=n
 if(n!==q.id||pair)j.visits[n]++
 j.competition=kind==='pick'&&x===y
 if(j.competition)add('같은 이름으로 신청이 두 장 들어왔다. 나는 '+(r==='J'?'먼저':'다음 순서로')+' 만난다.')
 }
 if(pair){t.trust+=2;t.heart++;add('서로를 선택했다. 둘이 나눌 이야기는 이제부터다.')}
 else if(n===q.id)add('우리의 선택은 달랐다. '+name(n)+'에게 잠시 시간을 청했다.')
 else if(!t.first){add(name(n)+'  “'+(j?greeting(n,index):cast[n][4])+'”');t.first=m.title}
 else if(j&&t.doubt>0)add(name(n)+' · “'+(t.doubt>=3?returnLine(n):'다른 사람과 있을 때도 그렇게 웃어요? 아, 대답은 조금 있다 들을래요.')+'”')
 else add(name(n)+' · '+(t.doubt?'“다시 내 쪽으로 올 줄은 몰랐어요.”':t.trust>4?'먼저 내 자리를 비워 두었다. 눈이 마주치자 손을 흔든다.':cast[n][5]))
 if(kind==='place')add('데이트 장소 · '+m.opts[x])
 if(kind==='pick'&&day<5&&[0,11,22,35,44].includes(index)){
 const n=l.hunters[(r==='J'?0:1)^(day%2)]
 if(j){
 const hint=['테이블에 놓인 연습용 카드에도 똑같은 문장이 보인다.','방금 다른 사람과 주말 약속을 잡는 소리가 들렸다.','쓰레기통에 찢긴 초대장이 두 장이다.','주머니에서 접힌 지급 안내서가 떨어진다.','말끝에 손이 잠깐 멈춘다.'][day]
 const tender=p.dates[n].trust>=5&&j.visits[n]>=2
 add('귓속말 · '+name(n)+'  “'+(day===4&&tender?'처음 준비해 온 말이 자꾸 생각이 안 나요. 그게 왜 이렇게 무섭죠?':invitations[day][r==='J'?0:1])+'” '+hint)
 }else add('귓속말 · '+name(n)+'  “'+invitations[day][r==='J'?0:1]+'”')
 }
 }
 }else if(kind==='duet'){
 const hit=a[r].guess===y,back=a[s].guess===x
 if(hit){p.guesses++;if(!j)p.dates[q.id].trust++}
 if(!j&&x===y)p.dates[q.id].heart++
 add('나 · '+m.opts[x]+'\n'+name(q.id)+' · '+m.opts[y])
 add((hit&&back?'둘 다 서로의 답을 맞혔다!':hit?'상대의 답을 맞혔다.':back?'파트너가 내 답을 맞혔다.':'서로의 예상과 달랐다.')+'  내 예측 성공 '+p.guesses+'회')
 }else if(kind==='talk'){
 add('나 · '+options[x])
 if(j&&p.target===q.id&&!together){add('인터뷰 기록만 남았다. 실제로 만나지는 못했다.');p.log.push(log.join('\n'));continue}
 if(j){
 const n=p.target
 j.words[n][index]=x
 if(index===8&&x===0)j.promise=n
 if(index===42&&x===0)j.eve=n
 if(index===51&&x===0)j.last=n
 if(index===31&&x===2&&n!==q.id){d.doubt+=2;add('초대장을 다시 접는 손이 느려졌다. “질투 안 할 줄 알았는데, 신경 쓰여요.”')}
 if(index===47&&x===0&&p.to!==n){d.trust++;d.doubt=Math.max(0,d.doubt-1)}
 if(d.doubt>0&&x===1&&n!==q.id){
 d.doubt=Math.max(0,d.doubt-2);d.trust++
 if(j.broken===n)j.repaired=n
 add('어색했던 순간부터 이야기를 다시 꺼냈다. “혼자 넘겨짚지 말고 물어볼 걸 그랬네요.”')
 }
 }
 const last=total(d),special=[4,14,15,30,45,54].includes(index)
 d.heart+=x===0?3:x===1||special?1:0
 d.trust+=x===1?2:special||x===0?1:0
 if(x===2&&!special)d.doubt++;else d.doubt=Math.max(0,d.doubt-1)
 if(together){add(name(q.id)+'의 선택 · '+(versionScene(l,s,k)?.opts||m.opts)[y]);if(x===y){d.heart++;add('둘이 동시에 같은 답을 냈다.')}}else if(p.target===q.id)add('둘의 일정이 엇갈렸다. 내 대답은 인터뷰에만 남았다.')
 else {
 const base=reactions[index].split('|')[x]
 add(name(p.target)+' · '+(j?response(p.target,index,x,j,l.hunters.includes(p.target),base):base))
 if(j&&index===54&&l.hunters.includes(p.target))add(d.trust>=5&&j.visits[p.target]>=2?'서명란 위에 펜을 올렸다가 내려놓는다. “오늘 밤에도 편지 보내 줄래요? 아직 돌이킬 수 있으면 좋겠어요.”':'“최종 선택은 바뀌지 않는 거죠?” 눈은 내가 아니라 봉투에 가 있다.')
 }
 if(last<8&&total(d)>=8)add('어색함이 풀렸다. 헤어질 시간이 짧게 느껴진다.')
 if(last<20&&total(d)>=20)add('이젠 여러 사람 사이에서도 가장 먼저 눈이 간다.')
 }else if(kind==='letter'){
 p.mail=x;u.heart+=2;u.trust+=2
 if(j)j.letters[x]++
 add(name(x)+' 앞으로 편지를 보냈다.')
 if(y===p.id)add('익명 편지 · “'+(a[s].note||['먼저 웃어 줘서 고마워요.','오늘 제일 느리게 걸었던 순간이 좋았어요.','이브에도 같은 쪽을 봐 줬으면.','이 편지만큼은 믿어 줘요.','내일 먼저 걸어갈게요.'][day])+'”')
 const fav=npc.slice().sort((i,j)=>total(p.dates[j])-total(p.dates[i]))[0]
 const sender=day%2===0?l.hunters[r==='J'?1:0]:fav
 if(j&&day===4&&l.hunters.includes(x)){
 const wavering=u.trust>=5&&total(u)>=20&&j.visits[x]>=2&&u.doubt<3&&(j.letters[x]>=2||p.to===x)
 add(name(x)+' · '+(wavering?'제작진에게 받은 서류를 뒤집는다. “여기 들어온 이유보다, 내일 누구랑 나갈지가 더 궁금해졌어요.”':'편지를 접고 제작진이 건넨 서류의 마지막 줄을 다시 읽는다.'))
 }
 add('익명 편지 · “'+(l.hunters.includes(sender)?invitations[day][r==='J'?1:0]:j?greeting(sender,index):cast[sender][4])+'”  '+cast[sender][7]+' 모양의 봉인이 있다.')
 }else if(kind==='sync'){
 add('나 · '+m.opts[x]+' / 상대 · '+m.opts[y])
 const target=l.hunters[(day+(r==='J'?0:1))%2]
 const safe=npc.filter(n=>!l.hunters.includes(n))
 if(j&&day<3)add(won?'미션 성공 · '+(day<2?name(safe[day*2+(r==='J'?0:1)])+'의 귀가 영상에는 오후 5시가 찍혔다. 그날 두 번째 면접은 6시에 시작됐다.':'저녁 여섯 시 면접 봉투의 봉인 · '+cast[target][7]):'미션 실패 · '+(day===2?'정답은 별 장식 가게였다.':'취향이 엇갈렸다.'))
 else add(won?'미션 성공 · '+(day<2?'추가 인터뷰에서 '+name(safe[day*2+(r==='J'?0:1)])+'의 귀가가 확인됐다. 계약 현장에 없었다.':'계약서 한 장에 '+cast[target][7]+' 모양의 봉인이 남아 있다.'):'미션 실패 · '+(day<2?'취향이 달랐다.':'정답은 '+m.opts[day===4?2:1]+'.')+' 마지막 날에 다시 단서를 얻을 수 있다.')
 }else if(j&&(kind==='listen'||kind==='look')){
 if(!j.watch.includes(x))j.watch.push(x)
 const hunter=l.hunters.includes(x)
 const evidence=kind==='look'?(hunter?'저녁 6시 12분. “'+reason(x)+' 때문에요. 전액을 받으려면 뭘 해야 하죠?”':'오후 5시. 반납한 출입증 옆에 퇴실 서명이 남아 있다.'):secrets[day][hunter?0:1]
 add(name(x)+' · '+evidence)
 }else if(kind==='listen'||kind==='look')add(name(x)+' · '+(kind==='look'?(l.hunters.includes(x)?'“상금 지급일은 방송이 끝난 날인가요?” 펜 끝에 인주가 묻어 있다.':'“제 연락처는 제가 직접 줄 수 있죠?” 서류를 읽은 뒤 펜을 돌려줬다.'):secrets[day][l.hunters.includes(x)?0:1]))
 else if(kind==='gift'){p.gift=x;add('선물 포장 완료 · '+m.opts[x])}
 else if(kind==='open'){
 add(name(p.to)+'에게 전달한 선물 · '+scenes[24].opts[p.gift])
 if(q.to===p.id)add(name(q.id)+'의 선물 · '+scenes[24].opts[q.gift])
 if(j){
 const recipient=p.dates[p.to];recipient.trust+=2
 if(p.to===p.target)add('장터에서 쓴 이름이 이브에도 그대로다.')
 else add('선물은 그날의 선택이다. 지금 마음이 다른 건 어떻게 설명할까?')
 }else if(p.to===p.target){d.trust+=3;add('지금도 그날과 같은 마음이다.')}else{d.doubt+=2;add('테이블 위의 두 이름이 다르다.')}
 }else if(kind==='eve')add('계약을 포기한 사람 · '+l.quit.length+'명')
 else if(kind==='male'||kind==='female'){p[kind]=x;add('비밀 지목 · '+name(x))}
 else if(kind==='pledge'){p.pledge=x;add(m.opts[x])}
 else if(kind==='final'){p.end=finish(l,r);add('최종 선택 · '+name(x))}
 else add(clue(l,r,k)||m.opts[x])
 p.log.push(log.join('\n'))
 }
 l.answers={}
}
export function move(g:Game,r:R,op:string,val:string,ready:boolean){
 const l=g.love,p=l[r],q=l[other(r)],k=g.stage
 if(op==='chat'&&typeof val==='string'&&val.trim()){g.chat=[...g.chat.slice(-39),(name(p.id)==='혼자 돌아가기'?(r==='J'?'방장':'게스트'):name(p.id))+' · '+val.trim().slice(0,180)];return}
 if(k===-2&&op==='cast'){
 const n=Number(val)
 if(!all.includes(n)||n===q.id)return '이미 선택한 출연자야.'
 p.id=n;g.done=g.done.filter(v=>v!==r);return
 }
 if(!ready||g.done.includes(r))return
 if(k===-2&&op==='ready'&&p.id>=0){
 g.done.push(r)
 if(g.done.length===2){
 l.hunters=[true,false].map(m=>{const pool=npcs(l).filter(n=>(n<4)===m);return pool[crypto.getRandomValues(new Uint32Array(1))[0]%pool.length]})
 g.stage=0;g.done=[]
 }
 }else if(k>=0&&op==='choose'&&story[k]){
 let answer:Answer
 try{answer=JSON.parse(val)}catch{return '선택지를 확인해 줘.'}
 if(!answer||!choices(l,r,k).includes(answer.pick))return '선택지를 다시 확인해 줘.'
 if(story[k].kind==='duet'&&![0,1,2].includes(answer.guess??-1))return '상대의 답도 예상해 줘.'
 l.answers[r]={pick:answer.pick,guess:story[k].kind==='duet'?answer.guess:undefined,note:typeof answer.note==='string'?answer.note.trim().slice(0,140):''}
 g.done.push(r)
 if(g.done.length===2){resolve(l,k);g.stage++;g.done=[]}
 }
}
export function visibleLove(l:Love,r:R,k:number){
 const p=l[r],q=l[other(r)]
 return {scene:versionScene(l,r,k),id:p.id,guesses:p.guesses,peer:q.id,target:p.target,log:p.log,end:p.end,choices:choices(l,r,k),clue:clue(l,r,k),wins:l.wins,mine:l.answers[r],feel:p.dates.map(d=>({mood:p.journal&&d.doubt>=4?'서운함':p.journal&&d.doubt>=2?'신경 쓰이는 사이':d.doubt>=3?'조심스러움':total(d)>=20?'깊은 설렘':total(d)>=8?'두근거림':total(d)>0?'호기심':'아직 낯선 사이',trust:d.trust>=5?'단단한 신뢰':d.trust>1?'마음을 여는 중':'',heart:Math.min(5,Math.ceil(d.heart/4))})),after:p.end?q.end.split('\n\n').slice(0,2):[]}
}
export type LoveView=ReturnType<typeof visibleLove>
