import clsx from 'clsx'
import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import ApplyJobModal from '../../components/applications/ApplyJobModal/ApplyJobModal.jsx'
import LoginPromptModal from '../../components/auth/LoginPromptModal/LoginPromptModal.jsx'
import CompanyAvatar from '../../components/common/CompanyAvatar/CompanyAvatar.jsx'
import JobDetailSidebar from '../../components/jobs/JobDetailSidebar/JobDetailSidebar.jsx'
import RelatedJobsSection from '../../components/jobs/RelatedJobsSection/RelatedJobsSection.jsx'
import { getJobById, getRelatedJobs } from '../../services/jobs.js'
import { formatDeadline, formatExperience, formatSalary } from '../../utils/formatters.js'
import { parsePositiveSafeInteger } from '../../utils/ids.js'
import { hasPassedDeadline } from '../../utils/jobDates.js'
import { isRequestCanceled } from '../../utils/isRequestCanceled.js'
import useJobApplication from '../../hooks/useJobApplication.js'
import styles from './JobDetailPage.module.css'

function isJobClosed(job) {
  if (job.active === false) return true
  return hasPassedDeadline(job.dueDate)
}

function DetailSection({ title, content }) {
  if (!content) return null

  return (
    <section className={styles.detailSection}>
      <h2>{title}</h2>
      <p>{content}</p>
    </section>
  )
}

function CompanyIdentity({ job, companyName }) {
  const companyId = parsePositiveSafeInteger(job.company?.id)
  const hasValidCompanyId = companyId !== null

  const identity = (
    <>
      <CompanyAvatar
        companyName={job.company?.name}
        jobTitle={job.title}
        logoUrl={job.company?.logoUrl}
      />
      <span className={styles.companyInfo}>
        <span className={styles.jobTag}>ĐANG TUYỂN</span>
        <span className={styles.companyName}>{companyName}</span>
      </span>
    </>
  )

  if (!hasValidCompanyId) {
    return <div className={styles.companyIdentity}>{identity}</div>
  }

  return (
    <Link className={styles.companyIdentityLink} to={`/companies/${companyId}`}>
      {identity}
    </Link>
  )
}

function getApplyButtonState({
  applicationCheckStatus,
  hasApplied,
  isAuthenticated,
  isAuthLoading,
  isCandidate,
  isChecking,
  isClosed,
  message,
}) {
  let label = 'Ứng tuyển'

  if (hasApplied) {
    label = 'Đã ứng tuyển'
  } else if (isAuthLoading || isChecking) {
    label = 'Đang kiểm tra...'
  }

  if (isClosed) {
    return { label, note: 'Tin tuyển dụng đã đóng hoặc quá hạn nhận hồ sơ.' }
  }

  if (isAuthLoading) {
    return { label, note: 'Đang kiểm tra phiên đăng nhập...' }
  }

  if (isAuthenticated && !isCandidate) {
    return { label, note: 'Chỉ tài khoản ứng viên mới có thể ứng tuyển.' }
  }

  if (hasApplied) {
    return { label, note: message || 'Bạn đã ứng tuyển tin tuyển dụng này.' }
  }

  if (isChecking) {
    return { label, note: 'Đang kiểm tra trạng thái ứng tuyển...' }
  }

  if (applicationCheckStatus === 'error') {
    return { label, note: 'Chưa kiểm tra được đơn đã gửi. Bạn vẫn có thể nộp hồ sơ.' }
  }

  return { label, note: '' }
}

function JobDetailContent({ id }) {
  const location = useLocation()
  const navigate = useNavigate()
  const [retryCount, setRetryCount] = useState(0)
  const [relatedRetryCount, setRelatedRetryCount] = useState(0)
  const [isLoginPromptOpen, setIsLoginPromptOpen] = useState(false)
  const jobId = parsePositiveSafeInteger(id)
  const isValidId = jobId !== null
  const [request, setRequest] = useState(() => ({
    status: isValidId ? 'loading' : 'not-found',
    job: null,
    error: '',
  }))
  const [relatedRequest, setRelatedRequest] = useState({
    status: isValidId ? 'loading' : 'idle',
    items: [],
    matchType: null,
    error: '',
  })

  useEffect(() => {
    if (!isValidId) return undefined

    const controller = new AbortController()

    async function loadJob() {
      try {
        const job = await getJobById(jobId, { signal: controller.signal })
        if (controller.signal.aborted) return

        if (job.deletedAt) {
          setRequest({ status: 'not-found', job: null, error: '' })
          return
        }

        setRequest({ status: 'success', job, error: '' })
      } catch (error) {
        if (isRequestCanceled(error)) return

        setRequest({
          status: error.status === 404 ? 'not-found' : 'error',
          job: null,
          error: error.message || 'Không thể tải thông tin việc làm.',
        })
      }
    }

    loadJob()
    return () => controller.abort()
  }, [id, isValidId, jobId, retryCount])

  const job = request.job
  const relatedJobId = request.status === 'success' ? job?.id : null
  const companyName = job?.company?.name?.trim() || 'Nhà tuyển dụng'
  const categoryName = job?.category?.name?.trim() || 'Danh mục không xác định'
  const isClosed = job ? isJobClosed(job) : false
  const application = useJobApplication(jobId, isClosed, request.status === 'success')
  const applyButtonState = getApplyButtonState({
    applicationCheckStatus: application.applicationCheckStatus,
    hasApplied: application.hasApplied,
    isAuthenticated: application.isAuthenticated,
    isAuthLoading: application.isAuthLoading,
    isCandidate: application.isCandidate,
    isChecking: application.isChecking,
    isClosed,
    message: application.message,
  })
  const isApplyDisabled = isClosed
    || application.isAuthLoading
    || (application.isAuthenticated && !application.isCandidate)
    || application.hasApplied
    || application.isChecking
    || application.isApplySubmitting

  useEffect(() => {
    if (relatedJobId === null || relatedJobId === undefined) return undefined

    const controller = new AbortController()

    async function loadRelatedJobs() {
      try {
        const result = await getRelatedJobs(relatedJobId, { signal: controller.signal })
        if (controller.signal.aborted) return

        setRelatedRequest({
          status: 'success',
          items: result.items,
          matchType: result.matchType,
          error: '',
        })
      } catch (requestError) {
        if (controller.signal.aborted || isRequestCanceled(requestError)) return

        setRelatedRequest({
          status: 'error',
          items: [],
          matchType: null,
          error: requestError.message || 'Không thể tải việc làm gợi ý.',
        })
      }
    }

    loadRelatedJobs()
    return () => controller.abort()
  }, [relatedJobId, relatedRetryCount])

  function handleApplyClick() {
    if (!application.isAuthenticated) {
      setIsLoginPromptOpen(true)
      return
    }

    if (application.isCandidate && !isClosed && !application.hasApplied && !application.isChecking) {
      application.openForm()
    }
  }

  function handleLogin() {
    setIsLoginPromptOpen(false)
    navigate('/login', {
      state: {
        from: `${location.pathname}${location.search}`,
        message: 'Vui lòng đăng nhập bằng tài khoản ứng viên để ứng tuyển.',
      },
    })
  }

  function handleRetry() {
    setRequest({ status: 'loading', job: null, error: '' })
    setRetryCount((count) => count + 1)
  }

  function handleRelatedRetry() {
    setRelatedRequest({ status: 'loading', items: [], matchType: null, error: '' })
    setRelatedRetryCount((count) => count + 1)
  }

  return (
    <section className={styles.jobDetailPage}>
      <div className={styles.pageContent}>
        <Link className={styles.backLink} to="/">
          <i className="fa-solid fa-arrow-left" aria-hidden="true" />
          Quay lại danh sách việc làm
        </Link>

        {request.status === 'loading' && (
          <div className={styles.loadingCard} role="status" aria-label="Đang tải thông tin việc làm">
            <span className={clsx(styles.skeleton, styles.skeletonKicker)} />
            <span className={clsx(styles.skeleton, styles.skeletonTitle)} />
            <span className={clsx(styles.skeleton, styles.skeletonSubtitle)} />
            <span className={clsx(styles.skeleton, styles.skeletonMeta)} />
            <span className={clsx(styles.skeleton, styles.skeletonBody)} />
            <span className={clsx(styles.skeleton, styles.skeletonBodyShort)} />
          </div>
        )}

        {request.status === 'error' && (
          <div className={styles.stateCard} role="alert">
            <span className={styles.stateIcon}>
              <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
            </span>
            <h1>Chưa tải được thông tin việc làm</h1>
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

        {request.status === 'not-found' && (
          <div className={styles.stateCard}>
            <span className={styles.stateIcon}>
              <i className="fa-regular fa-file-lines" aria-hidden="true" />
            </span>
            <h1>Không tìm thấy việc làm</h1>
            <p>Tin tuyển dụng không tồn tại, đã ngừng hoạt động hoặc đường dẫn không hợp lệ.</p>
            <Link className={clsx('button', 'button-search', styles.stateButton)} to="/">
              Quay lại danh sách việc làm
            </Link>
          </div>
        )}

        {request.status === 'success' && job && (
          <>
            <div className={styles.jobLayout}>
              <article className={styles.jobContent}>
                <header className={styles.jobHeader}>
                  <div className={styles.jobTopline}>
                    <div className={styles.jobIdentity}>
                      <CompanyIdentity job={job} companyName={companyName} />
                    </div>
                    <span className={styles.deadline}>{formatDeadline(job.dueDate)}</span>
                  </div>
                  <h1>{job.title || 'Vị trí tuyển dụng'}</h1>

                  <div className={styles.jobMeta}>
                    <span>
                      <i className="fa-solid fa-money-bill-wave" aria-hidden="true" />
                      {formatSalary(job.minSalary, job.maxSalary)}
                    </span>
                    <span>
                      <i className="fa-regular fa-clock" aria-hidden="true" />
                      {formatExperience(job.experience)}
                    </span>
                    {job.workType && (
                      <span><i className="fa-solid fa-house" aria-hidden="true" />{job.workType}</span>
                    )}
                    {job.workingTime && (
                      <span><i className="fa-regular fa-calendar" aria-hidden="true" />{job.workingTime}</span>
                    )}
                  </div>
                </header>

                <div className={styles.jobSections}>
                  <DetailSection title="Mô tả công việc" content={job.description} />
                  <DetailSection title="Yêu cầu ứng viên" content={job.requirement} />
                  <DetailSection title="Quyền lợi" content={job.benefit} />
                  <DetailSection title="Trình độ" content={job.qualification} />
                </div>
              </article>

              <JobDetailSidebar
                application={application}
                categoryName={categoryName}
                companyName={companyName}
                isApplyDisabled={isApplyDisabled}
                onApply={handleApplyClick}
                state={applyButtonState}
                job={job}
              />
            </div>
            <RelatedJobsSection
              request={relatedRequest}
              onRetry={handleRelatedRetry}
            />
          </>
        )}
      </div>

      <LoginPromptModal
        isOpen={isLoginPromptOpen}
        onClose={() => setIsLoginPromptOpen(false)}
        onLogin={handleLogin}
      />

      {application.isApplicationFormOpen && (
        <ApplyJobModal
          error={application.error}
          isSubmitting={application.isApplySubmitting}
          onClose={application.closeForm}
          onSubmit={application.submitApplication}
        />
      )}
    </section>
  )
}

function JobDetailPage() {
  const { id } = useParams()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  return <JobDetailContent key={id} id={id} />
}

export default JobDetailPage
