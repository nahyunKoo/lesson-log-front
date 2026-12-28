import { copyToClipboard } from '../../utils/clipboard'
import { Button } from './Button'
import type { ButtonVariant } from './buttonStyles'
import { useToast } from './useToast'

interface CopyButtonProps {
  label: string
  text: string
  variant?: ButtonVariant
  className?: string
  ariaLabel?: string
}

export function CopyButton({ label, text, variant, className, ariaLabel }: CopyButtonProps) {
  const { message, showToast } = useToast()

  const handleCopy = async () => {
    showToast((await copyToClipboard(text)) ? '복사했어요' : '복사 실패')
  }

  return (
    <Button
      variant={variant}
      className={className}
      aria-label={message ?? ariaLabel}
      onClick={() => void handleCopy()}
    >
      {message ?? label}
    </Button>
  )
}
