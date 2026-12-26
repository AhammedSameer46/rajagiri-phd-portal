import React, { useState } from 'react'
import { formatDate, formatFileSize } from '../../utils/applicant'
import {
  communicationAddress,
  nameById,
  optionLabel,
  requirementsFor,
} from '../../utils/applicationForm'
import { Button, FieldBox } from '../UI'
import DocumentPreview from './DocumentPreview'
import { QualificationSummary } from './form/QualificationsStep'

function Section({ title, step, onEdit, children }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h3 className="min-w-0 text-[14px] font-bold text-ink">{title}</h3>
        {onEdit && (
          <Button
            variant="secondary"
            className="shrink-0"
            aria-label={`Edit ${title.toLowerCase()}`}
            onClick={() => onEdit(step)}
          >
            Edit
          </Button>
        )}
      </div>
      <div className="mt-2.5">{children}</div>
    </section>
  )
}

function Fields({ items }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {items.map(([label, value]) => (
        <FieldBox
          key={label}
          label={label}
          value={<span className="whitespace-pre-line break-words">{value || '—'}</span>}
        />
      ))}
    </div>
  )
}

// Read-only view of everything in an application. With `onEdit(step)`, each section has an
// Edit button.
export default function ApplicationSummary({
  applicationId,
  data,
  documents,
  requirements,
  admissions,
  options,
  email,
  onEdit,
}) {
  const [previewing, setPreviewing] = useState(null)
  const { personal, contact, qualifications, research } = data
  const admission = admissions.find((a) => a.id === research.batch_id)
  const applicable = requirementsFor(requirements, research.study_mode)

  return (
    <div className="space-y-6">
      <Section title="Personal information" step={1} onEdit={onEdit}>
        <Fields
          items={[
            ['Full name', personal.full_name],
            ['Date of birth', formatDate(personal.date_of_birth)],
            ['Gender', optionLabel(options.genders, personal.gender)],
            ['Nationality', optionLabel(options.nationalities, personal.nationality)],
          ]}
        />
      </Section>

      <Section title="Contact and address" step={2} onEdit={onEdit}>
        <Fields
          items={[
            ['Registered email', email],
            ['Mobile number', contact.mobile],
            ['Permanent address', contact.permanent_address],
            ['Communication address', communicationAddress(contact)],
            ['State', optionLabel(options.states, contact.state)],
            ['District', contact.district],
            ['PIN code', contact.pin_code],
          ]}
        />
      </Section>

      <Section title="Academic qualifications" step={3} onEdit={onEdit}>
        {qualifications.length === 0 ? (
          <p className="text-[12.5px] text-ink-muted">None added.</p>
        ) : (
          <div className="space-y-3">
            {qualifications.map((entry) => (
              <div key={entry.id} className="rounded-xl border border-[#dfece8] bg-[#F7FBFA] px-4 py-3">
                <QualificationSummary entry={entry} options={options} />
              </div>
            ))}
          </div>
        )}
      </Section>

      <Section title="Research preferences" step={4} onEdit={onEdit}>
        <Fields
          items={[
            ['Admission batch', admission && `${admission.name}, ${admission.academic_year_name}`],
            ['Study mode', optionLabel(admission?.study_modes || [], research.study_mode)],
            ['Department', nameById(admission?.departments || [], research.department_id)],
            ['Research discipline', nameById(admission?.disciplines || [], research.discipline_id)],
            ['Proposed research topic', research.topic],
            ['Research area', research.research_area],
          ]}
        />
      </Section>

      <Section title="Documents" step={5} onEdit={onEdit}>
        <ul className="divide-y divide-[#dbeae6] rounded-xl border border-[#dfece8] bg-[#F7FBFA] px-4">
          {applicable.map((requirement) => {
            const document = documents.find((d) => d.requirement_id === requirement.id)
            return (
              <li key={requirement.id} className="flex items-center justify-between gap-4 py-3">
                <div className="min-w-0">
                  <div className="text-[12.5px] font-semibold text-ink">{requirement.name}</div>
                  <p className="break-all text-[12px] text-ink-muted">
                    {document
                      ? `${document.file_name} (${formatFileSize(document.size)})`
                      : 'Not uploaded'}
                  </p>
                </div>
                {document && (
                  <Button
                    variant="secondary"
                    className="shrink-0"
                    aria-label={`Preview ${requirement.name}`}
                    onClick={() => setPreviewing(document)}
                  >
                    Preview
                  </Button>
                )}
              </li>
            )
          })}
        </ul>
      </Section>

      {previewing && (
        <DocumentPreview
          applicationId={applicationId}
          document={previewing}
          onClose={() => setPreviewing(null)}
        />
      )}
    </div>
  )
}
