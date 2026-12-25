import clsx from 'clsx'
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import CompanyAvatar from '../../components/common/CompanyAvatar/CompanyAvatar.jsx'
import Pagination from '../../components/common/Pagination/Pagination.jsx'
import JobCard from '../../components/jobs/JobCard/JobCard.jsx'
import useCompanyDetail from '../../hooks/useCompanyDetail.js'
import { isSafeHttpUrl } from '../../utils/formatters.js'
import styles from './CompanyDetailPage.module.css'

function CompanyDetailContent({ id }) {
  const {
    companyRequest,
    jobsRequest,
    jobPage,
    retryRequests,
    changeJobPage,
  } = useCompanyDetail(id)
  const previousJobPage = useRef(jobPage)

  useEffect(() => {
    if (previousJobPage.current !== jobPage) {
      document.getElementById('company-jobs')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
    }
    previousJobPage.current = jobPage
  }, [jobPage])

  function renderError(title, message, notFound = false) {
    return (
      <div className={styles.stateCard} role={notFound ? undefined : 'alert'}>
        <span className={clsx(styles.stateIcon, !notFound && styles.errorIcon)}>
          <i className={`fa-solid ${notFound ? 'fa-building-circle-exclamation' : 'fa-circle-exclamation'}`} aria-hidden="true" />
        </span>
        <h1>{title}</h1>
        <p>{message}</p>
        {!notFound && (
          <button
            className={clsx('button', 'button-search', styles.stateButton)}
            type="button"
            onClick={retryRequests}
          >
            Thử lại
          </button>
        )}
        <Link className={clsx('button', 'button-outline', styles.stateButton)} to="/companies">
          Quay lại danh sách công ty
        </Link>
      </div>
    )
  }

  if (companyRequest.status === 'invalid') {
    return (
      <div className={styles.page}>
        <div className={styles.pageContent}>
          {renderError(
            'Mã công ty không hợp lệ',
            'Hãy quay lại danh sách và chọn một công ty hợp lệ.',
            true,
          )}
        </div>
      </div>
    )
  }

  if (companyRequest.status === 'loading') {
    return (
      <div className={styles.page}>
        <div className={styles.pageContent}>
          <div className={styles.stateCard} role="status">
            <span className={styles.spinner} />
            <p>Đang tải thông tin công ty...</p>
          </div>
        </div>
      </div>
    )
  }

  if (companyRequest.status === 'not-found') {
    return (
      <div className={styles.page}>
        <div className={styles.pageContent}>
          {renderError(
            'Không tìm thấy công ty',
            'Công ty không tồn tại hoặc không còn được công khai.',
            true,
          )}
        </div>
      </div>
    )
  }

  if (companyRequest.status === 'error') {
    return (
      <div className={styles.page}>
        <div className={styles.pageContent}>
          {renderError('Chưa tải được thông tin công ty', companyRequest.error)}
        </div>
      </div>
    )
  }

  const company = companyRequest.company
  const companyName = company.name?.trim() || 'Nhà tuyển dụng'
  const hasWebsite = isSafeHttpUrl(company.website)
  const hasContactInfo = Boolean(company.email || company.phone || company.nameEng || hasWebsite)

  return (
    <div className={styles.page}>
      <div className={styles.pageContent}>
        <nav className={styles.breadcrumb} aria-label="Điều hướng đường dẫn">
          <Link to="/companies">Công ty</Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{companyName}</span>
        </nav>

        <header className={styles.companyBanner}>
          <CompanyAvatar
            companyName={company.name}
            logoUrl={company.logoUrl}
            size="large"
          />
          <div className={styles.bannerInfo}>
            <span className={styles.eyebrow}>HỒ SƠ NHÀ TUYỂN DỤNG</span>
            <h1>{companyName}</h1>
            {company.nameEng?.trim() && (
              <p className={styles.englishName}>{company.nameEng.trim()}</p>
            )}
            <span className={styles.openJobsBadge}>
              {company.openJobsCount} vị trí đang tuyển
            </span>
          </div>
          {hasWebsite && (
            <a
              className={clsx('button', 'button-outline', styles.websiteButton)}
              href={company.website}
              target="_blank"
              rel="noopener noreferrer"
            >
              Website công ty <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
            </a>
          )}
        </header>

        <div className={styles.companyLayout}>
          <div className={styles.mainColumn}>
            <section className={styles.contentCard}>
              <span className={styles.sectionKicker}>VỀ CHÚNG TÔI</span>
              <h2>Giới thiệu công ty</h2>
              {company.description?.trim()
                ? <p className={styles.description}>{company.description.trim()}</p>
                : <p className={styles.muted}>Công ty chưa cập nhật nội dung giới thiệu.</p>}
            </section>

            <section className={styles.jobsSection} id="company-jobs">
              <div className={styles.jobsHeading}>
                <div>
                  <span className={styles.sectionKicker}>CƠ HỘI NGHỀ NGHIỆP</span>
                  <h2>Vị trí đang tuyển</h2>
                  <p>{company.openJobsCount} vị trí đang nhận hồ sơ</p>
                </div>
              </div>

              {jobsRequest.status === 'loading' && (
                <div className={styles.stateCard} role="status">
                  <span className={styles.spinner} />
                  <p>Đang tải việc làm...</p>
                </div>
              )}
              {jobsRequest.status === 'error' && (
                <div className={styles.stateCard} role="alert">
                  <p>{jobsRequest.error}</p>
                  <button
                    className={clsx('button', 'button-search')}
                    type="button"
                    onClick={retryRequests}
                  >
                    Thử tải lại
                  </button>
                </div>
              )}
              {jobsRequest.status === 'success' && jobsRequest.items.length === 0 && (
                <div className={styles.stateCard}>
                  <span className={styles.stateIcon}>
                    <i className="fa-regular fa-folder-open" aria-hidden="true" />
                  </span>
                  <h2>Chưa có vị trí đang tuyển</h2>
                  <p>Các cơ hội mới của công ty sẽ xuất hiện tại đây.</p>
                </div>
              )}
              {jobsRequest.status === 'success' && jobsRequest.items.length > 0 && (
                <>
                  <div className={styles.jobList}>
                    {jobsRequest.items.map((job) => (
                      <JobCard key={job.id} job={job} />
                    ))}
                  </div>
                  {jobsRequest.pagination?.totalPages > 1 && (
                    <Pagination
                      currentPage={jobPage}
                      totalPages={jobsRequest.pagination.totalPages}
                      onPageChange={changeJobPage}
                      disabled={jobsRequest.status === 'loading'}
                    />
                  )}
                </>
              )}
            </section>
          </div>

          <aside className={styles.infoCard}>
            <h2>Thông tin chung</h2>
            {hasContactInfo ? (
              <dl>
                {company.nameEng?.trim() && (
                  <div><dt>Tên tiếng Anh</dt><dd>{company.nameEng.trim()}</dd></div>
                )}
                {company.email && (
                  <div><dt>Email</dt><dd><a href={`mailto:${company.email}`}>{company.email}</a></dd></div>
                )}
                {company.phone && (
                  <div><dt>Điện thoại</dt><dd><a href={`tel:${company.phone}`}>{company.phone}</a></dd></div>
                )}
                {hasWebsite && (
                  <div><dt>Website</dt><dd><a href={company.website} target="_blank" rel="noopener noreferrer">Mở website</a></dd></div>
                )}
              </dl>
            ) : (
              <p className={styles.muted}>Công ty chưa cập nhật thông tin liên hệ.</p>
            )}
            <p className={styles.updatedAt}>
              <i className="fa-regular fa-clock" aria-hidden="true" />
              Hồ sơ công khai
            </p>
          </aside>
        </div>
      </div>
    </div>
  )
}

function CompanyDetailPage() {
  const { id } = useParams()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [id])

  return <CompanyDetailContent key={id} id={id} />
}

export default CompanyDetailPage
