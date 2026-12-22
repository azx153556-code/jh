export type Role='A'|'B'
export const roles={A:{name:'강태준',task:'총괄 지배인 · 시설 및 보안',photo:'portrait-a'},B:{name:'한서윤',task:'운영 지배인 · 고객 및 기록',photo:'portrait-b'}}
export const peer=(r:Role):Role=>r==='A'?'B':'A'
export type Evidence={id:string,title:string,x:number,y:number,body:string,lines:string[],image:string,sfx:string|null,scare?:boolean}
export type Puzzle={title:string,description:string,kind:'keypad'|'cipher'|'order'|'choice'|'switch'|'match'|'map'|'tiles',options:string[],answer:string[],hint:string,labels?:string[],purpose?:string,result?:string}
export type Beat={photo:string,amb:string|null,bgm:string|null,sfx?:string}
export type Scene={title:string,location:string,time:string,photo:string,minutes:number,story:string[],goal:string,amb:string|null,bgm:string|null,roles:Record<Role,{photo:string,evidence:Evidence[],puzzle:Puzzle}>}
export const INTRO=['강원도 설원 그랜드 호텔에서 열린 연말 자선 공연. 무대에 서야 할 사람이 사라졌다.','두 지배인은 신고 후 수색을 돕는다. 단서를 공유하고 두 사람 모두 판단을 제출하면 사건의 전말이 드러난다.']
export const suspects=[
{id:'g1',name:'류하은',detail:'공연 가수 · 실종자',photo:'p7'},
{id:'g2',name:'민정아',detail:'기획사 대표',photo:'p2'},
{id:'g3',name:'이건우',detail:'음향 기사',photo:'p3'},
{id:'g4',name:'남도경',detail:'후원회장',photo:'p5'},
{id:'g5',name:'김나영',detail:'호텔 프런트 직원',photo:'p9'}
] as const
export type SuspectId=typeof suspects[number]['id']
export type Rating='미분류'|'낮음'|'보류'|'높음'
export const TOTAL_CHAPTERS=6
export const motives=['공연 실수를 감추려고','후원금 유용을 숨기려고','가수의 이적을 막으려고','판단 유보']
export const proofs=['무대 근처에서 들린 목소리','재생 버튼을 누른 사람의 진술만','원본 영상과 지급 계좌, 허위 호출 기록','판단 유보']
