export function validateEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return re.test(email)
}

export function validatePassword(password: string): {
  valid: boolean
  message?: string
} {
  if (password.length < 8) {
    return {
      valid: false,
      message: 'パスワードは8文字以上にしてください',
    }
  }
  return { valid: true }
}

export function validateRequired(value: string, fieldName: string): {
  valid: boolean
  message?: string
} {
  if (!value.trim()) {
    return {
      valid: false,
      message: `${fieldName}は必須です`,
    }
  }
  return { valid: true }
}
