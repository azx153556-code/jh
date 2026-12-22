export type Role='A'|'B'
export const roles={
 A:{name:'오이솔',task:'무대감독',area:'무대 진행 · 현장 수색',photo:'isol'},
 B:{name:'배한결',task:'음향감독',area:'음원 분석 · 기록 대조',photo:'hangyeol'}
}
export const peer=(r:Role):Role=>r==='A'?'B':'A'
export type Evidence={id:string,title:string,x:number,y:number,body:string,lines:string[],image:string,sfx:string|null,scare?:boolean}
export type Puzzle={title:string,description:string,kind:'keypad'|'cipher'|'order'|'choice'|'switch'|'match'|'map'|'tiles',options:string[],answer:string[],hint:string,labels?:string[],purpose?:string,result?:string}
export type Beat={photo:string,amb:string|null,bgm:string|null,sfx?:string,time?:string}
export type Scene={title:string,location:string,time:string,photo:string,minutes:number,story:string[],goal:string,amb:string|null,bgm:string|null,roles:Record<Role,{location:string,photo:string,evidence:Evidence[],puzzle:Puzzle}>}
export const INTRO=['부산의 가상 공연장 해솔아트홀 대극장. 오후 2시 뮤지컬 콘서트 〈유리시계〉의 앙코르를 앞두고 주연 배우가 사라진다.','무대감독과 음향감독이 서로 다른 단서를 찾아 사건을 재구성한다. 현장과 등장인물은 모두 허구다.']
export const suspects=[
 {id:'g1',name:'유라온',detail:'뮤지컬 주연 배우',photo:'raon'},
 {id:'g2',name:'차민주',detail:'기획사 대표',photo:'minju'},
 {id:'g3',name:'도준서',detail:'공연 영상 담당',photo:'junseo'},
 {id:'g4',name:'여정호',detail:'공연재단 이사장',photo:'jeongho'},
 {id:'g5',name:'신소미',detail:'무대 진행 보조',photo:'somi'}
] as const
export type SuspectId=typeof suspects[number]['id']
export type Rating='미분류'|'낮음'|'보류'|'높음'
export const TOTAL_CHAPTERS=6
export const motives=['공연 중 음향 사고를 감추려고','출연 계약 해지를 막으려고','합창 녹음을 광고에 무단으로 쓴 사실을 숨기려고','판단 유보']
export const proofs=['게이트 앞 발자국과 현장 사진','출입증 기록과 광고 납품 계약서','마이크 상태와 공연 예정표','판단 유보']
