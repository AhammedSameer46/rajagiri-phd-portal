import React from 'react'
import { useNavigate } from 'react-router-dom'
import { resetPassword } from '../../api/applicant'
import SetPasswordForm from '../../components/applicant/SetPasswordForm'
import { ButtonLink } from '../../components/UI'

export default function ResetPasswordPage() {
  const navigate = useNavigate()
  return (
    <SetPasswordForm
      title="Reset password"
      subtitle="Choose a new password for your applicant account."
      submitLabel="Change password"
      onSubmit={async (values) => {
        await resetPassword(values)
        navigate('/applicant/login', {
          replace: true,
          state: { notice: 'Your password has been changed. Log in with the new password.' },
        })
      }}
      invalidContent={
        <ButtonLink to="/applicant/forgot-password" size="lg" className="w-full">
          Request a new link
        </ButtonLink>
      }
    />
  )
}
