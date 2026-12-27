import type { Character } from '../../types/character'
import { CharacterFace } from './CharacterFace'

interface CharacterFacesProps {
  students: Character[]
  max: number
}

export function CharacterFaces({ students, max }: CharacterFacesProps) {
  return (
    <span className="flex shrink-0 pl-3.5">
      {students.slice(0, max).map((student) => (
        <CharacterFace key={student.id} character={student} className="-my-1 -ml-3.5" />
      ))}
    </span>
  )
}
