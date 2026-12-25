import React, { useEffect, useState } from 'react'
import { useBlocker } from 'react-router-dom'
import { Button } from '../../UI'
import Dialog from '../../Dialog'

// Warns before leaving the page with unsaved work. `onSave` resolves to true if saving worked.
export default function UnsavedChangesGuard({ when, message, onSave }) {
  const [saving, setSaving] = useState(false)
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && currentLocation.pathname !== nextLocation.pathname,
  )

  // Covers closing the tab and reloading, where the browser shows its own message.
  useEffect(() => {
    if (!when) return undefined
    const warn = (e) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [when])

  if (blocker.state !== 'blocked') return null

  const saveAndLeave = async () => {
    setSaving(true)
    const saved = await onSave()
    setSaving(false)
    if (saved) blocker.proceed()
    else blocker.reset()
  }

  return (
    <Dialog
      title="Leave this page?"
      onClose={() => blocker.reset()}
      actions={
        <>
          <Button variant="secondary" onClick={() => blocker.reset()} disabled={saving}>
            Stay
          </Button>
          <Button variant="secondary" onClick={() => blocker.proceed()} disabled={saving}>
            Leave without saving
          </Button>
          {onSave && (
            <Button onClick={saveAndLeave} disabled={saving}>
              {saving ? 'Saving…' : 'Save draft and leave'}
            </Button>
          )}
        </>
      }
    >
      {message}
    </Dialog>
  )
}
