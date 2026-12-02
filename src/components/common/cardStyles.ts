// design-spec.md 3-3: two card variants only — no left accent bar, no shadow.
export function cardClassName(highlight: boolean): string {
  const base = 'flex flex-col gap-3 rounded-card-lg border px-[18px] pb-4 pt-[18px]'
  return highlight ? `${base} border-transparent bg-tint` : `${base} border-border bg-card`
}

// design-spec.md 5장: "이 날은 수업이 없어요" — the dashed border color is
// given as a literal in the spec, not promoted to a theme token there.
export const emptyDayCardClassName =
  'rounded-card-lg border border-dashed border-[#cfd5d2] px-[18px] py-7 text-center text-callout text-text-muted'
