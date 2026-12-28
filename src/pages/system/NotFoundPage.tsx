import { LinkButton } from '../../components/common/LinkButton'
import { StateMessage } from '../../components/common/StateMessage'
import { AppScreen } from '../../components/layout/AppScreen'
import { HOME } from '../../utils/backPath'

export function NotFoundPage() {
  return (
    <AppScreen title="없는 화면" backTo={HOME}>
      <StateMessage message="주소가 바뀌었거나 없는 화면이에요.">
        <LinkButton to="/home">홈으로</LinkButton>
      </StateMessage>
    </AppScreen>
  )
}
