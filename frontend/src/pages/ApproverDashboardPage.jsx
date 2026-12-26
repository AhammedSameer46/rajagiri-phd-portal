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

const DECISIONS = [
  {
    caseTitle: 'Case 001 · Research proposal',
    history: 'Centre verification recorded',
    status: 'Pending',
    tone: 'amber',
    action: 'Review case',
  },
  {
    caseTitle: 'Case 002 · Exception request',
    history: 'Department note attached',
    status: 'In review',
    tone: 'teal',
    action: 'Review case',
  },
  {
    caseTitle: 'Case 003 · Progress report',
    history: 'Revision requested',
    status: 'Returned',
    tone: 'amber',
    action: 'View decision',
  },
]

export default function ApproverDashboardPage() {
  const [filter, setFilter] = useState('Case type')

  return (
    <PortalLayout role="approver" breadcrumb="Overview">
      <HeroBanner
        variant="dark"
        eyebrow="APPROVAL WORKSPACE"
        title="Authorised approver dashboard"
        subtitle="Review designated requests and record decisions within assigned authority."
        actionLabel="Open decisions queue"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Users className="h-3.5 w-3.5" />}
          label="DESIGNATED CASES"
          value="—"
          subtitle="Assigned to this approver"
        />
        <StatCard
          icon={<Clock className="h-3.5 w-3.5" />}
          iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
          label="AWAITING DECISION"
          value="—"
          subtitle="After applicable review"
        />
        <StatCard
          icon={<Calendar className="h-3.5 w-3.5" />}
          iconBg="bg-[#E6ECEF] text-[#284E5A]"
          label="RETURNED"
          value="—"
          subtitle="Sent back with reasons"
        />
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Decisions queue</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Only designated or escalated records are shown.
        </p>

        <FilterBar className="mt-4">
          <FilterChip active={filter === 'Case type'} onClick={() => setFilter('Case type')}>
            Case type
          </FilterChip>
          <FilterChip
            active={filter === 'Decision status'}
            onClick={() => setFilter('Decision status')}
          >
            Decision status
          </FilterChip>
        </FilterBar>

        <div className="mt-4">
          <DataTable
            columns={[
              {
                label: 'Case',
                key: 'caseTitle',
                cellClassName: 'font-semibold text-ink',
              },
              { label: 'Review history', key: 'history' },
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
            rows={DECISIONS}
          />
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Decision record</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Review supporting history</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Read verification notes and recommendations.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">
                Record outcome and rationale
              </div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Retain the approver, outcome and date.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Authority check</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Designated decisions only</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Refer to the applicable approval procedure.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Revision path</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Include actionable reasons when returning a case.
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
