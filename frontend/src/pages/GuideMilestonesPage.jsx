import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FilterChip, DataTable, StatusBadge, FooterNote } from '../components/UI'

const MILESTONES = [
  {
    scholar: 'A. Scholar',
    milestone: 'Proposal',
    status: 'In review',
    tone: 'teal',
    nextStep: 'Record feedback',
  },
  {
    scholar: 'B. Scholar',
    milestone: 'Data collection',
    status: 'In progress',
    tone: 'teal',
    nextStep: 'Check progress',
  },
  {
    scholar: 'C. Scholar',
    milestone: 'Periodic review',
    status: 'Pending',
    tone: 'amber',
    nextStep: 'Confirm next review',
  },
]

export default function GuideMilestonesPage() {
  const [filter, setFilter] = useState('All stages')

  return (
    <PortalLayout role="guide" breadcrumb="Milestones">
      <HeroBanner
        variant="light"
        eyebrow="RESEARCH GUIDE WORKSPACE"
        title="Milestones"
        subtitle="Track proposal, periodic review and thesis milestones for assigned scholars."
      />

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Milestone tracker</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">
          Use the stage and next action to plan follow-up.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <FilterChip active={filter === 'All stages'} onClick={() => setFilter('All stages')}>
            All stages
          </FilterChip>
          <FilterChip active={filter === 'Scholar'} onClick={() => setFilter('Scholar')}>
            Scholar
          </FilterChip>
        </div>

        <div className="mt-4">
          <DataTable
            columns={[
              { label: 'Scholar', key: 'scholar', cellClassName: 'font-semibold text-[#102E2F]' },
              { label: 'Current milestone', key: 'milestone' },
              {
                label: 'Status',
                render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge>,
              },
              { label: 'Next step', key: 'nextStep' },
            ]}
            rows={MILESTONES}
          />
        </div>
      </SurfaceCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Upcoming checkpoints</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Periodic review</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Check submission and meeting readiness.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Synopsis</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Review the synopsis when the scholar reaches that stage.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Follow-up notes</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Record changes</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Document milestone changes and their reasons.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Confirm dates</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Use the dates set by the Doctoral Centre.
              </p>
            </div>
          </div>
        </SurfaceCard>
      </div>

      <FooterNote>
        Illustrative records · Official dates, counts and role permissions are configured by the
        institution.
      </FooterNote>
    </PortalLayout>
  )
}
