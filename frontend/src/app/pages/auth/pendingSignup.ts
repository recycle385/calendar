let pendingSignupToken: string | null = null
let expiryTimer: number | undefined
const listeners = new Set<() => void>()

function notify() {
  listeners.forEach((listener) => listener())
}

export function clearPendingSignup() {
  window.clearTimeout(expiryTimer)
  expiryTimer = undefined
  if (!pendingSignupToken) return

  pendingSignupToken = null
  notify()
}

export function rememberPendingSignup(token: string) {
  window.clearTimeout(expiryTimer)
  pendingSignupToken = token
  expiryTimer = window.setTimeout(clearPendingSignup, 10 * 60 * 1000)
  notify()
}

export function getPendingSignup() {
  return pendingSignupToken
}

export function subscribePendingSignup(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}
