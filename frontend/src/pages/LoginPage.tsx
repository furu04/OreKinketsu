import { useState, useCallback } from 'react'
import { useNavigate, useLocation, Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import Snackbar from '@mui/material/Snackbar'
import LoadingButton from '@mui/lab/LoadingButton'
import LoginIcon from '@mui/icons-material/Login'
import { useAuth } from '@/contexts'
import { Layout } from '@/components/layout'
import { Turnstile } from '@/components/common'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const redirectMessage = (location.state as { message?: string } | null)?.message

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await login(email, password, turnstileToken)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ログインに失敗しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <Snackbar
        open={!!redirectMessage}
        autoHideDuration={4000}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        message={redirectMessage}
      />
      <Box sx={{ maxWidth: 450, mx: 'auto', mt: 8 }}>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h4" fontWeight={700} textAlign="center" gutterBottom>
            ログイン
          </Typography>
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 3 }}>
            <TextField
              type="email"
              label="メールアドレス"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              inputProps={{
                pattern: "[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}$"
              }}
              helperText="有効なメールアドレスを入力してください"
            />
            <TextField
              type="password"
              label="パスワード"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              fullWidth
              inputProps={{
                minLength: 6
              }}
              helperText="6文字以上で入力してください"
            />
            <Turnstile
              onVerify={useCallback((token: string) => setTurnstileToken(token), [])}
              onExpire={useCallback(() => setTurnstileToken(undefined), [])}
            />
            {error && <Alert severity="error">{error}</Alert>}
            <LoadingButton
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              loading={loading}
              startIcon={<LoginIcon />}
            >
              ログイン
            </LoadingButton>
          </Box>
          <Typography variant="body2" textAlign="center" sx={{ mt: 3 }} color="text.secondary">
            アカウントをお持ちでない方は{' '}
            <Link component={RouterLink} to="/register">
              こちら
            </Link>
          </Typography>
        </Paper>
      </Box>
    </Layout>
  )
}
