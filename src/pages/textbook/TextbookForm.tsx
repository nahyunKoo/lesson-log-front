import { type MouseEvent, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { Button } from '../../components/common/Button'
import { FailureNotice } from '../../components/common/FailureNotice'
import { LeaveDialog } from '../../components/common/LeaveDialog'
import { Toast } from '../../components/common/Toast'
import { useToast } from '../../components/common/useToast'
import { SceneScreen } from '../../components/layout/SceneScreen'
import { TextbookFields } from '../../components/textbook/TextbookFields'
import type { Textbook } from '../../types/textbook'
import { TEXTBOOK_LIST } from '../../utils/backPath'
import {
  createTextbookDraft,
  findTextbookProblem,
  formatPasteResult,
  isTextbookChanged,
  listWrittenUnits,
  toTextbookForm,
  type UnitDraft,
} from '../../utils/textbookForm'
import { DeleteTextbook } from './DeleteTextbook'
import { useTextbookSave } from './useTextbookSave'

interface TextbookFormProps {
  textbook: Textbook | undefined
  textbooks: Textbook[]
}

export function TextbookForm({ textbook, textbooks }: TextbookFormProps) {
  const navigate = useNavigate()
  const [draft, setDraft] = useState(() => createTextbookDraft(textbook))
  const [isLeaving, setIsLeaving] = useState(false)
  const { message, showToast } = useToast()
  const saving = useTextbookSave(textbook)
  const others = textbooks.filter(({ id }) => id !== textbook?.id)
  const problem = findTextbookProblem(draft, others)

  const handleBack = (event: MouseEvent) => {
    if (!isTextbookChanged(textbook, draft)) return
    event.preventDefault()
    setIsLeaving(true)
  }

  const handlePaste = (added: UnitDraft[]) => {
    setDraft((current) => ({
      ...current,
      units: [...listWrittenUnits(current.units), ...added],
    }))
    showToast(formatPasteResult(added))
  }

  const handleSave = () => {
    if (problem) showToast(problem)
    else saving.mutate(toTextbookForm(draft))
  }

  return (
    <SceneScreen
      title={textbook ? '교재 수정' : '신규 교재'}
      backTo={TEXTBOOK_LIST}
      onBack={handleBack}
      footer={
        <>
          {saving.isError && <FailureNotice message="저장하지 못했어요." onRetry={handleSave} />}
          <Button aria-disabled={problem !== null} disabled={saving.isPending} onClick={handleSave}>
            저장
          </Button>
        </>
      }
    >
      <TextbookFields
        draft={draft}
        onChange={(change) => setDraft((current) => ({ ...current, ...change }))}
        onPaste={handlePaste}
      >
        {textbook && <DeleteTextbook textbook={textbook} />}
      </TextbookFields>
      {isLeaving && (
        <LeaveDialog
          isNew={!textbook}
          onLeave={() => void navigate(TEXTBOOK_LIST.path, { replace: true })}
          onClose={() => setIsLeaving(false)}
        />
      )}
      <Toast message={message} />
    </SceneScreen>
  )
}
