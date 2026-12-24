import clsx from 'clsx'
import Modal from '../../common/Modal/Modal.jsx'
import ApplicationStatusBadge from '../../common/ApplicationStatusBadge/ApplicationStatusBadge.jsx'
import { APPLICATION_STATUS_META } from '../../../constants/applicationStatus.js'
import { formatApplicationDate, isSafeHttpUrl } from '../../../utils/formatters.js'
import styles from './ApplicantDetailModal.module.css'

function ApplicantDetailModal({ application, onClose }) {
  const candidate = application?.candidate
  const status = APPLICATION_STATUS_META[application?.status]
  const candidateName = candidate?.name?.trim() || 'Ứng viên chưa cập nhật tên'

  return (
    <Modal
      isOpen={Boolean(application)}
      onClose={onClose}
      title="Hồ sơ ứng viên"
      size="md"
      showCloseButton
      footer={(
        <button className={clsx('button', 'button-outline')} type="button" onClick={onClose}>
          Đóng
        </button>
      )}
    >
      {application && (
        <div className={styles.details}>
          <div className={styles.identity}>
            <span className={styles.avatar} aria-hidden="true">
              {candidateName.charAt(0).toLocaleUpperCase('vi')}
            </span>
            <div className={styles.identityCopy}>
              <h3>{candidateName}</h3>
              <p>{candidate?.email?.trim() || 'Ứng viên chưa cung cấp email'}</p>
            </div>
          </div>

          <div className={styles.meta}>
            {candidate?.id != null && <span>Mã ứng viên #{candidate.id}</span>}
            <span>Ngày nộp {formatApplicationDate(application.createdAt)}</span>
            {status && (
              <ApplicationStatusBadge
                className={styles.statusBadge}
                status={application.status}
              />
            )}
          </div>

          <section className={styles.detailSection}>
            <h4>Thư giới thiệu</h4>
            {application.coverLetter?.trim()
              ? <p>{application.coverLetter}</p>
              : <p className={styles.muted}>Ứng viên chưa đính kèm thư giới thiệu.</p>}
          </section>

          <section className={styles.detailSection}>
            <h4>CV đính kèm</h4>
            {isSafeHttpUrl(application.cvUrl) ? (
              <a className={styles.cvLink} href={application.cvUrl} target="_blank" rel="noopener noreferrer">
                <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
                Mở CV trong tab mới
              </a>
            ) : (
              <p className={styles.muted}>Ứng viên chưa cung cấp liên kết CV hợp lệ.</p>
            )}
          </section>
        </div>
      )}
    </Modal>
  )
}

export default ApplicantDetailModal
