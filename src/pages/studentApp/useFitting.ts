import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'

import { buyItems, saveStudentLook, studentSaveQueue } from '../../api/studentApp'
import type { ShopItem, StudentHome, StudentLook, StudentShop } from '../../types/studentApp'
import {
  changeColor,
  type Fitting,
  getFittedLook,
  getTriedItems,
  selectItem,
} from '../../utils/fitting'
import { STUDENT_APP_KEY, STUDENT_HOME_KEY } from './useStudentHome'

export const SHOP_KEY = [...STUDENT_APP_KEY, 'shop']

export function useFitting(shop: StudentShop, onBought: (items: ShopItem[]) => void) {
  const queryClient = useQueryClient()
  const [fitting, setFitting] = useState<Fitting>({ worn: shop.look, trying: {} })
  const look = getFittedLook(fitting)
  const triedItems = getTriedItems(shop.items, fitting.trying)

  const showAtHome = (worn: StudentLook) =>
    queryClient.setQueryData<StudentHome>(
      STUDENT_HOME_KEY,
      (home) => home && { ...home, look: worn },
    )

  const change = (next: Fitting) => {
    setFitting(next)
    if (next.worn === fitting.worn) return
    showAtHome(next.worn)
    studentSaveQueue.add('look', () => saveStudentLook(next.worn))
  }

  const purchase = useMutation({
    mutationFn: () => buyItems({ itemIds: triedItems.map(({ id }) => id), look }),
    onSuccess: (nextShop) => {
      queryClient.setQueryData(SHOP_KEY, nextShop)
      setFitting({ worn: nextShop.look, trying: {} })
      showAtHome(nextShop.look)
      onBought(triedItems)
    },
    onError: () => queryClient.invalidateQueries({ queryKey: STUDENT_APP_KEY }),
  })

  return {
    look,
    triedItems,
    purchase,
    select: (item: ShopItem) => change(selectItem(fitting, item)),
    pickColor: (color: string) => change(changeColor(fitting, color)),
    cancel: () => setFitting({ ...fitting, trying: {} }),
  }
}
