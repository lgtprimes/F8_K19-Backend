const AUTH_PATHS = new Set(['/login', '/register', '/register/company'])

export function getSafeRedirectPath(from) {
  if (
    typeof from !== 'string'
    || !from.startsWith('/')
    || from.startsWith('//')
    || from.includes('\\')
  ) {
    return '/'
  }

  const pathname = from.split(/[?#]/, 1)[0]
  return AUTH_PATHS.has(pathname) ? '/' : from
}
