import { useQuery } from '@tanstack/react-query'

import { fetchStudentHome, isStudentConnected } from '../../api/studentApp'

export const STUDENT_APP_KEY = ['student-app']
export const STUDENT_HOME_KEY = [...STUDENT_APP_KEY, 'home']

export function useStudentHome() {
  const { data, isError, refetch } = useQuery({
    queryKey: STUDENT_HOME_KEY,
    queryFn: fetchStudentHome,
    enabled: isStudentConnected(),
  })

  return { home: data, isError, reload: () => void refetch() }
}
