import clsx from 'clsx'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/auth-context.js'
import styles from './ProtectedRoute.module.css'

function ProtectedRoute({ children, allowedRoles }) {
  const { user, isAuthenticated, isAuthLoading } = useAuth()
  const location = useLocation()

  if (isAuthLoading) return null

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{
          from: `${location.pathname}${location.search}`,
          message: 'Vui lòng đăng nhập để truy cập trang này.',
        }}
        replace
      />
    )
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <section className={styles.deniedPage}>
        <div className={styles.deniedCard}>
          <span className={styles.deniedIcon}>
            <i className="fa-solid fa-lock" aria-hidden="true" />
          </span>
          <h1>Không có quyền truy cập</h1>
          <p>Tài khoản của bạn không được phép xem trang này.</p>
          <Link className={clsx('button', 'button-search', styles.homeLink)} to="/">
            Quay lại trang chủ
          </Link>
        </div>
      </section>
    )
  }

  return children
}

export default ProtectedRoute
