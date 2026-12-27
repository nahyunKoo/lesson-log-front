import { Link } from 'react-router-dom'

export function GroupNotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-background px-4">
      <p className="text-body text-foreground-secondary">그룹을 찾을 수 없습니다.</p>
      <Link to="/group" className="text-body font-semibold text-primary">
        홈으로 돌아가기
      </Link>
    </div>
  )
}
