import React, { useState } from 'react'
import { FileText } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { createApplication, getApplications, getOpenAdmissions } from '../../api/applicant'
import ApplicantShell from '../../components/applicant/ApplicantShell'
import { ApplicationStatusBadge } from '../../components/applicant/ApplicationStatus'
import {
  Alert,
  Button,
  ButtonLink,
  HeroBanner,
  StatusBadge,
  SurfaceCard,
} from '../../components/UI'
import { useAsync } from '../../hooks/useAsync'
import { formatDate, getWindowStatus } from '../../utils/applicant'

const WINDOW_BADGES = {
  OPEN: { label: 'Open', tone: 'green' },
  UPCOMING: { label: 'Upcoming', tone: 'amber' },
  CLOSED: { label: 'Closed', tone: 'red' },
}

async function loadAdmissions() {
  const [admissions, applications] = await Promise.all([getOpenAdmissions(), getApplications()])
  return { admissions, applications }
}

function Detail({ label, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-[12px] font-semibold text-ink">{label}</dt>
      <dd className="mt-0.5 text-[12.5px] text-ink-muted">{children}</dd>
    </div>
  )
}

// One application per batch: an existing application always replaces the Apply button.
function AdmissionAction({ status, application, busy, disabled, onApply }) {
  if (application) {
    const canContinue = application.status === 'DRAFT' && status === 'OPEN'
    return (
      <ButtonLink
        to={`/applicant/applications/${application.id}`}
        variant={canContinue ? 'primary' : 'secondary'}
        className="w-full sm:w-auto"
      >
        {canContinue ? 'Continue application' : 'View application'}
      </ButtonLink>
    )
  }
  if (status !== 'OPEN') {
    return (
      <Button variant="secondary" disabled className="w-full sm:w-auto">
        {status === 'UPCOMING' ? 'Not open yet' : 'Admission closed'}
      </Button>
    )
  }
  return (
    <Button onClick={onApply} disabled={disabled} className="w-full sm:w-auto">
      {busy ? 'Starting…' : 'Apply Now'}
    </Button>
  )
}

function AdmissionCard({ admission, application, applying, error, onApply }) {
  const status = getWindowStatus(admission)
  const badge = WINDOW_BADGES[status]
  return (
    <SurfaceCard>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-[18px] font-bold text-ink">{admission.name}</h2>
          <p className="mt-0.5 text-[12.5px] text-ink-muted">
            Academic year {admission.academic_year_name}
          </p>
        </div>
        <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
      </div>

      <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Detail label="Opening date">{formatDate(admission.opens_on)}</Detail>
        <Detail label="Closing date">{formatDate(admission.closes_on)}</Detail>
        <Detail label="Departments">{admission.departments.map((d) => d.name).join(', ')}</Detail>
        <Detail label="Research disciplines">
          {admission.disciplines.map((d) => d.name).join(', ')}
        </Detail>
        <Detail label="Study modes">{admission.study_modes.map((m) => m.label).join(', ')}</Detail>
        {admission.instructions && <Detail label="Instructions">{admission.instructions}</Detail>}
      </dl>

      {error && <Alert className="mt-4">{error}</Alert>}

      <div className="mt-5 flex flex-col gap-3 border-t border-[#dbeae6] pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {admission.notice_url && (
            <a
              href={admission.notice_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 text-[12.5px] font-semibold text-[#135455] hover:underline sm:min-h-0"
            >
              <FileText aria-hidden="true" className="h-4 w-4" />
              Admission notice (PDF)
            </a>
          )}
          {application && (
            <span className="flex flex-wrap items-center gap-2 text-[12px] text-ink-muted">
              Your application: <ApplicationStatusBadge status={application.status} />
            </span>
          )}
        </div>
        <AdmissionAction
          status={status}
          application={application}
          busy={applying === admission.id}
          disabled={applying !== null}
          onApply={onApply}
        />
      </div>
    </SurfaceCard>
  )
}

export default function OpenAdmissionsPage() {
  const request = useAsync(loadAdmissions)
  const navigate = useNavigate()
  const [applying, setApplying] = useState(null)
  const [applyError, setApplyError] = useState(null)

  const apply = async (batchId) => {
    setApplying(batchId)
    setApplyError(null)
    try {
      const application = await createApplication(batchId)
      navigate(`/applicant/applications/${application.id}`)
    } catch (error) {
      setApplyError({ batchId, message: error.message })
      setApplying(null)
    }
  }

  return (
    <ApplicantShell breadcrumb="Open Admissions" request={request}>
      {({ admissions, applications }) => (
        <>
          <HeroBanner
            eyebrow="PHD ADMISSIONS"
            title="Open Admissions"
            subtitle="You can submit one application for each admission batch."
          />
          {admissions.length === 0 && (
            <SurfaceCard>
              <p className="py-6 text-center text-[13px] text-ink-muted">
                No admission windows have been announced.
              </p>
            </SurfaceCard>
          )}
          {admissions.map((admission) => (
            <AdmissionCard
              key={admission.id}
              admission={admission}
              application={applications.find((a) => a.batch.id === admission.id)}
              applying={applying}
              error={applyError?.batchId === admission.id ? applyError.message : null}
              onApply={() => apply(admission.id)}
            />
          ))}
        </>
      )}
    </ApplicantShell>
  )
}
