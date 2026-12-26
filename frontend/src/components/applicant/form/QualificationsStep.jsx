import React, { useEffect, useRef, useState } from 'react'
import { focusFirstError } from '../../../hooks/useForm'
import { optionLabel, qualificationErrors } from '../../../utils/applicationForm'
import Dialog from '../../Dialog'
import { Alert, Button, Input } from '../../UI'
import SelectField, { bindSection } from './SelectField'

const EMPTY_ENTRY = {
  level: '',
  degree: '',
  specialisation: '',
  institution: '',
  university: '',
  year_of_passing: '',
  grading_system: '',
  marks_obtained: '',
  marks_maximum: '',
}

const createId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

function QualificationEditor({ entry, options, onSave, onCancel }) {
  const [values, setValues] = useState(entry)
  const [showErrors, setShowErrors] = useState(false)
  const containerRef = useRef(null)
  const errors = qualificationErrors(values)
  const { text, select } = bindSection(values, showErrors ? errors : {}, setValues)

  useEffect(() => {
    containerRef.current.querySelector('select')?.focus()
  }, [])

  const submit = () => {
    if (Object.keys(errors).length) {
      setShowErrors(true)
      focusFirstError(containerRef.current)
      return
    }
    onSave({
      ...values,
      year_of_passing: Number(values.year_of_passing),
      marks_obtained: Number(values.marks_obtained),
      marks_maximum: Number(values.marks_maximum),
    })
  }

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={entry.id ? 'Edit qualification' : 'Add qualification'}
      className="rounded-xl border border-mint-300 bg-white p-4"
    >
      <h3 className="text-[14px] font-bold text-ink">
        {entry.id ? 'Edit qualification' : 'Add qualification'}
      </h3>
      <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <SelectField
          {...select('level')}
          label="Qualification level"
          options={options.qualification_levels}
          required
        />
        <Input {...text('degree')} label="Degree" required />
        <Input {...text('specialisation')} label="Specialisation" />
        <Input {...text('institution')} label="Institution" required />
        <Input {...text('university')} label="University or board" required />
        <Input {...text('year_of_passing')} label="Year of passing" inputMode="numeric" maxLength={4} required />
        <SelectField
          {...select('grading_system')}
          label="Grading system"
          options={options.grading_systems}
          onChange={(value) => {
            const system = options.grading_systems.find((g) => g.value === value)
            setValues({
              ...values,
              grading_system: value,
              marks_maximum: system?.default_maximum ?? '',
            })
          }}
          required
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input {...text('marks_obtained')} label="Obtained" type="number" min="0" step="any" required />
          <Input {...text('marks_maximum')} label="Maximum" type="number" min="0" step="any" required />
        </div>
      </div>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
        <Button onClick={submit}>{entry.id ? 'Update qualification' : 'Add to list'}</Button>
        <Button variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  )
}

export function QualificationSummary({ entry, options }) {
  return (
    <div className="min-w-0 break-words">
      <div className="text-[13px] font-bold text-ink">
        {entry.degree}
        {entry.specialisation && `, ${entry.specialisation}`}
      </div>
      <p className="mt-0.5 text-[12px] text-ink-muted">
        {optionLabel(options.qualification_levels, entry.level)} · {entry.institution} ·{' '}
        {entry.university}
      </p>
      <p className="text-[12px] text-ink-muted">
        Passed in {entry.year_of_passing} · {optionLabel(options.grading_systems, entry.grading_system)}{' '}
        {entry.marks_obtained} / {entry.marks_maximum}
      </p>
    </div>
  )
}

// `onEditingChange` tells the form that an entry is open and not yet in the list.
export default function QualificationsStep({ value, errors, onChange, options, onEditingChange }) {
  const [editing, setEditing] = useState(null)
  const [removing, setRemoving] = useState(null)

  useEffect(() => {
    onEditingChange(editing !== null)
    return () => onEditingChange(false)
  }, [editing, onEditingChange])

  const saveEntry = (entry) => {
    onChange(
      entry.id
        ? value.map((q) => (q.id === entry.id ? entry : q))
        : [...value, { ...entry, id: createId() }],
    )
    setEditing(null)
  }

  const editor = editing && (
    <QualificationEditor
      key={editing.id || 'new'}
      entry={editing}
      options={options}
      onSave={saveEntry}
      onCancel={() => setEditing(null)}
    />
  )

  return (
    <div className="space-y-3">
      {errors.list && <Alert>{errors.list}</Alert>}
      {value.length === 0 && !editing && (
        <p className="rounded-xl border border-dashed border-[#b6d1ca] bg-[#F4FAF8] px-4 py-6 text-center text-[12.5px] text-ink-muted">
          No qualifications added yet.
        </p>
      )}
      {value.map((entry) =>
        editing?.id === entry.id ? (
          <React.Fragment key={entry.id}>{editor}</React.Fragment>
        ) : (
          <div
            key={entry.id}
            className="flex flex-col gap-3 rounded-xl border border-[#dfece8] bg-[#F7FBFA] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <QualificationSummary entry={entry} options={options} />
            <div className="flex shrink-0 gap-2">
              <Button
                variant="secondary"
                className="flex-1 sm:flex-none"
                disabled={editing !== null}
                aria-label={`Edit ${entry.degree}`}
                onClick={() => setEditing(entry)}
              >
                Edit
              </Button>
              <Button
                variant="secondary"
                className="flex-1 sm:flex-none"
                disabled={editing !== null}
                aria-label={`Remove ${entry.degree}`}
                onClick={() => setRemoving(entry)}
              >
                Remove
              </Button>
            </div>
          </div>
        ),
      )}
      {editing && !editing.id && editor}
      {!editing && (
        <Button
          variant="secondary"
          className="w-full sm:w-auto"
          onClick={() => setEditing(EMPTY_ENTRY)}
        >
          + Add Qualification
        </Button>
      )}
      {removing && (
        <Dialog
          title="Remove qualification?"
          onClose={() => setRemoving(null)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setRemoving(null)}>
                Keep
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  onChange(value.filter((q) => q.id !== removing.id))
                  setRemoving(null)
                }}
              >
                Remove
              </Button>
            </>
          }
        >
          {removing.degree} from {removing.institution} will be removed from your application.
        </Dialog>
      )}
    </div>
  )
}
