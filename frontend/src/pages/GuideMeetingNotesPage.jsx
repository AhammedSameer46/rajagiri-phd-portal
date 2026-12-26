import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FilterBar, FilterChip, DataTable, StatusBadge, FooterNote } from '../components/UI'

const MEETINGS = [
  {
    meeting: 'Proposal discussion',
    scholar: 'A. Scholar',
    date: '[Meeting date]',
    status: 'Complete',
    tone: 'green',
  },
  {
    meeting: 'Chapter check-in',
    scholar: 'B. Scholar',
    date: '[Meeting date]',
    status: 'Draft',
    tone: 'teal',
  },
  {
    meeting: 'Periodic review meeting',
    scholar: 'C. Scholar',
    date: '[Meeting date]',
    status: 'Scheduled',
    tone: 'teal',
  },
]

export default function GuideMeetingNotesPage() {
  const [filter, setFilter] = useState('All scholars')

  return (
    <PortalLayout role="guide" breadcrumb="Meeting notes">
      <HeroBanner
        variant="light"
        eyebrow="RESEARCH GUIDE WORKSPACE"
        title="Meeting notes"
        subtitle="Record discussions, participants and agreed next steps."
        actionLabel="New meeting note"
      />

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Meeting records</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Maintain a shared record of academic follow-up.
        </p>

        <FilterBar className="mt-4">
          <FilterChip active={filter === 'All scholars'} onClick={() => setFilter('All scholars')}>
            All scholars
          </FilterChip>
          <FilterChip
            active={filter === 'Meeting status'}
            onClick={() => setFilter('Meeting status')}
          >
            Meeting status
          </FilterChip>
        </FilterBar>

        <div className="mt-4">
          <DataTable
            columns={[
              { label: 'Meeting', key: 'meeting', cellClassName: 'font-semibold text-ink' },
              { label: 'Scholar', key: 'scholar' },
              { label: 'Date', key: 'date' },
              {
                label: 'Status',
                render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge>,
              },
            ]}
            rows={MEETINGS}
          />
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Meeting details</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">
                Participants &amp; Attendees
              </div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">Record names and roles.</p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Discussion and comments</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Capture the feedback shared during the meeting.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Agreed action plan</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Responsible Person</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Name the person responsible for the next action.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Set a follow-up date</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Add the agreed target date when available.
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
