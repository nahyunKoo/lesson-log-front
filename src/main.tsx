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
    queries: { retry: 1, throwOnError: (error) => error instanceof StoredDataError },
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
