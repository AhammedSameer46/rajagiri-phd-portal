import React from 'react'
import { useSearchParams } from 'react-router-dom'
import { useForm } from '../../hooks/useForm'
import { newPasswordErrors } from '../../utils/validation'
import { Alert, Button } from '../UI'
import ApplicantAuthLayout from './ApplicantAuthLayout'
import { NewPasswordFields } from './PasswordFields'

// Sets a password using the token from an emailed link.
// Shared by the reset-password and activate-account pages.
export default function SetPasswordForm({ title, subtitle, submitLabel, onSubmit, invalidContent }) {
  const [params] = useSearchParams()
  const token = params.get('token')
  const form = useForm({
    initialValues: { password: '', confirmPassword: '' },
    validate: newPasswordErrors,
    onSubmit: ({ password }) => onSubmit({ token, password }),
  })

  if (!token || form.formError?.code === 'INVALID_TOKEN') {
    return (
      <ApplicantAuthLayout
        title="Link invalid or expired"
        subtitle="This link is incomplete, has expired or has already been used."
      >
        {invalidContent}
      </ApplicantAuthLayout>
    )
  }

  return (
    <ApplicantAuthLayout title={title} subtitle={subtitle}>
      <form {...form.formProps} className="space-y-4">
        {form.formError && <Alert>{form.formError.message}</Alert>}
        <NewPasswordFields form={form} />
        <Button type="submit" size="lg" className="w-full" disabled={form.submitting}>
          {form.submitting ? 'Saving…' : submitLabel}
        </Button>
      </form>
    </ApplicantAuthLayout>
  )
}
