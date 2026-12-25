import React from 'react'
import { Input } from '../../UI'

// Dropdown for [{ value, label, disabled? }]. onChange receives the option's own value,
// so numeric IDs stay numbers.
export default function SelectField({ options, value, onChange, placeholder = 'Select', ...props }) {
  return (
    <Input
      {...props}
      as="select"
      value={value ?? ''}
      onChange={(e) => {
        const option = options.find((o) => String(o.value) === e.target.value)
        onChange(option ? option.value : '')
      }}
    >
      <option value="">{placeholder}</option>
      {options.map((o) => (
        <option key={o.value} value={o.value} disabled={o.disabled}>
          {o.label}
        </option>
      ))}
    </Input>
  )
}

// Props for one text field and one select field of a section object.
export function bindSection(values, errors, onChange) {
  return {
    text: (name) => ({
      name,
      value: values[name] ?? '',
      error: errors[name],
      onChange: (e) => onChange({ ...values, [name]: e.target.value }),
    }),
    select: (name) => ({
      name,
      value: values[name],
      error: errors[name],
      onChange: (value) => onChange({ ...values, [name]: value }),
    }),
  }
}
