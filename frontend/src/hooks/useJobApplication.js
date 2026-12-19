import { useCallback, useEffect, useState } from 'react'
import { USER_ROLES } from '../constants/userRoles.js'
import { useAuth } from '../context/auth-context.js'
import { applyJob, getMyApplications } from '../services/applications.js'
import { isRequestCanceled } from '../utils/isRequestCanceled.js'

function useJobApplication(jobId, isClosed, isJobLoaded) {
  const { user, isAuthenticated, isAuthLoading } = useAuth()
  const isCandidate = user?.role === USER_ROLES.CANDIDATE
  const shouldCheckApplication = isJobLoaded && isAuthenticated && isCandidate
  const checkKey = `${jobId}:${shouldCheckApplication}`
  const [check, setCheck] = useState(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!shouldCheckApplication) return undefined

    const controller = new AbortController()

    async function checkApplication() {
      try {
        const applications = await getMyApplications({ signal: controller.signal })
        if (controller.signal.aborted) return

        const hasApplied = applications.some((application) => Number(application.jobId) === jobId)
        setCheck({
          key: checkKey,
          status: 'loaded',
          hasApplied,
        })
        if (hasApplied) setMessage('Bạn đã ứng tuyển tin tuyển dụng này.')
      } catch (requestError) {
        if (controller.signal.aborted || isRequestCanceled(requestError)) return

        setCheck({ key: checkKey, status: 'error', hasApplied: false })
      }
    }

    checkApplication()
    return () => controller.abort()
  }, [checkKey, jobId, shouldCheckApplication])

  const currentCheck = check?.key === checkKey ? check : null
  const isChecking = shouldCheckApplication && !currentCheck
  const hasApplied = Boolean(currentCheck?.hasApplied)
  const applicationCheckStatus = currentCheck?.status || (isChecking ? 'loading' : 'idle')

  const openForm = useCallback(() => {
    setError('')
    setMessage('')
    setIsFormOpen(true)
  }, [])

  const closeForm = useCallback(() => {
    setError('')
    setIsFormOpen(false)
  }, [])

  const submitApplication = useCallback(async (coverLetter) => {
    if (!isCandidate || isClosed) return

    setIsSubmitting(true)
    setError('')

    try {
      await applyJob({
        jobId,
        ...(coverLetter.trim() ? { coverLetter: coverLetter.trim() } : {}),
      })
      setCheck({ key: checkKey, status: 'loaded', hasApplied: true })
      setMessage('Hồ sơ ứng tuyển đã được gửi thành công.')
      setIsFormOpen(false)
    } catch (requestError) {
      if (requestError.status === 409) {
        setCheck({ key: checkKey, status: 'loaded', hasApplied: true })
        setMessage('Bạn đã ứng tuyển tin tuyển dụng này.')
        setIsFormOpen(false)
      } else if (!isRequestCanceled(requestError)) {
        setError(requestError.message || 'Không thể gửi hồ sơ ứng tuyển.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }, [checkKey, isCandidate, isClosed, jobId])

  return {
    applicationCheckStatus,
    closeForm,
    error,
    hasApplied,
    isApplicationFormOpen: isFormOpen,
    isApplySubmitting: isSubmitting,
    isAuthLoading,
    isAuthenticated,
    isCandidate,
    isChecking,
    message,
    openForm,
    submitApplication,
  }
}

export default useJobApplication
