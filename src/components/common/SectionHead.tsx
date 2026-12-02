// design-spec.md 3-5: section title row shared by both pages
// ("수업 그룹" · "N개", "11월 30일 월요일" · "수업 1개", etc.)
interface SectionHeadProps {
  title: string
  trailing?: string
}

function SectionHead({ title, trailing }: SectionHeadProps) {
  return (
    <div className="flex items-baseline justify-between px-1">
      <h2 className="text-headline font-bold text-text">{title}</h2>
      {trailing && <span className="text-footnote text-text-muted">{trailing}</span>}
    </div>
  )
}

export default SectionHead
