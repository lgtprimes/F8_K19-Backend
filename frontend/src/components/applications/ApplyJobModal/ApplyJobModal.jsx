import Modal from '../../common/Modal/Modal.jsx'
import styles from './ApplyJobModal.module.css'

function ApplyJobModal({ error, isSubmitting, onClose, onSubmit }) {
  function handleSubmit(event) {
    event.preventDefault()
    onSubmit(event.currentTarget.elements.coverLetter.value)
  }

  function handleClose() {
    if (!isSubmitting) onClose()
  }

  return (
    <Modal
      isOpen
      onClose={handleClose}
      title={(
        <>
          <span className={styles.kicker}>ỨNG TUYỂN</span>
          <span className={styles.titleText}>Gửi hồ sơ ứng tuyển</span>
        </>
      )}
      size="md"
      closeOnBackdrop={!isSubmitting}
      showCloseButton
      closeButtonDisabled={isSubmitting}
      backdropClassName={styles.modalBackdrop}
      dialogClassName={styles.modalDialog}
      titleClassName={styles.modalTitle}
      contentClassName={styles.modalContent}
      footerClassName={styles.modalFooter}
      footer={(
        <div className={styles.actions}>
          <button
            className={styles.cancelButton}
            type="button"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Để sau
          </button>
          <button
            className="button button-search"
            type="submit"
            form="apply-job-form"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Đang gửi...' : 'Gửi hồ sơ'}
          </button>
        </div>
      )}
    >
      <p className={styles.description}>
        Bạn có thể gửi kèm một thư giới thiệu ngắn đến nhà tuyển dụng.
      </p>

      {error && <p className={styles.error} role="alert">{error}</p>}

      <form id="apply-job-form" className={styles.form} onSubmit={handleSubmit}>
        <label htmlFor="application-cover-letter">Thư giới thiệu (không bắt buộc)</label>
        <textarea
          id="application-cover-letter"
          name="coverLetter"
          rows={5}
          placeholder="Chia sẻ ngắn gọn lý do bạn phù hợp với vị trí này..."
          disabled={isSubmitting}
        />
      </form>
    </Modal>
  )
}

export default ApplyJobModal
