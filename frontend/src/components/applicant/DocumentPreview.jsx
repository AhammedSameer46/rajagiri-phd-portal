import React, { useEffect, useState } from 'react'
import { getDocumentFile } from '../../api/applicant'
import Dialog from '../Dialog'
import { Alert, Button } from '../UI'

export default function DocumentPreview({ applicationId, document, onClose }) {
  const [state, setState] = useState({ url: null, error: '' })

  useEffect(() => {
    let current = true
    let url = null
    getDocumentFile(applicationId, document.id).then(
      (blob) => {
        if (!current) return
        url = URL.createObjectURL(blob)
        setState({ url, error: '' })
      },
      (error) => current && setState({ url: null, error: error.message }),
    )
    return () => {
      current = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [applicationId, document.id])

  const isImage = document.content_type.startsWith('image/')
  return (
    <Dialog
      wide
      title={document.file_name}
      onClose={onClose}
      actions={
        <>
          {state.url && (
            <a
              href={state.url}
              target="_blank"
              rel="noreferrer"
              className="rounded-lg border border-mint-300 px-4 py-2 text-center text-[12.5px] font-semibold text-teal-900 hover:bg-mint-100"
            >
              Open in new tab
            </a>
          )}
          <Button onClick={onClose}>Close</Button>
        </>
      }
    >
      {state.error && <Alert>{state.error}</Alert>}
      {!state.url && !state.error && <p role="status">Loading preview…</p>}
      {state.url &&
        (isImage ? (
          <img
            src={state.url}
            alt={document.file_name}
            className="mx-auto max-h-[60vh] max-w-full object-contain"
          />
        ) : (
          <iframe
            src={state.url}
            title={document.file_name}
            className="h-[60vh] w-full rounded-lg border border-mint-300"
          />
        ))}
    </Dialog>
  )
}
