import { clearSession, getSession, setSession } from './applicantSession'

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '')

// The one error type that pages need to handle. `fieldErrors` maps field name -> message.
export class ApiError extends Error {
  constructor(message, { status = 0, code = '', fieldErrors = {} } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

const GENERIC_ERROR = 'Something went wrong. Please try again.'
const NETWORK_ERROR = 'Unable to reach the server. Check your connection and try again.'

const firstMessage = (value) => (Array.isArray(value) ? value[0] : value)

// Accepts { detail, code, errors: {...} } as well as Django REST Framework's default
// { field: ["message"] } shape.
function toApiError(status, body) {
  const source = body && typeof body === 'object' ? body : {}
  const { detail, code, errors, non_field_errors: nonField, ...rest } = source
  const fieldErrors = {}
  Object.entries(errors || rest).forEach(([field, value]) => {
    const message = firstMessage(value)
    if (typeof message === 'string') fieldErrors[field] = message
  })
  const message =
    firstMessage(detail) ||
    firstMessage(nonField) ||
    (Object.keys(fieldErrors).length ? 'Please correct the highlighted fields.' : GENERIC_ERROR)
  return new ApiError(message, { status, code, fieldErrors })
}

function parseJson(text) {
  try {
    return text ? JSON.parse(text) : null
  } catch {
    return null
  }
}

let refreshing = null

// Swaps the refresh token for a new access token. Parallel 401s share one refresh call.
function refreshAccessToken() {
  if (!refreshing) {
    refreshing = (async () => {
      const session = getSession()
      if (!session?.refresh) return false
      const response = await fetch(`${BASE_URL}/api/auth/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh: session.refresh }),
      })
      if (!response.ok) return false
      setSession({ ...session, ...(await response.json()) })
      return true
    })()
      .catch(() => false)
      .finally(() => {
        refreshing = null
      })
  }
  return refreshing
}

// Runs `send(token)` and retries it once with a new token after a 401.
async function withAuth(auth, send) {
  let result = await send(auth ? getSession()?.access : null)
  if (auth && result.status === 401) {
    if (await refreshAccessToken()) result = await send(getSession()?.access)
    if (result.status === 401) clearSession()
  }
  return result
}

export async function request(path, { method = 'GET', body, auth = true, blob = false } = {}) {
  let response
  try {
    response = await withAuth(auth, (token) =>
      fetch(`${BASE_URL}${path}`, {
        method,
        headers: {
          ...(body !== undefined && { 'Content-Type': 'application/json' }),
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    )
  } catch {
    throw new ApiError(NETWORK_ERROR)
  }
  if (response.ok && blob) return response.blob()
  const data = parseJson(await response.text())
  if (!response.ok) throw toApiError(response.status, data)
  return data
}

// fetch cannot report upload progress, so file uploads use XMLHttpRequest.
export async function uploadRequest(path, formData, { onProgress } = {}) {
  const result = await withAuth(
    true,
    (token) =>
      new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest()
        xhr.open('POST', `${BASE_URL}${path}`)
        if (token) xhr.setRequestHeader('Authorization', `Bearer ${token}`)
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100))
        }
        xhr.onload = () => resolve({ status: xhr.status, body: parseJson(xhr.responseText) })
        xhr.onerror = () => reject(new ApiError(NETWORK_ERROR))
        xhr.send(formData)
      }),
  )
  if (result.status < 200 || result.status >= 300) throw toApiError(result.status, result.body)
  return result.body
}
