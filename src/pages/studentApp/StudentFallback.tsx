import type { UseQueryResult } from '@tanstack/react-query'
import { Navigate } from 'react-router-dom'

import { isStudentConnected } from '../../api/studentApp'
import { ListFallback } from '../../components/common/ListFallback'

interface StudentFallbackProps {
  errorMessage: string
  query: Pick<UseQueryResult, 'isError' | 'refetch'>
}

export function StudentFallback({ errorMessage, query }: StudentFallbackProps) {
  if (!isStudentConnected()) return <Navigate to="/student/start" replace />
  return (
    <ListFallback
      errorMessage={errorMessage}
      isError={query.isError}
      onRetry={() => void query.refetch()}
    />
  )
}
