import React from 'react'
import { Link, useParams } from 'react-router-dom'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FieldBox } from '../components/UI'

const SCHOLAR_NAMES = {
  'a-scholar': 'A. Scholar',
  'b-scholar': 'B. Scholar',
  'c-scholar': 'C. Scholar',
}

export default function GuideScholarProfilePage() {
  const { id } = useParams()
  const scholarName = SCHOLAR_NAMES[id] || 'A. Scholar'

  return (
    <PortalLayout role="guide" breadcrumb={`Assigned scholar profile · ${scholarName}`}>
      <HeroBanner
        variant="light"
        eyebrow="RESEARCH GUIDE WORKSPACE"
        title={`Assigned scholar profile · ${scholarName}`}
        subtitle="Academic and research records for an assigned scholar. Read only."
      />

      <div className="flex flex-col sm:items-start">
        <Link
          to="/guide/scholars"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0"
        >
          Back to My scholars
        </Link>
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Scholar information</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldBox label="Scholar name" value={scholarName} />
          <FieldBox label="Registration number" value="[Official record]" />
          <FieldBox label="Research discipline" value="[Official record]" />
          <FieldBox label="Mode of study" value="[Official record]" />
        </div>
      </SurfaceCard>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Research Profile</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldBox label="Research title" value="[Official record]" />
          <FieldBox label="Synopsis" value="[Official record]" />
          <FieldBox label="Methodology" value="[Official record]" className="sm:col-span-2" />
        </div>
      </SurfaceCard>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Academic Record</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldBox label="Coursework" value="[Official record]" />
          <FieldBox label="Marks" value="[Official record]" />
          <FieldBox label="Attendance" value="[Official record]" className="sm:col-span-2" />
        </div>
      </SurfaceCard>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Research Activity</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldBox label="Publications" value="[Official record]" />
          <FieldBox label="Seminars" value="[Official record]" />
          <FieldBox label="Achievements" value="[Official record]" className="sm:col-span-2" />
        </div>
      </SurfaceCard>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Supervision History</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <FieldBox label="Guide meetings" value="[Official record]" />
          <FieldBox label="Feedback" value="[Official record]" />
          <FieldBox label="Review records" value="[Official record]" className="sm:col-span-2" />
        </div>
      </SurfaceCard>
    </PortalLayout>
  )
}
