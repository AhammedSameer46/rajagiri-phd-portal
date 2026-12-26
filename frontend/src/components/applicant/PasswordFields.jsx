import React, { useState } from 'react'
import { Check, Circle } from 'lucide-react'
import { Input } from '../UI'
import { PASSWORD_RULES } from '../../utils/validation'

export function PasswordInput({ label = 'Password', ...props }) {
  const [visible, setVisible] = useState(false)
  return (
    <Input
      {...props}
      label={label}
      size="lg"
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          className="min-h-[44px] min-w-[44px] rounded-md px-2 py-1 text-[12px] font-semibold text-teal-800 hover:bg-mint-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 sm:min-h-0"
        >
          {visible ? 'Hide' : 'Show'}
        </button>
      }
    />
  )
}

// New password, its rules, and the confirmation field. `form` comes from useForm.
export function NewPasswordFields({ form }) {
  const { password } = form.values
  return (
    <>
      <div>
        <PasswordInput
          {...form.field('password')}
          autoComplete="new-password"
          aria-describedby="password-rules"
          required
        />
        <ul id="password-rules" className="mt-2 grid grid-cols-1 gap-1 text-[12px] sm:grid-cols-2">
          {PASSWORD_RULES.map((rule) => {
            const met = rule.test(password)
            const Icon = met ? Check : Circle
            return (
              <li
                key={rule.label}
                className={`flex items-center gap-1.5 ${met ? 'font-semibold text-[#226434]' : 'text-ink-muted'}`}
              >
                <Icon aria-hidden="true" className="h-3 w-3 shrink-0" />
                {rule.label}
                {met && <span className="sr-only"> (met)</span>}
              </li>
            )
          })}
        </ul>
      </div>
      <PasswordInput
        {...form.field('confirmPassword')}
        label="Confirm password"
        autoComplete="new-password"
        required
      />
    </>
  )
}
