import axiosClient from '../api/axiosClient.js'
import { unwrapResponse } from '../api/response.js'

export async function getMyCompany({ signal } = {}) {
  const response = await axiosClient.get('/company/me', { signal })
  return unwrapResponse(response)
}

export async function createCompany(payload) {
  const response = await axiosClient.post('/company', payload)
  return unwrapResponse(response)
}
