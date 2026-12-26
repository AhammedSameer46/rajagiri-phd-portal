import React, { useState } from 'react'
import { FileText, Clock, Flag } from 'lucide-react'
import PortalLayout from '../components/PortalLayout'
import {
  HeroBanner,
  TabBar,
  StatCard,
  SurfaceCard,
  DataTable,
  StatusBadge,
  FieldBox,
} from '../components/UI'

const TABS = [
  'Milestones',
  'Progress reports',
  'Publications',
  'Seminars & Conferences',
  'Achievements & Awards',
  'Other Research Activities',
]

const MILESTONES_LEFT = [
  '01  Research proposal submission',
  '02  Research synopsis approval',
  '03  Permanent registration',
  '04  Literature review',
  '05  Data collection',
]

const MILESTONES_RIGHT = [
  '06  Data analysis',
  '07  Pre-submission presentation',
  '08  Thesis submission',
  '09  Viva voce',
]

const PROGRESS_REPORTS = [
  {
    record: 'Bi-annual progress report',
    type: 'Periodic report',
    period: '[Review period]',
    status: 'Pending',
  },
]

function ProgressReportTable() {
  return (
    <SurfaceCard>
      <h2 className="text-[17px] font-bold text-ink">Bi-Annual Progress Reports</h2>
      <div className="mt-4">
        <DataTable
          columns={[
            { label: 'Record', key: 'record', cellClassName: 'font-semibold text-ink' },
            { label: 'Type', key: 'type' },
            { label: 'Period / date', key: 'period' },
            {
              label: 'Status',
              render: (row) => <StatusBadge tone="amber">{row.status}</StatusBadge>,
            },
          ]}
          rows={PROGRESS_REPORTS}
        />
      </div>
    </SurfaceCard>
  )
}

export default function ScholarResearchProgressPage() {
  const [activeTab, setActiveTab] = useState('Milestones')

  return (
    <PortalLayout role="scholar" breadcrumb="Research progress">
      <HeroBanner
        variant="light"
        eyebrow="RESEARCH WORKSPACE"
        title="Research progress"
        subtitle="Track milestones, bi-annual reports, publications and other research activities."
        actionLabel="Submit progress report"
        actionTo="/scholar/documents"
      />

      <TabBar tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'Milestones' && (
        <>
          <SurfaceCard>
            <h2 className="text-[17px] font-bold text-ink">Milestone timeline</h2>
            <p className="mt-1 text-[12.5px] text-ink-muted">
              Illustrative progress through the research programme.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              <StatCard
                icon={<FileText className="h-3.5 w-3.5" />}
                label="01 · PROPOSAL"
                value="Approved"
                subtitle="Proposal submission"
              />
              <StatCard
                icon={<Clock className="h-3.5 w-3.5" />}
                iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
                label="02 · PERIODIC REVIEW"
                value="Pending"
                subtitle="Bi-annual review"
              />
              <StatCard
                icon={<Flag className="h-3.5 w-3.5" />}
                iconBg="bg-[#E6ECEF] text-[#284E5A]"
                label="03 · THESIS"
                value="Not started"
                subtitle="Synopsis and thesis"
              />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2.5 rounded-xl border border-[#dfece8] bg-[#F7FBFA] p-4 text-[12.5px] font-medium text-ink">
                {MILESTONES_LEFT.map((m) => (
                  <div key={m}>{m}</div>
                ))}
              </div>
              <div className="space-y-2.5 rounded-xl border border-[#dfece8] bg-[#F7FBFA] p-4 text-[12.5px] font-medium text-ink">
                {MILESTONES_RIGHT.map((m) => (
                  <div key={m}>{m}</div>
                ))}
              </div>
            </div>
          </SurfaceCard>

          <ProgressReportTable />
        </>
      )}

      {activeTab === 'Progress reports' && <ProgressReportTable />}

      {activeTab === 'Publications' && (
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Publications</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldBox label="Publication title" value="[Full title]" />
            <FieldBox
              label="Publication type"
              value="Journal / Book / Book Chapter / Conference Proceedings"
            />
            <FieldBox label="Journal / Publisher" value="[Enter details]" />
            <FieldBox label="Author and co-author names" value="[Enter details]" />
            <FieldBox label="ISSN / ISBN" value="[Enter details]" />
            <FieldBox label="DOI" value="[Enter details]" />
            <FieldBox label="Indexing" value="Scopus / Web of Science / Other" />
            <FieldBox label="Publication date" value="[Enter details]" />
            <FieldBox label="Publication status" value="Published / Accepted / Under Review" />
            <FieldBox label="Evidence" value="Upload publication copy or acceptance proof" />
          </div>
          <button
            type="button"
            className="mt-2 inline-flex min-h-[44px] items-center text-[12.5px] font-semibold text-[#115051] hover:underline sm:mt-4 sm:min-h-0"
          >
            Add record
          </button>
        </SurfaceCard>
      )}

      {activeTab === 'Seminars & Conferences' && (
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Seminars &amp; Conferences</h2>
          <p className="mt-2 text-[12px] font-medium leading-relaxed text-[#145152]">
            National seminars · International seminars · National conferences · International
            conferences · Paper presentations · Poster presentations · Invited talks · Research
            workshops
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldBox label="Event title" value="[Enter details]" />
            <FieldBox label="Organising institution" value="[Enter details]" />
            <FieldBox label="Event level" value="[Enter details]" />
            <FieldBox label="Date and venue" value="[Enter details]" />
            <FieldBox label="Role" value="Participation / Paper Presentation / Poster Presentation" />
            <FieldBox label="Paper title (if applicable)" value="[Enter details]" />
            <FieldBox label="Certificate" value="Upload certificate" />
            <FieldBox label="Presentation copy" value="Upload presentation" />
          </div>
          <button
            type="button"
            className="mt-2 inline-flex min-h-[44px] items-center text-[12.5px] font-semibold text-[#115051] hover:underline sm:mt-4 sm:min-h-0"
          >
            Add record
          </button>
        </SurfaceCard>
      )}

      {activeTab === 'Achievements & Awards' && (
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Achievements &amp; Awards</h2>
          <p className="mt-2 text-[12px] font-medium leading-relaxed text-[#145152]">
            Best Research Paper Award · Best Paper Presentation Award · Research Excellence Award ·
            Fellowship / Scholarship · Research Grants · Patent / Copyright · Academic Awards ·
            Recognition and Honours · Other distinctions
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldBox label="Achievement title" value="[Enter details]" />
            <FieldBox label="Awarding institution" value="[Enter details]" />
            <FieldBox label="Category" value="[Enter details]" />
            <FieldBox label="Date received" value="[Enter details]" />
            <FieldBox label="Description" value="[Enter details]" />
            <FieldBox label="Evidence" value="Upload supporting certificate or evidence" />
          </div>
          <button
            type="button"
            className="mt-2 inline-flex min-h-[44px] items-center text-[12.5px] font-semibold text-[#115051] hover:underline sm:mt-4 sm:min-h-0"
          >
            Add record
          </button>
        </SurfaceCard>
      )}

      {activeTab === 'Other Research Activities' && (
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Other Research Activities</h2>
          <p className="mt-2 text-[12px] font-medium leading-relaxed text-[#145152]">
            Faculty Development Programmes (FDP) · Research Methodology Workshops · Research Ethics
            Training · Capacity Building Programmes · Short-term Training Programmes · Research
            Collaboration · Membership in Professional Bodies · Editorial / Reviewer Activities ·
            Research Projects · Community and Field Research Activities
          </p>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldBox label="Activity name" value="[Enter details]" />
            <FieldBox label="Organising institution" value="[Enter details]" />
            <FieldBox label="Duration" value="[Enter details]" />
            <FieldBox label="Date" value="[Enter details]" />
            <FieldBox label="Role / Participation" value="[Enter details]" />
            <FieldBox label="Description" value="[Enter details]" />
            <FieldBox
              label="Supporting documents"
              value="Upload supporting documents"
              className="sm:col-span-2"
            />
          </div>
          <button
            type="button"
            className="mt-2 inline-flex min-h-[44px] items-center text-[12.5px] font-semibold text-[#115051] hover:underline sm:mt-4 sm:min-h-0"
          >
            Add record
          </button>
        </SurfaceCard>
      )}
    </PortalLayout>
  )
}
