import clsx from 'clsx'
import { useEffect, useState } from 'react'
import CompanyCard from '../../components/company/CompanyCard/CompanyCard.jsx'
import { getCompanies } from '../../services/company.js'
import { isRequestCanceled } from '../../utils/isRequestCanceled.js'
import styles from './CompaniesPage.module.css'

function CompaniesPage() {
  const [keyword, setKeyword] = useState('')
  const [submittedKeyword, setSubmittedKeyword] = useState('')
  const [hiringOnly, setHiringOnly] = useState(false)
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadCompanies() {
      setLoading(true)
      setError('')

      try {
        const results = await getCompanies({
          keyword: submittedKeyword,
          hiringOnly,
          signal: controller.signal,
        })
        if (active) setCompanies(results)
      } catch (requestError) {
        if (!active || isRequestCanceled(requestError)) return
        setError(requestError.message || 'Không thể tải danh sách công ty.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadCompanies()
    return () => {
      active = false
      controller.abort()
    }
  }, [submittedKeyword, hiringOnly, reloadKey])

  function submitSearch(event) {
    event.preventDefault()
    setSubmittedKeyword(keyword.trim())
  }

  function clearFilters() {
    setKeyword('')
    setSubmittedKeyword('')
    setHiringOnly(false)
  }

  let content
  if (loading) {
    content = (
      <div className={styles.stateCard} role="status">
        <span className={styles.spinner} />
        <p>Đang tải danh sách công ty...</p>
      </div>
    )
  } else if (error) {
    content = (
      <div className={styles.stateCard} role="alert">
        <span className={clsx(styles.stateIcon, styles.errorIcon)}>
          <i className="fa-solid fa-circle-exclamation" aria-hidden="true" />
        </span>
        <h2>Chưa tải được danh sách công ty</h2>
        <p>{error}</p>
        <button
          className={clsx('button', 'button-search')}
          type="button"
          onClick={() => setReloadKey((key) => key + 1)}
        >
          Thử lại
        </button>
      </div>
    )
  } else if (companies.length === 0) {
    content = (
      <div className={styles.stateCard}>
        <span className={styles.stateIcon}>
          <i className="fa-regular fa-building" aria-hidden="true" />
        </span>
        <h2>Chưa tìm thấy công ty phù hợp</h2>
        <p>Thử từ khóa khác hoặc xóa bộ lọc để xem thêm công ty.</p>
        <button
          className={clsx('button', 'button-outline')}
          type="button"
          onClick={clearFilters}
        >
          Xóa bộ lọc
        </button>
      </div>
    )
  } else {
    content = (
      <div className={styles.companyGrid}>
        {companies.map((company) => (
          <CompanyCard key={company.id} company={company} />
        ))}
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <span className={styles.eyebrow}>KHÁM PHÁ NHÀ TUYỂN DỤNG</span>
          <h1>Tìm hiểu về các công ty</h1>
          <p>Khám phá doanh nghiệp và những cơ hội nghề nghiệp đang mở.</p>
          <form className={styles.searchForm} onSubmit={submitSearch}>
            <label className={styles.searchField}>
              <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
              <span className={styles.visuallyHidden}>Tìm theo tên công ty</span>
              <input
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Nhập tên công ty..."
              />
            </label>
            <button className={clsx('button', 'button-search')} type="submit">
              Tìm công ty
            </button>
          </form>
        </div>
      </section>

      <section className={styles.content}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionKicker}>DOANH NGHIỆP</span>
            <h2>Công ty nổi bật</h2>
            <p>
              {loading ? 'Đang cập nhật danh sách...' : `${companies.length} công ty`}
            </p>
          </div>
          <div className={styles.headingActions}>
            <label className={styles.filterLabel} htmlFor="company-hiring-filter">
              Việc làm
            </label>
            <select
              id="company-hiring-filter"
              value={hiringOnly ? 'hiring' : 'all'}
              onChange={(event) => setHiringOnly(event.target.value === 'hiring')}
            >
              <option value="all">Tất cả</option>
              <option value="hiring">Đang tuyển dụng</option>
            </select>
            <button
              className={clsx('button', 'button-refresh')}
              type="button"
              disabled={loading}
              onClick={() => setReloadKey((key) => key + 1)}
            >
              Làm mới
            </button>
          </div>
        </div>
        {content}
      </section>
    </div>
  )
}

export default CompaniesPage
