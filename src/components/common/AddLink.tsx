import { Link, type LinkProps } from 'react-router-dom'

import { PlusIcon } from './icons'

export function AddLink({ children, ...rest }: LinkProps) {
  return (
    <Link
      className="flex min-h-11 shrink-0 items-center gap-1 rounded-ui px-3 text-ui-body font-semibold text-ui-accent active:bg-ui-press"
      {...rest}
    >
      <PlusIcon className="h-[18px] w-[18px]" />
      {children}
    </Link>
  )
}
