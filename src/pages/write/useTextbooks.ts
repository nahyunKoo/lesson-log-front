import { useQuery } from '@tanstack/react-query'

import { fetchTextbooks } from '../../api/textbooks'
import type { Textbook } from '../../types/textbook'

export function useTextbooks(): Textbook[] {
  const { data = [] } = useQuery({ queryKey: ['textbooks'], queryFn: fetchTextbooks })
  return data
}
