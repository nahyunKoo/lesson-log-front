# 서버 API

선생님 화면이 지금 부르는 요청이에요. 서버가 이대로 답하면 화면 코드는 고치지 않아도 돼요. 학생 앱이 부르는 요청은 [학생 앱 API](student-api.md)에 따로 있어요.

아래 예시는 `npm run test`가 화면의 실제 타입과 맞는지 확인해요. 모양을 바꾸려면 `src/types`와 이 문서를 함께 고쳐요.

## 연결하기

1. `.env.local`에 `VITE_API_URL=http://localhost:8080`처럼 서버 주소를 적고 `npm run dev`를 다시 켜요.
2. 서버에서 앱 주소를 CORS로 허용해요. 메서드는 `GET`, `PUT`, `POST`, `DELETE`, 헤더는 `Content-Type`과 `Authorization`이 필요해요. 로그인 쿠키를 쓰므로 `Access-Control-Allow-Credentials: true`를 답하고, 허용 주소에는 `*` 대신 앱 주소를 적어요.
3. 배포할 때는 앱과 서버의 주소를 같게 맞춰요. 아이폰은 주소가 다른 서버의 쿠키를 막아서 로그인이 풀려요. `vercel.json`의 `rewrites` 맨 앞에 `{ "source": "/api/(.*)", "destination": "https://서버주소/api/$1" }`을 넣고, `VITE_API_URL`에는 앱 주소를 적으면 돼요.

## 만드는 순서

주소를 넣으면 **모든 요청이 한꺼번에** 서버로 가요. 아직 안 만든 요청이 있는 화면은 오류가 나니, 다 만들 때까지는 자기 컴퓨터의 `.env.local`에만 주소를 넣어요.

| 순서 | 만들 것 | 되면 확인할 화면 |
|---|---|---|
| 1 | 로그인, 선생님 | 로그인, 반 탭의 선생님 |
| 2 | 교재, 학생, 반 | 반 탭 |
| 3 | 수업과 일지 | 오늘, 일지 쓰기, 달력 |
| 4 | 코인, 학생 연결 코드 | 반 화면의 `코인 주기`와 연결 코드 |
| 5 | [학생 앱 API](student-api.md) | `/student` |

## 공통 약속

- 날짜는 `2026-12-28`, 시간은 `19:00`처럼 한국 시간으로 적어요. 주소의 `:date`는 **수업한 날**이에요.
- 값이 없으면 `null`이에요. 단, 반의 `schedule`, `color`, `place`, 학생의 `look`, `look`의 `hat`·`glasses`·`outfit`, 학생 기록의 `memo`는 없으면 칸을 빼요.
- 성공은 `200`, 돌려줄 내용이 없으면 `204`예요. 없는 반이나 학생은 `404`, 지금 상태에서 할 수 없는 일은 `409`로 답해요.
- 예시와 모양이 다르면 화면은 실패로 보고 안내를 띄워요.
- `POST /api/login`, `POST /api/teacher-codes/check`, `POST /api/teacher-codes/use`를 뺀 모든 요청은 로그인해야 해요. 아니면 `401`로 답해요. 단, `/api/student/`로 시작하는 요청은 선생님 로그인을 보지 않고 [학생 토큰](student-api.md)을 봐요. `/api/students`는 선생님 요청이에요.
- 관리자(`admin`)는 모든 반을 봐요. 맡은 반만 보는 선생님(`member`)에게는 자기가 담당인 반과 그 반의 수업, 일지, 학생만 줘요. 반이 없는 학생은 함께 줘요. 다른 반을 주소로 부르면 `404`로 답해요. 화면에서 숨기는 것으로는 부족해서 **서버가 꼭 확인해야 해요.**

## `GET /api/me`

지금 로그인한 선생님이에요. 앱을 열 때 가장 먼저 불러요. `401`이면 로그인 화면이 나와요.

응답

```json
{ "id": "teacher-1", "name": "한지우", "role": "admin" }
```

## `POST /api/login`

맞으면 로그인 쿠키를 심고 `204`로 답해요. 아이디나 비밀번호가 다르면 어느 쪽이 틀렸는지 알리지 않고 `401`로 답해요.

요청

```json
{ "loginId": "jiwoo", "password": "비밀번호" }
```

- 쿠키는 `HttpOnly`, `Secure`, `SameSite=Lax`로 심어요.
- 비밀번호는 그대로 저장하지 않고 `bcrypt`나 `argon2`로 바꿔서 저장해요.
- 여러 번 틀리면 잠시 막아요. 코드를 확인하는 두 요청도 똑같이 막아요.

## `POST /api/logout`

로그인을 끝내고 쿠키를 지워요. 응답은 `204`예요.

## `POST /api/teacher-codes/check`

초대받은 선생님이 넣은 연결 코드를 확인해요. 없거나 7일이 지났거나 이미 쓴 코드면 `404`로 답해요.

요청

```json
{ "code": "K7MPQ2" }
```

응답은 코드 주인의 이름이에요. `{ "name": "오태경" }` 모양이에요.

## `POST /api/teacher-codes/use`

로그인할 아이디와 비밀번호를 정하고 바로 로그인해요. 응답은 `204`이고, 다른 선생님이 쓰는 아이디면 `409`로 답해요. 쓴 코드는 바로 못 쓰게 해요. 비밀번호를 재설정한 것이면 예전 비밀번호와 로그인도 모두 끊어요.

요청

```json
{ "code": "K7MPQ2", "loginId": "taekyung", "password": "새로 정한 비밀번호" }
```

## `GET /api/teachers`

관리자에게는 모든 선생님을, 맡은 반만 보는 선생님에게는 자기만 줘요.

응답

```json
[
  { "id": "teacher-1", "name": "한지우", "role": "admin", "isConnected": true },
  { "id": "teacher-3", "name": "오태경", "role": "member", "isConnected": false }
]
```

`isConnected`는 연결 코드로 아이디와 비밀번호를 정했는지예요.

## `POST /api/teachers`

선생님을 초대해요. 관리자만 할 수 있고, 아니면 `403`이에요. 응답은 `GET /api/teachers`의 한 명과 같아요.

요청

```json
{ "name": "오태경", "role": "member" }
```

## `POST /api/teachers/:teacherId/code`

연결 코드를 줘요. 초대와 비밀번호 재설정에 함께 써요. 관리자만 할 수 있어요. 아직 쓸 수 있는 코드가 있으면 그 코드를 그대로 줘요. 영어 대문자와 숫자 6자리이고, `0`과 `O`, `1`과 `I`처럼 헷갈리는 글자는 빼요.

응답

```json
{ "code": "K7MPQ2" }
```

## `DELETE /api/teachers/:teacherId`

선생님을 내보내거나 초대를 취소해요. 관리자만 할 수 있어요. 응답은 `204`예요. 맡은 반이 있거나 자기 자신이면 `409`로 답해요. 쓴 일지는 남겨요.

## `GET /api/groups`

선생님의 반과 학생이에요. 반이 없으면 `[]`이에요.

응답

```json
[
  {
    "id": "group-1",
    "name": "중2 심화반",
    "teacherId": "teacher-1",
    "students": [
      {
        "id": "student-1",
        "name": "김민준",
        "schoolLevel": "middle",
        "grade": 2,
        "semester": "second",
        "textbooks": ["쎈"],
        "look": { "shape": "bunny", "color": "#ff74b1", "hat": "crown" }
      }
    ],
    "schedule": {
      "days": ["mon", "sat"],
      "startTime": "19:00",
      "endTime": "20:30",
      "timesByDay": { "sat": { "startTime": "10:00", "endTime": "11:30" } }
    },
    "coinsPerWeek": 60,
    "color": "lav",
    "place": "meadow"
  }
]
```

- `coinsPerWeek`는 이 반 학생이 숙제를 모두 하면 일주일에 받는 코인이에요. 10부터 200까지이고 기본은 60이에요.
- `look`은 학생의 캐릭터예요. 수업과 일지의 `students`에도 같은 값을 넣어요. 없으면 화면이 아이디로 하나를 골라요.
- `look.shape`는 캐릭터 17종 중 하나예요. 쓸 수 있는 값은 [`src/types/character.ts`](../src/types/character.ts)에 있어요.
- `teacherId`는 담당 선생님이에요. 신규 반은 만든 선생님이 담당이에요.
- `timesByDay`에는 기본 시간과 다른 요일만 넣어요. 모두 같으면 칸을 빼요.

`place`는 반마다 다른 배경이에요. `meadow` 들판, `beach` 바닷가, `forest` 가을 숲, `snow` 눈밭, `night` 밤 캠프가 있어요.

쓸 수 있는 값은 [`src/types/group.ts`](../src/types/group.ts)에 있어요.

## `POST /api/groups`

반을 만들어요. 응답은 만든 반이고, 모양은 `GET /api/groups`의 한 개와 같아요. 이름이 같은 반이 있으면 `409`로 답해요.

요청

```json
{
  "name": "중1 심화",
  "place": "beach",
  "teacherId": "teacher-1",
  "schedule": { "days": ["tue", "thu"], "startTime": "16:00", "endTime": "17:30" },
  "coinsPerWeek": 60,
  "studentIds": ["student-1", "student-2"]
}
```

## `PUT /api/groups/:groupId`

반 정보와 학생을 통째로 바꿔요. 응답은 `204`, 이름이 같은 다른 반이 있으면 `409`예요.

요청

```json
{
  "name": "중1 심화",
  "place": "night",
  "teacherId": "teacher-2",
  "schedule": {
    "days": ["tue", "sat"],
    "startTime": "16:00",
    "endTime": "17:30",
    "timesByDay": { "sat": { "startTime": "10:00", "endTime": "11:30" } }
  },
  "coinsPerWeek": 100,
  "studentIds": ["student-1"]
}
```

- **`coinsPerWeek`를 바꿔도 이미 마친 수업의 코인은 그대로 둬요.** 바꾼 뒤에 처음 마치는 수업부터 새 값으로 줘요.
- **시간표를 바꿔도 이미 지난 수업은 그대로 둬요.** 오늘 쓰기 시작한 수업도 그대로예요. 지난 날의 요일이 바뀌면 쓰지도 않은 수업이 밀린 일지로 나타나요.
- 반에서 뺀 학생은 지우지 않아요. `GET /api/students`에 계속 나와야 다른 반에 넣을 수 있어요.

## `DELETE /api/groups/:groupId`

반을 지워요. 응답은 `204`예요. 앞으로 잡힌 수업만 없애고 업무일지와 학생은 남겨요.

## `GET /api/groups/:groupId/lessons`

반 화면의 `지난 일지`예요. 어제까지의 수업과 이미 마친 오늘 수업을 **최근 날짜부터** 줘요. 휴강한 수업은 빼요. 없으면 `[]`이에요.

응답의 모양은 `GET /api/lessons`와 같아요.

## `GET /api/students`

등록한 학생 모두예요. 반이 없는 학생도 넣어요. 신규 반을 만들거나 반을 수정할 때 이 중에서 골라요.

응답

```json
[
  {
    "id": "student-1",
    "name": "김민준",
    "schoolLevel": "middle",
    "grade": 2,
    "semester": "second",
    "textbooks": ["쎈"],
    "look": { "shape": "bunny", "color": "#ff74b1", "hat": "crown" },
    "number": "260001",
    "isConnected": true,
    "coins": 70
  }
]
```

- `number`는 학생 아이디예요. 등록할 때 서버가 정하고 바꾸지 않아요. 앞 두 자리는 등록한 해예요.
- `isConnected`는 학생 앱에 연결 코드를 넣었는지예요.
- `coins`는 지금까지 모은 코인이에요. 학생이 상점에서 쓴 코인은 빼지 않아요.

`textbooks`는 최근에 숙제로 낸 책부터예요. 수업을 마치면 그날 낸 책을 맨 앞에 넣어요. 새로 등록한 학생도 다음 수업부터 쓰던 책이 먼저 나와요.

## `POST /api/students`

학생을 등록해요. 응답은 등록한 학생이고, 모양은 `GET /api/students`의 한 명과 같아요.

요청

```json
{ "name": "김민준", "schoolLevel": "middle", "grade": 2 }
```

- `semester`는 서버가 오늘 날짜로 정해요. 3월부터 8월은 `first`, 나머지는 `second`예요.
- 이름이 같은 학생이 있어도 등록해요. 학생은 이름이 아니라 `id`로 구분해요.

## `PUT /api/students/:studentId`

학생 정보를 바꿔요. 그 학생이 다니는 모든 반에 바로 보여요. 응답은 `204`예요.

요청

```json
{ "name": "김민준", "schoolLevel": "middle", "grade": 3, "semester": "first" }
```

## `DELETE /api/students/:studentId`

학생을 지워요. 다니는 반에서도 빼고, 코인과 앱 연결도 지워요. 쓴 일지는 남겨요. 응답은 `204`예요. 반에 혼자 있는 학생이면 `409`로 답해요.

## `GET /api/students/:studentId/lessons`

학생 화면의 `수업 기록`이에요. 마친 수업 중 이 학생의 기록이 있는 것을 **최근 날짜부터** 줘요. 반을 옮긴 학생이면 전에 다닌 반의 기록도 넣어요.

응답

```json
[
  {
    "groupId": "group-1",
    "groupName": "중2 심화반",
    "classDate": "2026-12-28",
    "result": "done",
    "progress": "일차함수의 활용",
    "homework": [
      { "id": "homework-2", "kind": "book", "title": "쎈 중2-1", "startPage": 84, "endPage": 88 }
    ],
    "memo": "오답 노트 가져오기"
  }
]
```

`result`는 그날 확인한 지난 숙제이고, `homework`는 그날 새로 낸 숙제예요.

## `GET /api/students/:studentId/coins`

이 학생이 받은 코인을 **최근 날짜부터** 줘요.

응답

```json
[
  {
    "id": "gift-1",
    "date": "2026-12-28",
    "reason": "어려운 문제를 끝까지 풀었어요",
    "amount": 10,
    "isGift": true
  },
  {
    "id": "journal-1",
    "date": "2026-12-23",
    "reason": "숙제 다 함",
    "groupName": "중2 심화반",
    "amount": 30,
    "isGift": false
  }
]
```

- `isGift`가 `true`면 선생님이 직접 준 코인이에요. 이것만 취소할 수 있어요.
- 숙제 코인은 수업을 마칠 때 서버가 정해요. 다 하면 `coinsPerWeek ÷ 그 반의 일주일 수업 횟수`, 일부만 하면 그 절반이고 반올림해요. 같은 수업을 두 번 마쳐도 한 번만 넣고, 결과를 고치면 차액만 바꿔요.
- 금액을 정한 뒤에는 저장해 두세요. 나중에 `coinsPerWeek`나 시간표를 바꾸거나 반을 지워도 이미 준 코인은 그대로예요.

## `POST /api/coin-gifts`

고른 학생에게 코인을 줘요. `amount`는 한 사람이 받는 양이고 5부터 100까지예요. `reason`은 30자까지예요.

요청

```json
{ "studentIds": ["student-1", "student-2"], "amount": 10, "reason": "선생님 보너스" }
```

응답은 만든 기록의 `id`예요. 학생마다 하나씩 `{ "ids": ["gift-1", "gift-2"] }`로 줘요. 화면의 `되돌리기`에 써요.

## `POST /api/coin-gifts/cancel`

준 코인을 취소해요. 응답은 `204`예요. 이미 써서 잔액이 0보다 작아지면 아무것도 바꾸지 않고 `409`로 답해요.

요청

```json
{ "ids": ["gift-1", "gift-2"] }
```

## `POST /api/student-codes`

앱에 연결 안 한 학생의 연결 코드를 줘요. 코드는 숫자 6자리이고, 7일 안에 한 번만 쓸 수 있어요. 아직 쓸 수 있는 코드가 있으면 새로 만들지 않고 그 코드를 줘요. 이미 연결한 학생은 응답에서 빼요.

요청

```json
{ "studentIds": ["student-1", "student-2"] }
```

응답은 `[{ "studentId": "student-1", "code": "482913" }]` 모양이에요.

## `POST /api/students/:studentId/reset-connection`

학생이 폰을 바꿨을 때 써요. 지금 연결과 예전 코드를 바로 막고 새 코드를 줘요. 코인과 캐릭터는 그대로 둬요.

응답

```json
{ "studentId": "student-1", "code": "482913" }
```

## `GET /api/textbooks`

학원에서 쓰는 교재와 목차예요. 진도를 단원 중에서 고르고, 숙제를 단원의 시작 쪽부터 낼 때 써요.

응답

```json
[
  {
    "id": "book-1",
    "name": "쎈 중2-1",
    "schoolLevel": "middle",
    "grade": 2,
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

## `POST /api/textbooks`

교재를 추가해요. 응답은 `204`, 이름이 같은 교재가 있으면 `409`예요.

요청

```json
{
  "name": "쎈 중2-2",
  "schoolLevel": "middle",
  "grade": 2,
  "units": [{ "name": "삼각형의 성질", "startPage": 8 }]
}
```

## `PUT /api/textbooks/:textbookId`

교재 이름, 학년, 목차를 통째로 바꿔요. 응답은 `204`, 이름이 같은 다른 교재가 있으면 `409`예요.

요청

```json
{
  "name": "쎈 중2-2 개정판",
  "schoolLevel": "middle",
  "grade": 2,
  "units": [
    { "name": "삼각형의 성질", "startPage": 8 },
    { "name": "사각형의 성질", "startPage": 34 }
  ]
}
```

이름이 바뀌면 학생의 `textbooks`와 저장된 숙제의 `title`도 함께 바꿔요. 이미 만든 업무일지의 글은 그대로 둬요.

## `DELETE /api/textbooks/:textbookId`

교재를 지워요. 학생의 `textbooks`에서도 빼고, 쓴 일지는 그대로 둬요. 응답은 `204`예요.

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
    "isOff": false,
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
| `startTime`, `endTime` | 그 요일의 시간. 보강이거나 시간을 바꾼 수업이면 고른 시간. 둘 다 없으면 `null` |
| `isExtra` | 시간표에 없는 날에 한 수업(보강)인지. 시간표를 정하지 않은 반이면 `false` |
| `isOff` | 휴강한 수업인지. 홈과 밀린 일지에서는 빠지고, 달력에서 그 날짜를 누르면 `휴강`으로 보여요 |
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
  "startTime": "19:00",
  "endTime": "20:30",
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

## `POST /api/groups/:groupId/lessons/:date/move`

그날 수업 하나만 다른 날짜나 시간으로 옮겨요. 매주 시간표는 그대로예요.

요청

```json
{ "startTime": "17:00", "endTime": "18:30", "classDate": "2026-12-30" }
```

응답은 `204`예요. 이미 마친 수업이거나, 옮길 날에 그 반 수업(휴강 포함)이 있으면 `409`로 답해요.

- 쓰던 기록과 반 메모도 함께 옮겨요. 원래 날짜에는 수업이 없어야 해요.
- 옮긴 수업은 보강이 아니에요. `isExtra`는 `false`예요. 보강을 옮기면 계속 `true`예요.
- 옮긴 수업을 원래 날짜로 다시 옮기면 처음과 같아져요. 화면의 `되돌리기`가 이렇게 해요.

## `POST /api/groups/:groupId/lessons/:date/off`

그날 수업을 휴강으로 바꿔요. 요청 내용은 없고 응답은 `204`예요. 이미 마친 수업이면 `409`로 답해요.

쓰던 기록은 지우지 않아요. 같은 주소로 `DELETE`를 보내면 휴강을 취소하고, 그 기록이 다시 보여요.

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
