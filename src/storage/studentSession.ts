const TOKEN_KEY = 'lesson-log:student-token'

export function getStudentToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function storeStudentToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

export function deleteStudentToken(): void {
  localStorage.removeItem(TOKEN_KEY)
}
