import { useCallback, useEffect, useState } from 'react'

// Loads data when the component mounts. `load` must be a stable function: declare it
// outside the component or wrap it in useCallback.
export function useAsync(load) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let current = true
    setState((previous) => ({ ...previous, error: null, loading: true }))
    load().then(
      (data) => current && setState({ data, error: null, loading: false }),
      (error) => current && setState({ data: null, error, loading: false }),
    )
    return () => {
      current = false
    }
  }, [load, attempt])

  const reload = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, reload }
}
