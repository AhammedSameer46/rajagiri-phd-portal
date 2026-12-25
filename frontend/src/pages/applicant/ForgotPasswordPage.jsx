import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { forgotPassword } from '../../api/applicant'
import ApplicantAuthLayout, { AUTH_LINK } from '../../components/applicant/ApplicantAuthLayout'
import DemoEmailLink from '../../components/applicant/DemoEmailLink'
import { Alert, Button, Input } from '../../components/UI'
import { useForm } from '../../hooks/useForm'
import { emailError } from '../../utils/validation'

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState('')
  const form = useForm({
    initialValues: { email: '' },
    validate: (values) => ({ email: emailError(values.email) }),
    onSubmit: async ({ email }) => {
      await forgotPassword(email.trim())
      setSentTo(email.trim())
    },
  })

  return (
    <ApplicantAuthLayout
      title="Forgot password"
      subtitle="Enter your registered email and we will send you a link to reset your password."
      footer={
        <Link to="/applicant/login" className={AUTH_LINK}>
          Back to applicant login
        </Link>
      }
    >
      {sentTo ? (
        <div className="space-y-4">
          <Alert tone="success">
            If an applicant account exists for <span className="break-all">{sentTo}</span>, a reset
            link has been sent. Check your spam folder too.
          </Alert>
          <DemoEmailLink kind="reset" email={sentTo} />
          <Button variant="secondary" size="lg" className="w-full" onClick={() => setSentTo('')}>
            Use a different email
          </Button>
        </div>
      ) : (
        <form {...form.formProps} className="space-y-4">
          {form.formError && <Alert>{form.formError.message}</Alert>}
          <Input {...form.field('email')} label="Email" size="lg" type="email" autoComplete="email" required />
          <Button type="submit" size="lg" className="w-full" disabled={form.submitting}>
            {form.submitting ? 'Sending…' : 'Send reset link'}
          </Button>
        </form>
      )}
    </ApplicantAuthLayout>
  )
}
