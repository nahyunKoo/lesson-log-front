interface MemoRowProps {
  name: string
  memo: string
  onChange: (memo: string) => void
}

export function MemoRow({ name, memo, onChange }: MemoRowProps) {
  return (
    <li className="border-b border-ui-line">
      <label className="grid grid-cols-[84px_minmax(0,1fr)] items-center gap-2 px-5 py-1">
        <span className="text-ui-control font-semibold wrap-anywhere">{name}</span>
        <textarea
          aria-label={`${name} 메모`}
          placeholder="메모 쓰기"
          rows={1}
          value={memo}
          onChange={(event) => onChange(event.target.value)}
          className="field-sizing-content max-h-40 min-h-11 w-full resize-none rounded-ui px-3 py-2.5 text-ui-control placeholder:text-ui-ink-sub focus:outline-2 focus:outline-ui-accent"
        />
      </label>
    </li>
  )
}
