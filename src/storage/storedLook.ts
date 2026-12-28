import { z } from 'zod'

import { characterLookSchema } from '../types/character'

const OLD_ITEMS = {
  headphones: { hat: 'headphones' },
  beanie: { hat: 'beanie' },
  crown: { hat: 'crown' },
  glasses: { glasses: 'glasses' },
} as const

const oldLookSchema = characterLookSchema.extend({
  accessory: z.enum(['headphones', 'beanie', 'crown', 'glasses']).nullable().optional(),
})

// 예전에는 장식을 accessory 한 칸에 저장했다.
export const storedLookSchema = oldLookSchema
  .transform(({ accessory, ...look }) => ({ ...look, ...(accessory && OLD_ITEMS[accessory]) }))
  .optional()
  .catch(undefined)
