import React from 'react'
import PortalLayout from '../components/PortalLayout'
import { HeroBanner, SurfaceCard } from '../components/UI'

export default function HelpSupportPage({ role = 'scholar' }) {
  return (
    <PortalLayout role={role} breadcrumb="Help & support">
      <HeroBanner
        variant="light"
        eyebrow="PORTAL SUPPORT"
        title="Help & support"
        subtitle="Find the right contact for sign-in issues, submissions and academic questions."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Technical support</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">Unable to sign in?</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Use the password recovery option or contact institutional IT.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Upload not working?</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Share the document type, time and error message. Do not share passwords.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-ink">Academic support</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-ink">
                Deadlines and requirements
              </div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Contact the Doctoral Centre about official due dates or document requirements.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-ink">Research feedback</div>
              <p className="mt-0.5 text-[12.5px] text-ink-muted">
                Contact your assigned guide for academic guidance.
              </p>
            </div>
          </div>
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-ink">Before contacting support</h2>
        <p className="mt-1 text-[12.5px] text-ink-muted">
          Include enough detail to help the right team respond.
        </p>

        <div className="mt-3 divide-y divide-[#dbeae6]">
          <div className="py-3">
            <div className="text-[13px] font-bold text-ink">What you were trying to do</div>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Include the screen or task and when the issue occurred.
            </p>
          </div>
          <div className="py-3 last:pb-1">
            <div className="text-[13px] font-bold text-ink">What happened instead</div>
            <p className="mt-0.5 text-[12.5px] text-ink-muted">
              Describe the issue without including confidential academic records.
            </p>
          </div>
        </div>
      </SurfaceCard>
    </PortalLayout>
  )
}
