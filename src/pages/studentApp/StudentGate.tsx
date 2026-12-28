import { Navigate, Outlet, useLocation } from 'react-router-dom'

import { isStudentConnected, studentSaveQueue } from '../../api/studentApp'
import { ListFallback } from '../../components/common/ListFallback'
import { useSaveOnHide } from '../useSaveOnHide'
import { useStudentHome } from './useStudentHome'

const CHARACTER_PATH = '/student/character'

export function StudentGate() {
  const location = useLocation()
  const { home, isError, reload } = useStudentHome()
  useSaveOnHide(studentSaveQueue)

  if (!isStudentConnected()) return <Navigate to="/student/start" replace />
  if (!home) {
    return (
      <main className="flex h-dvh items-center justify-center bg-white text-ui-ink">
        <ListFallback errorMessage="앱을 열지 못했어요." isError={isError} onRetry={reload} />
      </main>
    )
  }

  const isChoosing = location.pathname === CHARACTER_PATH
  if (!home.look && !isChoosing)
    return <Navigate to={CHARACTER_PATH} state={location.state as unknown} replace />
  if (home.look && isChoosing) return <Navigate to="/student" replace />
  return <Outlet />
}
