import {
  getConnections,
  saveConnections,
  type StudentConnection,
} from '../../storage/connectionStorage'
import type { ConnectionCode } from '../../types/connection'
import { listStudents } from './groupService'

const CODE_LIFE_MS = 7 * 24 * 60 * 60 * 1000
const UNCONNECTED_SAMPLE_GAP = 8

function getNextSequence(connections: StudentConnection[], year: string): number {
  const used = connections
    .filter(({ number }) => number.startsWith(year))
    .map(({ number }) => Number(number.slice(year.length)))
  return Math.max(0, ...used) + 1
}

// 처음 열 때 이미 있던 학생은 몇 명만 빼고 연결된 것으로 둔다. 그 뒤에 등록한 학생은 연결 전이다.
export function listConnections(): StudentConnection[] {
  const stored = getConnections()
  const connections = stored ?? []
  const knownIds = new Set(connections.map(({ studentId }) => studentId))
  const added = listStudents().filter(({ id }) => !knownIds.has(id))
  if (stored && added.length === 0) return stored

  const year = String(new Date().getFullYear()).slice(-2)
  const first = getNextSequence(connections, year)
  const all = [
    ...connections,
    ...added.map(({ id }, index) => ({
      studentId: id,
      number: `${year}${String(first + index).padStart(4, '0')}`,
      isConnected: stored === null && (index + 1) % UNCONNECTED_SAMPLE_GAP !== 0,
    })),
  ]
  saveConnections(all)
  return all
}

function createCode(usedCodes: Set<string | undefined>): string {
  const [value = 0] = crypto.getRandomValues(new Uint32Array(1))
  const code = String(value % 1_000_000).padStart(6, '0')
  return usedCodes.has(code) ? createCode(usedCodes) : code
}

function isCodeAlive({ code, codeExpiresAt = 0 }: StudentConnection): boolean {
  return code !== undefined && codeExpiresAt > Date.now()
}

export function issueCodes(studentIds: string[]): ConnectionCode[] {
  const connections = listConnections()
  const usedCodes = new Set(connections.map(({ code }) => code))
  const issued = connections.map((connection) => {
    const { studentId, isConnected } = connection
    if (isConnected || !studentIds.includes(studentId) || isCodeAlive(connection)) return connection
    const code = createCode(usedCodes)
    usedCodes.add(code)
    return { ...connection, code, codeExpiresAt: Date.now() + CODE_LIFE_MS }
  })
  saveConnections(issued)
  return issued.flatMap(({ studentId, isConnected, code }) =>
    !isConnected && code && studentIds.includes(studentId) ? [{ studentId, code }] : [],
  )
}

export function resetConnection(studentId: string): ConnectionCode | undefined {
  saveConnections(
    listConnections().map((connection) =>
      connection.studentId === studentId
        ? { studentId, number: connection.number, isConnected: false }
        : connection,
    ),
  )
  return issueCodes([studentId])[0]
}

export function removeConnection(studentId: string): void {
  saveConnections(listConnections().filter((connection) => connection.studentId !== studentId))
}
