import { Component, type ReactNode } from 'react'

import { StoredDataError } from '../../storage/storedList'
import { BrokenDataScreen } from './BrokenDataScreen'
import { CrashScreen } from './CrashScreen'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: unknown
}

// React는 화면 오류를 받는 기능을 클래스 컴포넌트에만 준다.
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error }
  }

  render() {
    const { error } = this.state
    if (error instanceof StoredDataError) return <BrokenDataScreen storageKey={error.storageKey} />
    if (error) return <CrashScreen />
    return this.props.children
  }
}
