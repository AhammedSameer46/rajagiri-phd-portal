import React from 'react'
import ApplicationListPage from '../../components/applicant/ApplicationListPage'

export default function ApplicationHistoryPage() {
  return (
    <ApplicationListPage
      title="Application History"
      subtitle="See what has happened to each application, and when."
      showTimeline
    />
  )
}
