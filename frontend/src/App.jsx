import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import HomePage from './pages/HomePage'
import SignInPage from './pages/SignInPage'
import RegistrationPage from './pages/RegistrationPage'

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

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public & Applicant */}
        <Route path="/" element={<HomePage />} />
        <Route path="/sign-in" element={<SignInPage />} />
        <Route path="/registration" element={<RegistrationPage />} />
        <Route path="/registration/support" element={<HelpSupportPage role="applicant" />} />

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
      </Routes>
    </BrowserRouter>
  )
}
