import { getCoinUrl } from './coinPicture'

interface CoinAmountProps {
  amount: number
}

export function CoinAmount({ amount }: CoinAmountProps) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 text-ui-body font-semibold tabular-nums">
      <img
        alt="코인"
        src={getCoinUrl()}
        className="h-[15px] w-[15px] [image-rendering:pixelated]"
      />
      {amount}
    </span>
  )
}
