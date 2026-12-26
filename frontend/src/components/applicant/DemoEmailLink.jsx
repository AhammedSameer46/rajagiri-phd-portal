import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDemoEmailLink } from '../../api/applicant'
import { Alert } from '../UI'

// With sample data no email is sent, so this shows the link it would contain.
// It shows nothing when the real API is in use. Change `refreshKey` to look the link up again.
export default function DemoEmailLink({ kind, email, refreshKey }) {
  const [link, setLink] = useState(null)

  useEffect(() => {
    let current = true
    getDemoEmailLink(kind, email).then((value) => {
      if (current) setLink(value)
    })
    return () => {
      current = false
    }
  }, [kind, email, refreshKey])

  if (!link) return null
  return (
    <Alert tone="warning">
      Demo mode: no email is sent.{' '}
      <Link to={link} className="inline-flex min-h-[44px] items-center font-bold underline sm:inline sm:min-h-0">
        Open the emailed link
      </Link>
    </Alert>
  )
}
