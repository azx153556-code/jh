import {suspects,peer,type Role,type Evidence,type Puzzle,type Beat,type Scene,type SuspectId} from './snowfall-public'
import {caseSlots} from './snowfall-case'
const person=(id:string)=>suspects.find(x=>x.id===id)!
const actor=person(caseSlots.actor), witness=person(caseSlots.visitor)
export const solution={suspect:actor.id,motive:'과거의 부실 공사 은폐와 금전 요구',proof:'원본 거래 기록과 목격·출입기록의 일치'}
export const victim='백승환'
const codes=Object.fromEntries(suspects.map((s,i)=>[s.id,'R'+String(41+i)]))
const actorCode=codes[actor.id], witnessCode=codes[witness.id]
const chars=(s:string)=>s.split('')
const P=(title:string,description:string,kind:Puzzle['kind'],options:string[],answer:string[],hint:string,labels?:string[]):Puzzle=>({title,description,kind,options,answer,hint,labels})
const K=(title:string,description:string,answer:string,hint:string)=>P(title,description,'keypad',[],[answer],hint)
const C=(title:string,description:string,answer:string,hint:string)=>P(title,description,'cipher',[],[answer],hint)
const O=(title:string,description:string,options:string[],answer:string[],hint:string,kind:Puzzle['kind']='order')=>P(title,description,kind,options,answer,hint)
const M=(title:string,description:string,labels:string[],options:string[],answer:string[],hint:string)=>P(title,description,'match',options,answer,hint,labels)
const Q=(title:string,description:string,options:string[],answer:string,hint:string)=>P(title,description,'choice',options,[answer],hint)
type D=[string,string,string[],string?]
type R={photo:string,docs:D[],puzzle:Puzzle}
type Block={title:string,location:string,time:string,minutes:number,story:string[],frames:string[],amb:string|null,bgm:string|null,sfx:(string|undefined)[],goal:string,A:R,B:R}
const D=(title:string,body:string,lines:string[]=[],sfx='paper'):D=>[title,body,lines,sfx]
const blocks:Block[]=[
{title:'크리스마스이브',location:'호텔 로비',time:'19:40',minutes:5,story:[
'눈발이 굵어진다. 설원 그랜드 호텔의 입구에는 크리스마스 리스가 걸려 있다. 오늘 예약된 투숙객은 8명이다.',
'김나영: “지배인님, 산길 제설이 늦어진대요. 오늘 손님들은 전원 체크인했고, 객실 열쇠도 인계했습니다.”',
'오상철: “비상 발전기와 구내 무전기는 점검했습니다. 외부 회선이 불안하면 먼저 로비 전화부터 쓰세요.”',
'따뜻한 트리 불빛 아래, 현장 점검과 예약 대조를 시작한다. 아직은 평범한 크리스마스이브다.'
],frames:['exterior','p9','p10','lobby'],amb:null,bgm:'carol',sfx:['windgust',undefined,undefined,undefined],goal:'투숙 인원과 오늘의 행사 동선을 대조해 비상시 필요한 명단과 일정표를 완성한다.',
A:{photo:'desk',docs:[D('체크인 장부','예약 인원은 객실별로 기재되어 있다.',['202호 | 0명','203호 | 2명','302·304·305·306·307·401호 | 각 1명']),D('데스크 벨 안내','교대 시 비상 대피 명단에 쓸 투숙 인원과 사용 객실 수를 확인하라는 프런트 안내 메모가 있다. 인계 양식은 각각 두 자리다.',['투숙 인원 | 두 자리','사용 객실 수 | 두 자리'],'bell'),D('객실 카드 묶음','사용 중인 객실 카드 묶음이 7개 있다.',['203 / 302 / 304 / 305 / 306 / 307 / 401'],'key')],puzzle:K('당직 현황 확인','실제 투숙객 수와 사용 중인 객실 수를 장부·카드와 대조한 뒤 인계 양식에 각각 두 자리로 입력하라.','0807','투숙객 8명과 사용 객실 7개를 08, 07로 적습니다.')},
B:{photo:'lobby',docs:[D('트리 옆 행사표','트리 점등 시간은 오후 7시 45분이다. 손님이 로비에 모이는 첫 일정이다.',['트리 점등 | 19:45']),D('프런트 안내 카드','식당에 전달할 저녁 식사 시간 안내다.',['저녁 식사 | 20:00']),D('전화 옆 예약 확인','직원이 최종 확인한 선물 추첨 예약 시각이다.',['12월 24일 · 선물 추첨 | 21:00'],'phone')],puzzle:O('행사 동선 확인','세 안내 기록을 시각순으로 배열해 오늘 손님들이 어느 시점에 어디에 모일 예정인지 확인하라.',['선물 추첨','트리 점등','저녁 식사'],['트리 점등','저녁 식사','선물 추첨'],'세 기록의 시각을 비교해 가장 이른 일정부터 배치하세요.')}},
{title:'307호의 정적',location:'307호 앞 복도',time:'20:15',minutes:6,story:[
'복도에서 객실관리 담당 문지영이 달려온다. “307호 손님이 쓰러져 있어요. 방금 수건을 전해 드리려다 발견했어요.”',
'정혜원은 의사임을 밝히고 호텔 직원의 요청을 받아 응급 대응을 돕는다. 두 지배인은 즉시 112·119에 신고하고 통제선 밖으로 투숙객을 안내한다.',
'연결이 불안정하다. 신고 담당자는 호텔 위치와 상황을 접수했다는 사실을 확인해 준다. 폭설로 출동이 지연될 수 있다고 한다.',
'잠시 뒤 외부 전화가 끊긴다. 정혜원: “더는 제가 할 수 있는 처치가 없어요. 구급대가 확인할 때까지 이곳을 보존해야 합니다.”'
],frames:['p12','room307','deskphone','p4'],amb:'hall',bgm:null,sfx:['knock','door','phone','linecut'],goal:'신고와 응급 대응을 기록하고 출입 통제 범위를 확인한다.',
A:{photo:'corridor',docs:[D('307호 문','문지영이 최초 발견했다고 보고했다. 객실 안은 더 이상 들어가지 않는다.',['발견 | 20:15','객실 | 307호'],'door'),D('시각 기록','직원이 남긴 보고 시각은 20:15. 신고는 20:16에 접수되었다.',['20:15 발견','20:16 신고'],'tick'),D('복도 통제 기록','구급 요청과 안전 확보가 우선이고, 현장 보존은 응급 대응을 방해하지 않는 범위에서 한다.',['발견 → 응급 대응·신고 → 현장 보존'])],puzzle:O('사건 대응 순서','당직 책임 기록에 기록된 순서를 맞춰라.',['현장 보존','발견','응급 대응·신고'],['발견','응급 대응·신고','현장 보존'],'먼저 발견, 다음 응급 대응과 신고, 마지막 현장 보존.')},
B:{photo:'deskphone',docs:[D('신고 접수 메모','신고 위치와 시간은 전달되었다.',['20:16 | 112·119 접수 확인']),D('전화 상태','외부 회선이 20:18에 끊겼다. 구내 무전은 작동한다.',['20:18 | 외부 회선 불통'],'phone'),D('기록 규칙','접수부터 단절까지의 시각을 HHMM 형식으로 붙인다.',['접수 4자리 | 단절 4자리'],'paper')],puzzle:K('통화 장애 기록','신고 접수 및 외부 회선 단절 시각을 순서대로 입력하라.','20162018','20:16과 20:18을 붙이세요.')}},
{title:'눈 속의 호텔',location:'시설실·프런트',time:'20:30',minutes:5,story:[
'산길이 완전히 막혔다. 지배인들은 대피가 더 위험하다고 판단해 투숙객들에게 안전한 로비에서 대기하도록 요청한다.',
'오상철: “예비전원은 구내 조명과 기록장치에 들어옵니다. 외부 전화는 아직 안 됩니다. 발전기는 제가 관리하겠습니다.”',
'김나영: “손님들께 자발적인 확인을 부탁드렸어요. 강제로 방을 열거나 짐을 검사하지 않겠습니다.”',
'보안 담당은 기록의 복사본을 확보하고 운영 담당은 자발적으로 진술한 사람과 열람 동의 범위를 정리한다.'
],frames:['terrace','p10','p9','security'],amb:'utility',bgm:'tension',sfx:['windgust','hum','paper','keyboard'],goal:'통신 상태와 기록 열람 범위를 파악한다.',
A:{photo:'utility',docs:[D('설비 현황','예비전원은 비상등, 로컬 CCTV, 구내 무전에 공급된다.',['비상등 | 유지','CCTV | 유지','구내 무전 | 유지'],'hum'),D('외부 회선 기록','외부 전화는 통신선 단절로 불통이다.',['외부 전화 | 불통'],'radio'),D('점검 태그','점검 태그는 구내에서 작동하는 항목만 순서대로 적는다.',['조명 → 영상 → 무전 → 외부 전화'],'key')],puzzle:O('작동 장비 분류','작동하는 장비만 점검 태그 순서로 선택하라.',['외부 전화','구내 무전','비상등','CCTV'],['비상등','CCTV','구내 무전'],'기록에서 유지되는 세 장비의 순서를 확인하세요.')},
B:{photo:'deskphone',docs:[D('대기 안내','누구든 자발적으로 대기하고 진술할 수 있다.',['대피로 | 시설 담당 확인 중']),D('동의 범위','호텔 소유 기록 복사와 자발적으로 전달한 물품의 보관만 허용한다.',['호텔 기록 | 보존','개인 짐 | 동의 없이는 열람 금지']),D('확인표','현장 기록은 응급 조치를 끝낸 뒤 보존한다.',['투숙객 안전 | 우선'])],puzzle:M('기록 구분','업무 처리 범위를 각각 맞춰라.',['호텔 기록','개인 짐','투숙객'],['원본 보존','동의 필요','안전 우선'],['원본 보존','동의 필요','안전 우선'],'동의 범위와 대기 안내를 참조하세요.')}},
{title:'명단에 없는 카드',location:'프런트·보안실',time:'20:42',minutes:6,story:[
'김나영이 마감 장부를 들고 온다. “이상해요. 8명 예약인데 임시 방문증 하나가 따로 발급돼 있습니다.”',
'보안실 화면에는 폭설 속에서 후드를 쓴 사람이 호텔 옆문에 접근하는 장면이 남아 있다. 얼굴은 읽히지 않는다.',
'등록되지 않은 카드가 있었다는 사실만으로 그 사람을 범인이라고 단정할 수 없다.',
'두 지배인은 방문증의 발급 절차와 영상의 원본 시간을 비교하기로 한다.'
],frames:['p9','security','backdoor','desk'],amb:'office',bgm:'tension',sfx:['paper','static','windgust','key'],goal:'임시 방문증과 CCTV 시각 보정 규칙을 찾는다.',
A:{photo:'security',docs:[D('CCTV 모니터','저장 화면의 시계가 호텔 기준보다 4분 빠르다.',['표시 시각 20:13 | 기준 20:09'],'static'),D('시각 동기 메모','같은 순간 찍힌 로비 시계 사진을 두 시간 기준으로 확인했다.',['표시값에서 4분 빼기']),D('영상 이벤트 로그','후드 인물이 옆문에 찍힌 화면 시각.',['20:14 | 옆문 접근'],'keyboard')],puzzle:K('영상 원본 시각','옆문 영상 표기시각을 호텔 기준 HHMM으로 변환하라.','2010','20:14에서 4분을 빼세요.')},
B:{photo:'desk',docs:[D('임시카드 발급부','미등록 방문증 식별자는 방문 유형 V와 발급 순서 두 자리다.',['방문 | V','직원 | S']),D('카드 보관함','8번째 이후 임시 발급은 이번에 하나뿐이다.',['발급 순서 | 09'],'key'),D('담당자 메모','접두사와 발급 번호를 연결해 검색한다.',['검색 형식 | 영문+숫자 두 자리'])],puzzle:C('발급 번호 복원','임시 방문증의 검색 식별자를 복원하라.','V09','V와 09를 붙이세요.')}},
{title:'서로 다른 진술',location:'레스토랑·휴게 공간',time:'21:00',minutes:6,story:[
'장현수: “저녁 식사 뒤에는 주방을 정리했어요. 식당과 주방 기록은 공개할 수 있습니다.”',
'이준혁과 최아린은 함께 저녁을 먹었다고 진술한다. 두 사람은 예약을 공유하지만 서로를 대신해 진술하지는 않겠다고 한다.',
'윤태식: “복도에서 누군가 문을 두드리는 소리를 들었어요. 시각은 확신 못 합니다.”',
'사소한 진술 차이가 드러난다. 기억이 정확하지 않을 수도 있으니 시간 기록과 직접 관찰을 나누어 정리한다.'
],frames:['p11','p6','p5','restaurant'],amb:'dining',bgm:null,sfx:['cutlery','chair','knock','tick'],goal:'진술을 객관 자료와 구분해 교차 검증한다.',
A:{photo:'restaurant',docs:[D('식사 좌석표','식사 배치는 창가 203호, 벽쪽 304호, 중앙 305호였다.',['창가 | 203','벽쪽 | 304','중앙 | 305']),D('테이블 주문 기록','객실 번호와 주문 테이블을 대조할 수 있다.',['203 | T2','304 | T4','305 | T1'],'cutlery'),D('정산 기록','테이블 T1, T2, T4의 시간은 각 20:02, 20:04, 20:06이다.',['T1 | 20:02','T2 | 20:04','T4 | 20:06'])],puzzle:M('좌석 대조','객실별 식사 테이블을 연결하라.',['203호','304호','305호'],['T1','T2','T4'],['T2','T4','T1'],'주문 기록의 객실-테이블 대응을 참조하세요.')},
B:{photo:'meeting',docs:[D('윤태식 면담 카드','문 두드리는 소리를 들었다. 시각은 추정이다.',['직접 들음 | 두드림','시간 | 추정']),D('식사 전표','20:04의 주문 입력은 시스템이 기록했다.',['20:04 | 전표 시각']),D('좌석 옆 메모','동행자의 진술과 시스템 기록은 별개다.',['분류 | 직접 경험 / 추정 / 기계 기록'],'chair')],puzzle:M('진술 신뢰도 분류','정보의 성격을 맞춰라.',['문 두드림','들었다는 시각','주문 전표'],['직접 경험','추정','기계 기록'],['직접 경험','추정','기계 기록'],'직접 들은 소리와 시각 추정은 별개입니다.')}},
{title:'흔적의 방향',location:'서비스 통로·후문',time:'21:18',minutes:6,story:[
'문지영: “후문은 외부 손님이 잘 안 쓰는데, 오늘은 바닥이 젖어 있었어요.”',
'서비스 통로의 카트가 평소 위치에서 밀려 있다. 오래된 화물 통로와 후문은 호텔 도면에 연결되어 있다.',
'폭설에 젖은 흔적은 충분히 자연스럽다. 하지만 복도 기록과 출입 자료의 순서가 어긋난다.',
'시설 담당은 안전한 구역까지만 안내한다. 위험한 외부 통로에는 나가지 않고 남아 있는 사진을 보존한다.'
],frames:['p12','service','backdoor','utility'],amb:'service',bgm:'tension',sfx:['cart','footstep','door','windgust'],goal:'이동 가능 경로 및 사진 조각의 순서를 재구성한다.',
A:{photo:'service',docs:[D('층별 연결 도면','후문에서만 서비스 통로에 들어갈 수 있고, 그다음 직원 계단이 나온다.',['후문 — 서비스 통로 — 직원 계단 — 3층 복도']),D('차단 구역 표시','옥상과 주차장 쪽은 눈으로 폐쇄되었다.',['옥상 | 통행 불가','주차장 | 통행 불가']),D('카트 위치 기록','서비스 통로의 카트는 통행을 막지 않는 벽면에 위치했다.',['출발 | 후문','도착 | 3층 복도'],'cart')],puzzle:O('경로 재구성','후문에서 3층으로 연결되는 유일한 내부 경로를 순서대로 선택하라.',['옥상','3층 복도','직원 계단','후문','서비스 통로'],['후문','서비스 통로','직원 계단','3층 복도'],'복도 도면의 연결선을 따르세요.','map')},
B:{photo:'backdoor',docs:[D('후문 사진 조각','복구 작업 중 사진을 4등분한 복사본이다.',['왼쪽 위 | 상단 창','오른쪽 위 | 문틀']),D('바닥 흔적 사진','아랫부분에 젖은 바닥과 매트가 찍혔다.',['왼쪽 아래 | 바닥','오른쪽 아래 | 매트'],'footstep'),D('배치 규칙','상단 좌→우, 하단 좌→우로 읽는다.',['좌상 → 우상 → 좌하 → 우하'])],puzzle:O('사진 조각 복원','사진 조각을 원래 위치 순서대로 배치하라.',['매트','문틀','바닥','상단 창'],['상단 창','문틀','바닥','매트'],'상단 왼쪽부터 오른쪽, 하단 왼쪽부터 오른쪽.','tiles')}},
{title:'손님의 두 번째 이름',location:'기록실·객실 앞',time:'21:32',minutes:6,story:[
'서유진: “저는 여기에서 의뢰인과 만난 적이 있지만, 모든 손님을 아는 건 아닙니다. 사건과 무관한 개인정보는 보호해 주세요.”',
'한도윤: “풍경 사진을 찍으러 왔습니다. 제 사진 중 공용 복도에 찍힌 것은 제공하겠습니다.”',
'프런트의 임시 방문증에는 예약 명단과 일치하지 않는 표시가 있었다. 한 사람이 두 기록에 남았을 가능성이 생긴다.',
'지배인들은 투숙객이 동의해 제공한 자료와 호텔의 출입 원본을 대조한다. 아직 이름을 확정하지 않는다.'
],frames:['p2','p3','office','suite'],amb:'office',bgm:'piano',sfx:['chair','camera','paper','drawer'],goal:'중복 등록 기록의 연결 규칙을 분석한다.',
A:{photo:'office',docs:[D('발급 기록 사본','임시 번호와 객실 식별자는 다른 체계다.',['V09 | 별도 방문 목적','R 번호 | 기존 투숙객 식별자']),D('연결 확인서','V09는 기존 투숙객이 요청한 임시 등록이었다. 카드 사용만으로 본인을 확정하지 않는다.',['기존 투숙객 | 접두사 R','기록된 숫자 | '+String(Number(witnessCode.slice(1))+7)]),D('원본 열람 표지','임시 담당자가 개인정보 보호용으로 원래 숫자에 7을 더해 기록했다. 원래 숫자는 기록된 값에서 7을 빼고 두 자리로 적는다.',['접두사 R | 기록된 숫자 - 7'])],puzzle:C('중복 기록 식별자','가려진 숫자를 원래 값으로 복구해 내부 식별자를 입력하라.',witnessCode,'기록된 숫자에서 7을 빼고 앞에 R을 붙이세요.')},
B:{photo:'suite',docs:[D('자발적 제출 봉투','제출자는 개인적인 접촉이 있었다고 밝히며, 원본은 경찰에게 넘겨달라고 요청한다.',['봉투 ID | MEET']),D('사진 뒷면','옆문 사진에는 방문 목적을 알 수 있는 표지 일부만 있다.',['임시 방문 | 약속 확인'],'camera'),D('대조 분류표','서로 다른 카드 두 장이 곧 서로 다른 사람을 뜻하지는 않는다.',['입장 기록 | 개인 확인 추가 필요'])],puzzle:Q('기록 해석','현재 증거로 내릴 수 있는 판단은?',['임시 방문자는 반드시 범인','동일인 중복 등록 가능성','투숙객 모두 무관','실제로 유령이다'],'동일인 중복 등록 가능성','이름과 발급 번호가 1:1로 일치한다고 단정하지 마세요.')}},
{title:'누락된 7분',location:'보안실·직원 휴게실',time:'21:47',minutes:7,story:[
'보안실에서 모니터가 잠시 검게 꺼진다. 오상철: “전원 문제가 아니라 저장 파일 목록이 새로고침된 겁니다. 복사본은 남아 있어요.”',
'기준 시계에 맞춰 보면 발견 전 7분 분량의 영상이 목록에서 누락되어 있다.',
'직원들은 각자 본 일을 짧게 기록한다. 한 진술이 영상의 공백을 전부 설명하지 못한다.',
'지배인들은 카메라가 보지 못한 시간을 증언 하나로 채우지 않고, 독립된 기록 세 종류를 맞춰 본다.'
],frames:['security','p10','staff','corridor'],amb:'security',bgm:'tension',sfx:['static','keyboard','paper','footstep'],goal:'시간 공백을 수치와 독립 기록으로 좁힌다.',
A:{photo:'security',docs:[D('영상 구간 목록','호텔 기준 시각으로 보정된 목록.',['20:04 정상','20:05~20:11 누락','20:12 정상'],'static'),D('저장 목록 비교','날짜는 동일하다. 누락된 분은 05,06,07,08,09,10,11이다.',['시작 분 | 05','마지막 분 | 11']),D('분류판','누락 시작 분 두 자리, 누락된 분 수 두 자리, 복구 시작 분 두 자리를 붙인다.',['시작 | 개수 | 복구'])],puzzle:K('누락 구간 코드','누락 구간의 시작, 개수, 복구 시작 분을 연결하라.','050712','05~11은 양끝을 포함하여 7개입니다. 복구는 12분.')},
B:{photo:'staff',docs:[D('직원 업무표','시설 점검기록 20:07, 식당 주문 20:08, 후문 카드 20:10.',['시설 | 20:07','식당 | 20:08','후문 | 20:10']),D('기록 종류 메모','위 세 기록은 상호 독립적인 호텔 시스템에서 생겼다.',['시설 점검 | 장비','식당 주문 | 전표','후문 카드 | 출입']),D('지배인 검토지','빈 영상만 보고 발생 시각을 확정할 수 없다.',['다른 기록을 시간순으로 배열'])],puzzle:O('독립 기록 배열','기록의 시각을 기준으로 이른 항목부터 배열하라.',['후문 카드','시설 점검','식당 주문'],['시설 점검','식당 주문','후문 카드'],'20:07, 20:08, 20:10 순서.')}},
{title:'봉인된 거래 기록',location:'기록실·라운지',time:'22:02',minutes:7,story:[
'로비로 돌아온 손님 한 명이 자발적으로 맡긴 봉투가 프런트 금고에 들어가 있다. 표지에는 오래된 건설현장 자료라는 메모가 있다.',
'봉투에는 거래 사본과 익명의 확인서가 있다. 용의자의 개인 짐을 열어 얻은 자료가 아니다.',
'사업상의 분쟁이 있었을 가능성이 처음으로 드러난다. 그러나 거래의 당사자와 사건의 책임은 별개다.',
'기록의 일부가 다른 복사본과 겹친다. 번호와 문서의 일련번호를 대조해야 한다.'
],frames:['lounge','office','suite','desk'],amb:'office',bgm:'piano',sfx:['chair','drawer','paper','key'],goal:'금전 거래 기록과 이전 사건 날짜를 분리한다.',
A:{photo:'office',docs:[D('거래 사본','과거 부실 공사 관련 금전 요구가 기록된 문서다. 당사자는 익명 내부 ID로 가려져 있다.',['당사자 식별자 | '+actorCode,'문서 | TX-18']),D('접수 봉인표','기록을 보존할 때 문서 유형, 일련번호, 검증 숫자를 연결한다. 검증 숫자는 일련번호 두 숫자의 합의 일의 자리다.',['일련번호 | 18','검증 숫자 | 일의 자리']),D('보관 목록','같은 일련번호의 원본은 경찰에게 넘길 예정이다.',['원본 | 봉인됨'],'drawer')],puzzle:C('거래 문서 식별','문서 유형, 일련번호, 검증 숫자 한 자리를 합쳐 보존 등록하라.','TX189','1+8=9. TX, 18, 9를 연결하세요.')},
B:{photo:'evidence-table',docs:[D('공사 관련 자료','2019년 8월 3일 공사 보고서, 2019년 8월 9일 내부 점검, 2026년 12월 24일 면담 예정.',['2019.08.03 | 보고서','2019.08.09 | 점검']),D('면담 메모','2026년 12월 24일의 기록은 과거 공사의 재확인 목적이었다.',['2026.12.24 | 면담 예정']),D('연혁 표지','과거 보고, 점검, 현재 면담 순으로 원본을 분류한다.',['오래된 일부터'])],puzzle:O('과거 사건 연혁','기록이 만들어진 순서대로 배열하라.',['현재 면담','내부 점검','공사 보고서'],['공사 보고서','내부 점검','현재 면담'],'2019년 8월 3일, 9일, 2026년 12월 24일 순서.')}},
{title:'사라진 증언',location:'라운지·보관실',time:'22:20',minutes:6,story:[
'불이 한 차례 깜빡인다. 누군가 로비 벽의 안내판을 떨어뜨린다. 투숙객이 놀라지만 시설 담당이 전원을 안정시킨다.',
'한 사람이 불안한 얼굴로 추가 면담을 자청한다. 과거의 이름이 나오는 것이 두려웠다고 한다.',
'지배인들은 억지로 진술을 받아내지 않는다. 제공받은 자료를 기록하고 혼자 움직이지 않도록 부탁한다.',
'제출된 증언에는 직접 확인한 것과 추정이 섞여 있다. 둘을 분리해야 이후 결론이 성급해지지 않는다.'
],frames:['lobby','lounge','storage','p12'],amb:'storage',bgm:'tension',sfx:['clatter','chair','drawer','paper'],goal:'추가 증언과 물건의 소유·보관 기록을 구분한다.',
A:{photo:'storage',docs:[D('분실물 보관표','파란 코트는 분실물로 등록된 물건이다. 소유자를 확정할 수 없다.',['보관 ID | L07','소유자 | 미확인'],'cloth'),D('보관실 열쇠표','시설·객실관리 담당이 관리한다. 개별 열람은 호텔 정책에 따라 기록한다.',['출입 | 직원 동행'],'key'),D('물품 기록','후문 사진의 색상과 분실물 색상이 같아도 동일 물건이라는 증명은 아니다.',['색상 일치 | 참고만'])],puzzle:M('물적 증거 검토','세 가지 관찰을 자료의 효력과 연결하라.',['L07 등록','직원 동행','코트 색상 일치'],['소유자 미확인','출입 관리자 확인','독립 증거 필요'],['소유자 미확인','출입 관리자 확인','독립 증거 필요'],'보관번호는 사람의 소유권을 입증하지 않으며, 같은 색상은 참고 자료입니다.')},
B:{photo:'meeting',docs:[D('목격자 면담','목격자는 공용 공간에서 피해자와 다른 사람이 말다툼하는 것을 직접 보았다고 진술했다.',['상대 식별자 | '+actorCode,'진술자 | 별도 확인']),D('진술 제한 메모','목격자는 객실 내부 사건을 직접 보지 못했다.',['직접 관찰 | 말다툼','추정 | 사건 경위']),D('증언 대조 양식','관찰한 사실, 알지 못하는 사실, 추가 자료를 구분한다.',['사실 / 미확인 / 대조 필요'])],puzzle:M('목격 진술 분류','증언을 증거 유형으로 나누어라.',['공용 공간 말다툼','객실 내부 경위','상대 식별자'],['직접 관찰','미확인','기록 대조'],['직접 관찰','미확인','기록 대조'],'직접 보지 못한 정보는 확인되지 않았습니다.')}},
{title:'두 개의 기록',location:'회의실·보안실',time:'22:38',minutes:7,story:[
'창문을 흔드는 바람이 잦아들었다가 다시 거세진다. 두 지배인은 따로 확보한 자료를 한 테이블에 펼친다.',
'출입 원본, 거래 기록, 자발적 목격 기록에 반복되는 하나의 식별자가 있다. 각각의 자료가 같은 사람을 가리키는지 확인해야 한다.',
'한쪽 자료의 날짜가 다르다. 잘못 대조하면 관련 없는 투숙객을 범인으로 지목할 수 있다.',
'정답을 서두르지 않는다. 사건과 연결되는 자료만 골라 경찰에 전달할 목록을 만든다.'
],frames:['terrace','meeting','security','office'],amb:'office',bgm:'tension',sfx:['windgust','paper','static','drawer'],goal:'사건 시각 기록과 동기 기록의 신뢰 가능한 조합을 복구한다.',
A:{photo:'security',docs:[D('입실 원본 기록','20:12 이전에 복도에서 확인된 기록. 센서 기록과 영상은 서로 다른 장치에서 생성되었다.',['20:10 | 후문 V09','20:12 | 3층 식별 '+actorCode]),D('카드 대조 원본','여기서는 번호만 일치한다. 실제 신원은 프런트의 등록표와 대조해야 한다.',['3층 | '+actorCode]),D('자료 분류 규칙','같은 날 3층 기록만 선택한다.',['12월 24일 | 3층','12월 23일 | 지하'],'keyboard')],puzzle:C('3층 기록 식별','12월 24일 3층 기록의 식별자를 입력하라.',actorCode,'20:12의 3층 기록에 적힌 R 번호를 확인하세요.')},
B:{photo:'meeting',docs:[D('등록 식별자 표','당직 지배인에게 허용된 호텔 내부 ID 표.',['ID | 이름',...suspects.map(s=>codes[s.id]+' | '+s.name)]),D('거래 기록 비교','원본 봉투와 복사본에 동일한 거래 일련번호가 있다.',['TX18 | 2019년','TX81 | 다른 사업']),D('목격 자료 비교','목격은 당일 공용 공간 사건에 한정한다.',['당일 | 12월 24일','장소 | 공용 공간'])],puzzle:M('증거 출처 대조','자료 유형에 맞는 기록을 연결하라.',['거래 원본','목격 장소','신원 식별'],['내부 ID 표','공용 공간','TX18'],['TX18','공용 공간','내부 ID 표'],'동기 자료와 당일 목격 자료를 혼동하지 마세요.')}},
{title:'폭설 끝의 판단',location:'회의실·현관',time:'23:00',minutes:7,story:[
'멀리서 제설차가 움직이는 듯한 소리가 들린다. 프런트 전화에는 아직 신호가 없다.',
'두 지배인은 현재까지의 모든 사실을 다시 점검한다. 임시 등록자는 단지 명단이 다르게 기재된 사람일 수도 있다.',
'증거의 연결은 용의자의 동기와 사건 전후 이동을 설명하지만, 정확한 사인은 지배인들이 조사할 수 없다.',
'경찰에게 전달할 사실 목록을 완성한다. 두 사람의 추리 결과는 마지막에 각각 봉인한다.'
],frames:['exterior','meeting','backdoor','lobby'],amb:'wind',bgm:'piano',sfx:['windgust','paper','door','radio'],goal:'독립적인 기록 세 종류를 최종 제출용으로 분류한다.',
A:{photo:'meeting',docs:[D('보존 증거 목록','시간, 식별자, 원본 거래 기록의 세 유형을 각각 모았다.',['시간 | 출입 영상','식별자 | 내부 등록표','동기 | 거래 기록']),D('검토 기준','기록 번호의 일치만으로 직접 범행을 확정할 수 없다. 경찰이 현장과 진술을 추가 확인한다.',['관리자 판단 | 유력한 추정']),D('제출 서류','경찰에 전달하는 목록은 발생 시간, 관련 인물, 가능한 동기 순으로 정리한다.',['시간 → 인물 → 동기'])],puzzle:O('사건 인계 순서','제출 서류의 구성 순서대로 배열하라.',['가능한 동기','관련 인물','발생 시간'],['발생 시간','관련 인물','가능한 동기'],'시간, 인물, 동기입니다.')},
B:{photo:'deskphone',docs:[D('투숙객 안내','안전한 로비 대기 요청. 모든 사람의 신원과 사생활을 존중한다.',['외부 이동 | 제설 전 자제 요청']),D('경찰 출동 확인 기록','신고는 이미 접수되었다. 직접 체포하거나 추궁하지 않는다.',['현장 보존 | 계속']),D('동료와 최종 확인','서로 다른 판단이라도 각자 봉인할 수 있다.',['결론 | 경찰의 독립 수사에 전달'],'radio')],puzzle:M('최종 인계 대조','각 기록을 전달해야 하는 대상으로 연결하라.',['현장 기록·원본 자료','투숙객 안전 관련 요청','각 지배인의 개별 결론'],['경찰 증거 목록','로비 안전 관리','경찰 판단 참고'],['경찰 증거 목록','로비 안전 관리','경찰 판단 참고'],'원본과 추론은 분리하며 안전 안내는 호텔 업무입니다.')}}
]
/* The visual regions are calibrated against the actual photographs before publication. */
import {regions} from './snowfall-regions'
const toRole=(r:R,i:number,role:Role)=>({photo:r.photo,puzzle:r.puzzle,evidence:r.docs.map(([title,body,lines,sfx],j):Evidence=>({id:`c${i+1}-${role.toLowerCase()}-${j+1}`,title,body,lines,x:regions[r.photo][j][0],y:regions[r.photo][j][1],image:`c${i+1}-${role.toLowerCase()}-${j+1}`,sfx:sfx||'paper'}))})
// Every puzzle is an investigation with a concrete reason and a recorded outcome.
// Results contain no puzzle answers or culprit identity and are only exposed after solving.
const taskLinks:Record<Role,[string,string]>[]=[
 {A:['폭설에 대비해 실제 숙박 인원과 카드 발급 수를 확인한다. 대피 인원과 객실을 혼동하면 안 된다.','투숙 인원과 사용 객실 수가 확인되어 비상 대피 명단을 작성했다.'],B:['직원 교대 전에 공용 공간에 손님이 모이는 시간을 확인한다. 나중에 목격 진술을 대조할 기준이 된다.','점등·식사·추첨 예정 시각을 정리해 행사 동선 기록을 남겼다.']},
 {A:['응급 대응과 현장 보존이 뒤섞이지 않도록 실제 보고 순서를 남긴다.','발견과 신고, 현장 보존의 순서를 보고 기록에 남겼다.'],B:['신고가 접수된 뒤 회선이 끊겼는지 확인해야 출동을 기다릴 근거가 생긴다. 통화 기록 양식에 두 시각을 기록한다.','신고와 통신 두절의 시간 관계를 확인해 출동 요청이 전달되었음을 기록했다.']},
 {A:['외부와 연락이 끊긴 상태에서 안전 확보와 기록 보존에 사용할 수 있는 장비를 확인한다.','구내에서 사용할 수 있는 장비를 분류해 조사 범위를 확정했다.'],B:['직원이 확보할 수 있는 자료와 경찰·구급대가 판단할 내용을 구별해 현장을 훼손하지 않는다.','호텔이 보존할 기록과 외부 기관에 맡길 판단의 범위를 확인했다.']},
 {A:['영상과 객실 출입기록의 시계가 일치하는지 확인해 같은 사건을 다른 시각으로 오인하지 않는다. 보정한 시각으로 원본 영상을 찾는다.','영상 기록을 호텔 기준 시각과 대조할 수 있게 됐다.'],B:['기록에서 누락된 임시 방문증을 조회하기 위해 발급부와 보관함의 식별자를 복원한다.','임시 방문증의 조회 키를 확인했다. 발급 사실만으로 사용자를 단정하지 않는다.']},
 {A:['예정표가 아닌 실제 식사 기록을 대조해 누구를 어디에서 만날 수 있었는지 확인한다.','테이블 기록과 객실을 연결하여 식사 시간대 진술의 대조 자료를 확보했다.'],B:['직접 본 사실, 들은 이야기, 추정을 나누어 확인 가능한 진술만 다음 조사에 사용한다.','식사 시간대의 진술을 신뢰할 수 있는 범위별로 분류했다.']},
 {A:['실제 통로 도면으로 이동 가능한 경로인지 검토한다. 단순히 누가 보았다는 말만으로 판단하지 않는다.','통로와 계단이 연결되는 경로를 확인했다.'],B:['현장 사진 조각의 경계와 모양을 맞춰 원래 사진을 복원한다. 흔적의 위치를 도면과 비교할 수 있다.','사진을 복원해 흔적이 남은 위치를 확인했다.']},
 {A:['훼손된 식별번호를 복원해야 원본 발급 기록을 찾을 수 있다. 표지의 대조 규칙을 사용한다.','원본 발급 기록에 접근할 수 있는 식별번호를 복원했다.'],B:['서류상의 정보와 실제 신원을 혼동하지 않도록 현재 자료가 증명할 수 있는 범위를 판단한다.','기록으로 확인된 사실과 아직 확인이 필요한 사항을 분리했다.']},
 {A:['누락된 영상 구간을 특정해 경찰이 보존할 원본의 범위를 정확히 전달한다. 서버의 분류 양식에 맞춘다.','영상이 비어 있는 구간과 다시 기록되기 시작한 구간을 구분했다.'],B:['영상이 비어 있는 동안의 상황을 다른 자료의 시각으로 대조한다.','독립적인 기록을 시각순으로 정리해 빈 구간의 흐름을 확인했다.']},
 {A:['사본과 봉인표에서 원본 문서의 보관 번호를 복원하고, 제출할 자료가 같은 문서인지 확인한다.','원본 보관 기록을 찾아 사본의 출처를 확인할 수 있게 됐다.'],B:['문서가 실제로 작성된 순서를 맞춰 사건에 앞선 원인과 뒤늦게 생긴 결과를 구별한다.','사건에 관련된 문서의 작성 순서를 확정했다.']},
 {A:['실제 물적 흔적과 단순한 정황의 효력을 나눠 추측을 결정적 증거로 잘못 전달하지 않는다.','물적 증거의 범위와 추가 확인이 필요한 부분을 구분했다.'],B:['목격자가 직접 확인한 내용과 추정한 내용을 나눠 상반된 진술을 대조한다.','목격자의 진술 중 검증된 부분과 미확인 부분을 분리했다.']},
 {A:['상호 독립된 기록을 같은 날짜·층으로 조회하도록 보관 식별자를 복원한다.','동일한 날짜와 층의 원본 기록을 대조할 기준이 확인됐다.'],B:['각 기록의 출처가 독립적인지 검토하여 같은 정보를 여러 증거로 중복 계산하지 않는다.','기록별 출처를 대조해 최종 판단에 사용할 증거를 분리했다.']},
 {A:['경찰에 인계할 자료를 흐름에 맞춰 정리해 발견부터 현재까지의 근거를 재구성한다.','사건 대응과 조사 흐름을 인계용 기록으로 정리했다.'],B:['각 자료를 판단 권한이 있는 담당자에게 전달해 호텔 직원이 수사를 대신하지 않도록 한다.','기록별 인계 대상을 확인했다. 이제 각자 판단을 봉인할 수 있다.']}
]
const betweenScenes=[
 '',
 '당직 명단과 행사 일정표를 정리한 뒤 식사 시간이 시작됐다. 잠시 후 객실관리팀에서 급히 연락이 온다.',
 '신고 접수 사실과 대응 순서를 기록했다. 이제 출동을 기다리며 사람들을 안전하게 보호하고 사용할 수 있는 장비를 확인해야 한다.',
 '안전 점검을 마쳤다. 직원이 보관한 원본 기록을 지키면서 출입과 영상의 시간 차이를 대조하기로 한다.',
 '카드 발급 여부와 영상 시각은 확인했다. 그러나 그 기록만으로 카드 사용자를 확정할 수 없다. 실제 식사 자리와 목격 진술을 확인하자.',
 '식사 기록과 진술을 나누어 정리했다. 이제 진술에 등장하는 동선이 실제 호텔 구조에서 가능한지 살펴본다.',
 '통로의 구조와 사진 속 흔적을 확인했다. 이동 경로와 신원은 별개의 문제이므로 발급 기록을 대조해야 한다.',
 '신원 자료가 증명하는 범위를 확인했다. 아직 시간표에는 빈 구간이 남아 있다. 그 시간을 다른 기록과 비교한다.',
 '영상의 누락 구간과 독립적인 기록의 시간 순서를 확인했다. 남은 서류도 출처와 작성 시점을 대조해야 한다.',
 '거래 기록의 작성 시점과 출처를 대조했다. 서류만으로 개인의 행동을 단정하지 않고 현장의 관찰과 진술을 확인하기로 한다.',
 '증언과 물적 증거를 분리했다. 최종 판단 전, 서로 독립된 기록이 동일한 사건을 가리키는지 마지막으로 확인하자.',
 '기록의 출처를 대조했다. 각자 확보한 자료를 정리해 경찰에 전달할 보고를 준비한다.'
]
// The first encounter happens during pre-dinner lobby greetings, after check-in.
const welcome:[string,string][]=[
 ['portrait-a','강태준 — 총괄 지배인. 크리스마스이브 당직을 맡아 시설과 안전을 확인한다. “오늘은 손님들이 편하게 쉬고 가셨으면 좋겠네요.”'],
 ['portrait-b','한서윤 — 운영 지배인. 프런트와 고객 기록을 맡는다. “행사 일정이랑 객실 명단부터 맞춰 볼게요.”'],
 ['p1','백승환: “307호입니다. 저녁 식사 시간만 알려 주시면 됩니다.”'],
 ['p2','서유진: “변호사 서유진입니다. 산길 상황이 바뀌면 프런트에서 알려 주세요.”'],
 ['p3','한도윤: “사진을 찍으러 왔어요. 로비 트리가 멋지네요.”'],
 ['p4','정혜원: “정혜원입니다. 모처럼 쉬는 날이라 조용히 보내려고요.”'],
 ['p5','윤태식: “소설을 쓰는 윤태식입니다. 눈 오는 밤엔 여기가 참 좋군요.”'],
 ['p6','이준혁: “203호 이준혁입니다. 같이 온 사람은 여기 있어요.”'],
 ['p7','최아린: “최아린이에요. 저녁 식사는 이쪽에서 하면 되나요?”'],
 ['p8','박재문: “306호입니다. 따뜻한 물 한 잔 부탁드려도 될까요?”'],
 ['p11','장현수: “주방의 장현수입니다. 저녁은 예정대로 준비하겠습니다.”'],
 ['p12','문지영: “객실 정리는 모두 끝냈습니다. 추가 수건이 필요하시면 말씀해 주세요.”']
]
export const SCENES:Scene[]=blocks.map((b,i)=>({title:b.title,location:b.location,time:b.time,minutes:b.minutes,story:i===0?[b.story[0],...welcome.slice(0,2).map(x=>x[1]),...b.story.slice(1,3),...welcome.slice(2).map(x=>x[1]),'두 지배인은 손님들이 저녁 식사를 기다리는 동안 당직 명단과 행사 일정부터 대조하기로 한다.']: [betweenScenes[i],...b.story],photo:b.frames[0],goal:b.goal,amb:b.amb,bgm:b.bgm,roles:{A:toRole(b.A,i,'A'),B:toRole(b.B,i,'B')}}))
const storyAudio: [string|null,string|null,string|null][][]=[[["wind",null,"windgust"],[null,"carol",null],[null,"carol",null],[null,"carol",null]],[["hall",null,"footstep"],[null,null,null],["office",null,"phone"],[null,null,"linecut"]],[["wind",null,"windgust"],["utility",null,null],[null,null,null],["security",null,"keyboard"]],[["office",null,"paper"],["security",null,null],["security",null,null],["office","tension",null]],[["dining",null,null],["dining",null,null],["dining",null,null],["dining",null,null]],[["service",null,null],["service",null,null],["service",null,null],["utility",null,null]],[["office",null,null],["office",null,null],["office","piano",null],["office","piano",null]],[["security",null,"static"],["security",null,null],[null,null,null],["hall","tension",null]],[[null,null,null],["office",null,null],["office","piano",null],["office","piano",null]],[[null,null,"clatter"],[null,null,null],["storage",null,null],[null,null,null]],[["windowwind",null,null],["office","tension",null],["security",null,null],["office",null,null]],[["wind",null,"plow"],["office","piano",null],["service",null,null],[null,"piano",null]]]
for(const [i,scene] of SCENES.entries())for(const role of ['A','B'] as const){
 const [purpose,result]=taskLinks[i][role]
 Object.assign(scene.roles[role].puzzle,{purpose,result})
}
const calm=(photo:string):Beat=>({photo,amb:null,bgm:'carol'})
// Explicit portrait frames per speaker. Never attach a guilty expression or a special
// reaction to any individual based on the hidden case identity.
const speakingFrames:Record<number,Record<number,string>>={
 1:{0:'p12-worried',1:'room307',3:'p4-worried'},
 2:{1:'p10-worried',2:'p9-worried'},
 3:{0:'p9-worried'},
 4:{0:'p11-worried',1:'p6-worried',2:'p5-worried'},
 5:{0:'p12-worried'},
 6:{0:'p2-worried',1:'p3-worried'},
 7:{0:'p10-worried',1:'security'},
 9:{3:'p12-worried'}
}
export const STORY_BEATS:Beat[][]=blocks.map((b,stage)=>{
 const base=b.frames.map((photo,i)=>{const [amb,bgm,fx]=storyAudio[stage][i];return {photo:speakingFrames[stage]?.[i]??photo,amb,bgm,sfx:fx??undefined}})
 if(stage===0)return [base[0],...welcome.slice(0,2).map(x=>calm(x[0])),...base.slice(1,3),...welcome.slice(2).map(x=>calm(x[0])),calm('lobby')]
 // Transition context belongs to the actual room, not an unrelated character portrait.
 const place=b.A.photo
 return [{photo:place,amb:storyAudio[stage][0][0],bgm:null},...base]
})
const responses:Record<string,string[]>={
g1:['307호 투숙객. 응급 대응 이후 현장은 통제 중입니다.'],
g2:['업무상 접촉은 있었지만 사건의 책임과 동일시하지 말아 주세요.','제공한 자료는 경찰에게 원본으로 전달해 주세요.'],
g3:['설경을 찍었습니다. 공용 공간 사진만 제공할 수 있어요.','카메라의 시간 표시는 호텔 기록과 대조해 주세요.'],
g4:['환자 응급 대응을 도왔습니다. 정확한 사인은 제가 판단할 수 없습니다.'],
g5:['문 두드리는 소리를 들었지만 정확한 시각은 모르겠어요.','추정과 직접 들은 것을 나눠 기록해 주세요.'],
g6:['저녁에는 함께 식사했습니다. 제 진술은 제가 직접 하겠습니다.'],
g7:['식사를 함께 했지만 그 이후 동선은 따로 확인해 주세요.'],
g8:['과거 현장에 관해 질문이 있다면 제가 아는 범위만 말하겠습니다.'],
s1:['방문증이 하나 별도로 발급돼 있습니다.','원본 발급 장부를 보관했습니다.'],
s2:['예비전원은 정상입니다. 외부 회선이 복구되면 알려 드리겠습니다.'],
s3:['식당 주문 기록을 제공했습니다. 주방 업무는 계속하고 있습니다.'],
s4:['수건을 전해 드리려다가 처음 발견했습니다.','분실물 보관표는 제게 있지만 소유자는 모릅니다.']
}
export function interview(id:SuspectId,stage:number,rank:string):string{
 const list=responses[id];if(id==='g1'&&stage>0)return list[0];
 return rank==='높음'&&stage>=4?list[1]||list[0]+' 지금 아는 것은 여기까지입니다.':list[0]
}
export function resolution(conclusions:Record<Role,{suspect:string,motive:string,proof:string}|null>){
 const score=(r:Role)=>{const x=conclusions[r];return x?Number(x.suspect===solution.suspect)+Number(x.motive===solution.motive)+Number(x.proof===solution.proof):0}
 const a=score('A'),b=score('B')
 return {title:a===3&&b===3?'두 사람의 정확한 추리':a===3||b===3?'엇갈린 판단, 정확한 단서':a+b>=3?'일부는 맞았던 추리':'경찰이 복원한 진실',score:{A:a,B:b}}
}
export const policeStory=(c:Record<Role,{suspect:string,motive:string,proof:string}|null>)=>[
'12월 25일 새벽. 제설 차량을 따라 경찰과 구급대가 도착한다. 두 지배인은 현장 보존 기록과 자발적 진술·원본 사본을 접수 담당자에게 인계한다. 구급대가 피해자의 사망을 확인한다.',
'며칠 뒤, 경찰은 독립적으로 확보한 수사 자료와 감식 결과를 대조해 '+actor.name+'의 범행 혐의를 확인했다. 피해자가 2019년 부실 공사 자료를 숨기고 관련자에게 침묵을 대가로 금전을 요구해 온 사실도 확인된다. 사건 당일 두 사람은 관련 자료를 두고 만나기로 했고, 갈등 끝에 피해자가 숨지는 사건이 발생했다.',
'거래 문서 TX18, 사건 당일 3층 출입 기록, 공용 공간의 목격 자료는 모두 같은 식별자로 이어졌다. 경찰은 원본 영상의 오류 로그를 확인했다. 누락 구간은 노후 저장 장치의 오작동이었으며 범행 자체의 증거는 아니었다. 추가 감식과 당사자의 진술로 객실에서 발생한 사건의 책임을 확인했다.',
'별도 방문증 V09는 '+witness.name+'이 개인적인 약속 때문에 요청한 중복 발급 기록이었다. 후드 인물은 그 임시 방문증으로 입장한 사람이었다. 명단과 다른 표기는 등록 방식의 차이였으며 범행을 입증하지 않았다. 그 기록은 용의자 추리에서 배제되었다.',
'경찰이 도착한 12월 25일 아침으로 돌아간다. 호텔 앞 도로가 열리고 투숙객들은 경찰 안내에 따라 귀가한다. 호텔은 사건 객실의 운영을 중단하고 수사에 협조한다.',
'강태준과 한서윤은 각자의 추리 기록을 확인한다. '+resolution(c).title+'. 사람을 의심하는 것과 증거로 사실을 확인하는 것은 다르다는 것을 두 사람은 잊지 않는다.'
]
export const END_BEATS:Beat[]=[{photo:'police',amb:null,bgm:null},{photo:'meeting',amb:null,bgm:'closing'},{photo:'security',amb:'security',bgm:'closing'},{photo:'backdoor',amb:null,bgm:'closing'},{photo:'dawn',amb:'wind',bgm:'closing'},{photo:'lobby',amb:null,bgm:'closing'}]

const roleInvestigationAudio:Record<Role,(string|null)[]>={A:[null,'hall','utility','security','dining','service','office','security','office','storage','security','office'],B:[null,'office','office','office','office','service','office',null,'office','office','office','office']}
export const investigationBeat=(stage:number,role:Role):Beat=>({photo:SCENES[stage].roles[role].photo,amb:roleInvestigationAudio[role][stage],bgm:stage===0?'carol':stage===11?'piano':null})
const evidenceCues:Record<Role,(string|null)[][]>={A:[[null,null,null],[null,null,'paper'],[null,null,null],[null,'paper','keyboard'],['paper','paper','paper'],['paper','paper',null],['paper','paper','paper'],[null,'paper','paper'],['paper','paper','paper'],['paper',null,'paper'],['paper','paper','paper'],['paper','paper','paper']],B:[[null,null,null],['paper',null,'paper'],['paper','paper','paper'],['paper',null,'paper'],['paper','paper','paper'],[null,null,'paper'],['paper',null,'paper'],['paper','paper','paper'],['paper','paper','paper'],['paper','paper','paper'],['paper','paper','paper'],['paper','paper','paper']]}
for(const [stage,ch] of SCENES.entries())for(const role of ['A','B'] as const)for(const [j,e] of ch.roles[role].evidence.entries())e.sfx=evidenceCues[role][stage][j]
