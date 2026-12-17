import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard, TabBar } from '../components/UI'

const STEPS = [
  { key: '01', label: '01 Personal' },
  { key: '02', label: '02 Academic' },
  { key: '03', label: '03 Admission' },
  { key: '04', label: '04 Guide' },
  { key: '05', label: '05 Research' },
  { key: '06', label: '06 Documents' },
  { key: '07', label: '07 Review' },
]

export default function RegistrationPage() {
  const [activeStep, setActiveStep] = useState('05')
  const [savedNotice, setSavedNotice] = useState('')

  const currentIdx = STEPS.findIndex((s) => s.key === activeStep)

  return (
    <PortalLayout role="applicant" breadcrumb="Scholar registration">
      <HeroBanner
        variant="light"
        eyebrow={`ADMISSIONS  /  STEP ${activeStep} OF 07`}
        title="Scholar registration"
        subtitle="Complete your research information before attaching supporting documents."
      />

      <TabBar
        tabs={STEPS}
        activeTab={activeStep}
        onChange={(key) => {
          setActiveStep(key)
          setSavedNotice('')
        }}
      />

      <SurfaceCard>
        {activeStep === '05' ? (
          <div>
            <h2 className="text-[17px] font-bold text-[#102E2F]">Research information</h2>
            <p className="mt-1 text-[12.5px] text-[#567374]">
              Enter details for your Doctoral Centre record.
            </p>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#143536]">
                  Proposed research title
                </label>
                <input
                  type="text"
                  placeholder="Enter the working title of your research"
                  className="mt-1.5 w-full rounded-lg border border-[#d4e5e0] bg-white px-3.5 py-2.5 text-[12.5px] text-[#102E2F] placeholder-[#5F7B7C] focus:border-[#0A4748] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-[12px] font-semibold text-[#143536]">
                    Research department
                  </label>
                  <select
                    defaultValue=""
                    className="mt-1.5 w-full rounded-lg border border-[#d4e5e0] bg-white px-3.5 py-2.5 text-[12.5px] text-[#4C6869] focus:border-[#0A4748] focus:outline-none"
                  >
                    <option value="">Select a department</option>
                    <option value="Social Work">Social Work</option>
                    <option value="Management Studies">Management Studies</option>
                    <option value="Business Administration">Business Administration</option>
                    <option value="Computer Science">Computer Science</option>
                    <option value="Psychology">Psychology</option>
                    <option value="Biosciences">Biosciences</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#143536]">
                    Mode of study
                  </label>
                  <select
                    defaultValue=""
                    className="mt-1.5 w-full rounded-lg border border-[#d4e5e0] bg-white px-3.5 py-2.5 text-[12.5px] text-[#4C6869] focus:border-[#0A4748] focus:outline-none"
                  >
                    <option value="">Select full time or part time</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#143536]">
                  Research summary
                </label>
                <textarea
                  rows={3}
                  placeholder="Briefly describe the research question and scope"
                  className="mt-1.5 w-full rounded-lg border border-[#d4e5e0] bg-white px-3.5 py-2.5 text-[12.5px] text-[#102E2F] placeholder-[#5F7B7C] focus:border-[#0A4748] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#143536]">
                  Applicable regulation
                </label>
                <input
                  type="text"
                  defaultValue="[Regulation year to be confirmed]"
                  className="mt-1.5 w-full rounded-lg border border-[#d4e5e0] bg-white px-3.5 py-2.5 text-[12.5px] text-[#4F6D6E] focus:border-[#0A4748] focus:outline-none"
                />
              </div>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-[17px] font-bold text-[#102E2F]">
              {STEPS[currentIdx]?.label}
            </h2>
            <p className="mt-1 text-[12.5px] text-[#567374]">
              Enter details for your Doctoral Centre record.
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#dfece8] bg-white px-4 py-3 text-[12.5px] text-[#5F7B7C]">
                Step {activeStep} fields configured by Doctoral Centre admissions.
              </div>
              <div className="rounded-xl border border-[#dfece8] bg-white px-4 py-3 text-[12.5px] text-[#5F7B7C]">
                [Official admission record placeholder]
              </div>
            </div>
          </div>
        )}

        {savedNotice && (
          <div className="mt-4 rounded-lg border border-[#c3dfd7] bg-[#E3F2EE] px-3.5 py-2 text-[12px] font-medium text-[#114C4D]">
            {savedNotice}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSavedNotice('Draft saved for current registration session.')}
            className="rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#133839] hover:bg-[#ECF6F3]"
          >
            Save draft
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (currentIdx > 0) setActiveStep(STEPS[currentIdx - 1].key)
              }}
              className="rounded-lg border border-[#cfe1dc] bg-white px-4 py-2 text-[12.5px] font-semibold text-[#133839] hover:bg-[#ECF6F3]"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => {
                if (currentIdx < STEPS.length - 1) setActiveStep(STEPS[currentIdx + 1].key)
              }}
              className="rounded-lg bg-[#0A4748] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#083839]"
            >
              {activeStep === '05'
                ? 'Next: Documents'
                : currentIdx < STEPS.length - 1
                  ? `Next: ${STEPS[currentIdx + 1].label.slice(3)}`
                  : 'Submit registration'}
            </button>
          </div>
        </div>
      </SurfaceCard>
    </PortalLayout>
  )
}
