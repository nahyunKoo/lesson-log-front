import { z } from 'zod'

export class StoredDataError extends Error {
  readonly storageKey: string

  constructor(storageKey: string, cause: unknown) {
    super(`저장된 데이터를 읽지 못했습니다 (${storageKey})`, { cause })
    this.storageKey = storageKey
  }
}

export function readStoredList<T>(storageKey: string, itemSchema: z.ZodType<T>): T[] | null {
  const raw = localStorage.getItem(storageKey)
  if (raw === null) return null

  try {
    return z.array(itemSchema).parse(JSON.parse(raw))
  } catch (error) {
    throw new StoredDataError(storageKey, error)
  }
}

export function writeStoredList<T>(storageKey: string, items: T[]): void {
  localStorage.setItem(storageKey, JSON.stringify(items))
}

export function addSampleList<T>(storageKey: string, items: T[]): void {
  if (localStorage.getItem(storageKey) === null) writeStoredList(storageKey, items)
}

function findUnusedBackupKey(storageKey: string): string {
  const backupKey = `${storageKey}:backup`
  if (localStorage.getItem(backupKey) === null) return backupKey

  let number = 2
  while (localStorage.getItem(`${backupKey}-${number}`) !== null) number += 1
  return `${backupKey}-${number}`
}

export function moveStoredDataAside(storageKey: string): void {
  const raw = localStorage.getItem(storageKey)
  if (raw === null) return

  localStorage.setItem(findUnusedBackupKey(storageKey), raw)
  localStorage.removeItem(storageKey)
}
