import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import HeroSearch from '../../components/jobs/HeroSearch/HeroSearch.jsx'
import JobList from '../../components/jobs/JobList/JobList.jsx'
import JobSidebar from '../../components/jobs/JobSidebar/JobSidebar.jsx'
import Pagination from '../../components/common/Pagination/Pagination.jsx'
import { getJobs } from '../../services/jobs.js'
import { isRequestCanceled } from '../../utils/isRequestCanceled.js'
import styles from './JobsPage.module.css'

const JOBS_PER_PAGE = 10

function isValidPageParameter(pageValue) {
  if (pageValue === null) return true
  if (!/^[1-9]\d*$/.test(pageValue)) return false

  const pageNumber = Number(pageValue)
  const startOffset = (pageNumber - 1) * JOBS_PER_PAGE
  return Number.isSafeInteger(pageNumber) && Number.isSafeInteger(startOffset)
}

function getCurrentPage(pageValue) {
  if (!isValidPageParameter(pageValue)) return 1
  if (pageValue === null) return 1
  return Number(pageValue)
}

function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const pageValue = searchParams.get('page')
  const currentPage = getCurrentPage(pageValue)
  const keyword = searchParams.get('keyword') ?? ''
  const workType = searchParams.get('workType') || 'all'
  const [jobs, setJobs] = useState([])
  const [workTypes, setWorkTypes] = useState([])
  const [pagination, setPagination] = useState({
    page: 1,
    limit: JOBS_PER_PAGE,
    totalItems: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPrevPage: false,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const previousPageRef = useRef(currentPage)

  useEffect(() => {
    if (isValidPageParameter(pageValue)) return

    const normalizedParams = new URLSearchParams(searchParams)
    normalizedParams.delete('page')
    setSearchParams(normalizedParams, { replace: true })
  }, [pageValue, searchParams, setSearchParams])

  useEffect(() => {
    const controller = new AbortController()
    let isCancelled = false

    async function loadJobs() {
      setLoading(true)
      setError('')

      try {
        const result = await getJobs({
          page: currentPage,
          limit: JOBS_PER_PAGE,
          keyword,
          workType,
          signal: controller.signal,
        })

        if (isCancelled) return

        setJobs(result.items)
        setWorkTypes(result.workTypes)
        setPagination(result.pagination)
      } catch (requestError) {
        if (isCancelled || isRequestCanceled(requestError)) return

        setError(requestError.message || 'Không thể tải danh sách việc làm.')
      } finally {
        if (!isCancelled) setLoading(false)
      }
    }

    loadJobs()
    return () => {
      isCancelled = true
      controller.abort()
    }
  }, [currentPage, keyword, workType, reloadKey])

  useEffect(() => {
    if (previousPageRef.current !== currentPage) {
      const jobResults = document.getElementById('job-results')
      if (jobResults) {
        jobResults.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }

    previousPageRef.current = currentPage
  }, [currentPage])

  function updateFilter(parameterName, value) {
    const updatedParams = new URLSearchParams(searchParams)

    if (value && value !== 'all') {
      updatedParams.set(parameterName, value)
    } else {
      updatedParams.delete(parameterName)
    }

    updatedParams.delete('page')
    setSearchParams(updatedParams, { replace: true })
  }

  function handleKeywordChange(value) {
    updateFilter('keyword', value)
  }

  function handleWorkTypeChange(value) {
    updateFilter('workType', value)
  }

  function handlePageChange(pageNumber) {
    const updatedParams = new URLSearchParams(searchParams)

    if (pageNumber <= 1) {
      updatedParams.delete('page')
    } else {
      updatedParams.set('page', String(pageNumber))
    }

    setSearchParams(updatedParams)
  }

  function clearFilters() {
    const updatedParams = new URLSearchParams(searchParams)
    updatedParams.delete('keyword')
    updatedParams.delete('workType')
    updatedParams.delete('page')
    setSearchParams(updatedParams, { replace: true })
  }

  const pageOutOfRange = pagination.totalItems > 0
    && currentPage > pagination.totalPages

  return (
    <>
      <HeroSearch
        keyword={keyword}
        setKeyword={handleKeywordChange}
        workType={workType}
        setWorkType={handleWorkTypeChange}
        workTypes={workTypes}
      />

      <section className={styles.contentSection} id="jobs">
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.sectionKicker}>CƠ HỘI DÀNH CHO BẠN</span>
            <h2>Việc làm mới nhất</h2>
            <p className={styles.sectionDescription}>
              {loading
                ? 'Đang cập nhật danh sách việc làm...'
                : `${pagination.totalItems} cơ hội đang được tuyển dụng`}
            </p>
          </div>
          <button
            className={clsx('button', 'button-refresh')}
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading}
          >
            <span aria-hidden="true"><i className="fa-solid fa-rotate" /></span> Làm mới
          </button>
        </div>

        <div className={styles.jobsLayout}>
          <JobSidebar
            workType={workType}
            setWorkType={handleWorkTypeChange}
            workTypes={workTypes}
          />
          <div className={styles.jobResultsColumn} id="job-results">
            <JobList
              loading={loading}
              error={error}
              jobs={jobs}
              pageOutOfRange={pageOutOfRange}
              onReload={() => setReloadKey((key) => key + 1)}
              onClearFilters={clearFilters}
              onGoToFirstPage={() => handlePageChange(1)}
            />
            {!error && !pageOutOfRange && pagination.totalPages > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={pagination.totalPages}
                onPageChange={handlePageChange}
                disabled={loading}
              />
            )}
          </div>
        </div>
      </section>
    </>
  )
}

export default JobsPage
