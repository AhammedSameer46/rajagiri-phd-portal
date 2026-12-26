import React, { useState } from 'react'
import { BookOpen, TrendingUp, Check } from 'lucide-react'
import PortalLayout from '../components/PortalLayout'
import {
  HeroBanner,
  TabBar,
  StatCard,
  SurfaceCard,
  DataTable,
  StatusBadge,
  FieldBox,
} from '../components/UI'

const TABS = ['Courses', 'Materials', 'Assignments', 'Assessments', 'Announcements']

const COURSES = [
  {
    course: 'Research Methodology',
    credits: '3',
    attendance: '85%',
    assessment: 'Submitted',
    status: 'In progress',
  },
  {
    course: 'Research & Publication Ethics',
    credits: '2',
    attendance: '82%',
    assessment: 'Pending',
    status: 'In progress',
  },
  {
    course: 'Discipline-specific elective',
    credits: '[Credits]',
    attendance: '82%',
    assessment: 'Not scheduled',
    status: 'In progress',
  },
]

export default function ScholarCourseworkPage() {
  const [activeTab, setActiveTab] = useState('Courses')

  return (
    <PortalLayout role="scholar" breadcrumb="Coursework & LMS">
      <HeroBanner
        variant="light"
        eyebrow="LEARNING MANAGEMENT SYSTEM"
        title="Coursework & LMS"
        subtitle="Access course materials, check attendance and keep track of assessments."
        actionLabel="View timetable"
      />

      <TabBar tabs={TABS} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'Courses' && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatCard
              icon={<BookOpen className="h-3.5 w-3.5" />}
              label="COURSEWORK STATUS"
              value="In progress"
              subtitle="Current academic term"
            />
            <StatCard
              icon={<TrendingUp className="h-3.5 w-3.5" />}
              iconBg="bg-[#F9EBCD] text-[#9A6E1C]"
              label="ATTENDANCE"
              value="83%"
              subtitle="Illustrative overall attendance"
            />
            <StatCard
              icon={<Check className="h-3.5 w-3.5" />}
              iconBg="bg-[#E6ECEF] text-[#284E5A]"
              label="ASSIGNMENTS"
              value="1 submitted"
              subtitle="Awaiting review"
            />
          </div>

          <SurfaceCard>
            <h2 className="text-[17px] font-bold text-ink">Registered courses</h2>
            <div className="mt-4">
              <DataTable
                columns={[
                  { label: 'Course', key: 'course', cellClassName: 'font-semibold text-ink' },
                  { label: 'Credits', key: 'credits' },
                  { label: 'Attendance', key: 'attendance' },
                  { label: 'Assessment', key: 'assessment' },
                  {
                    label: 'Status',
                    render: (row) => <StatusBadge tone="teal">{row.status}</StatusBadge>,
                  },
                ]}
                rows={COURSES}
              />
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="text-[17px] font-bold text-ink">Attendance records</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FieldBox
                label="Research Methodology"
                value="85% · [Sessions attended / scheduled]"
              />
              <FieldBox
                label="Research & Publication Ethics"
                value="82% · [Sessions attended / scheduled]"
              />
              <FieldBox
                label="Discipline-specific elective"
                value="82% · [Sessions attended / scheduled]"
              />
              <FieldBox label="Session details" value="[Class date] · [Present / Absent]" />
            </div>
          </SurfaceCard>

          <SurfaceCard>
            <h2 className="text-[17px] font-bold text-ink">Coursework Notices &amp; Updates</h2>
            <div className="mt-3">
              <div className="text-[13px] font-bold text-ink">Assessment schedule</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Dates will appear here once published.
              </p>
            </div>
          </SurfaceCard>
        </>
      )}

      {activeTab === 'Assessments' && (
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Assessment records</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldBox
              label="Research Methodology · Coursework assignment"
              value="Submitted · Marks and feedback pending"
            />
            <FieldBox
              label="Research & Publication Ethics · Assessment"
              value="Pending · [Assessment date]"
            />
            <FieldBox
              label="Discipline-specific elective · Examination"
              value="Not scheduled · [Assessment date]"
            />
            <FieldBox
              label="Results and feedback"
              value="[Marks / maximum marks] · [Feedback once released]"
            />
          </div>
        </SurfaceCard>
      )}

      {activeTab === 'Materials' && (
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Course materials</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldBox label="Research Methodology" value="Syllabus, lecture slides and reading list" />
            <FieldBox
              label="Research & Publication Ethics"
              value="Module readings and institutional guidelines"
            />
            <FieldBox
              label="Discipline-specific elective"
              value="Course materials uploaded by faculty"
            />
            <FieldBox label="Recorded sessions" value="[Recording links where available]" />
          </div>
        </SurfaceCard>
      )}

      {activeTab === 'Assignments' && (
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Assignments</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldBox
              label="Research Methodology · Coursework assignment"
              value="Submitted · Awaiting reviewer feedback"
            />
            <FieldBox label="Research & Publication Ethics" value="Pending submission" />
          </div>
        </SurfaceCard>
      )}

      {activeTab === 'Announcements' && (
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Coursework Notices &amp; Updates</h2>
          <div className="mt-3">
            <div className="text-[13px] font-bold text-ink">Assessment schedule</div>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Dates will appear here once published.
            </p>
          </div>
        </SurfaceCard>
      )}
    </PortalLayout>
  )
}
