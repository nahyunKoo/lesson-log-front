import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import ClassFlower from '../../components/flower/ClassFlower'
import BottomBar, {
  BottomBarPrimaryButton,
  BottomBarSecondaryButton,
} from '../../components/layout/BottomBar'
import Card from '../../components/layout/Card'
import Screen from '../../components/layout/Screen'
import ScreenHeader from '../../components/layout/ScreenHeader'
import Section from '../../components/layout/Section'
import { getGroup } from '../../storage/groupStorage'
import { deleteJournal, getJournal } from '../../storage/journalStorage'
import type { Journal } from '../../types/journal'
import { formatUpdatedAt } from '../../utils/formatJournal'
import { getWeekdayOf, WEEKDAY_FULL_LABEL_BY_VALUE } from '../../utils/scheduleOptions'
import { parseDateParam } from '../../utils/weekRange'

type CopyField = 'title' | 'content'

interface CopyStatus {
  field: CopyField
  ok: boolean
}

// design-spec.md 4-2: a journal belongs to the class day its classDate says,
// not the moment it was actually saved (createdAt).
function getJournalClassDate(journal: Journal): Date {
  return parseDateParam(journal.classDate) ?? new Date(journal.createdAt)
}

function formatBigDate(date: Date): string {
  return `${date.getMonth() + 1}월 ${date.getDate()}일`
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

function BackIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M15 6l-6 6 6 6" />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg
      className="h-[18px] w-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    </svg>
  )
}

function DeleteIcon() {
  return (
    <svg
      className="h-[18px] w-[18px]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6" />
      <path d="M14 11v6" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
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
      <Screen>
        <div className="flex min-h-screen flex-col items-center justify-center gap-3">
          <p className="text-lg-sm font-semibold text-lg-ink-faint">일지를 찾을 수 없어요</p>
          <Link to="/journal" className="text-lg-sm font-bold text-lg-action">
            일지 목록으로 돌아가기
          </Link>
        </div>
      </Screen>
    )
  }

  const group = getGroup(journal.groupId)
  const color = group?.color ?? 'lav'
  const classDate = getJournalClassDate(journal)
  const weekdayLabel = WEEKDAY_FULL_LABEL_BY_VALUE[getWeekdayOf(classDate)]
  const timeLabel = group?.schedule ? `${group.schedule.startTime} – ${group.schedule.endTime}` : null
  const subtitle = [weekdayLabel, journal.groupName, timeLabel].filter(Boolean).join(' · ')
  const updatedAtLabel = getUpdatedAtLabel(journal.updatedAt)

  const handleCopy = async (field: CopyField) => {
    const text = field === 'title' ? journal.title : journal.content
    const ok = await copyToClipboard(text)

    setCopyStatus({ field, ok })
    if (clearStatusTimeoutRef.current !== undefined) {
      window.clearTimeout(clearStatusTimeoutRef.current)
    }
    clearStatusTimeoutRef.current = window.setTimeout(() => setCopyStatus(null), 1500)
  }

  const handleDelete = () => {
    deleteJournal(journal.id)
    navigate('/journal')
  }

  const copyLabel = (field: CopyField, defaultLabel: string): string => {
    if (copyStatus?.field !== field) return defaultLabel
    return copyStatus.ok ? '복사됐어요' : '복사 실패'
  }

  return (
    <Screen bottom="bar">
      <div className="rise">
        <ScreenHeader
          back={
            <button
              type="button"
              onClick={() => navigate('/journal')}
              aria-label="뒤로가기"
              className="lg-float flex h-11 w-11 items-center justify-center rounded-full text-lg-ink-sub"
            >
              <BackIcon />
            </button>
          }
          right={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate(`/write/${journal.groupId}?journalId=${journal.id}`)}
                aria-label="일지 수정"
                className="lg-float flex h-11 w-11 items-center justify-center rounded-full text-lg-ink-sub"
              >
                <EditIcon />
              </button>
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(true)}
                aria-label="일지 삭제"
                className="lg-float flex h-11 w-11 items-center justify-center rounded-full text-lg-danger"
              >
                <DeleteIcon />
              </button>
            </div>
          }
          title={formatBigDate(classDate)}
          subtitle={subtitle}
          flower={<ClassFlower color={color} state="bloom" size={48} />}
        />
      </div>

      <Section title="제목">
        <div className="rise" style={{ animationDelay: '0.05s' }}>
          <Card size="md">
            <p className="whitespace-pre-wrap break-words text-lg-md text-lg-ink" style={{ lineHeight: 1.65 }}>
              {journal.title}
            </p>
          </Card>
        </div>
      </Section>

      <Section title="본문" hint={updatedAtLabel ?? undefined}>
        <div className="rise" style={{ animationDelay: '0.1s' }}>
          <Card size="md">
            <p className="whitespace-pre-wrap break-words text-lg-md text-lg-ink" style={{ lineHeight: 1.65 }}>
              {journal.content}
            </p>
          </Card>
        </div>
      </Section>

      <BottomBar>
        {isConfirmingDelete ? (
          <>
            <BottomBarSecondaryButton onClick={() => setIsConfirmingDelete(false)}>
              취소
            </BottomBarSecondaryButton>
            <BottomBarSecondaryButton tone="danger" onClick={handleDelete}>
              정말 삭제
            </BottomBarSecondaryButton>
          </>
        ) : (
          <>
            <BottomBarSecondaryButton
              onClick={() => handleCopy('title')}
              className="flex items-center justify-center gap-1.5"
            >
              <CopyIcon />
              {copyLabel('title', '제목 복사')}
            </BottomBarSecondaryButton>
            <BottomBarPrimaryButton
              onClick={() => handleCopy('content')}
              className="flex items-center justify-center gap-1.5"
            >
              <CopyIcon />
              {copyLabel('content', '본문 복사')}
            </BottomBarPrimaryButton>
          </>
        )}
      </BottomBar>
    </Screen>
  )
}

export default JournalDetailPage
