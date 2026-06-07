import { useState, useEffect } from 'react'
import Box from '@mui/material/Box'
import Paper from '@mui/material/Paper'
import Typography from '@mui/material/Typography'
import TextField from '@mui/material/TextField'
import Alert from '@mui/material/Alert'
import MuiButton from '@mui/material/Button'
import LoadingButton from '@mui/lab/LoadingButton'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import LogoutIcon from '@mui/icons-material/Logout'
import SaveIcon from '@mui/icons-material/Save'
import Snackbar from '@mui/material/Snackbar'
import { Layout } from '@/components/layout'
import { Loading } from '@/components/common'
import { useAuth } from '@/contexts'
import { useAsync } from '@/hooks'

export function ProfilePage() {
  const { user, loading, updateUser, logout } = useAuth()
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [snackOpen, setSnackOpen] = useState(false)
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false)

  useEffect(() => {
    if (user) {
      setDisplayName(user.display_name)
      setEmail(user.email)
    }
  }, [user])

  const { execute, loading: updating, error } = useAsync(updateUser, {
    onSuccess: () => {
      setSnackOpen(true)
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await execute({ display_name: displayName })
  }

  if (loading) return <Loading />

  return (
    <Layout>
      <Box sx={{ maxWidth: 600, mx: 'auto' }}>
        <Typography variant="h4" fontWeight={700} sx={{ mb: 4 }}>
          プロフィール
        </Typography>
        <Paper sx={{ p: 4 }}>
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            <TextField
              label="表示名"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              fullWidth
            />
            <TextField
              label="メールアドレス"
              value={email}
              disabled
              fullWidth
              helperText="メールアドレスは変更できません"
            />
            {error && <Alert severity="error">{error.message}</Alert>}
            <LoadingButton
              type="submit"
              variant="contained"
              size="large"
              loading={updating}
              startIcon={<SaveIcon />}
            >
              更新
            </LoadingButton>
          </Box>
        </Paper>
        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 2 }}>
          <MuiButton
            variant="outlined"
            color="error"
            size="large"
            startIcon={<LogoutIcon />}
            onClick={() => setLogoutDialogOpen(true)}
          >
            ログアウト
          </MuiButton>
        </Box>
      </Box>
      <Snackbar
        open={snackOpen}
        autoHideDuration={3000}
        onClose={() => setSnackOpen(false)}
        message="プロフィールを更新しました"
      />
      <Dialog open={logoutDialogOpen} onClose={() => setLogoutDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>ログアウトしますか？</DialogTitle>
        <DialogContent>
          <Typography>ログアウトするとホーム画面に戻ります。</Typography>
        </DialogContent>
        <DialogActions>
          <MuiButton onClick={() => setLogoutDialogOpen(false)}>キャンセル</MuiButton>
          <MuiButton variant="contained" color="error" onClick={logout}>ログアウト</MuiButton>
        </DialogActions>
      </Dialog>
    </Layout>
  )
}
