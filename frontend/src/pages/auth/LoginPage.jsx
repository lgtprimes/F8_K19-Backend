import clsx from 'clsx'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context.js'
import { login as loginRequest } from '../../services/auth.js'
import { getSafeRedirectPath } from '../../utils/safeRedirect.js'
import AuthPageShell from '../../components/auth/AuthPageShell/AuthPageShell.jsx'
import styles from '../../components/auth/AuthPageShell/AuthPageShell.module.css'

function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login: setAuth } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const notices = [location.state?.message, location.state?.successMessage].filter(Boolean)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password) {
      setError('Vui lòng nhập email và mật khẩu.')
      return
    }

    setIsSubmitting(true)
    try {
      const result = await loginRequest({ email: email.trim(), password })
      if (!result?.accessToken) {
        throw new Error('Đăng nhập thành công nhưng máy chủ không trả về mã xác thực.')
      }

      setAuth(result)
      navigate(getSafeRedirectPath(location.state?.from), { replace: true })
    } catch (requestError) {
      setError(requestError.message || 'Đăng nhập thất bại. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthPageShell
      eyebrow="CHÀO MỪNG TRỞ LẠI"
      title="Đăng nhập"
      description="Đăng nhập để tiếp tục hành trình tìm kiếm cơ hội phù hợp."
    >
      {notices.map((notice) => (
        <p key={notice} className={clsx(styles.notice, styles.successNotice)} role="status">{notice}</p>
      ))}
      {error && (
        <p className={clsx(styles.notice, styles.errorNotice)} role="alert">{error}</p>
      )}

      <form className={styles.authForm} onSubmit={handleSubmit}>
        <div className={styles.formField}>
          <label htmlFor="login-email">Email</label>
          <input
            autoComplete="email"
            id="login-email"
            name="email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className={styles.formField}>
          <label htmlFor="login-password">Mật khẩu</label>
          <input
            autoComplete="current-password"
            id="login-password"
            name="password"
            type="password"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </div>

        <button className={clsx('button', 'button-search', styles.submitButton)} type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
        </button>
      </form>

      <p className={styles.switchPrompt}>
        Chưa có tài khoản? <Link to="/register" state={location.state}>Đăng ký ngay</Link>
      </p>
    </AuthPageShell>
  )
}

export default LoginPage
