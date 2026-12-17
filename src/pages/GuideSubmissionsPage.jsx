import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import {
  HeroBanner,
  SurfaceCard,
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
        <h2 className="text-[17px] font-bold text-[#102E2F]">Submission inbox</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">
          Documents from assigned scholars only.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <FilterChip
            active={filter === 'All document types'}
            onClick={() => setFilter('All document types')}
          >
            All document types
          </FilterChip>
          <FilterChip active={filter === 'Status'} onClick={() => setFilter('Status')}>
            Status
          </FilterChip>
        </div>

        <div className="mt-4">
          <DataTable
            columns={[
              {
                label: 'Document',
                key: 'document',
                cellClassName: 'font-semibold text-[#102E2F]',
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
                    className="text-[12px] font-semibold text-[#135455] hover:underline"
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

      <div className="grid gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Selected record</h2>
          <p className="mt-1 text-[12px] text-[#5B7778]">Research proposal · A. Scholar</p>

          <div className="mt-4 space-y-3">
            <div>
              <div className="text-[12.5px] font-bold text-[#133334]">Current version</div>
              <div className="text-[12px] text-[#5B7778]">v1 · Submitted [date]</div>
            </div>
            <div>
              <div className="text-[12.5px] font-bold text-[#133334]">Access</div>
              <div className="text-[12px] text-[#5B7778]">
                Assigned guide and authorised reviewers
              </div>
            </div>

            <FieldBox label="Document type" value="Research Proposal" />
            <FieldBox label="Verification status" value="Under Guide Review" />
            <FieldBox label="Submitted on" value="[Submission timestamp]" />
          </div>

          <div className="mt-4 flex gap-2.5">
            <button
              type="button"
              className="rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12px] font-semibold text-[#133839] hover:bg-[#ECF6F3]"
            >
              Preview
            </button>
            <button
              type="button"
              className="rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12px] font-semibold text-[#133839] hover:bg-[#ECF6F3]"
            >
              Download
            </button>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Review history</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Submitted by scholar</div>
              <p className="mt-0.5 text-[12px] text-[#5B7778]">
                Version and timestamp retained.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Guide feedback</div>
              <p className="mt-0.5 text-[12px] text-[#5B7778]">
                Comments and recommendations appear in the review record.
              </p>
            </div>
          </div>
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Document types for guide review</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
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
