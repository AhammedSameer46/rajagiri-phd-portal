import React, { useState } from 'react'
import { Users, Clock, Calendar } from 'lucide-react'
import PortalLayout from '../components/PortalLayout'
import {
  HeroBanner,
  StatCard,
  SurfaceCard,
  FilterBar,
  FilterChip,
  DataTable,
  StatusBadge,
  FooterNote,
} from '../components/UI'

const FOLLOW_UPS = [
  {
    task: 'D. Scholar · Review meeting',
    stage: 'Periodic review',
    status: 'Pending',
    tone: 'amber',
    action: 'Coordinate meeting',
  },
  {
    task: 'E. Scholar · Progress report',
    stage: 'Department check',
    status: 'In review',
    tone: 'teal',
    action: 'Validate record',
  },
  {
    task: 'F. Scholar · Coursework',
    stage: 'Academic check',
    status: 'Complete',
    tone: 'green',
    action: 'View record',
  },
]

export default function CoordinatorDashboardPage() {
  const [filter, setFilter] = useState('Admission year')

  return (
    <PortalLayout role="coordinator" breadcrumb="Overview">
      <HeroBanner
        variant="dark"
        eyebrow="DEPARTMENT WORKSPACE"
        title="Department coordinator dashboard"
        subtitle="Monitor department-level progress and coordinate academic reviews."
        actionLabel="Review department queue"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Users className="h-3.5 w-3.5" />}
          label="DEPARTMENT COHORT"
          value="—"
          subtitle="Scoped to assigned department"
        />
        <StatCard
          icon={<Clock className="h-3.5 w-3.5" />}
          iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
          label="REVIEWS TO SCHEDULE"
          value="—"
          subtitle="Awaiting coordination"
        />
        <StatCard
          icon={<Calendar className="h-3.5 w-3.5" />}
          iconBg="bg-[#E6ECEF] text-[#284E5A]"
          label="FOLLOW-UPS"
          value="—"
          subtitle="Pending department actions"
        />
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Department follow-up</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Example records shown for the coordinator&apos;s assigned department.
        </p>

        <FilterBar className="mt-4">
          <FilterChip
            active={filter === 'Admission year'}
            onClick={() => setFilter('Admission year')}
          >
            Admission year
          </FilterChip>
          <FilterChip active={filter === 'Task status'} onClick={() => setFilter('Task status')}>
            Task status
          </FilterChip>
        </FilterBar>

        <div className="mt-4">
          <DataTable
            columns={[
              {
                label: 'Scholar / task',
                key: 'task',
                cellClassName: 'font-semibold text-ink',
              },
              { label: 'Review stage', key: 'stage' },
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
            rows={FOLLOW_UPS}
          />
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Coordinator responsibilities</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Coordinate reviews</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Plan meeting logistics with scholars and guides.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Validate department actions</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Record checks within approved department authority.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Scope</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Department records only</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Other departments are outside this view.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Escalations</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Route cases that need a designated decision.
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
