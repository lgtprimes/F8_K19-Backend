import { useCallback, useEffect, useMemo, useState } from 'react'
import { AUTH_UNAUTHORIZED_EVENT } from '../api/axiosClient.js'
import { getCurrentUser } from '../services/auth.js'
import { isRequestCanceled } from '../utils/isRequestCanceled.js'
import { AuthContext } from './auth-context.js'
const TOKEN_STORAGE_KEY = 'accessToken'
const USER_STORAGE_KEY = 'user'

function decodeToken(token) {
  try {
    const encodedPayload = token.split('.')[1]
    if (!encodedPayload) return null

    const base64 = encodedPayload.replace(/-/g, '+').replace(/_/g, '/')
    const paddedBase64 = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=')
    const binaryPayload = window.atob(paddedBase64)
    const jsonPayload = decodeURIComponent(
      Array.from(binaryPayload, (character) => (
        `%${character.charCodeAt(0).toString(16).padStart(2, '0')}`
      )).join(''),
    )

    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

function isTokenExpired(token) {
  const payload = decodeToken(token)
  return Number.isFinite(payload?.exp) && payload.exp <= Date.now() / 1000
}

function userFromToken(token) {
  const payload = decodeToken(token)
  if (!payload) return null

  const { sub, ...claims } = payload
  return {
    ...claims,
    ...(sub === undefined ? {} : { id: sub }),
  }
}

function normalizeUser(user) {
  if (!user || typeof user !== 'object') return null

  return {
    ...user,
    ...(user.id === undefined && user.sub !== undefined ? { id: user.sub } : {}),
  }
}

function readStoredUser() {
  const storedUser = localStorage.getItem(USER_STORAGE_KEY)
  if (!storedUser) return null

  try {
    return normalizeUser(JSON.parse(storedUser))
  } catch {
    localStorage.removeItem(USER_STORAGE_KEY)
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [isAuthLoading, setIsAuthLoading] = useState(true)

  const updateUser = useCallback((data) => {
    const nextUser = data === null ? null : normalizeUser(data)
    setUser(nextUser)

    if (nextUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
    } else {
      localStorage.removeItem(USER_STORAGE_KEY)
    }
  }, [])

  const login = useCallback((data) => {
    const nextToken = data?.accessToken
    if (!nextToken) {
      throw new Error('Không nhận được mã xác thực từ máy chủ.')
    }
    if (isTokenExpired(nextToken)) {
      throw new Error('Mã xác thực đã hết hạn. Vui lòng đăng nhập lại.')
    }

    const nextUser = normalizeUser(data.user) || userFromToken(nextToken)
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken)
    if (nextUser) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser))
    } else {
      localStorage.removeItem(USER_STORAGE_KEY)
    }
    setToken(nextToken)
    setUser(nextUser)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    localStorage.removeItem(USER_STORAGE_KEY)
    setToken(null)
    setUser(null)
  }, [])

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    function handleUnauthorized() {
      if (!active) return
      setToken(null)
      setUser(null)
    }

    function handleStorage(event) {
      if (event.key !== null && event.key !== TOKEN_STORAGE_KEY && event.key !== USER_STORAGE_KEY) {
        return
      }

      const nextToken = localStorage.getItem(TOKEN_STORAGE_KEY)
      if (!nextToken || isTokenExpired(nextToken)) {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        localStorage.removeItem(USER_STORAGE_KEY)
        setToken(null)
        setUser(null)
        return
      }

      setToken(nextToken)
      setUser(readStoredUser() || userFromToken(nextToken))
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    window.addEventListener('storage', handleStorage)

    async function initializeAuth() {
      const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY)
      if (!storedToken || isTokenExpired(storedToken)) {
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        localStorage.removeItem(USER_STORAGE_KEY)
        if (active) {
          setToken(null)
          setUser(null)
          setIsAuthLoading(false)
        }
        return
      }

      setToken(storedToken)
      setUser(readStoredUser() || userFromToken(storedToken))

      try {
        const profile = await getCurrentUser({ signal: controller.signal })
        if (active) updateUser(profile?.user || profile)
      } catch (error) {
        if (active && !isRequestCanceled(error) && error.status !== 401) {
          console.error('Không thể đồng bộ hồ sơ tài khoản:', error)
        }
      } finally {
        if (active) setIsAuthLoading(false)
      }
    }

    initializeAuth()

    return () => {
      active = false
      controller.abort()
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
      window.removeEventListener('storage', handleStorage)
    }
  }, [updateUser])

  const value = useMemo(() => ({
    user,
    token,
    isAuthenticated: Boolean(token),
    isAuthLoading,
    login,
    logout,
    updateUser,
  }), [user, token, isAuthLoading, login, logout, updateUser])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

