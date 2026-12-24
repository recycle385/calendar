import { notFound } from 'next/navigation'

export function decodeCalendarRouteSlug(slug: string) {
  // The App Router supplies the encoded URL segment in params.
  try {
    return decodeURIComponent(slug)
  } catch {
    notFound()
  }
}
