import { useMutation } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { deleteJournal } from '../../api/journals'
import { Button } from '../../components/common/Button'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { FailureNotice } from '../../components/common/FailureNotice'
import { Toast } from '../../components/common/Toast'
import { useToast } from '../../components/common/useToast'
import { CopyByStudentDialog } from '../../components/journal/CopyByStudentDialog'
import { SceneScreen } from '../../components/layout/SceneScreen'
import type { JournalDetail as Journal } from '../../types/journal'
import { type BackTarget, getCalendar } from '../../utils/backPath'
import { copyToClipboard } from '../../utils/clipboard'
import { formatUpdatedAt } from '../../utils/formatJournal'
import { getWritePath } from '../../utils/lessonPath'
import { formatShortDate, parseDateParam } from '../../utils/weekRange'

interface JournalDetailProps {
  journal: Journal
  backTo: BackTarget
}

export function JournalDetail({ journal, backTo }: JournalDetailProps) {
  const navigate = useNavigate()
  const [openDialog, setOpenDialog] = useState<'copy' | 'delete' | null>(null)
  const { message, showToast } = useToast()
  const deletion = useMutation({
    mutationFn: () => deleteJournal(journal.id),
    onSuccess: () => navigate(getCalendar(journal.classDate).path, { replace: true }),
  })
  const classDate = parseDateParam(journal.classDate)

  const handleCopy = async (label: string, text: string) => {
    const isCopied = await copyToClipboard(text)
    showToast(
      isCopied ? `${label} 복사했어요` : '복사하지 못했어요. 글자를 길게 눌러 복사해 주세요',
    )
  }

  const handleEdit = () => {
    navigate(getWritePath(journal.groupId, journal.classDate), {
      replace: true,
      state: { back: { path: `/journal/${journal.id}`, label: '일지', state: { back: backTo } } },
    })
  }

  const handleDelete = () => {
    setOpenDialog(null)
    deletion.mutate()
  }

  return (
    <SceneScreen
      title={journal.groupName}
      subtitle={classDate ? formatShortDate(classDate) : journal.classDate}
      backTo={backTo}
      place={journal.place}
      students={journal.students.filter(({ result }) => result !== 'absent')}
      action={
        journal.students.length > 0 && (
          <Button variant="text" onClick={handleEdit}>
            수정
          </Button>
        )
      }
      footer={
        <>
          {deletion.isError && (
            <FailureNotice message="일지를 삭제하지 못했어요." onRetry={handleDelete} />
          )}
          <div className="flex gap-3">
            <Button variant="text" onClick={() => void handleCopy('제목을', journal.title)}>
              제목 복사
            </Button>
            <Button className="flex-1" onClick={() => void handleCopy('본문을', journal.content)}>
              본문 복사
            </Button>
          </div>
        </>
      }
    >
      <article className="px-5 pt-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className="min-w-0 py-2.5 text-ui-control font-bold select-text">{journal.title}</h2>
          {journal.students.length > 0 && (
            <Button variant="text" className="-mr-3 shrink-0" onClick={() => setOpenDialog('copy')}>
              학생별 복사
            </Button>
          )}
        </div>
        <p className="mt-1 text-ui-body wrap-anywhere whitespace-pre-wrap select-text">
          {journal.content}
        </p>
        <div className="mt-6 flex items-center justify-between border-t border-ui-line">
          <span className="text-ui-note text-ui-ink-sub">
            {formatUpdatedAt(new Date(journal.updatedAt))} 저장
          </span>
          <Button
            variant="text"
            className="-mr-3 text-ui-danger"
            onClick={() => setOpenDialog('delete')}
          >
            일지 삭제
          </Button>
        </div>
      </article>

      {openDialog === 'copy' && (
        <CopyByStudentDialog
          journal={journal}
          onCopy={(student) =>
            void handleCopy(`${student.name} 내용을`, `${journal.title}\n\n${student.text}`)
          }
          onClose={() => setOpenDialog(null)}
        />
      )}
      {openDialog === 'delete' && (
        <ConfirmDialog
          title="일지를 삭제할까요?"
          description="삭제한 일지는 되돌릴 수 없어요."
          confirmLabel="삭제"
          onConfirm={handleDelete}
          onCancel={() => setOpenDialog(null)}
        />
      )}
      <Toast message={message} />
    </SceneScreen>
  )
}
