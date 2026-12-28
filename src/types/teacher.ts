import { z } from 'zod'

const teacherRoleSchema = z.enum(['admin', 'member'])

export const meSchema = z.object({ id: z.string(), name: z.string(), role: teacherRoleSchema })
export const teacherSchema = meSchema.extend({ isConnected: z.boolean() })
export const newTeacherSchema = meSchema.pick({ name: true, role: true })

export const loginSchema = z.object({ loginId: z.string().min(1), password: z.string().min(1) })
export const teacherCodeSchema = z.object({ code: z.string().min(1) })
export const codeOwnerSchema = z.object({ name: z.string() })
export const accountStartSchema = teacherCodeSchema.extend({
  loginId: z.string().min(1),
  password: z.string().min(8),
})

export type TeacherRole = z.infer<typeof teacherRoleSchema>
export type Me = z.infer<typeof meSchema>
export type Teacher = z.infer<typeof teacherSchema>
export type NewTeacher = z.infer<typeof newTeacherSchema>
export type LoginForm = z.infer<typeof loginSchema>
export type AccountStart = z.infer<typeof accountStartSchema>
