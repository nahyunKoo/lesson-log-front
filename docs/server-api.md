# 서버 API

선생님 입력 화면이 지금 부르는 요청이에요. 서버가 이대로 답하면 화면 코드는 고치지 않아도 돼요. 학생 화면과 코인은 아직 없어요. 앞으로 만들 요청은 [제품 기획안](product-plan.md)의 7장에 있어요.

아래 예시는 `npm run test`가 화면의 실제 타입과 맞는지 확인해요. 모양을 바꾸려면 `src/types`와 이 문서를 함께 고쳐요.

## 연결하기

1. `.env.local`에 `VITE_API_URL=http://localhost:8080`처럼 서버 주소를 적고 `npm run dev`를 다시 켜요.
2. 서버에서 앱 주소를 CORS로 허용해요. 메서드는 `GET`, `PUT`, `POST`, 헤더는 `Content-Type`이 필요해요.

지금은 반 만들기, 홈, 일지 화면이 아직 폰에 저장된 데이터를 봐요. 그래서 서버를 연결하면 반은 서버에 미리 넣어 둬야 하고, 수업을 마친 뒤 열리는 업무일지 화면은 "일지를 찾을 수 없어요"로 나와요. 이 화면들은 새로 만들 때 연결해요.

## 공통 약속

- 날짜는 `2026-12-28`, 시간은 `19:00`처럼 한국 시간으로 적어요. 주소의 `:date`는 **수업한 날**이에요.
- 값이 없으면 `null`이에요. 단, 반의 `schedule`과 `color`는 없으면 칸을 빼요.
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
        "textbooks": ["쎈"]
      }
    ],
    "schedule": { "days": ["mon", "wed"], "startTime": "19:00", "endTime": "20:30" },
    "color": "lav"
  }
]
```

쓸 수 있는 값은 [`src/types/group.ts`](../src/types/group.ts)에 있어요.

## `GET /api/groups/:groupId/lessons/:date`

그날 반 전체의 기록이에요. **아직 쓰지 않은 날도 `404`가 아니라 빈 기록으로 답해요.**

응답

```json
{
  "groupId": "group-1",
  "groupName": "중2 심화반",
  "classDate": "2026-12-28",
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
| `entry` | 저장한 기록. 아직 없으면 `progress`에 지난 진도를 넣고 나머지는 비워요 |
| `isSaved` | 이날 이 학생을 저장한 적이 있는지 |
| `previous` | 이날보다 앞서 **마친** 수업 중, 결석하지 않은 가장 최근 수업. 없으면 `null` |
| `nextPageByBook` | 교재마다 마지막 숙제 끝 쪽의 다음 쪽 |
| `journalId` | 수업을 마쳐서 만든 업무일지. 아직이면 `null` |
| `hasUnfinishedChanges` | 마친 뒤에 다시 고쳤는지 |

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
  ]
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
