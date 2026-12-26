import React from 'react'
import { Link } from 'react-router-dom'
import { FileText, Hash, User } from 'lucide-react'
import {
  getApplications,
  getNotifications,
  getOpenAdmissions,
  getProfile,
} from '../../api/applicant'
import ApplicantShell from '../../components/applicant/ApplicantShell'
import {
  ApplicationActions,
  ApplicationHeading,
  ApplicationStatusBadge,
  ApplicationTimeline,
} from '../../components/applicant/ApplicationStatus'
import { HeroBanner, StatCard, SurfaceCard } from '../../components/UI'
import { useAsync } from '../../hooks/useAsync'
import { daysUntil, formatDate, getWindowStatus } from '../../utils/applicant'

const TEXT_LINK = 'text-[12px] font-semibold text-[#135455] hover:underline'

async function loadDashboard() {
  const [profile, applications, admissions, notifications] = await Promise.all([
    getProfile(),
    getApplications(),
    getOpenAdmissions(),
    getNotifications(),
  ])
  return { profile, applications, admissions, notifications }
}

// An open window shows its closing date; an upcoming window shows its opening date.
function getDeadlines(admissions) {
  return admissions
    .filter((a) => getWindowStatus(a) !== 'CLOSED')
    .map((a) => {
      const open = getWindowStatus(a) === 'OPEN'
      return {
        id: a.id,
        title: `${a.name}, ${a.academic_year_name}`,
        label: open ? 'Applications close' : 'Applications open',
        date: open ? a.closes_on : a.opens_on,
      }
    })
    .sort((a, b) => a.date.localeCompare(b.date))
}

function daysLabel(date) {
  const days = daysUntil(date)
  if (days === 0) return 'Today'
  return days === 1 ? 'Tomorrow' : `In ${days} days`
}

// The draft that can still be submitted, otherwise the most recently updated application.
function getCurrentApplication(applications) {
  const draft = applications.find(
    (a) => a.status === 'DRAFT' && getWindowStatus(a.batch) === 'OPEN',
  )
  return { draft, current: draft || applications[0] }
}

function Dashboard({ data }) {
  const { profile, applications, admissions, notifications } = data
  const { draft, current } = getCurrentApplication(applications)
  const deadlines = getDeadlines(admissions)
  const percent = profile.completion_percent

  let action = { label: 'View open admissions', to: '/applicant/admissions' }
  if (draft) action = { label: 'Continue application', to: `/applicant/applications/${draft.id}` }

  return (
    <>
      <HeroBanner
        variant="dark"
        eyebrow="PHD ADMISSIONS"
        title={profile.full_name ? `Welcome, ${profile.full_name}` : 'Welcome'}
        subtitle="Apply for doctoral admission and follow your application here."
        meta={profile.email}
        actionLabel={action.label}
        actionTo={action.to}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          icon={<User className="h-3.5 w-3.5" />}
          label="PROFILE COMPLETION"
          value={`${percent}%`}
          subtitle={
            <span
              role="progressbar"
              aria-label="Profile completion"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              className="block h-1.5 overflow-hidden rounded-full bg-mint-200"
            >
              <span
                className="block h-full rounded-full bg-teal-700"
                style={{ width: `${percent}%` }}
              />
            </span>
          }
        />
        <StatCard
          icon={<FileText className="h-3.5 w-3.5" />}
          iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
          label="APPLICATION STATUS"
          value={current ? <ApplicationStatusBadge status={current.status} /> : 'Not started'}
          subtitle={
            current
              ? `${current.batch.name}, ${current.batch.academic_year_name}`
              : 'Choose an open admission window to begin.'
          }
        />
        <StatCard
          icon={<Hash className="h-3.5 w-3.5" />}
          iconBg="bg-[#E6ECEF] text-[#284E5A]"
          label="APPLICATION NUMBER"
          value={current?.application_number || '—'}
          subtitle={
            current?.application_number
              ? `Submitted on ${formatDate(current.submitted_at)}`
              : 'Given when you submit.'
          }
        />
      </div>

      {current && (
        <SurfaceCard>
          <ApplicationHeading application={current} />
          <div className="mt-4">
            <ApplicationTimeline application={current} />
          </div>
          <div className="mt-4 border-t border-[#dbeae6] pt-4">
            <ApplicationActions application={current} />
          </div>
        </SurfaceCard>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[17px] font-bold text-ink">Upcoming deadlines</h2>
            <Link to="/applicant/admissions" className={`inline-flex min-h-[44px] shrink-0 items-center sm:min-h-0 ${TEXT_LINK}`}>
              View admissions
            </Link>
          </div>
          {deadlines.length === 0 ? (
            <p className="mt-3 text-[12.5px] text-ink-muted">No upcoming dates.</p>
          ) : (
            <ul className="mt-3 divide-y divide-[#dbeae6]">
              {deadlines.map((d) => (
                <li key={d.id} className="flex items-center justify-between gap-4 py-3">
                  <div className="min-w-0">
                    <div className="text-[13px] font-bold text-ink">{d.title}</div>
                    <div className="text-[12px] text-ink-muted">
                      {d.label} on {formatDate(d.date)}
                    </div>
                  </div>
                  <span className="shrink-0 text-[12px] font-semibold text-[#8F6515]">
                    {daysLabel(d.date)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Recent notifications</h2>
          {notifications.length === 0 ? (
            <p className="mt-3 text-[12.5px] text-ink-muted">You have no notifications.</p>
          ) : (
            <ul className="mt-3 divide-y divide-[#dbeae6]">
              {notifications.slice(0, 4).map((n) => (
                <li key={n.id} className="py-3">
                  <div className="flex items-start justify-between gap-4">
                    <span className="min-w-0 text-[13px] font-bold text-ink">
                      {n.title}
                      {!n.is_read && (
                        <span className="ml-2 text-[11px] font-semibold text-[#8F6515]">New</span>
                      )}
                    </span>
                    <span className="shrink-0 text-[12px] text-ink-muted">
                      {formatDate(n.created_at)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12px] text-ink-muted">{n.body}</p>
                </li>
              ))}
            </ul>
          )}
        </SurfaceCard>
      </div>
    </>
  )
}

export default function ApplicantDashboardPage() {
  const request = useAsync(loadDashboard)
  return (
    <ApplicantShell breadcrumb="Dashboard" request={request}>
      {(data) => <Dashboard data={data} />}
    </ApplicantShell>
  )
}
