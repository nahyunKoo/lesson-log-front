# 학생 앱 API

학생 앱(`/student`)이 부르는 요청이에요. 날짜와 상태 코드 약속은 [서버 API](server-api.md)와 같아요. 무엇을 왜 만드는지는 [학생 앱 기획](student-app.md)에 있어요.

## 꼭 지킬 것

- `POST /api/student/session`은 토큰 없이 받아요. 거기서 받은 `token`을 나머지 요청의 `Authorization: Bearer 토큰` 헤더로 보내요. 토큰이 없거나 막혔으면 `401`로 답해요. 그러면 연결 코드 화면이 다시 나와요.
- **어느 학생인지는 토큰으로만 정해요.** 주소나 본문으로 온 학생 아이디를 믿지 않아요.
- 다른 학생의 숙제, 코인, 결석은 응답에 넣지 않아요. 반 메모, 학생별 메모, 업무일지도 넣지 않아요.
- 코인과 가격은 서버가 계산해요. 화면이 보낸 금액은 없어요.
- `coins`는 모은 코인에서 쓴 코인을 뺀 값이에요. 선생님이 결과를 낮춰서 0보다 작아지면 `0`으로 보내요. 모자란 만큼은 다음에 받는 코인에서 채워요.

## `POST /api/student/session`

선생님이 준 연결 코드로 들어와요. 없거나 7일이 지났거나 이미 쓴 코드면 `404`로 답해요. 응답은 `{ "token": "긴 무작위 글자" }` 모양이에요.

요청

```json
{ "code": "482913" }
```

- 코드는 한 번만 쓸 수 있어요. 여러 번 틀리면 잠시 막아요. 숫자 6자리라서 막지 않으면 맞힐 수 있어요.
- 선생님이 코드를 재설정하면 예전 토큰도 바로 막아요.

## `GET /api/student/home`

숙제 탭에 보이는 것이에요. 앱을 열 때 가장 먼저 불러요.

응답

```json
{
  "coins": 135,
  "look": { "shape": "cat", "color": "#ffc02b", "hat": "beanie", "place": "meadow" },
  "lessons": [
    {
      "groupId": "group-1",
      "groupName": "중2 심화반",
      "nextClassDate": "2026-12-30",
      "homework": [
        {
          "id": "homework-1",
          "kind": "book",
          "title": "쎈 중2-1",
          "startPage": 84,
          "endPage": 87,
          "unit": "일차함수의 그래프",
          "isChecked": true,
          "isRangeChanged": false
        }
      ]
    }
  ],
  "latestResult": { "classDate": "2026-12-28", "result": "done" }
}
```

- `look`이 `null`이면 캐릭터를 고르는 화면이 나와요. 처음 들어온 학생이에요.
- `lessons`는 다니는 반마다 하나예요. `homework`는 가장 최근에 마친 수업에서 낸 숙제예요. 결석한 날의 숙제는 건너뛰어요.
- `unit`은 시작 쪽이 들어 있는 교재 단원이에요. 프린트이거나 단원을 모르면 `null`이에요.
- `nextClassDate`는 오늘부터 찾은 다음 수업이에요. 휴강은 빼고, 없으면 `null`이에요.
- 체크한 뒤에 쪽수나 교재가 바뀌면 `isChecked`를 `false`, `isRangeChanged`를 `true`로 줘요. 선생님이 교재 이름만 고친 것은 바뀐 것이 아니에요.

## `PUT /api/student/homework/:itemId/check`

숙제를 했다고 체크하거나 취소해요. 코인은 바뀌지 않아요. 응답은 `204`이고, 자기 숙제가 아니면 `404`로 답해요.

요청

```json
{ "isChecked": true }
```

## `GET /api/student/history`

지난 숙제를 **최근 날짜부터** 줘요.

응답

```json
{
  "coins": 135,
  "gifts": [{ "id": "gift-1", "date": "2026-12-28", "reason": "발표를 잘했어요", "coins": 15 }],
  "homework": [
    {
      "groupId": "group-1",
      "groupName": "중2 심화반",
      "classDate": "2026-12-28",
      "homework": [
        { "id": "homework-0", "kind": "book", "title": "쎈 중2-1", "startPage": 80, "endPage": 83 }
      ],
      "result": "done",
      "coins": 30
    }
  ]
}
```

- `classDate`는 숙제를 **확인한** 날이고, `homework`는 그날 확인한 숙제예요.
- `result`가 `absent`면 `homework`는 비우고 `coins`는 `null`이에요. 0코인이 아니라 다음에 확인한다는 뜻이에요.
- 반을 옮긴 학생이면 전에 다닌 반의 기록도 넣어요.
- `gifts`는 선생님이 따로 준 코인이에요.

## `GET /api/student/shop`

상점에 있는 것과 가격, 이미 가진 것을 줘요. 아직 캐릭터를 고르지 않았으면 `409`로 답해요.

응답

```json
{
  "coins": 135,
  "look": { "shape": "cat", "color": "#ffc02b", "hat": "beanie", "place": "meadow" },
  "items": [
    { "slot": "shape", "id": "cat", "name": "고양이", "price": 0, "isOwned": true },
    { "slot": "hat", "id": "crown", "name": "왕관", "price": 120, "isOwned": false },
    { "slot": "glasses", "id": "sunglasses", "name": "선글라스", "price": 60, "isOwned": false },
    { "slot": "outfit", "id": "hoodie", "name": "후드티", "price": 120, "isOwned": false },
    { "slot": "place", "id": "beach", "name": "바닷가", "price": 240, "isOwned": false }
  ]
}
```

- 전체 목록과 가격은 `src/api/mock/studentApp/shopItems.ts`에 있어요. 그림이 앱에 들어 있어서, 새 물건은 앱에 그림을 먼저 넣어야 팔 수 있어요.
- 화면에는 `items`의 순서대로 나와요.

## `POST /api/student/purchases`

입어 본 것을 한꺼번에 사고 바로 입어요. 응답은 `GET /api/student/shop`과 같아요.

요청

```json
{
  "itemIds": ["crown"],
  "look": { "shape": "cat", "color": "#ffc02b", "hat": "crown", "place": "meadow" }
}
```

- 코인이 모자라거나 없는 물건이면 아무것도 바꾸지 않고 `409`로 답해요.
- 이미 가진 것은 값을 다시 받지 않아요. 구매를 두 번 눌러도 코인은 한 번만 빠져요.
- 코인을 빼는 일과 물건을 주는 일은 한 번에 저장해요. 하나만 되면 안 돼요.

## `PUT /api/student/look`

모습을 바꿔요. 처음 캐릭터를 고를 때도 이 요청을 써요. 응답은 `204`이고, 가지지 않은 것을 입으려 하면 `409`로 답해요.

요청

```json
{ "shape": "bunny", "color": "#ff74b1", "glasses": "glasses", "place": "meadow" }
```

- 처음 한 번은 60코인짜리 모자나 안경 하나를 무료로 줘요.
- 벗은 자리는 칸을 빼요.
- 선생님 화면의 학생 `look`에도 같은 모습이 나와야 해요. `place`는 학생 앱에서만 써요.

## `GET /api/student/class`

다니는 반의 친구들이에요. 이름과 모습만 줘요.

응답

```json
[
  {
    "groupId": "group-1",
    "name": "중2 심화반",
    "place": "snow",
    "students": [
      {
        "id": "student-1",
        "name": "김민준",
        "look": { "shape": "cat", "color": "#ffc02b", "hat": "beanie" },
        "isMe": true
      },
      { "id": "student-2", "name": "이서연", "isMe": false }
    ]
  }
]
```
