import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { resendVerification, verifyEmail } from '../../api/applicant'
import ApplicantAuthLayout, { AUTH_LINK } from '../../components/applicant/ApplicantAuthLayout'
import DemoEmailLink from '../../components/applicant/DemoEmailLink'
import { Alert, Button, ButtonLink, Input } from '../../components/UI'
import { useForm } from '../../hooks/useForm'
import { emailError } from '../../utils/validation'

const RESEND_WAIT_SECONDS = 30

const loginFooter = (
  <Link to="/applicant/login" className={AUTH_LINK}>
    Back to applicant login
  </Link>
)

function ResendForm({ email }) {
  const [sentCount, setSentCount] = useState(0)
  const [wait, setWait] = useState(0)

  useEffect(() => {
    if (!wait) return undefined
    const timer = setTimeout(() => setWait(wait - 1), 1000)
    return () => clearTimeout(timer)
  }, [wait])

  const form = useForm({
    initialValues: { email },
    validate: (values) => ({ email: emailError(values.email) }),
    onSubmit: async (values) => {
      await resendVerification(values.email.trim())
      setSentCount((count) => count + 1)
      setWait(RESEND_WAIT_SECONDS)
    },
  })

  let label = 'Resend verification email'
  if (form.submitting) label = 'Sending…'
  else if (wait) label = `Resend again in ${wait}s`

  return (
    <form {...form.formProps} className="space-y-4">
      {form.formError && <Alert>{form.formError.message}</Alert>}
      {sentCount > 0 && !form.formError && (
        <Alert tone="success">
          If this account still needs verification, a new link has been sent.
        </Alert>
      )}
      {!email && (
        <Input {...form.field('email')} label="Email" size="lg" type="email" autoComplete="email" required />
      )}
      <Button
        type="submit"
        variant="secondary"
        size="lg"
        className="w-full"
        disabled={form.submitting || wait > 0}
      >
        {label}
      </Button>
      {(email || sentCount > 0) && (
        <DemoEmailLink kind="verify" email={form.values.email} refreshKey={sentCount} />
      )}
    </form>
  )
}

function VerifyToken({ token }) {
  const [result, setResult] = useState({ status: 'loading' })
  const started = useRef(false)

  const verify = useCallback(async () => {
    setResult({ status: 'loading' })
    try {
      const { email } = await verifyEmail(token)
      setResult({ status: 'success', email })
    } catch (error) {
      setResult({ status: error.code === 'INVALID_TOKEN' ? 'invalid' : 'error', error })
    }
  }, [token])

  // The link works only once, so make sure it is not sent twice.
  useEffect(() => {
    if (started.current) return
    started.current = true
    verify()
  }, [verify])

  if (result.status === 'loading') {
    return (
      <ApplicantAuthLayout title="Verifying your email">
        <p role="status" className="text-[13px] text-ink-muted">
          Please wait…
        </p>
      </ApplicantAuthLayout>
    )
  }
  if (result.status === 'success') {
    return (
      <ApplicantAuthLayout title="Email verified" subtitle="Your applicant account is ready to use.">
        <ButtonLink to="/applicant/login" state={{ email: result.email }} size="lg" className="w-full">
          Continue to login
        </ButtonLink>
      </ApplicantAuthLayout>
    )
  }
  if (result.status === 'invalid') {
    return (
      <ApplicantAuthLayout
        title="Link invalid or expired"
        subtitle="This link has expired or has already been used. If you have verified your email, log in. Otherwise, request a new link."
        footer={loginFooter}
      >
        <ResendForm email="" />
      </ApplicantAuthLayout>
    )
  }
  return (
    <ApplicantAuthLayout title="Email not verified yet" footer={loginFooter}>
      <Alert>{result.error.message}</Alert>
      <Button size="lg" className="mt-4 w-full" onClick={verify}>
        Try again
      </Button>
    </ApplicantAuthLayout>
  )
}

export default function VerifyEmailPage() {
  const [params] = useSearchParams()
  const { state } = useLocation()
  const token = params.get('token')
  const email = state?.email || ''

  if (token) return <VerifyToken key={token} token={token} />

  return (
    <ApplicantAuthLayout
      title="Verify your email"
      subtitle={
        email ? (
          <>
            We sent a verification link to <strong className="break-all">{email}</strong>.
          </>
        ) : (
          'Enter your registered email to get a new verification link.'
        )
      }
      footer={loginFooter}
    >
      <p className="mb-4 text-[13px] text-ink-muted">
        Open the link in the email to finish setting up your account. If you cannot find it, check
        your spam folder.
      </p>
      <ResendForm email={email} />
    </ApplicantAuthLayout>
  )
}
