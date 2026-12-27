import { z } from 'zod'

export const characterLookSchema = z.object({
  shape: z.enum([
    'bean',
    'bear',
    'star',
    'drop',
    'bunny',
    'cat',
    'dog',
    'chick',
    'frog',
    'penguin',
    'dino',
    'axolotl',
    'ghost',
    'octopus',
    'mushroom',
    'cloud',
    'cactus',
  ]),
  color: z.string().regex(/^#[0-9a-f]{6}$/),
  accessory: z.enum(['headphones', 'beanie', 'crown', 'glasses']).nullable(),
})

export type CharacterLook = z.infer<typeof characterLookSchema>

export interface Character {
  id: string
  look?: CharacterLook | undefined
}
