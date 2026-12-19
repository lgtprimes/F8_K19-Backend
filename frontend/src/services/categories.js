import axiosClient from '../api/axiosClient.js'
import { unwrapResponse } from '../api/response.js'

export async function getCategories({ signal } = {}) {
  const response = await axiosClient.get('/categories', { signal })
  const categories = unwrapResponse(response)

  if (!Array.isArray(categories)) {
    throw new Error('API /categories trả dữ liệu không đúng định dạng mảng.')
  }

  return categories
}
