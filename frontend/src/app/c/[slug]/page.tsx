import type { Metadata } from 'next'
import { CalendarDetailPage } from '../../pages/calendar/detail/CalendarDetailPage'
import { decodeCalendarRouteSlug } from '../../navigation/decodeCalendarRouteSlug'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: '캘린더',
  robots: { index: false, follow: false },
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const slug = decodeCalendarRouteSlug((await params).slug)
  return <CalendarDetailPage key={slug} slug={slug} />
}
