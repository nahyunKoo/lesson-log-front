import { useQuery } from '@tanstack/react-query'

import { fetchTeachers } from '../api/teachers'

export const TEACHERS_KEY = ['teachers']

export function useTeacherList() {
  const { data, isError, refetch } = useQuery({
    queryKey: TEACHERS_KEY,
    queryFn: fetchTeachers,
    gcTime: 0,
  })

  return { teachers: data, isError, reload: () => void refetch() }
}
