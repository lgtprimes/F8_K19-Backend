import clsx from 'clsx'
import { useMemo, useState } from 'react'
import CompanyProfileForm from '../../components/employer/CompanyProfileForm/CompanyProfileForm.jsx'
import EmployerJobCard from '../../components/employer/EmployerJobCard/EmployerJobCard.jsx'
import JobFormModal from '../../components/employer/JobFormModal/JobFormModal.jsx'
import useEmployerJobs from '../../hooks/useEmployerJobs.js'
import { createJob, updateJob } from '../../services/jobs.js'
import { getEmployerJobStatus } from '../../utils/jobStatus.js'
import styles from './EmployerJobsPage.module.css'

const filters = [
  { id: 'all', label: 'Tất cả' },
  { id: 'open', label: 'Đang tuyển' },
  { id: 'closed', label: 'Đã đóng / Hết hạn' },
]

function EmployerJobsPage() {
  const [activeFilter, setActiveFilter] = useState('all')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingJob, setEditingJob] = useState(null)
  const {
    company,
    needsCompanyProfile,
    jobs,
    categories,
    loading,
    error,
    categoriesError,
    isRetryingCategories,
    isUpdatingJob,
    retry,
    retryCategories,
    createCompanyProfile,
    updateJobStatus,
  } = useEmployerJobs()

  const jobsWithStatus = useMemo(
    () => jobs.map((job) => ({ job, status: getEmployerJobStatus(job) })),
    [jobs],
  )
  const activeCount = jobsWithStatus.filter(({ status }) => status.kind === 'open').length
  const closedCount = jobs.length - activeCount
  const visibleJobs = jobsWithStatus.filter(({ status }) => {
    if (activeFilter === 'open') return status.kind === 'open'
    if (activeFilter === 'closed') return status.kind !== 'open'
    return true
  })

  function openCreateForm() {
    setEditingJob(null)
    setIsFormOpen(true)
  }

  function openEditForm(job) {
    setEditingJob(job)
    setIsFormOpen(true)
  }

  function closeForm() {
    setIsFormOpen(false)
    setEditingJob(null)
  }

  async function saveJob(payload) {
    if (editingJob) {
      await updateJob(editingJob.id, payload)
    } else {
      await createJob(payload)
    }

    closeForm()
    retry()
  }

  function getCountForFilter(filterId) {
    if (filterId === 'open') return activeCount
    if (filterId === 'closed') return closedCount
    return jobs.length
  }

  let jobsContent
  if (jobs.length === 0) {
    jobsContent = (
      <div className={styles.stateCard}>
        <span className={styles.stateIcon} aria-hidden="true">
          <i className="fa-regular fa-folder-open" />
        </span>
        <h2>Bạn chưa đăng tin tuyển dụng nào</h2>
        <p>Đăng tin đầu tiên để bắt đầu tiếp cận ứng viên phù hợp.</p>
        <button className={clsx('button', 'button-search')} type="button" onClick={openCreateForm}>
          Đăng tin đầu tiên
        </button>
      </div>
    )
  } else if (visibleJobs.length === 0) {
    jobsContent = (
      <div className={styles.stateCard}>
        <span className={styles.stateIcon} aria-hidden="true">
          <i className="fa-solid fa-filter" />
        </span>
        <h2>Không có tin phù hợp</h2>
        <p>Thử chọn một bộ lọc khác để xem các tin tuyển dụng.</p>
        <button
          className={clsx('button', 'button-outline')}
          type="button"
          onClick={() => setActiveFilter('all')}
        >
          Xem tất cả tin
        </button>
      </div>
    )
  } else {
    jobsContent = (
      <div className={styles.jobList}>
        {visibleJobs.map(({ job, status }) => (
          <EmployerJobCard
            key={job.id}
            job={job}
            status={status}
            isUpdating={isUpdatingJob(job.id)}
            onEdit={openEditForm}
            onUpdateStatus={updateJobStatus}
          />
        ))}
      </div>
    )
  }

  return (
    <section className={styles.page}>
      <div className={styles.content}>
        <header className={styles.pageHeader}>
          <span className={styles.eyebrow}>KHU VỰC NHÀ TUYỂN DỤNG</span>
          <h1>Quản lý tin tuyển dụng</h1>
          <p>Theo dõi và cập nhật các cơ hội việc làm của công ty bạn.</p>
        </header>

        {loading && (
          <div className={styles.loadingState} role="status" aria-live="polite">
            <span className={styles.spinner} aria-hidden="true" />
            <span>Đang tải thông tin nhà tuyển dụng...</span>
          </div>
        )}

        {!loading && error && (
          <div className={styles.stateCard} role="alert">
            <span className={clsx(styles.stateIcon, styles.errorIcon)} aria-hidden="true">
              <i className="fa-solid fa-triangle-exclamation" />
            </span>
            <h2>Chưa thể tải dữ liệu</h2>
            <p>{error}</p>
            <button className={clsx('button', 'button-search')} type="button" onClick={retry}>
              Thử lại
            </button>
          </div>
        )}

        {!loading && !error && needsCompanyProfile && (
          <div className={styles.profileSetup}>
            <div className={styles.setupIntro}>
              <span className={styles.setupIcon} aria-hidden="true">
                <i className="fa-regular fa-building" />
              </span>
              <h2>Hoàn tất hồ sơ nhà tuyển dụng</h2>
              <p>
                Tạo hồ sơ công ty một lần để đăng tin và quản lý các vị trí tuyển dụng.
              </p>
            </div>
            <CompanyProfileForm onSubmit={createCompanyProfile} />
          </div>
        )}

        {!loading && !error && !needsCompanyProfile && company && (
          <>
            <div className={styles.companyHeader}>
              <div className={styles.companyIdentity}>
                <span className={styles.companyMark} aria-hidden="true">
                  {(company.name || 'C').trim().charAt(0).toLocaleUpperCase('vi')}
                </span>
                <div>
                  <span className={styles.companyLabel}>CÔNG TY</span>
                  <h2>{company.name || 'Công ty của bạn'}</h2>
                </div>
              </div>
              <button
                className={clsx('button', 'button-search', styles.createButton)}
                type="button"
                onClick={openCreateForm}
              >
                <i className="fa-solid fa-plus" aria-hidden="true" />
                Đăng tin mới
              </button>
            </div>

            <div className={styles.stats} aria-label="Thống kê tin tuyển dụng">
              <article className={styles.statCard}>
                <span>Tổng tin</span>
                <strong>{jobs.length}</strong>
              </article>
              <article className={styles.statCard}>
                <span>Đang tuyển</span>
                <strong className={styles.activeStat}>{activeCount}</strong>
              </article>
              <article className={styles.statCard}>
                <span>Đã đóng / Hết hạn</span>
                <strong className={styles.closedStat}>{closedCount}</strong>
              </article>
            </div>

            <nav className={styles.filters} aria-label="Lọc tin tuyển dụng">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  className={clsx(styles.filterButton, activeFilter === filter.id && styles.filterActive)}
                  type="button"
                  aria-pressed={activeFilter === filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                >
                  {filter.label}
                  <span>{getCountForFilter(filter.id)}</span>
                </button>
              ))}
            </nav>

            {jobsContent}
          </>
        )}
      </div>

      {isFormOpen && (
        <JobFormModal
          key={editingJob?.id ?? 'new'}
          isOpen
          onClose={closeForm}
          initialJob={editingJob}
          categories={categories}
          categoriesError={categoriesError}
          isRetryingCategories={isRetryingCategories}
          retryCategories={retryCategories}
          onSave={saveJob}
        />
      )}
    </section>
  )
}

export default EmployerJobsPage
