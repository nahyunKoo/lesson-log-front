import type { ReactNode } from 'react'

interface IconProps {
  className?: string
  strokeWidth?: number
}

interface LineIconProps extends IconProps {
  children: ReactNode
}

function LineIcon({ className = 'h-5 w-5', strokeWidth = 2, children }: LineIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

function SolidIcon({ className, children }: Pick<LineIconProps, 'className' | 'children'>) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden="true"
    >
      {children}
    </svg>
  )
}

export function ChevronLeftIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M15 6l-6 6 6 6" />
    </LineIcon>
  )
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M9 6l6 6-6 6" />
    </LineIcon>
  )
}

export function PlusIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 5v14M5 12h14" />
    </LineIcon>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M6 6l12 12M18 6L6 18" />
    </LineIcon>
  )
}

export function HomeIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M4 11.2 12 4.3l8 6.9M5.8 10v8.3c0 .9.7 1.6 1.6 1.6h2.5v-5.2h4.2v5.2h2.5c.9 0 1.6-.7 1.6-1.6V10" />
    </LineIcon>
  )
}

export function HomeSolidIcon(props: Pick<IconProps, 'className'>) {
  return (
    <SolidIcon {...props}>
      <path d="M12 3.2 3.3 10.5c-.5.4-.3 1.3.4 1.3H5V19a1.8 1.8 0 0 0 1.8 1.8h2.9v-5.3h4.6v5.3h2.9A1.8 1.8 0 0 0 19 19v-7.2h1.3c.7 0 .9-.9.4-1.3z" />
    </SolidIcon>
  )
}

export function DocumentIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="5" y="3.5" width="14" height="17" rx="2.3" />
      <path d="M8.8 8.5h6.4M8.8 12.3h6.4M8.8 16h3.5" />
    </LineIcon>
  )
}

export function DocumentSolidIcon(props: Pick<IconProps, 'className'>) {
  return (
    <SolidIcon {...props}>
      <path d="M7.3 3h9.4A2.3 2.3 0 0 1 19 5.3v13.4a2.3 2.3 0 0 1-2.3 2.3H7.3A2.3 2.3 0 0 1 5 18.7V5.3A2.3 2.3 0 0 1 7.3 3zM8.8 7.6v1.8h6.4V7.6zM8.8 11.4v1.8h6.4v-1.8zM8.8 15.2V17h3.9v-1.8z" />
    </SolidIcon>
  )
}

export function PeopleIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="9" cy="8" r="3.4" />
      <path d="M2.6 19.5c0-3.3 2.7-5.5 6.4-5.5s6.4 2.2 6.4 5.5M15.5 4.9a3.3 3.3 0 0 1 0 6.2M18 14.4c2.2.7 3.5 2.5 3.5 5.1" />
    </LineIcon>
  )
}

export function PeopleSolidIcon(props: Pick<IconProps, 'className'>) {
  return (
    <SolidIcon {...props}>
      <circle cx="9" cy="8" r="3.9" />
      <path d="M1.8 19c0-3.7 3-6 7.2-6s7.2 2.3 7.2 6c0 .8-.6 1.3-1.4 1.3H3.2c-.8 0-1.4-.5-1.4-1.3z" />
      <path d="M15.2 11.5a3.5 3.5 0 1 0-.6-6.7 5.7 5.7 0 0 1 .6 6.7zM18 20.3h2.8c.8 0 1.4-.5 1.4-1.3 0-3-2-5-5-5.5 1.2 1.3 1.9 3 1.9 5 0 .7-.4 1.4-1.1 1.8z" />
    </SolidIcon>
  )
}

export function CheckBoxIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="4" y="4" width="16" height="16" rx="3.4" />
      <path d="m8.2 12.2 2.6 2.6 5-5.4" />
    </LineIcon>
  )
}

export function CheckBoxSolidIcon(props: Pick<IconProps, 'className'>) {
  return (
    <SolidIcon {...props}>
      <path d="M7 3.2h10A3.8 3.8 0 0 1 20.8 7v10a3.8 3.8 0 0 1-3.8 3.8H7A3.8 3.8 0 0 1 3.2 17V7A3.8 3.8 0 0 1 7 3.2zm9.9 5.5-1.4-1.4-5 5.4-2-2-1.4 1.4 3.5 3.5z" />
    </SolidIcon>
  )
}

export function BagIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M7.5 8h9a1.7 1.7 0 0 1 1.7 1.5l1 8.8a2 2 0 0 1-2 2.2H6.8a2 2 0 0 1-2-2.2l1-8.8A1.7 1.7 0 0 1 7.5 8z" />
      <path d="M8.7 10.5V7a3.3 3.3 0 0 1 6.6 0v3.5" />
    </LineIcon>
  )
}

export function BagSolidIcon(props: Pick<IconProps, 'className'>) {
  return (
    <SolidIcon {...props}>
      <path d="M7.5 7.5h9a2 2 0 0 1 2 1.8l1 9a2.3 2.3 0 0 1-2.3 2.7H6.8a2.3 2.3 0 0 1-2.3-2.7l1-9a2 2 0 0 1 2-1.8z" />
      <path
        d="M8.7 10V7a3.3 3.3 0 0 1 6.6 0v3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </SolidIcon>
  )
}

export function CheckIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </LineIcon>
  )
}

export function MinusIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M5 12h14" />
    </LineIcon>
  )
}
