export const TERMS_ROUTE = "/terms";
export const PRIVACY_ROUTE = "/privacy";

export function getCalendarDetailPath(slug: string) {
  return `/c/${encodeURIComponent(slug)}`
}

export function getCalendarJoinPath(slug: string) {
  return `${getCalendarDetailPath(slug)}/join`
}

export function getCalendarApiPath(slug: string) {
  return `/calendars/${encodeURIComponent(slug)}`
}
