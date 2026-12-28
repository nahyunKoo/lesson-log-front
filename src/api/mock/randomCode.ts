export const CODE_LIFE_MS = 7 * 24 * 60 * 60 * 1000
const CODE_LENGTH = 6

export function createCode(characters: string, usedCodes: (string | undefined)[]): string {
  const values = crypto.getRandomValues(new Uint32Array(CODE_LENGTH))
  const code = [...values].map((value) => characters.charAt(value % characters.length)).join('')
  return usedCodes.includes(code) ? createCode(characters, usedCodes) : code
}

export function isCodeAlive(owner: { code?: string; codeExpiresAt?: number }): boolean {
  return owner.code !== undefined && (owner.codeExpiresAt ?? 0) > Date.now()
}
