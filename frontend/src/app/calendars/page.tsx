import type { Metadata } from 'next'
import { CalendarListPage } from '../pages/calendar/list/CalendarListPage'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: '내 캘린더',
  robots: { index: false, follow: false },
}

export default function Page() {
  return <CalendarListPage />
}
