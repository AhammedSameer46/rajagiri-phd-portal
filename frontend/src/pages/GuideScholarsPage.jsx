import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, Check, Clock } from 'lucide-react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, StatCard, SurfaceCard, FilterBar, FilterChip, DataTable, FieldBox, FooterNote } from '../components/UI'

const ASSIGNED_SCHOLARS = [
  {
    id: 'a-scholar',
    scholar: 'A. Scholar',
    mode: '[Study mode]',
    stage: 'Proposal',
    latestActivity: 'Draft submitted',
    nextAction: 'Review proposal',
  },
  {
    id: 'b-scholar',
    scholar: 'B. Scholar',
    mode: '[Study mode]',
    stage: 'Data collection',
    latestActivity: 'Chapter draft shared',
    nextAction: 'Add feedback',
  },
  {
    id: 'c-scholar',
    scholar: 'C. Scholar',
    mode: '[Study mode]',
    stage: 'Progress report',
    latestActivity: 'Review meeting pending',
    nextAction: 'Confirm meeting',
  },
]

export default function GuideScholarsPage() {
  const [filter, setFilter] = useState('All stages')

  return (
    <PortalLayout role="guide" breadcrumb="My scholars">
      <HeroBanner
        variant="light"
        eyebrow="RESEARCH GUIDE WORKSPACE"
        title="My scholars"
        subtitle="View assigned scholars and the next action for each research record."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatCard
          icon={<Users className="h-3.5 w-3.5" />}
          label="ASSIGNED"
          value="08"
          subtitle="Sample caseload"
        />
        <StatCard
          icon={<Check className="h-3.5 w-3.5" />}
          iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
          label="REVIEWS DUE"
          value="03"
          subtitle="Awaiting review"
        />
        <StatCard
          icon={<Clock className="h-3.5 w-3.5" />}
          iconBg="bg-[#E6ECEF] text-[#284E5A]"
          label="OVERDUE"
          value="02"
          subtitle="Needs follow-up"
        />
        <StatCard
          icon={<Users className="h-3.5 w-3.5" />}
          label="FULL-TIME SCHOLARS"
          value="—"
          subtitle="Assigned scholars"
        />
        <StatCard
          icon={<Users className="h-3.5 w-3.5" />}
          label="PART-TIME SCHOLARS"
          value="—"
          subtitle="Assigned scholars"
        />
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Assigned scholars</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Only scholars assigned to this research guide are shown.
        </p>

        <FilterBar className="mt-4">
          <FilterChip active={filter === 'All stages'} onClick={() => setFilter('All stages')}>
            All stages
          </FilterChip>
          <FilterChip active={filter === 'Review status'} onClick={() => setFilter('Review status')}>
            Review status
          </FilterChip>
        </FilterBar>

        <div className="mt-4">
          <DataTable
            stacked
            columns={[
              { label: 'Scholar', key: 'scholar', cellClassName: 'font-semibold text-ink' },
              { label: 'Mode of study', key: 'mode' },
              { label: 'Stage', key: 'stage' },
              { label: 'Latest activity', key: 'latestActivity' },
              { label: 'Next action', key: 'nextAction' },
              {
                label: 'Profile',
                render: (row) => (
                  <Link
                    to={`/guide/scholars/${row.id}`}
                    className="inline-flex min-h-[44px] items-center text-[12px] font-semibold text-[#135455] hover:underline sm:min-h-0"
                  >
                    View profile
                  </Link>
                ),
              },
            ]}
            rows={ASSIGNED_SCHOLARS}
          />
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SurfaceCard className="lg:col-span-7">
          <h2 className="text-[17px] font-bold text-ink">Scholar records</h2>
          <div className="mt-4 space-y-2.5">
            <FieldBox
              label="Research Profile"
              value="Research title, synopsis and methodology"
            />
            <FieldBox
              label="Academic Record"
              value="Coursework, marks and attendance"
            />
            <FieldBox
              label="Research Activity"
              value="Publications, seminars and achievements"
            />
            <FieldBox
              label="Supervision History"
              value="Guide meetings, feedback and review records"
            />
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-5">
          <h2 className="text-[17px] font-bold text-ink">Next actions</h2>
          <p className="mt-1 text-[12px] text-ink-muted">Items from the guide dashboard</p>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3">
              <div className="text-[13px] font-bold text-ink">A. Scholar</div>
              <div className="text-[12.5px] text-ink-muted">Review the progress report</div>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">C. Scholar</div>
              <div className="text-[12.5px] text-ink-muted">Confirm the next review meeting</div>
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
