import { useQuery } from '@tanstack/react-query'

import { fetchTextbooks } from '../api/textbooks'

export function useTextbooks() {
  const { data, isError, refetch } = useQuery({ queryKey: ['textbooks'], queryFn: fetchTextbooks })
  return { textbooks: data, isError, reload: () => void refetch() }
}
