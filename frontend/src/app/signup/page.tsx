import type { Metadata } from 'next'
import { SignupPage } from '../pages/auth/signup/SignupPage'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: '가입',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <SignupPage />
}
