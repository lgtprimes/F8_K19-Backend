import { isJobExpired } from './formatters.js'

export function getEmployerJobStatus(job) {
  if (job.active === false) {
    return { kind: 'closed', label: 'Đã đóng' }
  }

  if (isJobExpired(job.dueDate)) {
    return { kind: 'expired', label: 'Hết hạn' }
  }

  return { kind: 'open', label: 'Đang tuyển' }
}
