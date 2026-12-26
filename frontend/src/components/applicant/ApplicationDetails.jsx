import React from 'react'
import { formatDate } from '../../utils/applicant'
import { Alert, SurfaceCard } from '../UI'
import ApplicationSummary from './ApplicationSummary'
import { ApplicationHeading, ApplicationTimeline, DownloadPdfButton } from './ApplicationStatus'
import DemoEmailLink from './DemoEmailLink'

const CARD_TITLE = 'text-[17px] font-bold text-ink'

function Decision({ decision }) {
  if (!decision) return null
  return (
    <SurfaceCard>
      <h2 className={CARD_TITLE}>Decision</h2>
      <p className="mt-1 text-[12px] text-ink-muted">{formatDate(decision.decided_at)}</p>
      <p className="mt-2 text-[13px] text-ink">{decision.remarks}</p>
    </SurfaceCard>
  )
}

function Activation({ activation, email }) {
  if (!activation) return null
  return (
    <SurfaceCard>
      <h2 className={CARD_TITLE}>Activate your scholar account</h2>
      <ol className="mb-4 mt-3 list-decimal space-y-1.5 pl-5 text-[13px] text-ink">
        {activation.instructions.map((instruction) => (
          <li key={instruction}>{instruction}</li>
        ))}
      </ol>
      <DemoEmailLink kind="activate" email={email} />
    </SurfaceCard>
  )
}

// Read-only page for an application that can no longer be edited.
export default function ApplicationDetails({
  application,
  admissions,
  options,
  profile,
  requirements,
}) {
  return (
    <>
      <SurfaceCard>
        <ApplicationHeading application={application} />
        {application.status === 'DRAFT' ? (
          <Alert tone="warning" className="mt-4">
            This admission window is not open, so this draft cannot be edited or submitted.
          </Alert>
        ) : (
          <div className="mt-4 flex flex-col gap-3 sm:items-start">
            <DownloadPdfButton application={application} />
          </div>
        )}
      </SurfaceCard>
      <Decision decision={application.decision} />
      <Activation activation={application.activation} email={profile.email} />
      <SurfaceCard>
        <h2 className={`${CARD_TITLE} mb-4`}>Status</h2>
        <ApplicationTimeline application={application} />
      </SurfaceCard>
      <SurfaceCard>
        <h2 className={`${CARD_TITLE} mb-4`}>Your application</h2>
        <ApplicationSummary
          applicationId={application.id}
          data={application}
          documents={application.documents}
          requirements={requirements}
          admissions={admissions}
          options={options}
          email={profile.email}
        />
      </SurfaceCard>
    </>
  )
}
