import clsx from 'clsx'
import { Link } from 'react-router-dom'
import CompanyAvatar from '../../common/CompanyAvatar/CompanyAvatar.jsx'
import { parsePositiveSafeInteger } from '../../../utils/ids.js'
import styles from './CompanyCard.module.css'

function CompanyCard({ company }) {
  const companyId = parsePositiveSafeInteger(company?.id)
  const hasValidId = companyId !== null
  const companyName = company.name?.trim() || 'Nhà tuyển dụng'
  const description = company.description?.trim()

  return (
    <article className={clsx(styles.card, hasValidId && styles.cardClickable)}>
      <CompanyAvatar
        companyName={company.name}
        logoUrl={company.logoUrl}
      />
      <div className={styles.content}>
        <h2 className={styles.name}>
          {hasValidId
            ? <Link to={`/companies/${companyId}`}>{companyName}</Link>
            : companyName}
        </h2>
        {company.nameEng?.trim() && (
          <p className={styles.englishName}>{company.nameEng.trim()}</p>
        )}
        {description && <p className={styles.description}>{description}</p>}
        <div className={styles.cardFooter}>
          <span className={styles.jobCount}>
            {company.openJobsCount} vị trí đang tuyển
          </span>
          <span className={clsx('button', 'button-detail', styles.detailLabel)}>
            Xem công ty <i className="fa-solid fa-arrow-right" aria-hidden="true" />
          </span>
        </div>
      </div>
    </article>
  )
}

export default CompanyCard
