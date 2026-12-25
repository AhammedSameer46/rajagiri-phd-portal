import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { logout } from '../../api/applicant'

// Logout is a route, so the form's unsaved-changes warning also covers it.
export default function LogoutPage() {
  const navigate = useNavigate()
  useEffect(() => {
    logout()
    navigate('/applicant/login', { replace: true, state: { notice: 'You have been logged out.' } })
  }, [navigate])
  return null
}
