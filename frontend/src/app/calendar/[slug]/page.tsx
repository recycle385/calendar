import { redirect } from 'next/navigation'
import { getCalendarJoinPath } from '../../../shared/constants/routes'
import { decodeCalendarRouteSlug } from '../../navigation/decodeCalendarRouteSlug'

export const dynamic = 'force-dynamic'

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  redirect(getCalendarJoinPath(decodeCalendarRouteSlug(slug)))
}
