import clsx from 'clsx'
import ApplicationStatusBadge from '../../common/ApplicationStatusBadge/ApplicationStatusBadge.jsx'
import { APPLICATION_STATUS } from '../../../constants/applicationStatus.js'
import { formatApplicationDate, isSafeHttpUrl } from '../../../utils/formatters.js'
import styles from './ApplicantCard.module.css'

function getApplicantName(application) {
  return application.candidate?.name?.trim() || 'Ứng viên chưa cập nhật tên'
}

function getCoverLetterExcerpt(value) {
  const coverLetter = value?.trim()
  if (!coverLetter) return ''
  if (coverLetter.length <= 180) return coverLetter
  return `${coverLetter.slice(0, 177)}...`
}

function ApplicantCard({
  application,
  isUpdating,
  onView,
  onApprove,
  onReject,
}) {
  const applicantName = getApplicantName(application)
  const applicantEmail = application.candidate?.email?.trim() || 'Ứng viên chưa cung cấp email'
  const coverLetter = getCoverLetterExcerpt(application.coverLetter)
  const hasSafeCv = isSafeHttpUrl(application.cvUrl)

  return (
    <article className={styles.applicantCard}>
      <div className={styles.applicantHeader}>
        <div className={styles.applicantIdentity}>
          <span className={styles.avatar} aria-hidden="true">
            {applicantName.charAt(0).toLocaleUpperCase('vi')}
          </span>
          <div className={styles.identityCopy}>
            <h2>{applicantName}</h2>
            <p>{applicantEmail}</p>
          </div>
        </div>
        <ApplicationStatusBadge
          className={styles.statusBadge}
          status={application.status}
        />
      </div>

      <div className={styles.applicationMeta}>
        <span>
          <i className="fa-regular fa-calendar" aria-hidden="true" />
          Nộp ngày {formatApplicationDate(application.createdAt)}
        </span>
        {hasSafeCv && (
          <a href={application.cvUrl} target="_blank" rel="noopener noreferrer">
            <i className="fa-solid fa-paperclip" aria-hidden="true" />
            Xem CV
          </a>
        )}
      </div>

      {coverLetter && <p className={styles.coverLetter}>{coverLetter}</p>}

      <div className={styles.cardActions}>
        <button
          className={clsx('button', 'button-outline', styles.detailButton)}
          type="button"
          onClick={() => onView(application.id)}
        >
          Xem hồ sơ
        </button>
        {application.status !== APPLICATION_STATUS.APPROVED && (
          <button
            className={clsx('button', 'button-search', styles.approveButton)}
            type="button"
            disabled={isUpdating}
            onClick={() => onApprove(application.id)}
          >
            {isUpdating ? 'Đang cập nhật...' : 'Duyệt'}
          </button>
        )}
        {application.status !== APPLICATION_STATUS.REJECTED && (
          <button
            className={clsx('button', styles.rejectButton)}
            type="button"
            disabled={isUpdating}
            onClick={() => onReject(application.id)}
          >
            Từ chối
          </button>
        )}
      </div>
    </article>
  )
}

export default ApplicantCard
