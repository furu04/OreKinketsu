import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { authApi } from '@/api'
import { setOnSessionExpired } from '@/api/client'
import type { User } from '@/types'

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (email: string, password: string, turnstileToken?: string) => Promise<void>
  register: (email: string, password: string, displayName: string, turnstileToken?: string) => Promise<void>
  logout: () => void
  updateUser: (data: Partial<User>) => Promise<void>
  clearSession: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const clearSession = () => {
    setUser(null)
  }

  useEffect(() => {
    const initAuth = async () => {
      try {
        // リフレッシュトークン(HttpOnly Cookie)でアクセストークンを復元
        await authApi.refresh()
        const currentUser = await authApi.getMe()
        setUser(currentUser)
      } catch {
        // リフレッシュトークンがない or 期限切れ → 未ログイン状態
      } finally {
        setLoading(false)
        // 認証初期化完了後にセッション期限切れ時のハンドラーを登録
        setOnSessionExpired(clearSession)
      }
    }

    initAuth()

    return () => {
      // クリーンアップ時にハンドラーを削除
      setOnSessionExpired(null)
    }
  }, [])

  const login = async (email: string, password: string, turnstileToken?: string) => {
    await authApi.login({ email, password, turnstile_token: turnstileToken })
    const currentUser = await authApi.getMe()
    setUser(currentUser)
  }

  const register = async (email: string, password: string, displayName: string, turnstileToken?: string) => {
    await authApi.register({ email, password, display_name: displayName, turnstile_token: turnstileToken })
    const currentUser = await authApi.getMe()
    setUser(currentUser)
  }

  const logout = async () => {
    await authApi.logout()
    setUser(null)
  }

  const updateUser = async (data: Partial<User>) => {
    const updated = await authApi.updateMe(data)
    setUser(updated)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser, clearSession }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
