import React, { useEffect, useRef } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { formatDate } from '../../../utils/applicant'
import { ButtonLink, FieldBox, SurfaceCard } from '../../UI'
import { DownloadPdfButton } from '../ApplicationStatus'

export default function SubmissionSuccess({ application }) {
  const headingRef = useRef(null)
  useEffect(() => {
    headingRef.current.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [])

  return (
    <SurfaceCard>
      <div className="mx-auto max-w-lg py-4 text-center">
        <CheckCircle2 aria-hidden="true" className="mx-auto h-12 w-12 text-[#226434]" />
        <h1
          ref={headingRef}
          tabIndex={-1}
          className="mt-3 text-[24px] font-bold text-ink focus:outline-none"
        >
          Application submitted
        </h1>
        <p className="mt-1 text-[13px] text-ink-muted">
          Keep your application number for future communication.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
          <FieldBox
            label="Application number"
            value={<strong className="text-[16px] text-teal-850">{application.application_number}</strong>}
          />
          <FieldBox label="Submission date" value={formatDate(application.submitted_at)} />
        </div>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <DownloadPdfButton application={application} variant="primary" />
          <ButtonLink to="/applicant" variant="secondary">
            Back to dashboard
          </ButtonLink>
        </div>
      </div>
    </SurfaceCard>
  )
}
