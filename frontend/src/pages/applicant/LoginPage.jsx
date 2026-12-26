import React from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { login } from '../../api/applicant'
import ApplicantAuthLayout, { AUTH_LINK } from '../../components/applicant/ApplicantAuthLayout'
import { PasswordInput } from '../../components/applicant/PasswordFields'
import { Alert, Button, Input } from '../../components/UI'
import { useForm } from '../../hooks/useForm'
import { emailError } from '../../utils/validation'

export default function LoginPage() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const form = useForm({
    initialValues: { email: state?.email || '', password: '' },
    validate: ({ email, password }) => ({
      email: emailError(email),
      password: password ? '' : 'Enter your password.',
    }),
    onSubmit: async ({ email, password }) => {
      await login({ email: email.trim(), password })
      navigate(state?.from || '/applicant', { replace: true })
    },
  })
  const { formError } = form

  return (
    <ApplicantAuthLayout
      title="Applicant login"
      subtitle="Continue your application or check its status."
      footer={
        <>
          <p>
            New applicant?{' '}
            <Link to="/applicant/register" className={AUTH_LINK}>
              Create account
            </Link>
          </p>
          <p>
            Scholar, guide or staff?{' '}
            <Link to="/sign-in" className={AUTH_LINK}>
              Use the institutional sign-in
            </Link>
          </p>
        </>
      }
    >
      <form {...form.formProps} className="space-y-4">
        {state?.notice && !formError && <Alert tone="success">{state.notice}</Alert>}
        {formError && (
          <Alert>
            {formError.code === 'INVALID_CREDENTIALS'
              ? 'Incorrect email or password.'
              : formError.message}
            {formError.code === 'EMAIL_NOT_VERIFIED' && (
              <>
                {' '}
                <Link
                  to="/applicant/verify-email"
                  state={{ email: form.values.email.trim() }}
                  className="font-bold underline"
                >
                  Verify email
                </Link>
              </>
            )}
          </Alert>
        )}
        <Input
          {...form.field('email')}
          label="Email"
          size="lg"
          type="email"
          autoComplete="email"
          required
        />
        <PasswordInput {...form.field('password')} autoComplete="current-password" required />
        <Link to="/applicant/forgot-password" className={`inline-flex min-h-[44px] items-center text-[12px] sm:min-h-0 ${AUTH_LINK}`}>
          Forgot password
        </Link>
        <Button type="submit" size="lg" className="w-full" disabled={form.submitting}>
          {form.submitting ? 'Logging in…' : 'Login'}
        </Button>
      </form>
    </ApplicantAuthLayout>
  )
}
