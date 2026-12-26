import React from 'react'
import { Link } from 'react-router-dom'
import { Users, Clock, Calendar, FileText } from 'lucide-react'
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

const QUEUE_ROWS = [
  {
    scholar: 'Scholar 001',
    regNo: '[MGU registration no.]',
    dept: 'Psychology',
    task: 'Progress report',
    status: 'Pending',
    tone: 'amber',
    assignedTo: 'Coordinator',
  },
  {
    scholar: 'Scholar 002',
    regNo: '[MGU registration no.]',
    dept: 'Management',
    task: 'Document check',
    status: 'In review',
    tone: 'teal',
    assignedTo: 'Admin',
  },
  {
    scholar: 'Scholar 003',
    regNo: '[MGU registration no.]',
    dept: 'Social Work',
    task: 'Review meeting',
    status: 'Scheduled',
    tone: 'amber',
    assignedTo: 'Coordinator',
  },
]

const SHORTCUTS = [
  { label: 'Manage scholars & guides', to: '/centre/scholars-guides' },
  { label: 'Document Verification', to: '/centre/verification' },
  { label: 'Publish announcement', to: '/centre/calendar' },
  { label: 'Fees & fellowship', to: '/centre/fees' },
  { label: 'Generate Reports', to: '/centre/reports' },
]

export default function CentreDashboardPage() {
  return (
    <PortalLayout role="centre" breadcrumb="Overview">
      <HeroBanner
        variant="dark"
        eyebrow="DOCTORAL CENTRE WORKSPACE"
        title="Doctoral Centre dashboard"
        subtitle="Monitor cohorts, manage records and follow up on pending reviews."
        actionLabel="Export reports"
        actionTo="/centre/reports"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Users className="h-3.5 w-3.5" />}
          label="ACTIVE SCHOLARS"
          value="—"
          subtitle="Live count after setup"
        />
        <StatCard
          icon={<Clock className="h-3.5 w-3.5" />}
          iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
          label="REPORTS OVERDUE"
          value="—"
          subtitle="Live count after setup"
        />
        <StatCard
          icon={<Calendar className="h-3.5 w-3.5" />}
          iconBg="bg-[#E6ECEF] text-[#284E5A]"
          label="REVIEWS DUE"
          value="—"
          subtitle="Live count after setup"
        />
        <StatCard
          icon={<FileText className="h-3.5 w-3.5" />}
          iconBg="bg-[#E2EFE8] text-[#1E5C48]"
          label="DOCUMENTS PENDING VERIFICATION"
          value="—"
          subtitle="Live count after setup"
        />
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Follow-up queue</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Identify outstanding actions and who owns them.
        </p>

        <FilterBar className="mt-4">
          {['Admission year ▾', 'Department ▾', 'Study mode ▾', 'Guide ▾', 'Status ▾', 'Due date ▾'].map(
            (label) => (
              <FilterChip key={label}>{label}</FilterChip>
            ),
          )}
        </FilterBar>

        <div className="mt-4">
          <DataTable
            stacked
            columns={[
              {
                label: 'Scholar name',
                key: 'scholar',
                cellClassName: 'font-semibold text-ink',
              },
              { label: 'Registration number', key: 'regNo' },
              { label: 'Department', key: 'dept' },
              { label: 'Task', key: 'task' },
              {
                label: 'Status',
                render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge>,
              },
              { label: 'Assigned to', key: 'assignedTo' },
            ]}
            rows={QUEUE_ROWS}
          />
        </div>
      </SurfaceCard>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Administration shortcuts</h2>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
          {SHORTCUTS.map((s) => (
            <Link
              key={s.label}
              to={s.to}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0"
            >
              {s.label}
            </Link>
          ))}
        </div>
      </SurfaceCard>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Pending guide reviews</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Monitor outstanding guide reviews by scholar, assigned guide and review period.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 rounded-xl border border-[#dfece8] bg-[#F7FBFA] px-4 py-3 text-[12px] sm:grid-cols-4">
          <div>
            <div className="font-semibold text-ink">Scholar</div>
            <div className="mt-0.5 text-ink-muted">Scholar 001</div>
          </div>
          <div>
            <div className="font-semibold text-ink">Guide</div>
            <div className="mt-0.5 text-ink-muted">Guide A</div>
          </div>
          <div>
            <div className="font-semibold text-ink">Review period</div>
            <div className="mt-0.5 text-ink-muted">[Review period]</div>
          </div>
          <div>
            <div className="font-semibold text-ink">Status</div>
            <div className="mt-0.5 text-ink-muted">Pending</div>
          </div>
        </div>
      </SurfaceCard>

      <FooterNote>
        Illustrative queue · Fees and fellowship information is restricted to administrators.
      </FooterNote>
    </PortalLayout>
  )
}
