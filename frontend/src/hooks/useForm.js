import { useRef, useState } from 'react'

export function focusFirstError(container) {
  // Wait for the error state to reach the page before looking for it.
  setTimeout(() => container?.querySelector('[aria-invalid="true"]')?.focus(), 0)
}

// State for a small form. `validate(values)` returns { field: message }.
// `onSubmit(values)` may throw an ApiError, whose messages are then shown.
export function useForm({ initialValues, validate, onSubmit }) {
  const [values, setValues] = useState(initialValues)
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef(null)

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (e) => {
      const { value } = e.target
      setValues((current) => ({ ...current, [name]: value }))
      setErrors((current) => ({ ...current, [name]: '' }))
    },
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return
    setFormError(null)
    const found = validate(values)
    setErrors(found)
    if (Object.values(found).some(Boolean)) {
      focusFirstError(formRef.current)
      return
    }
    setSubmitting(true)
    try {
      await onSubmit(values)
    } catch (error) {
      setErrors(error.fieldErrors || {})
      setFormError(error)
      focusFirstError(formRef.current)
    } finally {
      setSubmitting(false)
    }
  }

  return {
    values,
    field,
    formError,
    submitting,
    formProps: { ref: formRef, onSubmit: handleSubmit, noValidate: true },
  }
}
