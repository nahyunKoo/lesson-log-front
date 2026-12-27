import { Link, type LinkProps } from 'react-router-dom'

import { buttonClassName } from './buttonStyles'

export function LinkButton(props: LinkProps) {
  return <Link className={buttonClassName('primary')} {...props} />
}
