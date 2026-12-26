import React from 'react'
import { getWindowStatus } from '../../../utils/applicant'
import { cleanResearch, disciplinesFor } from '../../../utils/applicationForm'
import { Input } from '../../UI'
import SelectField, { bindSection } from './SelectField'

const toOptions = (items) => items.map((item) => ({ value: item.id, label: item.name }))

// `usedBatchIds` are the batches of the applicant's other applications.
export default function ResearchStep({ value, errors, onChange, admissions, usedBatchIds }) {
  const admission = admissions.find((a) => a.id === value.batch_id)
  const change = (next) =>
    onChange(cleanResearch(next, admissions.find((a) => a.id === next.batch_id)))
  const { text, select } = bindSection(value, errors, change)

  const batchOptions = admissions
    .filter((a) => getWindowStatus(a) === 'OPEN')
    .map((a) => {
      const used = usedBatchIds.includes(a.id)
      return {
        value: a.id,
        label: `${a.name}, ${a.academic_year_name}${used ? ' (already applied)' : ''}`,
        disabled: used,
      }
    })

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <SelectField {...select('batch_id')} label="Admission batch" options={batchOptions} required />
      <SelectField
        {...select('study_mode')}
        label="Study mode"
        options={admission?.study_modes || []}
        required
      />
      <SelectField
        {...select('department_id')}
        label="Department"
        options={toOptions(admission?.departments || [])}
        required
      />
      <SelectField
        {...select('discipline_id')}
        label="Research discipline"
        options={toOptions(disciplinesFor(admission, value.department_id))}
        placeholder={value.department_id ? 'Select' : 'Select a department first'}
        disabled={!value.department_id}
        required
      />
      <Input
        {...text('topic')}
        label="Proposed research topic"
        className="sm:col-span-2"
        required
      />
      <Input
        {...text('research_area')}
        as="textarea"
        rows={3}
        label="Research area"
        hint="Briefly describe the field or theme of your research."
        className="sm:col-span-2"
        required
      />
    </div>
  )
}
