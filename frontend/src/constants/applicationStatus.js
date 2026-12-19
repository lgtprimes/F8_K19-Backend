export const APPLICATION_STATUS = Object.freeze({
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
})

export const APPLICATION_STATUS_META = Object.freeze({
  [APPLICATION_STATUS.PENDING]: Object.freeze({
    label: 'Đang chờ xử lý',
    badge: 'Pending',
  }),
  [APPLICATION_STATUS.APPROVED]: Object.freeze({
    label: 'Được chấp thuận',
    badge: 'Approved',
  }),
  [APPLICATION_STATUS.REJECTED]: Object.freeze({
    label: 'Đã từ chối',
    badge: 'Rejected',
  }),
})
