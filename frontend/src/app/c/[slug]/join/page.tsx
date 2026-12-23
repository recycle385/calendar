import type { Metadata } from 'next'
import { CalendarJoinPage } from '../../../pages/calendar/join/CalendarJoinPage'
import { decodeCalendarRouteSlug } from '../../../navigation/decodeCalendarRouteSlug'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: '캘린더 참여',
  robots: { index: false, follow: false },
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const slug = decodeCalendarRouteSlug((await params).slug)
  return <CalendarJoinPage key={slug} slug={slug} />
}
