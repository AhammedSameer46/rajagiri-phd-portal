import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import { ButtonLink } from '../components/UI'

const SECTION_LINKS = [
  { href: '#about', label: 'About' },
  { href: '#research', label: 'Research' },
  { href: '#admissions', label: 'Admissions' },
  { href: '#contact', label: 'Contact' },
]

const CONTAINER = 'mx-auto max-w-[1120px] px-4 sm:px-6'

// Keeps anchored sections clear of the 64px sticky nav bar.
const SECTION_ANCHOR = 'scroll-mt-16'

const DISCIPLINES = [
  { num: '01', name: 'Social Work' },
  { num: '02', name: 'Management Studies' },
  { num: '03', name: 'Business Administration' },
  { num: '04', name: 'Computer Science' },
  { num: '05', name: 'Psychology' },
  { num: '06', name: 'Biosciences' },
]

const APPLICATION_STEPS = [
  {
    step: 'STEP 01',
    title: 'Check the admission notice',
    body: 'Review the university and college requirements for your intended research area.',
  },
  {
    step: 'STEP 02',
    title: 'Prepare your documents',
    body: 'Gather academic records and check whether your programme asks for a proposal or other supporting material.',
  },
  {
    step: 'STEP 03',
    title: 'Follow the selection process',
    body: 'Refer to the official notice for application instructions, and for entrance or interview details where applicable.',
  },
]

const PORTAL_MODULES = [
  {
    title: 'Coursework',
    body: 'Find course materials, assignments and assessments.',
  },
  {
    title: 'Research progress',
    body: 'Track milestones, guide meetings and periodic reviews.',
  },
  {
    title: 'Documents',
    body: 'Submit reports and drafts, and follow their review status.',
  },
  {
    title: 'Calendar & alerts',
    body: 'Keep track of upcoming deadlines, coursework and notices.',
  },
]

export default function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButtonRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        menuButtonRef.current?.focus()
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  return (
    <div className="min-h-screen bg-[#EDF5F3] text-ink">
      {/* Top Navbar */}
      <header className="sticky top-0 z-50 h-16 border-b border-[#ddeae6] bg-white">
        <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex min-h-[44px] min-w-0 items-center gap-2 sm:gap-3.5">
            <img
              src="/images/rcss-logo.png"
              alt="RCSS Rajagiri College of Social Sciences"
              className="h-8 w-auto sm:h-11 object-contain"
            />
            <div>
              <div className="text-[13px] font-bold leading-tight sm:whitespace-nowrap sm:text-[15px] text-ink">
                PhD Scholar Portal
              </div>
              <div className="hidden whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-muted sm:block">
                DOCTORAL CENTRE
              </div>
            </div>
          </Link>

          <nav aria-label="Main" className="flex items-center gap-2 md:gap-7">
            {SECTION_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hidden text-[13px] font-medium text-ink-muted hover:text-[#083B3D] md:inline"
              >
                {link.label}
              </a>
            ))}
            <Link
              to="/sign-in"
              className="hidden whitespace-nowrap rounded-lg bg-[#083F40] px-4 py-2 md:inline-block text-[13px] font-semibold text-white transition hover:bg-[#062F30]"
            >
              Sign in
            </Link>
            <button
              ref={menuButtonRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="home-mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-teal-900 transition hover:bg-mint-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 md:hidden"
            >
              {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </nav>
        </div>

        {/* Mobile section menu */}
        <nav
          id="home-mobile-menu"
          aria-label="Menu"
          className={`${
            menuOpen ? 'block' : 'hidden'
          } absolute inset-x-0 top-full border-b border-t-2 border-b-mint-300 border-t-gold-400 bg-mint-50 px-4 py-2 shadow-card sm:px-6 md:hidden`}
        >
          <ul className="divide-y divide-mint-200">
            {SECTION_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block rounded-lg px-2 py-3 text-[14px] font-semibold text-teal-900 transition hover:bg-mint-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
          <Link
            to="/sign-in"
            className="my-2 flex min-h-[44px] items-center justify-center rounded-lg bg-[#083F40] px-4 text-[14px] font-semibold text-white transition hover:bg-[#062F30]"
          >
            Sign in
          </Link>
        </nav>
      </header>

      {/* Dark Hero */}
      <section className="bg-[#073B3C] text-white">
        <div className={`${CONTAINER} grid grid-cols-1 items-center gap-8 py-10 sm:gap-10 sm:py-12 lg:grid-cols-12`}>
          <div className="space-y-5 lg:col-span-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E6C677]">
              RAJAGIRI COLLEGE OF SOCIAL SCIENCES
            </p>
            <h1 className="text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-4xl sm:leading-[1.12] lg:text-5xl lg:leading-[1.12]">
              Your PhD journey starts at Rajagiri
            </h1>
            <p className="max-w-[460px] text-[15px] leading-relaxed text-white/80">
              Explore doctoral research at Rajagiri College of Social Sciences (Autonomous), or sign
              in to manage your coursework, research milestones and submissions.
            </p>
            <div className="flex flex-col flex-wrap gap-3 pt-1 text-center sm:flex-row">
              <a
                href="#admissions"
                className="flex min-h-[44px] items-center justify-center rounded-lg bg-[#ECD089] px-5 py-2.5 text-[13px] font-semibold text-[#0A3536] transition hover:bg-[#e5c26b]"
              >
                Explore doctoral admissions
              </a>
              <Link
                to="/sign-in"
                className="flex min-h-[44px] items-center justify-center rounded-lg border border-white/30 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-white/10"
              >
                Sign in to portal
              </Link>
              <Link
                to="/applicant/register"
                className="flex min-h-[44px] items-center justify-center rounded-lg border border-white/30 px-5 py-2.5 text-[13px] font-semibold text-white transition hover:bg-white/10"
              >
                New scholar registration
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#05292A] shadow-xl">
              <img
                src="/images/campus.jpg"
                alt="Rajagiri Campus Kalamassery"
                className="h-[200px] w-full max-w-full sm:h-[310px] object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#042324]/95 via-[#042324]/60 to-transparent px-5 pb-4 pt-12">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90">
                  RAJAGIRI CAMPUS &nbsp;/&nbsp; KALAMASSERY, KERALA
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 01 / ABOUT RAJAGIRI */}
      <section id="about" className={`${SECTION_ANCHOR} relative overflow-hidden border-b border-[#d9e8e4] bg-[#DFECE9]`}>
        <img
          src="/images/campus.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="relative mx-auto grid max-w-[1120px] grid-cols-1 items-center gap-6 px-4 py-10 sm:gap-8 sm:px-6 sm:py-12 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#175556]">
              01 &nbsp;/&nbsp; ABOUT RAJAGIRI
            </p>
            <h2 className="text-2xl font-bold sm:text-[32px] leading-tight text-ink">
              Doctoral education at Rajagiri
            </h2>
            <p className="max-w-[560px] text-[14px] leading-relaxed text-ink-muted">
              Based in Kalamassery, Kerala, Rajagiri College of Social Sciences (Autonomous) supports
              doctoral research through its Doctoral Centre.
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#cde0db] bg-[#EAF4F1]/90 p-5 sm:p-6 shadow-card backdrop-blur-sm">
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#16595A]">
                SOCIAL WORK DOCTORAL CENTRE
              </p>
              <h3 className="mt-1.5 text-[20px] font-bold text-ink">
                Recognised since 1988
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">
                Mahatma Gandhi University recognises the centre for research in Social Work, Sociology
                and allied Social Sciences.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 02 / RESEARCH DISCIPLINES */}
      <section id="research" className={`${SECTION_ANCHOR} bg-[#EEF6F4] py-10 sm:py-14`}>
        <div className={CONTAINER}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#175556]">
            02 &nbsp;/&nbsp; RESEARCH DISCIPLINES
          </p>
          <h2 className="mt-1.5 text-2xl font-bold sm:text-[30px] text-ink">Find your research area</h2>
          <p className="mt-1 text-[14px] text-ink-muted">
            Explore the disciplines represented in Rajagiri&apos;s doctoral community.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {DISCIPLINES.map((d) => (
              <div
                key={d.num}
                className="flex items-center gap-3.5 rounded-xl border border-[#d6e7e3] bg-white px-5 py-4 shadow-sm"
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#E8F3F0] text-[11px] font-bold text-[#165758]">
                  {d.num}
                </span>
                <span className="text-[14px] font-bold text-ink">{d.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 03 / PROSPECTIVE SCHOLARS */}
      <section id="admissions" className={`${SECTION_ANCHOR} border-y border-[#ddebe7] bg-[#F6FBFA] py-10 sm:py-14`}>
        <div className={CONTAINER}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#175556]">
            03 &nbsp;/&nbsp; PROSPECTIVE SCHOLARS
          </p>
          <h2 className="mt-1.5 text-2xl font-bold sm:text-[30px] text-ink">Planning to apply?</h2>
          <p className="mt-1 text-[14px] text-ink-muted">
            Use the current official admission notice to confirm eligibility, requirements and dates
            for your programme.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {APPLICATION_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl border border-[#d9e9e5] bg-[#F3F9F7] p-5 sm:p-6 shadow-sm"
              >
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#286364]">
                  {item.step}
                </p>
                <h3 className="mt-2 text-[17px] font-bold text-ink">{item.title}</h3>
                <p className="mt-2 text-[13px] leading-relaxed text-ink-muted">{item.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <ButtonLink to="/applicant/register" size="lg" className="w-full sm:w-auto sm:px-6">
              Apply Now
            </ButtonLink>
            <ButtonLink
              to="/applicant/login"
              variant="secondary"
              size="lg"
              className="w-full sm:w-auto sm:px-6"
            >
              Applicant Login
            </ButtonLink>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 rounded-xl border border-[#eeddb4] bg-[#FCF0D4] px-4 sm:px-5 py-3.5 text-[13px]">
            <span className="font-bold text-[#49360D]">Admissions enquiries</span>
            <a
              href="mailto:rcssadmission@rajagiri.edu"
              className="inline-flex min-h-[44px] max-w-full items-center break-all font-medium text-[#5A4618] hover:underline sm:min-h-0"
            >
              rcssadmission@rajagiri.edu
            </a>
          </div>
        </div>
      </section>

      {/* 04 / CURRENT SCHOLARS */}
      <section className="bg-[#EEF6F4] py-10 sm:py-14">
        <div className={CONTAINER}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#175556]">
            04 &nbsp;/&nbsp; CURRENT SCHOLARS
          </p>
          <h2 className="mt-1.5 text-2xl font-bold sm:text-[30px] text-ink">
            Manage your PhD in one place
          </h2>
          <p className="mt-1 text-[14px] text-ink-muted">
            The portal brings academic work, research records and deadlines together.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PORTAL_MODULES.map((m) => (
              <div
                key={m.title}
                className="rounded-xl border border-[#d5e7e2] bg-[#E8F3F0] p-5"
              >
                <span className="mb-3 block h-0.5 w-4 rounded-full bg-[#196364]" />
                <h3 className="text-[15px] font-bold text-ink">{m.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-muted">{m.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portal Access CTA */}
      <section className="bg-[#EEF6F4] pb-10 pt-0 sm:pb-14 sm:pt-4">
        <div className={CONTAINER}>
          <div className="flex flex-col gap-5 rounded-2xl bg-[#073B3C] px-5 py-6 sm:px-8 sm:py-8 text-white sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#E6C677]">
                PORTAL ACCESS
              </p>
              <h2 className="mt-1.5 text-xl font-bold sm:text-2xl">
                Already part of the Doctoral Centre?
              </h2>
              <p className="mt-1 text-[13px] text-white/80">
                Scholars, research guides and administrators can sign in with their institutional
                account.
              </p>
            </div>
            <Link
              to="/sign-in"
              className="flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-[#ECD089] px-5 py-2.5 text-[13px] font-semibold text-[#0A3536] transition hover:bg-[#e5c26b]"
            >
              Sign in to portal
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className={`${SECTION_ANCHOR} bg-[#05292A] text-white`}>
        <div className={`${CONTAINER} py-8 sm:py-10`}>
          <div className="flex flex-col justify-between gap-8 md:flex-row">
            <div className="space-y-3">
              <div className="inline-block rounded-lg bg-white px-2.5 py-1.5">
                <img
                  src="/images/rcss-logo.png"
                  alt="RCSS Rajagiri College of Social Sciences"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <div className="text-[13px] font-bold">
                Rajagiri College of Social Sciences (Autonomous)
              </div>
              <div className="text-[12px] text-white/70">
                PhD Scholar Portal &nbsp;/&nbsp; Doctoral Centre
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-12 text-[12px]">
              <div className="space-y-1.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">
                  CAMPUS
                </p>
                <p className="text-white/85">Rajagiri P.O., Kalamassery</p>
                <p className="text-white/85">Cochin 683104, Kerala</p>
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/60">
                  CONTACT
                </p>
                <p className="break-words text-white/85">rcssadmission@rajagiri.edu</p>
                <p className="font-semibold text-white">rajagiri.edu</p>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-white/15 pt-4 text-[11px] text-white/65">
            Rajagiri College of Social Sciences &nbsp;/&nbsp; Doctoral Centre
          </div>
        </div>
      </footer>
    </div>
  )
}
