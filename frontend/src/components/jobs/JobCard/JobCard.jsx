import clsx from 'clsx'
import { Link } from 'react-router-dom'
import { formatDeadline, formatExperience, formatSalary } from '../../../utils/formatters.js'
import styles from './JobCard.module.css'

function JobCard({ job }) {
  return (
    <article className={styles.jobCard} key={job.id}>
      <div className={styles.companyLogo} aria-hidden="true">
        {(job.title || 'V').trim().charAt(0).toLocaleUpperCase('vi')}
      </div>

      <div className={styles.jobCardMain}>
        <div className={styles.jobCardTopline}>
          <span className={styles.jobTag}>ĐANG TUYỂN</span>
          <span className={styles.jobDeadline}>{formatDeadline(job.dueDate)}</span>
        </div>
        <h3 className={styles.jobTitle}>
          <Link to={`/jobs/${job.id}`}>{job.title || 'Vị trí tuyển dụng'}</Link>
        </h3>
        <p className={styles.companyName}>Nhà tuyển dụng <span>·</span> Mã công ty {job.companyId}</p>

        <div className={styles.jobMeta}>
          <span><b className={clsx(styles.metaIcon, styles.salaryIcon)}><i className="fa-solid fa-money-bill-wave" aria-hidden="true" /></b>{formatSalary(job.minSalary, job.maxSalary)}</span>
          <span><b className={styles.metaIcon}><i className="fa-regular fa-clock" aria-hidden="true" /></b>{formatExperience(job.experience)}</span>
          {job.workType && <span><b className={styles.metaIcon}><i className="fa-solid fa-house" aria-hidden="true" /></b>{job.workType}</span>}
        </div>

        <div className={styles.jobCardBottom}>
          <span className={styles.jobCategory}>Danh mục #{job.categoryId}</span>
          <Link className={clsx('button', 'button-detail', styles.detailLink)} to={`/jobs/${job.id}`}>
            Xem chi tiết <span aria-hidden="true"><i className="fa-solid fa-arrow-right" /></span>
          </Link>
        </div>
      </div>
    </article>
  )
}

export default JobCard
