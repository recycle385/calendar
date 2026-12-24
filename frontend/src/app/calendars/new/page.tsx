import type { Metadata } from 'next'
import { CalendarCreatePage } from '../../pages/calendar/create/CalendarCreatePage'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: '캘린더 만들기',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <CalendarCreatePage />
}
