import clsx from 'clsx'
import JobCard from '../JobCard/JobCard.jsx'
import styles from './JobList.module.css'

function JobList({
  loading,
  error,
  jobs,
  pageOutOfRange,
  onReload,
  onClearFilters,
  onGoToFirstPage,
}) {
  return (
    <div className={styles.jobResults} aria-live="polite">
      {loading && (
        <div className={styles.stateCard}>
          <span className={styles.spinner} />
          <p>Đang tải việc làm...</p>
        </div>
      )}

      {!loading && error && (
        <div className={clsx(styles.stateCard, styles.stateError)}>
          <span className={styles.stateSymbol}><i className="fa-solid fa-circle-exclamation" aria-hidden="true" /></span>
          <h3>Chưa tải được danh sách việc làm</h3>
          <p>{error}</p>
          <button className={clsx('button', 'button-search')} type="button" onClick={onReload}>
            Thử lại
          </button>
        </div>
      )}

      {!loading && !error && pageOutOfRange && (
        <div className={styles.stateCard}>
          <span className={styles.stateSymbol}><i className="fa-solid fa-triangle-exclamation" aria-hidden="true" /></span>
          <h3>Trang bạn chọn vượt quá số trang hiện có</h3>
          <p>Hãy quay về trang đầu để xem các việc làm hiện đang được tuyển.</p>
          <button className={clsx('button', 'button-outline')} type="button" onClick={onGoToFirstPage}>
            Về trang đầu
          </button>
        </div>
      )}

      {!loading && !error && !pageOutOfRange && jobs.length === 0 && (
        <div className={styles.stateCard}>
          <span className={styles.stateSymbol}><i className="fa-solid fa-magnifying-glass" aria-hidden="true" /></span>
          <h3>Chưa tìm thấy việc làm phù hợp</h3>
          <p>Thử từ khóa khác hoặc xóa bộ lọc để xem thêm cơ hội.</p>
          <button className={clsx('button', 'button-outline')} type="button" onClick={onClearFilters}>
            Xóa bộ lọc
          </button>
        </div>
      )}

      {!loading && !error && !pageOutOfRange && jobs.map((job) => (
        <JobCard key={job.id} job={job} />
      ))}
    </div>
  )
}

export default JobList
