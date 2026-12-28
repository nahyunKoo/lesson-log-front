import { getCoinUrl } from './coinPicture'

const STYLES = {
  small: { text: 'gap-1 text-ui-note font-semibold text-ui-coin', picture: 'w-[11px]' },
  medium: { text: 'gap-1.5 text-ui-body font-semibold', picture: 'w-[15px]' },
  large: { text: 'gap-1.5 text-ui-control font-bold', picture: 'w-[22px]' },
}

interface CoinAmountProps {
  amount: number
  size?: keyof typeof STYLES
  sign?: '+'
}

export function CoinAmount({ amount, size = 'medium', sign }: CoinAmountProps) {
  const { text, picture } = STYLES[size]
  return (
    <span className={`inline-flex shrink-0 items-center tabular-nums ${text}`}>
      <img alt="코인" src={getCoinUrl()} className={`[image-rendering:pixelated] ${picture}`} />
      {sign}
      {amount}
    </span>
  )
}
