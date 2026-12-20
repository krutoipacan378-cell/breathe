import { useEffect, useId, useRef, type ReactNode } from 'react'

interface Props {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}

/** Нативный dialog: фокус внутри, фон недоступен, Esc закрывает. На телефоне это шит снизу. */
export function Dialog({ open, onClose, title, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const id = useId()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
      heading.current?.focus()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  return (
    <dialog
      ref={ref}
      className="sheet select-text"
      aria-labelledby={id}
      onClose={onClose}
      onClick={(e) => {
        e.stopPropagation()
        // Поля самого окна тоже дают target === dialog, поэтому сверяем координаты.
        const box = e.currentTarget.getBoundingClientRect()
        const outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom
        if (e.target === e.currentTarget && outside) onClose()
      }}
    >
      <h2 ref={heading} id={id} tabIndex={-1} className="title mb-5">{title}</h2>
      {children}
    </dialog>
  )
}
