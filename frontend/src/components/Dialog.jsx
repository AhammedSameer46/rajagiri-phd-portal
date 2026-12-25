import React, { useEffect, useId, useRef } from 'react'

// Modal built on the native <dialog>, which handles focus and the Escape key.
// Render it only while it should be open.
export default function Dialog({ title, children, actions, onClose, wide = false }) {
  const ref = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className={`m-auto w-[calc(100%-2rem)] rounded-2xl border border-mint-300 bg-white p-5 text-ink shadow-xl backdrop:bg-black/45 sm:p-6 ${
        wide ? 'max-w-3xl' : 'max-w-md'
      }`}
    >
      <h2 id={titleId} className="text-[17px] font-bold">
        {title}
      </h2>
      <div className="mt-2 text-[13px] leading-relaxed text-ink-muted">{children}</div>
      {actions && (
        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:flex-wrap sm:justify-end">
          {actions}
        </div>
      )}
    </dialog>
  )
}
