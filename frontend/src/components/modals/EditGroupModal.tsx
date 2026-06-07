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
import { useAsync } from '@/hooks'
import { groupApi } from '@/api'
import { Group } from '@/types'

interface EditGroupModalProps {
  open: boolean
  group: Group
  onClose: () => void
  onSuccess: () => void
}

export function EditGroupModal({ open, group, onClose, onSuccess }: EditGroupModalProps) {
  const [name, setName] = useState(group.name)

  const { execute, loading, error } = useAsync(
    (updatedName: string) => groupApi.updateGroup(group.id, { name: updatedName }),
    {
      onSuccess: () => {
        setName(group.name)
        onSuccess()
        onClose()
      },
    }
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    await execute(name)
  }

  const handleClose = () => {
    if (!loading) {
      setName(group.name)
      onClose()
    }
  }

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2 }}>グループを編集</DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          <TextField
            label="グループ名"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            fullWidth
            disabled={loading}
            autoFocus
          />
          {error && <Alert severity="error">{error.message}</Alert>}
        </Box>
      </DialogContent>
      <DialogActions sx={{ p: 2, gap: 1 }}>
        <MuiButton onClick={handleClose} disabled={loading}>
          キャンセル
        </MuiButton>
        <LoadingButton
          onClick={handleSubmit}
          variant="contained"
          loading={loading}
          disabled={!name.trim() || name === group.name}
        >
          保存
        </LoadingButton>
      </DialogActions>
    </Dialog>
  )
}
