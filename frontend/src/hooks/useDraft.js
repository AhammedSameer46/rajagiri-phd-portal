import { useCallback, useEffect, useRef, useState } from 'react'
import { saveDraft } from '../api/applicant'

const AUTOSAVE_MS = 30000

// Holds the form data and saves it: on request, and every 30 seconds while there are changes.
export function useDraft(applicationId, initialData, step) {
  const [data, setData] = useState(initialData)
  const [savedData, setSavedData] = useState(initialData)
  const [saveState, setSaveState] = useState({ status: 'idle' })
  const latest = useRef(initialData)
  const queue = useRef(Promise.resolve())
  const dirty = data !== savedData

  const update = useCallback((section, value) => {
    latest.current = { ...latest.current, [section]: value }
    setData(latest.current)
  }, [])

  // Saves run one at a time, so an older save can never overwrite a newer one.
  // Resolves to true if the save worked.
  const save = useCallback(
    (currentStep) => {
      const run = async () => {
        const snapshot = latest.current
        setSaveState({ status: 'saving' })
        try {
          await saveDraft(applicationId, { ...snapshot, current_step: currentStep })
          setSavedData(snapshot)
          setSaveState({ status: 'saved', at: new Date() })
          return true
        } catch (error) {
          setSaveState({ status: 'error', message: error.message })
          return false
        }
      }
      queue.current = queue.current.then(run)
      return queue.current
    },
    [applicationId],
  )

  const autosave = useRef(null)
  useEffect(() => {
    autosave.current = () => {
      if (dirty && saveState.status !== 'saving') save(step)
    }
  })
  useEffect(() => {
    const timer = setInterval(() => autosave.current(), AUTOSAVE_MS)
    return () => clearInterval(timer)
  }, [])

  return { data, update, save, dirty, saveState }
}
