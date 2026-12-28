import type { Teacher } from '../../types/teacher'

const ROLE_LABELS = { admin: '관리자', member: '맡은 반만' }

interface TeacherRowProps {
  teacher: Teacher
  isMe: boolean
  groupNames: string
  onOpen: () => void
}

export function TeacherRow({ teacher, isMe, groupNames, onOpen }: TeacherRowProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex min-h-15 w-full items-center gap-6 border-b border-ui-line px-5 py-2 text-left text-ui-note text-ui-ink-sub active:bg-ui-press"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-ui-control font-semibold text-ui-ink">
          {teacher.name}
          {isMe && ' (나)'}
        </span>
        {teacher.isConnected ? (
          groupNames
        ) : (
          <span className="font-semibold text-ui-late">연결 전</span>
        )}
      </span>
      <span className="shrink-0">{ROLE_LABELS[teacher.role]}</span>
    </button>
  )
}
