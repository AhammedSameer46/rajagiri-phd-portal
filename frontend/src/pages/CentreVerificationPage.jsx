import React from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FilterBar, FilterChip, DataTable, StatusBadge, FooterNote } from '../components/UI'

const ITEMS = [
  {
    title: 'Research proposal · Scholar 001',
    dept: 'Psychology',
    status: 'Pending',
    tone: 'amber',
    action: 'Verify details',
  },
  {
    title: 'Progress report · Scholar 002',
    dept: 'Management Studies',
    status: 'In review',
    tone: 'teal',
    action: 'Check version',
  },
  {
    title: 'Meeting minutes · Scholar 003',
    dept: 'Social Work',
    status: 'Verified',
    tone: 'green',
    action: 'View record',
  },
]

export default function CentreVerificationPage() {
  return (
    <PortalLayout role="centre" breadcrumb="Verification queue">
      <HeroBanner
        variant="light"
        eyebrow="DOCTORAL CENTRE WORKSPACE"
        title="Verification queue"
        subtitle="Check document completeness and route records for review where required."
      />

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Submissions to verify</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Verification is separate from a final academic decision.
        </p>

        <FilterBar className="mt-4">
          <FilterChip>Document type</FilterChip>
          <FilterChip>Department</FilterChip>
          <FilterChip>Status</FilterChip>
        </FilterBar>

        <div className="mt-4">
          <DataTable
            stacked
            columns={[
              {
                label: 'Document / scholar',
                key: 'title',
                cellClassName: 'font-semibold text-ink',
              },
              { label: 'Department', key: 'dept' },
              {
                label: 'Status',
                render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge>,
              },
              {
                label: 'Next action',
                render: (row) => (
                  <button
                    type="button"
                    className="inline-flex min-h-[44px] items-center text-[12px] font-semibold text-[#135455] hover:underline sm:min-h-0"
                  >
                    {row.action}
                  </button>
                ),
              },
            ]}
            rows={ITEMS}
          />
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Verification checklist</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">
                Confirm document type and period
              </div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Check that the appropriate form was used.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Check the current version</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Review required fields and supporting attachments.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Record the outcome</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Request corrections</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Leave a reason and return the record where applicable.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Route for decision</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Send it to the designated approver if required.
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
