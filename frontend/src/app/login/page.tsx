import type { Metadata } from 'next'
import { LoginPage } from '../pages/auth/login/LoginPage'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: '로그인',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <LoginPage />
}
