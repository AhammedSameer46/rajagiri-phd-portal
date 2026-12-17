import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FilterChip, DataTable, StatusBadge, FooterNote } from '../components/UI'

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
        <h2 className="text-[17px] font-bold text-[#102E2F]">Meeting records</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">
          Maintain a shared record of academic follow-up.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <FilterChip active={filter === 'All scholars'} onClick={() => setFilter('All scholars')}>
            All scholars
          </FilterChip>
          <FilterChip
            active={filter === 'Meeting status'}
            onClick={() => setFilter('Meeting status')}
          >
            Meeting status
          </FilterChip>
        </div>

        <div className="mt-4">
          <DataTable
            columns={[
              { label: 'Meeting', key: 'meeting', cellClassName: 'font-semibold text-[#102E2F]' },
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

      <div className="grid gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Meeting details</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">
                Participants &amp; Attendees
              </div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">Record names and roles.</p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Discussion and comments</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Capture the feedback shared during the meeting.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Agreed action plan</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Responsible Person</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Name the person responsible for the next action.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Set a follow-up date</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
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
