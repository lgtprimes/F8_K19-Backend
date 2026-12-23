import { useState } from 'react'
import { getCompanyInitial } from '../../../utils/formatters.js'
import styles from './CompanyAvatar.module.css'

function isValidLogoUrl(value) {
  if (typeof value !== 'string') return false

  const trimmedUrl = value.trim()
  if (!trimmedUrl) return false
  if (trimmedUrl.startsWith('/') && !trimmedUrl.startsWith('//')) return true

  try {
    const url = new URL(trimmedUrl)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

function CompanyAvatar({ companyName, jobTitle, logoUrl, size = 'default' }) {
  const [failedLogoUrl, setFailedLogoUrl] = useState('')
  const trimmedLogoUrl = typeof logoUrl === 'string' ? logoUrl.trim() : ''
  const hasValidLogo = isValidLogoUrl(trimmedLogoUrl)
    && failedLogoUrl !== trimmedLogoUrl
  const fallbackInitial = getCompanyInitial(jobTitle, 'V')
  const initial = getCompanyInitial(companyName, fallbackInitial)
  const accessibleName = companyName?.trim() || 'nhà tuyển dụng'
  const avatarClassName = size === 'large'
    ? `${styles.avatar} ${styles.avatarLarge}`
    : styles.avatar

  if (hasValidLogo) {
    return (
      <div className={avatarClassName}>
        <img
          className={styles.logo}
          src={trimmedLogoUrl}
          alt={`Logo ${accessibleName}`}
          loading="lazy"
          onError={() => setFailedLogoUrl(trimmedLogoUrl)}
        />
      </div>
    )
  }

  return (
    <div className={avatarClassName} role="img" aria-label={`Logo ${accessibleName}`}>
      {initial}
    </div>
  )
}

export default CompanyAvatar
