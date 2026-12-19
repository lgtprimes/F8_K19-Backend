function getDeadline(value, treatDatePrefixAsDate) {
  if (!value) return null

  const dateOnly = (treatDatePrefixAsDate
    ? /^(\d{4})-(\d{2})-(\d{2})/
    : /^(\d{4})-(\d{2})-(\d{2})$/).exec(value)
  const deadline = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]), 23, 59, 59, 999)
    : new Date(value)

  return Number.isFinite(deadline.getTime()) ? deadline : null
}

export function hasPassedDeadline(value, { treatDatePrefixAsDate = false } = {}) {
  const deadline = getDeadline(value, treatDatePrefixAsDate)
  return deadline !== null && Date.now() > deadline.getTime()
}
