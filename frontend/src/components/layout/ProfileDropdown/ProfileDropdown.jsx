import clsx from 'clsx'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { USER_ROLES } from '../../../constants/userRoles.js'
import styles from './ProfileDropdown.module.css'

const roleLabels = {
  [USER_ROLES.CANDIDATE]: 'Ứng viên',
  [USER_ROLES.COMPANY]: 'Nhà tuyển dụng',
  [USER_ROLES.ADMIN]: 'Quản trị viên',
}

const accountAreas = {
  [USER_ROLES.CANDIDATE]: 'Khu vực ứng viên',
  [USER_ROLES.COMPANY]: 'Khu vực nhà tuyển dụng',
  [USER_ROLES.ADMIN]: 'Khu vực quản trị',
}

function getInitials(name) {
  const source = (name || '').split('@')[0]
  const words = source.split(/[.\s_-]+/).filter(Boolean)

  if (words.length > 1) {
    return `${words[0][0]}${words[words.length - 1][0]}`.toLocaleUpperCase('vi-VN')
  }

  return source.slice(0, 2).toLocaleUpperCase('vi-VN') || 'U'
}

function ProfileDropdown({ user, onLogout }) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeView, setActiveView] = useState('main')
  const menuRef = useRef(null)
  const triggerRef = useRef(null)
  const navigate = useNavigate()
  const displayName = user?.fullName || user?.name || user?.email || 'Tài khoản'
  const email = user?.email || ''
  const roleLabel = roleLabels[user?.role] || 'Tài khoản'
  const accountArea = accountAreas[user?.role] || 'Khu vực tài khoản'
  const avatarUrl = user?.avatarUrl || user?.avatar || user?.photoURL

  useEffect(() => {
    if (!isOpen) return undefined

    function handlePointerDown(event) {
      if (!menuRef.current?.contains(event.target)) {
        setIsOpen(false)
        setActiveView('main')
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setIsOpen(false)
        setActiveView('main')
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  function handleLogout() {
    onLogout()
    setIsOpen(false)
    setActiveView('main')
    navigate('/', { replace: true })
  }

  return (
    <div className={styles.accountMenu} ref={menuRef}>
      <button
        ref={triggerRef}
        className={styles.avatarButton}
        type="button"
        aria-label="Mở menu tài khoản"
        aria-haspopup="true"
        aria-expanded={isOpen}
        aria-controls="profile-dropdown"
        onClick={() => setIsOpen((open) => !open)}
      >
        {avatarUrl ? (
          <img className={styles.avatarImage} src={avatarUrl} alt="" />
        ) : (
          <span className={clsx(styles.avatarInitials, styles.avatarFallback)}>
            {getInitials(displayName)}
          </span>
        )}
      </button>

      {isOpen && (
        <div className={styles.dropdown} id="profile-dropdown">
          {activeView === 'main' ? (
            <>
              <div className={styles.userSummary}>
                <span className={styles.summaryAvatar}>
                  {avatarUrl ? (
                    <img className={styles.avatarImage} src={avatarUrl} alt="" />
                  ) : (
                    <span className={styles.avatarInitials}>{getInitials(displayName)}</span>
                  )}
                </span>
                <div className={styles.userDetails}>
                  <strong className={styles.userName}>{displayName}</strong>
                  {email && displayName !== email && <span className={styles.userEmail}>{email}</span>}
                  <span className={styles.roleBadge}>{roleLabel}</span>
                </div>
              </div>

              <div className={styles.divider} />

              {user?.role === USER_ROLES.CANDIDATE && (
                <Link
                  className={styles.menuAction}
                  to="/applications"
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                >
                  <span className={styles.actionIcon}>
                    <i className="fa-regular fa-file-lines" aria-hidden="true" />
                  </span>
                  <span className={styles.actionCopy}>
                    <strong>Việc làm đã ứng tuyển</strong>
                  </span>
                </Link>
              )}

              {user?.role === USER_ROLES.COMPANY ? (
                <Link
                  className={styles.menuAction}
                  to="/employer/jobs"
                  role="menuitem"
                  onClick={() => setIsOpen(false)}
                >
                  <span className={styles.actionIcon}>
                    <i className="fa-solid fa-briefcase" aria-hidden="true" />
                  </span>
                  <span className={styles.actionCopy}>
                    <strong>Quản lý tin tuyển dụng</strong>
                  </span>
                </Link>
              ) : (
                <div className={styles.accountArea} aria-label={`${accountArea}, sắp ra mắt`}>
                  <span className={styles.actionIcon}>
                    <i className="fa-regular fa-user" aria-hidden="true" />
                  </span>
                  <span className={styles.actionCopy}>
                    <strong>{accountArea}</strong>
                    <small>Sắp ra mắt</small>
                  </span>
                </div>
              )}

              <button
                className={styles.menuAction}
                type="button"
                role="menuitem"
                onClick={() => setActiveView('settings')}
              >
                <span className={styles.actionIcon}><i className="fa-solid fa-gear" aria-hidden="true" /></span>
                <span className={styles.actionCopy}><strong>Cài đặt</strong></span>
                <i className="fa-solid fa-chevron-right" aria-hidden="true" />
              </button>

              <div className={styles.divider} />

              <button className={styles.logoutButton} type="button" role="menuitem" onClick={handleLogout}>
                <span className={styles.actionIcon}><i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true" /></span>
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <button
                className={styles.backButton}
                type="button"
                onClick={() => setActiveView('main')}
              >
                <i className="fa-solid fa-arrow-left" aria-hidden="true" />
                Cài đặt
              </button>

              <div className={styles.divider} />

              <div className={styles.settingRow}>
                <span className={styles.actionIcon}><i className="fa-regular fa-moon" aria-hidden="true" /></span>
                <span className={styles.actionCopy}><strong>Chế độ tối</strong></span>
                <small className={styles.comingSoon}>Sắp ra mắt</small>
              </div>

              <div className={styles.settingRow}>
                <span className={styles.actionIcon}><i className="fa-solid fa-language" aria-hidden="true" /></span>
                <span className={styles.actionCopy}>
                  <strong>Ngôn ngữ</strong>
                  <small>Tiếng Việt / English</small>
                </span>
                <small className={styles.comingSoon}>Sắp ra mắt</small>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}

export default ProfileDropdown
