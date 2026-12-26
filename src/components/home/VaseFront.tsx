import { useId } from 'react'

// docs/bouquet-spec.md 4: 화병 앞 SVG — 목이 잘록하고 입구가 좁은 모양 그대로,
// 112×124. 모양을 바꾸지 않는다. radialGradient id만 페이지 안에서 겹치지
// 않게 useId로 고유하게 만든다.
function VaseFront() {
  const gradientId = useId()

  return (
    <svg width="112" height="124" viewBox="0 0 112 124" style={{ overflow: 'visible' }} aria-hidden="true">
      <defs>
        <radialGradient id={gradientId} cx=".38" cy=".42" r=".75">
          <stop offset="0" stopColor="#fffafa" />
          <stop offset=".55" stopColor="#fbe9ec" />
          <stop offset="1" stopColor="#f0d2d9" />
        </radialGradient>
      </defs>
      <path
        d="M37 8 A19 4.5 0 0 0 75 8 C74.5 18 76 24 84 32 C102 48 108 70 104 88 C99 110 80 120 56 120 C32 120 13 110 8 88 C4 70 10 48 28 32 C36 24 37.5 18 37 8 Z"
        fill={`url(#${gradientId})`}
        stroke="#e2b6c2"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M37.6 9.2 A18.4 4 0 0 0 74.4 9.2"
        stroke="#fff"
        strokeWidth="1.6"
        fill="none"
        opacity=".7"
      />
      <path
        d="M26 52 C18 64 17 82 24 96"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
        opacity=".75"
      />
      <path
        d="M33 44 C31 46 29 48 28 50"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity=".6"
      />
    </svg>
  )
}

export default VaseFront
