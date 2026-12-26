import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import {
  HeroBanner,
  SurfaceCard,
  FilterBar,
  FilterChip,
  DataTable,
  StatusBadge,
  FieldBox,
  FooterNote,
} from '../components/UI'

const SUBMISSIONS = [
  {
    document: 'Research proposal',
    scholar: 'A. Scholar',
    version: 'v1',
    status: 'In review',
    tone: 'teal',
    action: 'Open submission',
  },
  {
    document: 'Chapter draft',
    scholar: 'B. Scholar',
    version: 'v2',
    status: 'Pending',
    tone: 'amber',
    action: 'Add comments',
  },
  {
    document: 'Bi-annual progress report',
    scholar: 'C. Scholar',
    version: 'v1',
    status: 'Returned',
    tone: 'amber',
    action: 'View history',
  },
]

export default function GuideSubmissionsPage() {
  const [filter, setFilter] = useState('All document types')

  return (
    <PortalLayout role="guide" breadcrumb="Submissions">
      <HeroBanner
        variant="light"
        eyebrow="RESEARCH GUIDE WORKSPACE"
        title="Submissions"
        subtitle="Review academic documents and view their version history."
      />

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Submission inbox</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Documents from assigned scholars only.
        </p>

        <FilterBar className="mt-4">
          <FilterChip
            active={filter === 'All document types'}
            onClick={() => setFilter('All document types')}
          >
            All document types
          </FilterChip>
          <FilterChip active={filter === 'Status'} onClick={() => setFilter('Status')}>
            Status
          </FilterChip>
        </FilterBar>

        <div className="mt-4">
          <DataTable
            stacked
            columns={[
              {
                label: 'Document',
                key: 'document',
                cellClassName: 'font-semibold text-ink',
              },
              { label: 'Scholar', key: 'scholar' },
              { label: 'Version', key: 'version' },
              {
                label: 'Status',
                render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge>,
              },
              {
                label: 'Action',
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
            rows={SUBMISSIONS}
          />
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Selected record</h2>
          <p className="mt-1 text-[12px] text-ink-muted">Research proposal · A. Scholar</p>

          <div className="mt-4 space-y-3">
            <div>
              <div className="text-[12.5px] font-bold text-ink">Current version</div>
              <div className="text-[12px] text-ink-muted">v1 · Submitted [date]</div>
            </div>
            <div>
              <div className="text-[12.5px] font-bold text-ink">Access</div>
              <div className="text-[12px] text-ink-muted">
                Assigned guide and authorised reviewers
              </div>
            </div>

            <FieldBox label="Document type" value="Research Proposal" />
            <FieldBox label="Verification status" value="Under Guide Review" />
            <FieldBox label="Submitted on" value="[Submission timestamp]" />
          </div>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0"
            >
              Preview
            </button>
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0"
            >
              Download
            </button>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Review history</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Submitted by scholar</div>
              <p className="mt-0.5 text-[12px] text-ink-muted">
                Version and timestamp retained.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Guide feedback</div>
              <p className="mt-0.5 text-[12px] text-ink-muted">
                Comments and recommendations appear in the review record.
              </p>
            </div>
          </div>
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Document types for guide review</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldBox
            label="Proposals & synopsis"
            value="Research Proposal · Revised Research Proposal · Research Synopsis · Revised Research Synopsis"
          />
          <FieldBox
            label="Research preparation"
            value="Literature Review · Research Methodology · Research Instruments"
          />
          <FieldBox
            label="Progress & dissemination"
            value="Progress Report – First Half Year · Progress Report – Second Half Year · Research Paper / Manuscript · Conference Paper"
          />
          <FieldBox
            label="Thesis chapters"
            value="1 Introduction · 2 Review of Literature · 3 Research Methodology · 4 Data Analysis and Interpretation · 5 Findings and Discussion · 6 Summary and Conclusion"
          />
          <FieldBox
            label="Thesis & other documents"
            value="Pre-submission Thesis Draft · Final Thesis · Other Research Documents"
            className="sm:col-span-2"
          />
        </div>
      </SurfaceCard>

      <FooterNote>
        Illustrative records · Official dates, counts and role permissions are configured by the
        institution.
      </FooterNote>
    </PortalLayout>
  )
}
