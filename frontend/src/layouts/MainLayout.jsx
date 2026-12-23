import clsx from 'clsx'
import { useEffect } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AUTH_UNAUTHORIZED_EVENT } from '../api/axiosClient.js'
import { useAuth } from '../context/auth-context.js'
import ProfileDropdown from '../components/layout/ProfileDropdown/ProfileDropdown.jsx'
import styles from './MainLayout.module.css'

function MainLayout() {
  const { isAuthenticated, isAuthLoading, user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    function handleUnauthorized() {
      if (location.pathname === '/login' || location.pathname === '/register') return
      navigate('/login', {
        replace: true,
        state: { from: location },
      })
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [location, navigate])

  return (
    <div className={styles.appShell}>
      <header className={styles.siteHeader}>
        <div className={styles.headerInner}>
          <a className={styles.brand} href="/" aria-label="JoboHub trang chủ">
            <span className={styles.brandMark}>J</span>
            <span>Jobo<span className={styles.brandAccent}>Hub</span></span>
          </a>

          <nav className={styles.mainNav} aria-label="Điều hướng chính">
            <NavLink
              className={({ isActive }) => clsx(styles.navLink, isActive && styles.navLinkActive)}
              to="/#jobs"
              end
            >
              Tìm việc
            </NavLink>
            <NavLink
              className={({ isActive }) => clsx(styles.navLink, isActive && styles.navLinkActive)}
              to="/companies"
            >
              Công ty
            </NavLink>
            <a className={styles.navLink} href="#career-tips">Cẩm nang nghề nghiệp</a>
          </nav>

          <div className={styles.headerActions}>
            {isAuthLoading ? (
              <span className={styles.authLoadingPlaceholder} aria-hidden="true" />
            ) : isAuthenticated ? (
              <ProfileDropdown
                key={`${location.pathname}${location.search}${location.hash}`}
                user={user}
                onLogout={logout}
              />
            ) : (
              <>
                <Link className={clsx('button', 'button-quiet')} to="/login">Đăng nhập</Link>
                <Link className={clsx('button', 'button-outline')} to="/register">Đăng ký</Link>
                <span className={styles.headerDivider} aria-hidden="true" />
                <Link
                  className={clsx('button', 'button-company')}
                  to="/register/company"
                >
                  Nhà tuyển dụng
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className={styles.mainContent} id="top">
        <Outlet />
      </main>

      <footer className={styles.siteFooter} id="companies">
        <div className={styles.footerInner}>
          <a className={clsx(styles.brand, styles.footerBrand)} href="#top">
            <span className={styles.brandMark}>J</span>
            <span>Jobo<span className={styles.brandAccent}>Hub</span></span>
          </a>
          <p>Kết nối bạn với cơ hội nghề nghiệp phù hợp.</p>
          <span>© 2026 JoboHub</span>
        </div>
      </footer>
    </div>
  )
}

export default MainLayout
