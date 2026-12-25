import React, { lazy, Suspense } from 'react'
import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
  RouterProvider,
} from 'react-router-dom'

import HomePage from './pages/HomePage'
import SignInPage from './pages/SignInPage'

import RegisterPage from './pages/applicant/RegisterPage'
import LoginPage from './pages/applicant/LoginPage'
import VerifyEmailPage from './pages/applicant/VerifyEmailPage'
import ForgotPasswordPage from './pages/applicant/ForgotPasswordPage'
import ResetPasswordPage from './pages/applicant/ResetPasswordPage'
import ActivateAccountPage from './pages/applicant/ActivateAccountPage'
import LogoutPage from './pages/applicant/LogoutPage'
import ApplicantDashboardPage from './pages/applicant/ApplicantDashboardPage'
import OpenAdmissionsPage from './pages/applicant/OpenAdmissionsPage'
import MyApplicationsPage from './pages/applicant/MyApplicationsPage'
import ApplicationHistoryPage from './pages/applicant/ApplicationHistoryPage'
import ApplicantPlaceholderPage from './pages/applicant/ApplicantPlaceholderPage'
import ApplicantShell, { LoadingCard, RequireApplicant } from './components/applicant/ApplicantShell'

import ScholarDashboardPage from './pages/ScholarDashboardPage'
import ScholarProfilePage from './pages/ScholarProfilePage'
import ScholarCourseworkPage from './pages/ScholarCourseworkPage'
import ScholarResearchProgressPage from './pages/ScholarResearchProgressPage'
import ScholarDocumentsPage from './pages/ScholarDocumentsPage'
import ScholarCalendarPage from './pages/ScholarCalendarPage'
import ResearchResourcesPage from './pages/ResearchResourcesPage'

import GuideDashboardPage from './pages/GuideDashboardPage'
import GuideScholarsPage from './pages/GuideScholarsPage'
import GuideScholarProfilePage from './pages/GuideScholarProfilePage'
import GuideProgressReviewsPage from './pages/GuideProgressReviewsPage'
import GuideDetailedReviewPage from './pages/GuideDetailedReviewPage'
import GuideSubmissionsPage from './pages/GuideSubmissionsPage'
import GuideMeetingNotesPage from './pages/GuideMeetingNotesPage'
import GuideMilestonesPage from './pages/GuideMilestonesPage'

import CentreDashboardPage from './pages/CentreDashboardPage'
import CentreScholarsGuidesPage from './pages/CentreScholarsGuidesPage'
import CentreVerificationPage from './pages/CentreVerificationPage'
import CentreCalendarNoticesPage from './pages/CentreCalendarNoticesPage'
import CentreFeesPage from './pages/CentreFeesPage'
import CentreReportsPage from './pages/CentreReportsPage'

import CoordinatorDashboardPage from './pages/CoordinatorDashboardPage'
import ApproverDashboardPage from './pages/ApproverDashboardPage'
import ItAdminDashboardPage from './pages/ItAdminDashboardPage'
import HelpSupportPage from './pages/HelpSupportPage'

// The application form is large, so it is downloaded only when it is opened.
const ApplicationPage = lazy(() => import('./pages/applicant/ApplicationPage'))

// A data router is needed for the application form's unsaved-changes warning (useBlocker).
const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      {/* Public & Applicant */}
      <Route path="/" element={<HomePage />} />
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/registration" element={<Navigate to="/applicant/register" replace />} />
      <Route path="/registration/support" element={<HelpSupportPage role="applicant-guest" />} />

      {/* Applicant account (separate from the institutional sign-in) */}
      <Route path="/applicant/register" element={<RegisterPage />} />
      <Route path="/applicant/login" element={<LoginPage />} />
      <Route path="/applicant/verify-email" element={<VerifyEmailPage />} />
      <Route path="/applicant/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/applicant/reset-password" element={<ResetPasswordPage />} />
      <Route path="/activate-account" element={<ActivateAccountPage />} />
      <Route path="/applicant/logout" element={<LogoutPage />} />

      {/* Applicant area (login required) */}
      <Route element={<RequireApplicant />}>
        <Route path="/applicant" element={<ApplicantDashboardPage />} />
        <Route
          path="/applicant/profile"
          element={
            <ApplicantPlaceholderPage title="My Profile" description="Your personal and contact details." />
          }
        />
        <Route path="/applicant/admissions" element={<OpenAdmissionsPage />} />
        <Route
          path="/applicant/applications/:id"
          element={
            <Suspense
              fallback={
                <ApplicantShell breadcrumb="Application">
                  <LoadingCard />
                </ApplicantShell>
              }
            >
              <ApplicationPage />
            </Suspense>
          }
        />
        <Route path="/applicant/applications" element={<MyApplicationsPage />} />
        <Route
          path="/applicant/qualifications"
          element={
            <ApplicantPlaceholderPage title="Academic Qualifications" description="Your degrees and grades." />
          }
        />
        <Route
          path="/applicant/documents"
          element={
            <ApplicantPlaceholderPage title="My Documents" description="The files you have uploaded." />
          }
        />
        <Route path="/applicant/history" element={<ApplicationHistoryPage />} />
        <Route
          path="/applicant/notifications"
          element={
            <ApplicantPlaceholderPage title="Notifications" description="Updates about your applications." />
          }
        />
        <Route
          path="/applicant/security"
          element={
            <ApplicantPlaceholderPage title="Security" description="Your password and account security." />
          }
        />
      </Route>

      {/* Scholar */}
      <Route path="/scholar" element={<ScholarDashboardPage />} />
      <Route path="/scholar/profile" element={<ScholarProfilePage />} />
      <Route path="/scholar/coursework" element={<ScholarCourseworkPage />} />
      <Route path="/scholar/research-progress" element={<ScholarResearchProgressPage />} />
      <Route path="/scholar/documents" element={<ScholarDocumentsPage />} />
      <Route path="/scholar/calendar" element={<ScholarCalendarPage />} />
      <Route path="/scholar/resources" element={<ResearchResourcesPage />} />
      <Route path="/scholar/help" element={<HelpSupportPage role="scholar" />} />

      {/* Research Guide */}
      <Route path="/guide" element={<GuideDashboardPage />} />
      <Route path="/guide/scholars" element={<GuideScholarsPage />} />
      <Route path="/guide/scholars/:id" element={<GuideScholarProfilePage />} />
      <Route path="/guide/reviews" element={<GuideProgressReviewsPage />} />
      <Route path="/guide/reviews/:id" element={<GuideDetailedReviewPage />} />
      <Route path="/guide/submissions" element={<GuideSubmissionsPage />} />
      <Route path="/guide/meetings" element={<GuideMeetingNotesPage />} />
      <Route path="/guide/milestones" element={<GuideMilestonesPage />} />
      <Route path="/guide/help" element={<HelpSupportPage role="guide" />} />

      {/* Doctoral Centre Administrator */}
      <Route path="/centre" element={<CentreDashboardPage />} />
      <Route path="/centre/scholars-guides" element={<CentreScholarsGuidesPage />} />
      <Route path="/centre/verification" element={<CentreVerificationPage />} />
      <Route path="/centre/calendar" element={<CentreCalendarNoticesPage />} />
      <Route path="/centre/fees" element={<CentreFeesPage />} />
      <Route path="/centre/reports" element={<CentreReportsPage />} />
      <Route path="/centre/help" element={<HelpSupportPage role="centre" />} />

      {/* Department Coordinator, Authorised Approver, IT Administrator */}
      <Route path="/coordinator" element={<CoordinatorDashboardPage />} />
      <Route path="/coordinator/help" element={<HelpSupportPage role="coordinator" />} />
      <Route path="/approver" element={<ApproverDashboardPage />} />
      <Route path="/approver/help" element={<HelpSupportPage role="approver" />} />
      <Route path="/it-admin" element={<ItAdminDashboardPage />} />
      <Route path="/it-admin/help" element={<HelpSupportPage role="it-admin" />} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </>,
  ),
)

export default function App() {
  return <RouterProvider router={router} />
}
