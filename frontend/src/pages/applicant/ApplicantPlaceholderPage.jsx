import React from 'react'
import ApplicantShell from '../../components/applicant/ApplicantShell'
import { HeroBanner, SurfaceCard } from '../../components/UI'

export default function ApplicantPlaceholderPage({ title, description }) {
  return (
    <ApplicantShell breadcrumb={title}>
      <HeroBanner eyebrow="APPLICANT" title={title} subtitle={description} />
      <SurfaceCard>
        <p className="py-6 text-center text-[13px] text-ink-muted">This page is coming soon.</p>
      </SurfaceCard>
    </ApplicantShell>
  )
}
