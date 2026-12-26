import React from 'react'
import { Users, Clock, Calendar } from 'lucide-react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, StatCard, SurfaceCard, FilterBar, FilterChip, DataTable, FooterNote } from '../components/UI'

const REPORTS = [
  {
    report: 'Cohort summary',
    includes: 'Batch, mode and guide',
    format: 'Excel / PDF',
    action: 'Open report',
  },
  {
    report: 'Overdue tasks',
    includes: 'Reports, documents and reviews',
    format: 'Excel / PDF',
    action: 'Open report',
  },
  {
    report: 'Department progress',
    includes: 'Attendance, coursework and milestones',
    format: 'Excel / PDF',
    action: 'Open report',
  },
]

export default function CentreReportsPage() {
  return (
    <PortalLayout role="centre" breadcrumb="Reports & analytics">
      <HeroBanner
        variant="light"
        eyebrow="DOCTORAL CENTRE WORKSPACE"
        title="Reports & analytics"
        subtitle="Review cohort data and identify academic follow-up needs."
        actionLabel="Export report"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Users className="h-3.5 w-3.5" />}
          label="COHORT SIZE"
          value="—"
          subtitle="Count available after setup"
        />
        <StatCard
          icon={<Clock className="h-3.5 w-3.5" />}
          iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
          label="OVERDUE TASKS"
          value="—"
          subtitle="Based on configured dates"
        />
        <StatCard
          icon={<Calendar className="h-3.5 w-3.5" />}
          iconBg="bg-[#E6ECEF] text-[#284E5A]"
          label="REPORT VIEWS"
          value="3"
          subtitle="Cohort, overdue and department"
        />
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Reporting views</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Choose a view to check records or prepare an authorised export.
        </p>

        <FilterBar className="mt-4">
          {['Admission year', 'Department', 'Guide', 'Study mode'].map((f) => (
            <FilterChip key={f}>{f}</FilterChip>
          ))}
        </FilterBar>

        <div className="mt-4">
          <DataTable
            columns={[
              { label: 'Report', key: 'report', cellClassName: 'font-semibold text-ink' },
              { label: 'Includes', key: 'includes' },
              { label: 'Format', key: 'format' },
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
            rows={REPORTS}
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
