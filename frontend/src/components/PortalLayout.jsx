import React, { useState, useRef, useEffect } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  LayoutGrid,
  User,
  BookOpen,
  TrendingUp,
  FileText,
  Calendar,
  Book,
  HelpCircle,
  Users,
  Check,
  Flag,
  Wallet,
  Bell,
  Folder,
  GraduationCap,
  History,
  LogOut,
  ShieldCheck,
  PanelLeft,
  Menu,
  X,
} from 'lucide-react'
import { ROLE_NAV, ROLE_WORKSPACES } from '../data/navigation'
import rcssEmblem from '../assets/rcss-emblem.png'

const ICONS = {
  grid: LayoutGrid,
  user: User,
  'book-open': BookOpen,
  'trending-up': TrendingUp,
  'file-text': FileText,
  calendar: Calendar,
  book: Book,
  help: HelpCircle,
  users: Users,
  check: Check,
  flag: Flag,
  wallet: Wallet,
  bell: Bell,
  folder: Folder,
  graduation: GraduationCap,
  history: History,
  logout: LogOut,
  shield: ShieldCheck,
}

export default function PortalLayout({ role = 'scholar', breadcrumb = 'Overview', children }) {
  const navConfig = ROLE_NAV[role] || ROLE_NAV.scholar
  const [roleMenuOpen, setRoleMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const menuRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setRoleMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const renderNavItem = (item) => {
    const Icon = ICONS[item.icon] || LayoutGrid
    return (
      <NavLink
        key={item.path}
        to={item.path}
        end={item.end}
        onClick={() => setMobileNavOpen(false)}
        className={({ isActive }) =>
          `flex items-center gap-2.5 rounded-lg px-3 py-2 text-[12.5px] font-medium transition ${
            isActive
              ? 'border border-white/15 bg-[#2A5D5E]/90 text-white shadow-sm'
              : 'text-white/80 hover:bg-white/10 hover:text-white'
          }`
        }
      >
        <Icon className="h-4 w-4 shrink-0 opacity-90" />
        <span>{item.label}</span>
      </NavLink>
    )
  }

  const sidebarContent = (
    <>
      <div className="px-4 pt-4">
        <div className="border-b border-white/10 pb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-offset-4 focus-visible:ring-offset-teal-950"
            title="Rajagiri PhD Portal Home"
          >
            <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-white">
              <img
                src={rcssEmblem}
                alt="Rajagiri College of Social Sciences emblem"
                className="h-full w-full object-contain"
              />
            </span>
            <span className="leading-tight">
              <span className="block text-[15px] font-semibold text-white">RCSS</span>
              <span className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">
                Doctoral Centre
              </span>
            </span>
          </Link>
        </div>
      </div>

      <div className="px-4 pt-4">
        <div className="flex items-center gap-3 pb-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#072E2F] shadow-sm">
            <PanelLeft className="h-4 w-4" />
          </span>
          <span className="whitespace-pre-line text-[10.5px] font-semibold uppercase leading-tight tracking-[0.08em] text-white/90">
            {navConfig.roleTitle}
          </span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-1">
        {navConfig.items.map(renderNavItem)}
        {navConfig.footerItem && (
          <div className="pt-4">{renderNavItem(navConfig.footerItem)}</div>
        )}
      </nav>
    </>
  )

  return (
    <div className="flex min-h-screen bg-[#072E2F]">
      {/* Desktop sidebar */}
      <aside className="hidden w-sidebar shrink-0 flex-col bg-[#072E2F] text-white lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/45"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 flex w-[236px] flex-col bg-[#072E2F] text-white">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="absolute right-3 top-3 rounded-md p-1 text-white/80 hover:bg-white/10"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main workspace column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="relative z-30 flex h-14 items-center justify-between border-b border-[#e1ece9] bg-white px-5 sm:px-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-md p-1.5 text-[#134748] hover:bg-[#ECF6F3] lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-[12.5px] text-ink-muted">
              <span className="hidden sm:inline">PhD Scholar Portal</span>
              <span className="mx-2 hidden text-ink-muted sm:inline">/</span>
              <span className="font-medium text-ink-muted">{breadcrumb}</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {navConfig.showNotifications && (
              <Link
                to={
                  navConfig.notificationsPath ||
                  (role === 'centre' ? '/centre/calendar' : '/scholar/calendar')
                }
                className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1A4344] hover:text-[#0A4748]"
              >
                <Bell className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Notifications</span>
              </Link>
            )}

            {navConfig.hideWorkspaceSwitcher ? (
              <span className="rounded-full border border-[#cce0da] bg-[#EAF5F2] px-3 py-1 text-[11.5px] font-semibold text-[#0B4647]">
                {navConfig.rolePill}
              </span>
            ) : (
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setRoleMenuOpen((prev) => !prev)}
                  title="Switch portal view or role"
                  className="rounded-full border border-[#cce0da] bg-[#EAF5F2] px-3 py-1 text-[11.5px] font-semibold text-[#0B4647] transition hover:bg-[#dceee9]"
                >
                  {navConfig.rolePill}
                </button>

                {roleMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#cfe2dd] bg-white p-1.5 shadow-lg">
                    <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                      Switch workspace / page
                    </div>
                    {ROLE_WORKSPACES.map((w) => (
                      <button
                        key={w.key}
                        type="button"
                        onClick={() => {
                          setRoleMenuOpen(false)
                          navigate(w.path)
                        }}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-[12px] font-medium transition ${
                          w.key === role
                            ? 'bg-[#EAF5F2] text-[#0A4748]'
                            : 'text-ink hover:bg-[#F4FAF8]'
                        }`}
                      >
                        <span>{w.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </header>

        <main className="portal-canvas flex-1 px-5 py-6 sm:px-7">
          <div className="relative z-10 mx-auto max-w-[980px] space-y-5">{children}</div>
        </main>
      </div>
    </div>
  )
}
