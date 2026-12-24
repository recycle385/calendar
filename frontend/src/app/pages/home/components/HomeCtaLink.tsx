'use client'

import Link from 'next/link'
import { GoogleIcon } from '../../../../shared/ui/GoogleIcon'
import { buttonClass, primaryButtonClass } from '../../../../shared/ui/styles'
import { useAuth } from '../../../providers/AuthProvider'

export function HomeCtaLink() {
  const { status } = useAuth()
  const className = `${buttonClass} ${primaryButtonClass}`

  if (status === 'authenticated') {
    return <a className={className} href="#my-calendars">내 캘린더 보기</a>
  }

  return (
    <Link className={className} href="/login">
      <GoogleIcon className="max-lg:hidden" />
      <span className="max-lg:hidden">Google로 시작하기</span>
      <span className="hidden max-lg:inline">무료로 시작하기 →</span>
    </Link>
  )
}
