import React, { useCallback } from 'react'
import { useParams } from 'react-router-dom'
import {
  getApplication,
  getApplications,
  getDocumentRequirements,
  getFormOptions,
  getOpenAdmissions,
  getProfile,
} from '../../api/applicant'
import ApplicantShell from '../../components/applicant/ApplicantShell'
import ApplicationDetails from '../../components/applicant/ApplicationDetails'
import ApplicationForm from '../../components/applicant/form/ApplicationForm'
import { useAsync } from '../../hooks/useAsync'
import { getWindowStatus } from '../../utils/applicant'

function Application({ id }) {
  const load = useCallback(async () => {
    const [application, applications, admissions, options, profile] = await Promise.all([
      getApplication(id),
      getApplications(),
      getOpenAdmissions(),
      getFormOptions(),
      getProfile(),
    ])
    const requirements = await getDocumentRequirements(application.batch.id)
    return { application, applications, admissions, options, profile, requirements }
  }, [id])
  const request = useAsync(load)

  return (
    <ApplicantShell breadcrumb="Application" request={request}>
      {(data) =>
        data.application.status === 'DRAFT' && getWindowStatus(data.application.batch) === 'OPEN' ? (
          <ApplicationForm {...data} />
        ) : (
          <ApplicationDetails {...data} />
        )
      }
    </ApplicantShell>
  )
}

export default function ApplicationPage() {
  const { id } = useParams()
  return <Application key={id} id={id} />
}
