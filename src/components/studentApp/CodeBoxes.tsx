interface CodeBoxesProps {
  code: string
  length: number
}

export function CodeBoxes({ code, length }: CodeBoxesProps) {
  return (
    <div
      role="status"
      aria-label={`입력한 숫자 ${code}`}
      className="my-5 flex justify-center gap-2"
    >
      {Array.from({ length }, (_, index) => (
        <span
          key={index}
          className={`flex h-14 w-[46px] max-w-[13vw] items-center justify-center rounded-ui text-[22px] font-bold ${
            index === code.length ? 'border-2 border-ui-accent' : 'border border-ui-border'
          }`}
        >
          {code[index]}
        </span>
      ))}
    </div>
  )
}
