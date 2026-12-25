// Applicant sign-in state. It has its own storage key so that it never mixes with
// the institutional sign-in. sessionStorage is cleared when the tab is closed.
const KEY = 'rcss.applicant.session'
const listeners = new Set()

let cachedRaw = null
let cachedSession = null

export function getSession() {
  const raw = sessionStorage.getItem(KEY)
  if (raw !== cachedRaw) {
    cachedRaw = raw
    try {
      cachedSession = raw ? JSON.parse(raw) : null
    } catch {
      cachedSession = null
    }
  }
  return cachedSession
}

export function setSession(session) {
  sessionStorage.setItem(KEY, JSON.stringify(session))
  listeners.forEach((listener) => listener())
}

export function clearSession() {
  sessionStorage.removeItem(KEY)
  listeners.forEach((listener) => listener())
}

export function subscribeToSession(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}
