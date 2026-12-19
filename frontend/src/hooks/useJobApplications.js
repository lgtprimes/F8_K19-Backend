import { useCallback, useEffect, useRef, useState } from 'react'
import {
  getEmployerApplications,
  updateApplicationStatus as updateApplicationStatusRequest,
} from '../services/applications.js'
import { getMyJobs } from '../services/jobs.js'
import { isRequestCanceled } from '../utils/isRequestCanceled.js'

function getValidJobId(jobId) {
  const jobIdString = String(jobId ?? '')
  if (!/^[1-9]\d*$/.test(jobIdString)) return null

  const parsedJobId = Number(jobIdString)
  if (!Number.isSafeInteger(parsedJobId)) return null

  return parsedJobId
}

function getErrorMessage(error, fallback) {
  return error?.message || fallback
}

function useJobApplications(jobId) {
  const numericJobId = getValidJobId(jobId)
  const [request, setRequest] = useState(() => {
    if (numericJobId !== null) {
      return { status: 'loading', job: null, applications: [], error: '', errorKind: '' }
    }

    return {
      status: 'error',
      job: null,
      applications: [],
      error: 'Mã tin tuyển dụng không hợp lệ.',
      errorKind: 'invalid-job-id',
    }
  })
  const [retryCount, setRetryCount] = useState(0)
  const [updatingId, setUpdatingId] = useState(null)
  const updatingIdsRef = useRef(new Set())

  useEffect(() => {
    if (numericJobId === null) return undefined

    const controller = new AbortController()

    async function loadJobApplications() {
      const [jobsResult, applicationsResult] = await Promise.allSettled([
        getMyJobs({ signal: controller.signal }),
        getEmployerApplications({ jobId: numericJobId, signal: controller.signal }),
      ])

      if (controller.signal.aborted) return

      if (jobsResult.status === 'rejected') {
        if (isRequestCanceled(jobsResult.reason)) return

        setRequest({
          status: 'error',
          job: null,
          applications: [],
          error: getErrorMessage(jobsResult.reason, 'Không thể xác minh tin tuyển dụng.'),
          errorKind: 'request',
        })
        return
      }

      const ownedJob = jobsResult.value.find((job) => Number(job.id) === numericJobId)
      if (!ownedJob) {
        setRequest({
          status: 'error',
          job: null,
          applications: [],
          error: 'Không tìm thấy tin tuyển dụng hoặc bạn không có quyền truy cập',
          errorKind: 'job-unavailable',
        })
        return
      }

      if (applicationsResult.status === 'rejected') {
        if (isRequestCanceled(applicationsResult.reason)) return

        setRequest({
          status: 'error',
          job: ownedJob,
          applications: [],
          error: getErrorMessage(applicationsResult.reason, 'Không thể tải hồ sơ ứng tuyển.'),
          errorKind: 'request',
        })
        return
      }

      setRequest({
        status: 'success',
        job: ownedJob,
        applications: applicationsResult.value,
        error: '',
        errorKind: '',
      })
    }

    loadJobApplications()
    return () => controller.abort()
  }, [numericJobId, retryCount])

  const retry = useCallback(() => {
    if (numericJobId === null) return

    setRequest({
      status: 'loading',
      job: null,
      applications: [],
      error: '',
      errorKind: '',
    })
    setRetryCount((count) => count + 1)
  }, [numericJobId])

  const updateApplicationStatus = useCallback(async (applicationId, payload) => {
    updatingIdsRef.current.add(applicationId)
    setUpdatingId(applicationId)

    try {
      const updatedApplication = await updateApplicationStatusRequest(applicationId, payload)

      setRequest((current) => {
        if (current.status !== 'success') return current

        return {
          ...current,
          applications: current.applications.map((application) => {
            if (application.id !== applicationId) return application

            return {
              ...application,
              ...updatedApplication,
              candidate: updatedApplication.candidate ?? application.candidate,
              job: updatedApplication.job ?? application.job,
              company: updatedApplication.company ?? application.company,
            }
          }),
        }
      })

      return updatedApplication
    } finally {
      updatingIdsRef.current.delete(applicationId)
      const pendingIds = [...updatingIdsRef.current]
      setUpdatingId(pendingIds[pendingIds.length - 1] ?? null)
    }
  }, [])

  const isUpdatingApplication = useCallback(
    (applicationId) => updatingIdsRef.current.has(applicationId),
    [],
  )

  return {
    request,
    updatingId,
    isUpdatingApplication,
    retry,
    updateApplicationStatus,
  }
}

export default useJobApplications
