import {cast,story,scenes} from './snow'
import type {Love} from './romance'

type Role='J'|'Y'
const name=(n:number)=>cast[n][0]
export const journal=()=>({
  visits:cast.map(()=>0), words:cast.map(()=>({} as Record<number,number>)),
  letters:cast.map(()=>0),promise:-1,eve:-1,kept:-1,broken:-1,repaired:-1,
  watch:[] as number[],first:-1,last:-1,competition:false
})
export type Journal=ReturnType<typeof journal>

// 대기실과 첫날에는 직업을 짐작할 만한 문구를 쓰지 않는다.
const hello=[
 '처음 온 곳인데 이상하게 긴장이 풀리네요. 옆에 좀 더 있어도 돼요?',
 '웃으면 눈이 먼저 접히네요. 나도 따라 웃게 되잖아요.',
 '말을 좀 고르느라 늦었어요. 사실 반가웠어요. 많이.',
 '방금 우리 둘 다 같은 타이밍에 웃었어요. 알아요?',
 '인사를 세 번쯤 연습했는데, 얼굴 보니까 생각이 안 나요.',
 '나 아까 문 앞에서 괜히 신발 끈 다시 묶었어요. 같이 들어오려고.',
 '빙빙 돌려 말하는 건 못해요. 오늘 꼭 얘기해 보고 싶었어요.',
 '여기 앉으면 유리창에 우리 둘이 같이 비쳐요. 보이죠?']
const work=[
 '착륙하고 폰을 켜면 늘 쌓인 알림부터 지웠어요. 이제는 기다리는 이름이 하나 생길 것 같아요.',
 '주방에선 육 분만 늦어도 큰일인데 여섯 시간이라니. 바쁜 날엔 오픈 전에 전화할게요.',
 '응급실에선 늦는다는 말도 늦어요. 그래서 퇴근하면… 미안하다는 말부터 하게 돼요.',
 '믹싱하다 보면 새벽이거든요. 그럴 땐 짧은 음성 메시지 어때요? 아침에 들을 수 있게.',
 '생방송 들어가기 전엔 꼭 예고를 하면서, 좋아하는 사람한텐 왜 그게 어려웠을까요?',
 '수술 끝나고 보호자한테 전화할 땐 다리가 풀려요. 그다음엔 나도 좀 안심하고 싶어요.',
 '회의가 밀리면 일정을 다시 잡잖아요. 우리 사이에도 다음에 언제 볼지 꼭 남겨 둬요.',
 '리허설이 끝나면 거울 속 표정부터 풀어요. 그 얼굴로도 편하게 전화할 수 있으면 좋겠다.']
const motives=[
 '그동안 미뤄 온 아버지의 작은 여행사 정리 비용','문을 닫을지도 모르는 내 가게의 밀린 임대료',
 '고향에 열 야간 진료소의 보증금','첫 음반을 만들다 생긴 대출금','부모님이 오래 살 집의 전세 보증금',
 '갈 곳 없는 동물들의 치료비','다음 달 직원들 월급','무릎을 다친 뒤 준비해 온 연습실 보증금']
const waiting=[
 '그날 내가 시간을 잘못 알았나 몇 번이나 확인했어요.','기다리는 동안 귤을 다섯 개나 깠어요. 하나도 못 먹고.',
 '서운했어요. …이건 바로 말해야겠더라고요.','먼저 연락하면 나만 들뜬 것 같아서, 쓰던 말을 지웠어요.',
 '괜찮다고 말하면 그럴듯하게 들릴 거예요. 사실 좀 속상했어요.','다음엔 내가 먼저 물어봐도 돼요? 혼자 상상하는 게 더 힘들어요.',
 '계속 빈자리를 남겨 두기는 어려워요. 내 시간도 소중하거든요.','한 걸음 다가갔다 두 걸음 물러났어요. 오늘은 거기까지만 할래요.']
const truth=[
 '제일 겁나는 건 계획 없이 누굴 기다리는 일이에요.','내가 만든 걸 맛있다고 해 주면 그 말에 자꾸 기대게 돼요.',
 '좋아하는 사람에게까지 괜찮다고 거짓말하는 버릇이 있어요.','남이 하는 말은 잘 듣는데, 내 마음은 자꾸 고쳐 말해요.',
 '어디서든 정답처럼 말하는 게 버릇이 됐어요. 오늘은 좀 틀려도 돼요?','다정한 게 편해서 자꾸 싫다는 말을 미뤄요.',
 '결정을 미루는 내가 낯설어요. 사람 마음은 마감이 없잖아요.','박수가 멎은 다음에도 옆에 있어 줄 사람이 그리웠어요.']
const neverMet='아직 둘만의 시간은 없었다. 오늘 처음 건넬 말을 골라 본다.'
export function versionScene(l:Love,r:Role,k:number){
 const p=l[r],q=l[r==='J'?'Y':'J'],j=p.journal,m=story[k]
 if(!j||!m)return
 const i=scenes.indexOf(m),n=p.target,w=j.words[n],real=n===q.id
 let body=m.body,opts=m.opts
 if(i===0)body+='\n같은 사람에게 신청이 겹치면 촬영 순서를 나눠 만난다. 서로를 고르지 못한 두 플레이어는 각자 인터뷰로 대신한다.'
 if(i===11&&j.promise>=0)body+='\n어젯밤 '+name(j.promise)+'에게 아침 산책을 약속했다. 코코아를 들고 누구에게 갈까?'
 if(i===8)body='모래시계의 모래가 거의 바닥났다. @ 쪽에서 먼저 내일 일정표를 꺼낸다. “아침에도 둘이 걸을까요?”'
 if(i===17)body='둘째 날 저녁, 처음으로 나이와 직업이 적힌 명함 여덟 장을 펼쳤다. 이제야 누군가가 주말 약속 앞에서 뜸을 들인 이유가 짐작된다.'
 if(i===23)body='숙소 매점에서 어제 발행한 영수증이 @ 주머니에서 떨어졌다. 핫초코 세 잔. “한 잔은 식기 전에 꼭 전하고 싶어서요.”'
 if(i===25)body+=' 선물은 비밀이다. 이름을 적은 뒤에는 장터에서 함께 다니던 사람에게 돌아간다.'
 if(i===29)body=body.replace('오늘 처음으로','오늘 저녁에는')
 if(i===33)body+='\n진행자가 계약서 아래를 가리켰다. “상금을 모두 받으려면 커플이 된 상대의 지목을 피해야 합니다. 이브 자정 전까지 독점 조항을 포기하면 일반 커플과 똑같이 나눕니다.”'
 if(i===38)body='시식이 끝났다. 딸기 파이를 꺼내다 접시 하나를 깨뜨려 우리 조가 설거지를 맡았다. @ 옆에 마른 수건이 놓여 있다. “오늘은 이 시간이 제일 좋네요.”'
 if(i===44&&j.eve>=0)body+='\n어젯밤 '+name(j.eve)+'에게 이브를 비워 두겠다고 했다. 그 약속을 지킬까?'
 if(i===47) {
  body='선물 교환을 마쳤다. 포장지 안쪽에 내가 쓴 이름은 '+name(p.to)+'. 지금 내 앞에 있는 사람과 '+(n===p.to?'같다.':'다르다.')+' 어디까지 솔직해질까?'
  opts=[n===p.to?'그날도 오늘도 당신이라고 말한다':'그때와 마음이 달라졌다고 먼저 밝힌다','선물을 고르던 날의 마음을 차근차근 설명한다','망설이다가 선물 이야기를 돌린다']
 }
 if(i===51)opts=[...opts.slice(0,2),'계약보다 지금의 행동을 보고 싶다고 한다']
 if(i===57&&j.last>=0)body+='\n어제 아침을 함께 먹자고 말한 사람은 '+name(j.last)+'이다.'
 if(i===58){
  const shared=w[1]!=null
  body='마지막 꽃을 건네자 @ 쪽에서 잠시 걸음을 멈춘다. “돌아가서도 생각날 것 같은 순간이 있어요?”'
  opts=[shared?'현관에서 슬리퍼를 찾다 어깨가 닿던 순간':w[14]!=null?'눈길에서 서로의 걸음을 맞추던 순간':w[36]!=null?'밀가루가 날리던 주방에서 눈이 마주친 순간':'오늘 아침 꽃을 건네던 순간','지금 이 대화를 오래 기억하고 싶다고 한다','아직 내 마음을 알아가는 중이라고 한다']
 }
 if(m.kind==='talk'&&real){
  const mutual=q.target===p.id
  body=mutual?'서로를 고른 두 사람 앞에 제작진의 상황 카드가 놓였다. 각자 답을 적어 동시에 펼쳐 보자.\n\n'+body.replaceAll('@','상대'):'신청이 엇갈려 혼자 인터뷰실에 앉았다. 아래는 제작진이 내민 가상의 상황이다. 내 답은 상대에게 전해지지 않는다.\n\n'+body.replaceAll('@','상대')
  if(i===47&&!mutual)body='혼자 인터뷰실에 남았다. 선물에 적은 이름은 '+name(p.to)+'. 지금 마음에 둔 사람을 만난다면 어떤 말을 할까?'
 }
 if(i===60)body='제작진이 이름을 가린 계약서를 건넸다. 한쪽 화면엔 좌석의 앞뒤가, 다른 쪽엔 홀짝이 보인다. 남녀 각각 1·2번은 앞줄, 3·4번은 뒷줄이다. 각자 찾은 표식과도 맞춰 보자.'
 return {body,opts}
}
export function greeting(n:number,i:number){return i<17?hello[n]:cast[n][4]}
export function returnLine(n:number){return waiting[n]}
export function reason(n:number){return motives[n]}
export function response(n:number,i:number,x:number,j:Journal,agent:boolean,base:string){
 const w=j.words[n]
 if(i===4)return ['그럼 약속부터 잡을까요? 내일 잠깐이라도.','그럼 잘 들어 둬야겠다. 무심코 꺼낸 말일수록.','그런 날엔 꼭 옆에 있을게요.'][x]
 if(i===12&&j.kept===n)return '“약속 지키는 사람이네요.” 장갑 두 켤레가 이미 현관에 나란히 놓여 있다.'
 if(i===15&&x===2&&w[1]==null)return '“나는 눈송이 할게요. 그쪽은 내리는 눈을 받아 주는 손 어때요?”'
 if(i===19)return base+'\n“'+work[n]+'”'
 if(i===36&&x===2)return agent?'“그걸 알면… 나랑 여기서 바로 나갈 거예요?” 앞치마 안에서 접힌 종이가 바스락거린다.':'“아니요. 그래도 확인해 봐요. 내 말만 믿을 필요는 없으니까.”'
 if(i===41)return agent?'“'+motives[n]+'. 그게 내겐 꽤 큰돈이에요.” 잠깐 고개를 숙인다. “처음에 왜 여기 왔는지, 지금도 같은 이유로 남아 있는지… 나도 잘 모르겠어요.”':'“'+truth[n]+'”'
 if(i===47&&x===0)return '“먼저 얘기해 줘서 고마워요. 그럼 오늘 마음을 믿어 볼게요.”'
 if(i===51&&x===2)return '“그럼 내일, 말보다 먼저 움직여 볼게요.”'
 if(i===58&&x===0&&!('1' in w))return '“그 순간, 나도 기억해 둘게요.” 꽃을 쥔 손에 힘이 들어간다.'
 if(i===58&&x===1)return '“녹화가 끝나도 오늘 한 말은 그대로였으면 좋겠다.”'
 return base
}
export function endingDetail(l:Love,r:Role,n:number,matched:boolean,stolen:boolean){
 const p=l[r],q=l[r==='J'?'Y':'J'],j=p.journal!
 const lines:string[]=[]
 if(n===8){
  if(j.first>=0)lines.push('수첩 첫 장에는 '+name(j.first)+'의 이름이 있다. 오늘 마지막 장에는 내 이름을 적었다.')
  if(p.to>=0)lines.push(name(p.to)+'에게 건넨 선물은 돌려받지 않기로 했다. 그때의 마음까지 취소할 필요는 없으니까.')
 }else{
  const w=j.words[n],same=n===q.id
  if(j.first===n)lines.push('첫날 현관에서 가장 먼저 다가간 사람도 '+name(n)+'이었다.')
  if(w[5]===0||w[5]===1)lines.push(w[5]===0?'첫날 둘이 찍은 즉석 사진이 수첩에서 떨어졌다.':'첫날 사진 뒤에 썼던 문장을 한 번 더 읽었다.')
  else if(w[14]!=null)lines.push(['돌계단이 끝나도 놓지 않았던 손이 생각났다.','눈길에서 팔짱을 끼다 발이 엉켰던 일이 생각났다.','천천히 나란히 걷던 눈길이 생각났다.'][w[14]])
  else if(!j.visits[n]&&!j.letters[n])lines.push(neverMet.replace('오늘 처음 건넬 말을 골라 본다.','마지막에야 내 마음을 알았다.'))
  if(j.broken===n)lines.push(j.repaired===n?'지키지 못한 약속을 두고 한참 이야기했던 날부터 우리는 조금 더 솔직해졌다.':'끝내 지키지 못한 약속이 마음에 걸렸다.')
  if(p.to===n)lines.push('장터에서 고른 선물은 '+scenes[24].opts[p.gift]+'. '+(matched&&!stolen?'이제 그 선물에 담긴 뜻을 직접 말할 수 있다.':'마음까지 선물처럼 건네기는 어려웠다.'))
  if(!matched&&n===l.answers[r==='J'?'Y':'J']!.pick)lines.push('두 장의 카드에 같은 이름이 적혀 있었다. 한 사람은 한 번만 손을 잡을 수 있다.')
  if(matched&&same)lines.push('촬영이 끝난 첫 주말. '+(w[53]===1?'번갈아 찾아가자는 내 답을 기억하고 첫 번째 기차표를 예매했다.':'“다음 질문은 내가 낼게.” 둘만의 인터뷰에서 내가 맞힌 답은 열여덟 번 중 '+p.guesses+'번. 열아홉 번째 질문은 다음 데이트 장소였다.'))
  if(matched&&l.hunters.includes(n))lines.push('마지막 인터뷰에서 밝힌 처음의 목적은 '+motives[n]+'. '+(l.quit.includes(n)?'이브에 전액 수령을 포기한다는 서명을 남겼다.':stolen?'지급 신청서엔 처음부터 한 사람의 이름만 적혀 있었다.':'내 지목으로 독점 조항은 무효가 됐다.'))
 }
 if(j.watch.length)lines.push('방송 뒤 공개된 원본 영상\n'+j.watch.map(a=>name(a)+' · '+(l.hunters.includes(a)?'두 번째 면접에서 독점 조항에 서명했다.':'일반 출연 동의서만 쓰고 돌아갔다.')).join('\n'))
 return lines.join('\n\n')
}
