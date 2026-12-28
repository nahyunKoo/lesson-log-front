import type { ComponentType } from 'react'

import {
  BagIcon,
  BagSolidIcon,
  CheckBoxIcon,
  CheckBoxSolidIcon,
  DocumentIcon,
  DocumentSolidIcon,
  HomeIcon,
  HomeSolidIcon,
  PeopleIcon,
  PeopleSolidIcon,
} from '../common/icons'

export interface Tab {
  to: string
  label: string
  Icon: ComponentType<{ className?: string; strokeWidth?: number }>
  SolidIcon: ComponentType<{ className?: string }>
}

export const TEACHER_TABS: Tab[] = [
  { to: '/home', label: '오늘', Icon: HomeIcon, SolidIcon: HomeSolidIcon },
  { to: '/journal', label: '일지', Icon: DocumentIcon, SolidIcon: DocumentSolidIcon },
  { to: '/group', label: '반', Icon: PeopleIcon, SolidIcon: PeopleSolidIcon },
]

export const STUDENT_TABS: Tab[] = [
  { to: '/student', label: '숙제', Icon: CheckBoxIcon, SolidIcon: CheckBoxSolidIcon },
  { to: '/student/shop', label: '상점', Icon: BagIcon, SolidIcon: BagSolidIcon },
  { to: '/student/class', label: '우리 반', Icon: PeopleIcon, SolidIcon: PeopleSolidIcon },
]
