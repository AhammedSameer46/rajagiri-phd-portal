import React from 'react'
import { Check } from 'lucide-react'
import { STEPS } from '../../../utils/applicationForm'

// `furthest` is the last step the applicant may open. Leave out onSelect to make it read-only.
export default function StepProgress({ current, furthest, onSelect }) {
  return (
    <nav
      aria-label="Application steps"
      className="rounded-xl border border-[#cfe2dd] bg-white/95 p-4 shadow-sm"
    >
      <div className="lg:hidden">
        <p className="text-[12.5px] font-semibold text-ink">
          Step {current} of {STEPS.length}: {STEPS[current - 1].label}
        </p>
        <div aria-hidden="true" className="mt-2 h-1.5 overflow-hidden rounded-full bg-mint-200">
          <div
            className="h-full rounded-full bg-teal-700 transition-all"
            style={{ width: `${(current / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <ol className="hidden grid-cols-7 gap-2 lg:grid">
        {STEPS.map(({ number, label }) => {
          const active = number === current
          const done = number < furthest && !active
          let circle = 'border-mint-300 bg-white text-ink-muted'
          if (active) circle = 'border-teal-850 bg-teal-850 text-white'
          else if (done) circle = 'border-teal-700 bg-mint-200 text-teal-800'
          return (
            <li key={number}>
              <button
                type="button"
                onClick={() => onSelect?.(number)}
                disabled={!onSelect || active || number > furthest}
                aria-current={active ? 'step' : undefined}
                className="flex w-full flex-col items-center gap-1.5 rounded-lg p-1.5 text-center transition enabled:hover:bg-mint-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
              >
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-[12px] font-bold ${circle}`}
                >
                  {done ? <Check aria-hidden="true" className="h-3.5 w-3.5" /> : number}
                </span>
                <span
                  className={`text-[11px] leading-tight ${
                    active ? 'font-bold text-ink' : 'font-medium text-ink-muted'
                  }`}
                >
                  {label}
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
