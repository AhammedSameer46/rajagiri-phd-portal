import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FilterChip, DataTable, StatusBadge, FooterNote } from '../components/UI'

const REVIEWS = [
  {
    id: 'a-scholar',
    title: 'A. Scholar · Progress report',
    regNo: '[Registration no.]',
    period: '[Review period]',
    status: 'Pending',
    tone: 'amber',
    action: 'Start review',
  },
  {
    id: 'b-scholar',
    title: 'B. Scholar · Progress report',
    regNo: '[Registration no.]',
    period: '[Review period]',
    status: 'Under Review',
    tone: 'teal',
    action: 'Continue review',
  },
  {
    id: 'c-scholar',
    title: 'C. Scholar · Progress report',
    regNo: '[Registration no.]',
    period: '[Review period]',
    status: 'Returned for Correction',
    tone: 'amber',
    action: 'View feedback',
  },
]

const FILTERS = ['All reviews', 'Awaiting review', 'Returned', 'Export by guide', 'Export by scholar']

export default function GuideProgressReviewsPage() {
  const [activeFilter, setActiveFilter] = useState('All reviews')

  const filtered =
    activeFilter === 'Awaiting review'
      ? REVIEWS.filter((r) => r.status === 'Pending' || r.status === 'Under Review')
      : activeFilter === 'Returned'
        ? REVIEWS.filter((r) => r.status === 'Returned for Correction')
        : REVIEWS

  return (
    <PortalLayout role="guide" breadcrumb="Progress reviews">
      <HeroBanner
        variant="light"
        eyebrow="RESEARCH GUIDE WORKSPACE"
        title="Progress reviews"
        subtitle="Review periodic reports, record feedback and make recommendations."
      />

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Review queue</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">
          Prioritise reports awaiting feedback or action.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <FilterChip key={f} active={activeFilter === f} onClick={() => setActiveFilter(f)}>
              {f}
            </FilterChip>
          ))}
        </div>

        <div className="mt-4">
          <DataTable
            columns={[
              {
                label: 'Scholar / report',
                key: 'title',
                cellClassName: 'font-semibold text-[#102E2F]',
              },
              { label: 'Registration no.', key: 'regNo' },
              { label: 'Review period', key: 'period' },
              {
                label: 'Status',
                render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge>,
              },
              {
                label: 'Action',
                render: (row) => (
                  <Link
                    to={`/guide/reviews/${row.id}`}
                    className="text-[12px] font-semibold text-[#135455] hover:underline"
                  >
                    {row.action}
                  </Link>
                ),
              },
            ]}
            rows={filtered}
          />
        </div>
      </SurfaceCard>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Review checklist</h2>
        <div className="mt-3 divide-y divide-[#dbeae6]">
          <div className="py-3 first:pt-1">
            <div className="text-[13px] font-bold text-[#133334]">
              Check progress against milestones
            </div>
            <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
              Summarise work completed and any delays.
            </p>
          </div>
          <div className="py-3 last:pb-1">
            <div className="text-[13px] font-bold text-[#133334]">Record feedback</div>
            <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
              Document comments and agreed next actions.
            </p>
          </div>
        </div>
      </SurfaceCard>

      <FooterNote>
        Illustrative records · Official dates, counts and role permissions are configured by the
        institution.
      </FooterNote>
    </PortalLayout>
  )
}
