import clsx from 'clsx'
import { Link } from 'react-router-dom'
import { formatDate, formatExperience, formatSalary } from '../../../utils/formatters.js'
import styles from './JobDetailSidebar.module.css'

function JobDetailSidebar({
  application,
  categoryName,
  companyName,
  isApplyDisabled,
  onApply,
  state,
  job,
}) {
  return (
    <aside className={styles.jobSidebar}>
      <section className={styles.sideCard}>
        <h2 className={styles.sidebarHeading}>Thông tin tuyển dụng</h2>
        <dl className={styles.jobFacts}>
          <div>
            <dt>Mức lương</dt>
            <dd>{formatSalary(job.minSalary, job.maxSalary)}</dd>
          </div>
          <div>
            <dt>Kinh nghiệm</dt>
            <dd>{formatExperience(job.experience)}</dd>
          </div>
          <div>
            <dt>Danh mục</dt>
            <dd>{categoryName}</dd>
          </div>
          {job.quantity > 0 && (
            <div>
              <dt>Số lượng</dt>
              <dd>{job.quantity} vị trí</dd>
            </div>
          )}
          <div>
            <dt>Hạn nộp</dt>
            <dd>{formatDate(job.dueDate)}</dd>
          </div>
        </dl>
        <button
          className={clsx('button', 'button-search', styles.applyButton)}
          type="button"
          disabled={isApplyDisabled}
          onClick={onApply}
        >
          {state.label}
        </button>
        {state.note && (
          <p
            className={clsx(styles.applyNote, application.hasApplied && styles.applySuccess)}
            role={application.hasApplied ? 'status' : undefined}
          >
            <i
              className={application.hasApplied
                ? 'fa-solid fa-circle-check'
                : 'fa-solid fa-lightbulb'}
              aria-hidden="true"
            />
            <span>{state.note}</span>
          </p>
        )}
        {application.hasApplied && (
          <Link className={styles.appliedApplicationsLink} to="/applications">
            Xem đơn đã ứng tuyển
          </Link>
        )}
      </section>

      {job.company?.description && (
        <section className={styles.sideCard}>
          <span className={styles.sectionKicker}>VỀ NHÀ TUYỂN DỤNG</span>
          <h2 className={styles.companyCardHeading}>{companyName}</h2>
          <p className={styles.companyDescription}>{job.company.description}</p>
        </section>
      )}
    </aside>
  )
}

export default JobDetailSidebar
