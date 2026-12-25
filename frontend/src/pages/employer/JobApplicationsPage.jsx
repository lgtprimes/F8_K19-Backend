import clsx from 'clsx'
import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ApplicantCard from '../../components/employer/ApplicantCard/ApplicantCard.jsx'
import ApplicantDetailModal from '../../components/employer/ApplicantDetailModal/ApplicantDetailModal.jsx'
import Modal from '../../components/common/Modal/Modal.jsx'
import { APPLICATION_STATUS } from '../../constants/applicationStatus.js'
import useJobApplications from '../../hooks/useJobApplications.js'
import { getEmployerJobStatus } from '../../utils/jobStatus.js'
import styles from './JobApplicationsPage.module.css'

const filters = [
  { id: 'all', label: 'Tất cả' },
  { id: APPLICATION_STATUS.PENDING, label: 'Chờ duyệt' },
  { id: APPLICATION_STATUS.APPROVED, label: 'Đã duyệt' },
  { id: APPLICATION_STATUS.REJECTED, label: 'Từ chối' },
]

function JobApplicationsContent({ jobId }) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [selectedApplicationId, setSelectedApplicationId] = useState(null)
  const [rejectionApplicationId, setRejectionApplicationId] = useState(null)
  const [rejectionNote, setRejectionNote] = useState('')
  const [actionError, setActionError] = useState('')
  const [rejectionError, setRejectionError] = useState('')
  const { request, isUpdatingApplication, retry, updateApplicationStatus } = useJobApplications(jobId)
  const applications = request.applications

  const visibleApplications = useMemo(() => {
    if (activeFilter === 'all') return applications
    return applications.filter((application) => application.status === activeFilter)
  }, [activeFilter, applications])

  const counts = useMemo(() => ({
    all: applications.length,
    [APPLICATION_STATUS.PENDING]: applications.filter(
      (application) => application.status === APPLICATION_STATUS.PENDING,
    ).length,
    [APPLICATION_STATUS.APPROVED]: applications.filter(
      (application) => application.status === APPLICATION_STATUS.APPROVED,
    ).length,
    [APPLICATION_STATUS.REJECTED]: applications.filter(
      (application) => application.status === APPLICATION_STATUS.REJECTED,
    ).length,
  }), [applications])

  const selectedApplication = applications.find(
    (application) => application.id === selectedApplicationId,
  ) || null
  const rejectionApplication = applications.find(
    (application) => application.id === rejectionApplicationId,
  ) || null
  const rejectionIsUpdating = rejectionApplication
    ? isUpdatingApplication(rejectionApplication.id)
    : false
  const job = request.job
  const jobStatus = job ? getEmployerJobStatus(job) : null

  async function approveApplication(applicationId) {
    setActionError('')
    try {
      await updateApplicationStatus(applicationId, { status: APPLICATION_STATUS.APPROVED })
    } catch (error) {
      setActionError(error.message || 'Không thể cập nhật trạng thái hồ sơ.')
    }
  }

  function openRejectionConfirmation(applicationId) {
    setRejectionApplicationId(applicationId)
    setRejectionNote('')
    setRejectionError('')
  }

  function closeRejectionConfirmation() {
    if (rejectionIsUpdating) return
    setRejectionApplicationId(null)
    setRejectionNote('')
    setRejectionError('')
  }

  async function confirmRejection() {
    if (!rejectionApplication) return

    setRejectionError('')
    try {
      await updateApplicationStatus(rejectionApplication.id, {
        status: APPLICATION_STATUS.REJECTED,
        note: rejectionNote,
      })
      setRejectionApplicationId(null)
      setRejectionNote('')
    } catch (error) {
      setRejectionError(error.message || 'Không thể cập nhật trạng thái hồ sơ.')
    }
  }

  let content
  if (request.status === 'loading') {
    content = (
      <div className={styles.loadingList} role="status" aria-label="Đang tải hồ sơ ứng tuyển">
        {[0, 1, 2].map((item) => (
          <div className={styles.loadingCard} key={item}>
            <span className={styles.skeletonTitle} />
            <span className={styles.skeletonLine} />
            <span className={styles.skeletonLineShort} />
          </div>
        ))}
      </div>
    )
  } else if (request.status === 'error') {
    const isUnavailable = request.errorKind === 'job-unavailable'
    const isInvalidId = request.errorKind === 'invalid-job-id'

    content = (
      <div className={styles.stateCard} role="alert">
        <span className={clsx(styles.stateIcon, styles.errorIcon)} aria-hidden="true">
          <i className="fa-solid fa-circle-exclamation" />
        </span>
        <h2>{isInvalidId ? 'Mã tin tuyển dụng không hợp lệ' : 'Chưa tải được hồ sơ ứng tuyển'}</h2>
        <p>
          {isInvalidId
            ? 'Hãy quay lại danh sách và chọn một tin tuyển dụng hợp lệ.'
            : request.error}
        </p>
        <div className={styles.stateActions}>
          {!isUnavailable && !isInvalidId && (
            <button className={clsx('button', 'button-search')} type="button" onClick={retry}>
              Thử lại
            </button>
          )}
          <Link className={clsx('button', 'button-outline')} to="/employer/jobs">
            Quay lại quản lý tin
          </Link>
        </div>
      </div>
    )
  } else if (applications.length === 0) {
    content = (
      <div className={styles.stateCard}>
        <span className={styles.stateIcon} aria-hidden="true">
          <i className="fa-regular fa-user" />
        </span>
        <h2>Chưa có ứng viên nào ứng tuyển</h2>
        <p>Khi có ứng viên gửi hồ sơ, danh sách sẽ xuất hiện tại đây.</p>
      </div>
    )
  } else if (visibleApplications.length === 0) {
    content = (
      <div className={styles.stateCard}>
        <span className={styles.stateIcon} aria-hidden="true">
          <i className="fa-solid fa-filter" />
        </span>
        <h2>Không có hồ sơ ở trạng thái đang lọc</h2>
        <p>Chọn trạng thái khác để xem các hồ sơ ứng tuyển còn lại.</p>
      </div>
    )
  } else {
    content = (
      <div className={styles.applicantList}>
        {visibleApplications.map((application) => (
          <ApplicantCard
            key={application.id}
            application={application}
            isUpdating={isUpdatingApplication(application.id)}
            onView={setSelectedApplicationId}
            onApprove={approveApplication}
            onReject={openRejectionConfirmation}
          />
        ))}
      </div>
    )
  }

  return (
    <section className={styles.page}>
      <div className={styles.pageContent}>
        <Link className={styles.backLink} to="/employer/jobs">
          <i className="fa-solid fa-arrow-left" aria-hidden="true" />
          Quay lại quản lý tin
        </Link>

        <header className={styles.pageHeader}>
          <span className={styles.eyebrow}>HỒ SƠ ỨNG TUYỂN</span>
          {job ? (
            <div className={styles.jobHeading}>
              <h1>{job.title || 'Vị trí tuyển dụng'}</h1>
              {jobStatus && (
                <span className={clsx(styles.jobStatus, styles[`jobStatus${jobStatus.kind}`])}>
                  {jobStatus.label}
                </span>
              )}
            </div>
          ) : (
            <h1>Ứng viên theo tin tuyển dụng</h1>
          )}
          <p>Xem hồ sơ và cập nhật trạng thái ứng tuyển của từng ứng viên.</p>
        </header>

        {request.status === 'success' && (
          <>
            <nav className={styles.filters} aria-label="Lọc hồ sơ ứng tuyển">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  className={clsx(styles.filterButton, activeFilter === filter.id && styles.filterActive)}
                  type="button"
                  aria-pressed={activeFilter === filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                >
                  {filter.label}
                  <span>{counts[filter.id]}</span>
                </button>
              ))}
            </nav>
            {actionError && <p className={styles.actionError} role="alert">{actionError}</p>}
          </>
        )}

        {content}
      </div>

      <ApplicantDetailModal
        application={selectedApplication}
        onClose={() => setSelectedApplicationId(null)}
      />

      <Modal
        isOpen={Boolean(rejectionApplication)}
        onClose={closeRejectionConfirmation}
        title="Từ chối hồ sơ ứng tuyển?"
        size="sm"
        closeOnBackdrop={!rejectionIsUpdating}
        contentClassName={styles.rejectModalContent}
        footer={(
          <>
            <button
              className={clsx('button', 'button-quiet')}
              type="button"
              disabled={rejectionIsUpdating}
              onClick={closeRejectionConfirmation}
            >
              Để sau
            </button>
            <button
              className={clsx('button', styles.rejectConfirmButton)}
              type="button"
              disabled={rejectionIsUpdating}
              onClick={confirmRejection}
            >
              {rejectionIsUpdating ? 'Đang cập nhật...' : 'Xác nhận từ chối'}
            </button>
          </>
        )}
      >
        {rejectionApplication && (
          <div className={styles.rejectModalBody}>
            <p>
              Bạn đang cập nhật hồ sơ của{' '}
              <strong>
                {rejectionApplication.candidate?.name?.trim() || 'Ứng viên chưa cập nhật tên'}
              </strong>.
            </p>
            <label>
              Ghi chú nội bộ (không bắt buộc)
              <textarea
                rows={3}
                value={rejectionNote}
                disabled={rejectionIsUpdating}
                onChange={(event) => setRejectionNote(event.target.value)}
              />
            </label>
            <small>Ghi chú sẽ được lưu khi cập nhật trạng thái.</small>
            {rejectionError && <p className={styles.actionError} role="alert">{rejectionError}</p>}
          </div>
        )}
      </Modal>
    </section>
  )
}

function JobApplicationsPage() {
  const { jobId } = useParams()
  return <JobApplicationsContent key={jobId} jobId={jobId} />
}

export default JobApplicationsPage
