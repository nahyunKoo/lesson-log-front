import { z } from 'zod'

export const shapeSchema = z.enum([
  'cat',
  'dog',
  'chick',
  'bunny',
  'bear',
  'bean',
  'star',
  'drop',
  'frog',
  'penguin',
  'dino',
  'axolotl',
  'ghost',
  'octopus',
  'mushroom',
  'cloud',
  'cactus',
])
export const hatSchema = z.enum([
  'beanie',
  'cap',
  'flower',
  'headphones',
  'party',
  'crown',
  'wizard',
])
export const glassesSchema = z.enum(['glasses', 'sunglasses', 'heart-glasses', 'mustache'])
export const outfitSchema = z.enum([
  'hoodie',
  'tracksuit',
  'uniform',
  'pajamas',
  'overalls',
  'raincoat',
  'padding',
  'bee',
])

export const characterLookSchema = z.object({
  shape: shapeSchema,
  color: z.string().regex(/^#[0-9a-f]{6}$/),
  hat: hatSchema.optional(),
  glasses: glassesSchema.optional(),
  outfit: outfitSchema.optional(),
})

export type Shape = z.infer<typeof shapeSchema>
export type Hat = z.infer<typeof hatSchema>
export type Glasses = z.infer<typeof glassesSchema>
export type Outfit = z.infer<typeof outfitSchema>
export type CharacterLook = z.infer<typeof characterLookSchema>

export interface Character {
  id: string
  look?: CharacterLook | undefined
}
