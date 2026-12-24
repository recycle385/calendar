import type { Metadata } from 'next'
import { OAuthCallbackPage } from '../../pages/auth/callback/OAuthCallbackPage'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: '로그인 확인',
  robots: { index: false, follow: false },
  referrer: 'no-referrer',
}

export default function Page() {
  return <OAuthCallbackPage />
}
