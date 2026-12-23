import clsx from 'clsx'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { USER_ROLES } from '../../constants/userRoles.js'
import { useAuth } from '../../context/auth-context.js'
import { register, registerCompany } from '../../services/auth.js'
import { getSafeRedirectPath } from '../../utils/safeRedirect.js'
import AuthPageShell from '../../components/auth/AuthPageShell/AuthPageShell.jsx'
import styles from '../../components/auth/AuthPageShell/AuthPageShell.module.css'

const REGISTER_CONFIG = {
  [USER_ROLES.CANDIDATE]: {
    eyebrow: 'BẮT ĐẦU CÙNG JOBOHUB',
    title: 'Tạo tài khoản',
    description: 'Đăng ký để khám phá cơ hội và kết nối với nhà tuyển dụng.',
    submitText: 'Đăng ký',
    switchPrompt: 'Bạn là nhà tuyển dụng?',
    switchText: 'Đăng ký tài khoản doanh nghiệp',
    switchTo: '/register/company',
    submit: register,
  },
  [USER_ROLES.COMPANY]: {
    eyebrow: 'DÀNH CHO NHÀ TUYỂN DỤNG',
    title: 'Tạo tài khoản nhà tuyển dụng',
    description: 'Tạo tài khoản để chuẩn bị đăng tin và tìm kiếm ứng viên phù hợp.',
    submitText: 'Đăng ký nhà tuyển dụng',
    switchPrompt: 'Bạn đang tìm việc?',
    switchText: 'Đăng ký tài khoản ứng viên',
    switchTo: '/register',
    submit: registerCompany,
  },
}

function RegisterPage({ accountType = USER_ROLES.CANDIDATE }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { login: setAuth } = useAuth()
  const config = REGISTER_CONFIG[accountType] || REGISTER_CONFIG[USER_ROLES.CANDIDATE]
  const isCandidateRegistration = accountType !== USER_ROLES.COMPANY
  const [candidateName, setCandidateName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!email.trim() || !password || !confirmPassword) {
      setError('Vui lòng điền đầy đủ các thông tin.')
      return
    }
    if (isCandidateRegistration && !candidateName.trim()) {
      setError('Vui lòng nhập họ và tên.')
      return
    }
    if (password.length < 6) {
      setError('Mật khẩu cần có ít nhất 6 ký tự.')
      return
    }
    if (password !== confirmPassword) {
      setError('Mật khẩu xác nhận chưa khớp.')
      return
    }

    setIsSubmitting(true)
    try {
      const registrationData = { email: email.trim(), password }
      if (isCandidateRegistration) {
        registrationData.name = candidateName.trim()
      }

      const result = await config.submit(registrationData)
      if (result?.accessToken) {
        setAuth(result)
        navigate(getSafeRedirectPath(location.state?.from), { replace: true })
        return
      }

      navigate('/login', {
        replace: true,
        state: {
          ...location.state,
          successMessage: 'Đăng ký thành công. Hãy đăng nhập để tiếp tục.',
        },
      })
    } catch (requestError) {
      setError(requestError.message || 'Đăng ký thất bại. Vui lòng thử lại.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthPageShell
      eyebrow={config.eyebrow}
      title={config.title}
      description={config.description}
    >
      {error && (
        <p className={clsx(styles.notice, styles.errorNotice)} role="alert">{error}</p>
      )}

      <form className={styles.authForm} onSubmit={handleSubmit}>
        {isCandidateRegistration && (
          <div className={styles.formField}>
            <label htmlFor="register-name">Họ và tên</label>
            <input
              autoComplete="name"
              id="register-name"
              name="name"
              type="text"
              value={candidateName}
              onChange={(event) => setCandidateName(event.target.value)}
              required
            />
          </div>
        )}

        <div className={styles.formField}>
          <label htmlFor="register-email">Email</label>
          <input
            autoComplete="email"
            id="register-email"
            name="email"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </div>

        <div className={styles.formField}>
          <label htmlFor="register-password">Mật khẩu</label>
          <input
            autoComplete="new-password"
            id="register-password"
            name="password"
            type="password"
            placeholder="Ít nhất 6 ký tự"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={6}
            required
          />
        </div>

        <div className={styles.formField}>
          <label htmlFor="register-confirm-password">Xác nhận mật khẩu</label>
          <input
            autoComplete="new-password"
            id="register-confirm-password"
            name="confirmPassword"
            type="password"
            placeholder="Nhập lại mật khẩu"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            minLength={6}
            required
          />
        </div>

        <button className={clsx('button', 'button-search', styles.submitButton)} type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Đang tạo tài khoản...' : config.submitText}
        </button>
      </form>

      <p className={styles.switchPrompt}>
        {config.switchPrompt} <Link to={config.switchTo} state={location.state}>{config.switchText}</Link>
        <br />
        Đã có tài khoản? <Link to="/login" state={location.state}>Đăng nhập</Link>
      </p>
    </AuthPageShell>
  )
}

export default RegisterPage
