import React from 'react'
import { Link } from 'react-router-dom'

export const AUTH_LINK = 'font-semibold text-[#0E4A4B] hover:underline'

// Page frame for the applicant account pages, which are separate from the institutional sign-in.
export default function ApplicantAuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#dfece9]">
      <header className="relative z-20 border-b border-[#ddeae6] bg-white px-4 py-3 sm:px-7">
        <div className="mx-auto flex max-w-[1140px] items-center justify-between gap-4">
          <Link to="/" className="flex min-h-[44px] min-w-0 items-center gap-3.5" aria-label="PhD Scholar Portal home">
            <img
              src="/images/rcss-logo.png"
              alt="RCSS Rajagiri College of Social Sciences"
              className="h-9 w-auto object-contain sm:h-11"
            />
            <span className="hidden text-[14px] font-bold text-ink md:inline">
              Rajagiri College of Social Sciences (Autonomous)
            </span>
          </Link>
          <span className="text-right text-[11px] font-semibold uppercase tracking-[0.14em] text-[#175556]">
            PhD Admissions
          </span>
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
        <img
          src="/images/campus.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="relative z-10 w-full max-w-[480px] rounded-2xl border border-[#cfe2dd] break-words bg-[#ECF5F3]/95 p-5 shadow-xl backdrop-blur-md sm:p-8">
          <span aria-hidden="true" className="block h-0.5 w-7 bg-gold-500" />
          <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#175556]">
            Applicant account
          </p>
          <h1 className="mt-1 text-2xl font-bold leading-tight text-ink sm:text-[30px]">
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-[13px] text-ink-muted">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {footer && (
            <div className="mt-6 space-y-2 border-t border-[#d6e7e3] pt-4 text-[12.5px] text-ink-muted">
              {footer}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
