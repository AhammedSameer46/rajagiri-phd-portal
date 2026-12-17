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

      <div className="grid gap-5 lg:grid-cols-2">
        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Technical support</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">Unable to sign in?</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Use the password recovery option or contact institutional IT.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Upload not working?</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Share the document type, time and error message. Do not share passwords.
              </p>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard>
          <h2 className="text-[17px] font-bold text-[#102E2F]">Academic support</h2>
          <div className="mt-3 divide-y divide-[#dbeae6]">
            <div className="py-3 first:pt-1">
              <div className="text-[13px] font-bold text-[#133334]">
                Deadlines and requirements
              </div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Contact the Doctoral Centre about official due dates or document requirements.
              </p>
            </div>
            <div className="py-3 last:pb-1">
              <div className="text-[13px] font-bold text-[#133334]">Research feedback</div>
              <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
                Contact your assigned guide for academic guidance.
              </p>
            </div>
          </div>
        </SurfaceCard>
      </div>

      <SurfaceCard>
        <h2 className="text-[17px] font-bold text-[#102E2F]">Before contacting support</h2>
        <p className="mt-1 text-[12.5px] text-[#5B7778]">
          Include enough detail to help the right team respond.
        </p>

        <div className="mt-3 divide-y divide-[#dbeae6]">
          <div className="py-3">
            <div className="text-[13px] font-bold text-[#133334]">What you were trying to do</div>
            <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
              Include the screen or task and when the issue occurred.
            </p>
          </div>
          <div className="py-3 last:pb-1">
            <div className="text-[13px] font-bold text-[#133334]">What happened instead</div>
            <p className="mt-0.5 text-[12.5px] text-[#5B7778]">
              Describe the issue without including confidential academic records.
            </p>
          </div>
        </div>
      </SurfaceCard>
    </PortalLayout>
  )
}
