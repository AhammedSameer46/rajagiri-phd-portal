import React from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, FileText, Calendar, Check } from 'lucide-react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, StatCard, SurfaceCard, StatusBadge } from '../components/UI'

const ACTION_ITEMS = [
  {
    title: 'Bi-annual progress report',
    subtitle: 'Due date to be configured',
    status: 'Pending',
    tone: 'amber',
  },
  {
    title: 'Coursework assignment',
    subtitle: 'Awaiting reviewer feedback',
    status: 'Submitted',
    tone: 'teal',
  },
  {
    title: 'Guide meeting record',
    subtitle: 'Last meeting record',
    status: 'Approved',
    tone: 'green',
  },
]

const ANNOUNCEMENTS = [
  'University notifications and circulars',
  'Coursework examination notifications',
  'Bi-Annual Review Meeting announcements',
  'Workshops',
  'Research-related deadlines',
]

const QUICK_LINKS = [
  { label: 'Upload Report', to: '/scholar/documents' },
  { label: 'Download Forms', to: '/scholar/resources' },
  { label: 'Research Guidelines', to: '/scholar/resources' },
  { label: 'Contact Doctoral Centre', to: '/scholar/help' },
]

export default function ScholarDashboardPage() {
  return (
    <PortalLayout role="scholar" breadcrumb="Overview">
      <HeroBanner
        variant="dark"
        eyebrow="SCHOLAR WORKSPACE"
        title="Welcome, Anjali Menon"
        subtitle="A snapshot of your coursework, research milestones and upcoming deadlines."
        meta="Register number: [Registration number]  ·  Research discipline: Computer Science  ·  Research guide: Dr. Suresh Kumar"
        actionLabel="Upload report"
        actionTo="/scholar/documents"
      />

      {/* 4 top stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<BookOpen className="h-3.5 w-3.5" />}
          label="COURSEWORK"
          value="In progress"
          subtitle="View modules and attendance"
        />
        <StatCard
          icon={<FileText className="h-3.5 w-3.5" />}
          iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
          label="PROGRESS REPORTS"
          value="1 pending"
          subtitle="Bi-annual progress report"
        />
        <StatCard
          icon={<Calendar className="h-3.5 w-3.5" />}
          iconBg="bg-[#E6ECEF] text-[#284E5A]"
          label="GUIDE MEETINGS"
          value="Upcoming"
          subtitle="See your research schedule"
        />
        <StatCard
          icon={<Check className="h-3.5 w-3.5" />}
          iconBg="bg-[#E2EFE8] text-[#1E5C48]"
          label="DOCUMENTS"
          value="2 in review"
          subtitle="Track recent submissions"
        />
      </div>

      {/* 2 middle stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard
          icon={<Check className="h-3.5 w-3.5" />}
          iconBg="bg-[#E2EFE8] text-[#1E5C48]"
          label="REGISTRATION STATUS"
          value="Approved"
          subtitle="Permanent registration status"
        />
        <StatCard
          icon={<FileText className="h-3.5 w-3.5" />}
          iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
          label="RESEARCH PUBLICATIONS"
          value="3 Published"
          subtitle="Research publication records"
        />
      </div>

      {/* Action list & Notifications */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <SurfaceCard className="lg:col-span-8">
          <h2 className="text-[17px] font-bold text-ink">My action list</h2>
          <p className="mt-1 text-[12.5px] text-ink-muted">See what needs your attention.</p>

          <div className="mt-4 divide-y divide-[#dbeae6]">
            {ACTION_ITEMS.map((item) => (
              <div
                key={item.title}
                className="flex items-center justify-between gap-4 py-3.5 first:pt-2 last:pb-1"
              >
                <div>
                  <div className="text-[13px] font-bold text-ink">{item.title}</div>
                  <div className="text-[12px] text-ink-muted">{item.subtitle}</div>
                </div>
                <StatusBadge tone={item.tone}>{item.status}</StatusBadge>
              </div>
            ))}
          </div>
        </SurfaceCard>

        <SurfaceCard className="lg:col-span-4">
          <h2 className="text-[17px] font-bold leading-snug text-ink">
            Notifications and announcements
          </h2>
          <ul className="mt-4 space-y-3 text-[12.5px] font-medium text-ink">
            {ANNOUNCEMENTS.map((text) => (
              <li key={text} className="leading-snug">
                {text}
              </li>
            ))}
          </ul>
        </SurfaceCard>
      </div>

      {/* Quick links */}
      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Quick links</h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-ink transition hover:bg-[#ECF6F3] sm:min-h-0"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </SurfaceCard>
    </PortalLayout>
  )
}
