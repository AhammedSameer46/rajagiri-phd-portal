import React from 'react'
import { communicationAddress } from '../../../utils/applicationForm'
import { Input } from '../../UI'
import SelectField, { bindSection } from './SelectField'

export default function ContactStep({ value, errors, onChange, options, email }) {
  const { text, select } = bindSection(value, errors, onChange)
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Input label="Registered email" type="email" value={email} readOnly />
      <Input
        {...text('mobile')}
        label="Mobile number"
        type="tel"
        autoComplete="tel"
        required
      />
      <Input
        {...text('permanent_address')}
        as="textarea"
        rows={3}
        label="Permanent address"
        className="sm:col-span-2"
        required
      />
      <SelectField {...select('state')} label="State" options={options.states} required />
      <Input {...text('district')} label="District" required />
      <Input
        {...text('pin_code')}
        label="PIN code"
        inputMode="numeric"
        maxLength={6}
        autoComplete="postal-code"
        required
      />
      <label className="flex min-h-[44px] items-center gap-2.5 text-[12.5px] font-semibold text-ink sm:col-span-2 sm:min-h-0">
        <input
          type="checkbox"
          checked={value.same_as_permanent}
          onChange={(e) => onChange({ ...value, same_as_permanent: e.target.checked })}
          className="h-5 w-5 shrink-0 accent-teal-800 sm:h-4 sm:w-4"
        />
        Same as permanent address
      </label>
      <Input
        {...text('communication_address')}
        value={communicationAddress(value)}
        as="textarea"
        rows={3}
        label="Communication address"
        readOnly={value.same_as_permanent}
        className="sm:col-span-2"
        required
      />
    </div>
  )
}
