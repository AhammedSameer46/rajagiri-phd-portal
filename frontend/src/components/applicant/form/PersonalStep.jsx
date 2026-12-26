import React from 'react'
import { Input } from '../../UI'
import SelectField, { bindSection } from './SelectField'

export default function PersonalStep({ value, errors, onChange, options }) {
  const { text, select } = bindSection(value, errors, onChange)
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Input
        {...text('full_name')}
        label="Full name"
        hint="As it appears on your certificates."
        autoComplete="name"
        className="sm:col-span-2"
        required
      />
      <Input
        {...text('date_of_birth')}
        label="Date of birth"
        type="date"
        autoComplete="bday"
        required
      />
      <SelectField {...select('gender')} label="Gender" options={options.genders} required />
      <SelectField
        {...select('nationality')}
        label="Nationality"
        options={options.nationalities}
        required
      />
    </div>
  )
}
