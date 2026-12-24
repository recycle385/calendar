let createdCalendarShare: { slug: string; url: string } | undefined

export function rememberCreatedCalendarShare(slug: string, url: string) {
  createdCalendarShare = { slug, url }
}

export function getCreatedCalendarShare(slug: string) {
  return createdCalendarShare?.slug === slug ? createdCalendarShare.url : undefined
}
