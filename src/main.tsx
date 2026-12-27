import 'pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css'
import './index.css'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { App } from './App.tsx'
import { ErrorBoundary } from './pages/system/ErrorBoundary.tsx'
import { StoredDataError } from './storage/storedList.ts'

const queryClient = new QueryClient({
  defaultOptions: {
    // 인터넷이 끊겨도 기다리지 않고 바로 실패를 알린다. 폰에 저장하는 동안은 끊겨도 쓸 수 있다.
    mutations: { networkMode: 'always' },
    queries: {
      networkMode: 'always',
      retry: 1,
      throwOnError: (error) => error instanceof StoredDataError,
    },
  },
})

const rootElement = document.getElementById('root')
if (!rootElement) throw new Error('index.html에 #root가 없습니다.')

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
)
