import React, { useSyncExternalStore } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { getSession, subscribeToSession } from '../../api/applicantSession'
import PortalLayout from '../PortalLayout'
import { Alert, Button, SurfaceCard } from '../UI'

// Route guard: only a logged-in applicant can see the nested routes.
export function RequireApplicant() {
  const session = useSyncExternalStore(subscribeToSession, getSession)
  const location = useLocation()
  if (!session) {
    const from = location.pathname + location.search
    return <Navigate to="/applicant/login" replace state={{ from }} />
  }
  return <Outlet />
}

export function LoadingCard({ label = 'Loading…' }) {
  return (
    <SurfaceCard>
      <p role="status" className="py-6 text-center text-[13px] text-ink-muted">
        {label}
      </p>
    </SurfaceCard>
  )
}

// Page frame for the applicant area. Pass the result of useAsync as `request` to show its
// loading and error states; `children` may then be a function that receives the data.
export default function ApplicantShell({ breadcrumb, request, children }) {
  let content = children
  if (request?.error) {
    content = (
      <SurfaceCard>
        <Alert>{request.error.message}</Alert>
        <Button className="mt-4 w-full sm:w-auto" onClick={request.reload}>
          Try again
        </Button>
      </SurfaceCard>
    )
  } else if (request && !request.data) {
    content = <LoadingCard />
  } else if (typeof children === 'function') {
    content = children(request.data)
  }
  return (
    <PortalLayout role="applicant" breadcrumb={breadcrumb}>
      {content}
    </PortalLayout>
  )
}
