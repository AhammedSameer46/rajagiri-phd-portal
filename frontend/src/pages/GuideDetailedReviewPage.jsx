import React from 'react'
import { Link, useParams } from 'react-router-dom'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FieldBox } from '../components/UI'

const UPLOADED_DOCS = [
  'Submitted progress report',
  'Supporting research documents',
  'Publication evidence',
  'Research presentation (if applicable)',
]

const CHECKLIST_ROWS = [
  { item: 'Research work completed', options: 'Satisfactory / Needs Improvement' },
  { item: 'Progress against approved objectives', options: 'Satisfactory / Needs Improvement' },
  { item: 'Literature review', options: 'Satisfactory / Needs Improvement' },
  { item: 'Methodology development', options: 'Satisfactory / Needs Improvement' },
  { item: 'Data collection', options: 'Satisfactory / Needs Improvement / Not Applicable' },
  { item: 'Data analysis', options: 'Satisfactory / Needs Improvement / Not Applicable' },
  { item: 'Publications and presentations', options: 'Reviewed / Not Applicable' },
  { item: 'Overall research progress', options: 'Satisfactory / Needs Improvement' },
]

const SCHOLAR_LABELS = {
  'a-scholar': 'A. Scholar',
  'b-scholar': 'B. Scholar',
  'c-scholar': 'C. Scholar',
}

export default function GuideDetailedReviewPage() {
  const { id } = useParams()
  const scholarName = SCHOLAR_LABELS[id] || 'A. Scholar'

  return (
    <PortalLayout role="guide" breadcrumb="Detailed progress report review">
      <HeroBanner
        variant="light"
        eyebrow="RESEARCH GUIDE WORKSPACE"
        title="Detailed progress report review"
        subtitle={`${scholarName} · Bi-Annual Progress Report · Assigned guide only`}
      />

      <div className="flex flex-col sm:items-start">
        <Link
          to="/guide/reviews"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0"
        >
          Back to review queue
        </Link>
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Scholar information</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldBox label="Scholar name" value={scholarName} />
          <FieldBox label="Registration number" value="[Official record]" />
          <FieldBox label="Research title" value="[Official record]" />
          <FieldBox label="Research guide" value="[Official record]" />
          <FieldBox label="Admission date" value="[Official record]" />
          <FieldBox label="Mode of study" value="[Official record]" />
        </div>
      </SurfaceCard>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Progress report details</h2>
        <p className="mt-1 text-[12px] font-medium text-[#154B4C]">
          Read only · Information submitted by the scholar.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldBox label="Review period" value="[Official record]" />
          <FieldBox label="Research work completed" value="[Official record]" />
          <FieldBox label="Literature review progress" value="[Official record]" />
          <FieldBox label="Research methodology developments" value="[Official record]" />
          <FieldBox label="Data collection status" value="[Official record]" />
          <FieldBox label="Data analysis status" value="[Official record]" />
          <FieldBox
            label="Publications and presentations"
            value="[Official record]"
            className="sm:col-span-2"
          />
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SurfaceCard className="lg:col-span-6">
          <h2 className="text-[17px] font-bold text-ink">Previous review history</h2>
          <div className="mt-4 space-y-3">
            <FieldBox
              label="Prior Bi-Annual Progress Report"
              value="[Review period] · [Submission timestamp]"
            />
            <FieldBox
              label="Previous recommendation"
              value="[Recommendation and agreed commitments]"
            />
            <FieldBox label="Review action history" value="[Action] · [Timestamp]" />
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-6">
          <h2 className="text-[17px] font-bold text-ink">Uploaded documents</h2>
          <div className="mt-4 divide-y divide-[#dbeae6]">
            {UPLOADED_DOCS.map((doc) => (
              <div key={doc} className="flex flex-col gap-2 py-3 first:pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                <span className="text-[12.5px] font-medium text-ink">{doc}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0 sm:flex-none"
                  >
                    Preview
                  </button>
                  <button
                    type="button"
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-3 py-1.5 text-[11.5px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0 sm:flex-none"
                  >
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Review checklist</h2>
        <div className="mt-4 space-y-2.5">
          {CHECKLIST_ROWS.map((row) => (
            <div
              key={row.item}
              className="grid grid-cols-1 items-center gap-3 rounded-xl border border-[#dfece8] bg-[#F7FBFA] px-4 py-3 sm:grid-cols-12"
            >
              <div className="text-[12.5px] font-semibold text-ink sm:col-span-4">
                {row.item}
              </div>
              <div className="text-[12px] text-ink-muted sm:col-span-5">{row.options}</div>
              <div className="text-[12px] font-medium text-ink-muted sm:col-span-3">
                [Add remarks]
              </div>
            </div>
          ))}
        </div>
      </SurfaceCard>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        <button
          type="button"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0"
        >
          Save draft
        </button>
        <button
          type="button"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0A4748] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#083839] sm:min-h-0"
        >
          Submit feedback
        </button>
      </div>

      <p className="text-[12px] font-medium text-[#154B4C]">
        Submitting feedback notifies the scholar. Review actions are timestamped; pending reviews
        are visible to the Doctoral Centre.
      </p>
    </PortalLayout>
  )
}
