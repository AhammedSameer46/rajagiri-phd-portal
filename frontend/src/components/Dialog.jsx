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

  // !m-auto keeps the dialog centred when its parent uses space-y, which sets margins too.
  // The title and buttons stay visible; only the content between them scrolls.
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      className={`!m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] flex-col overflow-hidden rounded-2xl border border-mint-300 bg-white p-5 text-ink shadow-xl backdrop:bg-black/45 open:flex sm:p-6 ${
        wide ? 'max-w-3xl' : 'max-w-md'
      }`}
    >
      <h2 id={titleId} className="min-w-0 shrink-0 break-words text-[17px] font-bold">
        {title}
      </h2>
      <div className="mt-2 min-h-0 overflow-y-auto break-words text-[13px] leading-relaxed text-ink-muted">{children}</div>
      {actions && (
        <div className="mt-5 flex shrink-0 flex-col-reverse gap-2.5 sm:flex-row sm:flex-wrap sm:justify-end">
          {actions}
        </div>
      )}
    </dialog>
  )
}
