import { useQuery } from '@tanstack/react-query'

import { fetchGroups } from '../api/groups'

export function useGroupList() {
  const { data, isError, refetch } = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
    gcTime: 0,
  })

  return { groups: data, isError, reload: () => void refetch() }
}
