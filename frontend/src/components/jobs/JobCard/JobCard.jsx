import clsx from 'clsx'
import { Link } from 'react-router-dom'
import CompanyAvatar from '../../common/CompanyAvatar/CompanyAvatar.jsx'
import { formatDeadline, formatExperience, formatSalary } from '../../../utils/formatters.js'
import { parsePositiveSafeInteger } from '../../../utils/ids.js'
import styles from './JobCard.module.css'

function JobCard({ job }) {
  const jobId = parsePositiveSafeInteger(job?.id)
  const hasValidJobId = jobId !== null
  const detailPath = hasValidJobId ? `/jobs/${jobId}` : ''
  const companyName = job.company?.name?.trim()
  const categoryName = job.category?.name?.trim()

  return (
    <article className={clsx(styles.jobCard, hasValidJobId && styles.jobCardClickable)}>
      <CompanyAvatar
        companyName={companyName}
        jobTitle={job.title}
        logoUrl={job.company?.logoUrl}
      />

      <div className={styles.jobCardMain}>
        <div className={styles.jobCardTopline}>
          <span className={styles.jobTag}>ĐANG TUYỂN</span>
          <span className={styles.jobDeadline}>{formatDeadline(job.dueDate)}</span>
        </div>
        <h3 className={styles.jobTitle}>
          {hasValidJobId
            ? <Link to={detailPath}>{job.title || 'Vị trí tuyển dụng'}</Link>
            : job.title || 'Vị trí tuyển dụng'}
        </h3>
        <p className={styles.companyName}>{companyName || 'Nhà tuyển dụng'}</p>

        <div className={styles.jobMeta}>
          <span><b className={clsx(styles.metaIcon, styles.salaryIcon)}><i className="fa-solid fa-money-bill-wave" aria-hidden="true" /></b>{formatSalary(job.minSalary, job.maxSalary)}</span>
          <span><b className={styles.metaIcon}><i className="fa-regular fa-clock" aria-hidden="true" /></b>{formatExperience(job.experience)}</span>
          {job.workType && <span><b className={styles.metaIcon}><i className="fa-solid fa-house" aria-hidden="true" /></b>{job.workType}</span>}
        </div>

        <div className={styles.jobCardBottom}>
          {categoryName && <span className={styles.jobCategory}>{categoryName}</span>}
          <span className={clsx('button', 'button-detail', styles.detailLink)}>
            Xem chi tiết <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  )
}

export default JobCard
