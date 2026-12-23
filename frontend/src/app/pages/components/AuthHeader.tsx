'use client'

import { Header } from '../../../shared/ui/Header'
import { setAuthReturnPath } from '../../../domains/auth'
import { useAuth } from '../../providers/AuthProvider'

export function AuthHeader() {
  const { logout, status, user } = useAuth()

  return (
    <Header
      isAuthenticated={status === 'authenticated'}
      displayName={user?.nickname || user?.email}
      onLogout={logout}
      onLogin={() => setAuthReturnPath(window.location.pathname + window.location.search)}
    />
  )
}
