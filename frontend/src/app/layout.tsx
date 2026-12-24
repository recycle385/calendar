import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { AppProviders } from './providers/AppProviders'
import { assetUrl } from '../shared/assets/assetUrl'
import '../shared/styles/tailwind.css'

export const metadata: Metadata = {
  title: {
    default: '모임-함께 만드는 좋은 시간',
    template: '%s | 모임',
  },
  description: '모임, 스터디, 프로젝트, 약속까지 모두가 가능한 시간을 찾아보세요.',
  icons: [{ rel: 'icon', url: assetUrl('main/icons/moim-logo.webp'), type: 'image/webp' }],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ko">
      <body><AppProviders>{children}</AppProviders></body>
    </html>
  )
}
