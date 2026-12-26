import React, { useCallback, useEffect, useRef, useState } from 'react'
import { getDocumentRequirements, submitApplication } from '../../../api/applicant'
import { useAsync } from '../../../hooks/useAsync'
import { focusFirstError } from '../../../hooks/useForm'
import { useDraft } from '../../../hooks/useDraft'
import { daysUntil, formatDate } from '../../../utils/applicant'
import {
  firstIncompleteStep,
  getStepErrors,
  requirementsFor,
  STEPS,
} from '../../../utils/applicationForm'
import Dialog from '../../Dialog'
import { Alert, Button, HeroBanner, SurfaceCard } from '../../UI'
import ApplicationSummary from '../ApplicationSummary'
import ContactStep from './ContactStep'
import DocumentUpload from './DocumentUpload'
import PersonalStep from './PersonalStep'
import QualificationsStep from './QualificationsStep'
import ResearchStep from './ResearchStep'
import StepProgress from './StepProgress'
import SubmissionSuccess from './SubmissionSuccess'
import UnsavedChangesGuard from './UnsavedChangesGuard'

const DEADLINE_WARNING_DAYS = 7

function DeadlineWarning({ admission }) {
  const days = admission ? daysUntil(admission.closes_on) : null
  if (days === null || days < 0 || days > DEADLINE_WARNING_DAYS) return null
  let when = `in ${days} days`
  if (days === 0) when = 'today'
  else if (days === 1) when = 'tomorrow'
  return (
    <Alert tone="warning">
      Applications close {when}, on {formatDate(admission.closes_on)}. Submit before then.
    </Alert>
  )
}

function SaveStatus({ saveState, dirty }) {
  let text = 'All changes saved'
  if (saveState.status === 'saving') text = 'Saving…'
  else if (dirty) text = 'You have unsaved changes'
  else if (saveState.at) {
    text = `Saved at ${saveState.at.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`
  }
  return (
    <span aria-live="polite" className="text-[12px] text-ink-muted">
      {text}
    </span>
  )
}

// The requirements for the selected batch, or null while they load.
function useRequirements(batchId, initialBatchId, initialRequirements) {
  const load = useCallback(
    async () => ({ batchId, items: batchId ? await getDocumentRequirements(batchId) : [] }),
    [batchId],
  )
  const request = useAsync(load)
  let requirements = null
  if (request.data?.batchId === batchId) requirements = request.data.items
  else if (batchId === initialBatchId) requirements = initialRequirements
  return { requirements, error: request.error, reload: request.reload }
}

export default function ApplicationForm({
  application,
  admissions,
  applications,
  options,
  profile,
  requirements: initialRequirements,
}) {
  const initialData = useRef({
    personal: application.personal,
    contact: application.contact,
    qualifications: application.qualifications,
    research: application.research,
  }).current
  const findAdmission = (id) => admissions.find((a) => a.id === id)

  // Resume at the saved step, unless an earlier step is incomplete.
  const [step, setStep] = useState(() =>
    Math.min(
      application.current_step || 1,
      firstIncompleteStep(
        getStepErrors(
          initialData,
          findAdmission(initialData.research.batch_id),
          application.documents,
          initialRequirements,
        ),
      ),
    ),
  )
  const { data, update, save, dirty, saveState } = useDraft(application.id, initialData, step)
  const [showErrors, setShowErrors] = useState(false)
  const [moving, setMoving] = useState(false)
  const [editingEntry, setEditingEntry] = useState(false)
  const [notice, setNotice] = useState('')
  const [documents, setDocuments] = useState(application.documents)
  const [uploading, setUploading] = useState(false)
  const [declared, setDeclared] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(null)

  const admission = findAdmission(data.research.batch_id)
  const {
    requirements,
    error: requirementsError,
    reload: reloadRequirements,
  } = useRequirements(data.research.batch_id, application.batch.id, initialRequirements)
  const stepErrors = getStepErrors(data, admission, documents, requirements)
  const furthest = firstIncompleteStep(stepErrors)
  const errors = showErrors ? stepErrors[step] || {} : {}

  const contentRef = useRef(null)
  const headingRef = useRef(null)
  const previousStep = useRef(step)
  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    headingRef.current?.focus({ preventScroll: true })
    window.scrollTo({ top: 0 })
  }, [step])

  const onEditingChange = useCallback((editing) => {
    setEditingEntry(editing)
    if (!editing) setNotice('')
  }, [])

  const goTo = async (target) => {
    if (moving || submitting) return
    if (uploading) {
      setNotice('Wait for the upload to finish.')
      return
    }
    if (editingEntry) {
      setNotice('Add or cancel the qualification you are editing first.')
      return
    }
    if (target > step && Object.keys(stepErrors[step] || {}).length) {
      setShowErrors(true)
      focusFirstError(contentRef.current)
      return
    }
    setMoving(true)
    const saved = await save(target)
    setMoving(false)
    // Going back is always allowed, because unsaved data stays in the form.
    if (saved || target < step) {
      setStep(target)
      setShowErrors(false)
      setNotice('')
    }
  }

  const askToSubmit = () => {
    if (!declared) {
      setShowErrors(true)
      focusFirstError(contentRef.current)
      return
    }
    setNotice('')
    setConfirming(true)
  }

  const submit = async () => {
    setSubmitting(true)
    try {
      if (await save(step)) {
        setSubmitted(await submitApplication(application.id, { declarationAccepted: true }))
      }
    } catch (error) {
      setNotice(error.message)
    } finally {
      setSubmitting(false)
      setConfirming(false)
    }
  }

  if (submitted) {
    return (
      <>
        <StepProgress current={7} furthest={7} />
        <SubmissionSuccess application={submitted} />
      </>
    )
  }

  let leaveMessage = 'You have changes that have not been saved.'
  if (uploading) leaveMessage = 'A document is still uploading and may be lost.'
  else if (editingEntry) {
    leaveMessage = 'The qualification you are editing has not been added yet and will be lost.'
  }

  const declarationError = showErrors && step === 6 && !declared

  const section = (name) => ({
    value: data[name],
    errors,
    options,
    onChange: (value) => update(name, value),
  })

  return (
    <>
      <HeroBanner
        eyebrow="PHD APPLICATION"
        title={admission ? admission.name : 'Application'}
        subtitle={admission && `Academic year ${admission.academic_year_name}`}
      />
      <DeadlineWarning admission={admission} />
      <StepProgress current={step} furthest={furthest} onSelect={goTo} />

      <SurfaceCard>
        <div ref={contentRef}>
          <h2
            ref={headingRef}
            tabIndex={-1}
            className="text-[17px] font-bold text-ink focus:outline-none"
          >
            {STEPS[step - 1].label}
          </h2>
          {step <= 4 && <p className="mt-1 text-[12px] text-ink-muted">* Required</p>}
          <div className="mt-4">
            {step === 1 && <PersonalStep {...section('personal')} />}
            {step === 2 && <ContactStep {...section('contact')} email={profile.email} />}
            {step === 3 && (
              <QualificationsStep {...section('qualifications')} onEditingChange={onEditingChange} />
            )}
            {step === 4 && (
              <ResearchStep
                {...section('research')}
                admissions={admissions}
                usedBatchIds={applications
                  .filter((a) => a.id !== application.id)
                  .map((a) => a.batch.id)}
              />
            )}
            {step === 5 && requirementsError && !requirements && (
              <div>
                <Alert>{requirementsError.message}</Alert>
                <Button className="mt-3 w-full sm:w-auto" onClick={reloadRequirements}>
                  Try again
                </Button>
              </div>
            )}
            {step === 5 && !requirementsError && !requirements && (
              <p role="status" className="text-[13px] text-ink-muted">
                Loading the document list…
              </p>
            )}
            {step === 5 && requirements && (
              <DocumentUpload
                applicationId={application.id}
                requirements={requirementsFor(requirements, data.research.study_mode)}
                documents={documents}
                onDocumentsChange={setDocuments}
                onBusyChange={setUploading}
                error={errors.documents}
              />
            )}
            {step === 6 && (
              <div className="space-y-5">
                <ApplicationSummary
                  applicationId={application.id}
                  data={data}
                  documents={documents}
                  requirements={requirements || []}
                  admissions={admissions}
                  options={options}
                  email={profile.email}
                  onEdit={goTo}
                />
                <div
                  className={`rounded-xl border bg-white p-4 ${
                    declarationError ? 'border-red-700' : 'border-mint-300'
                  }`}
                >
                  <label className="flex items-start gap-3 text-[13px] text-ink">
                    <input
                      type="checkbox"
                      checked={declared}
                      onChange={(e) => setDeclared(e.target.checked)}
                      aria-invalid={declarationError || undefined}
                      aria-describedby={declarationError ? 'declaration-error' : undefined}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-teal-800 sm:h-4 sm:w-4"
                    />
                    I declare that the information and documents in this application are true and
                    complete to the best of my knowledge.
                  </label>
                  {declarationError && (
                    <p id="declaration-error" className="mt-2 text-[12px] font-medium text-red-700">
                      Accept the declaration to submit your application.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {notice && <Alert className="mt-4">{notice}</Alert>}
        {saveState.status === 'error' && (
          <Alert className="mt-4">Your draft was not saved. {saveState.message}</Alert>
        )}

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-[#dbeae6] pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 text-center sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:text-left">
            <Button variant="secondary" onClick={() => save(step)} disabled={saveState.status === 'saving'}>
              Save draft
            </Button>
            <SaveStatus saveState={saveState} dirty={dirty} />
          </div>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:gap-2.5">
            {step > 1 && (
              <Button
                variant="secondary"
                onClick={() => goTo(step - 1)}
                disabled={moving}
              >
                Previous
              </Button>
            )}
            {step < 6 && (
              <Button onClick={() => goTo(step + 1)} disabled={moving}>
                {moving ? 'Saving…' : 'Next'}
              </Button>
            )}
            {step === 6 && (
              <Button onClick={askToSubmit} disabled={moving}>
                Submit application
              </Button>
            )}
          </div>
        </div>
      </SurfaceCard>

      {confirming && (
        <Dialog
          title="Submit your application?"
          onClose={() => !submitting && setConfirming(false)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setConfirming(false)} disabled={submitting}>
                Go back
              </Button>
              <Button onClick={submit} disabled={submitting}>
                {submitting ? 'Submitting…' : 'Yes, submit'}
              </Button>
            </>
          }
        >
          You cannot change your details or documents after you submit.
        </Dialog>
      )}

      <UnsavedChangesGuard
        when={dirty || editingEntry || uploading}
        message={leaveMessage}
        onSave={editingEntry || uploading ? undefined : () => save(step)}
      />
    </>
  )
}
