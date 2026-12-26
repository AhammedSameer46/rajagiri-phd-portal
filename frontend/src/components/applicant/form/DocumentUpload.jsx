import React, { useEffect, useRef, useState } from 'react'
import { removeDocument, uploadDocument } from '../../../api/applicant'
import { formatFileSize } from '../../../utils/applicant'
import { fileError } from '../../../utils/applicationForm'
import Dialog from '../../Dialog'
import { Alert, Button, DataTable, StatusBadge } from '../../UI'
import DocumentPreview from '../DocumentPreview'

const ACTION =
  'inline-flex min-h-[44px] items-center rounded text-[12px] font-semibold text-[#135455] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 sm:min-h-0'

function FileButton({ requirement, label, onSelect }) {
  const inputRef = useRef(null)
  return (
    <>
      <button
        type="button"
        className={ACTION}
        aria-label={`${label} ${requirement.name}`}
        onClick={() => inputRef.current.click()}
      >
        {label}
      </button>
      <input
        ref={inputRef}
        type="file"
        aria-label={`File for ${requirement.name}`}
        tabIndex={-1}
        className="hidden"
        accept={requirement.accepted_extensions.join(',')}
        onChange={(e) => {
          const file = e.target.files[0]
          e.target.value = '' // Lets the same file be chosen again after an error.
          if (file) onSelect(file)
        }}
      />
    </>
  )
}

function DocumentStatus({ document, upload }) {
  return (
    <div className="space-y-1 sm:min-w-[150px]">
      {upload?.progress !== undefined ? (
        <>
          <span className="text-[12px] text-ink-muted">Uploading {upload.progress}%</span>
          <div
            role="progressbar"
            aria-label="Upload progress"
            aria-valuenow={upload.progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="h-1.5 overflow-hidden rounded-full bg-mint-200"
          >
            <div
              className="h-full rounded-full bg-teal-700 transition-all"
              style={{ width: `${upload.progress}%` }}
            />
          </div>
        </>
      ) : (
        <>
          <StatusBadge tone={document ? 'green' : 'neutral'}>
            {document ? 'Uploaded' : 'Not uploaded'}
          </StatusBadge>
          {document && (
            <p className="break-all text-[12px] text-ink-muted">
              {document.file_name} ({formatFileSize(document.size)})
            </p>
          )}
        </>
      )}
      {upload?.error && (
        <p role="alert" className="text-[12px] font-medium text-red-700">
          {upload.error}
        </p>
      )}
    </div>
  )
}

// Upload table for a list of requirements from the API. Files are uploaded as soon as they
// are chosen. `onDocumentsChange` receives an updater function, like a state setter.
export default function DocumentUpload({
  applicationId,
  requirements,
  documents,
  onDocumentsChange,
  onBusyChange,
  error,
}) {
  const [uploads, setUploads] = useState({}) // requirement id -> { progress } or { error }
  const [previewing, setPreviewing] = useState(null)
  const [removing, setRemoving] = useState(null)
  const [removeState, setRemoveState] = useState({ busy: false, error: '' })

  const busy = Object.values(uploads).some((u) => u?.progress !== undefined)
  useEffect(() => {
    onBusyChange(busy)
    return () => onBusyChange(false)
  }, [busy, onBusyChange])

  const setUpload = (id, value) => setUploads((current) => ({ ...current, [id]: value }))

  const upload = async (requirement, file) => {
    const problem = fileError(file, requirement)
    if (problem) {
      setUpload(requirement.id, { error: problem })
      return
    }
    setUpload(requirement.id, { progress: 0 })
    try {
      const document = await uploadDocument(applicationId, requirement.id, file, {
        onProgress: (progress) => setUpload(requirement.id, { progress }),
      })
      onDocumentsChange((current) => [
        ...current.filter((d) => d.requirement_id !== requirement.id),
        document,
      ])
      setUpload(requirement.id, undefined)
    } catch (e) {
      setUpload(requirement.id, { error: `Upload failed. ${e.message}` })
    }
  }

  const remove = async () => {
    setRemoveState({ busy: true, error: '' })
    try {
      await removeDocument(applicationId, removing.id)
      onDocumentsChange((current) => current.filter((d) => d.id !== removing.id))
      setRemoving(null)
      setRemoveState({ busy: false, error: '' })
    } catch (e) {
      setRemoveState({ busy: false, error: e.message })
    }
  }

  const rows = requirements.map((requirement) => ({
    requirement,
    document: documents.find((d) => d.requirement_id === requirement.id),
    upload: uploads[requirement.id],
  }))

  return (
    <div className="space-y-4">
      {error && <Alert>{error}</Alert>}
      <DataTable
        stacked
        label="Documents"
        emptyText="No documents are needed for this application."
        rows={rows}
        columns={[
          {
            label: 'Document',
            render: ({ requirement }) => (
              <>
                <div className="font-semibold text-ink">{requirement.name}</div>
                <p className="text-[12px] text-ink-muted">
                  {requirement.description} {requirement.accepted_extensions.join(', ')}, up to{' '}
                  {requirement.max_size_mb} MB
                </p>
              </>
            ),
          },
          {
            label: 'Requirement',
            render: ({ requirement }) => (
              <StatusBadge tone={requirement.mandatory ? 'amber' : 'neutral'}>
                {requirement.mandatory ? 'Mandatory' : 'Optional'}
              </StatusBadge>
            ),
          },
          {
            label: 'Status',
            render: (row) => <DocumentStatus document={row.document} upload={row.upload} />,
          },
          {
            label: 'Action',
            render: ({ requirement, document, upload: state }) =>
              state?.progress !== undefined ? null : (
                <div className="flex flex-wrap gap-x-3 sm:gap-y-1.5">
                  {document && (
                    <button
                      type="button"
                      className={ACTION}
                      aria-label={`Preview ${requirement.name}`}
                      onClick={() => setPreviewing(document)}
                    >
                      Preview
                    </button>
                  )}
                  <FileButton
                    requirement={requirement}
                    label={document ? 'Replace' : 'Upload'}
                    onSelect={(file) => upload(requirement, file)}
                  />
                  {document && (
                    <button
                      type="button"
                      className={ACTION}
                      aria-label={`Remove ${requirement.name}`}
                      onClick={() => setRemoving(document)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              ),
          },
        ]}
      />

      {previewing && (
        <DocumentPreview
          applicationId={applicationId}
          document={previewing}
          onClose={() => setPreviewing(null)}
        />
      )}
      {removing && (
        <Dialog
          title="Remove document?"
          onClose={() => !removeState.busy && setRemoving(null)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setRemoving(null)} disabled={removeState.busy}>
                Keep
              </Button>
              <Button variant="danger" onClick={remove} disabled={removeState.busy}>
                {removeState.busy ? 'Removing…' : 'Remove'}
              </Button>
            </>
          }
        >
          <span className="break-all">{removing.file_name}</span> will be removed from your
          application.
          {removeState.error && <Alert className="mt-3">{removeState.error}</Alert>}
        </Dialog>
      )}
    </div>
  )
}
