import clsx from 'clsx'
import { APPLICATION_STATUS_META } from '../../../constants/applicationStatus.js'
import styles from './ApplicationStatusBadge.module.css'

function ApplicationStatusBadge({ status, className }) {
  const statusMeta = APPLICATION_STATUS_META[status]
  const statusClass = statusMeta
    ? styles[`status${statusMeta.badge}`]
    : styles.statusUnknown

  return (
    <span className={clsx(styles.badge, statusClass, className)}>
      {statusMeta?.label || 'Không xác định'}
    </span>
  )
}

export default ApplicationStatusBadge
