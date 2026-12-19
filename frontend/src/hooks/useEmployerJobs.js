import { useCallback, useEffect, useRef, useState } from 'react'
import { createCompany as createCompanyRequest, getMyCompany } from '../services/company.js'
import { getCategories } from '../services/categories.js'
import { getMyJobs, updateJobStatus as updateJobStatusRequest } from '../services/jobs.js'
import { isRequestCanceled } from '../utils/isRequestCanceled.js'

function getErrorMessage(error, fallback) {
  return error?.message || fallback
}

function useEmployerJobs() {
  const [company, setCompany] = useState(null)
  const [needsCompanyProfile, setNeedsCompanyProfile] = useState(false)
  const [jobs, setJobs] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [categoriesError, setCategoriesError] = useState('')
  const [isRetryingCategories, setIsRetryingCategories] = useState(false)
  const [updatingJobId, setUpdatingJobId] = useState(null)
  const [reloadKey, setReloadKey] = useState(0)
  const dataControllerRef = useRef(null)
  const categoriesControllerRef = useRef(null)
  const pendingStatusUpdatesRef = useRef(new Set())

  const loadJobsAndCategories = useCallback(async (signal) => {
    const [jobsResult, categoriesResult] = await Promise.allSettled([
      getMyJobs({ signal }),
      getCategories({ signal }),
    ])

    if (signal.aborted) return

    if (jobsResult.status === 'fulfilled') {
      setJobs(jobsResult.value)
      setError('')
    } else if (!isRequestCanceled(jobsResult.reason)) {
      setJobs([])
      setError(getErrorMessage(jobsResult.reason, 'Không thể tải tin tuyển dụng của bạn.'))
    }

    if (categoriesResult.status === 'fulfilled') {
      setCategories(categoriesResult.value)
      setCategoriesError('')
    } else if (!isRequestCanceled(categoriesResult.reason)) {
      setCategoriesError(getErrorMessage(categoriesResult.reason, 'Không thể tải danh mục ngành nghề.'))
    }
  }, [])

  const loadCompanyData = useCallback(async (signal) => {
    try {
      const currentCompany = await getMyCompany({ signal })
      if (signal.aborted) return

      setCompany(currentCompany)
      setNeedsCompanyProfile(false)
      await loadJobsAndCategories(signal)
    } catch (requestError) {
      if (signal.aborted || isRequestCanceled(requestError)) return

      if (requestError.status === 404) {
        setCompany(null)
        setJobs([])
        setCategories([])
        setCategoriesError('')
        setNeedsCompanyProfile(true)
        return
      }

      setNeedsCompanyProfile(false)
      setError(getErrorMessage(requestError, 'Không thể tải thông tin nhà tuyển dụng.'))
    } finally {
      if (!signal.aborted) setLoading(false)
    }
  }, [loadJobsAndCategories])

  useEffect(() => {
    const controller = new AbortController()
    dataControllerRef.current = controller
    Promise.resolve().then(() => {
      if (!controller.signal.aborted) loadCompanyData(controller.signal)
    })

    return () => {
      controller.abort()
      dataControllerRef.current?.abort()
      categoriesControllerRef.current?.abort()
      dataControllerRef.current = null
      categoriesControllerRef.current = null
    }
  }, [loadCompanyData, reloadKey])

  const retry = useCallback(() => {
    setLoading(true)
    setError('')
    setCategoriesError('')
    setReloadKey((key) => key + 1)
  }, [])

  const retryCategories = useCallback(async () => {
    categoriesControllerRef.current?.abort()
    const controller = new AbortController()
    categoriesControllerRef.current = controller
    setIsRetryingCategories(true)
    setCategoriesError('')

    try {
      setCategories(await getCategories({ signal: controller.signal }))
    } catch (requestError) {
      if (!isRequestCanceled(requestError)) {
        setCategoriesError(getErrorMessage(requestError, 'Không thể tải danh mục ngành nghề.'))
      }
    } finally {
      if (categoriesControllerRef.current === controller) {
        categoriesControllerRef.current = null
        setIsRetryingCategories(false)
      }
    }
  }, [])

  const createCompanyProfile = useCallback(async (payload) => {
    const createdCompany = await createCompanyRequest(payload)
    setCompany(createdCompany)
    setNeedsCompanyProfile(false)
    setError('')
    setLoading(true)

    dataControllerRef.current?.abort()
    categoriesControllerRef.current?.abort()
    const controller = new AbortController()
    dataControllerRef.current = controller
    categoriesControllerRef.current = controller

    try {
      await loadJobsAndCategories(controller.signal)
    } finally {
      if (!controller.signal.aborted) setLoading(false)
    }

    return createdCompany
  }, [loadJobsAndCategories])

  const updateJobStatus = useCallback(async (jobId, active) => {
    pendingStatusUpdatesRef.current.add(jobId)
    setUpdatingJobId(jobId)

    try {
      const updatedJob = await updateJobStatusRequest(jobId, active)
      setJobs((currentJobs) => currentJobs.map((job) => (
        job.id === jobId ? { ...job, ...updatedJob } : job
      )))
      return updatedJob
    } finally {
      pendingStatusUpdatesRef.current.delete(jobId)
      const pendingIds = [...pendingStatusUpdatesRef.current]
      setUpdatingJobId(pendingIds[pendingIds.length - 1] ?? null)
    }
  }, [])

  const isUpdatingJob = useCallback(
    (jobId) => pendingStatusUpdatesRef.current.has(jobId),
    [],
  )

  return {
    company,
    needsCompanyProfile,
    jobs,
    categories,
    loading,
    error,
    categoriesError,
    isRetryingCategories,
    updatingJobId,
    isUpdatingJob,
    retry,
    retryCategories,
    createCompanyProfile,
    updateJobStatus,
  }
}

export default useEmployerJobs
