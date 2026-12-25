import clsx from 'clsx'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import ApplicationStatusBadge from '../../components/common/ApplicationStatusBadge/ApplicationStatusBadge.jsx'
import Modal from '../../components/common/Modal/Modal.jsx'
import { getMyApplications } from '../../services/applications.js'
import { formatApplicationDate, formatSalary, getCompanyInitial, isSafeHttpUrl } from '../../utils/formatters.js'
import { parsePositiveSafeInteger } from '../../utils/ids.js'
import { hasPassedDeadline } from '../../utils/jobDates.js'
import { isRequestCanceled } from '../../utils/isRequestCanceled.js'
import styles from './MyApplicationsPage.module.css'

const APPLICATION_FALLBACKS = {
  job: 'Tin tuyển dụng không còn khả dụng',
  company: 'Thông tin nhà tuyển dụng không còn khả dụng',
  salary: 'Không còn thông tin lương',
}

function hasApplicationDetails(application) {
  return Boolean(application.coverLetter || isSafeHttpUrl(application.cvUrl))
}

function MyApplicationsPage() {
  const [retryCount, setRetryCount] = useState(0)
  const [request, setRequest] = useState({
    status: 'loading',
    applications: [],
    error: '',
  })
  const [selectedApplication, setSelectedApplication] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    async function loadApplications() {
      try {
        const applications = await getMyApplications({ signal: controller.signal })
        if (!controller.signal.aborted) {
          setRequest({ status: 'success', applications, error: '' })
        }
      } catch (error) {
        if (controller.signal.aborted || isRequestCanceled(error)) return

        setRequest({
          status: 'error',
          applications: [],
          error: error.message || 'Không thể tải danh sách đơn ứng tuyển.',
        })
      }
    }

    loadApplications()
    return () => controller.abort()
  }, [retryCount])

  function handleRetry() {
    setRequest({ status: 'loading', applications: [], error: '' })
    setRetryCount((count) => count + 1)
  }

  function renderApplication(application) {
    const job = application.job
    const company = application.company
    const hasJob = job !== null && job !== undefined
    const hasCompany = company !== null && company !== undefined
    const jobId = parsePositiveSafeInteger(job?.id)
    const jobIsActive = Boolean(job?.active)
      && !hasPassedDeadline(job?.dueDate, { treatDatePrefixAsDate: true })
    const canOpenJob = jobIsActive && jobId !== null
    const jobTitle = hasJob ? job.title ?? '' : APPLICATION_FALLBACKS.job

    return (
      <article className={styles.applicationCard} key={application.id}>
        <div className={styles.cardHeader}>
          <div className={styles.jobIdentity}>
            <span className={styles.companyMark} aria-hidden="true">
              {getCompanyInitial(company?.name, 'J')}
            </span>
            <div className={styles.jobInfo}>
              {canOpenJob ? (
                <Link className={styles.jobTitle} to={`/jobs/${jobId}`}>{jobTitle}</Link>
              ) : (
                <h2 className={styles.jobTitle}>{jobTitle}</h2>
              )}
              <p className={styles.companyName}>
                {hasCompany ? company.name ?? '' : APPLICATION_FALLBACKS.company}
              </p>
            </div>
          </div>
          <ApplicationStatusBadge
            className={styles.statusBadge}
            status={application.status}
          />
        </div>

        <div className={styles.applicationMeta}>
          <span>
            <i className="fa-solid fa-money-bill-wave" aria-hidden="true" />
            {hasJob
              ? formatSalary(job.minSalary, job.maxSalary)
              : APPLICATION_FALLBACKS.salary}
          </span>
          <span>
            <i className="fa-regular fa-calendar" aria-hidden="true" />
            Ứng tuyển ngày {formatApplicationDate(application.createdAt)}
          </span>
          {job && !jobIsActive && (
            <span className={styles.jobUnavailable}>Tin tuyển dụng đã đóng</span>
          )}
        </div>

        {hasApplicationDetails(application) && (
          <button
            className={styles.detailsButton}
            type="button"
            onClick={() => setSelectedApplication(application)}
          >
            Xem chi tiết đơn
            <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </button>
        )}
      </article>
    )
  }

  const selectedJobTitle = selectedApplication?.job?.title || 'Chi tiết đơn ứng tuyển'

  return (
    <section className={styles.applicationsPage}>
      <div className={styles.pageContent}>
        <header className={styles.pageHeader}>
          <span className={styles.eyebrow}>HỒ SƠ CỦA BẠN</span>
          <h1>Việc làm đã ứng tuyển</h1>
          <p>Theo dõi trạng thái các hồ sơ bạn đã gửi đến nhà tuyển dụng.</p>
        </header>

        {request.status === 'loading' && (
          <div className={styles.loadingList} role="status" aria-label="Đang tải đơn ứng tuyển">
            {[0, 1, 2].map((item) => (
              <div className={styles.loadingCard} key={item}>
                <span className={styles.skeletonTitle} />
                <span className={styles.skeletonLine} />
                <span className={styles.skeletonLineShort} />
              </div>
            ))}
          </div>
        )}

        {request.status === 'error' && (
          <div className={styles.stateCard} role="alert">
            <span className={styles.stateIcon}>
              <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
            </span>
            <h2>Chưa tải được danh sách đơn</h2>
            <p>{request.error}</p>
            <button
              className={clsx('button', 'button-search', styles.stateButton)}
              type="button"
              onClick={handleRetry}
            >
              Thử lại
            </button>
          </div>
        )}

        {request.status === 'success' && request.applications.length === 0 && (
          <div className={styles.stateCard}>
            <span className={styles.stateIcon}>
              <i className="fa-regular fa-file-lines" aria-hidden="true" />
            </span>
            <h2>Bạn chưa ứng tuyển công việc nào</h2>
            <p>Khám phá các cơ hội việc làm và gửi hồ sơ phù hợp với bạn.</p>
            <Link className={clsx('button', 'button-search', styles.stateButton)} to="/">
              Tìm việc ngay
            </Link>
          </div>
        )}

        {request.status === 'success' && request.applications.length > 0 && (
          <div className={styles.applicationList}>
            {request.applications.map(renderApplication)}
          </div>
        )}
      </div>

      <Modal
        isOpen={Boolean(selectedApplication)}
        onClose={() => setSelectedApplication(null)}
        title={selectedJobTitle}
        size="md"
        footer={(
          <button
            className={clsx('button', 'button-outline')}
            type="button"
            onClick={() => setSelectedApplication(null)}
          >
            Đóng
          </button>
        )}
      >
        {selectedApplication?.coverLetter && (
          <section className={styles.detailBlock}>
            <h3>Thư giới thiệu</h3>
            <p>{selectedApplication.coverLetter}</p>
          </section>
        )}
        {isSafeHttpUrl(selectedApplication?.cvUrl) && (
          <section className={styles.detailBlock}>
            <h3>Hồ sơ đính kèm</h3>
            <a href={selectedApplication.cvUrl} target="_blank" rel="noopener noreferrer">
              Mở CV
            </a>
          </section>
        )}
      </Modal>
    </section>
  )
}

export default MyApplicationsPage
