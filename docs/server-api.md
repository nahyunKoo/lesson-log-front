# 서버 API

선생님 입력 화면이 지금 부르는 요청이에요. 서버가 이대로 답하면 화면 코드는 고치지 않아도 돼요. 학생 화면과 코인은 아직 없어요. 앞으로 만들 요청은 [제품 기획안](product-plan.md)의 7장에 있어요.

아래 예시는 `npm run test`가 화면의 실제 타입과 맞는지 확인해요. 모양을 바꾸려면 `src/types`와 이 문서를 함께 고쳐요.

## 연결하기

1. `.env.local`에 `VITE_API_URL=http://localhost:8080`처럼 서버 주소를 적고 `npm run dev`를 다시 켜요.
2. 서버에서 앱 주소를 CORS로 허용해요. 메서드는 `GET`, `PUT`, `POST`, `DELETE`, 헤더는 `Content-Type`이 필요해요.

반 만들기와 반 정보 화면은 아직 폰에 저장된 데이터를 봐요. 그래서 서버를 연결하면 반은 서버에 미리 넣어 둬야 해요. 이 화면들은 새로 만들 때 연결해요.

## 공통 약속

- 날짜는 `2026-12-28`, 시간은 `19:00`처럼 한국 시간으로 적어요. 주소의 `:date`는 **수업한 날**이에요.
- 값이 없으면 `null`이에요. 단, 반의 `schedule`, `color`, `place`, 학생의 `look`, 학생 기록의 `memo`는 없으면 칸을 빼요.
- 성공은 `200`, 돌려줄 내용이 없으면 `204`예요. 없는 반이나 학생은 `404`로 답해요.
- 예시와 모양이 다르면 화면은 실패로 보고 안내를 띄워요.
- 로그인은 아직 정하지 않았어요. 정하기 전에는 실제 학생 정보를 서버에 넣지 않아요.

## `GET /api/groups`

선생님의 반과 학생이에요. 반이 없으면 `[]`이에요.

응답

```json
[
  {
    "id": "group-1",
    "name": "중2 심화반",
    "students": [
      {
        "id": "student-1",
        "name": "김민준",
        "schoolLevel": "middle",
        "grade": 2,
        "semester": "second",
        "textbooks": ["쎈"],
        "look": { "shape": "bunny", "color": "#ff74b1", "accessory": "crown" }
      }
    ],
    "schedule": {
      "days": ["mon", "sat"],
      "startTime": "19:00",
      "endTime": "20:30",
      "timesByDay": { "sat": { "startTime": "10:00", "endTime": "11:30" } }
    },
    "color": "lav",
    "place": "meadow"
  }
]
```

- `look`은 학생의 캐릭터예요. 수업과 일지의 `students`에도 같은 값을 넣어요. 없으면 화면이 아이디로 하나를 골라요.
- `look.shape`는 캐릭터 17종 중 하나예요. 쓸 수 있는 값은 [`src/types/character.ts`](../src/types/character.ts)에 있어요.
- `timesByDay`에는 기본 시간과 다른 요일만 넣어요. 모두 같으면 칸을 빼요.

`place`는 반마다 다른 배경이에요. `meadow` 들판, `beach` 바닷가, `forest` 가을 숲, `snow` 눈밭, `night` 밤 캠프가 있어요.

쓸 수 있는 값은 [`src/types/group.ts`](../src/types/group.ts)에 있어요.

## `GET /api/textbooks`

학원에서 쓰는 교재와 목차예요. 진도를 단원 중에서 고르고, 숙제를 단원의 시작 쪽부터 낼 때 써요.

응답

```json
[
  {
    "id": "book-1",
    "name": "쎈 중2-1",
    "units": [
      { "name": "일차함수의 그래프", "startPage": 76 },
      { "name": "일차함수와 일차방정식", "startPage": 100 }
    ]
  }
]
```

| 값 | 뜻 |
|---|---|
| `name` | 학생의 `textbooks`와 숙제의 `title`에 쓰는 이름. 겹치면 안 돼요 |
| `units` | 책에 나온 순서대로. 목차를 아직 안 넣었으면 `[]`이고, 그때는 진도를 직접 써요 |

## `GET /api/lessons?from=:date&to=:date`

`from`부터 `to`까지(두 날 모두 포함) 모든 반의 수업이에요. 홈과 일지 달력이 써요. 날짜, 시작 시간 순서로 줘요.

응답

```json
[
  {
    "groupId": "group-1",
    "groupName": "중2 심화반",
    "place": "meadow",
    "classDate": "2026-12-28",
    "startTime": "19:00",
    "endTime": "20:30",
    "isExtra": false,
    "progress": "일차함수",
    "note": "",
    "students": [
      { "id": "student-1", "name": "김민준", "result": "done", "isSaved": true }
    ],
    "journalId": null,
    "hasUnfinishedChanges": false
  }
]
```

| 값 | 뜻 |
|---|---|
| 넣을 수업 | 시간표에 있는 날과, 시간표에 없어도 기록이 있는 날. 지난 날짜는 **그 반을 처음 기록한 날부터** 넣어요 |
| `startTime`, `endTime` | 그 요일의 시간. 보강이면 추가할 때 고른 시간. 둘 다 없으면 `null` |
| `isExtra` | 시간표에 없는 날에 한 수업(보강)인지. 시간표를 정하지 않은 반이면 `false` |
| `progress` | 그날 가장 많은 학생이 나간 진도. 없으면 `""` |
| `students[].result` | 지난 숙제를 확인한 결과. 아직이면 `null` |
| `journalId` | 업무일지. `null`인데 날짜가 지났으면 화면이 밀린 일지로 보여줘요 |
| `hasUnfinishedChanges` | 마친 뒤에 고치고 아직 다시 마치지 않았는지. `true`면 화면이 `수정 중`으로 보여줘요 |

반을 지워도 그 반의 업무일지는 남겨요. 이때 `students`는 `[]`이에요.

## `GET /api/groups/:groupId/lessons/:date`

그날 반 전체의 기록이에요. **아직 쓰지 않은 날도 `404`가 아니라 빈 기록으로 답해요.**

응답

```json
{
  "groupId": "group-1",
  "groupName": "중2 심화반",
  "place": "meadow",
  "classDate": "2026-12-28",
  "isExtra": false,
  "previousProgress": "일차함수",
  "note": "",
  "students": [
    {
      "id": "student-1",
      "name": "김민준",
      "textbooks": ["쎈"],
      "entry": {
        "studentId": "student-1",
        "previousResult": null,
        "progress": "일차함수",
        "homework": []
      },
      "isSaved": false,
      "previous": {
        "classDate": "2026-12-21",
        "homework": [
          { "id": "homework-1", "kind": "book", "title": "쎈", "startPage": 80, "endPage": 83 }
        ]
      },
      "nextPageByBook": { "쎈": 84 }
    }
  ],
  "journalId": null,
  "hasUnfinishedChanges": false
}
```

| 값 | 뜻 |
|---|---|
| `previousProgress` | 이날보다 앞서 마친 가장 최근 수업의 반 진도. 없으면 `""` |
| `entry` | 저장한 기록. 아직 없으면 `progress`에 지난 진도를 넣고 나머지는 비워요. 반 진도를 따라가던 학생이 결석했거나 새로 왔으면 반의 가장 최근 진도를 넣어요 |
| `isSaved` | 이날 이 학생을 저장한 적이 있는지 |
| `previous` | 이날보다 앞서 **마친** 수업 중, 결석하지 않은 가장 최근 수업. 없으면 `null` |
| `nextPageByBook` | 교재마다 마지막 숙제 끝 쪽의 다음 쪽 |
| `journalId` | 수업을 마쳐서 만든 업무일지. 아직이면 `null` |
| `hasUnfinishedChanges` | 마친 뒤에 다시 고쳤는지 |
| `students` | 마친 지난 수업이면 **그날 기록이 있는 학생만**. 그만둔 학생도 넣고, 나중에 들어온 학생은 빼요 |

## `PUT /api/groups/:groupId/lessons/:date/students/:studentId`

학생 한 명을 자동 저장해요. 받은 내용으로 **통째로 바꿔요**. 같은 요청이 두 번 와도 결과가 같아야 해요.

요청

```json
{
  "studentId": "student-1",
  "previousResult": "done",
  "progress": "일차함수의 활용",
  "homework": [
    { "id": "homework-2", "kind": "book", "title": "쎈", "startPage": 84, "endPage": 88 },
    { "id": "homework-3", "kind": "print", "title": "프린트", "startPage": null, "endPage": null }
  ],
  "memo": "오답 노트 가져오기"
}
```

응답은 `204`예요.

- `previousResult`는 `done` 다 함, `partial` 일부, `not-done` 안 함, `absent` 결석, `null` 아직 안 고름이에요.
- 쓰는 도중에도 저장돼요. 끝 쪽이 비었거나 시작보다 작아도 막지 말고 그대로 저장해요.

## `PUT /api/groups/:groupId/lessons/:date/note`

반 메모를 자동 저장해요.

요청

```json
{ "note": "다음 주 휴강" }
```

응답은 `204`예요.

## `POST /api/groups/:groupId/lessons/:date/complete`

수업을 마치고 업무일지를 만들어요. 요청 내용은 없어요. **이미 마친 수업이면 새로 만들지 않고 같은 일지를 고친 뒤 같은 `journalId`를 돌려줘요.**

응답

```json
{ "journalId": "journal-1" }
```

업무일지 문장은 [`src/utils/formatJournal.ts`](../src/utils/formatJournal.ts)와 같은 모양으로 만들어요.

## `POST /api/groups/:groupId/lessons/:date/extra`

시간표에 없는 날에 보강을 추가해요.

요청

```json
{ "startTime": "15:00", "endTime": "16:30", "studentIds": ["student-1"] }
```

응답은 `204`예요. 그 반에 이미 수업이 있는 날이면 `409`로 답해요.

- 추가한 뒤에는 그날 수업의 `students`에 `studentIds`의 학생만 넣어요.
- 같은 주소로 `DELETE`를 보내면 추가한 보강을 지워요. 이미 쓰기 시작했으면 지우지 말고 `409`로 답해요.

## `GET /api/journals/:journalId`

업무일지 하나예요.

응답

```json
{
  "id": "journal-1",
  "groupId": "group-1",
  "groupName": "중2 심화반",
  "place": "meadow",
  "classDate": "2026-12-28",
  "updatedAt": "2026-12-28T20:40:00+09:00",
  "title": "12/28 (월) 중2 심화반 수업일지",
  "content": "[김민준]\n숙제 O\n진도: 중2-2 일차함수\n숙제: 쎈 p.84~88",
  "students": [
    {
      "id": "student-1",
      "name": "김민준",
      "result": "done",
      "text": "[김민준]\n숙제 O\n진도: 중2-2 일차함수\n숙제: 쎈 p.84~88"
    }
  ]
}
```

`students[].text`는 `학생별 복사`를 누르면 복사되는 글이에요.

## `DELETE /api/journals/:journalId`

업무일지와 그날 쓰던 기록을 함께 지워요. 응답은 `204`예요. 되돌릴 수 없어요.
