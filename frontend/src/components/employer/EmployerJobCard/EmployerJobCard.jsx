import clsx from 'clsx'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../../common/Modal/Modal.jsx'
import { formatDeadline, formatSalary } from '../../../utils/formatters.js'
import { parsePositiveSafeInteger } from '../../../utils/ids.js'
import styles from './EmployerJobCard.module.css'

function EmployerJobCard({ job, status, isUpdating, onEdit, onUpdateStatus }) {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const [actionError, setActionError] = useState('')
  const jobId = parsePositiveSafeInteger(job?.id)
  const hasValidJobId = jobId !== null

  async function handleStatusUpdate(active) {
    if (!hasValidJobId) return

    setActionError('')
    try {
      await onUpdateStatus(jobId, active)
      setIsConfirmOpen(false)
    } catch (error) {
      setActionError(error.message || 'Không thể cập nhật trạng thái tin.')
    }
  }

  function getDeadlineLabel() {
    if (!job.dueDate) return 'Không có hạn nộp'
    return formatDeadline(job.dueDate)
  }

  return (
    <article className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={clsx(styles.statusBadge, styles[`status${status.kind}`])}>
          {status.label}
        </span>
        <span className={styles.deadline}>{getDeadlineLabel()}</span>
      </div>

      <h2 className={styles.title}>
        {status.kind === 'open' && hasValidJobId
          ? <Link to={`/jobs/${jobId}`}>{job.title}</Link>
          : job.title}
      </h2>

      <div className={styles.details}>
        <span>
          <i className="fa-solid fa-layer-group" aria-hidden="true" />
          {job.category?.name || 'Danh mục chưa xác định'}
        </span>
        <span>
          <i className="fa-solid fa-money-bill-wave" aria-hidden="true" />
          {formatSalary(job.minSalary, job.maxSalary)}
        </span>
        {job.quantity > 0 && (
          <span>
            <i className="fa-solid fa-user-group" aria-hidden="true" />
            {job.quantity} vị trí
          </span>
        )}
      </div>

      {actionError && <p className={styles.actionError} role="alert">{actionError}</p>}

      <div className={styles.actions}>
        {hasValidJobId ? (
          <Link
            className={clsx('button', styles.secondaryButton)}
            to={`/employer/jobs/${jobId}/applications`}
          >
            Xem ứng viên
          </Link>
        ) : (
          <button
            className={clsx('button', styles.secondaryButton)}
            type="button"
            disabled
            title="Không có mã tin tuyển dụng hợp lệ"
          >
            Xem ứng viên
          </button>
        )}
        <button
          className={clsx('button', styles.secondaryButton)}
          type="button"
          disabled={!hasValidJobId}
          onClick={() => onEdit(job)}
        >
          Chỉnh sửa
        </button>
        {job.active === false ? (
          <button
            className={clsx('button', 'button-outline', styles.statusButton)}
            type="button"
            disabled={!hasValidJobId || isUpdating}
            onClick={() => handleStatusUpdate(true)}
          >
            {isUpdating ? 'Đang cập nhật...' : 'Mở lại'}
          </button>
        ) : (
          <button
            className={clsx('button', styles.closeButton)}
            type="button"
            disabled={!hasValidJobId || isUpdating}
            onClick={() => {
              setActionError('')
              setIsConfirmOpen(true)
            }}
          >
            {isUpdating ? 'Đang cập nhật...' : 'Đóng tin'}
          </button>
        )}
      </div>

      <Modal
        isOpen={isConfirmOpen}
        onClose={() => {
          if (!isUpdating) setIsConfirmOpen(false)
        }}
        title="Đóng tin tuyển dụng?"
        size="sm"
        closeOnBackdrop={!isUpdating}
        footer={(
          <>
            <button
              className={clsx('button', 'button-quiet')}
              type="button"
              disabled={isUpdating}
              onClick={() => setIsConfirmOpen(false)}
            >
              Để sau
            </button>
            <button
              className={clsx('button', styles.confirmButton)}
              type="button"
              disabled={!hasValidJobId || isUpdating}
              onClick={() => handleStatusUpdate(false)}
            >
              {isUpdating ? 'Đang đóng...' : 'Đóng tin'}
            </button>
          </>
        )}
      >
        <p className={styles.confirmText}>
          Tin “{job.title}” sẽ không còn được hiển thị như một vị trí đang tuyển.
        </p>
        {actionError && <p className={styles.actionError} role="alert">{actionError}</p>}
      </Modal>
    </article>
  )
}

export default EmployerJobCard
