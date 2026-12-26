import React, { useEffect, useId, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

const BUTTON_VARIANTS = {
  primary: 'bg-teal-850 text-white hover:bg-teal-900 focus-visible:ring-teal-600',
  secondary:
    'border border-mint-300 bg-white text-teal-900 hover:bg-mint-100 focus-visible:ring-teal-600',
  danger: 'bg-red-700 text-white hover:bg-red-800 focus-visible:ring-red-700',
}

const BUTTON_SIZES = {
  md: 'px-4 py-2 text-[12.5px]',
  lg: 'px-4 py-2.5 text-[13px] shadow-sm',
}

function buttonClasses(variant, size, className) {
  // Phones get a 44px tall tap target.
  return `min-h-[44px] rounded-lg font-semibold sm:min-h-0 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-transparent disabled:bg-[#D9DEDE] disabled:text-ink-muted ${
    BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary
  } ${BUTTON_SIZES[size] || BUTTON_SIZES.md} ${className}`
}

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...props
}) {
  return (
    <button type={type} className={buttonClasses(variant, size, className)} {...props}>
      {children}
    </button>
  )
}

// A router link that looks like a Button.
export function ButtonLink({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  return (
    <Link
      className={buttonClasses(variant, size, `inline-flex items-center justify-center ${className}`)}
      {...props}
    >
      {children}
    </Link>
  )
}

// Below lg the text is 16px, because iOS zooms the page when a smaller field is focused.
const INPUT_SIZES = {
  md: 'text-[16px] lg:text-[12.5px]',
  lg: 'text-[16px] lg:text-[13px]',
}

// Labelled form field. Use `as` to render a select or textarea instead of an input.
// `trailing` sits inside the right edge of the field, for example a show/hide button.
export function Input({
  as: Control = 'input',
  label,
  error,
  hint,
  trailing,
  id,
  size = 'md',
  muted = false,
  className = '',
  'aria-describedby': describedBy,
  ...props
}) {
  const generatedId = useId()
  const fieldId = id || generatedId
  const errorId = `${fieldId}-error`
  const hintId = `${fieldId}-hint`
  return (
    <div className={className}>
      {label && (
        <label htmlFor={fieldId} className="block text-[12px] font-semibold text-ink">
          {label}
          {props.required && (
            <span aria-hidden="true" className="text-red-700">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      <div className="relative mt-1.5">
        <Control
          {...props}
          id={fieldId}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [describedBy, hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined
          }
          className={`block min-h-[44px] w-full min-w-0 max-w-full text-ellipsis rounded-lg border px-3.5 py-2.5 placeholder:text-[14px] focus:outline-none focus-visible:ring-2 disabled:cursor-not-allowed lg:min-h-0 lg:placeholder:text-[length:inherit] ${
            props.type === 'date' ? 'appearance-none' : ''
          } ${
            props.readOnly || props.disabled ? 'bg-mint-100' : 'bg-white'
          } ${trailing ? 'pr-16' : ''} ${INPUT_SIZES[size] || INPUT_SIZES.md} ${
            muted ? 'text-ink-muted' : 'text-ink'
          } ${
            error
              ? 'border-red-700 focus-visible:ring-red-700'
              : 'border-mint-300 focus:border-teal-850 focus-visible:ring-teal-600'
          }`}
        />
        {trailing && <div className="absolute inset-y-0 right-1.5 flex items-center">{trailing}</div>}
      </div>
      {hint && (
        <p id={hintId} className="mt-1 text-[12px] text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-[12px] font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}

export function HeroBanner({
  variant = 'light',
  eyebrow,
  title,
  subtitle,
  meta,
  actionLabel,
  actionTo,
  onAction,
}) {
  const isDark = variant === 'dark'
  return (
    <section
      className={
        isDark
          ? 'rounded-2xl bg-gradient-to-r from-[#083B3D] to-[#0F5557] px-5 py-5 sm:px-7 sm:py-6 text-white shadow-card'
          : 'rounded-2xl border border-[#cde1dc] bg-gradient-to-r from-[#F4FAF8]/95 to-[#E5F2EE]/95 px-5 py-5 sm:px-7 sm:py-6 text-ink shadow-card backdrop-blur-sm'
      }
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1.5">
          {eyebrow && (
            <p
              className={`text-[11px] font-semibold uppercase tracking-[0.12em] ${
                isDark ? 'text-[#E8CA7A]' : 'text-[#125556]'
              }`}
            >
              {eyebrow}
            </p>
          )}
          <h1 className="text-2xl font-bold leading-tight tracking-tight sm:text-[28px]">{title}</h1>
          {subtitle && (
            <p className={`text-[13px] leading-relaxed ${isDark ? 'text-white/85' : 'text-ink-muted'}`}>
              {subtitle}
            </p>
          )}
          {meta && (
            <p className={`text-[12px] leading-relaxed ${isDark ? 'text-white/80' : 'text-ink-muted'}`}>
              {meta}
            </p>
          )}
        </div>
        {actionLabel && (
          <div className="shrink-0">
            {actionTo ? (
              <Link
                to={actionTo}
                className={
                  isDark
                    ? 'flex min-h-[44px] w-full items-center justify-center rounded-lg bg-white px-4 py-2.5 text-[13px] font-semibold text-[#083B3D] shadow-sm transition hover:bg-[#ECF6F3] sm:min-h-0 sm:w-auto'
                    : 'flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0A4748] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#08393A] sm:min-h-0 sm:w-auto'
                }
              >
                {actionLabel}
              </Link>
            ) : (
              <button
                type="button"
                onClick={onAction}
                className={
                  isDark
                    ? 'flex min-h-[44px] w-full items-center justify-center rounded-lg bg-white px-4 py-2.5 text-[13px] font-semibold text-[#083B3D] shadow-sm transition hover:bg-[#ECF6F3] sm:min-h-0 sm:w-auto'
                    : 'flex min-h-[44px] w-full items-center justify-center rounded-lg bg-[#0A4748] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#08393A] sm:min-h-0 sm:w-auto'
                }
              >
                {actionLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export function SurfaceCard({ children, className = '' }) {
  return (
    <section
      className={`min-w-0 rounded-2xl border border-[#cfe2dd] bg-[#EFF7F5]/92 p-4 shadow-card backdrop-blur-sm sm:p-5 ${className}`}
    >
      {children}
    </section>
  )
}

export function StatCard({ icon, iconBg = 'bg-[#E3F0ED] text-[#115051]', label, value, subtitle }) {
  return (
    <div className="min-w-0 rounded-2xl border border-[#cfe2dd] bg-[#F1F8F6]/92 p-4 shadow-card backdrop-blur-sm">
      <div className="flex items-center gap-2.5">
        {icon && (
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
            {icon}
          </span>
        )}
        <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
          {label}
        </span>
      </div>
      <div className="mt-3 text-[24px] font-bold leading-none text-[#0D4647]">{value}</div>
      {subtitle && <p className="mt-2 text-[12px] text-ink-muted">{subtitle}</p>}
    </div>
  )
}

export function TabBar({ tabs, activeTab, onChange }) {
  const barRef = useRef(null)

  // Keeps the selected tab in view when the bar scrolls sideways on phones.
  useEffect(() => {
    const bar = barRef.current
    const tab = bar.querySelector('[data-active]')
    if (tab) bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2
  }, [activeTab])

  return (
    <div
      ref={barRef}
      className="relative flex items-center gap-1.5 overflow-x-auto rounded-xl border border-[#cfe2dd] bg-white/95 p-1.5 shadow-sm sm:flex-wrap"
    >
      {tabs.map((tab) => {
        const key = typeof tab === 'string' ? tab : tab.key
        const label = typeof tab === 'string' ? tab : tab.label
        const active = activeTab === key
        return (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            data-active={active || undefined}
            className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg px-4 py-2 text-[12.5px] font-semibold transition sm:min-h-0 ${
              active
                ? 'bg-[#0A4748] text-white shadow-sm'
                : 'text-ink-muted hover:bg-[#ECF6F3] hover:text-[#0A4748]'
            }`}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

export function FieldBox({ label, value, className = '' }) {
  return (
    <div className={`min-w-0 rounded-xl border border-[#dfece8] bg-[#F7FBFA] px-4 py-3 ${className}`}>
      <div className="text-[12px] font-semibold text-ink">{label}</div>
      <div className="mt-0.5 text-[12px] text-ink-muted">{value}</div>
    </div>
  )
}

const BADGE_TONES = {
  amber: 'bg-[#FBF0D9] text-[#8F6515]',
  teal: 'bg-[#DFF1ED] text-[#0F5354]',
  green: 'bg-[#E1F1E4] text-[#226434]',
  neutral: 'bg-[#EBF2F0] text-[#456364]',
  grey: 'bg-[#D9DEDE] text-[#3D4C4D]',
  blue: 'bg-[#E0ECF9] text-[#1D4F86]',
  orange: 'bg-[#FDE8D7] text-[#9A4A12]',
  red: 'bg-[#FBE4E2] text-[#9B2C24]',
}

export function StatusBadge({ children, tone = 'neutral' }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-2.5 py-1 text-[11px] font-semibold ${
        BADGE_TONES[tone] || BADGE_TONES.neutral
      }`}
    >
      {children}
    </span>
  )
}

// Row of FilterChips. On phones it scrolls sideways inside its own box.
export function FilterBar({ children, className = '' }) {
  return (
    <div className={`min-w-0 ${className}`}>
      {/* The padding leaves room for the chips' focus outline. */}
      <div className="-m-1 flex gap-2 overflow-x-auto p-1 sm:flex-wrap">{children}</div>
    </div>
  )
}

export function FilterChip({ children, active = false, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[44px] shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-2 text-[12px] font-semibold transition sm:min-h-0 ${
        active
          ? 'border-[#0A4748] bg-[#0A4748] text-white'
          : 'border-[#cfe1dc] bg-white text-ink hover:bg-[#ECF6F3]'
      }`}
    >
      {children}
    </button>
  )
}

// On phones the first column stays pinned while the rest of the table scrolls. Borders are
// separate there because pinned cells paint over collapsed row borders.
const PINNED_CELL =
  'max-sm:sticky max-sm:left-0 max-sm:z-10 max-sm:min-w-[120px] max-sm:max-w-[150px]'
const PINNED_EDGE =
  "max-sm:after:absolute max-sm:after:inset-y-0 max-sm:after:right-0 max-sm:after:w-px max-sm:after:bg-mint-300 max-sm:after:content-['']"

const STACKED_CELL = {
  title: 'max-sm:block max-sm:p-0 max-sm:pb-1.5 max-sm:text-[13.5px]',
  field: 'max-sm:flex max-sm:items-center max-sm:gap-3 max-sm:px-0 max-sm:py-1.5',
}

// `stacked` shows each row as a card on phones: the first column is the card's title and the
// others get their column label. The ARIA roles keep it a table for screen readers, because
// changing `display` removes the built-in ones.
export function DataTable({ columns, rows, emptyText, label = 'Table', stacked = false }) {
  const scrollRef = useRef(null)
  const [scrollable, setScrollable] = useState(false)
  const [atEnd, setAtEnd] = useState(false)

  const updateScrollState = () => {
    const el = scrollRef.current
    if (!el) return
    setScrollable(el.scrollWidth > el.clientWidth + 1)
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 1)
  }

  useEffect(() => {
    const el = scrollRef.current
    updateScrollState()
    const observer = new ResizeObserver(updateScrollState)
    observer.observe(el)
    observer.observe(el.firstElementChild)
    return () => observer.disconnect()
  }, [])

  const pinned = stacked ? '' : `${PINNED_CELL} ${scrollable ? PINNED_EDGE : ''}`
  const role = (name) => (stacked ? { role: name } : {})

  return (
    // w-0 + min-w-full fills the parent without letting a wide table stretch the page.
    <div data-table className="w-0 min-w-full">
      {scrollable && (
        <p
          data-scroll-hint
          aria-hidden="true"
          className="mb-1.5 text-right text-[11px] font-semibold text-teal-700 sm:hidden"
        >
          Swipe to see more →
        </p>
      )}
      <div className="relative">
        <div
          ref={scrollRef}
          onScroll={updateScrollState}
          {...(scrollable && { role: 'region', tabIndex: 0, 'aria-label': `${label}, scrolls sideways` })}
          className="overflow-x-auto rounded-xl border border-[#d7e8e3] bg-white/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
        >
          <table
            {...role('table')}
            className={`w-full border-collapse text-left text-[12.5px] ${
              stacked ? 'max-sm:block' : 'max-sm:border-separate max-sm:border-spacing-0'
            }`}
          >
            <thead {...role('rowgroup')} className={stacked ? 'max-sm:sr-only' : ''}>
              <tr {...role('row')} className="border-b border-[#d7e8e3] bg-[#EAF4F1]">
                {columns.map((col, idx) => (
                  <th
                    key={idx}
                    {...role('columnheader')}
                    className={`px-4 py-2.5 text-[11.5px] font-semibold text-[#164A4B] max-sm:border-b max-sm:border-[#d7e8e3] ${
                      idx === 0 ? `max-sm:bg-[#EAF4F1] ${pinned}` : ''
                    } ${col.headerClassName || ''}`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody
              {...role('rowgroup')}
              className={`divide-y divide-[#e4efec] ${stacked ? 'max-sm:block' : ''}`}
            >
              {rows.length === 0 ? (
                <tr {...role('row')} className={stacked ? 'max-sm:block' : ''}>
                  <td
                    {...role('cell')}
                    colSpan={columns.length}
                    className={`px-4 py-6 text-center text-ink-muted ${stacked ? 'max-sm:block' : ''}`}
                  >
                    {emptyText || 'No records available.'}
                  </td>
                </tr>
              ) : (
                rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    {...role('row')}
                    className={`group transition hover:bg-[#F5FAF8] ${stacked ? 'max-sm:block max-sm:p-4' : ''}`}
                  >
                    {columns.map((col, cIdx) => (
                      <td
                        key={cIdx}
                        {...role('cell')}
                        className={`px-4 py-3 text-ink ${
                          stacked ? STACKED_CELL[cIdx === 0 ? 'title' : 'field'] : ''
                        } ${
                          !stacked && rIdx > 0 ? 'max-sm:border-t max-sm:border-[#e4efec]' : ''
                        } ${
                          !stacked && cIdx === 0
                            ? `max-sm:bg-white max-sm:group-hover:bg-mint-50 ${pinned}`
                            : ''
                        } ${col.cellClassName || ''}`}
                      >
                        {stacked && cIdx > 0 && (
                          <span
                            aria-hidden="true"
                            className="w-24 shrink-0 text-[12px] font-semibold text-ink-muted sm:hidden"
                          >
                            {col.label}
                          </span>
                        )}
                        {stacked ? (
                          <div className="min-w-0 max-sm:flex-1">
                            {col.render ? col.render(row) : row[col.key]}
                          </div>
                        ) : col.render ? (
                          col.render(row)
                        ) : (
                          row[col.key]
                        )}
                      </td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {scrollable && !atEnd && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-px right-px z-20 w-8 rounded-r-xl bg-gradient-to-l from-teal-950/20 to-transparent sm:hidden"
          />
        )}
      </div>
    </div>
  )
}

export function FooterNote({ children }) {
  return (
    <div className="rounded-xl border border-[#cfe2dd] bg-[#ECF5F3]/92 px-4 py-2.5 text-[12px] font-medium text-[#154B4C] backdrop-blur-sm">
      {children}
    </div>
  )
}

const ALERT_TONES = {
  error: 'border-red-200 bg-red-50 text-red-800',
  success: 'border-[#c3dfd7] bg-[#E3F2EE] text-[#114C4D]',
  warning: 'border-[#eeddb4] bg-[#FCF0D4] text-[#49360D]',
}

export function Alert({ tone = 'error', children, className = '' }) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`rounded-lg border px-3.5 py-2.5 text-[12.5px] font-medium ${
        ALERT_TONES[tone] || ALERT_TONES.error
      } ${className}`}
    >
      {children}
    </div>
  )
}
