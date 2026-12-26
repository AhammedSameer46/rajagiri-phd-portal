import React, { useState } from 'react'
import PortalLayout from '../components/PortalLayout'
import { Button, HeroBanner, Input, SurfaceCard, TabBar } from '../components/UI'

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
  const [activeStep, setActiveStep] = useState('01')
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
            <h2 className="text-[17px] font-bold text-ink">Research information</h2>
            <p className="mt-1 text-[12.5px] text-ink-muted">
              Enter details for your Doctoral Centre record.
            </p>

            <div className="mt-4 space-y-4">
              <Input
                label="Proposed research title"
                type="text"
                placeholder="Enter the working title of your research"
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  as="select"
                  label="Research department"
                  muted
                  defaultValue=""
                >
                  <option value="">Select a department</option>
                  <option value="Social Work">Social Work</option>
                  <option value="Management Studies">Management Studies</option>
                  <option value="Business Administration">Business Administration</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Psychology">Psychology</option>
                  <option value="Biosciences">Biosciences</option>
                </Input>

                <Input
                  as="select"
                  label="Mode of study"
                  muted
                  defaultValue=""
                >
                  <option value="">Select full time or part time</option>
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                </Input>
              </div>

              <Input
                as="textarea"
                label="Research summary"
                rows={3}
                placeholder="Briefly describe the research question and scope"
              />

              <Input
                label="Applicable regulation"
                muted
                type="text"
                defaultValue="[Regulation year to be confirmed]"
              />
            </div>
          </div>
        ) : (
          <div>
            <h2 className="text-[17px] font-bold text-ink">
              {STEPS[currentIdx]?.label}
            </h2>
            <p className="mt-1 text-[12.5px] text-ink-muted">
              Enter details for your Doctoral Centre record.
            </p>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-[#dfece8] bg-white px-4 py-3 text-[12.5px] text-ink-muted">
                Step {activeStep} fields configured by Doctoral Centre admissions.
              </div>
              <div className="rounded-xl border border-[#dfece8] bg-white px-4 py-3 text-[12.5px] text-ink-muted">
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

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <Button
            variant="secondary"
            onClick={() => setSavedNotice('Draft saved for current registration session.')}
          >
            Save draft
          </Button>

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:gap-2.5">
            <Button
              variant="secondary"
              onClick={() => {
                if (currentIdx > 0) setActiveStep(STEPS[currentIdx - 1].key)
              }}
            >
              Previous
            </Button>
            <Button
              onClick={() => {
                if (currentIdx < STEPS.length - 1) setActiveStep(STEPS[currentIdx + 1].key)
              }}
            >
              {activeStep === '05'
                ? 'Next: Documents'
                : currentIdx < STEPS.length - 1
                  ? `Next: ${STEPS[currentIdx + 1].label.slice(3)}`
                  : 'Submit registration'}
            </Button>
          </div>
        </div>
      </SurfaceCard>
    </PortalLayout>
  )
}
