import { hasPassedDeadline } from './jobDates.js'

function formatAmount(amount) {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} triệu`
  }

  return `${amount.toLocaleString('vi-VN')} đ`
}

function parseSalary(value) {
  if (value === null || value === undefined || value === '') return null

  const amount = Number(value)
  return Number.isFinite(amount) && amount > 0 ? amount : null
}

export function formatSalary(minSalary, maxSalary) {
  const min = parseSalary(minSalary)
  const max = parseSalary(maxSalary)

  if (min === null && max === null) return 'Thỏa thuận'
  if (min !== null && max !== null) {
    if (min === max) return formatAmount(min)
    if (min >= 1_000_000 && max >= 1_000_000) {
      const minimumInMillions = (min / 1_000_000).toLocaleString('vi-VN', {
        maximumFractionDigits: 2,
      })
      const maximumInMillions = (max / 1_000_000).toLocaleString('vi-VN', {
        maximumFractionDigits: 2,
      })
      return `${minimumInMillions} - ${maximumInMillions} triệu`
    }

    return `${formatAmount(min)} - ${formatAmount(max)}`
  }
  if (min !== null) return `Từ ${formatAmount(min)}`
  return `Lên đến ${formatAmount(max)}`
}

export const formatExperience = (experience) => {
  if (experience === null || experience === undefined || experience === '') {
    return 'Không yêu cầu kinh nghiệm'
  }
  return `${experience} năm kinh nghiệm`
}

function parseDate(value) {
  if (!value) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

export const formatDate = (value) => {
  const date = parseDate(value)
  return date ? new Intl.DateTimeFormat('vi-VN').format(date) : 'Đang tuyển'
}

export const formatDeadline = (dueDate) => {
  const formattedDate = formatDate(dueDate)
  return formattedDate === 'Đang tuyển' ? formattedDate : `Hạn nộp ${formattedDate}`
}

export function formatApplicationDate(value) {
  const date = parseDate(value)
  if (!date) return 'Không rõ ngày'

  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

export function isJobExpired(dueDate) {
  return hasPassedDeadline(dueDate, { treatDatePrefixAsDate: true })
}

export function isSafeHttpUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return false

  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

export function getCompanyInitial(name, fallback) {
  return name?.trim().charAt(0).toLocaleUpperCase('vi') || fallback
}
