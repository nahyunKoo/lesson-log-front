import { z } from 'zod'

const backStateSchema = z.object({ from: z.string() })

export function readBackPath(state: unknown, fallback = '/home'): string {
  const parsed = backStateSchema.safeParse(state)
  return parsed.success ? parsed.data.from : fallback
}

export function getBackLabel(path: string): string {
  return path.startsWith('/journal') ? '달력' : '오늘'
}
