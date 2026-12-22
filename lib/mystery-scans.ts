import type {Game,Role} from './mystery-content'
export type ScanRow={label:string,value:string,mark?:'circle-red'|'square-blue'|'triangle-white'|'triangle-blue'|'circle-white'|'square-yellow'|'square-black'|'circle-black'|'triangle-black'|'lamp-red'|'lamp-white'|'lamp-teal'}
const data:Record<string,ScanRow[]>={
 'muyeon-1-J-2':[{label:'버스 정류장',value:'빨간 원',mark:'circle-red'},{label:'무연상회',value:'푸른 사각형',mark:'square-blue'},{label:'배수펌프장',value:'흰 삼각형',mark:'triangle-white'}],
 'muyeon-1-Y-1':[{label:'폐쇄 일자',value:'2009.11.27'},{label:'등록 주민',value:'43명'},{label:'이주 상태',value:'전원 이주 완료'}],
 'muyeon-1-Y-2':[{label:'18:11',value:'빨간 원',mark:'circle-red'},{label:'18:19',value:'푸른 사각형',mark:'square-blue'},{label:'18:28 · 구조 요청',value:'흰 삼각형',mark:'triangle-white'}],
 'muyeon-2-J-1':[{label:'일자',value:'2009.11.27'},{label:'윤순자',value:'성냥 1갑'}],
 'muyeon-2-J-2':[{label:'일자',value:'2026.12.24'},{label:'한민서',value:'생수 1병'},{label:'결제 번호',value:'기록 없음'}],
 'muyeon-2-J-3':[{label:'달력',value:'2009년 11월 27일 금요일'},{label:'멈춘 시계',value:'19:30'}],
 'muyeon-2-Y-2':[{label:'등록 주민',value:'43명'},{label:'명부 탑승 인원',value:'37명'}],
 'muyeon-3-J-1':[{label:'최종 문서 · 2009.11.28',value:'43명 전원 대피 완료'},{label:'서명',value:'최덕수'}],
 'muyeon-3-J-2':[{label:'연필 자국',value:'37명 확인 / 6명 미확인'}],
 'muyeon-3-Y-2':[{label:'18:50',value:'방류 예고'},{label:'19:10',value:'예고 취소'},{label:'19:30',value:'하류 급류 발생'}],
 'muyeon-4-J-1':[{label:'첫 표식',value:'파란 삼각',mark:'triangle-blue'},{label:'둘째 표식',value:'흰 원',mark:'circle-white'},{label:'셋째 표식',value:'황색 사각',mark:'square-yellow'}],
 'muyeon-4-J-2':[{label:'언덕 계단',value:'파란 삼각',mark:'triangle-blue'},{label:'수문 난간',value:'흰 원',mark:'circle-white'},{label:'철제 지붕 입구',value:'황색 사각',mark:'square-yellow'}],
 'muyeon-4-Y-3':[{label:'황색 사각',value:'7',mark:'square-yellow'},{label:'흰 원',value:'4',mark:'circle-white'},{label:'파란 삼각',value:'2',mark:'triangle-blue'}],
 'muyeon-5-J-2':[{label:'유입 · 현재 점등',value:'붉은 램프',mark:'lamp-red'},{label:'차단',value:'흰 램프',mark:'lamp-white'},{label:'우회 배수 완료',value:'청록 램프',mark:'lamp-teal'}],
 'muyeon-5-Y-1':[{label:'유입 차단',value:'사각',mark:'square-black'},{label:'우회 확인',value:'원',mark:'circle-black'},{label:'문 열림',value:'삼각',mark:'triangle-black'}],
 'muyeon-5-Y-2':[{label:'삼각',value:'8',mark:'triangle-black'},{label:'사각',value:'3',mark:'square-black'},{label:'원',value:'6',mark:'circle-black'}],
 'muyeon-6-J-2':[{label:'미확인 주민',value:'박옥자 · 문태식 · 윤순자'},{label:'미확인 주민',value:'이선우 · 정복례 · 김정남'}],
 'binyeo-1-J-3':[{label:'매화',value:'별채'},{label:'학',value:'쌀 창고'},{label:'대나무',value:'안채'}],
 'binyeo-1-Y-2':[{label:'비녀 뒷면 이름',value:'연화'}],
 'binyeo-2-J-1':[{label:'정조 19년',value:'서문겸 · 연화'},{label:'혼례일',value:'음력 팔월 스무날'},{label:'덧쓴 기록',value:'취소'}],
 'binyeo-2-J-3':[{label:'정조 21년',value:'가희 · 혼례 전날 행방불명'},{label:'정조 22년',value:'소담 · 혼례 사흘 전 실종'}],
 'binyeo-2-Y-3':[{label:'새긴 문양',value:'매화 세 송이'},{label:'봉합 왼쪽부터',value:'비축곡 · 창고 · 비녀'}],
 'binyeo-4-J-1':[{label:'왼쪽',value:'학'},{label:'가운데',value:'매화'},{label:'오른쪽',value:'대나무'}],
 'binyeo-4-Y-2':[{label:'학',value:'4'},{label:'매화',value:'2'},{label:'대나무',value:'7'}],
 'binyeo-5-J-1':[{label:'관아 비축곡',value:'120석'},{label:'고을 실제 지급',value:'80석'},{label:'가문 창고',value:'40석'}],
 'binyeo-5-J-2':[{label:'관곡 사입',value:'40석'},{label:'서명',value:'권칠'},{label:'수결',value:'서원택'}],
 'binyeo-6-Y-1':[{label:'비녀에 새겨진 이름',value:'연화'}]
}
export function scanRows(game:Game,stage:number,role:Role,index:number){return data[game+'-'+(stage+1)+'-'+role+'-'+(index+1)]??[]}
