import { useState } from 'react'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import TextField from '@mui/material/TextField'
import Alert from '@mui/material/Alert'
import MuiButton from '@mui/material/Button'
import LoadingButton from '@mui/lab/LoadingButton'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import { useAsync } from '@/hooks'
import { groupApi } from '@/api'

interface JoinGroupModalProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
}

export function JoinGroupModal({ open, onClose, onSuccess }: JoinGroupModalProps) {
  const [inviteCode, setInviteCode] = useState('')

  const { execute, loading, error } = useAsync(groupApi.joinGroup, {
    onSuccess: () => {
      setInviteCode('')
      onSuccess()
      onClose()
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!inviteCode.trim()) return
    await execute({ invite_code: inviteCode })
  }

  const handleClose = () => {
    if (!loading) {
      setInviteCode('')
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2 }}>グループ参加</DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          <Typography variant="body2" color="text.secondary">
            招待コードを入力してグループに参加申請してください。グループオーナーの承認後に参加できます。
          </Typography>
          <TextField
            label="招待コード"
            value={inviteCode}
            onChange={(e) => setInviteCode(e.target.value)}
            placeholder="招待コードを入力"
            required
            fullWidth
          />
          {error && <Alert severity="error">{error.message}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions>
        <MuiButton onClick={handleClose} disabled={loading}>
          キャンセル
        </MuiButton>
        <LoadingButton
          onClick={handleSubmit}
          variant="contained"
          loading={loading}
        >
          参加申請
        </LoadingButton>
      </DialogActions>
    </Dialog>
  )
}
