import { useEffect, useState } from 'react'
import { getCompanyById } from '../services/company.js'
import { getJobs } from '../services/jobs.js'
import { parsePositiveSafeInteger } from '../utils/ids.js'
import { isRequestCanceled } from '../utils/isRequestCanceled.js'

const JOBS_PER_PAGE = 10

function useCompanyDetail(id) {
  const companyId = parsePositiveSafeInteger(id)
  const [companyRequest, setCompanyRequest] = useState({
    status: companyId === null ? 'invalid' : 'loading',
    company: null,
    error: '',
  })
  const [jobsRequest, setJobsRequest] = useState({
    status: companyId === null ? 'idle' : 'loading',
    items: [],
    pagination: null,
    error: '',
  })
  const [jobPage, setJobPage] = useState(1)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (companyId === null) return undefined

    const controller = new AbortController()
    let active = true

    async function loadCompany() {
      try {
        const company = await getCompanyById(companyId, { signal: controller.signal })
        if (active) setCompanyRequest({ status: 'success', company, error: '' })
      } catch (requestError) {
        if (!active || isRequestCanceled(requestError)) return

        const status = requestError.response?.status || requestError.status
        setCompanyRequest({
          status: status === 404 ? 'not-found' : 'error',
          company: null,
          error: requestError.message || 'Không thể tải thông tin công ty.',
        })
      }
    }

    loadCompany()
    return () => {
      active = false
      controller.abort()
    }
  }, [companyId, reloadKey])

  useEffect(() => {
    if (companyId === null) return undefined

    const controller = new AbortController()
    let active = true

    async function loadCompanyJobs() {
      try {
        const result = await getJobs({
          page: jobPage,
          limit: JOBS_PER_PAGE,
          companyId,
          signal: controller.signal,
        })
        if (!active) return

        setJobsRequest({
          status: 'success',
          items: result.items,
          pagination: result.pagination,
          error: '',
        })
      } catch (requestError) {
        if (!active || isRequestCanceled(requestError)) return

        setJobsRequest({
          status: 'error',
          items: [],
          pagination: null,
          error: requestError.message || 'Không thể tải danh sách việc làm.',
        })
      }
    }

    loadCompanyJobs()
    return () => {
      active = false
      controller.abort()
    }
  }, [companyId, jobPage, reloadKey])

  function retryRequests() {
    setCompanyRequest({ status: 'loading', company: null, error: '' })
    setJobsRequest({ status: 'loading', items: [], pagination: null, error: '' })
    setReloadKey((key) => key + 1)
  }

  function changeJobPage(pageNumber) {
    setJobsRequest({ status: 'loading', items: [], pagination: null, error: '' })
    setJobPage(pageNumber)
  }

  return {
    companyRequest,
    jobsRequest,
    jobPage,
    retryRequests,
    changeJobPage,
  }
}

export default useCompanyDetail
