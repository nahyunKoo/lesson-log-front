import { useQuery } from '@tanstack/react-query'

import { fetchStudents } from '../api/students'

export const STUDENTS_KEY = ['students']

export function useStudentList() {
  const { data, isError, refetch } = useQuery({
    queryKey: STUDENTS_KEY,
    queryFn: fetchStudents,
    gcTime: 0,
  })

  return { students: data, isError, reload: () => void refetch() }
}
