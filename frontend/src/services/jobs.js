import axiosClient from '../api/axiosClient.js'
import { unwrapResponse } from '../api/response.js'

async function requestJob(method, path, payload, signal, params) {
  const response = await axiosClient.request({
    method,
    url: path,
    data: payload,
    signal,
    params,
  })
  return unwrapResponse(response)
}

export async function getJobs({
  page = 1,
  limit = 10,
  keyword = '',
  workType = '',
  companyId,
  signal,
} = {}) {
  const result = await requestJob('GET', '/jobs', undefined, signal, {
    page,
    limit,
    keyword: keyword || undefined,
    workType: workType && workType !== 'all' ? workType : undefined,
    companyId: companyId || undefined,
  })

  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new Error('API /jobs trả dữ liệu không đúng định dạng.')
  }
  if (!Array.isArray(result.items) || !Array.isArray(result.workTypes) || !result.pagination) {
    throw new Error('API /jobs thiếu danh sách tin hoặc thông tin phân trang.')
  }

  return result
}

export async function getJobById(id, { signal } = {}) {
  const job = await requestJob('GET', `/jobs/${id}`, undefined, signal)

  if (!job || typeof job !== 'object' || Array.isArray(job)) {
    throw new Error('API chi tiết việc làm trả dữ liệu không đúng định dạng.')
  }

  return job
}

export async function getRelatedJobs(id, { signal } = {}) {
  const result = await requestJob('GET', `/jobs/${id}/related`, undefined, signal)

  if (!result || typeof result !== 'object' || Array.isArray(result)) {
    throw new Error('API việc làm liên quan trả dữ liệu không đúng định dạng.')
  }
  if (!Array.isArray(result.items) || !['category', 'latest'].includes(result.matchType)) {
    throw new Error('API việc làm liên quan thiếu danh sách hoặc tiêu chí phù hợp.')
  }

  return result
}

export async function getMyJobs({ signal } = {}) {
  const jobs = await requestJob('GET', '/jobs/me', undefined, signal)

  if (!Array.isArray(jobs)) {
    throw new Error('API /jobs/me trả dữ liệu không đúng định dạng mảng.')
  }

  return jobs
}

export function createJob(payload) {
  return requestJob('POST', '/jobs', payload)
}

export function updateJob(id, payload) {
  return requestJob('PUT', `/jobs/${id}`, payload)
}

export function updateJobStatus(id, active) {
  return requestJob('PATCH', `/jobs/${id}/status`, { active })
}
