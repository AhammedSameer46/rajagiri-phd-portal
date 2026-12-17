import React, { useState } from 'react'
import { Users, Clock, Calendar } from 'lucide-react'
import PortalLayout from '../components/PortalLayout'
import {
  HeroBanner,
  StatCard,
  SurfaceCard,
  FilterChip,
  DataTable,
  StatusBadge,
  FooterNote,
} from '../components/UI'

const OPS_ITEMS = [
  {
    item: 'New account request',
    category: 'Identity and access',
    status: 'Pending',
    tone: 'amber',
    action: 'Review request',
  },
  {
    item: 'Role change review',
    category: 'Access management',
    status: 'In review',
    tone: 'teal',
    action: 'Check authorisation',
  },
  {
    item: 'Backup verification',
    category: 'System maintenance',
    status: 'Scheduled',
    tone: 'teal',
    action: 'View schedule',
  },
]

export default function ItAdminDashboardPage() {
  const [filter, setFilter] = useState('Account and access')

  return (
    <PortalLayout role="it-admin" breadcrumb="Overview">
      <HeroBanner
        variant="dark"
        eyebrow="SYSTEM ADMINISTRATION"
        title="IT administrator dashboard"
        subtitle="Manage accounts, access, configurations and system health without academic decision access."
        actionLabel="Open account requests"
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Users className="h-3.5 w-3.5" />}
          label="ACCOUNT REQUESTS"
          value="—"
          subtitle="Technical access queue"
        />
        <StatCard
          icon={<Clock className="h-3.5 w-3.5" />}
          iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
          label="SYSTEM CHECKS"
          value="—"
          subtitle="Status after setup"
        />
        <StatCard
          icon={<Calendar className="h-3.5 w-3.5" />}
          iconBg="bg-[#E6ECEF] text-[#284E5A]"
          label="BACKUP RECORD"
          value="—"
          subtitle="Last completed check"
        />
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Technical operations</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">
          Academic approvals and private research content are not exposed here.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <FilterChip
            active={filter === 'Account and access'}
            onClick={() => setFilter('Account and access')}
          >
            Account and access
          </FilterChip>
          <FilterChip
            active={filter === 'System operations'}
            onClick={() => setFilter('System operations')}
          >
            System operations
          </FilterChip>
        </div>

        <div className="mt-4">
          <DataTable
            columns={[
              {
                label: 'Queue item',
                key: 'item',
                cellClassName: 'font-semibold text-[#102E2F]',
              },
              { label: 'Category', key: 'category' },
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
            rows={OPS_ITEMS}
          />
        </div>
      </SurfaceCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Access administration</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Manage assigned roles</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Apply approved role changes and retain audit records.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Review technical logs</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Troubleshoot authentication and system events.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Operational safeguards</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Check backups</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Review backup and restore readiness.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Escalate academic issues</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Send them to the Doctoral Centre.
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
