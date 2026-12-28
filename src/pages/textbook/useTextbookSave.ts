import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import { createTextbook, updateTextbook } from '../../api/textbooks'
import type { Textbook, TextbookForm } from '../../types/textbook'
import { TEXTBOOK_LIST } from '../../utils/backPath'

export function useTextbookSave(textbook: Textbook | undefined) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (form: TextbookForm) =>
      textbook ? updateTextbook(textbook.id, form) : createTextbook(form),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['textbooks'] })
      await navigate(TEXTBOOK_LIST.path, {
        replace: true,
        state: { notice: { message: '저장했어요' } },
      })
    },
  })
}
