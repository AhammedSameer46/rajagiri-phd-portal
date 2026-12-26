import React, { useState } from 'react'
import { Upload } from 'lucide-react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, DataTable, StatusBadge } from '../components/UI'

const REVIEW_STEPS = [
  {
    step: '01 Scholar submission',
    desc: 'Scholar uploads the document.',
  },
  {
    step: '02 Guide review',
    desc: 'Guide provides comments or recommendations.',
  },
  {
    step: '03 Doctoral Centre verification',
    desc: 'Checks completeness and correctness.',
  },
  {
    step: '04 Approval / Return for Correction',
    desc: 'Authorised administrator records the decision.',
  },
  {
    step: '05 Final document record',
    desc: "Approved documents are stored in the scholar's digital record.",
  },
]

const SUBMISSIONS = [
  {
    document: 'Bi-annual progress report',
    version: 'v2',
    status: 'Under Guide Review',
    tone: 'teal',
    action: 'View history',
  },
  {
    document: 'Synopsis draft',
    version: 'v1',
    status: 'Returned for Correction',
    tone: 'amber',
    action: 'View feedback',
  },
  {
    document: 'Research proposal',
    version: 'v1',
    status: 'Approved',
    tone: 'green',
    action: 'View history',
  },
]

export default function ScholarDocumentsPage() {
  const [selectedFile, setSelectedFile] = useState('')

  return (
    <PortalLayout role="scholar" breadcrumb="Documents">
      <HeroBanner
        variant="light"
        eyebrow="DOCUMENT MANAGEMENT"
        title="Documents & submission"
        subtitle="Upload academic records and follow their review and verification status."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* New submission */}
        <SurfaceCard className="lg:col-span-8">
          <h2 className="text-[17px] font-bold text-ink">New submission</h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-semibold text-ink">
                Document type
              </label>
              <select
                defaultValue=""
                className="mt-1.5 min-h-[44px] w-full min-w-0 max-w-full rounded-lg border border-[#d4e5e0] bg-white px-3.5 py-2.5 text-[16px] lg:min-h-0 lg:text-[12.5px] text-ink-muted focus:border-[#0A4748] focus:outline-none"
              >
                <option value="">Select a document type</option>
                <option>Registration &amp; Admission Documents</option>
                <option>Academic &amp; Coursework Documents</option>
                <option>Research Proposal &amp; Synopsis</option>
                <option>Bi-Annual Progress Reports</option>
                <option>Thesis Submission Documents</option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-ink">
                Reporting period
              </label>
              <select
                defaultValue=""
                className="mt-1.5 min-h-[44px] w-full min-w-0 max-w-full rounded-lg border border-[#d4e5e0] bg-white px-3.5 py-2.5 text-[16px] lg:min-h-0 lg:text-[12.5px] text-ink-muted focus:border-[#0A4748] focus:outline-none"
              >
                <option value="">Select a period</option>
                <option>First Half</option>
                <option>Second Half</option>
              </select>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#dfece8] bg-[#F7FBFA] px-4 py-3.5">
            <div className="text-[12px] font-bold text-ink">Document categories</div>
            <ul className="mt-1.5 space-y-1 text-[12px] text-ink-muted">
              <li>Registration &amp; Admission Documents</li>
              <li>Academic &amp; Coursework Documents</li>
              <li>Research Proposal &amp; Synopsis</li>
              <li>Bi-Annual Progress Reports</li>
              <li>Thesis Submission Documents</li>
            </ul>
          </div>

          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#b6d1ca] bg-[#F4FAF8] px-4 py-6 text-center sm:px-6 sm:py-7">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#145152] shadow-sm">
              <Upload className="h-4 w-4" />
            </span>
            <p className="mt-2.5 max-w-full break-words text-[12.5px] text-ink-muted">
              {selectedFile ? `Selected: ${selectedFile}` : 'Drag a file here or browse'}
            </p>
            <label className="mt-3 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-1.5 text-[12px] font-semibold text-ink shadow-sm hover:bg-[#ECF6F3] sm:min-h-0 sm:w-auto">
              Choose file
              <input
                type="file"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0]?.name || '')}
              />
            </label>
          </div>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0A4748] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#083839] sm:min-h-0"
            >
              Submit for review
            </button>
            <button
              type="button"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0"
            >
              Save draft
            </button>
          </div>
        </SurfaceCard>

        {/* Review path */}
        <SurfaceCard className="lg:col-span-4">
          <h2 className="text-[17px] font-bold text-ink">Review path</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            {REVIEW_STEPS.map((item) => (
              <div key={item.step} className="py-3 first:pt-1 last:pb-1">
                <div className="text-[12.5px] font-bold text-ink">{item.step}</div>
                <p className="mt-0.5 text-[12px] text-ink-muted">{item.desc}</p>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>

      {/* Tracked submissions */}
      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Tracked submissions</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Returned documents can be revised and resubmitted; earlier versions remain in the record.
        </p>

        <div className="mt-4">
          <DataTable
            stacked
            columns={[
              {
                label: 'Document',
                key: 'document',
                cellClassName: 'font-semibold text-ink',
              },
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

        <p className="mt-4 text-[12px] font-medium text-[#154B4C]">
          Verification statuses: Draft · Submitted · Under Guide Review · Under Verification ·
          Approved · Returned for Correction
        </p>
      </SurfaceCard>
    </PortalLayout>
  )
}
