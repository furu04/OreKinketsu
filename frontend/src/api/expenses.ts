import { apiClient } from './client'
import type {
  MonthlySummary,
  CategoryExpense,
  UserExpense,
  ExpenseQuery,
  Category,
} from '@/types'

export const expenseApi = {
  async getMonthlySummary(
    groupId: string,
    query?: ExpenseQuery
  ): Promise<MonthlySummary[]> {
    const params = new URLSearchParams()
    if (query?.year) params.append('year', query.year.toString())
    if (query?.month) params.append('month', query.month.toString())
    const url = `/groups/${groupId}/expenses/monthly${params.toString() ? '?' + params : ''}`
    const res = await apiClient<{ summary: MonthlySummary[] }>(url)
    return res.summary ?? []
  },

  async getCategoryExpenses(
    groupId: string,
    query?: ExpenseQuery
  ): Promise<CategoryExpense[]> {
    const params = new URLSearchParams()
    if (query?.year) params.append('year', query.year.toString())
    if (query?.month) params.append('month', query.month.toString())
    const url = `/groups/${groupId}/expenses/by-category${params.toString() ? '?' + params : ''}`
    const res = await apiClient<{ summary: CategoryExpense[] }>(url)
    return res.summary ?? []
  },

  async getUserExpenses(
    groupId: string,
    query?: ExpenseQuery
  ): Promise<UserExpense[]> {
    const params = new URLSearchParams()
    if (query?.year) params.append('year', query.year.toString())
    if (query?.month) params.append('month', query.month.toString())
    const url = `/groups/${groupId}/expenses/by-user${params.toString() ? '?' + params : ''}`
    const res = await apiClient<{ summary: UserExpense[] }>(url)
    return res.summary ?? []
  },

  async getCategories(groupId: string): Promise<Category[]> {
    const res = await apiClient<{ categories: Category[] }>(`/groups/${groupId}/categories`)
    return res.categories ?? []
  },

  async createCategory(
    groupId: string,
    data: { name: string }
  ): Promise<Category> {
    const res = await apiClient<{ category: Category }>(`/groups/${groupId}/categories`, {
      method: 'POST',
      body: JSON.stringify(data),
    })
    return res.category
  },

  async updateCategory(
    groupId: string,
    categoryId: string,
    data: Partial<Category>
  ): Promise<Category> {
    const res = await apiClient<{ category: Category }>(`/groups/${groupId}/categories/${categoryId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return res.category
  },

  async deleteCategory(groupId: string, categoryId: string): Promise<void> {
    return apiClient<void>(`/groups/${groupId}/categories/${categoryId}`, {
      method: 'DELETE',
    })
  },
}
