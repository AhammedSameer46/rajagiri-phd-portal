import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FilterBar, FilterChip, DataTable, StatusBadge, FooterNote } from '../components/UI'

const RECORDS = [
  {
    record: 'Scholar 001 · Fee record',
    category: 'Fee payment',
    period: '[Term]',
    status: 'Pending',
    tone: 'amber',
  },
  {
    record: 'Scholar 002 · Fellowship',
    category: 'Rajagiri Junior Research Fellowship',
    period: '[Period]',
    status: 'In review',
    tone: 'teal',
  },
  {
    record: 'Scholar 003 · Stipend record',
    category: 'Other fellowship',
    period: '[Period]',
    status: 'Verified',
    tone: 'green',
  },
]

export default function CentreFeesPage() {
  const [filter, setFilter] = useState('Record type')

  return (
    <PortalLayout role="centre" breadcrumb="Fees & fellowship">
      <HeroBanner
        variant="light"
        eyebrow="DOCTORAL CENTRE WORKSPACE"
        title="Fees & fellowship"
        subtitle="Review restricted fee, fellowship and payment records."
      />

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Financial records</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Restricted to authorised Doctoral Centre administrators.
        </p>

        <FilterBar className="mt-4">
          {['Record type', 'Scholar', 'Status'].map((f) => (
            <FilterChip key={f} active={filter === f} onClick={() => setFilter(f)}>
              {f}
            </FilterChip>
          ))}
        </FilterBar>

        <div className="mt-4">
          <DataTable
            columns={[
              {
                label: 'Scholar / record',
                key: 'record',
                cellClassName: 'font-semibold text-ink',
              },
              { label: 'Category', key: 'category' },
              { label: 'Period', key: 'period' },
              {
                label: 'Status',
                render: (row) => <StatusBadge tone={row.tone}>{row.status}</StatusBadge>,
              },
            ]}
            rows={RECORDS}
          />
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Fee records</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Payment status</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Verify recorded payments against institutional records.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Receipts</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Review receipt references where available.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Fellowship checklist</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Review eligibility</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Use the applicable fellowship criteria.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Maintain payment records</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Track stipend periods and supporting approvals.
              </p>
            </div>
          </div>
        </SurfaceCard>
      </div>

      <FooterNote>Illustrative financial records · Administrator access only.</FooterNote>
    </PortalLayout>
  )
}
