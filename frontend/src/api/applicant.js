// The single entry point for every applicant API call.
// The matching backend contract is in docs/applicant-api.md.
import { clearSession, getSession, setSession } from './applicantSession'
import { request, uploadRequest } from './http'

export { ApiError } from './http'

// Sample data stays on until VITE_USE_MOCK=false is set in .env.
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

const BASE = '/api/applicant'

// The mock is loaded on demand so that it stays out of the main bundle.
async function mock(name, ...args) {
  const module = await import('./mock/applicantMock')
  return module[name](...args)
}

// ---- Account ----

export const register = ({ email, password }) =>
  USE_MOCK
    ? mock('register', { email, password })
    : request(`${BASE}/auth/register/`, { method: 'POST', body: { email, password }, auth: false })

export async function login({ email, password }) {
  const session = USE_MOCK
    ? await mock('login', { email, password })
    : await request(`${BASE}/auth/login/`, {
        method: 'POST',
        body: { email, password },
        auth: false,
      })
  setSession(session)
  return session
}

export async function logout() {
  const refresh = getSession()?.refresh
  clearSession()
  if (USE_MOCK || !refresh) return
  try {
    await request('/api/auth/logout/', { method: 'POST', body: { refresh }, auth: false })
  } catch {
    // The applicant is already signed out in this browser.
  }
}

export const verifyEmail = (token) =>
  USE_MOCK
    ? mock('verifyEmail', token)
    : request(`${BASE}/auth/verify-email/`, { method: 'POST', body: { token }, auth: false })

export const resendVerification = (email) =>
  USE_MOCK
    ? mock('resendVerification', email)
    : request(`${BASE}/auth/resend-verification/`, { method: 'POST', body: { email }, auth: false })

export const forgotPassword = (email) =>
  USE_MOCK
    ? mock('forgotPassword', email)
    : request(`${BASE}/auth/forgot-password/`, { method: 'POST', body: { email }, auth: false })

export const resetPassword = ({ token, password }) =>
  USE_MOCK
    ? mock('resetPassword', { token, password })
    : request(`${BASE}/auth/reset-password/`, {
        method: 'POST',
        body: { token, password },
        auth: false,
      })

// Approved applicants use this to set the password for their new scholar account.
export const activateAccount = ({ token, password }) =>
  USE_MOCK
    ? mock('activateAccount', { token, password })
    : request(`${BASE}/auth/activate-account/`, {
        method: 'POST',
        body: { token, password },
        auth: false,
      })

export const getProfile = () => (USE_MOCK ? mock('getProfile') : request(`${BASE}/profile/`))

// ---- Admissions ----

export const getOpenAdmissions = () =>
  USE_MOCK ? mock('getOpenAdmissions') : request(`${BASE}/admissions/`)

// Choices for the form's dropdowns, such as gender, state and grading system.
export const getFormOptions = () =>
  USE_MOCK ? mock('getFormOptions') : request(`${BASE}/form-options/`)

// ---- Applications ----

export const getApplications = () =>
  USE_MOCK ? mock('getApplications') : request(`${BASE}/applications/`)

export const getApplication = (id) =>
  USE_MOCK ? mock('getApplication', id) : request(`${BASE}/applications/${id}/`)

export const createApplication = (batchId) =>
  USE_MOCK
    ? mock('createApplication', batchId)
    : request(`${BASE}/applications/`, { method: 'POST', body: { batch_id: batchId } })

export const saveDraft = (id, draft) =>
  USE_MOCK
    ? mock('saveDraft', id, draft)
    : request(`${BASE}/applications/${id}/`, { method: 'PATCH', body: draft })

export const submitApplication = (id, { declarationAccepted }) =>
  USE_MOCK
    ? mock('submitApplication', id, { declaration_accepted: declarationAccepted })
    : request(`${BASE}/applications/${id}/submit/`, {
        method: 'POST',
        body: { declaration_accepted: declarationAccepted },
      })

export const downloadApplicationPdf = (id) =>
  USE_MOCK
    ? mock('downloadApplicationPdf', id)
    : request(`${BASE}/applications/${id}/pdf/`, { blob: true })

// ---- Documents ----

export const getDocumentRequirements = (batchId) =>
  USE_MOCK
    ? mock('getDocumentRequirements', batchId)
    : request(`${BASE}/admissions/${batchId}/document-requirements/`)

export function uploadDocument(applicationId, requirementId, file, { onProgress } = {}) {
  if (USE_MOCK) return mock('uploadDocument', applicationId, requirementId, file, { onProgress })
  const formData = new FormData()
  formData.append('requirement_id', requirementId)
  formData.append('file', file)
  return uploadRequest(`${BASE}/applications/${applicationId}/documents/`, formData, { onProgress })
}

export const removeDocument = (applicationId, documentId) =>
  USE_MOCK
    ? mock('removeDocument', applicationId, documentId)
    : request(`${BASE}/applications/${applicationId}/documents/${documentId}/`, {
        method: 'DELETE',
      })

// Returns the file as a Blob, because the download needs the Authorization header.
export const getDocumentFile = (applicationId, documentId) =>
  USE_MOCK
    ? mock('getDocumentFile', applicationId, documentId)
    : request(`${BASE}/applications/${applicationId}/documents/${documentId}/file/`, { blob: true })

// ---- Notifications ----

export const getNotifications = () =>
  USE_MOCK ? mock('getNotifications') : request(`${BASE}/notifications/`)

// ---- Demo helper ----

// No email is sent with sample data, so this returns the link the email would contain.
// It returns null when the real API is in use.
export const getDemoEmailLink = (kind, email) =>
  USE_MOCK ? mock('getDemoEmailLink', kind, email) : Promise.resolve(null)
