import {regions} from './snowfall-regions'
import {motives,proofs,type Role,type Evidence,type Puzzle,type Beat,type Scene,type SuspectId} from './echo-public'
export const SCENES:Scene[]=[],STORY_BEATS:Beat[][]=[]
type Row=[string,string,string?]
function side(n:number,r:Role,photo:string,docs:Row[],title:string,description:string,kind:Puzzle['kind'],answer:string[],hint:string,options:string[]=[]){
 const evidence=docs.map(([title,body,sfx],j):Evidence=>({id:'e'+n+r+j,title,body,lines:[],image:'c'+n+'-'+r.toLowerCase()+'-'+(j+1),x:regions[photo][j][0],y:regions[photo][j][1],sfx:sfx||null}))
 return {photo,evidence,puzzle:{title,description,kind,answer,hint,options}}
}
type Line=[string,string,string?,string?,string?]
function chapter(title:string,location:string,time:string,goal:string,lines:Line[],A:ReturnType<typeof side>,B:ReturnType<typeof side>){
 SCENES.push({title,location,time,goal,story:lines.map(l=>l[1]),photo:lines[0][0],minutes:5,amb:null,bgm:null,roles:{A,B}})
 STORY_BEATS.push(lines.map(([photo,,amb,bgm,sfx])=>({photo,amb:amb||null,bgm:bgm||null,sfx})))
}
chapter('마지막 인사','호텔 로비','21:07','마지막으로 하은을 본 시각과 무대의 소리가 어디서 왔는지 확인한다.',[
['terrace','12월 29일, 강원도 설원 그랜드 호텔. 두 지배인 강태준과 한서윤은 자선 공연의 마지막 순서를 맡았다.','wind'],
['p7','7분 전, 류하은이 마이크를 내려놓으며 말했다. “오늘은 앙코르 대신 꼭 드릴 말씀이 있어요. 후원자분들, 잠깐만 기다려 주세요.”',undefined,'piano'],
['p9','지금, 프런트에서 김나영이 시계를 가리킨다. “9시 정각이었어요. 전화 한 통 받고 하은 씨가 직원 통로로 들어갔어요.”','office'],
['lobby','그때 하은의 곡 전주가 로비에 울린다. 무대는 비어 있다. 첫 음 직전, 데스크 벨이 유난히 또렷하게 한 번 울린다.',undefined,'','echo-replay'],
['p3-worried','“이상하네요. 이건 오후 리허설 때 들어간 소린데요. 방금 누가 재생을 예약해 둔 거죠?”'],
['desk','데스크에 맡긴 하은의 휴대폰이 울린다. 통로를 살피러 간 직원이 무전으로 다급하게 말한다. “통로 끝에서 살려 달라는 소리가 나요!” 서윤이 즉시 경찰에 신고한다.','office','', 'phone']
],side(1,'A','desk',[
['근무 장부','오후 9시 정각. 하은 씨가 전화기를 돌려주고 직원 통로로 들어감.','paper'],
['데스크 벨','리허설 녹음에 한 번 들어갔다. 본 공연 때는 울리지 않았다.','bell'],
['출입 카드','직원 통로 영상은 입장한 분부터 조회할 수 있다. 호텔 시각을 24시간제로 입력한다.','key']
],'영상 검색','하은이 통로로 들어간 호텔 시각을 네 자리로 입력한다.','keypad',['2100'],'오후 9시는 21시다.'),
side(1,'B','lobby',[
['트리 옆 공연표','오후 리허설 때 녹음한 곡은 한 곡뿐이다. 제목은 첫눈.','paper'],
['프런트 벨','나영은 벨에서 손을 뗀 채였다. 그런데 첫눈이 흐르기 직전, 같은 벨 소리가 스피커에서 들렸다.'],
['로비 전화','음향 기사에게 확인했다. 무대 마이크는 20시 58분부터 꺼져 있었다.','phone']
],'빈 무대','수색팀에 전할 사실을 고른다.','choice',['리허설 녹음이 재생됐다'],'마이크 상태와 벨소리를 함께 보자.',['하은이 로비에서 노래했다','리허설 녹음이 재생됐다','공연이 취소됐다']))
chapter('눈 위의 발자국','직원 통로와 후문','21:11','후문을 확인하고 시설팀에 수색 경로를 보낸다.',[
['service','통로 안쪽에서 쇠붙이 부딪치는 소리가 들린다. 세 번 치고 잠시 멈췄다가, 다시 세 번.','service','','echo-cup'],
['p5-worried','“밖으로 나갔을 겁니다. 후문 앞에 발자국이 있던데요.”'],
['backdoor','강태준이 창에 손전등을 비춘다. 발자국은 한 줄뿐이다. 눈이 쌓이지 않은 쪽을 보니 방향이 보인다.','windowwind'],
['portrait-b','“잠깐만요. 문 안쪽에서도 소리가 나요. 시설팀은 제가 부를게요.”','service','','radio']
],side(6,'A','service',[
['통로 도면','현재 위치에서 갈림길까지는 직선이다. 갈림길 왼쪽은 후문, 오른쪽은 세탁실이다.','paper'],
['층별 배치도','세탁실 안쪽에만 방음 자재를 보관하는 창고가 있다.','paper'],
['세탁 카트','카트를 치우자 창고 쪽에서 다시 금속을 두드리는 소리가 난다.','cart']
],'수색 동선','현재 위치를 제외하고 소리가 나는 창고까지 세 곳을 순서대로 누른다.','map',['갈림길','세탁실','창고'],'후문 쪽으로 가면 세탁실에 닿지 않는다.',['세탁실','후문','창고','갈림길']),
side(6,'B','backdoor',[
['상단 창','눈 위의 신발 앞코가 모두 호텔 쪽을 향한다.'],
['젖은 바닥','젖은 자국은 문에서 실내 쪽으로 갈수록 옅어진다.'],
['후문 잠금장치','20시 46분에 한 차례 열렸다. 이후 개방 기록은 없다. 센서 점검은 21시 10분에 정상으로 끝났다.','key']
],'방향 판독','발자국을 근거로 밖을 수색하자는 말에 어떻게 답할까?','choice',['실종 전에 들어온 흔적이다'],'앞코 방향과 마지막 개방 시각을 대조한다.',['실종 후 나간 흔적이다','실종 전에 들어온 흔적이다','나갔다가 다시 들어왔다']))
chapter('안에서 열리지 않는 문','보안실과 직원 휴게실','21:16','구조 직전의 영상과 가짜 호출에 사용된 내선을 대조한다.',[
['storage','시설팀이 바깥 빗장을 풀자 하은이 쇠컵을 든 채 주저앉아 있다. 서윤이 곁을 지키고, 직원이 구급대를 부른다.','storage','','door'],
['p7-worried','“시설팀이라고 했어요. 후원 물품이 물에 젖었다고, 직접 확인해 달라고요. 들어가자마자 문이 닫혔어요.”'],
['p2-worried','“저는 하은이랑 계약 문제로 다퉜어요. 그래도 아이를 가두다니요. 그 시간엔 음향실에 있었어요.”'],
['security','통로 영상에는 창고에서 돌아오는 사람이 찍혔다. 녹화기 시계가 로비 시계와 다르다.','security','','keyboard']
],side(8,'A','security',[
['영상 모니터','하은이 통로에 들어서는 장면의 표시 시각은 21시 04분. 실제 시각은 21시 정각이다.'],
['교대 기록','녹화기 시계는 근무 내내 같은 만큼 빨랐다.','paper'],
['교대 일지 옆 펜','펜으로 적어 둔 영상 시각은 21시 07분. 누군가 창고 밖에서 빗장을 건 순간이다.','keyboard']
],'원본 영상 보존','빗장을 건 순간의 실제 호텔 시각을 네 자리로 입력해 해당 구간을 보존한다.','keypad',['2103'],'녹화기가 빠른 만큼 표시 시각에서 뺀다.'),
side(8,'B','staff',[
['내선 담당표','시설팀 F, 음향실 S, 후원회 대기실 H. 알파벳은 발신 구역을 뜻한다.','paper'],
['근무 게시판','프런트로 걸려 온 전화는 후원회 대기실의 두 번째 전화기에서 발신됐다.'],
['열쇠 옆 내선표','발신 기록은 구역 한 글자 뒤에 두 자리 기기 번호를 붙여 찾는다. 첫 기기는 01이다.']
],'가짜 호출','시설팀을 사칭한 전화의 발신 기기 코드를 입력한다.','cipher',['H02'],'후원회 구역 문자 뒤에 02를 붙인다.'))
chapter('약속된 일곱 분','사무실과 대기실','21:28','하은이 공개하려던 자료와 자동 재생 기록을 복원한다. 두 시점의 단서를 공유하자.',[
['suite','하은이 자신의 대기실에 둔 봉투를 가져와 달라고 한다. 봉투 앞에 ‘앙코르 전에 개봉’이라고 적혀 있다.','office','','paper'],
['p3-worried','“예약은 어제 걸렸어요. 공연 중단 시 쓸 예비 음원이라길래 기능만 알려 드렸죠.”'],
['p9-worried','“후원회장님은 8시 46분에 후문으로 들어오셨어요. 제가 바로 앞에서 우산을 받아 드렸거든요.”'],
['office','경찰이 도착했다. 두 지배인은 하은의 동의를 받아 자료를 펼친다. 같은 영수증 번호가 두 장에 찍혀 있다.','office','tension']
],side(7,'A','office',[
['업무 서류','20시 59분에 H02에서 프런트로 전화가 왔다. 대기실 앞 공용 전화기 영상에는 남도경 혼자 수화기를 들고 있다.','paper'],
['노트북','21시 03분 통로 원본에 남도경이 빗장을 거는 얼굴과 손이 함께 찍혔다.','keyboard'],
['금고 속 예약 출력물','어제 후원회장 계정으로 등록된 자동 재생이 오늘 21시 07분에 실행됐다.','paper']
],'사건 재구성','오늘 일어난 세 사건을 시간순으로 배열한다. 예약 등록 시점과 실행 시점을 구분한다.','order',['전화','빗장','녹음 재생'],'어제 걸어 둔 예약은 오늘 21시 07분에 실행됐다.',['녹음 재생','전화','빗장']),
side(7,'B','suite',[
['봉인 봉투','후원회가 발표한 지급 명세. 수령인은 아동센터, 금액은 800만 원.','paper'],
['사진 자료','같은 번호의 실제 이체 확인증. 입금 계좌는 남도경 개인 명의다. 센터는 돈을 받지 못했다.','camera'],
['자료 가방','하은의 공연 원고에는 “앙코르 직전 이 두 장을 공개하겠습니다”라고 쓰여 있다. 남도경도 전날 원고를 받았다.','drawer']
],'발표의 핵심','두 문서가 서로 다르게 기록한 항목을 고른다.','choice',['돈을 받은 사람'],'발표된 수령인과 실제 계좌 명의를 대조한다.',['영수증 번호','돈을 받은 사람','공연 날짜']))
export const investigationBeat=(i:number,r:Role):Beat=>({photo:SCENES[i].roles[r].photo,amb:[[null,null],['service','windowwind'],['security','office'],['office',null]][i][r==='A'?0:1],bgm:i===0?'piano':null})
export function interview(id:SuspectId,i:number,r:string){
const more=i>=3&&r==='높음'
return ({g1:'구조 후 안정을 취하고 있다.',g2:more?'이적 협의는 끝났어요. 원고에 이체증이 들어 있는 건 저도 오늘 알았어요.':'음향실에서 건우 씨와 함께 있었어요.',g3:more?'예비 음원 예약 기능을 물어본 분은 후원회장님이었어요.':'제가 녹음한 파일이 맞아요. 예약은 제가 걸지 않았어요.',g4:more?'그 돈은 잠시 맡아 둔 겁니다. 내일 돌려놓으려고 했어요.':'발자국을 보고 짐작했을 뿐이에요.',g5:more?'후원회장님이 후문으로 들어오는 걸 봤어요.':'하은 씨에게 전화를 바꿔 준 게 저예요.'})[id]}
export const solution={suspect:'g4',motive:motives[1],proof:proofs[2]}
type Verdict=Record<Role,{suspect:string,motive:string,proof:string}|null>
export function resolution(c:Verdict){const score=(r:Role)=>Number(c[r]?.suspect===solution.suspect)+Number(c[r]?.motive===solution.motive)+Number(c[r]?.proof===solution.proof)
const A=score('A'),B=score('B');return {title:A+B===6?'두 사람이 밝혀낸 진실':'녹음 뒤에 숨은 진실',score:{A,B}}}
export const policeStory=(c:Verdict)=>[
'경찰은 두 지배인의 자료와 원본 영상을 대조했다. 빗장을 걸고 시설팀을 사칭한 사람은 후원회장 남도경이었다.',
'그는 후원금 800만 원을 개인 계좌로 빼돌렸다. 전날 하은의 원고를 읽고, 폭로가 예정된 앙코르를 녹음으로 대신할 계획을 세웠다.',
'9시 정각, 하은은 데스크에 휴대폰을 두고 통로에 들어갔다. 3분 뒤 창고에 갇혔다. 7분에 노래가 시작되면 모두가 하은이 무대 뒤에서 노래한다고 믿을 줄 알았다.',
'하지만 녹음에 섞인 데스크 벨이 그를 배신했다. 밖으로 이어진다던 발자국도 그가 일찍 호텔에 들어오며 남긴 것이었다. 두 지배인이 들은 세 번의 소리는 하은이 쇠컵으로 보낸 구조 신호였다.',
'경찰은 남도경을 연행했다. 기획사 대표와 음향 기사의 동선은 음향실 영상으로 확인됐다. 후원회는 수사 후 피해액을 돌려받아 센터에 전달했다.',
'다음 겨울, 하은은 같은 로비에 섰다. “이번엔 제가 직접 부를게요.” 나영이 벨을 한 번 울렸다. 하은이 웃으며 첫 음을 잡았다.']
export const END_BEATS:Beat[]=['police','evidence-table','service','desk','dawn','p7'].map((photo,i)=>({photo,amb:null,bgm:i>3?'closing':null,sfx:i===5?'bell':undefined}))
