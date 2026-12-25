export const ROLE_WORKSPACES = [
  { key: 'home', label: 'Portal Home', path: '/' },
  { key: 'sign-in', label: 'Sign In', path: '/sign-in' },
  { key: 'applicant', label: 'Applicant', path: '/applicant' },
  { key: 'scholar', label: 'Scholar', path: '/scholar' },
  { key: 'guide', label: 'Research guide', path: '/guide' },
  { key: 'centre', label: 'Centre administrator', path: '/centre' },
  { key: 'coordinator', label: 'Department coordinator', path: '/coordinator' },
  { key: 'approver', label: 'Authorised approver', path: '/approver' },
  { key: 'it-admin', label: 'IT administrator', path: '/it-admin' },
]

export const ROLE_NAV = {
  applicant: {
    roleTitle: 'APPLICANT',
    rolePill: 'Applicant',
    showNotifications: true,
    notificationsPath: '/applicant/notifications',
    hideWorkspaceSwitcher: true,
    items: [
      { label: 'Dashboard', path: '/applicant', icon: 'grid', end: true },
      { label: 'My Profile', path: '/applicant/profile', icon: 'user' },
      { label: 'Open Admissions', path: '/applicant/admissions', icon: 'calendar' },
      { label: 'My Applications', path: '/applicant/applications', icon: 'file-text' },
      { label: 'Academic Qualifications', path: '/applicant/qualifications', icon: 'graduation' },
      { label: 'My Documents', path: '/applicant/documents', icon: 'folder' },
      { label: 'Application History', path: '/applicant/history', icon: 'history' },
      { label: 'Notifications', path: '/applicant/notifications', icon: 'bell' },
      { label: 'Security', path: '/applicant/security', icon: 'shield' },
    ],
    footerItem: { label: 'Logout', path: '/applicant/logout', icon: 'logout' },
  },
  // Public admissions support page, for visitors who are not logged in.
  'applicant-guest': {
    roleTitle: 'APPLICANT',
    rolePill: 'Applicant',
    showNotifications: false,
    items: [
      { label: 'Create account', path: '/applicant/register', icon: 'file-text' },
      { label: 'Applicant login', path: '/applicant/login', icon: 'user' },
    ],
    footerItem: { label: 'Admissions support', path: '/registration/support', icon: 'help' },
  },
  scholar: {
    roleTitle: 'SCHOLAR',
    rolePill: 'Scholar',
    showNotifications: true,
    items: [
      { label: 'Overview', path: '/scholar', icon: 'grid', end: true },
      { label: 'My profile', path: '/scholar/profile', icon: 'user' },
      { label: 'Coursework & LMS', path: '/scholar/coursework', icon: 'book-open' },
      { label: 'Research progress', path: '/scholar/research-progress', icon: 'trending-up' },
      { label: 'Documents', path: '/scholar/documents', icon: 'file-text' },
      { label: 'Calendar & alerts', path: '/scholar/calendar', icon: 'calendar' },
      { label: 'Research resources', path: '/scholar/resources', icon: 'book' },
    ],
    footerItem: { label: 'Help & support', path: '/scholar/help', icon: 'help' },
  },
  guide: {
    roleTitle: 'RESEARCH GUIDE',
    rolePill: 'Research guide',
    showNotifications: true,
    items: [
      { label: 'Overview', path: '/guide', icon: 'grid', end: true },
      { label: 'My scholars', path: '/guide/scholars', icon: 'users' },
      { label: 'Progress reviews', path: '/guide/reviews', icon: 'check' },
      { label: 'Submissions', path: '/guide/submissions', icon: 'file-text' },
      { label: 'Meeting notes', path: '/guide/meetings', icon: 'calendar' },
      { label: 'Milestones', path: '/guide/milestones', icon: 'flag' },
    ],
    footerItem: { label: 'Help & support', path: '/guide/help', icon: 'help' },
  },
  centre: {
    roleTitle: 'CENTRE\nADMINISTRATOR',
    rolePill: 'Centre administrator',
    showNotifications: true,
    items: [
      { label: 'Overview', path: '/centre', icon: 'grid', end: true },
      { label: 'Scholars & guides', path: '/centre/scholars-guides', icon: 'users' },
      { label: 'Verification queue', path: '/centre/verification', icon: 'check' },
      { label: 'Calendar & notices', path: '/centre/calendar', icon: 'calendar' },
      { label: 'Fees & fellowship', path: '/centre/fees', icon: 'wallet' },
      { label: 'Reports & analytics', path: '/centre/reports', icon: 'trending-up' },
    ],
    footerItem: { label: 'Help & support', path: '/centre/help', icon: 'help' },
  },
  coordinator: {
    roleTitle: 'DEPARTMENT\nCOORDINATOR',
    rolePill: 'Department coordinator',
    showNotifications: true,
    items: [
      { label: 'Overview', path: '/coordinator', icon: 'grid', end: true },
    ],
    footerItem: { label: 'Help & support', path: '/coordinator/help', icon: 'help' },
  },
  approver: {
    roleTitle: 'AUTHORISED\nAPPROVER',
    rolePill: 'Authorised approver',
    showNotifications: true,
    items: [
      { label: 'Overview', path: '/approver', icon: 'grid', end: true },
    ],
    footerItem: { label: 'Help & support', path: '/approver/help', icon: 'help' },
  },
  'it-admin': {
    roleTitle: 'IT ADMINISTRATOR',
    rolePill: 'IT administrator',
    showNotifications: true,
    items: [
      { label: 'Overview', path: '/it-admin', icon: 'grid', end: true },
    ],
    footerItem: { label: 'Help & support', path: '/it-admin/help', icon: 'help' },
  },
}
