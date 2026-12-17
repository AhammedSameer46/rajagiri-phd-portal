import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FilterChip, DataTable, StatusBadge, FooterNote } from '../components/UI'

const SCHEDULE = [
  {
    event: 'Bi-annual review window',
    category: 'Review',
    audience: 'Scholars and guides',
    date: '[Date]',
  },
  {
    event: 'Coursework assessment',
    category: 'Examination',
    audience: 'Enrolled scholars',
    date: '[Date]',
  },
  {
    event: 'Research methods workshop',
    category: 'Workshop',
    audience: 'Doctoral community',
    date: '[Date]',
  },
]

const DRAFTS = [
  { title: 'Progress report reminder', audience: 'Audience: scholars and guides' },
  { title: 'Coursework assessment notice', audience: 'Audience: enrolled scholars' },
]

export default function CentreCalendarNoticesPage() {
  const [filter, setFilter] = useState('All event types')

  return (
    <PortalLayout role="centre" breadcrumb="Calendar & notices">
      <HeroBanner
        variant="light"
        eyebrow="DOCTORAL CENTRE WORKSPACE"
        title="Calendar & notices"
        subtitle="Coordinate academic events and publish notices for the correct audience."
        actionLabel="Create notice"
      />

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Academic schedule</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">
          Official event dates are set by the Doctoral Centre.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <FilterChip
            active={filter === 'All event types'}
            onClick={() => setFilter('All event types')}
          >
            All event types
          </FilterChip>
          <FilterChip active={filter === 'Audience'} onClick={() => setFilter('Audience')}>
            Audience
          </FilterChip>
        </div>

        <div className="mt-4">
          <DataTable
            columns={[
              {
                label: 'Event or notice',
                key: 'event',
                cellClassName: 'font-semibold text-[#102E2F]',
              },
              { label: 'Category', key: 'category' },
              { label: 'Audience', key: 'audience' },
              { label: 'Date', key: 'date' },
            ]}
            rows={SCHEDULE}
          />
        </div>
      </SurfaceCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Notice drafts</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            {DRAFTS.map((d) => (
              <div key={d.title} className="flex items-center justify-between gap-3 py-3 first:pt-1">
                <div>
                  <div className="text-[13px] font-bold text-[#133334]">{d.title}</div>
                  <div className="text-[12px] text-[#5B7778]">{d.audience}</div>
                </div>
                <StatusBadge tone="teal">Draft</StatusBadge>
              </div>
            ))}
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Publishing checklist</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">
                Confirm dates and audience
              </div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Review details before publishing.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">
                Add supporting information
              </div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Include relevant schedules or instructions.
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
