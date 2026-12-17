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

      <div className="grid gap-5 lg:grid-cols-12">
        {/* New submission */}
        <SurfaceCard className="lg:col-span-8">
          <h2 className="text-[17px] font-bold text-[#102E2F]">New submission</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-[12px] font-semibold text-[#143536]">
                Document type
              </label>
              <select
                defaultValue=""
                className="mt-1.5 w-full rounded-lg border border-[#d4e5e0] bg-white px-3.5 py-2.5 text-[12.5px] text-[#4C6869] focus:border-[#0A4748] focus:outline-none"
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
              <label className="block text-[12px] font-semibold text-[#143536]">
                Reporting period
              </label>
              <select
                defaultValue=""
                className="mt-1.5 w-full rounded-lg border border-[#d4e5e0] bg-white px-3.5 py-2.5 text-[12.5px] text-[#4C6869] focus:border-[#0A4748] focus:outline-none"
              >
                <option value="">Select a period</option>
                <option>First Half</option>
                <option>Second Half</option>
              </select>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[#dfece8] bg-[#F7FBFA] px-4 py-3.5">
            <div className="text-[12px] font-bold text-[#143536]">Document categories</div>
            <ul className="mt-1.5 space-y-1 text-[12px] text-[#5B7778]">
              <li>Registration &amp; Admission Documents</li>
              <li>Academic &amp; Coursework Documents</li>
              <li>Research Proposal &amp; Synopsis</li>
              <li>Bi-Annual Progress Reports</li>
              <li>Thesis Submission Documents</li>
            </ul>
          </div>

          <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-[#b6d1ca] bg-[#F4FAF8] px-6 py-7 text-center">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#145152] shadow-sm">
              <Upload className="h-4 w-4" />
            </span>
            <p className="mt-2.5 text-[12.5px] text-[#466364]">
              {selectedFile ? `Selected: ${selectedFile}` : 'Drag a file here or browse'}
            </p>
            <label className="mt-3 cursor-pointer rounded-lg border border-[#cfe1dc] bg-white px-4 py-1.5 text-[12px] font-semibold text-[#133839] shadow-sm hover:bg-[#ECF6F3]">
              Choose file
              <input
                type="file"
                className="hidden"
                onChange={(e) => setSelectedFile(e.target.files?.[0]?.name || '')}
              />
            </label>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="rounded-lg bg-[#0A4748] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#083839]"
            >
              Submit for review
            </button>
            <button
              type="button"
              className="rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#133839] hover:bg-[#ECF6F3]"
            >
              Save draft
            </button>
          </div>
        </SurfaceCard>

        {/* Review path */}
        <SurfaceCard className="lg:col-span-4">
          <h2 className="text-[17px] font-bold text-[#102E2F]">Review path</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            {REVIEW_STEPS.map((item) => (
              <div key={item.step} className="py-3 first:pt-1 last:pb-1">
                <div className="text-[12.5px] font-bold text-[#133334]">{item.step}</div>
                <p className="mt-0.5 text-[12px] text-[#5B7778]">{item.desc}</p>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>

      {/* Tracked submissions */}
      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Tracked submissions</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">
          Returned documents can be revised and resubmitted; earlier versions remain in the record.
        </p>

        <div className="mt-4">
          <DataTable
            columns={[
              {
                label: 'Document',
                key: 'document',
                cellClassName: 'font-semibold text-[#102E2F]',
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

        <p className="mt-4 text-[12px] font-medium text-[#154B4C]">
          Verification statuses: Draft · Submitted · Under Guide Review · Under Verification ·
          Approved · Returned for Correction
        </p>
      </SurfaceCard>
    </PortalLayout>
  )
}
