import { useMutation } from '@tanstack/react-query'

import { issueCodes } from '../../api/connections'
import { ChevronRightIcon } from '../../components/common/icons'
import { CodeListDialog } from '../../components/connection/CodeListDialog'
import { StudentCodeDialog } from '../../components/connection/StudentCodeDialog'
import type { StudentProfile } from '../../types/group'

interface ConnectionBannerProps {
  message: string
  students: StudentProfile[]
  isList: boolean
}

export function ConnectionBanner({ message, students, isList }: ConnectionBannerProps) {
  const { data: codes, mutate, reset, isPending, isError } = useMutation({ mutationFn: issueCodes })
  const [first] = students
  const [firstCode] = codes ?? []

  return (
    <>
      <button
        type="button"
        disabled={isPending}
        onClick={() => mutate(students.map(({ id }) => id))}
        className="flex min-h-13 w-full items-center gap-1 bg-ui-accent-wash px-5 text-ui-body text-ui-accent-press active:bg-ui-accent-dim"
      >
        <span className="flex-1 text-left font-medium">
          {isError ? '코드를 만들지 못했어요' : message}
        </span>
        <span className="font-semibold">{isError ? '다시 시도' : '연결 코드'}</span>
        <ChevronRightIcon className="h-[18px] w-[18px]" />
      </button>
      {isError && (
        <p role="alert" className="sr-only">
          코드를 만들지 못했어요
        </p>
      )}
      {codes && isList && <CodeListDialog students={students} codes={codes} onClose={reset} />}
      {first && firstCode && !isList && (
        <StudentCodeDialog studentName={first.name} code={firstCode.code} onClose={reset} />
      )}
    </>
  )
}
