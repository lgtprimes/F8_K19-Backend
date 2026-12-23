import axiosClient from '../api/axiosClient.js'
import { unwrapResponse } from '../api/response.js'

export async function getCompanies({ keyword = '', hiringOnly = false, signal } = {}) {
  const response = await axiosClient.get('/companies', {
    signal,
    params: {
      keyword: keyword || undefined,
      hiringOnly: hiringOnly ? 'true' : undefined,
    },
  })
  const companies = unwrapResponse(response)

  if (!Array.isArray(companies)) {
    throw new Error('API danh sách công ty trả dữ liệu không đúng định dạng.')
  }

  return companies
}

export async function getCompanyById(id, { signal } = {}) {
  const response = await axiosClient.get(`/companies/${id}`, { signal })
  const company = unwrapResponse(response)

  if (!company || typeof company !== 'object' || Array.isArray(company)) {
    throw new Error('API chi tiết công ty trả dữ liệu không đúng định dạng.')
  }

  return company
}

export async function getMyCompany({ signal } = {}) {
  const response = await axiosClient.get('/company/me', { signal })
  return unwrapResponse(response)
}

export async function createCompany(payload) {
  const response = await axiosClient.post('/company', payload)
  return unwrapResponse(response)
}
