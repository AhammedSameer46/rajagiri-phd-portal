import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, FilterBar, FilterChip, DataTable } from '../components/UI'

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
        <h2 className="text-[17px] font-bold text-ink">Resource directory</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">Browse resources by topic.</p>

        <FilterBar className="mt-4">
          {TOPICS.map((t) => (
            <FilterChip key={t} active={topicFilter === t} onClick={() => setTopicFilter(t)}>
              {t}
            </FilterChip>
          ))}
        </FilterBar>

        <div className="mt-4">
          <DataTable
            columns={[
              { label: 'Resource', key: 'resource', cellClassName: 'font-semibold text-ink' },
              { label: 'Topic', key: 'topic' },
              { label: 'Type', key: 'type' },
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
            rows={filtered}
          />
        </div>
      </SurfaceCard>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Coursework materials</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Syllabus and reading lists</div>
              <p className="mt-0.5 text-[12px] text-ink-muted">
                See the resources provided for registered courses.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Recorded sessions</div>
              <p className="mt-0.5 text-[12px] text-ink-muted">
                Look for recordings where available.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">
            Databases and reference tools
          </h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Library databases</div>
              <p className="mt-0.5 text-[12px] text-ink-muted">
                Check the college library for available access.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Reference management</div>
              <p className="mt-0.5 text-[12px] text-ink-muted">
                Find guidance on citations and bibliographies.
              </p>
            </div>
          </div>
        </SurfaceCard>
      </div>
    </PortalLayout>
  )
}
