export type Role='A'|'B'
export const roles={A:{name:'강태준',task:'총괄 지배인 · 시설 및 보안',photo:'portrait-a'},B:{name:'한서윤',task:'운영 지배인 · 고객 및 기록',photo:'portrait-b'}}
export const peer=(r:Role):Role=>r==='A'?'B':'A'
export type Evidence={id:string,title:string,x:number,y:number,body:string,lines:string[],image:string,sfx:string|null,scare?:boolean}
export type Puzzle={title:string,description:string,kind:'keypad'|'cipher'|'order'|'choice'|'switch'|'match'|'map'|'tiles',options:string[],answer:string[],hint:string,labels?:string[],purpose?:string,result?:string}
export type Beat={photo:string,amb:string|null,bgm:string|null,sfx?:string}
export type Scene={title:string,location:string,time:string,photo:string,minutes:number,story:string[],goal:string,amb:string|null,bgm:string|null,roles:Record<Role,{photo:string,evidence:Evidence[],puzzle:Puzzle}>}
export const INTRO=['2026년 12월 24일. 강원도 산골의 가상 호텔, 설원 그랜드 호텔. 두 지배인은 크리스마스이브 만실 영업을 준비한다.','폭설로 산길이 끊기고, 뜻밖의 사건이 벌어진다. 경찰이 도착하기 전까지 투숙객의 안전을 지키며 서로 다른 기록을 대조하라.','모든 인물과 사건은 허구입니다. 강태준과 한서윤은 경찰이 아닌 호텔 책임자입니다.']
export const suspects=[
{id:'g1',name:'백승환',detail:'52세 · 건설회사 대표 · 307호',photo:'p1'},
{id:'g2',name:'서유진',detail:'39세 · 변호사 · 305호',photo:'p2'},
{id:'g3',name:'한도윤',detail:'32세 · 사진작가 · 302호',photo:'p3'},
{id:'g4',name:'정혜원',detail:'43세 · 의사 · 401호',photo:'p4'},
{id:'g5',name:'윤태식',detail:'46세 · 소설가 · 304호',photo:'p5'},
{id:'g6',name:'이준혁',detail:'29세 · 회사원 · 203호',photo:'p6'},
{id:'g7',name:'최아린',detail:'28세 · 디자이너 · 203호',photo:'p7'},
{id:'g8',name:'박재문',detail:'49세 · 전직 현장 관리자 · 306호',photo:'p8'},
{id:'s1',name:'김나영',detail:'26세 · 프런트 직원',photo:'p9'},
{id:'s2',name:'오상철',detail:'54세 · 시설 담당',photo:'p10'},
{id:'s3',name:'장현수',detail:'41세 · 셰프',photo:'p11'},
{id:'s4',name:'문지영',detail:'47세 · 객실관리 담당',photo:'p12'}
] as const
export type SuspectId=typeof suspects[number]['id']
export type Rating='미분류'|'낮음'|'보류'|'높음'
export const TOTAL_CHAPTERS=14
export const motives=['개인적인 질투','과거의 부실 공사 은폐와 금전 요구','호텔 예약 불만','우발적인 말다툼','판단 유보']
export const proofs=['코트의 색상과 임시 방문증','원본 거래 기록과 목격·출입기록의 일치','목격자의 추정 시각만','투숙객의 직업과 인상','판단 유보']
