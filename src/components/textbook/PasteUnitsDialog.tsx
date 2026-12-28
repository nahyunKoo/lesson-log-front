import { useState } from 'react'

import { parseUnits, type UnitDraft } from '../../utils/textbookForm'
import { Button } from '../common/Button'
import { Dialog } from '../common/Dialog'
import { fieldClassName } from '../common/fieldStyles'

interface PasteUnitsDialogProps {
  onAdd: (units: UnitDraft[]) => void
  onClose: () => void
}

export function PasteUnitsDialog({ onAdd, onClose }: PasteUnitsDialogProps) {
  const [text, setText] = useState('')

  return (
    <Dialog title="목차 붙여넣기" onClose={onClose}>
      <p className="mt-1 text-ui-body text-ui-ink-sub">
        한 줄에 단원 하나, 끝에 시작 쪽을 써요. 폰으로 찍은 목차 사진에서 글자를 복사해도 돼요.
      </p>
      <textarea
        aria-label="목차"
        rows={6}
        placeholder={'유리수와 순환소수 6\n식의 계산 20'}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className={`${fieldClassName} mt-3 resize-none px-3 py-2.5`}
      />
      <Button
        className="mt-3 w-full"
        disabled={text.trim() === ''}
        onClick={() => onAdd(parseUnits(text))}
      >
        넣기
      </Button>
    </Dialog>
  )
}
