export interface SegmentedPillsOption<T extends string> {
  value: T
  label: string
}

interface SegmentedPillsProps<T extends string> {
  options: SegmentedPillsOption<T>[]
  value: T
  onChange: (value: T) => void
  className?: string
}

// design-spec.md 5-5: 글라스 바(.lg-float, radius 999, padding 4) 안에서 선택된
// 것만 흰 알약, 나머지는 배경 없는 글자. 요일 · 학생 탭 · 숙제 상태 · 반 색 선택이
// 전부 이 모양을 공유한다.
function SegmentedPills<T extends string>({ options, value, onChange, className = '' }: SegmentedPillsProps<T>) {
  return (
    <div className={`lg-float flex gap-1 rounded-full p-1 ${className}`} role="tablist">
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.value)}
            className={`h-10 flex-1 rounded-full text-lg-sm font-bold transition-colors ${
              selected ? 'lg-solidpill text-lg-ink' : 'text-lg-ink-muted'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}

export default SegmentedPills
