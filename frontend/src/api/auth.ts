import { apiClient, setAccessToken } from './client'
import type { LoginRequest, RegisterRequest, AuthResponse, User } from '@/types'

export const authApi = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    const result = await apiClient<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    setAccessToken(result.access_token)
    return result
  },

  async register(data: RegisterRequest): Promise<AuthResponse> {
    const result = await apiClient<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    })
    setAccessToken(result.access_token)
    return result
  },

  async refresh(): Promise<AuthResponse> {
    const result = await apiClient<AuthResponse>('/auth/refresh', {
      method: 'POST',
    })
    setAccessToken(result.access_token)
    return result
  },

  async getMe(): Promise<User> {
    const res = await apiClient<{ user: User }>('/users/me')
    return res.user
  },

  async updateMe(data: Partial<User>): Promise<User> {
    const res = await apiClient<{ user: User }>('/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    })
    return res.user
  },

  async logout() {
    setAccessToken(null)
    await apiClient('/auth/logout', { method: 'POST' }).catch(() => {})
  },
}
