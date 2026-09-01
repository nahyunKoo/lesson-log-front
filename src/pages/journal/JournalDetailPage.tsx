import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  floatingActionBarClassName,
  primaryActionButtonClassName,
  secondaryActionButtonClassName,
} from '../../components/common/detailActionStyles'
import { deleteJournal, getJournal } from '../../storage/journalStorage'
import { formatUpdatedAt } from '../../utils/formatJournal'

type CopyField = 'title' | 'content'

interface CopyStatus {
  field: CopyField
  ok: boolean
}

function getUpdatedAtLabel(updatedAt: string): string | null {
  const date = new Date(updatedAt)
  if (Number.isNaN(date.getTime())) return null
  return `최종 수정 ${formatUpdatedAt(date)}`
}

// navigator.clipboard requires a secure context (https or localhost), so it's
// unavailable when the app is opened over LAN http (e.g. from a phone).
// document.execCommand('copy') has no such restriction and works everywhere.
function copyWithExecCommand(text: string): boolean {
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.style.position = 'fixed'
  textarea.style.top = '0'
  textarea.style.left = '-9999px'
  textarea.contentEditable = 'true'
  textarea.readOnly = false
  document.body.appendChild(textarea)

  textarea.focus()
  textarea.select()
  textarea.setSelectionRange(0, textarea.value.length)

  let succeeded: boolean
  try {
    succeeded = document.execCommand('copy')
  } catch {
    succeeded = false
  }

  document.body.removeChild(textarea)
  return succeeded
}

async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // fall through to the legacy fallback below
    }
  }

  return copyWithExecCommand(text)
}

function JournalDetailPage() {
  const { journalId } = useParams<{ journalId: string }>()
  const navigate = useNavigate()
  const [journal] = useState(() => (journalId ? getJournal(journalId) : undefined))
  const [copyStatus, setCopyStatus] = useState<CopyStatus | null>(null)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const clearStatusTimeoutRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (clearStatusTimeoutRef.current !== undefined) {
        window.clearTimeout(clearStatusTimeoutRef.current)
      }
    }
  }, [])

  if (!journal) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-4">
        <p className="text-body text-foreground-secondary">일지를 찾을 수 없습니다.</p>
        <Link to="/journal" className="text-body font-semibold text-primary">
          업무일지 목록으로 돌아가기
        </Link>
      </div>
    )
  }

  const updatedAtLabel = getUpdatedAtLabel(journal.updatedAt)

  const handleCopy = async (field: CopyField) => {
    const text = field === 'title' ? journal.title : journal.content
    const ok = await copyToClipboard(text)

    setCopyStatus({ field, ok })
    if (clearStatusTimeoutRef.current !== undefined) {
      window.clearTimeout(clearStatusTimeoutRef.current)
    }
    clearStatusTimeoutRef.current = window.setTimeout(() => setCopyStatus(null), 2000)
  }

  const handleDelete = () => {
    deleteJournal(journal.id)
    navigate('/journal')
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center px-2 py-3">
        <button
          type="button"
          onClick={() => navigate('/journal')}
          aria-label="뒤로가기"
          className="flex h-11 w-11 shrink-0 items-center justify-center text-heading"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M15 6l-6 6 6 6" />
          </svg>
        </button>
      </div>

      <main className="flex flex-col gap-6 px-4 pb-32">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h1 className="min-w-0 flex-1 text-title font-semibold text-heading">
              {journal.title.trim() || '제목 없음'}
            </h1>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => navigate(`/write/${journal.groupId}?journalId=${journal.id}`)}
                aria-label="일지 수정"
                className="flex h-11 w-11 shrink-0 items-center justify-center text-foreground-secondary"
              >
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
                </svg>
              </button>
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(true)}
                aria-label="일지 삭제"
                className="flex h-11 w-11 shrink-0 items-center justify-center text-foreground-secondary"
              >
                <svg
                  className="h-6 w-6"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 6h18" />
                  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                </svg>
              </button>
            </div>
          </div>
          {updatedAtLabel && (
            <p className="mt-1 text-subhead text-foreground-secondary">{updatedAtLabel}</p>
          )}
        </div>

        <div className="rounded-card border border-divider bg-surface px-4 py-4">
          <pre className="whitespace-pre-wrap break-words font-sans text-body text-heading">
            {journal.content.trim() || '내용이 없습니다.'}
          </pre>
        </div>
      </main>

      <div className={floatingActionBarClassName}>
        {isConfirmingDelete ? (
          <div className="flex flex-col gap-2">
            <p className="text-center text-footnote text-foreground-secondary">
              정말 이 일지를 삭제하시겠어요?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(false)}
                className={`${secondaryActionButtonClassName} flex-1`}
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="flex h-12 flex-1 items-center justify-center rounded-control bg-heading text-body font-semibold text-background"
              >
                삭제
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {copyStatus && (
              <p className="text-center text-footnote text-foreground-secondary">
                {copyStatus.ok
                  ? `✓ ${copyStatus.field === 'title' ? '제목' : '본문'}이 복사되었습니다.`
                  : '복사에 실패했습니다.'}
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleCopy('title')}
                className={`${secondaryActionButtonClassName} flex-1`}
              >
                제목 복사
              </button>
              <button
                type="button"
                onClick={() => handleCopy('content')}
                className={`${primaryActionButtonClassName} flex-1`}
              >
                본문 복사
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default JournalDetailPage
