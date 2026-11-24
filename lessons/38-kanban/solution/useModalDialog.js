import { useEffect, useRef } from 'react'

// A native modal <dialog>: the browser keeps the focus inside, Esc closes it, and close() gives the focus
// back to the button that opened it. This hook opens it when it appears and closes it on a backdrop click.
const useModalDialog = (onClose) => {
  const ref = useRef(null)
  const pressedBackdrop = useRef(false)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
  }, [])

  const close = () => ref.current?.close()

  // Spread these on the <dialog>. A click counts only if it also started on the backdrop
  // (selecting text in a field and letting go outside should not close the form).
  const dialogProps = {
    ref,
    onClose,
    onPointerDown: (e) => {
      pressedBackdrop.current = e.target === e.currentTarget
    },
    onClick: (e) => {
      if (pressedBackdrop.current && e.target === e.currentTarget) close()
    },
  }

  return { dialogProps, close }
}

export default useModalDialog
