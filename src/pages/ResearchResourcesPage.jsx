import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FilterChip, DataTable } from '../components/UI'

const RESOURCES = [
  {
    resource: 'Research methodology materials',
    topic: 'Methods',
    type: 'Learning materials',
    action: 'View resources',
  },
  {
    resource: 'Research ethics guidance',
    topic: 'Ethics',
    type: 'Institutional guidance',
    action: 'View guidance',
  },
  {
    resource: 'Publication and referencing',
    topic: 'Publication',
    type: 'Reference tools',
    action: 'View resources',
  },
]

const TOPICS = ['All resources', 'Methods', 'Ethics', 'Publication']

export default function ResearchResourcesPage() {
  const [topicFilter, setTopicFilter] = useState('All resources')

  const filtered =
    topicFilter === 'All resources'
      ? RESOURCES
      : RESOURCES.filter((r) => r.topic === topicFilter)

  return (
    <PortalLayout role="scholar" breadcrumb="Research resources">
      <HeroBanner
        variant="light"
        eyebrow="SCHOLAR WORKSPACE"
        title="Research resources"
        subtitle="Find resources for research methods, ethics, publication and academic referencing."
      />

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Resource directory</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">Browse resources by topic.</p>

        <div className="mt-4 flex flex-wrap gap-2">
          {TOPICS.map((t) => (
            <FilterChip key={t} active={topicFilter === t} onClick={() => setTopicFilter(t)}>
              {t}
            </FilterChip>
          ))}
        </div>

        <div className="mt-4">
          <DataTable
            columns={[
              { label: 'Resource', key: 'resource', cellClassName: 'font-semibold text-[#102E2F]' },
              { label: 'Topic', key: 'topic' },
              { label: 'Type', key: 'type' },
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
            rows={filtered}
          />
        </div>
      </SurfaceCard>

      <div className="grid gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Coursework materials</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Syllabus and reading lists</div>
              <p className="mt-0.5 text-[12px] text-[#5B7778]">
                See the resources provided for registered courses.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Recorded sessions</div>
              <p className="mt-0.5 text-[12px] text-[#5B7778]">
                Look for recordings where available.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">
            Databases and reference tools
          </h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Library databases</div>
              <p className="mt-0.5 text-[12px] text-[#5B7778]">
                Check the college library for available access.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Reference management</div>
              <p className="mt-0.5 text-[12px] text-[#5B7778]">
                Find guidance on citations and bibliographies.
              </p>
            </div>
          </div>
        </SurfaceCard>
      </div>
    </PortalLayout>
  )
}
