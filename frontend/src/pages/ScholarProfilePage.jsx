import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, TabBar, FieldBox, StatusBadge, FooterNote } from '../components/UI'

const PROFILE_TABS = [
  'Personal',
  'Academic',
  'Admission & regulation',
  'Research',
  'Guide assignment',
]

export default function ScholarProfilePage() {
  const [activeTab, setActiveTab] = useState('Personal')
  const [isEditing, setIsEditing] = useState(false)

  return (
    <PortalLayout role="scholar" breadcrumb="My profile">
      {isEditing ? (
        <>
          <HeroBanner
            variant="light"
            eyebrow="SCHOLAR RECORD"
            title="Edit personal contact details"
            subtitle="Changes are submitted for verification before the official profile is updated."
          />

          <SurfaceCard className="flex items-center justify-between gap-4 sm:py-4">
            <div>
              <h2 className="text-[18px] font-bold text-ink">Anjali Menon</h2>
              <p className="text-[12.5px] text-ink-muted">Computer Science &nbsp;/&nbsp; PhD scholar</p>
            </div>
            <StatusBadge tone="green">Active</StatusBadge>
          </SurfaceCard>

          <SurfaceCard>
            <h3 className="text-[17px] font-bold text-ink">Personal contact details</h3>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <FieldBox label="Personal email ID" value="[Current contact details]" />
              <FieldBox label="Mobile number" value="[Current contact details]" />
              <FieldBox label="Alternate contact number" value="[Current contact details]" />
              <FieldBox label="Permanent address" value="[Current contact details]" />
              <FieldBox label="Communication address" value="[Current contact details]" />
              <FieldBox label="Emergency contact name" value="[Current contact details]" />
              <FieldBox
                label="Emergency contact number"
                value="[Current contact details]"
                className="sm:col-span-2"
              />
            </div>

            <p className="mt-4 text-[12px] text-[#154B4C]">
              Registration number, admission date, research discipline and approved research title are
              read-only. Contact the Doctoral Centre for corrections.
            </p>

            <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0A4748] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#083839] sm:min-h-0"
              >
                Submit for verification
              </button>
            </div>
          </SurfaceCard>
        </>
      ) : (
        <>
          <section className="rounded-2xl border border-[#cde1dc] bg-gradient-to-r from-[#F4FAF8]/95 to-[#E5F2EE]/95 px-5 py-5 sm:px-7 sm:py-6 text-ink shadow-card backdrop-blur-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#125556]">
                  SCHOLAR RECORD
                </p>
                <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-[28px]">My profile</h1>
                <p className="text-[13px] text-ink-muted">
                  View your registration record, academic information and research details.
                </p>
              </div>
              <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:items-center">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#0A4748] px-4 py-2 text-[12.5px] font-semibold text-white shadow-sm hover:bg-[#083839] sm:min-h-0"
                >
                  Edit profile
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0"
                >
                  Download profile PDF
                </button>
              </div>
            </div>
          </section>

          <SurfaceCard className="flex items-center justify-between gap-4 sm:py-4">
            <div>
              <h2 className="text-[18px] font-bold text-ink">Anjali Menon</h2>
              <p className="text-[12.5px] text-ink-muted">Computer Science &nbsp;/&nbsp; PhD scholar</p>
            </div>
            <StatusBadge tone="green">Active</StatusBadge>
          </SurfaceCard>

          <TabBar tabs={PROFILE_TABS} activeTab={activeTab} onChange={setActiveTab} />

          {activeTab === 'Personal' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              <SurfaceCard>
                <h3 className="text-[17px] font-bold text-ink">Personal information</h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FieldBox label="Full name (official record)" value="Anjali Menon" />
                  <FieldBox label="Photograph" value="[Scholar photograph]" />
                  <FieldBox label="Personal email ID" value="[Personal email]" />
                  <FieldBox label="Institutional email ID" value="[Institutional email]" />
                  <FieldBox label="Mobile number" value="[Mobile number]" />
                  <FieldBox label="Alternate contact number" value="[Alternate number]" />
                  <FieldBox label="Permanent address" value="[Permanent address]" />
                  <FieldBox label="Communication address" value="[Communication address]" />
                  <FieldBox
                    label="Emergency contact name and number"
                    value="[Emergency contact]"
                    className="sm:col-span-2"
                  />
                </div>
              </SurfaceCard>

              <SurfaceCard>
                <h3 className="text-[17px] font-bold text-ink">Registration and guide</h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FieldBox label="Research discipline" value="Computer Science" />
                  <FieldBox label="Research guide" value="Dr. Suresh Kumar" />
                  <FieldBox label="University registration number" value="[Registration number]" />
                  <FieldBox
                    label="Admission batch and mode"
                    value="[Admission batch] / [Study mode]"
                  />
                  <FieldBox label="Applicable PhD regulations" value="[Regulation year]" />
                  <FieldBox label="Permanent registration status" value="Approved" />
                </div>
                <p className="mt-4 text-[12px] leading-relaxed text-[#154B4C]">
                  Edit profile is limited to personal contact details, subject to verification.
                  Registration number, admission date, research discipline and approved title are
                  maintained by the Doctoral Centre.
                </p>
              </SurfaceCard>
            </div>
          )}

          {activeTab === 'Academic' && (
            <>
              <SurfaceCard>
                <h3 className="text-[17px] font-bold text-ink">Academic information</h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FieldBox label="Highest qualification" value="[Official record]" />
                  <FieldBox label="UG qualification" value="[Official record]" />
                  <FieldBox label="PG qualification" value="[Official record]" />
                  <FieldBox label="University" value="[Official record]" />
                  <FieldBox label="Year of passing" value="[Official record]" />
                  <FieldBox label="Percentage / CGPA" value="[Official record]" />
                  <FieldBox label="NET / JRF qualification" value="[Official record]" />
                  <FieldBox label="Other eligibility qualifications" value="[Official record]" />
                </div>
                <p className="mt-4 text-[12px] text-[#154B4C]">
                  Support qualifications with certificate uploads. Each certificate has a verification
                  status.
                </p>
              </SurfaceCard>

              <SurfaceCard>
                <h3 className="text-[17px] font-bold text-ink">Qualification evidence</h3>
                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FieldBox label="Qualification certificate" value="[No certificate selected]" />
                  <FieldBox label="Verification status" value="[Pending verification]" />
                </div>
                <div className="mt-4 flex flex-col sm:items-start">
                  <button
                    type="button"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-ink hover:bg-[#ECF6F3] sm:min-h-0"
                  >
                    Upload certificate
                  </button>
                </div>
              </SurfaceCard>
            </>
          )}

          {activeTab === 'Admission & regulation' && (
            <SurfaceCard>
              <h3 className="text-[17px] font-bold text-ink">Admission &amp; regulation</h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FieldBox label="Date of admission" value="[Official record]" />
                <FieldBox label="Admission category" value="Full-time / Part-time" />
                <FieldBox label="Research discipline" value="Computer Science" />
                <FieldBox label="University registration number" value="[Official record]" />
                <FieldBox label="Provisional registration date" value="[If applicable]" />
                <FieldBox label="Permanent registration date" value="[If applicable]" />
                <FieldBox label="Registration validity" value="[As per applicable regulations]" />
                <FieldBox label="Applicable PhD regulations" value="[Regulation year]" />
                <FieldBox label="Coursework status" value="In progress" />
                <FieldBox label="Permanent registration status" value="Approved" />
              </div>
              <p className="mt-4 text-[12px] text-[#154B4C]">
                Official records are read-only to scholars. The Doctoral Centre can correct them.
              </p>
            </SurfaceCard>
          )}

          {activeTab === 'Research' && (
            <SurfaceCard>
              <h3 className="text-[17px] font-bold text-ink">Research</h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FieldBox label="Research title" value="[Approved research topic]" />
                <FieldBox label="Research area" value="[Official record]" />
                <FieldBox label="Research objectives" value="[Official record]" />
                <FieldBox label="Research methodology" value="Qualitative / Quantitative / Mixed" />
                <FieldBox label="Date of research commencement" value="[Official record]" />
                <FieldBox label="Research synopsis submission date" value="[Official record]" />
                <FieldBox label="Synopsis approval date" value="[Official record]" />
                <FieldBox label="Research progress status" value="[Official record]" />
                <FieldBox label="Expected thesis submission date" value="[If applicable]" />
                <FieldBox label="Research publications" value="3 Published" />
              </div>
              <p className="mt-4 text-[12px] text-[#154B4C]">
                The approved research title is maintained by the Doctoral Centre.
              </p>
            </SurfaceCard>
          )}

          {activeTab === 'Guide assignment' && (
            <SurfaceCard>
              <h3 className="text-[17px] font-bold text-ink">Guide assignment</h3>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FieldBox label="Research guide name" value="Dr. Suresh Kumar" />
                <FieldBox label="Designation" value="[Official record]" />
                <FieldBox label="Department" value="[Official record]" />
                <FieldBox label="Institutional email" value="[Official record]" />
                <FieldBox label="Contact number" value="[If appropriate]" />
                <FieldBox label="Guide allocation date" value="[Official record]" />
                <FieldBox label="Co-guide name" value="[If applicable]" />
                <FieldBox label="Co-guide institution" value="[If applicable]" />
                <FieldBox
                  label="Guide change history"
                  value="[If applicable]"
                  className="sm:col-span-2"
                />
              </div>
              <p className="mt-4 text-[12px] text-[#154B4C]">
                Guide details are populated from Doctoral Centre records.
              </p>
            </SurfaceCard>
          )}

          <FooterNote>
            Illustrative profile · Bracketed values are placeholders for institutional records.
          </FooterNote>
        </>
      )}
    </PortalLayout>
  )
}
