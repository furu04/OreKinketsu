const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1'
const BACKEND_BASE_URL = import.meta.env.VITE_BACKEND_BASE_URL || ''


let accessToken: string | null = null
let onSessionExpired: (() => void) | null = null

export function getImageUrl(imageUrl?: string | null): string | null {
  if (!imageUrl) return null
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl
  }
  // Always construct full URL for backend uploads
  const url = `${BACKEND_BASE_URL}${imageUrl}`
  if (accessToken) {
    const separator = url.includes('?') ? '&' : '?'
    return `${url}${separator}token=${encodeURIComponent(accessToken)}`
  }
  return url
}

export function setAccessToken(token: string | null) {
  accessToken = token
}

export function getAccessToken(): string | null {
  return accessToken
}

export function setOnSessionExpired(callback: (() => void) | null) {
  onSessionExpired = callback
}

// エラーメッセージの日本語化マッピング
const errorMessageMap: Record<string, string> = {
  'VALIDATION_ERROR': 'バリデーションエラー',
  'REGISTER_ERROR': 'このメールアドレスは既に登録されています',
  'AUTH_ERROR': 'メールアドレスまたはパスワードが間違っています',
  'Unauthorized': '認証が必要です',
  'invalid email or password': 'メールアドレスまたはパスワードが間違っています',
  'user already exists': 'このメールアドレスは既に登録されています',
  'email already exists': 'このメールアドレスは既に登録されています',
  'refresh token not found': 'セッションの有効期限が切れました',
}

function translateErrorMessage(message: string, errorCode?: string): string {
  // エラーコードで翻訳を検索
  if (errorCode && errorMessageMap[errorCode]) {
    return errorMessageMap[errorCode]
  }
  
  // メッセージで翻訳を検索
  if (errorMessageMap[message]) {
    return errorMessageMap[message]
  }
  
  // 部分一致で検索
  for (const [key, value] of Object.entries(errorMessageMap)) {
    if (message.toLowerCase().includes(key.toLowerCase())) {
      return value
    }
  }
  
  // バリデーションエラーの詳細を日本語化
  if (message.includes('Email') && message.includes('email')) {
    return '有効なメールアドレスを入力してください'
  }
  if (message.includes('Password') && message.includes('min')) {
    return 'パスワードは6文字以上で入力してください'
  }
  
  return message
}

export async function apiClient<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }

  if (options?.headers) {
    Object.assign(headers, options.headers)
  }

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  })

  if (response.status === 401) {
    setAccessToken(null)
    if (onSessionExpired) {
      onSessionExpired()
    }
    throw new Error(translateErrorMessage('Unauthorized'))
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({})) as Record<string, unknown>
    const error = errorBody.error as Record<string, unknown> | undefined
    const errorCode = error?.code as string | undefined
    const errorMessage =
      (error?.message as string) ??
      (errorBody.message as string) ??
      `API Error: ${response.statusText}`
    throw new Error(translateErrorMessage(errorMessage, errorCode))
  }

  // Handle empty response body (common for DELETE requests)
  const contentType = response.headers.get('content-type')
  if (!contentType?.includes('application/json')) {
    return {} as T
  }

  const text = await response.text()
  if (!text) {
    return {} as T
  }

  return JSON.parse(text) as T
}

export async function apiClientWithFile<T>(
  endpoint: string,
  formData: FormData,
  options?: RequestInit
): Promise<T> {
  const headers: Record<string, string> = {}

  if (options?.headers) {
    Object.assign(headers, options.headers)
  }

  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    method: options?.method || 'POST',
    headers,
    body: formData,
    credentials: 'include',
  })

  if (response.status === 401) {
    setAccessToken(null)
    if (onSessionExpired) {
      onSessionExpired()
    }
    throw new Error(translateErrorMessage('Unauthorized'))
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({})) as Record<string, unknown>
    const error = errorBody.error as Record<string, unknown> | undefined
    const errorCode = error?.code as string | undefined
    const errorMessage =
      (error?.message as string) ??
      (errorBody.message as string) ??
      `API Error: ${response.statusText}`
    throw new Error(translateErrorMessage(errorMessage, errorCode))
  }

  // Handle empty response body
  const contentType = response.headers.get('content-type')
  if (!contentType?.includes('application/json')) {
    return {} as T
  }

  const text = await response.text()
  if (!text) {
    return {} as T
  }

  return JSON.parse(text) as T
}
