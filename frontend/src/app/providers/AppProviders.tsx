'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { usePathname } from 'next/navigation'
import { useEffect, useState, type ReactNode } from 'react'

import { isApiError } from '../../shared/api/httpClient'
import { clearPendingSignup } from '../pages/auth/pendingSignup'
import { AuthProvider } from './AuthProvider'

export function shouldRetryQuery(failureCount: number, error: unknown) {
  if (isApiError(error) && error.status === 429) return false
  return failureCount < 1
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: shouldRetryQuery,
          },
        },
      }),
  )

  const pathname = usePathname()
  useEffect(() => {
    if (pathname !== '/signup' && pathname !== '/auth/callback') clearPendingSignup()
  }, [pathname])
  useEffect(() => {
    window.addEventListener('pagehide', clearPendingSignup)
    return () => window.removeEventListener('pagehide', clearPendingSignup)
  }, [])

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>{children}</AuthProvider>
    </QueryClientProvider>
  )
}
