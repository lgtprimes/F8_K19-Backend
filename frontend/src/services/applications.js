import axiosClient from '../api/axiosClient.js'
import { getResponseMessage, unwrapResponse } from '../api/response.js'
import { isRequestCanceled } from '../utils/isRequestCanceled.js'

function normalizeApplicationError(error, operation) {
  const status = error.response?.status || error.status
  const responseMessage = getResponseMessage(error)
  let message = responseMessage

  if (status === 409 && operation === 'apply') {
    message = 'Bạn đã ứng tuyển công việc này rồi.'
  } else if (status === 409) {
    message = responseMessage || 'Hồ sơ đã được cập nhật. Vui lòng tải lại danh sách.'
  } else if (status === 403 && operation === 'apply') {
    message = responseMessage || 'Tài khoản không có quyền ứng tuyển. Vui lòng dùng tài khoản ứng viên.'
  } else if (status === 403) {
    message = responseMessage || 'Bạn không có quyền cập nhật hồ sơ ứng tuyển này.'
  } else if (status === 401) {
    message = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
  } else if (status === 404) {
    message = responseMessage || 'Không tìm thấy đơn ứng tuyển hoặc bạn không có quyền truy cập.'
  } else if (status === 400) {
    message = responseMessage || 'Dữ liệu cập nhật không hợp lệ.'
  } else if (!error.response) {
    message = 'Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối mạng.'
  } else if (!message) {
    message = 'Yêu cầu ứng tuyển không thành công.'
  }

  const normalizedError = new Error(message, { cause: error })
  normalizedError.status = status
  return normalizedError
}

async function requestApplication(request, operation = 'application') {
  try {
    return unwrapResponse(await request())
  } catch (error) {
    if (isRequestCanceled(error)) throw error

    throw normalizeApplicationError(error, operation)
  }
}

export async function getMyApplications({ signal } = {}) {
  const applications = await requestApplication(() => axiosClient.get('/application', { signal }))

  if (!Array.isArray(applications)) {
    throw new Error('API danh sách đơn ứng tuyển trả dữ liệu không đúng định dạng.')
  }

  return applications
}

export function applyJob(payload) {
  return requestApplication(() => axiosClient.post('/application', payload), 'apply')
}

export async function getEmployerApplications({ jobId, signal }) {
  const applications = await getMyApplications({ signal })
  return applications.filter((application) => Number(application.jobId) === Number(jobId))
}

export function updateApplicationStatus(id, payload) {
  const requestPayload = { status: payload.status }
  const note = typeof payload.note === 'string' ? payload.note.trim() : ''
  if (note) requestPayload.note = note

  return requestApplication(
    () => axiosClient.put(`/application/${id}`, requestPayload),
    'update',
  )
}
