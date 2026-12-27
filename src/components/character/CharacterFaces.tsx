import { CharacterFace } from './CharacterFace'

interface CharacterFacesProps {
  studentIds: string[]
  max: number
}

export function CharacterFaces({ studentIds, max }: CharacterFacesProps) {
  return (
    <span className="flex shrink-0 pl-3.5">
      {studentIds.slice(0, max).map((id) => (
        <CharacterFace key={id} studentId={id} className="-my-1 -ml-3.5" />
      ))}
    </span>
  )
}
