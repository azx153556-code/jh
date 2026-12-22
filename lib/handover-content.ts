export type Role='A'|'B'
export const roles={A:{name:'이현우',task:'병동 현장 · 호출 장치',photo:'portrait-a'},B:{name:'정수빈',task:'간호 기록 · 증거 대조',photo:'portrait-b'}}
export const peer=(r:Role):Role=>r==='A'?'B':'A'
export type Evidence={id:string,title:string,x:number,y:number,body:string,lines?:string[],image?:string,sfx:string|null,scare?:boolean}
export type Puzzle={title:string,description:string,kind:'keypad'|'cipher'|'order'|'choice'|'switch'|'match'|'map',options:string[],answer:string[],hint:string,labels?:string[]}
export type Beat={photo:string,amb:string|null,bgm:string|null,sfx?:string}
export type Scene={title:string,location:string,time:string,photo:string,minutes:number,story:string[],goal:string,amb:string|null,bgm:string|null,entry?:string,exit?:string,roles:Record<Role,{evidence:Evidence[],puzzle:Puzzle}>}
const e=(id:string,title:string,x:number,y:number,body:string,lines:string[]=[],sfx:string|null='paper',extra:Partial<Evidence>={}):Evidence=>({id,title,x,y,body,lines,sfx,...extra})
const p=(title:string,description:string,kind:Puzzle['kind'],options:string[],answer:string[],hint:string,labels?:string[]):Puzzle=>({title,description,kind,options,answer,hint,labels})
export const INTRO=["2026년 12월 22일 밤. 충청도의 가상 도시 무연시. 무연종합병원 6층 내과 병동에서 두 간호사가 나이트 근무를 시작한다.", "간호사 이현우와 정수빈은 환자 상태를 인계받는다. 병동 리모델링을 앞두고 구형 호출 기록 장치가 임시로 복구되어 있다. 실제 환자 호출은 독립된 현행 시스템으로 전달된다.", "수간호사 박미정이 남긴 오래된 수첩에는 일반 업무 지침과 전혀 다른 문장이 섞여 있다. 현우와 수빈은 이상한 기록을 검토하되 환자 안전을 우선하기로 한다."]
export const SCENES:Scene[]=[
 {
  "title": "야간 인계",
  "location": "6층 간호사실",
  "time": "22:00",
  "photo": "exterior",
  "minutes": 6,
  "story": [
   "12월 22일 밤 10시. 눈이 내리는 무연종합병원. 현우와 수빈은 나이트 근무를 위해 6층에 도착했다.",
   "김혜진 간호사: “607호 오영숙 님은 오늘 상태 변화가 있었으니 순회 때 확인해 주세요. 실제 호출은 새 단말에 들어와요. 구형 단말은 보존용이라 따로 표시돼요.”",
   "김혜진 간호사: “수간호사님이 전달하라고 한 수첩도 있어요. 공식 인계는 전산 기록이 기준이에요. 이상한 문장이 있으면 따로 알려 주세요.”",
   "현우는 인계 문서를 펼치고 수빈은 병동 인원과 작업 번호를 대조한다. 다른 근무자들은 환자 순회를 담당한다."
  ],
  "goal": "당일 인계 확인 번호와 야간 기록 식별자를 완성한다.",
  "amb": "station",
  "bgm": null,
  "roles": {
   "A": {
    "evidence": [
     {
      "id": "handover",
      "title": "인계 확인표",
      "x": 50,
      "y": 50,
      "body": "오늘 보존 기록의 열람 코드는 층수 한 자리, 근무 구분 한 자리, 당일 회차 두 자리를 붙인다.",
      "lines": [
       "층수 | 6",
       "근무 구분 | D=1, N=2, E=3"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-handover"
     },
     {
      "id": "terminal",
      "title": "인계 전산 단말",
      "x": 50,
      "y": 50,
      "body": "이 화면은 가상의 기록 열람 시스템이다. 실제 환자 처치나 약물 투여 기능은 없다.",
      "lines": [
       "시스템 | 인계 보존 기록",
       "날짜 | 2026.12.22"
      ],
      "sfx": "keyboard",
      "scare": false,
      "image": "prop-terminal"
     },
     {
      "id": "blackbook",
      "title": "야간 수첩",
      "x": 50,
      "y": 50,
      "body": "검은 표지의 수첩. 오래된 문장 사이에 “609호 호출은 응답하지 말 것”이라는 새 문장이 끼어 있다.",
      "lines": [
       "기록 식별자 | 근무 영문 + 날짜(일) 두 자리",
       "야간 | N"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-blackbook"
     }
    ],
    "puzzle": {
     "title": "인계 열람 번호",
     "description": "인계 확인표의 규칙에 동료의 당일 회차를 조합한다.",
     "kind": "keypad",
     "options": [],
     "answer": [
      "6217"
     ],
     "hint": "6층, N 근무 번호 2, 회차 17을 붙인다."
    }
   },
   "B": {
    "evidence": [
     {
      "id": "roster",
      "title": "당일 인계 명단",
      "x": 50,
      "y": 50,
      "body": "환자 개인 정보가 아닌 병동 구역과 인계 회차만 표시된 게임용 명단이다.",
      "lines": [
       "근무 | N",
       "이번 인계 회차 | 17",
       "607호 | 사용 중, 609호 | 보수 폐쇄"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-roster"
     },
     {
      "id": "wallclock",
      "title": "벽시계",
      "x": 50,
      "y": 50,
      "body": "밤 10시가 조금 지났다. 인계 기록일은 자정 전 22일이다.",
      "lines": [],
      "sfx": null,
      "scare": false,
      "image": "prop-wallclock"
     },
     {
      "id": "callconsole",
      "title": "현행 호출 단말",
      "x": 50,
      "y": 50,
      "body": "현행 호출은 C, 과거 기록 표시 시험은 L로 구분한다.",
      "lines": [
       "현재 날짜 | 12월 22일",
       "C | 현행, L | 보존용"
      ],
      "sfx": "tap",
      "scare": false,
      "image": "prop-callconsole"
     }
    ],
    "puzzle": {
     "title": "야간 기록 식별자",
     "description": "동료 수첩의 형식을 현재 날짜·근무표에 적용한다.",
     "kind": "cipher",
     "options": [],
     "answer": [
      "N22"
     ],
     "hint": "야간 N과 오늘 날짜의 일자 22를 붙인다."
    }
   }
  }
 },
 {
  "title": "첫 번째 호출",
  "location": "6층 동쪽 복도",
  "time": "23:17",
  "photo": "hall",
  "minutes": 7,
  "story": [
   "23시 17분. 병동 복도에 짧은 호출음이 울렸다. 현행 단말에는 새로운 환자 호출이 없는데 구형 표시기만 609를 가리킨다.",
   "현우는 출입문과 벽면 표시등을 확인했다. 609호는 보수 중인 빈 병실이다. 당직 책임자에게 이상 신호를 알린 뒤 승인받아 확인하기로 한다.",
   "수빈은 호출 단말의 시각과 점검 기록을 비교한다. 멈춘 표시등이 한 번 더 깜박인다. 복도 끝에서 빈 침대 바퀴가 구르는 듯한 소리가 난다."
  ],
  "goal": "현행 호출과 보존 장치의 이상 신호를 구분한다.",
  "amb": "corridor",
  "bgm": null,
  "roles": {
   "A": {
    "evidence": [
     {
      "id": "door609",
      "title": "609호 출입문",
      "x": 50,
      "y": 50,
      "body": "병실은 보수 폐쇄 상태. 출입 확인은 당직 책임자와 함께 실시한다.",
      "lines": [
       "구역 | 609",
       "23:17 | 표시등 점등"
      ],
      "sfx": "handle",
      "scare": false,
      "image": "prop-door609"
     },
     {
      "id": "lamp",
      "title": "호출 표시등",
      "x": 50,
      "y": 50,
      "body": "표시등에는 L 표시가 희미하게 남아 있다. 23:19에 꺼졌다.",
      "lines": [
       "23:19 | 표시등 소등"
      ],
      "sfx": null,
      "scare": false,
      "image": "prop-lamp"
     },
     {
      "id": "floorplan",
      "title": "병동 안내도",
      "x": 50,
      "y": 50,
      "body": "현행 장치는 C, 구형 배선은 L. 23:21에 담당자가 구형 단말의 상태를 기록했다.",
      "lines": [
       "23:21 | 상태 기록",
       "장치 열람 형식 | 구분 문자 + 병실 세 자리"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-floorplan"
     }
    ],
    "puzzle": {
     "title": "이상 호출 식별 코드",
     "description": "장치 구분과 병실 번호를 동료 기록에서 확인한다.",
     "kind": "cipher",
     "options": [],
     "answer": [
      "L609"
     ],
     "hint": "보존용 L + 609."
    }
   },
   "B": {
    "evidence": [
     {
      "id": "oldconsole",
      "title": "구형 호출 단말",
      "x": 50,
      "y": 50,
      "body": "별도 보존용 표시 화면이다. 현행 환자 호출을 차단하지 않는다.",
      "lines": [
       "표시 | 609",
       "구분 | L"
      ],
      "sfx": "tap",
      "scare": false,
      "image": "prop-oldconsole"
     },
     {
      "id": "calllog",
      "title": "호출 시간 기록",
      "x": 50,
      "y": 50,
      "body": "세 사건의 목록이 저장 순서와 무관하게 섞여 있다.",
      "lines": [
       "상태 기록",
       "표시등 점등",
       "표시등 소등"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-calllog"
     },
     {
      "id": "service",
      "title": "시설 점검표",
      "x": 50,
      "y": 50,
      "body": "시설 담당자는 구형 배선을 보존용으로 임시 복구했으나 실제 호출 권한은 없다.",
      "lines": [
       "열람 대상 | 609"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-service"
     }
    ],
    "puzzle": {
     "title": "호출 사건 재구성",
     "description": "동료가 확인한 시각을 기준으로 사건을 시간순으로 배열한다.",
     "kind": "order",
     "options": [
      "상태 기록",
      "표시등 소등",
      "표시등 점등"
     ],
     "answer": [
      "표시등 점등",
      "표시등 소등",
      "상태 기록"
     ],
     "hint": "23:17, 23:19, 23:21 순으로 정리한다."
    }
   }
  }
 },
 {
  "title": "비어 있는 침상",
  "location": "609호 · 보수 병실",
  "time": "23:35",
  "photo": "empty",
  "minutes": 7,
  "story": [
   "당직 책임자의 확인을 받고 빈 병실에 들어갔다. 희미한 빛이 침상 옆을 스친다. 빈 침대의 매트리스에 무언가 눌린 자국이 있다.",
   "현우는 침상과 구형 호출 리모컨의 관리 번호를 찾았다. 호출기는 현재 전원망과 분리되어 있다. 그런데 빨간 표시가 잠깐 켜진다. 유리에 환자복을 입은 형체가 비쳤다가 사라진다.",
   "수빈은 옛 입원 양식과 폐쇄 안내문을 조사한다. 보수 이전의 기록 일부가 이곳에 임시 보관된 이유는 시설 목록을 대조하기 위해서였다."
  ],
  "goal": "609호의 과거 호출 기록을 찾기 위한 보존 번호를 복원한다.",
  "amb": "room",
  "bgm": null,
  "roles": {
   "A": {
    "evidence": [
     {
      "id": "bed",
      "title": "빈 침상",
      "x": 50,
      "y": 50,
      "body": "침대 프레임 부착 표기에 과거 보존 구역 표시가 남아 있다.",
      "lines": [
       "구역 문자 | E",
       "병실 끝 두 자리 | 09"
      ],
      "sfx": null,
      "scare": false,
      "image": "prop-bed"
     },
     {
      "id": "remote",
      "title": "구형 호출 리모컨",
      "x": 50,
      "y": 50,
      "body": "구형 호출기의 자료 검색 번호는 병실 끝 두 자리 뒤에 사건 연도 끝 두 자리를 붙인다.",
      "lines": [
       "검색 형식 | 병실 2자리 + 연도 2자리"
      ],
      "sfx": "tap",
      "scare": false,
      "image": "prop-remote"
     },
     {
      "id": "cardholder",
      "title": "환자 명찰 홀더",
      "x": 50,
      "y": 50,
      "body": "이름은 비어 있다. 옛 기록의 채널 표기는 구역 문자 다음에 병실 끝 두 자리로 기록했다.",
      "lines": [
       "채널 형식 | 구역 문자 + 병실 끝 2자리"
      ],
      "sfx": null,
      "scare": false,
      "image": "prop-cardholder"
     }
    ],
    "puzzle": {
     "title": "보존 기록 검색 번호",
     "description": "리모컨에 표시된 검색 규칙과 동료의 과거 날짜를 조합한다.",
     "kind": "keypad",
     "options": [],
     "answer": [
      "0914"
     ],
     "hint": "병실 끝 09와 2014년 끝 14를 연결한다."
    }
   },
   "B": {
    "evidence": [
     {
      "id": "admission",
      "title": "옛 입원 자료 사본",
      "x": 50,
      "y": 50,
      "body": "복구 목록에서 오래된 날짜가 확인된다.",
      "lines": [
       "사건 날짜 | 2014.12.23",
       "시각 | 02:40"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-admission"
     },
     {
      "id": "closure",
      "title": "병실 폐쇄 안내문",
      "x": 50,
      "y": 50,
      "body": "현재 609호는 보수 폐쇄이며 입원 환자가 없다고 명시되어 있다.",
      "lines": [
       "현행 등록 | 없음",
       "보존 자료 조회만 허용"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-closure"
     },
     {
      "id": "tag",
      "title": "구형 장치 연결표",
      "x": 50,
      "y": 50,
      "body": "구형 단말에는 구역 문자와 병실 번호가 필요한 별도 검색 기능이 있다.",
      "lines": [
       "대상 병실 | 609"
      ],
      "sfx": "metal",
      "scare": false,
      "image": "prop-tag"
     }
    ],
    "puzzle": {
     "title": "구형 호출 채널",
     "description": "동료의 침상 및 명찰 홀더에서 구역 문자와 병실 끝 번호를 찾는다.",
     "kind": "cipher",
     "options": [],
     "answer": [
      "E09"
     ],
     "hint": "구역 E에 병실 끝 09를 붙인다."
    }
   }
  }
 },
 {
  "title": "두 개의 수첩",
  "location": "6층 직원 휴게실",
  "time": "00:10",
  "photo": "4a",
  "minutes": 8,
  "story": [
   "자정이 넘었다. 휴게실에서 수빈은 오래된 인계 수첩과 최근 덧붙인 사본을 나란히 펼쳤다. 두 문서는 일부 문장이 정반대다.",
   "박미정 수간호사: “그건 예전 장비 시험 자료야. 정상 업무와 상관없으니 더 건드리지 말아요.” 그녀는 수첩 쪽으로 손을 뻗다가 전화가 오자 복도로 나갔다.",
   "현우는 검은 수첩과 새 수첩의 분류 기호를 비교하고, 수빈은 날짜와 필체가 다른 메모를 살핀다. 누군가 의도적으로 조사 금지 문장을 덧붙였다."
  ],
  "goal": "변조된 문장을 구분하고 원본 기록을 식별한다.",
  "amb": "breakroom",
  "bgm": null,
  "roles": {
   "A": {
    "evidence": [
     {
      "id": "original",
      "title": "검은 원본 수첩",
      "x": 50,
      "y": 50,
      "body": "원래 지침은 “이상 호출은 현재 환자 상태를 확인한 뒤 구형 기록을 보존한다.”",
      "lines": [
       "원본 분류 | A",
       "변조 여부 | 기록 날짜와 결재 대조"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-original"
     },
     {
      "id": "newbook",
      "title": "파란 배포 수첩",
      "x": 50,
      "y": 50,
      "body": "새로 들어간 문장은 “609호 호출은 확인하지 말고 과거 기록도 삭제할 것.” 공식 기록 보존 원칙과 충돌한다.",
      "lines": [
       "수첩 표지 | 배포 사본",
       "추가 문장 | 삭제 지시"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-newbook"
     },
     {
      "id": "pen",
      "title": "필기 도구",
      "x": 50,
      "y": 50,
      "body": "파란 수첩에만 최근의 검은 잉크 수정 표시가 보인다. 문서 위조의 확정 증거는 아니지만 새 문장 작성 시기와 일치한다.",
      "lines": [
       "검은 잉크 | 코드 3, 파란 잉크 | 코드 8"
      ],
      "sfx": "tap",
      "scare": false,
      "image": "prop-pen"
     }
    ],
    "puzzle": {
     "title": "변조 문서 분류",
     "description": "수정본의 분류 문자와 실제 수정 잉크의 숫자 코드를 결합한다. 동료의 메모에서 형식을 확인한다.",
     "kind": "cipher",
     "options": [],
     "answer": [
      "NEW3"
     ],
     "hint": "최근 수정본 NEW 뒤에 검은 잉크 코드 3을 붙인다."
    }
   },
   "B": {
    "evidence": [
     {
      "id": "memo",
      "title": "공식 업무 메모",
      "x": 50,
      "y": 50,
      "body": "현행 환자 안전 확인을 우선한다. 보존 자료를 임의로 삭제하지 않는다.",
      "lines": [
       "원본 식별자 | 분류 문자 + 등록 회차"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-memo"
     },
     {
      "id": "inknote",
      "title": "수첩 수정 메모",
      "x": 50,
      "y": 50,
      "body": "병실 접근과 기록 보존을 금하는 문장은 오늘 별도 추가되었다. 색인은 최근 수정본을 NEW, 오래된 기록을 OLD로 구분한다.",
      "lines": [
       "수정 분류 | NEW / OLD",
       "수정 이력 검색 | 분류 + 잉크 코드"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-inknote"
     },
     {
      "id": "calendar",
      "title": "자료 등록 달력",
      "x": 50,
      "y": 50,
      "body": "보존용 원본은 이번 복구 등록 회차 17에 등록된 상태다.",
      "lines": [
       "등록 회차 | 17",
       "등록일 | 12월 22일"
      ],
      "sfx": null,
      "scare": false,
      "image": "prop-calendar"
     }
    ],
    "puzzle": {
     "title": "원본 자료 식별자",
     "description": "원본 분류 문자와 등록 회차를 조합한다.",
     "kind": "cipher",
     "options": [],
     "answer": [
      "A17"
     ],
     "hint": "검은 원본 수첩의 A와 회차 17을 연결한다."
    }
   }
  }
 },
 {
  "title": "지워진 기록",
  "location": "지하 1층 의무기록 보존실",
  "time": "01:20",
  "photo": "archive",
  "minutes": 8,
  "story": [
   "당직 책임자가 보존 자료의 열람을 승인했다. 두 사람은 환자 업무를 동료에게 인계한 뒤 기록 보존실로 내려갔다. 낡은 서류 상자에는 2014년 12월 사고 자료가 남아 있다.",
   "현우는 근무표와 경위서를 대조한다. 야간 인력이 실제보다 많게 기록됐고, 한 환자의 호출이 미처 전달되지 않았다는 원본 기록이 있었다.",
   "수빈은 구형 호출 기록 사본과 봉투를 확인한다. 한지연 간호사가 당시 상황을 기록했지만 수정 보고서에는 그녀가 호출을 무시했다고 적혔다. 병원은 원본을 폐기한 것으로 처리했다."
  ],
  "goal": "사건 시각과 문서가 보여주는 핵심 은폐 사실을 구분한다.",
  "amb": "archive",
  "bgm": null,
  "roles": {
   "A": {
    "evidence": [
     {
      "id": "incident",
      "title": "2014년 사고 경위서",
      "x": 50,
      "y": 50,
      "body": "원본 사본: 환자의 호출은 구형 장치의 오류와 인력 부족으로 전달되지 않았다. 뒤늦게 의료진이 대응했으나 사망했다.",
      "lines": [
       "원본 내용 | 호출 누락",
       "시각 검증 | 당시 구형 기록 시계가 실제보다 7분 빨랐음"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-incident"
     },
     {
      "id": "staffing",
      "title": "당시 근무표",
      "x": 50,
      "y": 50,
      "body": "당시 실제 야간 인원은 두 명이었다. 수정본에는 네 명으로 변경되었다. 문제는 실제 근무 기록을 고친 행위다.",
      "lines": [
       "실제 | 2명",
       "수정본 | 4명",
       "기록 변경 | 인력 기록 변경"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-staffing"
     },
     {
      "id": "oldphoto",
      "title": "구형 간호사실 사진",
      "x": 50,
      "y": 50,
      "body": "당시 보존 담당자가 사진 뒤에 원본 사본을 별도 보관하겠다고 적었다.",
      "lines": [
       "조치 | 원본 보존"
      ],
      "sfx": null,
      "scare": false,
      "image": "prop-oldphoto"
     }
    ],
    "puzzle": {
     "title": "사고 호출 시각",
     "description": "구형 기록의 전달 실패 시각을 원본 경위서의 시계 오차만큼 보정한 뒤 실제 시각을 HHMM으로 입력한다.",
     "kind": "keypad",
     "options": [],
     "answer": [
      "0240"
     ],
     "hint": "로그 02:47에서 7분을 빼면 02:40이다. 네 자리로 입력한다."
    }
   },
   "B": {
    "evidence": [
     {
      "id": "historical",
      "title": "2014년 호출 기록",
      "x": 50,
      "y": 50,
      "body": "사건 당일 구형 호출 로그의 행이 남아 있다.",
      "lines": [
       "02:38 | 통상 호출",
       "02:47 | 전달 실패",
       "02:58 | 응급팀 도착"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-historical"
     },
     {
      "id": "envelope",
      "title": "한지연의 기록 봉투",
      "x": 50,
      "y": 50,
      "body": "“나는 전달되지 않은 호출을 나중에 알았다. 기록을 없애지 말아 주세요.”",
      "lines": [
       "원본 보존 요청",
       "사건 시각은 네 자리 HHMM으로 검색"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-envelope"
     },
     {
      "id": "dutybook",
      "title": "보존 담당 일지",
      "x": 50,
      "y": 50,
      "body": "2015년 이후 구형 기록 장치가 꺼져 있을 때는 이상이 없었다. 과거 기록을 재연하는 시험이 시작될 때만 609의 호출이 반복됐다.",
      "lines": [
       "현행 장치와 분리됨"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-dutybook"
     }
    ],
    "puzzle": {
     "title": "사건 증거 대조",
     "description": "현우의 원본 경위서·근무표·사진을 순서대로 대조한다.",
     "kind": "match",
     "options": [
      "호출 누락",
      "인력 기록 변경",
      "원본 보존",
      "정상 전달",
      "기록 동일",
      "원본 폐기"
     ],
     "answer": [
      "호출 누락",
      "인력 기록 변경",
      "원본 보존"
     ],
     "hint": "경위서, 근무표, 사진 뒤 기록을 각각 확인한다.",
     "labels": [
      "사고 경위서",
      "근무표",
      "사진 메모"
     ]
    }
   }
  }
 },
 {
  "title": "02시 40분",
  "location": "6층 간호사실",
  "time": "02:40",
  "photo": "6a",
  "minutes": 9,
  "story": [
   "02시 40분. 구형 표시기에서 609 호출음이 울린다. 동시에 현행 단말에서 607호의 실제 호출이 표시된다.",
   "수빈: “607호 현행 호출이에요. 바로 확인 요청할게요.” 현우는 병실로 가고 다른 간호사는 즉시 응급팀을 호출한다. 기록 확인은 환자 대응이 시작된 뒤 진행한다.",
   "응급팀이 도착해 환자를 인계받았다. 책임자는 두 단말이 동시에 울린 원인을 확인하라고 한다. 오래된 화면에는 존재하지 않는 호출이 계속 깜박인다."
  ],
  "goal": "응급 대응이 이루어진 뒤 두 호출의 출처를 기록에 분리한다.",
  "amb": "station",
  "bgm": null,
  "roles": {
   "A": {
    "evidence": [
     {
      "id": "currentdisplay",
      "title": "현행 호출 화면",
      "x": 50,
      "y": 50,
      "body": "현행 호출 장치에는 C 표식이 있고, 실제 호출은 607호로 확인되었다. 현재 의료진이 환자에게 대응 중이다.",
      "lines": [
       "현재 호출 | 607",
       "기록 형식 | 현행 문자 + 병실 3자리"
      ],
      "sfx": "tap",
      "scare": false,
      "image": "prop-currentdisplay"
     },
     {
      "id": "dispatchphone",
      "title": "응급 연락 전화",
      "x": 50,
      "y": 50,
      "body": "응급팀 요청은 이미 전달됐다. 이 게임의 퍼즐은 실제 응급 연락을 지연시키지 않는다.",
      "lines": [
       "응급팀 | 출동 확인"
      ],
      "sfx": "phone",
      "scare": false,
      "image": "prop-dispatchphone"
     },
     {
      "id": "legend",
      "title": "단말 구분 안내",
      "x": 50,
      "y": 50,
      "body": "현행 C와 구형 L은 별개 시스템이다. 과거 채널 끝 두 자리만 쓰는 자료 분리 규칙이 있다.",
      "lines": [
       "구형 형식 | L + 채널 끝 2자리"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-legend"
     }
    ],
    "puzzle": {
     "title": "현행 호출 기록 코드",
     "description": "실제 환자 호출의 구분 문자와 병실을 붙인다.",
     "kind": "cipher",
     "options": [],
     "answer": [
      "C607"
     ],
     "hint": "현행 C, 병실 607."
    }
   },
   "B": {
    "evidence": [
     {
      "id": "currentroster",
      "title": "현재 병실 목록",
      "x": 50,
      "y": 50,
      "body": "607호 오영숙 님은 현행 환자이며 609호는 사용하지 않는다.",
      "lines": [
       "607 | 실제 호출",
       "609 | 빈 병실"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-currentroster"
     },
     {
      "id": "legacydisplay",
      "title": "보존용 호출 표시판",
      "x": 50,
      "y": 50,
      "body": "구형 보존 채널의 표시 번호는 09이다. 실제 환자 명단과 무관하다.",
      "lines": [
       "보존 채널 | 09"
      ],
      "sfx": "tap",
      "scare": false,
      "image": "prop-legacydisplay"
     },
     {
      "id": "roommap",
      "title": "병동 위치 안내",
      "x": 50,
      "y": 50,
      "body": "응급팀은 607호에 도착했다. 보존용 호출의 기록만 별도로 확보하도록 인계받았다.",
      "lines": [
       "현행 구분 | C"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-roommap"
     }
    ],
    "puzzle": {
     "title": "구형 신호 격리 코드",
     "description": "동료의 단말 구분 규칙을 보존 채널 번호에 적용한다.",
     "kind": "cipher",
     "options": [],
     "answer": [
      "L09"
     ],
     "hint": "보존용 L과 채널 09."
    }
   }
  }
 },
 {
  "title": "마지막 순회",
  "location": "607호 · 병실 및 복도",
  "time": "03:05",
  "photo": "patient",
  "minutes": 8,
  "story": [
   "03시 05분. 담당 의료진이 오영숙 환자를 안정적으로 돌보고 있다. 현우와 수빈은 간호 책임자의 지시에 따라 당시 대응 시각을 정리한다.",
   "오영숙 환자: “아까 옆방에서 누가 벨을 누르는 것 같았어요. 이번엔 와 주셨네요.” 현우: “지금 담당 선생님들이 곁에 계세요. 편히 쉬세요.”",
   "환자 확인이 끝난 뒤 복도에서 과거 호출의 재연을 다시 확인한다. 2014년과 달리 이번 현행 호출은 제때 전달됐다. 수빈은 두 기록을 서로 다른 사건으로 보존한다."
  ],
  "goal": "실제 대응 기록을 시간순으로 정리하고 안전한 인계 식별자를 만든다.",
  "amb": "room",
  "bgm": null,
  "roles": {
   "A": {
    "evidence": [
     {
      "id": "patientbed",
      "title": "607호 환자 침상",
      "x": 50,
      "y": 50,
      "body": "오영숙 환자는 의료진의 대응을 받은 상태다. 게임은 실제 처치 지시를 제공하지 않는다.",
      "lines": [
       "실제 병실 | 607"
      ],
      "sfx": null,
      "scare": false,
      "image": "prop-patientbed"
     },
     {
      "id": "callhandset",
      "title": "현행 호출 리모컨",
      "x": 50,
      "y": 50,
      "body": "현재 호출 기록은 처치나 진단이 아니라 인계 기록으로 남긴다.",
      "lines": [
       "실제 병실 | 607"
      ],
      "sfx": "tap",
      "scare": false,
      "image": "prop-callhandset"
     },
     {
      "id": "wallpanel",
      "title": "응급팀 확인 표시",
      "x": 50,
      "y": 50,
      "body": "응급팀이 도착하고 담당 의료진에게 인계가 완료되었다.",
      "lines": [
       "인계 구분 문자 | T"
      ],
      "sfx": "tap",
      "scare": false,
      "image": "prop-wallpanel"
     }
    ],
    "puzzle": {
     "title": "실제 대응 시간순 확인",
     "description": "동료가 확보한 세 시각을 사건의 발생 순으로 배열한다.",
     "kind": "order",
     "options": [
      "인계 완료",
      "요청 접수",
      "응급팀 도착"
     ],
     "answer": [
      "요청 접수",
      "응급팀 도착",
      "인계 완료"
     ],
     "hint": "02:40 → 02:42 → 02:45."
    }
   },
   "B": {
    "evidence": [
     {
      "id": "dispatch",
      "title": "응급 요청 접수 기록",
      "x": 50,
      "y": 50,
      "body": "응급팀 호출 접수 시각 02:40. 그 직후 병실로 이동했다.",
      "lines": [
       "02:40 | 요청 접수"
      ],
      "sfx": "phone",
      "scare": false,
      "image": "prop-dispatch"
     },
     {
      "id": "statusboard",
      "title": "대응 상태 기록",
      "x": 50,
      "y": 50,
      "body": "응급팀이 도착한 시각은 02:42이다. 착오 방지를 위해 기록을 잠그지 않고 보존한다.",
      "lines": [
       "02:42 | 응급팀 도착"
      ],
      "sfx": "tap",
      "scare": false,
      "image": "prop-statusboard"
     },
     {
      "id": "transfer",
      "title": "환자 인계 확인표",
      "x": 50,
      "y": 50,
      "body": "담당 의료진에게 환자 인계가 확인된 시각은 02:45. 기록 조회 코드는 구분 문자와 병실을 연결한다.",
      "lines": [
       "02:45 | 인계 완료",
       "형식 | 문자 + 병실 3자리"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-transfer"
     }
    ],
    "puzzle": {
     "title": "환자 인계 식별자",
     "description": "현우가 확인한 인계 구분과 실제 병실을 붙인다.",
     "kind": "cipher",
     "options": [],
     "answer": [
      "T607"
     ],
     "hint": "인계 T와 실제 병실 607."
    }
   }
  }
 },
 {
  "title": "마지막 인계",
  "location": "병동 기록실",
  "time": "06:50",
  "photo": "8a",
  "minutes": 7,
  "story": [
   "06시 50분. 두 사람은 보존용 장치의 재연 기록을 원본과 대조했다. 시설 담당자가 시험 장치를 정지하자 609 표시등이 꺼졌다. 현재 호출 시스템은 그대로 유지된다.",
   "휴게실로 돌아온 박미정 수간호사: “그때 인력 기록을 바꾼 결재에 내가 있었어요. 원본이 발견되는 게 두려웠어요.” 당직 책임자가 진술을 기록하고 감사 부서에 이관한다.",
   "현우와 수빈은 사고 연도와 증거 번호, 현재 환자 인계 내용을 확인해 별도 보존한다. 아무 기록도 임의로 지우지 않는다. 마지막 화면의 609 표시가 사라진다."
  ],
  "goal": "과거 사건의 원본과 현재 인계 기록을 분리하여 보존한다.",
  "amb": "office",
  "bgm": null,
  "roles": {
   "A": {
    "evidence": [
     {
      "id": "finalreport",
      "title": "과거 사고 원본",
      "x": 50,
      "y": 50,
      "body": "2014년 환자 호출 전달 실패와 인원 기록 조작은 재조사 대상이다.",
      "lines": [
       "사건 연도 | 2014"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-finalreport"
     },
     {
      "id": "casefolder",
      "title": "감사 이관 폴더",
      "x": 50,
      "y": 50,
      "body": "원본 보존·현행 환자 대응·기록 조작 조사 요청을 서로 분리한다.",
      "lines": [
       "보존 | 원본",
       "현행 | 인계 완료",
       "조사 | 인력 기록 변경"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-casefolder"
     },
     {
      "id": "drive",
      "title": "증거 저장 매체",
      "x": 50,
      "y": 50,
      "body": "가상의 감사 부서에 제출할 암호화된 보존 기록이다.",
      "lines": [
       "자료 유형 | EV"
      ],
      "sfx": "metal",
      "scare": false,
      "image": "prop-drive"
     }
    ],
    "puzzle": {
     "title": "증거 이관 번호",
     "description": "동료 확인서의 형식과 자료 유형·사건 연도를 조합한다.",
     "kind": "cipher",
     "options": [],
     "answer": [
      "EV14"
     ],
     "hint": "증거 유형 EV와 2014년 끝 14."
    }
   },
   "B": {
    "evidence": [
     {
      "id": "correction",
      "title": "기록 정정 요청서",
      "x": 50,
      "y": 50,
      "body": "감사팀은 보존 자료를 삭제하지 않고 원본으로 보관한다. 환자 안전 대응은 별도 기록한다.",
      "lines": [
       "조치 | 원본 보존"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-correction"
     },
     {
      "id": "receipt",
      "title": "감사 접수 확인서",
      "x": 50,
      "y": 50,
      "body": "증거 이관 번호 규칙은 자료 유형 영문 두 글자와 사건 연도 마지막 두 자리로 구성된다.",
      "lines": [
       "형식 | 자료 유형 + 연도 끝 2자리"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-receipt"
     },
     {
      "id": "newhandover",
      "title": "새 인계 수첩",
      "x": 50,
      "y": 50,
      "body": "실제 환자 호출은 반드시 확인하고, 이상 표시의 출처 검토는 별도로 한다.",
      "lines": [
       "현재 | 인계 완료",
       "과거 | 재조사 요청"
      ],
      "sfx": "paper",
      "scare": false,
      "image": "prop-newhandover"
     }
    ],
    "puzzle": {
     "title": "최종 기록 분리",
     "description": "현우의 감사 이관 폴더를 확인하고 각각의 기록을 정확하게 매칭한다.",
     "kind": "match",
     "options": [
      "원본 삭제",
      "인력 기록 변경",
      "인계 완료",
      "원본 보존",
      "인계 미완료",
      "정상 근무"
     ],
     "answer": [
      "원본 보존",
      "인계 완료",
      "인력 기록 변경"
     ],
     "hint": "과거 원본, 현행 환자, 조사 사유를 분리한다.",
     "labels": [
      "과거 사고 기록",
      "현재 환자 기록",
      "재조사 사유"
     ]
    }
   }
  }
 }
]
export const ENDING=["새벽 근무가 끝났다. 2014년 12월 23일 02시 40분, 한 환자의 호출은 고장 난 구형 장치와 부족한 인력 때문에 제대로 전달되지 않았다. 사망 이후 기록이 바뀌었고 한지연 간호사에게 책임이 전가됐다.", "구형 장치의 재연 시험이 과거 기록을 다시 깨웠다. 실제 전원과 무관하게 들렸던 호출과 빈 침상의 흔적은 그날 전달되지 못한 요청의 반복이었다. 현행 호출과 과거 신호를 분리하고 기록을 보존하자 재연이 끝났다.", "몇 주 뒤 감사 부서와 관계 기관은 원본을 근거로 재조사를 시작했다. 박미정의 진술도 조사에 포함됐다. 오영숙 환자는 담당 의료진의 치료를 받고 퇴원했다. 한지연에게 전가된 책임은 조사 결과와 함께 정정 절차에 들어갔다.", "다음 인수인계. 현우와 수빈은 깨끗한 수첩을 펼쳤다. “모든 호출에는 이유가 있다. 환자의 목소리를 기록에서 지우지 말 것.” 609호 표시등은 더 이상 켜지지 않았다."]
export const STORY_BEATS:Beat[][]=[[{"photo":"exterior","amb":"wind","bgm":"opening"},{"photo":"nurse","amb":"station","bgm":null},{"photo":"1a","amb":"station","bgm":null},{"photo":"1b","amb":"station","bgm":null,"sfx":"paper"}],[{"photo":"hall","amb":"corridor","bgm":null,"sfx":"call-old"},{"photo":"2a","amb":"corridor","bgm":null},{"photo":"2b","amb":"station","bgm":null,"sfx":"wheel"}],[{"photo":"empty","amb":"room","bgm":"dread","sfx":"handle"},{"photo":"ghost","amb":null,"bgm":null,"sfx":"call-faint"},{"photo":"3b","amb":"room","bgm":null,"sfx":"paper"}],[{"photo":"4a","amb":"breakroom","bgm":null,"sfx":"paper"},{"photo":"headnurse","amb":"breakroom","bgm":null,"sfx":"phone"},{"photo":"4b","amb":"breakroom","bgm":null}],[{"photo":"archive","amb":"archive","bgm":"dread","sfx":"door"},{"photo":"5a","amb":"archive","bgm":null,"sfx":"paper"},{"photo":"5b","amb":"archive","bgm":null}],[{"photo":"6a","amb":"station","bgm":null,"sfx":"call-double"},{"photo":"6b","amb":"station","bgm":null},{"photo":"6a","amb":"station","bgm":null}],[{"photo":"patient","amb":"room","bgm":null},{"photo":"7a","amb":"room","bgm":null},{"photo":"7b","amb":"corridor","bgm":null}],[{"photo":"8a","amb":"office","bgm":null},{"photo":"headnurse","amb":"breakroom","bgm":null},{"photo":"8b","amb":"office","bgm":"closing"}]]
export const END_BEATS:Beat[]=[{"photo":"5a","amb":"archive","bgm":null},{"photo":"empty","amb":null,"bgm":null},{"photo":"8a","amb":null,"bgm":"closing"},{"photo":"morning","amb":null,"bgm":"closing"}]
export const investigationPhoto=(stage:number,role:Role)=>(stage+1)+role.toLowerCase()

export const OBJECTS:Record<string,{frame:string,x:number,y:number,bounds:number[]}>= {"handover": {"frame": "1a", "x": 18.5, "y": 78.0, "bounds": [2, 61, 35, 95]}, "terminal": {"frame": "1a", "x": 51.5, "y": 54.5, "bounds": [36, 31, 67, 78]}, "blackbook": {"frame": "1a", "x": 84.0, "y": 77.5, "bounds": [70, 60, 98, 95]}, "roster": {"frame": "1b", "x": 20.5, "y": 73.5, "bounds": [3, 56, 38, 91]}, "wallclock": {"frame": "1b", "x": 52.5, "y": 20.5, "bounds": [45, 6, 60, 35]}, "callconsole": {"frame": "1b", "x": 84.0, "y": 69.0, "bounds": [69, 45, 99, 93]}, "door609": {"frame": "2a", "x": 13.5, "y": 56.0, "bounds": [2, 20, 25, 92]}, "lamp": {"frame": "2a", "x": 54.5, "y": 12.5, "bounds": [48, 4, 61, 21]}, "floorplan": {"frame": "2a", "x": 87.0, "y": 42.0, "bounds": [76, 20, 98, 64]}, "oldconsole": {"frame": "2b", "x": 19.5, "y": 68.0, "bounds": [2, 41, 37, 95]}, "calllog": {"frame": "2b", "x": 55.0, "y": 75.5, "bounds": [42, 55, 68, 96]}, "service": {"frame": "2b", "x": 85.0, "y": 72.5, "bounds": [72, 49, 98, 96]}, "bed": {"frame": "3a", "x": 26.0, "y": 71.0, "bounds": [0, 44, 52, 98]}, "remote": {"frame": "3a", "x": 60.5, "y": 66.0, "bounds": [54, 43, 67, 89]}, "cardholder": {"frame": "3a", "x": 86.0, "y": 34.5, "bounds": [73, 14, 99, 55]}, "admission": {"frame": "3b", "x": 19.5, "y": 57.0, "bounds": [6, 29, 33, 85]}, "closure": {"frame": "3b", "x": 56.0, "y": 55.5, "bounds": [36, 25, 76, 86]}, "tag": {"frame": "3b", "x": 88.0, "y": 60.0, "bounds": [78, 37, 98, 83]}, "original": {"frame": "4a", "x": 21.0, "y": 65.5, "bounds": [5, 37, 37, 94]}, "newbook": {"frame": "4a", "x": 59.5, "y": 67.5, "bounds": [43, 40, 76, 95]}, "pen": {"frame": "4a", "x": 85.5, "y": 67.0, "bounds": [81, 41, 90, 93]}, "memo": {"frame": "4b", "x": 19.0, "y": 67.5, "bounds": [4, 39, 34, 96]}, "inknote": {"frame": "4b", "x": 50.5, "y": 68.0, "bounds": [38, 43, 63, 93]}, "calendar": {"frame": "4b", "x": 82.5, "y": 52.5, "bounds": [66, 22, 99, 83]}, "incident": {"frame": "5a", "x": 17.5, "y": 63.5, "bounds": [2, 37, 33, 90]}, "staffing": {"frame": "5a", "x": 51.5, "y": 58.0, "bounds": [35, 31, 68, 85]}, "oldphoto": {"frame": "5a", "x": 85.0, "y": 62.5, "bounds": [71, 43, 99, 82]}, "historical": {"frame": "5b", "x": 18.5, "y": 65.5, "bounds": [3, 40, 34, 91]}, "envelope": {"frame": "5b", "x": 52.0, "y": 62.5, "bounds": [35, 45, 69, 80]}, "dutybook": {"frame": "5b", "x": 84.0, "y": 59.5, "bounds": [70, 32, 98, 87]}, "currentdisplay": {"frame": "6a", "x": 22.5, "y": 54.0, "bounds": [1, 24, 44, 84]}, "dispatchphone": {"frame": "6a", "x": 56.5, "y": 71.0, "bounds": [45, 46, 68, 96]}, "legend": {"frame": "6a", "x": 85.0, "y": 58.5, "bounds": [71, 22, 99, 95]}, "currentroster": {"frame": "6b", "x": 17.0, "y": 58.5, "bounds": [2, 25, 32, 92]}, "legacydisplay": {"frame": "6b", "x": 51.0, "y": 66.5, "bounds": [33, 39, 69, 94]}, "roommap": {"frame": "6b", "x": 85.0, "y": 60.5, "bounds": [71, 27, 99, 94]}, "patientbed": {"frame": "7a", "x": 29.5, "y": 63.0, "bounds": [1, 30, 58, 96]}, "callhandset": {"frame": "7a", "x": 63.0, "y": 73.5, "bounds": [56, 52, 70, 95]}, "wallpanel": {"frame": "7a", "x": 88.0, "y": 33.5, "bounds": [79, 7, 97, 60]}, "dispatch": {"frame": "7b", "x": 17.0, "y": 64.5, "bounds": [2, 36, 32, 93]}, "statusboard": {"frame": "7b", "x": 52.5, "y": 57.5, "bounds": [35, 28, 70, 87]}, "transfer": {"frame": "7b", "x": 85.5, "y": 62.0, "bounds": [72, 34, 99, 90]}, "finalreport": {"frame": "8a", "x": 18.0, "y": 60.5, "bounds": [1, 28, 35, 93]}, "casefolder": {"frame": "8a", "x": 56.5, "y": 58.0, "bounds": [38, 25, 75, 91]}, "drive": {"frame": "8a", "x": 88.0, "y": 62.5, "bounds": [77, 53, 99, 72]}, "correction": {"frame": "8b", "x": 16.5, "y": 59.5, "bounds": [2, 34, 31, 85]}, "receipt": {"frame": "8b", "x": 49.5, "y": 59.0, "bounds": [34, 27, 65, 91]}, "newhandover": {"frame": "8b", "x": 83.0, "y": 59.0, "bounds": [68, 29, 98, 89]}}
for(const scene of SCENES)for(const role of ['A','B'] as const)for(const doc of scene.roles[role].evidence){const o=OBJECTS[doc.id];if(!o)throw Error(doc.id);doc.x=o.x;doc.y=o.y;doc.image="prop-"+doc.id}

// Investigation audio is determined by the displayed role/location, not the chapter default.
const investigationAmb:Record<Role,(string|null)[]>={A:["station","corridor","room","breakroom","archive","station","room","office"],B:["station","station","room","breakroom","archive","station","corridor","office"]}
export const investigationBeat=(stage:number,role:Role):Beat=>({photo:investigationPhoto(stage,role),amb:investigationAmb[role][stage]??null,bgm:stage===7?"closing":null})
for(const [stage,roles] of SCENES.entries())for(const role of ['A','B'] as const){
 const cues:Record<Role,(string|null)[][]>={A:[['paper','tap','paper'],[null,null,'paper'],[null,'tap',null],['paper','paper',null],['paper','paper',null],['tap',null,'paper'],[null,'tap','tap'],['paper','paper',null]],B:[['paper',null,'tap'],['tap','paper','paper'],['paper','paper','paper'],['paper','paper',null],['paper','paper','paper'],['paper','tap','paper'],['paper','tap','paper'],['paper','paper','paper']]}
 for(const [j,d] of roles.roles[role].evidence.entries()){d.sfx=cues[role][stage][j]}
}
