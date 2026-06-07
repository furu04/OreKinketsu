export interface User {
  id: string
  email: string
  display_name: string
  created_at: string
  updated_at: string
}

export interface LoginRequest {
  email: string
  password: string
  turnstile_token?: string
}

export interface RegisterRequest {
  email: string
  password: string
  display_name: string
  turnstile_token?: string
}

export interface AuthResponse {
  access_token: string
  user: User
}
