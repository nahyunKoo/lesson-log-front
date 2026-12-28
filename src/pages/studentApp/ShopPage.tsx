import { useQuery } from '@tanstack/react-query'

import { fetchStudentShop } from '../../api/studentApp'
import { Shop } from './Shop'
import { StudentFallback } from './StudentFallback'
import { SHOP_KEY } from './useFitting'

export function ShopPage() {
  const query = useQuery({ queryKey: SHOP_KEY, queryFn: fetchStudentShop, gcTime: 0 })

  if (query.data) return <Shop shop={query.data} />
  return <StudentFallback errorMessage="상점을 열지 못했어요." query={query} />
}
