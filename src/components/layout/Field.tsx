import type { InputHTMLAttributes } from 'react'

type FieldProps = InputHTMLAttributes<HTMLInputElement>

// design-spec.md 5-5: 반투명 흰 입력칸. 높이 50, 가로 패딩 16, 글자 16px(Tailwind
// 기본 text-base와 값이 같아 별도 토큰 없이 재사용), placeholder는 비활성 글자 색.
function Field({ className = '', ...rest }: FieldProps) {
  return (
    <input
      className={`lg-field h-[50px] rounded-lg-cell px-4 text-base text-lg-ink placeholder:text-lg-ink-disabled ${className}`}
      {...rest}
    />
  )
}

export default Field
