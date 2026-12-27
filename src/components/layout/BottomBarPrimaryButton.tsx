import type { ButtonHTMLAttributes } from 'react'

export function BottomBarPrimaryButton({
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      className={`lg-solidpill h-[52px] flex-1 rounded-full text-lg-md font-bold text-lg-ink ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}
