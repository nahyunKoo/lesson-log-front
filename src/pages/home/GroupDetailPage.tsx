import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import StudentInfoRow from '../../components/home/StudentInfoRow'
import { deleteGroup, getGroup } from '../../storage/groupStorage'

function GroupDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [group] = useState(() => (id ? getGroup(id) : undefined))
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  if (!group) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-4">
        <p className="text-body text-foreground-secondary">그룹을 찾을 수 없습니다.</p>
        <Link to="/" className="text-body font-semibold text-primary">
          홈으로 돌아가기
        </Link>
      </div>
    )
  }

  const handleDelete = () => {
    deleteGroup(group.id)
    navigate('/')
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center px-2 py-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="뒤로가기"
          className="flex h-11 w-11 shrink-0 items-center justify-center text-foreground"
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
          <h1 className="text-title font-semibold text-foreground">{group.name}</h1>
          <p className="mt-1 text-subhead text-foreground-secondary">{group.students.length}명</p>
        </div>

        <div className="flex flex-col gap-3">
          {group.students.map((student) => (
            <StudentInfoRow key={student.id} student={student} />
          ))}
        </div>
      </main>

      <div className="fixed inset-x-0 bottom-0 border-t border-divider bg-background px-4 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-3">
        {isConfirmingDelete ? (
          <div className="flex flex-col gap-2">
            <p className="text-center text-footnote text-foreground-secondary">
              정말 이 그룹을 삭제하시겠어요?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(false)}
                className="h-12 flex-1 rounded-control border border-divider bg-surface text-body font-semibold text-foreground"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="h-12 flex-1 rounded-control bg-foreground text-body font-semibold text-background"
              >
                삭제
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="flex flex-col items-end gap-1">
              <span className="text-caption text-foreground-secondary">업무일지 작성</span>
              <Link
                to={`/write/${group.id}`}
                aria-label="일지 작성"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-white"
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
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </Link>
            </div>

            <Link
              to={`/group/${group.id}/edit`}
              className="flex h-12 w-full items-center justify-center rounded-control bg-primary text-body font-semibold text-white active:bg-primary-pressed"
            >
              그룹 수정
            </Link>
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(true)}
              className="h-12 w-full text-body font-semibold text-foreground-secondary"
            >
              그룹 삭제
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default GroupDetailPage
