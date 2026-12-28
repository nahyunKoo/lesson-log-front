import { useQuery } from '@tanstack/react-query'

import { fetchMe } from '../api/session'

export const ME_KEY = ['me']

export function useMe() {
  const { data, isError, refetch } = useQuery({ queryKey: ME_KEY, queryFn: fetchMe })

  return { me: data, isError, reload: () => void refetch() }
}
