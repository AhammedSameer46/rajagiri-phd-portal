import React from 'react'
import { getApplications } from '../../api/applicant'
import { useAsync } from '../../hooks/useAsync'
import { ButtonLink, HeroBanner, SurfaceCard } from '../UI'
import ApplicantShell from './ApplicantShell'
import { ApplicationActions, ApplicationHeading, ApplicationTimeline } from './ApplicationStatus'

// Shared by My Applications and Application History.
export default function ApplicationListPage({ title, subtitle, showTimeline = false }) {
  const request = useAsync(getApplications)
  return (
    <ApplicantShell breadcrumb={title} request={request}>
      {(applications) => (
        <>
          <HeroBanner eyebrow="PHD ADMISSIONS" title={title} subtitle={subtitle} />
          {applications.length === 0 && (
            <SurfaceCard>
              <div className="py-6 text-center">
                <p className="mb-4 text-[13px] text-ink-muted">You have no applications yet.</p>
                <ButtonLink to="/applicant/admissions" className="w-full sm:w-auto">View open admissions</ButtonLink>
              </div>
            </SurfaceCard>
          )}
          {applications.map((application) => (
            <SurfaceCard key={application.id}>
              <ApplicationHeading application={application} />
              {showTimeline && (
                <div className="mt-4">
                  <ApplicationTimeline application={application} />
                </div>
              )}
              <div className="mt-4 border-t border-[#dbeae6] pt-4">
                <ApplicationActions application={application} />
              </div>
            </SurfaceCard>
          ))}
        </>
      )}
    </ApplicantShell>
  )
}
