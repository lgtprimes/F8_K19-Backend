import { useEffect, useState } from 'react'
import { getJobById, getRelatedJobs } from '../services/jobs.js'
import { parsePositiveSafeInteger } from '../utils/ids.js'
import { isRequestCanceled } from '../utils/isRequestCanceled.js'

function useJobDetail(id) {
  const jobId = parsePositiveSafeInteger(id)
  const isValidId = jobId !== null
  const [retryCount, setRetryCount] = useState(0)
  const [relatedRetryCount, setRelatedRetryCount] = useState(0)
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
        if (controller.signal.aborted || isRequestCanceled(error)) return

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

  const relatedJobId = request.status === 'success' ? request.job?.id : null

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

  function retry() {
    setRequest({ status: 'loading', job: null, error: '' })
    setRetryCount((count) => count + 1)
  }

  function retryRelated() {
    setRelatedRequest({ status: 'loading', items: [], matchType: null, error: '' })
    setRelatedRetryCount((count) => count + 1)
  }

  return { jobId, request, relatedRequest, retry, retryRelated }
}

export default useJobDetail
