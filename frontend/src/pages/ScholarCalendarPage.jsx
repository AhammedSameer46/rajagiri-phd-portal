import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, TabBar, SurfaceCard, DataTable, StatusBadge, FooterNote } from '../components/UI'

const TABS = ['Schedule', 'Alerts', 'Announcements']

const EVENTS = [
  { event: 'Bi-annual progress report', category: 'Submission', date: '[Due date]' },
  { event: 'Coursework assessment', category: 'Exam', date: '[Scheduled date]' },
  { event: 'Guide check-in', category: 'Meeting', date: '[Meeting date]' },
  { event: 'Research methods workshop', category: 'Workshop', date: '[Scheduled date]' },
]

const ALERTS = [
  {
    title: 'Progress report',
    subtitle: 'Submission pending',
    status: 'Pending',
    tone: 'amber',
  },
  {
    title: 'Coursework assignment',
    subtitle: 'Awaiting reviewer feedback',
    status: 'Submitted',
    tone: 'teal',
  },
]

export default function ScholarCalendarPage() {
  const [activeTab, setActiveTab] = useState('Schedule')

  return (
    <PortalLayout role="scholar" breadcrumb="Calendar & alerts">
      <HeroBanner
        variant="light"
        eyebrow="SCHOLAR WORKSPACE"
        title="Calendar & alerts"
        subtitle="Keep track of deadlines, exams, meetings and Doctoral Centre notices."
      />

      <TabBar tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'Schedule' && (
        <>
          <div className="grid gap-5 lg:grid-cols-12">
            <SurfaceCard className="lg:col-span-8">
              <h2 className="text-[17px] font-bold text-[#102E2F]">Upcoming schedule</h2>
              <p className="mt-1 text-[12.5px] text-[#5B7778]">Agenda view</p>
              <div className="mt-4">
                <DataTable
                  columns={[
                    { label: 'Event', key: 'event', cellClassName: 'font-semibold text-[#102E2F]' },
                    { label: 'Category', key: 'category' },
                    { label: 'Date', key: 'date' },
                  ]}
                  rows={EVENTS}
                />
              </div>
            </SurfaceCard>

            <SurfaceCard className="lg:col-span-4">
              <h2 className="text-[17px] font-bold text-[#102E2F]">Alerts</h2>
              <div className="mt-3 divide-y divide-[#dbeae6]">
                {ALERTS.map((a) => (
                  <div key={a.title} className="flex items-center justify-between gap-3 py-3.5">
                    <div>
                      <div className="text-[12.5px] font-bold text-[#133334]">{a.title}</div>
                      <div className="text-[12px] text-[#5B7778]">{a.subtitle}</div>
                    </div>
                    <StatusBadge tone={a.tone}>{a.status}</StatusBadge>
                  </div>
                ))}
              </div>
            </SurfaceCard>
          </div>

          <SurfaceCard>
            <h2 className="text-[17px] font-bold text-[#102E2F]">Doctoral Centre announcements</h2>
            <div className="mt-3">
              <div className="text-[13px] font-bold text-[#133334]">Academic circulars</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Published notices and schedule updates appear here.
              </p>
            </div>
          </SurfaceCard>
        </>
      )}

      {activeTab === 'Alerts' && (
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Alerts</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            {ALERTS.map((a) => (
              <div key={a.title} className="flex items-center justify-between gap-3 py-3.5">
                <div>
                  <div className="text-[13px] font-bold text-[#133334]">{a.title}</div>
                  <div className="text-[12px] text-[#5B7778]">{a.subtitle}</div>
                </div>
                <StatusBadge tone={a.tone}>{a.status}</StatusBadge>
              </div>
            ))}
          </div>
        </SurfaceCard>
      )}

      {activeTab === 'Announcements' && (
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Doctoral Centre announcements</h2>
          <div className="mt-3">
            <div className="text-[13px] font-bold text-[#133334]">Academic circulars</div>
            <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
              Published notices and schedule updates appear here.
            </p>
          </div>
        </SurfaceCard>
      )}

      <FooterNote>Illustrative agenda · Official dates are not yet configured.</FooterNote>
    </PortalLayout>
  )
}
