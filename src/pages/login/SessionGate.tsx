import { Navigate, Outlet } from 'react-router-dom'

import { ListFallback } from '../../components/common/ListFallback'
import { useMe } from '../useMe'

export function SessionGate() {
  const { me, isError, reload } = useMe()

  if (me) return <Outlet />
  if (me === null) return <Navigate to="/login" replace />
  return (
    <main className="flex h-dvh items-center justify-center bg-white text-ui-ink">
      <ListFallback errorMessage="앱을 열지 못했어요." isError={isError} onRetry={reload} />
    </main>
  )
}
