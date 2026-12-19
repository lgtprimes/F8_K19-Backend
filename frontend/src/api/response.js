export function unwrapResponse(response) {
  return response && typeof response === 'object' && 'data' in response
    ? response.data
    : response
}

export function getResponseMessage(error) {
  const responseMessage = error.response?.data?.message

  if (Array.isArray(responseMessage)) return responseMessage.join(', ')
  return typeof responseMessage === 'string' && responseMessage ? responseMessage : null
}

export function getRequestErrorMessage(error) {
  const responseMessage = getResponseMessage(error)
  if (responseMessage) return responseMessage

  const status = error.response?.status || error.status
  if (status === 401) return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.'
  if (status === 403) return 'Bạn không có quyền thực hiện thao tác này.'
  if (status === 404) return 'Không tìm thấy dữ liệu yêu cầu.'
  if (!error.response) return 'Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối mạng.'

  return 'Đã xảy ra lỗi khi gọi API. Vui lòng thử lại.'
}
