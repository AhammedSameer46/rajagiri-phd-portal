import React, { useState } from 'react'
import { activateAccount } from '../../api/applicant'
import ApplicantAuthLayout from '../../components/applicant/ApplicantAuthLayout'
import SetPasswordForm from '../../components/applicant/SetPasswordForm'
import { ButtonLink } from '../../components/UI'

// For approved applicants: sets the password for their new scholar account.
export default function ActivateAccountPage() {
  const [activated, setActivated] = useState(false)

  if (activated) {
    return (
      <ApplicantAuthLayout
        title="Account activated"
        subtitle="Your scholar account is ready. From now on, use the institutional sign-in."
      >
        <ButtonLink to="/sign-in" size="lg" className="w-full">
          Go to institutional sign-in
        </ButtonLink>
      </ApplicantAuthLayout>
    )
  }

  return (
    <SetPasswordForm
      title="Activate your scholar account"
      subtitle="Your application was approved. Create a password for your scholar account."
      submitLabel="Activate account"
      onSubmit={async (values) => {
        await activateAccount(values)
        setActivated(true)
      }}
      invalidContent={
        <p className="text-[13px] text-ink-muted">
          Contact the Doctoral Centre at{' '}
          <a href="mailto:rcssadmission@rajagiri.edu" className="font-semibold text-teal-800 underline">
            rcssadmission@rajagiri.edu
          </a>{' '}
          for a new activation link.
        </p>
      }
    />
  )
}
