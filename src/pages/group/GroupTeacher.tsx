import { ListFallback } from '../../components/common/ListFallback'
import { SelectField } from '../../components/common/SelectField'
import { useTeacherList } from '../useTeacherList'

interface GroupTeacherProps {
  value: string
  onChange: (teacherId: string) => void
}

export function GroupTeacher({ value, onChange }: GroupTeacherProps) {
  const { teachers, isError, reload } = useTeacherList()

  if (!teachers) {
    return (
      <ListFallback
        errorMessage="선생님 목록을 불러오지 못했어요."
        isError={isError}
        onRetry={reload}
      />
    )
  }

  const options = teachers
    .filter(({ id, isConnected }) => isConnected || id === value)
    .map(({ id, name }) => ({ value: id, label: name }))
  if (options.length < 2) return null

  return <SelectField label="담당 선생님" value={value} options={options} onChange={onChange} />
}
