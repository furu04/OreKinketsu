import { useState, useCallback } from 'react'
import { useNavigate, Link as RouterLink } from 'react-router-dom'
import Box from '@mui/material/Box'
import Checkbox from '@mui/material/Checkbox'
import FormControlLabel from '@mui/material/FormControlLabel'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Alert from '@mui/material/Alert'
import Link from '@mui/material/Link'
import LoadingButton from '@mui/lab/LoadingButton'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import { useAuth } from '@/contexts'
import { Layout } from '@/components/layout'
import { Turnstile } from '@/components/common'

export function RegisterPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState<string | undefined>()
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await register(email, password, displayName, turnstileToken)
      localStorage.setItem('ore-kinketsu_show_tutorial', 'true')
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : '登録に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <Box sx={{ maxWidth: 450, mx: 'auto', mt: 8 }}>
        <Paper sx={{ p: 4 }}>
          <Typography variant="h4" fontWeight={700} textAlign="center" gutterBottom>
            ユーザー登録
          </Typography>
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, mt: 3 }}>
            <TextField
              type="text"
              label="表示名"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              fullWidth
            />
            <TextField
              type="email"
              label="メールアドレス"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              fullWidth
              inputProps={{
                pattern: "[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$"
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
            <FormControlLabel
              control={
                <Checkbox
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2">
                  <Link component={RouterLink} to="/terms" target="_blank">利用規約</Link>
                  {'・'}
                  <Link component={RouterLink} to="/privacy" target="_blank">プライバシーポリシー</Link>
                  に同意する
                </Typography>
              }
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
              startIcon={<PersonAddIcon />}
              disabled={!agreed}
              sx={{ color: 'white', '&.Mui-disabled': { color: 'white' } }}
            >
              登録
            </LoadingButton>
          </Box>
          <Typography variant="body2" textAlign="center" sx={{ mt: 3 }} color="text.secondary">
            既にアカウントをお持ちの方は{' '}
            <Link component={RouterLink} to="/login">
              こちら
            </Link>
          </Typography>
        </Paper>
      </Box>
    </Layout>
  )
}
