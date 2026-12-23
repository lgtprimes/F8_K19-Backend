import clsx from 'clsx'
import JobCard from '../JobCard/JobCard.jsx'
import styles from './RelatedJobsSection.module.css'

function RelatedJobsSection({ request, onRetry }) {
  if (request.status === 'success' && request.items.length === 0) return null

  let title = 'Việc làm liên quan'
  if (request.matchType === 'latest') {
    title = 'Việc làm khác có thể bạn quan tâm'
  }

  return (
    <section className={styles.section} aria-labelledby="related-jobs-title">
      <div className={styles.heading}>
        <span className={styles.eyebrow}>KHÁM PHÁ THÊM</span>
        <h2 id="related-jobs-title">{title}</h2>
      </div>

      {request.status === 'loading' && (
        <p className={styles.message} role="status">Đang tải việc làm gợi ý...</p>
      )}
      {request.status === 'error' && (
        <div className={styles.error} role="alert">
          <p>{request.error}</p>
          <button
            className={clsx('button', 'button-outline')}
            type="button"
            onClick={onRetry}
          >
            Thử lại
          </button>
        </div>
      )}
      {request.status === 'success' && request.items.length > 0 && (
        <div className={styles.jobGrid}>
          {request.items.map((job) => <JobCard key={job.id} job={job} />)}
        </div>
      )}
    </section>
  )
}

export default RelatedJobsSection
