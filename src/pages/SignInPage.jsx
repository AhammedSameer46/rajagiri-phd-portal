import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function SignInPage() {
  const [userId, setUserId] = useState('')
  const [password, setPassword] = useState('')
  const navigate = useNavigate()

  const handleSubmit = (e) => {
    e.preventDefault()
    navigate('/scholar')
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#dfece9]">
      {/* Header */}
      <header className="relative z-20 border-b border-[#ddeae6] bg-white px-7 py-3">
        <div className="mx-auto flex max-w-[1140px] items-center justify-between">
          <Link to="/" className="flex items-center gap-3.5">
            <img
              src="/images/rcss-logo.png"
              alt="RCSS Rajagiri College of Social Sciences"
              className="h-11 w-auto object-contain"
            />
            <span className="text-[14px] font-bold text-[#102E2F]">
              Rajagiri College of Social Sciences (Autonomous)
            </span>
          </Link>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#175556]">
            DOCTORAL CENTRE
          </span>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative flex flex-1 items-center justify-center px-6 py-10">
        <img
          src="/images/campus.jpg"
          alt=""
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        />

        <div className="relative z-10 w-full max-w-[1060px] space-y-5">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Campus Visual Card */}
            <div className="relative flex min-h-[470px] flex-col justify-end overflow-hidden rounded-2xl bg-[#072E2F] p-8 text-white shadow-xl lg:col-span-7">
              <img
                src="/images/campus.jpg"
                alt="Rajagiri Campus"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#062C2D] via-[#062C2D]/65 to-transparent" />
              <div className="relative z-10 space-y-2.5">
                <span className="block h-0.5 w-7 bg-[#E7C675]" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E7C675]">
                  RESEARCH &amp; LEARNING
                </p>
                <h1 className="text-[40px] font-extrabold leading-tight tracking-tight">
                  PhD Scholar Portal
                </h1>
                <p className="max-w-[460px] text-[14px] text-white/85">
                  One place for coursework, research progress, and doctoral administration.
                </p>
              </div>
            </div>

            {/* Right Sign in Card */}
            <div className="flex flex-col justify-center rounded-2xl border border-[#cfe2dd] bg-[#ECF5F3]/95 p-8 shadow-xl backdrop-blur-md lg:col-span-5">
              <h2 className="text-[32px] font-bold text-[#102E2F]">Sign in</h2>
              <p className="mt-1.5 text-[13px] text-[#4C6A6B]">
                Use your institutional account to access the portal.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label className="block text-[12px] font-semibold text-[#153536]">
                    User ID or email
                  </label>
                  <input
                    type="text"
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    placeholder="Enter your institutional user ID or email"
                    className="mt-1.5 w-full rounded-lg border border-[#cfe0dc] bg-white px-3.5 py-2.5 text-[13px] text-[#102E2F] placeholder-[#6B8586] focus:border-[#0A4748] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-[#153536]">
                    Password
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="mt-1.5 w-full rounded-lg border border-[#cfe0dc] bg-white px-3.5 py-2.5 text-[13px] text-[#102E2F] placeholder-[#6B8586] focus:border-[#0A4748] focus:outline-none"
                  />
                </div>

                <div>
                  <button
                    type="button"
                    className="text-[12px] font-semibold text-[#135455] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-[#084647] py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#063637]"
                >
                  Sign in
                </button>
              </form>

              <div className="mt-6 border-t border-[#d6e7e3] pt-4 text-[12.5px]">
                <div>
                  <span className="font-semibold text-[#125152]">New scholar?</span>{' '}
                  <Link
                    to="/registration"
                    className="font-semibold text-[#0E4A4B] hover:underline"
                  >
                    Start registration
                  </Link>
                </div>
                <p className="mt-2 text-[12px] text-[#557172]">
                  Need help? Contact the Doctoral Centre.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#cfe2dd] bg-[#ECF5F3]/95 px-5 py-3 text-[12.5px] font-medium text-[#154B4C] backdrop-blur-sm">
            Portal access is based on your assigned role.
          </div>
        </div>
      </main>
    </div>
  )
}
