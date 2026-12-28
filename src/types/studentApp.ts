import { z } from 'zod'

import {
  characterLookSchema,
  glassesSchema,
  hatSchema,
  outfitSchema,
  shapeSchema,
} from './character'
import { placeSchema } from './group'
import { homeworkItemSchema, homeworkResultSchema } from './lesson'

export const studentLookSchema = characterLookSchema.extend({ place: placeSchema })

export const studentCodeSchema = z.object({ code: z.string().regex(/^\d{6}$/) })
export const studentSessionSchema = z.object({ token: z.string() })

const checkItemSchema = homeworkItemSchema.extend({
  unit: z.string().nullable(),
  isChecked: z.boolean(),
  isRangeChanged: z.boolean(),
})

const homeworkLessonSchema = z.object({
  groupId: z.string(),
  groupName: z.string(),
  nextClassDate: z.string().nullable(),
  homework: z.array(checkItemSchema),
})

const pastHomeworkSchema = z.object({
  groupId: z.string(),
  groupName: z.string(),
  classDate: z.string(),
  homework: z.array(homeworkItemSchema),
  result: homeworkResultSchema,
  coins: z.number().nullable(),
})

export const studentHomeSchema = z.object({
  coins: z.number(),
  look: studentLookSchema.nullable(),
  lessons: z.array(homeworkLessonSchema),
  latestResult: pastHomeworkSchema.pick({ classDate: true, result: true }).nullable(),
})

export const homeworkCheckSchema = z.object({ isChecked: z.boolean() })

const receivedGiftSchema = z.object({
  id: z.string(),
  date: z.string(),
  reason: z.string(),
  coins: z.number(),
})

export const studentHistorySchema = z.object({
  coins: z.number(),
  gifts: z.array(receivedGiftSchema),
  homework: z.array(pastHomeworkSchema),
})

const itemInfoSchema = z.object({ name: z.string(), price: z.number(), isOwned: z.boolean() })

const shopItemSchema = z.discriminatedUnion('slot', [
  itemInfoSchema.extend({ slot: z.literal('shape'), id: shapeSchema }),
  itemInfoSchema.extend({ slot: z.literal('hat'), id: hatSchema }),
  itemInfoSchema.extend({ slot: z.literal('glasses'), id: glassesSchema }),
  itemInfoSchema.extend({ slot: z.literal('outfit'), id: outfitSchema }),
  itemInfoSchema.extend({ slot: z.literal('place'), id: placeSchema }),
])

export const studentShopSchema = z.object({
  coins: z.number(),
  look: studentLookSchema,
  items: z.array(shopItemSchema),
})

export const purchaseSchema = z.object({
  itemIds: z.array(z.string()).min(1),
  look: studentLookSchema,
})

export const studentClassSchema = z.object({
  groupId: z.string(),
  name: z.string(),
  place: placeSchema,
  students: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      look: characterLookSchema.optional(),
      isMe: z.boolean(),
    }),
  ),
})

export type StudentLook = z.infer<typeof studentLookSchema>
export type CheckItem = z.infer<typeof checkItemSchema>
export type HomeworkLesson = z.infer<typeof homeworkLessonSchema>
export type PastHomework = z.infer<typeof pastHomeworkSchema>
export type StudentHome = z.infer<typeof studentHomeSchema>
export type StudentHistory = z.infer<typeof studentHistorySchema>
export type ShopItem = z.infer<typeof shopItemSchema>
type ItemKeyOf<T> = T extends ShopItem ? Pick<T, 'slot' | 'id'> : never
export type ItemKey = ItemKeyOf<ShopItem>
export type ItemSlot = ShopItem['slot']
export type StudentShop = z.infer<typeof studentShopSchema>
export type Purchase = z.infer<typeof purchaseSchema>
export type StudentClass = z.infer<typeof studentClassSchema>
