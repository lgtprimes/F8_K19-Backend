import clsx from 'clsx'
import { createPortal } from 'react-dom'
import { useEffect, useId, useLayoutEffect, useRef } from 'react'
import styles from './Modal.module.css'

function Modal({
  isOpen,
  onClose,
  title,
  size = 'md',
  closeOnBackdrop = true,
  children,
  footer,
  showCloseButton = false,
  closeButtonDisabled = false,
  backdropClassName,
  dialogClassName,
  titleClassName,
  contentClassName,
  footerClassName,
}) {
  const titleId = useId()
  const dialogRef = useRef(null)
  const pointerStartedInside = useRef(false)
  const closeRef = useRef(onClose)

  useLayoutEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!isOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    function handleKeyDown(event) {
      if (event.key === 'Escape') closeRef.current()
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  function handleBackdropMouseDown(event) {
    pointerStartedInside.current = Boolean(
      dialogRef.current?.contains(event.target),
    )
  }

  function handleBackdropClick(event) {
    const startedInside = pointerStartedInside.current
    pointerStartedInside.current = false

    if (closeOnBackdrop && event.target === event.currentTarget && !startedInside) {
      onClose()
    }
  }

  if (!isOpen) return null

  return createPortal(
    <div
      className={clsx(styles.backdrop, backdropClassName)}
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        className={clsx(styles.dialog, styles[size] || styles.md, dialogClassName)}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        {showCloseButton && (
          <button
            className={styles.closeButton}
            type="button"
            aria-label="Đóng"
            disabled={closeButtonDisabled}
            onClick={onClose}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        )}
        <h2 className={clsx(styles.title, titleClassName)} id={titleId}>{title}</h2>
        <div className={clsx(styles.content, contentClassName)}>{children}</div>
        {footer && <div className={clsx(styles.footer, footerClassName)}>{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

export default Modal
