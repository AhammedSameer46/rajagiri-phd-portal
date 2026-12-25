import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '../../api/applicant'
import ApplicantAuthLayout, { AUTH_LINK } from '../../components/applicant/ApplicantAuthLayout'
import { NewPasswordFields } from '../../components/applicant/PasswordFields'
import { Alert, Button, Input } from '../../components/UI'
import { useForm } from '../../hooks/useForm'
import { emailError, newPasswordErrors } from '../../utils/validation'

export default function RegisterPage() {
  const navigate = useNavigate()
  const form = useForm({
    initialValues: { email: '', password: '', confirmPassword: '' },
    validate: (values) => ({ email: emailError(values.email), ...newPasswordErrors(values) }),
    onSubmit: async ({ email, password }) => {
      const account = await register({ email: email.trim(), password })
      navigate('/applicant/verify-email', { state: { email: account.email } })
    },
  })

  return (
    <ApplicantAuthLayout
      title="Create your account"
      subtitle="Register to apply for doctoral admission. We will send a link to verify your email."
      footer={
        <p>
          Already registered?{' '}
          <Link to="/applicant/login" className={AUTH_LINK}>
            Login
          </Link>
        </p>
      }
    >
      <form {...form.formProps} className="space-y-4">
        {form.formError && <Alert>{form.formError.message}</Alert>}
        <Input
          {...form.field('email')}
          label="Email"
          size="lg"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          required
        />
        <NewPasswordFields form={form} />
        <Button type="submit" size="lg" className="w-full" disabled={form.submitting}>
          {form.submitting ? 'Creating account…' : 'Create account'}
        </Button>
      </form>
    </ApplicantAuthLayout>
  )
}
