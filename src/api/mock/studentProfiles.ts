import type { Student, StudentProfile } from '../../types/group'
import { countCoins, readCoinSources } from './coinService'
import { listConnections } from './connectionService'
import { listStudents } from './groupService'

export function toProfiles(students: Student[]): StudentProfile[] {
  const sources = readCoinSources()
  const connectionById = new Map(listConnections().map((item) => [item.studentId, item]))
  return students.map((student) => ({
    ...student,
    number: connectionById.get(student.id)?.number ?? '',
    isConnected: connectionById.get(student.id)?.isConnected ?? false,
    coins: countCoins(student.id, sources),
  }))
}

export function listProfiles(): StudentProfile[] {
  return toProfiles(listStudents())
}
