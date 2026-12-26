import React, { useState } from 'react'
import { Check, X } from 'lucide-react'
import { downloadApplicationPdf } from '../../api/applicant'
import { formatDate, getWindowStatus, saveBlob } from '../../utils/applicant'
import { Alert, Button, ButtonLink, StatusBadge } from '../UI'

const STATUSES = {
  DRAFT: { label: 'Draft', tone: 'grey' },
  SUBMITTED: { label: 'Submitted', tone: 'blue' },
  UNDER_REVIEW: { label: 'Under review', tone: 'orange' },
  APPROVED: { label: 'Approved', tone: 'green' },
  REJECTED: { label: 'Rejected', tone: 'red' },
}

export const statusLabel = (status) => STATUSES[status]?.label || status

export function ApplicationStatusBadge({ status }) {
  return <StatusBadge tone={STATUSES[status]?.tone}>{statusLabel(status)}</StatusBadge>
}

export function DownloadPdfButton({ application, variant = 'secondary' }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const download = async () => {
    setBusy(true)
    setError('')
    try {
      const blob = await downloadApplicationPdf(application.id)
      saveBlob(blob, `${application.application_number || 'application'}.pdf`)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Button variant={variant} onClick={download} disabled={busy}>
        {busy ? 'Preparing PDF…' : 'Download application PDF'}
      </Button>
      {error && <Alert>{error}</Alert>}
    </>
  )
}

const VIEW_LABELS = {
  DRAFT: 'View draft',
  SUBMITTED: 'View application',
  UNDER_REVIEW: 'Track status',
  APPROVED: 'View activation instructions',
  REJECTED: 'View decision',
}

// What the applicant can do next, based on the application's status.
export function ApplicationActions({ application }) {
  const { status } = application
  const canEdit = status === 'DRAFT' && getWindowStatus(application.batch) === 'OPEN'
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
      <ButtonLink to={`/applicant/applications/${application.id}`}>
        {canEdit ? 'Edit and continue' : VIEW_LABELS[status]}
      </ButtonLink>
      {status === 'SUBMITTED' && <DownloadPdfButton application={application} />}
    </div>
  )
}

const STAGES = ['DRAFT', 'SUBMITTED', 'UNDER_REVIEW']

// Past events from the API, followed by the stages still to come.
export function ApplicationTimeline({ application }) {
  const events = application.timeline.map((event) => ({
    key: `${event.status}-${event.at}`,
    title: statusLabel(event.status),
    detail: event.note,
    date: formatDate(event.at),
    status: event.status,
  }))
  const decided = ['APPROVED', 'REJECTED'].includes(application.status)
  if (!decided) {
    STAGES.slice(STAGES.indexOf(application.status) + 1).forEach((status) =>
      events.push({ key: status, title: statusLabel(status), pending: true }),
    )
    events.push({ key: 'decision', title: 'Decision', pending: true })
  }

  return (
    <ol>
      {events.map((event, i) => {
        const Icon = event.status === 'REJECTED' ? X : Check
        let marker = 'border-teal-800 bg-teal-800 text-white'
        if (event.pending) marker = 'border-mint-300 bg-white'
        else if (event.status === 'REJECTED') marker = 'border-red-700 bg-red-700 text-white'
        return (
          <li key={event.key} className="relative flex gap-3 pb-4 last:pb-0">
            {i < events.length - 1 && (
              <span aria-hidden="true" className="absolute bottom-0 left-[9px] top-5 w-0.5 bg-mint-300" />
            )}
            <span
              aria-hidden="true"
              className={`relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${marker}`}
            >
              {!event.pending && <Icon className="h-3 w-3" />}
            </span>
            <div className="min-w-0">
              <div
                className={`text-[13px] font-bold ${event.pending ? 'text-ink-muted' : 'text-ink'}`}
              >
                {event.title}
                {event.pending && <span className="sr-only"> (not reached yet)</span>}
              </div>
              {event.detail && (
                <p className="text-[12px] text-ink-muted">
                  {event.date} · {event.detail}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export function ApplicationHeading({ application }) {
  const { batch, application_number: number } = application
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-[17px] font-bold text-ink">
          {batch.name}, {batch.academic_year_name}
        </h2>
        <p className="mt-0.5 text-[12.5px] text-ink-muted">
          {number
            ? `${number} · Submitted on ${formatDate(application.submitted_at)}`
            : `Not submitted · Last updated on ${formatDate(application.updated_at)}`}
        </p>
      </div>
      <ApplicationStatusBadge status={application.status} />
    </div>
  )
}
