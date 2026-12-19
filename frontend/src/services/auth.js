import axiosClient from '../api/axiosClient.js'
import { getResponseMessage, unwrapResponse } from '../api/response.js'

async function requestAuth(endpoint, payload) {
  try {
    const response = await axiosClient.post(endpoint, payload)
    return unwrapResponse(response)
  } catch (error) {
    const message = getResponseMessage(error) || (error.response
        ? error.message || 'Yêu cầu không thành công.'
        : 'Không thể kết nối máy chủ.')

    throw new Error(message, { cause: error })
  }
}

export function login(payload) {
  return requestAuth('/auth/login', payload)
}

export function register(payload) {
  return requestAuth('/auth/register', payload)
}

export function registerCompany(payload) {
  return requestAuth('/auth/register/company', payload)
}

export async function getCurrentUser({ signal } = {}) {
  const response = await axiosClient.get('/auth/profile', { signal })
  return unwrapResponse(response)
}
