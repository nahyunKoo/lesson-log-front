import { type ReactNode, useState } from 'react'

import { GRADE_OPTIONS } from '../../utils/studentGrade'
import { createUnit, type TextbookDraft, type UnitDraft } from '../../utils/textbookForm'
import { Button } from '../common/Button'
import { PlusIcon } from '../common/icons'
import { SelectField } from '../common/SelectField'
import { TextField } from '../common/TextField'
import { PasteUnitsDialog } from './PasteUnitsDialog'
import { UnitRows } from './UnitRows'

interface TextbookFieldsProps {
  draft: TextbookDraft
  children: ReactNode
  onChange: (change: Partial<TextbookDraft>) => void
  onPaste: (units: UnitDraft[]) => void
}

export function TextbookFields({ draft, children, onChange, onPaste }: TextbookFieldsProps) {
  const [isPasting, setIsPasting] = useState(false)
  const { name, grade, units } = draft

  const handlePaste = (added: UnitDraft[]) => {
    onPaste(added)
    setIsPasting(false)
  }

  return (
    <div className="flex flex-col px-5 pt-3">
      <div className="grid grid-cols-[minmax(0,1fr)_104px] gap-2">
        <TextField
          label="교재 이름"
          placeholder="쎈 중2-1"
          autoComplete="off"
          enterKeyHint="done"
          value={name}
          onChange={(event) => onChange({ name: event.target.value })}
        />
        <SelectField
          label="학년"
          value={grade}
          options={GRADE_OPTIONS}
          onChange={(value) => onChange({ grade: value })}
        />
      </div>
      <div className="mt-3 -mr-3 flex items-center justify-between">
        <h2 className="text-ui-body font-semibold">목차</h2>
        <Button variant="text" className="text-ui-body" onClick={() => setIsPasting(true)}>
          붙여넣기
        </Button>
      </div>
      {units.length > 0 ? (
        <UnitRows units={units} onChange={(changed) => onChange({ units: changed })} />
      ) : (
        <p className="text-ui-note text-ui-ink-sub">
          단원과 시작 쪽을 넣어 두면 진도와 숙제에서 골라 쓸 수 있어요.
        </p>
      )}
      <Button
        variant="text"
        className="mt-1 -ml-3 gap-1 self-start text-ui-body"
        onClick={() => onChange({ units: [...units, createUnit()] })}
      >
        <PlusIcon className="h-[18px] w-[18px]" />
        단원
      </Button>
      {children}
      {isPasting && <PasteUnitsDialog onAdd={handlePaste} onClose={() => setIsPasting(false)} />}
    </div>
  )
}
