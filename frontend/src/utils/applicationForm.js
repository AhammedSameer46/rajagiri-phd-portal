// Rules for the application form. Step numbers match STEPS below.
import { daysUntil, formatFileSize } from './applicant'

export const STEPS = [
  { number: 1, label: 'Personal information' },
  { number: 2, label: 'Contact and address' },
  { number: 3, label: 'Academic qualifications' },
  { number: 4, label: 'Research preferences' },
  { number: 5, label: 'Document uploads' },
  { number: 6, label: 'Preview and declaration' },
  { number: 7, label: 'Submission' },
]

export const optionLabel = (options, value) =>
  options.find((option) => option.value === value)?.label || value || '—'

export const nameById = (items, id) => items.find((item) => item.id === id)?.name || '—'

export const communicationAddress = (contact) =>
  contact.same_as_permanent ? contact.permanent_address : contact.communication_address

const blank = (value) => value === null || value === undefined || String(value).trim() === ''

// `required` is a list of [field, message].
function requiredErrors(values, required) {
  const errors = {}
  required.forEach(([field, message]) => {
    if (blank(values[field])) errors[field] = message
  })
  return errors
}

export function personalErrors(personal) {
  const errors = requiredErrors(personal, [
    ['full_name', 'Enter your full name.'],
    ['date_of_birth', 'Enter your date of birth.'],
    ['gender', 'Select an option.'],
    ['nationality', 'Select your nationality.'],
  ])
  if (!errors.date_of_birth) {
    if (daysUntil(personal.date_of_birth) >= 0 || personal.date_of_birth < '1900-01-01') {
      errors.date_of_birth = 'Enter a valid date of birth.'
    }
  }
  return errors
}

export function contactErrors(contact) {
  const errors = requiredErrors(contact, [
    ['mobile', 'Enter your mobile number.'],
    ['permanent_address', 'Enter your permanent address.'],
    ['state', 'Select your state.'],
    ['district', 'Enter your district.'],
    ['pin_code', 'Enter your PIN code.'],
  ])
  if (!errors.mobile && !/^\+?\d{10,15}$/.test(contact.mobile.replace(/[\s-]/g, ''))) {
    errors.mobile = 'Enter a valid mobile number with at least 10 digits.'
  }
  if (!errors.pin_code && !/^[1-9]\d{5}$/.test(contact.pin_code.trim())) {
    errors.pin_code = 'Enter a valid 6-digit PIN code.'
  }
  if (!contact.same_as_permanent && blank(contact.communication_address)) {
    errors.communication_address = 'Enter your communication address.'
  }
  return errors
}

export function qualificationErrors(entry) {
  const errors = requiredErrors(entry, [
    ['level', 'Select a qualification level.'],
    ['degree', 'Enter the degree.'],
    ['institution', 'Enter the institution.'],
    ['university', 'Enter the university or board.'],
    ['year_of_passing', 'Enter the year of passing.'],
    ['grading_system', 'Select a grading system.'],
    ['marks_obtained', 'Enter the marks or CGPA obtained.'],
    ['marks_maximum', 'Enter the maximum marks or CGPA.'],
  ])
  const year = Number(entry.year_of_passing)
  const thisYear = new Date().getFullYear()
  if (!errors.year_of_passing && !(Number.isInteger(year) && year >= 1950 && year <= thisYear)) {
    errors.year_of_passing = `Enter a year between 1950 and ${thisYear}.`
  }
  const obtained = Number(entry.marks_obtained)
  const maximum = Number(entry.marks_maximum)
  if (!errors.marks_maximum && !(maximum > 0)) errors.marks_maximum = 'Enter a number above 0.'
  if (!errors.marks_obtained) {
    if (!(obtained >= 0)) errors.marks_obtained = 'Enter a valid number.'
    else if (!errors.marks_maximum && obtained > maximum) {
      errors.marks_obtained = 'This cannot be more than the maximum.'
    }
  }
  return errors
}

// The disciplines offered by an admission window for one department.
export const disciplinesFor = (admission, departmentId) =>
  admission ? admission.disciplines.filter((d) => d.departments.includes(departmentId)) : []

// Clears any choice that the selected batch or department does not offer.
export function cleanResearch(research, admission) {
  const hasDepartment = admission?.departments.some((d) => d.id === research.department_id)
  const departmentId = hasDepartment ? research.department_id : null
  const hasDiscipline = disciplinesFor(admission, departmentId).some(
    (d) => d.id === research.discipline_id,
  )
  const hasMode = admission?.study_modes.some((m) => m.value === research.study_mode)
  return {
    ...research,
    department_id: departmentId,
    discipline_id: hasDiscipline ? research.discipline_id : null,
    study_mode: hasMode ? research.study_mode : '',
  }
}

export function researchErrors(research, admission) {
  return requiredErrors(cleanResearch(research, admission), [
    ['batch_id', 'Select an admission batch.'],
    ['department_id', 'Select a department.'],
    ['discipline_id', 'Select a research discipline.'],
    ['study_mode', 'Select a study mode.'],
    ['topic', 'Enter your proposed research topic.'],
    ['research_area', 'Enter your research area.'],
  ])
}

// The documents that apply to the chosen study mode.
export const requirementsFor = (requirements, studyMode) =>
  requirements.filter((r) => !r.study_modes || r.study_modes.includes(studyMode))

export function fileError(file, requirement) {
  const extensions = requirement.accepted_extensions
  const name = file.name.toLowerCase()
  const typeAllowed = !file.type || requirement.accepted_types.includes(file.type)
  if (!extensions.some((extension) => name.endsWith(extension)) || !typeAllowed) {
    return `Choose a file of this type: ${extensions.join(', ')}.`
  }
  if (file.size === 0) return 'This file is empty.'
  if (file.size > requirement.max_size_mb * 1024 * 1024) {
    return `This file is ${formatFileSize(file.size)}. The limit is ${requirement.max_size_mb} MB.`
  }
  return ''
}

// `requirements` is null until it has loaded.
function documentErrors(documents, requirements, studyMode) {
  if (!requirements) return { documents: 'The document list has not loaded yet.' }
  const missing = requirementsFor(requirements, studyMode).filter(
    (r) => r.mandatory && !documents.some((d) => d.requirement_id === r.id),
  )
  return missing.length
    ? { documents: `Upload the mandatory documents: ${missing.map((r) => r.name).join(', ')}.` }
    : {}
}

// Errors for every data-entry step: { 1: {...}, 2: {...}, ... }.
export function getStepErrors(data, admission, documents, requirements) {
  return {
    1: personalErrors(data.personal),
    2: contactErrors(data.contact),
    3: data.qualifications.length ? {} : { list: 'Add at least one qualification.' },
    4: researchErrors(data.research, admission),
    5: documentErrors(documents, requirements, data.research.study_mode),
  }
}

// The first step that still has errors. When there are none, this is the step after the last one.
export function firstIncompleteStep(stepErrors) {
  const numbers = Object.keys(stepErrors).map(Number)
  return numbers.find((n) => Object.keys(stepErrors[n]).length > 0) ?? Math.max(...numbers) + 1
}
