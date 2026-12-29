import { z } from 'zod'

import { characterLookSchema } from './character'

export const schoolLevelSchema = z.enum(['elementary', 'middle', 'high'])
export const semesterSchema = z.enum(['first', 'second'])
export const groupColorSchema = z.enum(['lav', 'pink', 'sky', 'peach'])
export const placeSchema = z.enum(['meadow', 'beach', 'forest', 'snow', 'night'])
const weekdaySchema = z.enum(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'])
export const timeRangeSchema = z.object({
  startTime: z.string().min(1),
  endTime: z.string().min(1),
})
export const groupScheduleSchema = timeRangeSchema.extend({
  days: z.array(weekdaySchema),
  timesByDay: z.partialRecord(weekdaySchema, timeRangeSchema).optional(),
})

export const DEFAULT_COINS_PER_WEEK = 60
export const coinsPerWeekSchema = z.number().int().min(10).max(200)

export const studentSchema = z.object({
  id: z.string(),
  name: z.string(),
  schoolLevel: schoolLevelSchema,
  grade: z.number(),
  semester: semesterSchema,
  textbooks: z.array(z.string()),
  look: characterLookSchema.optional(),
})

export const studentProfileSchema = studentSchema.extend({
  number: z.string(),
  isConnected: z.boolean(),
  coins: z.number(),
})

export const groupSchema = z.object({
  id: z.string(),
  name: z.string(),
  teacherId: z.string(),
  students: z.array(studentSchema),
  schedule: groupScheduleSchema.optional(),
  coinsPerWeek: coinsPerWeekSchema,
  color: groupColorSchema.optional(),
  place: placeSchema.optional(),
})

export const groupFormSchema = z.object({
  name: z.string().min(1),
  place: placeSchema,
  schedule: groupScheduleSchema,
  coinsPerWeek: coinsPerWeekSchema,
  teacherId: z.string(),
  studentIds: z.array(z.string()).min(1),
})

export const newStudentSchema = studentSchema.pick({ name: true, schoolLevel: true, grade: true })
export const studentInfoSchema = newStudentSchema.extend({ semester: semesterSchema })

export type SchoolLevel = z.infer<typeof schoolLevelSchema>
export type Semester = z.infer<typeof semesterSchema>
export type GroupColor = z.infer<typeof groupColorSchema>
export type Place = z.infer<typeof placeSchema>
export type GroupSchedule = z.infer<typeof groupScheduleSchema>
export type TimeRange = z.infer<typeof timeRangeSchema>
export type Weekday = z.infer<typeof weekdaySchema>
export type Student = z.infer<typeof studentSchema>
export type StudentProfile = z.infer<typeof studentProfileSchema>
export type Group = z.infer<typeof groupSchema>
export type GroupForm = z.infer<typeof groupFormSchema>
export type NewStudent = z.infer<typeof newStudentSchema>
export type StudentInfo = z.infer<typeof studentInfoSchema>
