import type { ReactNode } from 'react'

interface SectionProps {
  title?: string
  /** 제목 오른쪽 보조 글자, 예: "옆으로 넘겨 보기", "가까운 순", "전체 보기". */
  hint?: string
  children: ReactNode
}

// design-spec.md 5-0: 섹션 제목(16/800) + 오른쪽 보조 글자(12) + 내용. 내용 간격은
// --spacing-lg-section, 다음 섹션과는 --spacing-lg-section-gap.
function Section({ title, hint, children }: SectionProps) {
  return (
    <section className="mt-lg-section-gap">
      {(title || hint) && (
        <div className="mb-lg-section flex items-end justify-between">
          {title && <h2 className="text-lg-lg font-extrabold text-lg-ink-sub">{title}</h2>}
          {hint && <span className="text-lg-xs text-lg-ink-faint">{hint}</span>}
        </div>
      )}
      <div className="flex flex-col gap-lg-section">{children}</div>
    </section>
  )
}

export default Section
