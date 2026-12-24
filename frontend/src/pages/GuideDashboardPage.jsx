import React from 'react'
import { Link } from 'react-router-dom'
import { Users, Check, Clock } from 'lucide-react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, StatCard, SurfaceCard, DataTable, FieldBox, FooterNote } from '../components/UI'

const SCHOLARS = [
  {
    scholar: 'A. Scholar',
    stage: 'Proposal',
    progress: '70%',
    nextReview: '[Date]',
    action: 'Review',
    to: '/guide/reviews/a-scholar',
  },
  {
    scholar: 'B. Scholar',
    stage: 'Data collection',
    progress: '55%',
    nextReview: '[Date]',
    action: 'Comment',
    to: '/guide/submissions',
  },
  {
    scholar: 'C. Scholar',
    stage: 'Progress report',
    progress: '40%',
    nextReview: '[Date]',
    action: 'Open',
    to: '/guide/scholars/c-scholar',
  },
]

export default function GuideDashboardPage() {
  return (
    <PortalLayout role="guide" breadcrumb="Overview">
      <HeroBanner
        variant="dark"
        eyebrow="RESEARCH GUIDE WORKSPACE"
        title="Research guide dashboard"
        subtitle="Monitor assigned scholars, review submissions and record meeting outcomes."
        actionLabel="Open review queue"
        actionTo="/guide/reviews"
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          icon={<Users className="h-3.5 w-3.5" />}
          label="MY SCHOLARS"
          value="08"
          subtitle="Illustrative assigned scholars"
        />
        <StatCard
          icon={<Check className="h-3.5 w-3.5" />}
          iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
          label="REVIEWS DUE"
          value="03"
          subtitle="Reports awaiting review"
        />
        <StatCard
          icon={<Clock className="h-3.5 w-3.5" />}
          iconBg="bg-[#E6ECEF] text-[#284E5A]"
          label="OVERDUE ITEMS"
          value="02"
          subtitle="Items needing follow-up"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SurfaceCard className="lg:col-span-8">
          <h2 className="text-[17px] font-bold text-[#102E2F]">Scholar progress</h2>
          <div className="mt-4">
            <DataTable
              columns={[
                { label: 'Scholar', key: 'scholar', cellClassName: 'font-semibold text-[#102E2F]' },
                { label: 'Stage', key: 'stage' },
                { label: 'Progress', key: 'progress' },
                { label: 'Next review', key: 'nextReview' },
                {
                  label: 'Action',
                  render: (row) => (
                    <Link
                      to={row.to}
                      className="text-[12px] font-semibold text-[#135455] hover:underline"
                    >
                      {row.action}
                    </Link>
                  ),
                },
              ]}
              rows={SCHOLARS}
            />
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-4">
          <h2 className="text-[17px] font-bold text-[#102E2F]">Guide actions</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-2.5 first:pt-1">
              <div className="text-[12.5px] font-bold text-[#133334]">Review progress report</div>
              <div className="text-[12px] text-[#5B7778]">A. Scholar</div>
            </div>
            <div className="py-2.5">
              <div className="text-[12.5px] font-bold text-[#133334]">
                Add feedback to draft chapter
              </div>
              <div className="text-[12px] text-[#5B7778]">B. Scholar</div>
            </div>
            <div className="py-2.5">
              <div className="text-[12.5px] font-bold text-[#133334]">Confirm review meeting</div>
              <div className="text-[12px] text-[#5B7778]">C. Scholar</div>
            </div>
          </div>

          <div className="mt-3 space-y-2.5">
            <FieldBox
              label="Track returned reports"
              value="Check resubmissions and outstanding corrections."
            />
            <FieldBox
              label="Follow up on overdue reviews"
              value="Prioritise items by review period."
            />
          </div>
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Review decisions</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">
          Provide feedback, return for correction, or recommend approval. Record a final approval
          only where authority has been delegated.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <FieldBox label="Pending" value="Awaiting guide review" />
          <FieldBox label="Under Review" value="Guide is reviewing" />
          <FieldBox label="Approved / Recommended" value="Guide has recommended approval" />
          <FieldBox label="Returned for Correction" value="Scholar must revise" />
          <FieldBox
            label="Forwarded"
            value="Sent to the next authorised authority"
            className="sm:col-span-2"
          />
        </div>
      </SurfaceCard>

      <FooterNote>
        Illustrative scholars, counts and progress · Review actions are retained in the record.
      </FooterNote>
    </PortalLayout>
  )
}
