// Sample data and a small in-browser stand-in for the applicant API.
// Everything here is invented. It is NOT secure and must never hold real applicant data.
// Data is kept in localStorage under DB_KEY; delete that key to start again.
import { getWindowStatus } from '../../utils/applicant'
import { getSession } from '../applicantSession'
import { ApiError } from '../http'
import { createPdf } from './simplePdf'

const DB_KEY = 'rcss.applicant.mock'
const delay = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms))
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
const copy = (value) => JSON.parse(JSON.stringify(value))

// ---- Dates are relative to today, so there is always one window of each kind ----

const pad = (n) => String(n).padStart(2, '0')

function dayOffset(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

const timeOffset = (days) => new Date(Date.now() + days * 86400000).toISOString()

function academicYear(offset = 0) {
  const now = new Date()
  const start = now.getFullYear() - (now.getMonth() < 5 ? 1 : 0) + offset
  return `${start}-${start + 1}`
}

// ---- Reference data (samples; the college must confirm the real lists) ----

const DEPARTMENTS = [
  { id: 1, name: 'Social Work' },
  { id: 2, name: 'Management Studies' },
  { id: 3, name: 'Computer Science' },
  { id: 4, name: 'Psychology' },
]

const DISCIPLINES = [
  { id: 1, name: 'Social Work', departments: [1] },
  { id: 2, name: 'Sociology', departments: [1] },
  { id: 3, name: 'Management Studies', departments: [2] },
  { id: 4, name: 'Business Administration', departments: [2] },
  { id: 5, name: 'Computer Science', departments: [3] },
  { id: 6, name: 'Psychology', departments: [1, 4] },
]

const STUDY_MODES = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
]

const toOptions = (labels) => labels.map((label) => ({ value: label, label }))

const FORM_OPTIONS = {
  genders: [
    { value: 'FEMALE', label: 'Female' },
    { value: 'MALE', label: 'Male' },
    { value: 'OTHER', label: 'Other' },
    { value: 'NOT_STATED', label: 'Prefer not to say' },
  ],
  nationalities: toOptions(['Indian', 'Other']),
  states: toOptions([
    'Andaman and Nicobar Islands',
    'Andhra Pradesh',
    'Arunachal Pradesh',
    'Assam',
    'Bihar',
    'Chandigarh',
    'Chhattisgarh',
    'Dadra and Nagar Haveli and Daman and Diu',
    'Delhi',
    'Goa',
    'Gujarat',
    'Haryana',
    'Himachal Pradesh',
    'Jammu and Kashmir',
    'Jharkhand',
    'Karnataka',
    'Kerala',
    'Ladakh',
    'Lakshadweep',
    'Madhya Pradesh',
    'Maharashtra',
    'Manipur',
    'Meghalaya',
    'Mizoram',
    'Nagaland',
    'Odisha',
    'Puducherry',
    'Punjab',
    'Rajasthan',
    'Sikkim',
    'Tamil Nadu',
    'Telangana',
    'Tripura',
    'Uttar Pradesh',
    'Uttarakhand',
    'West Bengal',
  ]),
  qualification_levels: [
    { value: 'UG', label: "Bachelor's degree" },
    { value: 'PG', label: "Master's degree" },
    { value: 'MPHIL', label: 'MPhil' },
    { value: 'OTHER', label: 'Other' },
  ],
  grading_systems: [
    { value: 'PERCENTAGE', label: 'Percentage', default_maximum: 100 },
    { value: 'CGPA', label: 'CGPA', default_maximum: 10 },
    { value: 'MARKS', label: 'Total marks', default_maximum: null },
  ],
}

const PDF_ONLY = { accepted_types: ['application/pdf'], accepted_extensions: ['.pdf'] }
const IMAGES = { accepted_types: ['image/jpeg', 'image/png'], accepted_extensions: ['.jpg', '.jpeg', '.png'] }

// study_modes: null means the document applies to everyone.
const DOCUMENT_REQUIREMENTS = [
  { id: 1, code: 'PHOTO', name: 'Passport-size photograph', description: 'Recent colour photograph.', mandatory: true, max_size_mb: 1, study_modes: null, ...IMAGES },
  { id: 2, code: 'ID_PROOF', name: 'Identity proof', description: 'Government-issued photo ID.', mandatory: true, max_size_mb: 2, study_modes: null, ...PDF_ONLY },
  { id: 3, code: 'PG_CERTIFICATE', name: "Master's degree certificate", description: 'Degree or provisional certificate.', mandatory: true, max_size_mb: 5, study_modes: null, ...PDF_ONLY },
  { id: 4, code: 'PG_MARKLIST', name: "Master's degree mark lists", description: 'All semesters in one PDF.', mandatory: true, max_size_mb: 5, study_modes: null, ...PDF_ONLY },
  { id: 5, code: 'PROPOSAL', name: 'Research proposal', description: 'Outline of the proposed research.', mandatory: false, max_size_mb: 5, study_modes: null, ...PDF_ONLY },
  { id: 6, code: 'NOC', name: 'No Objection Certificate (NOC)', description: 'From your employer, for part-time study.', mandatory: true, max_size_mb: 2, study_modes: ['PART_TIME'], ...PDF_ONLY },
]

const noticeUrls = {}

function getAdmissions() {
  const windows = [
    {
      id: 1,
      name: 'Second Intake',
      academic_year_name: academicYear(),
      opens_on: dayOffset(-25),
      closes_on: dayOffset(5),
      instructions:
        'Read the admission notice before you start. Keep scanned copies of your certificates ready.',
      departments: DEPARTMENTS,
      disciplines: DISCIPLINES,
      study_modes: STUDY_MODES,
    },
    {
      id: 2,
      name: 'First Intake',
      academic_year_name: academicYear(1),
      opens_on: dayOffset(45),
      closes_on: dayOffset(90),
      instructions: 'Applications can be started once the window opens.',
      departments: DEPARTMENTS.slice(0, 3),
      disciplines: DISCIPLINES.slice(0, 5),
      study_modes: STUDY_MODES,
    },
    {
      id: 3,
      name: 'First Intake',
      academic_year_name: academicYear(),
      opens_on: dayOffset(-150),
      closes_on: dayOffset(-100),
      instructions: 'This admission window has closed.',
      departments: DEPARTMENTS.slice(0, 2),
      disciplines: DISCIPLINES.slice(0, 4),
      study_modes: STUDY_MODES.slice(0, 1),
    },
  ]
  return windows.map((w) => {
    noticeUrls[w.id] ||= URL.createObjectURL(
      createPdf('SAMPLE admission notice', [
        'This is a sample file for testing the portal. It is not an official notice.',
        `${w.name}, academic year ${w.academic_year_name}`,
        `Opens ${w.opens_on}, closes ${w.closes_on}`,
      ]),
    )
    return { ...w, notice_url: noticeUrls[w.id] }
  })
}

// ---- Stored sample database ----

const EMPTY_SECTIONS = {
  personal: { full_name: '', date_of_birth: '', gender: '', nationality: '' },
  contact: {
    mobile: '',
    permanent_address: '',
    same_as_permanent: false,
    communication_address: '',
    state: '',
    district: '',
    pin_code: '',
  },
}

const DEMO_PASSWORD = 'Applicant@1'

// Only avoids keeping typed passwords in readable form. This is not real password security.
function scramble(password) {
  let hash = 2166136261
  for (const char of password) hash = Math.imul(hash ^ char.codePointAt(0), 16777619)
  return (hash >>> 0).toString(16)
}

function seedApplication(userId, id, batchId, status, name) {
  const submitted = status !== 'DRAFT'
  const history = [{ status: 'DRAFT', at: timeOffset(-120), note: 'Application started.' }]
  if (submitted) history.push({ status: 'SUBMITTED', at: timeOffset(-110), note: 'Application submitted.' })
  if (['UNDER_REVIEW', 'APPROVED', 'REJECTED'].includes(status)) {
    history.push({ status: 'UNDER_REVIEW', at: timeOffset(-95), note: 'Review started by the Doctoral Centre.' })
  }
  if (status === 'APPROVED') history.push({ status, at: timeOffset(-60), note: 'Application approved.' })
  if (status === 'REJECTED') history.push({ status, at: timeOffset(-60), note: 'Application not selected.' })
  if (!submitted) history[0].at = timeOffset(-3)

  return {
    id,
    user_id: userId,
    batch_id: batchId,
    status,
    application_number: submitted ? `APP${String(id).padStart(6, '0')}` : null,
    current_step: submitted ? 7 : 3,
    created_at: history[0].at,
    updated_at: history[history.length - 1].at,
    submitted_at: submitted ? history[1].at : null,
    personal: { full_name: name, date_of_birth: '1996-04-18', gender: 'NOT_STATED', nationality: 'Indian' },
    contact: {
      mobile: '9000000000',
      permanent_address: '12 Sample Street, Kalamassery',
      same_as_permanent: true,
      communication_address: '12 Sample Street, Kalamassery',
      state: 'Kerala',
      district: 'Ernakulam',
      pin_code: '683104',
    },
    qualifications: submitted
      ? [
          {
            id: 'q1',
            level: 'PG',
            degree: 'MSW',
            specialisation: 'Community Development',
            institution: 'Sample College',
            university: 'Sample University',
            year_of_passing: 2020,
            grading_system: 'CGPA',
            marks_obtained: 8.1,
            marks_maximum: 10,
          },
        ]
      : [],
    research: submitted
      ? {
          batch_id: batchId,
          department_id: 1,
          discipline_id: 1,
          study_mode: 'FULL_TIME',
          topic: 'Community participation in local health programmes',
          research_area: 'Community health',
        }
      : { batch_id: batchId, department_id: null, discipline_id: null, study_mode: '', topic: '', research_area: '' },
    documents: submitted
      ? DOCUMENT_REQUIREMENTS.slice(0, 4).map((r) => ({
          id: `sample-${id}-${r.id}`,
          requirement_id: r.id,
          file_name: `${r.code.toLowerCase()}${r.accepted_extensions[0]}`,
          size: 240000,
          content_type: r.accepted_types[0],
          uploaded_at: history[0].at,
        }))
      : [],
    timeline: history,
    decision:
      status === 'APPROVED' || status === 'REJECTED'
        ? {
            decided_at: timeOffset(-60),
            remarks:
              status === 'APPROVED'
                ? 'You have been selected for admission.'
                : 'Your application was not selected in this intake. You may apply again in a later window.',
          }
        : null,
    activation:
      status === 'APPROVED'
        ? {
            instructions: [
              'Open the activation link sent to your registered email.',
              'Create a password for your scholar account.',
              'Sign in through the institutional sign-in page.',
            ],
          }
        : null,
  }
}

function seed() {
  const accounts = [
    ['applicant@example.com', 'Demo Applicant', [['DRAFT', 1], ['REJECTED', 3]]],
    ['submitted@example.com', 'Demo Submitted', [['SUBMITTED', 3]]],
    ['review@example.com', 'Demo Review', [['UNDER_REVIEW', 3]]],
    ['approved@example.com', 'Demo Approved', [['APPROVED', 3]]],
  ]
  const db = { users: [], applications: [], tokens: [], nextApplication: 1 }
  accounts.forEach(([email, name, applications], i) => {
    const user = { id: i + 1, email, password: scramble(DEMO_PASSWORD), verified: true }
    applications.forEach(([status, batchId]) => {
      const application = seedApplication(user.id, db.nextApplication, batchId, status, name)
      db.nextApplication += 1
      db.applications.push(application)
      user.personal ||= application.personal
      user.contact ||= application.contact
    })
    db.users.push(user)
  })
  return db
}

function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(DB_KEY))
    if (stored?.users) return stored
  } catch {
    // Unreadable data is replaced with a new seed.
  }
  const db = seed()
  save(db)
  return db
}

function save(db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

// Uploaded files stay in memory only, so previews are lost when the page is reloaded.
const files = new Map()

// ---- Helpers ----

const normalise = (email) => String(email).trim().toLowerCase()

function requireUser(db) {
  const token = getSession()?.access
  const user = db.users.find((u) => token === `mock-access-${u.id}`)
  if (!user) throw new ApiError('Please log in again.', { status: 401 })
  return user
}

function requireApplication(db, id, { draft = false } = {}) {
  const user = requireUser(db)
  const application = db.applications.find((a) => String(a.id) === String(id) && a.user_id === user.id)
  if (!application) throw new ApiError('Application not found.', { status: 404, code: 'NOT_FOUND' })
  if (draft) {
    if (application.status !== 'DRAFT') {
      throw new ApiError('This application has been submitted and can no longer be changed.', {
        status: 409,
        code: 'NOT_EDITABLE',
      })
    }
    requireOpenWindow(application.batch_id)
  }
  return application
}

function requireOpenWindow(batchId) {
  const admission = getAdmissions().find((w) => w.id === Number(batchId))
  if (!admission || getWindowStatus(admission) !== 'OPEN') {
    throw new ApiError('This admission window is not open.', { status: 409, code: 'WINDOW_NOT_OPEN' })
  }
  return admission
}

function requireUniqueBatch(db, userId, batchId, exceptId) {
  const duplicate = db.applications.some(
    (a) => a.user_id === userId && a.batch_id === Number(batchId) && a.id !== exceptId,
  )
  if (duplicate) {
    throw new ApiError('You already have an application for this admission batch.', {
      status: 409,
      code: 'DUPLICATE_APPLICATION',
    })
  }
}

function present(application) {
  const { user_id: _userId, batch_id: batchId, ...rest } = application
  const { id, name, academic_year_name, opens_on, closes_on } = getAdmissions().find((w) => w.id === batchId)
  return copy({ ...rest, batch: { id, name, academic_year_name, opens_on, closes_on } })
}

function createToken(db, kind, userId) {
  db.tokens = db.tokens.filter((t) => !(t.kind === kind && t.user_id === userId))
  db.tokens.push({ token: newId(), kind, user_id: userId, expires: Date.now() + 86400000 })
}

function useToken(db, kind, token) {
  const entry = db.tokens.find((t) => t.kind === kind && t.token === token && t.expires > Date.now())
  if (!entry) {
    throw new ApiError('This link is invalid or has expired.', { status: 400, code: 'INVALID_TOKEN' })
  }
  db.tokens = db.tokens.filter((t) => t !== entry)
  return db.users.find((u) => u.id === entry.user_id)
}

// ---- Account ----

export async function register({ email, password }) {
  await delay()
  const db = load()
  const address = normalise(email)
  if (db.users.some((u) => u.email === address)) {
    throw new ApiError('Please correct the highlighted fields.', {
      status: 400,
      fieldErrors: { email: 'An account with this email already exists.' },
    })
  }
  const user = { id: db.users.length + 1, email: address, password: scramble(password), verified: false }
  db.users.push(user)
  createToken(db, 'verify', user.id)
  save(db)
  return { email: address, message: 'Verification email sent.' }
}

export async function login({ email, password }) {
  await delay()
  const user = load().users.find((u) => u.email === normalise(email))
  if (!user || user.password !== scramble(password)) {
    throw new ApiError('Incorrect email or password.', { status: 401, code: 'INVALID_CREDENTIALS' })
  }
  if (!user.verified) {
    throw new ApiError('Verify your email address before logging in.', {
      status: 403,
      code: 'EMAIL_NOT_VERIFIED',
    })
  }
  return {
    access: `mock-access-${user.id}`,
    refresh: `mock-refresh-${user.id}`,
    applicant: { id: user.id, email: user.email },
  }
}

export async function verifyEmail(token) {
  await delay()
  const db = load()
  const user = useToken(db, 'verify', token)
  user.verified = true
  save(db)
  return { email: user.email, message: 'Email verified.' }
}

export async function resendVerification(email) {
  await delay()
  const db = load()
  const user = db.users.find((u) => u.email === normalise(email))
  if (user && !user.verified) {
    createToken(db, 'verify', user.id)
    save(db)
  }
  return { message: 'If the account needs verification, a new link has been sent.' }
}

export async function forgotPassword(email) {
  await delay()
  const db = load()
  const user = db.users.find((u) => u.email === normalise(email))
  if (user) {
    createToken(db, 'reset', user.id)
    save(db)
  }
  return { message: 'If an account exists for this email, a reset link has been sent.' }
}

export async function resetPassword({ token, password }) {
  await delay()
  const db = load()
  const user = useToken(db, 'reset', token)
  user.password = scramble(password)
  save(db)
  return { message: 'Password changed.' }
}

export async function activateAccount({ token }) {
  await delay()
  const db = load()
  useToken(db, 'activate', token)
  save(db)
  return { message: 'Scholar account activated.' }
}

export async function getDemoEmailLink(kind, email) {
  const db = load()
  const user = db.users.find((u) => u.email === normalise(email))
  if (!user) return null
  if (kind === 'activate' && db.applications.some((a) => a.user_id === user.id && a.status === 'APPROVED')) {
    createToken(db, 'activate', user.id)
    save(db)
  }
  const token = db.tokens.find((t) => t.kind === kind && t.user_id === user.id)?.token
  const paths = {
    verify: '/applicant/verify-email',
    reset: '/applicant/reset-password',
    activate: '/activate-account',
  }
  return token ? `${paths[kind]}?token=${token}` : null
}

export async function getProfile() {
  await delay()
  const db = load()
  const user = requireUser(db)
  const personal = user.personal || EMPTY_SECTIONS.personal
  const contact = user.contact || EMPTY_SECTIONS.contact
  const required = [
    ...Object.values(personal),
    contact.mobile,
    contact.permanent_address,
    contact.same_as_permanent || contact.communication_address,
    contact.state,
    contact.district,
    contact.pin_code,
  ]
  return copy({
    id: user.id,
    email: user.email,
    full_name: personal.full_name,
    personal,
    contact,
    completion_percent: Math.round((required.filter(Boolean).length / required.length) * 100),
  })
}

// ---- Admissions ----

export async function getOpenAdmissions() {
  await delay()
  return copy(getAdmissions())
}

export async function getFormOptions() {
  await delay()
  return copy(FORM_OPTIONS)
}

export async function getDocumentRequirements(_batchId) {
  await delay()
  return copy(DOCUMENT_REQUIREMENTS)
}

// ---- Applications ----

export async function getApplications() {
  await delay()
  const db = load()
  const user = requireUser(db)
  return db.applications
    .filter((a) => a.user_id === user.id)
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .map(present)
}

export async function getApplication(id) {
  await delay()
  return present(requireApplication(load(), id))
}

export async function createApplication(batchId) {
  await delay()
  const db = load()
  const user = requireUser(db)
  requireOpenWindow(batchId)
  requireUniqueBatch(db, user.id, batchId)
  const now = new Date().toISOString()
  const application = {
    id: db.applications.length + 1,
    user_id: user.id,
    batch_id: Number(batchId),
    status: 'DRAFT',
    application_number: null,
    current_step: 1,
    created_at: now,
    updated_at: now,
    submitted_at: null,
    personal: user.personal || EMPTY_SECTIONS.personal,
    contact: user.contact || EMPTY_SECTIONS.contact,
    qualifications: [],
    research: {
      batch_id: Number(batchId),
      department_id: null,
      discipline_id: null,
      study_mode: '',
      topic: '',
      research_area: '',
    },
    documents: [],
    timeline: [{ status: 'DRAFT', at: now, note: 'Application started.' }],
    decision: null,
    activation: null,
  }
  db.applications.push(application)
  save(db)
  return present(application)
}

export async function saveDraft(id, draft) {
  await delay()
  const db = load()
  const application = requireApplication(db, id, { draft: true })
  const user = requireUser(db)
  const batchId = draft.research?.batch_id
  if (batchId && Number(batchId) !== application.batch_id) {
    requireOpenWindow(batchId)
    requireUniqueBatch(db, user.id, batchId, application.id)
    application.batch_id = Number(batchId)
  }
  for (const key of ['personal', 'contact', 'qualifications', 'research', 'current_step']) {
    if (draft[key] !== undefined) application[key] = draft[key]
  }
  user.personal = application.personal
  user.contact = application.contact
  application.updated_at = new Date().toISOString()
  save(db)
  return present(application)
}

export async function submitApplication(id, { declaration_accepted: accepted }) {
  await delay(700)
  const db = load()
  const application = requireApplication(db, id, { draft: true })
  if (!accepted) {
    throw new ApiError('Accept the declaration before submitting.', { status: 400 })
  }
  const missing = DOCUMENT_REQUIREMENTS.filter(
    (r) =>
      r.mandatory &&
      (!r.study_modes || r.study_modes.includes(application.research.study_mode)) &&
      !application.documents.some((d) => d.requirement_id === r.id),
  )
  if (missing.length) {
    throw new ApiError(`Upload the mandatory documents: ${missing.map((r) => r.name).join(', ')}.`, {
      status: 400,
      code: 'DOCUMENTS_MISSING',
    })
  }
  const now = new Date().toISOString()
  Object.assign(application, {
    status: 'SUBMITTED',
    application_number: `APP${String(application.id).padStart(6, '0')}`,
    submitted_at: now,
    updated_at: now,
    current_step: 7,
  })
  application.timeline.push({ status: 'SUBMITTED', at: now, note: 'Application submitted.' })
  save(db)
  return present(application)
}

export async function downloadApplicationPdf(id) {
  await delay()
  const db = load()
  const application = requireApplication(db, id)
  const { email } = requireUser(db)
  const { personal, contact, qualifications, research } = application
  const nameOf = (list, itemId) => list.find((item) => item.id === itemId)?.name || '-'
  const labelOf = (list, value) => list.find((item) => item.value === value)?.label || '-'
  return createPdf('PhD application (SAMPLE DATA)', [
    `Application number: ${application.application_number || 'Not submitted'}`,
    `Status: ${application.status}`,
    `Submitted: ${application.submitted_at?.slice(0, 10) || '-'}`,
    '',
    `Name: ${personal.full_name}`,
    `Date of birth: ${personal.date_of_birth}`,
    `Gender: ${labelOf(FORM_OPTIONS.genders, personal.gender)}`,
    `Nationality: ${personal.nationality}`,
    `Email: ${email}`,
    `Mobile: ${contact.mobile}`,
    `Permanent address: ${contact.permanent_address}`,
    `Communication address: ${contact.same_as_permanent ? contact.permanent_address : contact.communication_address}`,
    `District, state and PIN: ${contact.district}, ${contact.state} ${contact.pin_code}`,
    '',
    'Qualifications:',
    ...qualifications.map(
      (q) => `- ${q.degree}, ${q.university}, ${q.year_of_passing}: ${q.marks_obtained} / ${q.marks_maximum}`,
    ),
    '',
    `Department: ${nameOf(DEPARTMENTS, research.department_id)}`,
    `Discipline: ${nameOf(DISCIPLINES, research.discipline_id)}`,
    `Study mode: ${labelOf(STUDY_MODES, research.study_mode)}`,
    `Proposed topic: ${research.topic}`,
    `Research area: ${research.research_area}`,
    '',
    'Documents:',
    ...application.documents.map((d) => `- ${d.file_name}`),
  ])
}

// ---- Documents ----

// To see the failure message, upload a file whose name contains "upload-fail".
export async function uploadDocument(applicationId, requirementId, file, { onProgress } = {}) {
  requireApplication(load(), applicationId, { draft: true })
  for (let percent = 0; percent <= 100; percent += 20) {
    onProgress?.(percent)
    await delay(150)
    if (percent === 60 && file.name.includes('upload-fail')) {
      throw new ApiError('The upload was interrupted. Please try again.')
    }
  }
  const db = load()
  const application = requireApplication(db, applicationId, { draft: true })
  const document = {
    id: newId(),
    requirement_id: requirementId,
    file_name: file.name,
    size: file.size,
    content_type: file.type,
    uploaded_at: new Date().toISOString(),
  }
  application.documents = application.documents.filter((d) => d.requirement_id !== requirementId)
  application.documents.push(document)
  save(db)
  files.set(document.id, file)
  return copy(document)
}

export async function removeDocument(applicationId, documentId) {
  await delay()
  const db = load()
  const application = requireApplication(db, applicationId, { draft: true })
  application.documents = application.documents.filter((d) => d.id !== documentId)
  save(db)
  files.delete(documentId)
  return null
}

export async function getDocumentFile(applicationId, documentId) {
  await delay()
  requireApplication(load(), applicationId)
  const file = files.get(documentId)
  if (!file) {
    throw new ApiError('Sample mode keeps files only until the page is reloaded, so this file cannot be previewed.')
  }
  return file
}

// ---- Notifications ----

export async function getNotifications() {
  await delay()
  const db = load()
  const user = requireUser(db)
  const messages = {
    DRAFT: ['Application started', 'Complete and submit your application before the closing date.'],
    SUBMITTED: ['Application submitted', 'The Doctoral Centre has received your application.'],
    UNDER_REVIEW: ['Application under review', 'The Doctoral Centre is reviewing your application.'],
    APPROVED: ['Application approved', 'View the activation instructions in your application.'],
    REJECTED: ['Decision available', 'A decision has been recorded on your application.'],
  }
  return db.applications
    .filter((a) => a.user_id === user.id)
    .flatMap((a) =>
      a.timeline.map((event) => ({
        id: `${a.id}-${event.status}`,
        title: messages[event.status][0],
        body: messages[event.status][1],
        application_id: a.id,
        created_at: event.at,
        is_read: event.status === 'DRAFT',
      })),
    )
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
}
